import {SupplierConnector, classifyNativeError, ENTRY, CHECK_ALARM, permittedUrl, officialOrPending, probeSupplierTab, inspectSupplierPage, submitSupplierLogin, postponeSupplierPasswordReminder, normalizeSupplierLanguage} from './auth-core.mjs';
import {PremiumViewer, inspectPremiumPage} from './premium-core.mjs';
import {clickSupplierCsvDownload,supplierExportForm,supplierExportFile} from './csv-core.mjs';
import {resumeAfterEdge} from './edge-resume-core.mjs';
import {DailyCsv,DAILY_CSV_ALARM,kstDay,csvName,supplierDownload,supplierCsvNames,supplierScheduledAuthRequired} from './daily-csv-core.mjs';
import {dismissSupplierNotice} from './popup-core.mjs';
import {findSupplierDashboard,openSupplierTab} from './tab-core.mjs';
import {ReadOnlyWatchProbe,maintenanceBusyReasons} from './watch-probe-core.mjs';
import {supplierOwnedBrowser} from './supplier-owned-browser.mjs';
const HOST='com.marketpulse.supplierhub';
let csvClickRunning=false,edgeWatchRunning=false;
const watchProbe=new ReadOnlyWatchProbe();
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function native(operation,payload={}) {
  let timer;
  try { return await Promise.race([chrome.runtime.sendNativeMessage(HOST,{operation,...payload}),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Object.assign(new Error('native_timeout'),{code:'supplier_native_timeout'})),15000);})]); }
  catch(error) {throw Object.assign(new Error('supplier_native_failed'),{code:classifyNativeError(error)});}
  finally { clearTimeout(timer); }
}
async function tab(id) { if(id==null) return null; try { return await chrome.tabs.get(id); } catch { return null; } }
const tabIO={windows:()=>chrome.windows.getAll(),createTab:options=>chrome.tabs.create(options),createWindow:options=>chrome.windows.create(options)};
const open=(url,active=false)=>openSupplierTab(tabIO,url,active);
async function supplierAction(tabId,func,args=[]) {
  const t=await tab(tabId);
  if(!t||!permittedUrl(t.url)||new URL(t.url).origin!=='https://supplier.coupang.com')return {ok:false,phase:'waiting',reason:'csv_page_not_ready'};
  const notice=(await chrome.scripting.executeScript({target:{tabId},func:dismissSupplierNotice}))[0]?.result;
  if(notice?.ok!==true)return {ok:false,phase:'waiting',reason:notice?.reason||'supplier_popup_check_failed'};
  return (await chrome.scripting.executeScript({target:{tabId},func,args}))[0]?.result;
}
async function probe(id) {
  return probeSupplierTab({extensionVersion:chrome.runtime.getManifest().version,tab,sleep:delay,inspect:async tabId=>{
    const result=(await chrome.scripting.executeScript({target:{tabId},func:inspectSupplierPage}))[0]?.result;
    if(result?.state==='authenticated')await chrome.scripting.executeScript({target:{tabId},func:dismissSupplierNotice});
    return result;
  }},id);
}
const premium=new PremiumViewer({
  extensionVersion:chrome.runtime.getManifest().version,now:()=>Date.now(),tab,sleep:delay,
  load:async()=> (await chrome.storage.local.get('premium')).premium,
  save:async value=>chrome.storage.local.set({premium:value}),
  open:(url,{automatic=false}={})=>automatic?owned.openAutomaticPremium(url):open(url,true),activate:(id,{automatic=false}={})=>owned.activatePremium(id,automatic),
  inspect:async tabId=>(await chrome.scripting.executeScript({target:{tabId},func:inspectPremiumPage}))[0]?.result
});
const connector=new SupplierConnector({
  extensionVersion:chrome.runtime.getManifest().version,
  audit:record=>native('daily_status',{browser:supplierBrowser,authDiagnostic:record}),
  load:async()=> (await chrome.storage.local.get('connection')).connection,
  save:async connection=>chrome.storage.local.set({connection}),
  now:()=>Date.now(),sleep:delay,native,tab,probe,
  refresh:async id=>{await chrome.tabs.reload(id,{bypassCache:true});await delay(750);},
  open:(url,{automatic=false}={})=>owned.open(url,false,automatic),findExisting:()=>findSupplierDashboard({query:options=>chrome.tabs.query(options),probe}),
  normalizeLanguage:async id=>{
    if((await probe(id)).state!=='supplier_language_english')return {clicked:false};
    return (await chrome.scripting.executeScript({target:{tabId:id},func:normalizeSupplierLanguage}))[0]?.result;
  },
  postponePassword:async id=>{
    const t=await tab(id);
    if(!t||!permittedUrl(t.url)||new URL(t.url).origin!=='https://supplier.coupang.com'||new URL(t.url).pathname!=='/password-expiring')return {clicked:false};
    return (await chrome.scripting.executeScript({target:{tabId:id},func:postponeSupplierPasswordReminder}))[0]?.result;
  },
  submit:async(id,username,password)=>{
    const t=await tab(id); if(!t || !permittedUrl(t.url)) return {submitted:false};
    if((await probe(id)).state!=='login_form') return {submitted:false};
    return (await chrome.scripting.executeScript({target:{tabId:id},func:submitSupplierLogin,args:[username,password]}))[0]?.result;
  }
});
const supplierBrowser=/Edg\//.test(navigator.userAgent)?'edge':'chrome';
async function handoff(action){
  const reply=await native('daily_status',{browser:supplierBrowser,handoff:action,day:kstDay(Date.now())});
  if(reply?.ready && reply.status==='inspect_only'){
    await inspectEdgeSession(reply.day);
    return false;
  }
  return reply?.ready===true;
}
// Observe the official page already loaded in this profile without submitting credentials.
async function inspectEdgeSession(day){
  if(edgeWatchRunning)return;
  edgeWatchRunning=true;
  try {
    // Only read-only calls are bounded. No new tab, storage update, login or CSV
    // action may survive the observation timeout as a detached side effect.
    const observed=await watchProbe.run(async signal=>{
      const tabs=await chrome.tabs.query({url:['https://supplier.coupang.com/*','https://xauth.coupang.com/*']});
      let state='no_official_tab';
      for(const t of tabs){
        if(signal.aborted)return null;
        if(t.status!=='complete'){if(state==='no_official_tab')state='loading';continue;}
        const result=await chrome.scripting.executeScript({target:{tabId:t.id},func:inspectSupplierPage}).catch(()=>[]);
        if(signal.aborted)return null;
        const current=result[0]?.result?.state||'unverified';
        if(current==='authenticated'){state=current;break;}
        if(!['access_blocked','verification'].includes(state))state=current;
      }
      return {state,hasTabs:tabs.length>0};
    });
    if(!observed.ok){
      await chrome.storage.local.set({supplierWatchProbe:{day,browser:'edge',reason:observed.reason,checkedAt:new Date().toISOString()}});
      return;
    }
    if(!observed.value.hasTabs){
      const previous=(await chrome.storage.local.get('supplierRecoveryCheck')).supplierRecoveryCheck;
      if(previous?.day!==day){
        await chrome.storage.local.set({supplierRecoveryCheck:{day,browser:'edge',state:'opening_dashboard',checkedAt:new Date().toISOString()}});
        await open(ENTRY,false);
        return;
      }
    }
    await chrome.storage.local.set({supplierRecoveryCheck:{day,browser:'edge',state:observed.value.state,checkedAt:new Date().toISOString()}});
  }finally{edgeWatchRunning=false;}
}
const daily=new DailyCsv({
  inspect:()=>handoff('inspect'),
  claim:()=>handoff('claim'),
  reserve:()=>handoff('reserve'),
  release:()=>handoff('release'),
  unclicked:()=>handoff('unclicked'),
  blocked:()=>handoff('blocked'),
  now:()=>Date.now(),load:async()=>(await chrome.storage.local.get('dailyCsv')).dailyCsv,
  save:async value=>chrome.storage.local.set({dailyCsv:value}),
  signal:()=>native('morning_status'),authenticate:async({automatic=false}={})=>{
    if(supplierBrowser==='edge'){
      const state=await connector.read();
      if(!state.enabled)await connector.save({...state,enabled:true});
      await schedule();
    }
    return connector.check({morningRetry:supplierBrowser==='chrome',automatic});
  },authState:()=>connector.read(),
  prepare:async()=>{
    const id=(await chrome.storage.local.get('premium')).premium?.tabId;
    if(!await tab(id))return {ok:false,reason:'csv_page_not_ready'};
    let result;
    for(let i=0;i<20;i++){
      result=await supplierAction(id,clickSupplierCsvDownload,[true]);
      if(result?.ok||!['csv_button_missing','csv_page_not_ready'].includes(result?.reason))return result;
      await delay(1000);
    }
    return result;
  },
  openPage:async(refresh=true,{automatic=false}={})=>{
    const id=(await chrome.storage.local.get('premium')).premium?.tabId;
    if(refresh&&await tab(id)){await chrome.tabs.reload(id,{bypassCache:true});await delay(750);}
    return premium.check(true,{automatic});
  },
  click:async()=>{
    if(csvClickRunning)return {ok:false,reason:'csv_busy'};
    csvClickRunning=true;
    try {const id=(await chrome.storage.local.get('premium')).premium?.tabId;
      return await supplierAction(id,clickSupplierCsvDownload);
    }finally{csvClickRunning=false;}
  },
  exportForm:async(job,submit=false)=>{
    const id=(await chrome.storage.local.get('premium')).premium?.tabId;
    return supplierAction(id,supplierExportForm,['',submit]);
  },
  receiveFile:async(job,click=false,{automatic=false}={})=>{
    let id=(await chrome.storage.local.get('premium')).premium?.tabId;
    // A browser restart invalidates the saved tab ID while the durable export
    // request remains valid. Re-open/confirm the official page before checking
    // that same request; never submit a replacement request here.
    if(!await tab(id)){
      const page=await premium.check(true,{automatic});
      if(page?.status!=='page_opened')return {phase:'waiting',reason:'export_history_not_ready'};
      id=(await chrome.storage.local.get('premium')).premium?.tabId;
    }
    const name=supplierCsvNames(job.day);
    return supplierAction(id,supplierExportFile,[name,job.exportRequestAt,job.exportRequestId||'',click]);
  },
  downloads:job=>chrome.downloads.search({startedAfter:new Date(kstDay(Date.parse(job.requestedAt))+'T00:00:00+09:00').toISOString(),filenameRegex:'basic_operation_rocket_.*\\.csv$'}),
  batchRetry:(job,slot)=>native('daily_status',{browser:supplierBrowser,handoff:'batch_retry',day:job.day,scanSlot:slot,requestedAt:job.requestedAt,downloadId:job.downloadId}),
  validate:payload=>native('csv_complete',{...payload,browser:supplierBrowser}),publishStatus:()=>native('daily_status')
});
async function schedule() {
  const s=await connector.read();
  if(s.enabled) {if(!await chrome.alarms.get(CHECK_ALARM))await chrome.alarms.create(CHECK_ALARM,{delayInMinutes:1,periodInMinutes:15});}
  else await chrome.alarms.clear(CHECK_ALARM);
  if(!await chrome.alarms.get(DAILY_CSV_ALARM))await chrome.alarms.create(DAILY_CSV_ALARM,{delayInMinutes:1,periodInMinutes:1});
}
const owned=supplierOwnedBrowser(chrome,{
  day:()=>kstDay(Date.now()),browser:supplierBrowser,permitted:permittedUrl,openExisting:open,
  enabled:async()=>{try{const r=await fetch(chrome.runtime.getURL('runtime/supplier-owned-window-enabled.json'),{cache:'no-store'});const f=r.ok&&await r.json();return f.enabled===true&&f.version===chrome.runtime.getManifest().version;}catch{return false;}},
  idle:async()=>{const j=await daily.read();return j.day===kstDay(Date.now())&&j.stage==='complete'&&maintenanceBusyReasons({dailyRunning:daily.running,connectorRunning:connector.running,premiumRunning:premium.running,csvClickRunning,edgeWatchRunning,watchProbePending:!!watchProbe.pending,stage:j.stage}).length===0;},
  proof:async l=>{try{return await native('daily_status',{supplierClosureProof:true,day:l.day,browser:l.browser,leaseNonce:l.nonce,createdAt:l.createdAt});}catch{return null;}}
});
chrome.action.onClicked.addListener(async()=>{await owned.adoptAll();await chrome.runtime.openOptionsPage();});
chrome.runtime.onInstalled.addListener(()=>schedule());
chrome.runtime.onStartup.addListener(async()=>{await schedule();await daily.tick({automatic:true});});
chrome.alarms.onAlarm.addListener(async alarm=>{
  if(alarm.name===DAILY_CSV_ALARM){await daily.tick({automatic:true});await owned.closeEligible().catch(()=>{});}
  else if(alarm.name===CHECK_ALARM && (await daily.read()).day===kstDay(Date.now()) && (await connector.read()).enabled){
    const day=kstDay(Date.now());let proof;
    try{proof=await native('daily_status',{publicationProofOnly:true});}catch{}
    const job=await daily.read();
    if(!supplierScheduledAuthRequired(proof,day,job))return;
    if(supplierBrowser==='chrome'||await handoff('claim')){
      const auth=await connector.check({automatic:true});
      if(supplierBrowser==='chrome' && auth.status==='connected')await handoff('restored');
    }
    await daily.tick({automatic:true});}
});
// Observe actual file completion, not the scanner's initial download request.
chrome.downloads.onChanged.addListener(async delta=>{
  if(delta.state?.current!=='complete')return;
  const item=(await chrome.downloads.search({id:delta.id}))[0];
  if(/(?:^|[\\/])MarketPulse[\\/]latest-coupang-scan(?:-[a-f0-9]{32})?\.json$/i.test(item?.filename||'')||csvName(item?.filename))await daily.tick({automatic:true});
});
// Observe Supplier's original CSV download without registering a global filename
// listener. Such a listener can discard filenames requested by the price scanner,
// even when it calls suggest() without an override for an unrelated download.
// Native validation already accepts the Downloads root and preserves the source.
// A cold MV3 worker wake may be a read-only maintenance message, not a collection event.
// Recreate alarms here; persisted jobs resume on the next daily alarm (one minute),
// actual browser startup, or existing download/resume events. Never start a tick on import.
const alarmInitialization=schedule().then(()=>true,()=>false);
chrome.runtime.onMessageExternal.addListener((message,sender,reply)=>{
  if(sender.id!=='kdamefecpbfjnhlflnophplopmhkkeab'||message?.type!=='MP_PRICE_CLOSURE_IDLE'||!/^[a-f0-9]{32}$/.test(message.nonce||'')||sender.url!=='chrome-extension://'+sender.id+'/owned-anchor.html?lease='+message.nonce)return false;
  (async()=>{
    if(!await alarmInitialization)return {idle:false,nonce:message.nonce};
    const job=await daily.read();
    const busy=maintenanceBusyReasons({dailyRunning:daily.running,connectorRunning:connector.running,premiumRunning:premium.running,csvClickRunning,edgeWatchRunning,watchProbePending:!!watchProbe.pending,stage:job.stage});
    return {idle:busy.length===0,nonce:message.nonce};
  })().then(reply).catch(()=>reply({idle:false}));return true;
});
chrome.runtime.onMessage.addListener((message,sender,reply)=>{
  if(sender.id===chrome.runtime.id&&sender.url?.split('?')[0]===chrome.runtime.getURL('maintenance.html')&&message?.type==='SUPPLIER_MAINTENANCE_HEALTH') {
    (async()=>{if(!await alarmInitialization)throw Error('alarm-initialization-failed');const job=await daily.read();const busyReasons=maintenanceBusyReasons({dailyRunning:daily.running,connectorRunning:connector.running,premiumRunning:premium.running,csvClickRunning,edgeWatchRunning,watchProbePending:!!watchProbe.pending,stage:job.stage});return {version:chrome.runtime.getManifest().version,busy:busyReasons.length>0,busyReasons,dailyDay:job.day||null,dailyStage:job.stage||null,dailyPhase:daily.activePhase,dailyAgeMs:daily.runningSince===null?null:Math.max(0,Date.now()-daily.runningSince),watchProbeStatus:watchProbe.lastStatus,watchProbePending:!!watchProbe.pending};})().then(reply).catch(()=>reply({error:'health-unavailable'}));return true;
  }
  if(sender.id===chrome.runtime.id&&sender.url?.startsWith(chrome.runtime.getURL('daily-resume.html')+'?')&&message?.type==='RESUME_AFTER_EDGE') {
    resumeAfterEdge(message,{signal:()=>native('morning_status'),acknowledge:(id,signal)=>chrome.runtime.sendMessage(id,{type:'MARK_MORNING_RECOVERED',...signal}),tick:()=>daily.tick({automatic:true})})
      .then(reply).catch(()=>reply({ok:false,reason:'local_connection_error'}));return true;
  }
  // Only this extension's options page can start actions; web pages/content scripts cannot.
  if(sender.id!==chrome.runtime.id || sender.url!==chrome.runtime.getURL('options.html')) return false;
  const run=async()=>{
    if(message.type==='STATUS') {
      let vault; try {vault=await native('status');} catch(error) {vault={ok:false,configured:false,reason:classifyNativeError(error)};}
      let publication;try{publication=await native('daily_status');}catch{publication={reason:'daily_local_connection_error'};}
      return {state:await connector.read(),vault,premium:(await chrome.storage.local.get('premium')).premium?.report,daily:await daily.read(),publication};
    }
    if(message.type!=='STATUS')await owned.adoptAll();
    if(message.type==='CHECK') {const result=await connector.check();await daily.tick();return result;}
    if(message.type==='RETRY_LOGIN') {const result=await connector.check({manualRetry:true});if(result.status==='connected'){if(supplierBrowser==='chrome')await handoff('restored');await daily.tick();}return result;}
    if(message.type==='OPEN_PREMIUM') return premium.check(true);
    if(message.type==='CHECK_PREMIUM') return premium.check();
    if(message.type==='DOWNLOAD_CSV') {
      if(['download','validating'].includes((await daily.read()).stage))return {ok:false,reason:'csv_busy'};
      if(csvClickRunning)return {ok:false,reason:'csv_busy'};
      csvClickRunning=true;
      try {
        if((await premium.check())?.status!=='page_opened')return {ok:false,reason:'csv_page_not_ready'};
        const id=(await chrome.storage.local.get('premium')).premium?.tabId;
        if(id==null)return {ok:false,reason:'csv_wrong_page'};
        return await supplierAction(id,clickSupplierCsvDownload)||{ok:false,reason:'csv_click_error'};
      }catch{return {ok:false,reason:'csv_click_error'};}finally{csvClickRunning=false;}
    }
    if(message.type==='ENABLE') {await chrome.storage.local.set({connection:{...await connector.read(),enabled:message.enabled===true}});await schedule();return connector.read();}
    if(message.type==='CONFIGURE') return native('configure');
    if(message.type==='FORGET') {const r=await native('delete');if(!r.ok) return r;await chrome.storage.local.set({connection:{...await connector.read(),enabled:false,blockedVersion:'',lastAutoAt:0,retryableFailureAt:0,pendingAttempt:false}});await schedule();return connector.state('credentials_required','credentials_removed');}
    if(message.type==='OPEN') {const s=await connector.read();let t=await tab(s.tabId);if(!officialOrPending(t)) {t=await open(ENTRY,true);await chrome.storage.local.set({connection:{...s,tabId:t.id}});}else await chrome.tabs.update(t.id,{active:true});return {ok:true};}
    return {ok:false};
  };
  run().then(reply).catch(()=>reply({ok:false,reason:'local_connection_error'}));return true;
});
