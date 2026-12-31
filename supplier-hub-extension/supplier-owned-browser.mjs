import {createSupplierOwned,closeSupplierOwned} from './supplier-owned-window-core.mjs';
const prefix='supplierOwned:', nonce=()=>crypto.randomUUID().replaceAll('-','');
// Activation is deliberately out-of-band; missing, invalid or version mismatch disables ownership.
export function supplierOwnedBrowser(api,{day,browser,permitted,openExisting,idle,proof,enabled}){
  let serial=Promise.resolve(),generation=0,epochPromise;
  const revoked=new Set();
  const run=fn=>{const next=serial.then(fn,fn);serial=next.catch(()=>{});return next;};
  const list=async()=>Object.entries(await api.storage.session.get(null)).filter(([k,v])=>k.startsWith(prefix)&&v);
  const revoke=predicate=>{
    generation++;
    return run(async()=>{for(const [k,l] of await list())if(predicate(l)){revoked.add(l.nonce);await api.storage.session.set({[k]:{...l,adopted:true}});}});
  };
  const invalidate=(fn)=>{void revoke(fn).catch(()=>{});};
  api.tabs.onActivated.addListener(x=>invalidate(l=>l.windowId===x.windowId&&l.anchorId!==x.tabId));
  api.tabs.onAttached.addListener((id,x)=>invalidate(l=>l.tabId===id||l.anchorId===id||l.windowId===x.newWindowId));
  api.tabs.onDetached.addListener((id,x)=>invalidate(l=>l.tabId===id||l.anchorId===id||l.windowId===x.oldWindowId));
  api.tabs.onReplaced.addListener((a,b)=>invalidate(l=>[l.tabId,l.anchorId].some(id=>id===a||id===b)));
  api.tabs.onRemoved.addListener((id,x)=>invalidate(l=>l.windowId===x.windowId||l.anchorId===id||l.tabId===id));
  api.tabs.onCreated.addListener(t=>invalidate(l=>l.windowId===t.windowId&&![l.anchorId,l.tabId].includes(t.id)));
  api.tabs.onUpdated.addListener((id,change)=>{if(change.url)invalidate(l=>id===l.anchorId?change.url!==l.anchorUrl:id===l.tabId&&!permitted(change.url));});
  api.windows.onFocusChanged.addListener(id=>{if(id>=0)invalidate(l=>l.windowId===id);});
  const epoch=()=>epochPromise??=(async()=>{
    const k='supplierOwnedEpoch',old=(await api.storage.session.get(k))[k];
    if(old)return old;
    const value=nonce();await api.storage.session.set({[k]:value});
    return (await api.storage.session.get(k))[k];
  })();
  const io={
    nonce,epoch,now:()=>Date.now(),permitted, closePermitted:u=>{try{return new URL(u).origin==='https://supplier.coupang.com'}catch{return false}},
    anchorUrl:n=>api.runtime.getURL('supplier-owned-anchor.html')+'?lease='+n,
    createWindow:o=>api.windows.create(o),createTab:o=>api.tabs.create(o),
    load:async k=>{const l=(await api.storage.session.get(k))[k];return l&&revoked.has(l.nonce)?{...l,adopted:true}:l;},
    store:(k,v)=>api.storage.session.set({[k]:v}),removeLease:k=>api.storage.session.remove(k),
    tabs:id=>api.tabs.query({windowId:id}),idle,
    removeTabs:ids=>api.tabs.remove(ids)
  };
  return {
    // Manual or active requests always retain the original behavior and are never owned.
    async open(url,active=false,automatic=false){
      if(!automatic||active||!await enabled())return openExisting(url,active);
      return run(async()=>{const result=await createSupplierOwned(io,{day:day(),browser},url);return result.tab;});
    },
    async openAutomaticPremium(url){
      if(!await enabled())return openExisting(url,true);
      return run(async()=>{const result=await createSupplierOwned(io,{day:day(),browser},url);return result.tab;});
    },
    async activatePremium(id,automatic){
      if(automatic&&await enabled()&&(await list()).some(([,l])=>l.tabId===id&&!l.adopted&&l.day===day()))return;
      return api.tabs.update(id,{active:true});
    },
    adoptAll:()=>revoke(()=>true),
    async closeEligible(){
      if(!await enabled())return false;
      return run(async()=>{let closed=false;
        for(const [key,l] of await list()){
          if(l.adopted||l.day!==day()||l.browser!==browser)continue;
          const start=generation;
          const p=await proof(l);
          if(generation!==start||!p)continue;
          const guarded={...io,idle:async lease=>generation===start&&await enabled()&&await idle(lease),
            removeTabs:ids=>{if(generation!==start)throw Error('supplier-owned-adoption-race');return io.removeTabs(ids);}};
          if(await closeSupplierOwned(guarded,l.nonce,p)){closed=true;try{await api.storage.local.set({supplierOwnedClosureReceipt:{day:l.day,browser:l.browser,leaseNonce:l.nonce,publicationCommit:p.publicationCommit,removedTabIds:[l.tabId,l.anchorId],completedAt:new Date().toISOString()}})}catch{}}
        }
        return closed;
      });
    }
  };
}
