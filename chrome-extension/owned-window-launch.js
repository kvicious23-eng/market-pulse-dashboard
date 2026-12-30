// Runs only on the three HOST-created internal transport pages.
async function MPCreateOwnedWindow(scope,launchToken){
 try {
  if(!/^[a-f0-9]{32}$/.test(launchToken||''))return null;
  const {createBrowserIO,createOwnedAnchor}=await import(chrome.runtime.getURL('owned-window-browser.mjs'));
  const io=createBrowserIO(chrome,async()=>false);
  const leases=Object.values(await chrome.storage.session.get(null)).filter(x=>x?.created===true&&!x.adopted&&x.browser===scope.browser&&x.kind===scope.kind&&x.requestId===scope.requestId&&x.slot===scope.slot);
  for(const existing of leases){
   const t=await chrome.tabs.get(existing.tabId).catch(()=>null);
   if(t?.windowId===existing.windowId&&t.url===existing.anchorUrl&&!t.pendingUrl)return existing;
  }
  const lease=await createOwnedAnchor(io,{...scope,launchToken});
  const filename='MarketPulse/owned-window-lease-'+lease.nonce+'.json';
  const id=await chrome.downloads.download({url:'data:application/json;charset=utf-8,'+encodeURIComponent(JSON.stringify(lease)),filename,conflictAction:'overwrite',saveAs:false});
  for(let i=0;i<20;i++){
   const [item]=await chrome.downloads.search({id});
   if(item?.state==='complete'&&String(item.filename||'').replaceAll('\\','/').endsWith('/'+filename))return lease;
   if(!item||item.state==='interrupted')return null;
   await new Promise(r=>setTimeout(r,250));
  }
 }catch{}
 return null;
}
