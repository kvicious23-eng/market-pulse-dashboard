import assert from 'node:assert/strict';
import {supplierOwnedBrowser} from '../supplier-hub-extension/supplier-owned-browser.mjs';
const day='2026-12-31',url='https://supplier.coupang.com/dashboard/KR';
function event(){const fs=[];return {addListener:f=>fs.push(f),fire:(...a)=>fs.forEach(f=>f(...a))};}
function fixture(){
  let flag=true,tabId=0,windowId=0,busy=false,proofHook=()=>{};
  const state={},tabs=[],removed=[],ordinary=[];
  const e=Object.fromEntries(['onActivated','onAttached','onDetached','onReplaced','onRemoved','onCreated','onUpdated'].map(k=>[k,event()]));
  const focus=event();
  const session={get:async k=>k===null?structuredClone(state):{[k]:structuredClone(state[k])},set:async o=>Object.assign(state,structuredClone(o)),remove:async k=>delete state[k]};
  const receipts=[];const api={storage:{session,local:{set:async v=>receipts.push(v)}},runtime:{getURL:p=>'chrome-extension://fixture/'+p},tabs:{...e,
    create:async o=>{const t={id:++tabId,...o};tabs.push(t);e.onCreated.fire(t);return t;},
    query:async o=>tabs.filter(t=>t.windowId===o.windowId).map(x=>({...x})),
    update:async (id,o)=>{const t=tabs.find(t=>t.id===id);Object.assign(t,o);if(o.active)e.onActivated.fire({windowId:t.windowId,tabId:id});return t;},
    remove:async ids=>removed.push(ids)
  },windows:{onFocusChanged:focus,create:async o=>{const id=++windowId,t={id:++tabId,windowId:id,url:o.url,active:true};tabs.push(t);e.onCreated.fire(t);return {id,tabs:[t]};}}};
  const runtime=()=>supplierOwnedBrowser(api,{day:()=>day,browser:'chrome',permitted:u=>typeof u==='string'&&u.startsWith('https://supplier.coupang.com/'),
    openExisting:async(u,a)=>{ordinary.push([u,a]);return {id:999};},enabled:async()=>flag,idle:async()=>!busy,
    proof:async l=>{proofHook();return {leaseNonce:l.nonce,day,browser:'chrome',publicationCommit:'a'.repeat(40),allDeploymentsVerified:true,allTerminal:true,pending:false,overlap:false,issuedAt:Date.now()};}});
  return {api,runtime,tabs,removed,ordinary,state,focus,receipts,setFlag:x=>flag=x,setBusy:x=>busy=x,setProofHook:x=>proofHook=x};
}
let f=fixture(),r=f.runtime();
await r.open(url,false,false);assert.equal(f.ordinary.length,1);assert.equal(f.tabs.length,0);
f.setFlag(false);await r.openAutomaticPremium(url);assert.deepEqual(f.ordinary[1],[url,true]);assert.equal(await r.closeEligible(),false);
f.setFlag(true);const t=await r.open(url,false,true);assert.equal(t.active,false);assert.equal(f.tabs.length,2);
await r.activatePremium(t.id,true);assert.equal(t.active,false);assert.equal(await r.closeEligible(),true);assert.deepEqual(f.removed,[[t.id,1]]);assert.deepEqual(f.receipts[0].supplierOwnedClosureReceipt.removedTabIds,[t.id,1]);
for(const mutate of [
  (f,t)=>f.focus.fire(t.windowId),
  (f,t)=>f.api.tabs.onActivated.fire({windowId:t.windowId,tabId:t.id}),
  (f,t)=>f.api.tabs.onAttached.fire(t.id,{newWindowId:8}),
  (f,t)=>f.api.tabs.onUpdated.fire(t.id,{url:'https://example.test/'}),
  (f,t)=>f.api.tabs.onCreated.fire({id:99,windowId:t.windowId}),
  (f,t)=>f.setBusy(true)
]){
  f=fixture();r=f.runtime();const t=await r.openAutomaticPremium(url);mutate(f,t);assert.equal(await r.closeEligible(),false);assert.deepEqual(f.removed,[]);
}
f=fixture();r=f.runtime();await r.open(url,false,true);await r.adoptAll();assert.equal(await r.closeEligible(),false);
f=fixture();r=f.runtime();const raced=await r.openAutomaticPremium(url);f.setProofHook(()=>f.focus.fire(raced.windowId));assert.equal(await r.closeEligible(),false);
f=fixture();r=f.runtime();await r.openAutomaticPremium(url);for(const key of Object.keys(f.state))delete f.state[key];r=f.runtime();assert.equal(await r.closeEligible(),false);
console.log('Supplier browser adapter: automatic/manual, disabled, inactive, focus/adoption, moved, extra, busy, race and restart passed (synthetic).');
