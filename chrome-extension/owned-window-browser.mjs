// Actual Chromium API adapter, used only by the isolated lifecycle candidate.
import {createOwnedAnchor,closeOwnedAnchor,leaseKey} from './owned-window-runtime.mjs';
const EPOCH='mpOwnedAnchorEpoch',PREFIX='mpOwnedAnchor:';
const nonce=()=>crypto.randomUUID().replaceAll('-','');
let epochPromise;
export function createBrowserIO(api,isIdle) {
 const store=async(k,v)=>api.storage.session.set({[k]:v});
 const load=async k=>(await api.storage.session.get(k))[k];
 async function epoch(){
  if(!epochPromise)epochPromise=(async()=>{let result=await load(EPOCH);if(!result){result=nonce();await store(EPOCH,result);if(await load(EPOCH)!==result)throw Error('epoch-mismatch');}return result;})();
  return epochPromise;
 }
 return {extensionId:api.runtime.id,extensionURL:p=>api.runtime.getURL(p),randomNonce:nonce,now:()=>Date.now(),epoch,store,load,
  createWindow:v=>api.windows.create(v),tabs:windowId=>api.tabs.query({windowId}),idle:isIdle,
  removeTab:id=>api.tabs.remove(id),removeLease:k=>api.storage.session.remove(k)};
}
// Adoption events invalidate the lease even when the user later restores the URL.
// Unknown tab/session failures keep the window; never try an OS-level fallback.
export function observeAdoption(api){
 async function invalidate(tabId,predicate){
  const s=await api.storage.session.get(null);
  for(const [key,lease] of Object.entries(s)){
   if(!key.startsWith(PREFIX)||lease?.tabId!==tabId||!predicate(lease))continue;
   await api.storage.session.set({[key]:{...lease,adopted:true}});
  }
 }
 api.tabs.onUpdated.addListener((id,change)=>{if(change.url)void invalidate(id,l=>l.anchorUrl!==change.url).catch(()=>{});});
 api.tabs.onDetached.addListener(id=>void invalidate(id,()=>true).catch(()=>{}));
 api.tabs.onReplaced.addListener((_added,removed)=>void invalidate(removed,()=>true).catch(()=>{}));
 api.tabs.onRemoved.addListener(id=>void invalidate(id,()=>true).catch(()=>{}));
}
export {createOwnedAnchor,closeOwnedAnchor,leaseKey};
