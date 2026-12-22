import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {webcrypto,createHash} from 'node:crypto';
if(!globalThis.crypto)Object.defineProperty(globalThis,'crypto',{value:webcrypto});
const require=createRequire(import.meta.url),sync=require('../chrome-extension/catalog-sync.js');
const products=[{brand:'Acer',mtm:'a',enabled:true}],raw=JSON.stringify({version:1,savedAt:'2026-12-22T08:00:00Z',products});
const hash=s=>createHash('sha256').update(s).digest('hex');
assert.deepEqual(await sync.parse(raw,hash(raw)),products);
await assert.rejects(sync.parse(raw+' ',hash(raw)),/sync-source-hash-mismatch/);
for(const bad of ['{}',JSON.stringify({version:1,savedAt:'bad',products}),JSON.stringify({version:1,savedAt:'2026-12-22T08:00:00Z',products:[]}),JSON.stringify({version:1,savedAt:'2026-12-22T08:00:00Z',products:[null]})])await assert.rejects(sync.parse(bad,hash(bad)));
const base='chrome-extension://abc/maintenance.html',nonce='a'.repeat(32),message={nonce,expected:'1.9.88',sha256:hash(raw),issuedAt:new Date().toISOString()};
const url=base+'?mode=sync&nonce='+nonce+'&version=1.9.88&sha256='+message.sha256+'&issuedAt='+encodeURIComponent(message.issuedAt)+'#'+encodeURIComponent(raw);
for(const browser of ['whale','edge'])assert.equal(sync.authorized(message,url,base,browser,'1.9.88'),true);
assert.equal(sync.authorized(message,url,base,'chrome','1.9.88'),false);
assert.equal(sync.authorized(message,url,base,'edge','1.9.87'),false);
assert.equal(sync.authorized(message,url.replace('mode=sync','mode=verify'),base,'edge','1.9.88'),false);
assert.equal(sync.authorized(message,url.replace('maintenance.html','options.html'),base,'edge','1.9.88'),false);
assert.equal(sync.authorized(message,url,base,'edge','1.9.88',Date.parse(message.issuedAt)+120001),false);
console.log('Canonical catalog sync integrity, sender, target browser and version gates passed.');

import vm from 'node:vm';
import {readTestFile} from './test-source.mjs';
const code=readTestFile('chrome-extension/background.js','utf8');
const start=code.indexOf("  if(message?.type==='SYNC_CANONICAL_CATALOG'){"),end=code.indexOf("  if (message?.type==='SAVE_PRODUCTS')",start);
assert.ok(start>=0&&end>start);
const handler=vm.runInNewContext('(function(message,_sender,sendResponse){'+code.slice(start,end)+'})',{
  CatalogSync:sync,navigator:{userAgent:'Edg/150'},chrome:{runtime:{getURL:()=>base,getManifest:()=>({version:'1.9.88'})}},
  activeScanPromise:true,fallbackCatalogPending:false,primaryPendingOperations:new Set(),catalogWriter:null
});
assert.equal(await new Promise(r=>handler({type:'SYNC_CANONICAL_CATALOG',...message},{url},r)).then(r=>r.error),'catalog-sync-busy');
const old=[{brand:'Old',mtm:'old'}],state={products:old},ops=new Set();let saves=0;
const commit=require('../chrome-extension/catalog-commit.js');
const context={CatalogSync:sync,CatalogCommit:{...commit,create:()=>({isBusy:()=>false,save:async m=>{assert.equal(m.baseSignature,commit.signature(old));state.products=m.products;saves++;return {ok:true,persisted:true}}})},CompetitorModels:{clean:x=>x},
 navigator:{userAgent:'Edg/150'},chrome:{runtime:{getURL:()=>base,getManifest:()=>({version:'1.9.88'})},storage:{local:{get:async()=>state,set:async s=>Object.assign(state,s)}},downloads:{}},
 activeScanPromise:null,fallbackCatalogPending:false,primaryPendingOperations:ops,catalogWriter:null,getTargets:async()=>state.products,validateProductCatalog:()=>[],setTimeout,clearTimeout,resumePendingScans:()=>{}};
const run=vm.runInNewContext('(function(message,_sender,sendResponse){'+code.slice(start,end)+'})',context);
const request={type:'SYNC_CANONICAL_CATALOG',...message,raw};
assert.equal((await new Promise(r=>run({...request,raw:raw+'x'},{url},r))).ok,false);
await new Promise(r=>setImmediate(r));assert.equal(saves,0);
assert.equal((await new Promise(r=>run(request,{url},r))).persisted,true);
await new Promise(r=>setImmediate(r));assert.equal(saves,1);assert.deepEqual(state.products,products);assert.deepEqual(state.catalogSyncBackup.products,old);assert.equal(ops.size,0);
assert.equal((await new Promise(r=>run(request,{url},r))).error,'catalog-sync-replayed');assert.equal(saves,1);
console.log('Worker sync guard, corrupted source rejection, backup, transactional commit and replay rejection passed.');
