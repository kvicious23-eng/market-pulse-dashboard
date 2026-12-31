// Isolated ownership policy. No browser or HOST side effects without an adapter.
// A manually opened/reused dashboard is never a lease candidate.
const nonceOk=v=>typeof v==='string'&&/^[a-f0-9]{32}$/.test(v);
const dayOk=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v);
const commitOk=v=>typeof v==='string'&&/^[a-f0-9]{40}$/.test(v);
const scopeOk=s=>dayOk(s?.day)&&['chrome','edge'].includes(s?.browser);
const key=n=>'supplierOwned:'+n;
export async function createSupplierOwned(io,scope,url){
  if(!scopeOk(scope)||!io.permitted(url))throw Error('supplier-owned-scope-invalid');
  const nonce=io.nonce(),epoch=await io.epoch();
  if(!nonceOk(nonce)||!nonceOk(epoch))throw Error('supplier-owned-session-unavailable');
  const anchorUrl=io.anchorUrl(nonce);
  const w=await io.createWindow({url:anchorUrl,type:'normal',focused:false});
  const anchor=w?.tabs?.[0];
  if(!Number.isInteger(w?.id)||w.tabs?.length!==1||!Number.isInteger(anchor?.id)||(anchor.pendingUrl||anchor.url)!==anchorUrl)throw Error('supplier-owned-anchor-unconfirmed');
  const t=await io.createTab({windowId:w.id,url,active:false});
  if(!Number.isInteger(t?.id)||t.id===anchor.id||t.windowId!==w.id||t.active!==false||!io.permitted(t.pendingUrl||t.url))throw Error('supplier-owned-tab-unconfirmed');
  const lease={...scope,nonce,epoch,createdAt:io.now(),windowId:w.id,anchorId:anchor.id,anchorUrl,tabId:t.id,adopted:false};
  await io.store(key(nonce),lease);
  if((await io.load(key(nonce)))?.nonce!==nonce)throw Error('supplier-owned-lease-unconfirmed');
  return {tab:t,lease};
}
function exactTopology(io,tabs,l){
  if(tabs?.length!==2)return false;
  const a=tabs.find(t=>t.id===l.anchorId),t=tabs.find(t=>t.id===l.tabId);
  return a?.windowId===l.windowId&&a.url===l.anchorUrl&&!a.pendingUrl&&a.active===true&&
    t?.windowId===l.windowId&&!t.pendingUrl&&t.active===false&&io.permitted(t.url)&&(!io.closePermitted||io.closePermitted(t.url));
}
function proofOk(p,l,now){
  return p?.leaseNonce===l.nonce&&p.day===l.day&&p.browser===l.browser&&commitOk(p.publicationCommit)&&
    p.allDeploymentsVerified===true&&p.allTerminal===true&&p.pending===false&&p.overlap===false&&
    Number.isFinite(p.issuedAt)&&p.issuedAt>=l.createdAt&&p.issuedAt<=now&&now-p.issuedAt<=30000;
}
export async function closeSupplierOwned(io,nonce,proof){
  try{
    if(!nonceOk(nonce))return false;
    const l=await io.load(key(nonce));
    if(!l||l.nonce!==nonce||!scopeOk(l)||l.adopted||l.epoch!==await io.epoch()||!proofOk(proof,l,io.now()))return false;
    if(await io.idle(l)!==true||!exactTopology(io,await io.tabs(l.windowId),l))return false;
    if(await io.idle(l)!==true||!exactTopology(io,await io.tabs(l.windowId),l))return false;
    const fresh=await io.load(key(nonce));
    if(!fresh||fresh.adopted||fresh.epoch!==l.epoch||fresh.tabId!==l.tabId||fresh.anchorId!==l.anchorId||fresh.windowId!==l.windowId||!proofOk(proof,l,io.now()))return false;
    // Never close a window/process. The adapter may remove only the two exact
    // lease-created tab IDs, and must invalidate on user activation/move/replacement.
    await io.removeTabs([l.tabId,l.anchorId]);
    await io.removeLease(key(nonce));
    return true;
  }catch{return false;}
}
