// Ownership is session-local; never infer from process ID, URL alone, or window title.
export function validLeaseInput(scope) {
  return scope && ['chrome','edge','whale'].includes(scope.browser) &&
    ['primary','competitor','recovery','supplier'].includes(scope.kind) &&
    /^[a-f0-9]{32}$/.test(scope.requestId||'') &&
    /^\d{4}-\d\d-\d\dT\d\d:\d\d(?::00)?\+09:00$/.test(scope.slot||'');
}
export function leaseKey(nonce) {return 'mpOwnedAnchor:'+nonce;}
function exactTab(t,lease) {
  return t?.id===lease.tabId&&t.windowId===lease.windowId&&t.url===lease.anchorUrl&&!t.pendingUrl;
}
export async function createOwnedAnchor(io,scope) {
  if(!validLeaseInput(scope))throw Error('invalid-owned-scope');
  const nonce=io.randomNonce(),epoch=await io.epoch(),createdAt=io.now();
  if(!/^[a-f0-9]{32}$/.test(nonce)||!epoch)throw Error('owned-session-unavailable');
  const anchorUrl=io.extensionURL('owned-anchor.html?lease='+nonce);
  const w=await io.createWindow({url:anchorUrl,type:'normal',focused:true});
  if(!Number.isInteger(w?.id)||w.tabs?.length!==1||!Number.isInteger(w.tabs[0].id)||
    (w.tabs[0].pendingUrl||w.tabs[0].url)!==anchorUrl)throw Error('owned-window-creation-unconfirmed');
  const lease={...scope,nonce,epoch,createdAt,anchorUrl,windowId:w.id,tabId:w.tabs[0].id,extensionId:io.extensionId,created:true,adopted:false};
  await io.store(leaseKey(nonce),lease);
  if((await io.load(leaseKey(nonce)))?.nonce!==nonce)throw Error('owned-lease-write-unconfirmed');
  return lease;
}
export async function closeOwnedAnchor(io,nonce,proof) {
  try {
    if(!/^[a-f0-9]{32}$/.test(nonce||''))return false;
    const lease=await io.load(leaseKey(nonce));
    const now=io.now();
    if(!lease||!validLeaseInput(lease)||!lease.created||lease.adopted||
      lease.nonce!==nonce||lease.epoch!==await io.epoch()||lease.extensionId!==io.extensionId||
      !proof||proof.leaseNonce!==nonce||proof.requestId!==lease.requestId||proof.kind!==lease.kind||
      proof.slot!==lease.slot||proof.browser!==lease.browser||proof.allTerminal!==true||
      proof.allDeploymentsVerified!==true||proof.pending!==false||proof.overlap!==false||
      !Number.isFinite(proof.issuedAt)||proof.issuedAt<lease.createdAt||proof.issuedAt>now||now-proof.issuedAt>30000)return false;
    if(await io.idle()!==true)return false;
    // Read topology twice; an added or moved user tab is never removed, even in the last race.
    const tabs=await io.tabs(lease.windowId);
    if(tabs?.length!==1||!exactTab(tabs[0],lease))return false;
    if(await io.idle()!==true)return false;
    const final=await io.tabs(lease.windowId);
    if(final?.length!==1||!exactTab(final[0],lease))return false;
    const saved=await io.load(leaseKey(nonce));
    if(!saved||saved.adopted||saved.epoch!==lease.epoch||saved.tabId!==lease.tabId||
      saved.windowId!==lease.windowId||io.now()-proof.issuedAt>30000)return false;
    // API removes only the exact anchor tab. Never remove a window or process.
    await io.removeTab(lease.tabId);
    await io.removeLease(leaseKey(nonce));
    return true;
  } catch{return false;}
}
