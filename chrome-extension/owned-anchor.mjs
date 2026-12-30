// No collection, login or navigation is performed here.
import {createBrowserIO,closeOwnedAnchor,leaseKey,observeAdoption} from './owned-window-browser.mjs';
observeAdoption(chrome);
const nonce=new URL(location.href).searchParams.get('lease');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function main(){
 if(!/^[a-f0-9]{32}$/.test(nonce||''))return;
 const io=createBrowserIO(chrome,async()=>{
  const receipt=await chrome.runtime.sendMessage({type:'MP_OWNED_WINDOW_IDLE',nonce});
  if(receipt?.idle!==true||receipt.nonce!==nonce)return false;
  if(!/Whale\//.test(navigator.userAgent)){
   const supplier=await chrome.runtime.sendMessage('djmlkkflbncanonpjhkdhghjmcompjnp',{type:'MP_PRICE_CLOSURE_IDLE',nonce});
   if(supplier?.idle!==true||supplier.nonce!==nonce)return false;
  }
  return true;
 });
 // A worker reload or browser restart without this exact session lease fails closed.
 for(let i=0;i<6&&!await io.load(leaseKey(nonce));i++)await sleep(1000);
 const lease=await io.load(leaseKey(nonce)),tab=await chrome.tabs.getCurrent();
 if(!lease||lease.tabId!==tab?.id||lease.windowId!==tab.windowId||lease.anchorUrl!==location.href)return;
 while(Date.now()-lease.createdAt<6*60*60*1000){
  try{
   const response=await fetch(chrome.runtime.getURL('runtime/owned-window-proof-'+nonce+'.json'),{cache:'no-store'});
   if(response.ok&&await closeOwnedAnchor(io,nonce,await response.json()))return;
  }catch{}
  await sleep(15000);
 }
}
void main().catch(()=>{});
