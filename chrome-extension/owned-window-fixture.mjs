import {createBrowserIO,createOwnedAnchor,closeOwnedAnchor} from './owned-window-browser.mjs';
const nonce=new URL(location.href).searchParams.get('nonce'),sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function run(){
 if(!/^[a-f0-9]{32}$/.test(nonce||''))return;
 const response=await fetch(chrome.runtime.getURL('runtime/owned-window-fixture-'+nonce+'.json'),{cache:'no-store'});
 if(!response.ok)return;
 const q=await response.json(),browser=/Whale\//.test(navigator.userAgent)?'whale':/Edg\//.test(navigator.userAgent)?'edge':'chrome';
 if(q.nonce!==nonce||q.browser!==browser||Date.now()-q.issuedAt>90000||q.issuedAt>Date.now())return;
 const io=createBrowserIO(chrome,async()=>true),scope={browser,kind:'primary',requestId:nonce,slot:q.slot};
 let lease,extra,success=false,error='';
 try{
  lease=await createOwnedAnchor(io,scope);
  for(let i=0;i<20;i++){const t=await chrome.tabs.get(lease.tabId);if(t.url===lease.anchorUrl&&!t.pendingUrl)break;await sleep(250);}
  const proof=()=>({leaseNonce:lease.nonce,requestId:nonce,kind:'primary',slot:q.slot,browser,allTerminal:true,allDeploymentsVerified:true,pending:false,overlap:false,issuedAt:Date.now()});
  extra=await chrome.tabs.create({windowId:lease.windowId,url:chrome.runtime.getURL('owned-window-fixture.html'),active:false});
  if(await closeOwnedAnchor(io,lease.nonce,proof()))throw Error('extra-tab-not-protected');
  if((await chrome.tabs.get(extra.id)).windowId!==lease.windowId)throw Error('extra-tab-lost');
  await chrome.tabs.remove(extra.id);extra=null;
  if(!await closeOwnedAnchor(io,lease.nonce,proof()))throw Error('sole-anchor-not-closed');
  if(await chrome.tabs.get(lease.tabId).catch(()=>null))throw Error('anchor-still-present');
  success=true;
 }catch(e){error=String(e);}
 // Any failed/ambiguous window stays open for inspection. Never kill a process.
 const receipt={nonce,browser,version:chrome.runtime.getManifest().version,success,error,at:new Date().toISOString()};
 const filename='MarketPulse/owned-window-fixture-'+nonce+'.json';
 const id=await chrome.downloads.download({url:'data:application/json;charset=utf-8,'+encodeURIComponent(JSON.stringify(receipt)),filename,saveAs:false,conflictAction:'overwrite'});
 for(let i=0;i<20;i++){const [d]=await chrome.downloads.search({id});if(d?.state==='complete'){if(success){const t=await chrome.tabs.getCurrent();if(t?.id)await chrome.tabs.remove(t.id);}return;}await sleep(250);}
}
void run().catch(()=>{});
