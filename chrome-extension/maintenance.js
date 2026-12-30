// Local extension page only: no external messaging, product requests or browser restart.
async function maintenanceTimeout(promise,ms=10000) {
  let timer;
  try {return await Promise.race([promise,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('maintenance-timeout')),ms);})]);}
  finally {clearTimeout(timer);}
}
// Read-only native health receipt; no product requests and no cooldown mutation.
async function readMaintenanceSharedCooldown() {
  const proof={sharedCooldownReady:false,sharedCooldownNativePermission:false,sharedCooldownUntilMs:null,sharedCooldownHostNowMs:null};
  try {
    proof.sharedCooldownNativePermission=await maintenanceTimeout(chrome.permissions.contains({permissions:['nativeMessaging']}));
    if(!proof.sharedCooldownNativePermission)return proof;
    const r=await maintenanceTimeout(chrome.runtime.sendNativeMessage('com.marketpulse.pricecooldown',{version:1,op:'read'}));
    if(r?.version!==1||r.ok!==true||!Number.isSafeInteger(r.untilMs)||r.untilMs<0||r.untilMs>253402300799999||
       !Number.isSafeInteger(r.nowMs)||Math.abs(r.nowMs-Date.now())>60000)return proof;
    return {...proof,sharedCooldownReady:true,sharedCooldownUntilMs:r.untilMs,sharedCooldownHostNowMs:r.nowMs};
  }catch{return proof;}
}
async function maintainExtension() {
  const params=new URLSearchParams(location.search),mode=params.get('mode'),nonce=params.get('nonce'),expected=params.get('version');
  if(!['reload','verify','sync'].includes(mode)||!/^[a-f0-9]{32}$/.test(nonce||'')||!/^\d+\.\d+\.\d+$/.test(expected||''))throw Error('invalid-maintenance-request');
  const state=await maintenanceTimeout(chrome.runtime.sendMessage({type:'GET_SCAN_STATUS'}));
  if(!state||typeof state.running!=='boolean')throw Error('scan-state-unavailable');
  const browser=/Whale\//.test(navigator.userAgent)?'whale':/Edg\//.test(navigator.userAgent)?'edge':'chrome';
  const version=chrome.runtime.getManifest().version;
  const busy=state.running||state.catalogSaving===true||state.catalogRecoveryPending===true;
  const receipt={nonce,browser,mode,expected,version,at:new Date().toISOString(),status:busy?'busy':mode==='reload'?'reload-requested':'verification-failed'};
  if(['verify','sync'].includes(mode)&&!busy) {
    const health=await maintenanceTimeout(chrome.runtime.sendMessage({type:'GET_EXTENSION_HEALTH'}));
    const permission=await maintenanceTimeout(chrome.permissions.contains({permissions:['webRequest']}));
    receipt.workerVersion=health?.version||null;
    receipt.catalogSavePolicy=health?.catalogSavePolicy||null;receipt.competitorResultPolicy=health?.competitorResultPolicy||null;
    receipt.competitorPhasePolicy=health?.competitorPhasePolicy||null;
    receipt.productVisitPolicy=health?.productVisitPolicy||null;
    receipt.workerInstanceId=health?.workerInstanceId||null;
    receipt.windowsPrimaryFrom=health?.windowsPrimaryFrom||null;
    receipt.primaryProtocolId=health?.primaryProtocolId||null;
    receipt.workerFailurePolicy=health?.workerFailurePolicy||null;
    receipt.cadenceExperimentId=health?.cadenceExperimentId||null;
    receipt.policyId=health?.policyId||null;
    receipt.slotOwners=health?.slotOwners||null;
    receipt.scanSlots=health?.scanSlots||null;receipt.competitorSchedule=health?.competitorSchedule||null;
    receipt.observerStatus=health?.observerStatus||null;
    receipt.checkoutObserverStatus=health?.checkoutObserverStatus||null;
    receipt.webRequestGranted=permission;
    Object.assign(receipt,await readMaintenanceSharedCooldown());
    if(mode==='sync'){
      if(browser==='chrome'||version!==expected||health?.version!==expected||health?.observerStatus!=='registered'||!permission||!receipt.sharedCooldownReady)throw Error('sync-preflight-failed');
      try{
        const sha256=params.get('sha256'),raw=await CatalogSync.decodeFragment(location.hash.slice(1));
        const result=await maintenanceTimeout(chrome.runtime.sendMessage({type:'SYNC_CANONICAL_CATALOG',nonce,expected,sha256,raw,issuedAt:params.get('issuedAt')}),35000);
        if(!result?.ok||!result.persisted||result.sourceSha256!==sha256)throw Error(result?.error||'catalog-sync-failed');
        receipt.sourceSha256=sha256;
      }catch(error){
        receipt.status='sync-failed';
        const reason=String(error?.message||'');
        receipt.syncError=/^[a-z0-9-]{1,80}$/.test(reason)?reason:'catalog-sync-failed';
      }
    }
    const catalog=await maintenanceTimeout(chrome.runtime.sendMessage({type:'GET_PRODUCTS'}));
    if(!catalog?.ok||!Array.isArray(catalog.products))throw Error('maintenance-catalog-unavailable');
    receipt.targetIdentities=catalog.products.filter(row=>row.enabled!==false).map(row=>Object.fromEntries(['brand','mtm','productId','itemId','vendorItemId'].map(key=>[key,String(row[key]||'')])));
    receipt.scheduledAlarms=(await maintenanceTimeout(chrome.alarms.getAll())).map(alarm=>alarm.name).filter(name=>/^daily-scan-\d{4}$/.test(name)).sort();
    if(receipt.status!=='sync-failed'&&version===expected&&health?.version===expected&&health?.observerStatus==='registered'&&permission&&receipt.sharedCooldownReady)receipt.status=mode==='sync'?'catalog-synced':'verified';
  }
  const filename=`MarketPulse/extension-maintenance-${browser}.json`;
  const id=await maintenanceTimeout(chrome.downloads.download({url:'data:application/json;charset=utf-8,'+encodeURIComponent(JSON.stringify(receipt)),filename,conflictAction:'overwrite',saveAs:false}));
  let saved=false;
  for(let i=0;i<20;i++) {
    const [item]=await maintenanceTimeout(chrome.downloads.search({id}));
    if(item?.state==='complete') {
      if(!String(item.filename||'').replaceAll('\\','/').endsWith('/'+filename))throw Error('maintenance-receipt-path-mismatch');
      saved=true;break;
    }
    if(!item||item.state==='interrupted')throw Error('maintenance-receipt-failed');
    await new Promise(resolve=>setTimeout(resolve,500));
  }
  if(!saved)throw Error('maintenance-receipt-timeout');
  document.querySelector('#status').textContent=receipt.status;
  if(receipt.status==='reload-requested')chrome.runtime.reload();
  if(['verified','catalog-synced'].includes(receipt.status)) {
    const tab=await chrome.tabs.getCurrent();
    if(tab?.id)await chrome.tabs.remove(tab.id);
  }
  return receipt;
}
maintainExtension().catch(()=>{document.querySelector('#status').textContent='업데이트 상태 확인 실패. 수집은 시작하지 않았습니다.';});
