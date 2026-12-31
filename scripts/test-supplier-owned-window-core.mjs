import assert from 'node:assert/strict';
import {createSupplierOwned,closeSupplierOwned} from '../supplier-hub-extension/supplier-owned-window-core.mjs';
const nonce='a'.repeat(32),epoch='b'.repeat(32),now=Date.parse('2026-12-31T08:15:00+09:00');
const url='https://supplier.coupang.com/dashboard/KR',anchor='chrome-extension://test/owned-anchor.html?lease='+nonce;
const scope={day:'2026-12-31',browser:'chrome'};
function fixture(){
  const state=new Map(),removals=[];let tabs=[{id:1,windowId:5,url:anchor,active:true},{id:2,windowId:5,url,active:false}];
  const io={nonce:()=>nonce,epoch:async()=>epoch,now:()=>now,permitted:u=>typeof u==='string'&&u.startsWith('https://supplier.coupang.com/'),anchorUrl:()=>anchor,
    createWindow:async()=>({id:5,tabs:[tabs[0]]}),createTab:async()=>tabs[1],load:async k=>state.get(k),store:async(k,v)=>state.set(k,v),
    idle:async()=>true,tabs:async()=>tabs,removeTabs:async ids=>removals.push(ids),removeLease:async k=>state.delete(k)};
  return {io,state,removals,setTabs:v=>{tabs=v},getTabs:()=>tabs};
}
const proof={leaseNonce:nonce,day:scope.day,browser:scope.browser,publicationCommit:'c'.repeat(40),allDeploymentsVerified:true,allTerminal:true,pending:false,overlap:false,issuedAt:now};
let f=fixture();await createSupplierOwned(f.io,scope,url);assert.equal(await closeSupplierOwned(f.io,nonce,proof),true);assert.deepEqual(f.removals,[[2,1]]);
for(const patch of [{allDeploymentsVerified:false},{allTerminal:false},{pending:true},{overlap:true},{day:'2026-12-30'},{browser:'edge'},{publicationCommit:'bad'},{issuedAt:now-31000}]){
  f=fixture();await createSupplierOwned(f.io,scope,url);assert.equal(await closeSupplierOwned(f.io,nonce,{...proof,...patch}),false);assert.deepEqual(f.removals,[]);
}
for(const mutation of [t=>[...t,{id:3,windowId:5,url:'https://example.test/',active:false}],t=>[t[0],{...t[1],active:true}],t=>[t[0],{...t[1],windowId:9}],t=>[t[0],{...t[1],pendingUrl:url}],t=>[t[0],{...t[1],url:'https://example.test/'}],t=>[{...t[0],url:'https://example.test/'},t[1]]]){
  f=fixture();await createSupplierOwned(f.io,scope,url);f.setTabs(mutation(f.getTabs()));assert.equal(await closeSupplierOwned(f.io,nonce,proof),false);assert.deepEqual(f.removals,[]);
}
f=fixture();await createSupplierOwned(f.io,scope,url);f.io.idle=async()=>false;assert.equal(await closeSupplierOwned(f.io,nonce,proof),false);
f=fixture();await createSupplierOwned(f.io,scope,url);f.io.epoch=async()=> 'd'.repeat(32);assert.equal(await closeSupplierOwned(f.io,nonce,proof),false);
f=fixture();await createSupplierOwned(f.io,scope,url);const k='supplierOwned:'+nonce;f.state.set(k,{...f.state.get(k),adopted:true});assert.equal(await closeSupplierOwned(f.io,nonce,proof),false);
f=fixture();assert.equal(await closeSupplierOwned(f.io,nonce,proof),false);assert.deepEqual(f.removals,[]);
f=fixture();await createSupplierOwned(f.io,scope,url);let reads=0;f.io.tabs=async()=>{reads++;return reads===1?f.getTabs():[...f.getTabs(),{id:4,windowId:5}]};assert.equal(await closeSupplierOwned(f.io,nonce,proof),false);
console.log('Supplier-owned closure policy: exact lease, no user tab/window removal, proof, active/moved/extra/adopted/restarted/busy/race guards passed (synthetic only).');
