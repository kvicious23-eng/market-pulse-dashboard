import assert from 'node:assert/strict';
import {createOwnedAnchor,closeOwnedAnchor,leaseKey} from '../chrome-extension/owned-window-runtime.mjs';
const nonce='a'.repeat(32),requestId='b'.repeat(32),extensionId='c'.repeat(32),slot='2026-12-30T20:00:00+09:00';
let count=0;
function fixture(browser,kind) {
 const state=new Map(),removed=[],url='chrome-extension://'+extensionId+'/owned-anchor.html?lease='+nonce;
 let current=[{id:3,windowId:7,url}],epoch='boot',idle=true,now=100000;
 const io={extensionId,randomNonce:()=>nonce,epoch:async()=>epoch,now:()=>now,extensionURL:p=>'chrome-extension://'+extensionId+'/'+p,createWindow:async()=>({id:7,tabs:current}),store:async(k,v)=>state.set(k,v),load:async k=>state.get(k),removeLease:async k=>state.delete(k),tabs:async()=>current,idle:async()=>idle,removeTab:async id=>removed.push(id)};
 const proof={leaseNonce:nonce,requestId,kind,slot,browser,allTerminal:true,allDeploymentsVerified:true,pending:false,overlap:false,issuedAt:100000};
 return {io,proof,scope:{requestId,kind,slot,browser},state,removed,setTabs:v=>current=v,setEpoch:v=>epoch=v,setIdle:v=>idle=v,setNow:v=>now=v,url};
}
for(const browser of ['chrome','edge','whale'])for(const kind of ['primary','competitor','recovery','supplier']){
 let f=fixture(browser,kind);const l=await createOwnedAnchor(f.io,f.scope);
 assert.equal(l.tabId,3);assert.equal(await closeOwnedAnchor(f.io,nonce,f.proof),true);assert.deepEqual(f.removed,[3]);count+=3;
 for(const mutation of [
  f=>f.setEpoch('restarted'),f=>f.setIdle(false),f=>f.setNow(131000),
  f=>f.setTabs([{id:3,windowId:7,url:f.url},{id:4,windowId:7,url:'https://example.com'}]),
  f=>f.setTabs([{id:3,windowId:8,url:f.url}]),f=>f.setTabs([{id:3,windowId:7,url:f.url,pendingUrl:'about:blank'}]),
  f=>f.setTabs([{id:3,windowId:7,url:'https://example.com'}]),
  f=>f.state.set(leaseKey(nonce),{...f.state.get(leaseKey(nonce)),adopted:true}),
  f=>f.proof.allDeploymentsVerified=false,f=>f.proof.allTerminal=false,f=>f.proof.pending=true,f=>f.proof.overlap=true,
  f=>f.proof.requestId='extra',f=>f.proof.kind='wrong',f=>f.proof.slot='wrong',f=>f.proof.browser='wrong',
  f=>f.proof.issuedAt=100001,f=>f.proof.leaseNonce='wrong',f=>f.state.clear(),
  f=>{let checks=0;f.io.tabs=async()=>++checks===1?[{id:3,windowId:7,url:f.url}]:[{id:3,windowId:7,url:f.url},{id:4,windowId:7,url:'https://example.com'}]},
  f=>{let checks=0;f.io.idle=async()=>++checks===1;}
 ]){f=fixture(browser,kind);await createOwnedAnchor(f.io,f.scope);mutation(f);assert.equal(await closeOwnedAnchor(f.io,nonce,f.proof),false);assert.deepEqual(f.removed,[]);count+=2;}
}
console.log('Owned-window runtime adapter: '+count+' assertions passed (mock API only).');
