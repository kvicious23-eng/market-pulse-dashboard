const commonPageStarted=Date.now();
async function bounded(action,ms=10000,cleanup=false){if(!cleanup&&Date.now()-commonPageStarted>=30000)throw Error('primary-api-timeout');ms=cleanup?Math.min(ms,2000):Math.min(ms,Math.max(1,30000-(Date.now()-commonPageStarted)));let timer;try{return await Promise.race([action(),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('primary-api-timeout')),ms);})]);}finally{clearTimeout(timer);}}
(async()=>{
 try{
  const p=new URLSearchParams(location.search),requestId=p.get('requestId'),nonce=p.get('nonce'),mode=p.get('mode')||'start',slot=p.get('slot');
  if(!/^[a-f0-9]{32}$/.test(requestId||'')||!/^[a-f0-9]{32}$/.test(nonce||'')||!['start','probe','retry','stop','freeze','verify'].includes(mode))throw Error('invalid-common-request');
  const browser=/Whale\//.test(navigator.userAgent)?'whale':/Edg\//.test(navigator.userAgent)?'edge':'chrome';
  const protocolId=windowsPrimaryProtocol(slot);
  if(!protocolId||scanPolicyForSlot(slot).browser!==browser)throw Error('common-browser-owner-mismatch');
  const filename='MarketPulse/common-primary-'+browser+'-'+scanSlotKey(slot)+'-'+requestId+'-'+nonce+'.json';
  const response=await bounded(()=>fetch(chrome.runtime.getURL('runtime/primary-request-'+requestId+'.json'),{cache:'no-store'}));
  const request=await bounded(()=>response.json());
  if(request.version!==1||request.requestId!==requestId||request.scanSlot!==slot||request.browser!==browser||request.primaryProtocolId!==protocolId||!Array.isArray(request.targets))throw Error('common-request-mismatch');
  if(mode==='start'&&typeof MPCreateOwnedWindow==='function')await MPCreateOwnedWindow({browser,kind:'primary',requestId,slot},nonce);
  const types={start:'RUN_PRIMARY_SCAN',retry:'RUN_PRIMARY_SCAN',probe:'GET_PRIMARY_STATE',stop:'STOP_PRIMARY_SCAN',freeze:'PREPARE_PRIMARY_HANDOFF',verify:'CHECK_PRIMARY_TRANSPORT'};
  const result=await bounded(()=>chrome.runtime.sendMessage({type:types[mode],scanSlot:slot,requestId,policyId:request.policyId,primaryProtocolId:protocolId,products:request.targets,requestedAt:request.requestedAt,retry:mode==='retry'}));
  const {version:release,...state}=result||{};
  const receipt={...state,version:1,browser:state.browser||browser,scanSlot:slot,requestId,nonce,mode,verifyOnly:mode==='verify',primaryProtocolId:state.primaryProtocolId||protocolId,policyId:request.policyId,at:new Date().toISOString(),workerVersion:state.workerVersion||release||chrome.runtime.getManifest().version};
  const id=await bounded(()=>chrome.downloads.download({url:'data:application/json;charset=utf-8,'+encodeURIComponent(JSON.stringify(receipt)),filename,conflictAction:'overwrite',saveAs:false}));
  for(let i=0;i<20;i++){
   const [item]=await bounded(()=>chrome.downloads.search({id}));
   if(item?.state==='complete'){if(!String(item.filename||'').replaceAll('\\','/').endsWith('/'+filename))throw Error('common-receipt-path-mismatch');return;}
   if(!item||item.state==='interrupted')throw Error('common-receipt-save-failed');
   await new Promise(r=>setTimeout(r,500));
  }
 }catch{}
 finally{
  // A cold browser may contain only this launch tab. Closing it can terminate
  // the profile before the worker finishes its durable start witness or opens
  // the first product. Never close the last tab (or mutually closing control
  // tabs). Unknown topology retains the page; no product or retry is issued.
  try{
   const tab=await bounded(()=>chrome.tabs.getCurrent(),2000,true);
   if(Number.isInteger(tab?.id)){
    const tabs=await bounded(()=>chrome.tabs.query({}),2000,true);
    const own=chrome.runtime.getURL('common-primary.html');
    const other=Array.isArray(tabs)&&tabs.some(t=>Number.isInteger(t?.id)&&t.id!==tab.id&&typeof t.url==='string'&&t.url.length>0&&t.url.split('?')[0]!==own);
    if(other)await bounded(()=>chrome.tabs.remove(tab.id),2000,true);
   }
  }catch{}
 }
})();