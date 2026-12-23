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

import {gzipSync} from 'node:zlib';
const pack=s=>'gz.'+gzipSync(Buffer.from(s,'utf8')).toString('base64url');
const unicodeRaw=JSON.stringify({version:1,savedAt:'2026-12-23T00:00:00Z',products:[{brand:'한글',mtm:'A # % &'}]});
assert.equal(await sync.decodeFragment(pack(unicodeRaw)),unicodeRaw);
assert.equal(await sync.decodeFragment(encodeURIComponent(unicodeRaw)),unicodeRaw);
await assert.rejects(sync.decodeFragment('gz.invalid!'),/sync-invalid-fragment/);
await assert.rejects(sync.decodeFragment(pack('a'.repeat(200001))),/sync-payload-too-large/);
await assert.rejects(sync.decodeFragment('gz.YWJj'));
await assert.rejects(sync.parse(await sync.decodeFragment(pack(unicodeRaw)),hash(raw)),/sync-source-hash-mismatch/);

// Exercise actual production writer through both background message handlers.
// Prior mock substituted create() and could not detect missing timer dependency.
const oldActual=[{brand:'Old',mtm:'old'}],actual={products:oldActual};
const actualOps=new Set();let downloadCalls=0,searchCalls=0,waitStarted=0;
const actualStorage={get:async keys=>Object.fromEntries((Array.isArray(keys)?keys:[keys]).map(k=>[k,actual[k]])),set:async o=>Object.assign(actual,o),remove:async k=>delete actual[k]};
const actualCtx={...context,CatalogCommit:commit,primaryPendingOperations:actualOps,catalogWriter:null,getTargets:async()=>actual.products,chrome:{...context.chrome,storage:{local:actualStorage},downloads:{download:async()=>{downloadCalls++;return 1;},search:async()=>{searchCalls++;if(searchCalls===1){waitStarted=Date.now();return [{state:'in_progress'}]}return [{state:'complete',filename:'C:/Downloads/MarketPulse/edge-product-catalog.json'}]}}}};
const actualRun=vm.runInNewContext('(function(message,_sender,sendResponse){'+code.slice(start,end)+'})',actualCtx);
const actualResult=await new Promise(r=>actualRun(request,{url},r));
assert.equal(actualResult.persisted,true,JSON.stringify(actualResult));assert.equal(downloadCalls,1);assert.ok(Date.now()-waitStarted>=450,'real poll must await timer');assert.deepEqual(actual.products,products);assert.equal(actual.catalogCommit,undefined);
const saveEnd=code.indexOf("  if(['GET_PRIMARY_STATE'",end);assert.ok(saveEnd>end);
const actualSave=vm.runInNewContext('(function(message,_sender,sendResponse){'+code.slice(end,saveEnd)+'})',{...actualCtx,catalogWriter:null,chrome:{...actualCtx.chrome,runtime:{...actualCtx.chrome.runtime,getURL:()=> 'chrome-extension://abc/options.html'}}});
const nextActual=[{brand:'Test',mtm:'saved'}];
const saveResult=await new Promise(r=>actualSave({type:'SAVE_PRODUCTS',products:nextActual,baseSignature:commit.signature(products)},{url:'chrome-extension://abc/options.html'},r));
assert.equal(saveResult.persisted,true,JSON.stringify(saveResult));assert.deepEqual(actual.products,nextActual);assert.equal(downloadCalls,2);
console.log('Compressed exact UTF-8 transport and actual background writer integration passed.');
