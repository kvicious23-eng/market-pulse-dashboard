import assert from 'node:assert/strict';import vm from 'node:vm';
import {readTestFile} from './test-source.mjs';
const background=readTestFile('chrome-extension/background.js','utf8');
const edgeGuard=background.slice(background.indexOf('function createEdgeAccessGuard('),background.indexOf('async function saveAccessStopProof('));
const source=readTestFile('chrome-extension/competitor-worker.js','utf8'),policy=readTestFile('chrome-extension/scan-policy.js','utf8'),models=readTestFile('chrome-extension/competitor-models.js','utf8');
const start=Date.parse('2026-11-04T08:35:00+09:00'),slot='2026-11-04T08:00+09:00';
const targets=[1,2].map(i=>({brand:'Competitor',mtm:'CP-'+i,productId:String(i),itemId:String(i+10),vendorItemId:String(i+20),url:`https://www.coupang.com/vp/products/${i}?itemId=${i+10}&vendorItemId=${i+20}`,competitorKey:`${i}-${i+10}-${i+20}`}));
async function run(browser,{blocked=false,budget=false,failed=false,saveFails=false,latePrice=false,mismatch=false,manual=false,edgeStatuses=null,priorRetryAfter=null,sharedStore=null}={}){
 let clock=start,opens=0,clicks=0,resultWrites=0;const timers=new Map();let nextTimer=0,livenessCalls=0;const removed=[],files=[],writes=[],state={products:['untouched'],lastResult:{primary:true},lastRunSlot:slot};
 class Clock extends Date{constructor(...args){super(...(args.length?args:[clock]));}static now(){return clock;}}
  if(priorRetryAfter)state.edgePriceRetryAfter=priorRetryAfter;
 const q={version:1,firstPublishedAt:'2026-11-04T08:34:00+09:00',publicationDeadline:'2026-11-04T10:30:00+09:00',scope:'competitors',attempt:browser==='edge'?'edge':'primary',requestId:'b'.repeat(32),sourceRunId:'a'.repeat(32),initialCommit:'c'.repeat(40),sourceStartedAt:'2026-11-04T08:00:01+09:00',deadlineAt:new Date(budget?start+70000:Date.parse('2026-11-04T10:00:00+09:00')).toISOString(),scanSlot:slot,browser,targets:structuredClone(edgeStatuses?[...targets,{...targets[1],mtm:'CP-3',productId:'3',itemId:'13',vendorItemId:'23',url:'https://www.coupang.com/vp/products/3?itemId=13&vendorItemId=23',competitorKey:'3-13-23'}]:targets)};
 if(manual){clock=Date.parse('2026-11-04T10:21:00+09:00');Object.assign(q,{mode:'manual',manualRequestedAt:new Date(clock).toISOString(),priorRequestId:'e'.repeat(32),deadlineAt:new Date(clock+15*60000).toISOString(),publicationDeadline:new Date(clock+25*60000).toISOString()});}
 const c={URL,Date:Clock,WORKER_INSTANCE_ID:'d'.repeat(32),navigator:{userAgent:browser==='edge'?'Edg/150':browser==='whale'?'Whale/5':'Chrome/150'},
  activeScanPromise:null,primaryPendingOperations:new Set(),fallbackCatalogPending:false,currentScheduledScanSlot:()=>slot,
  setInterval:(fn,ms)=>{assert.equal(ms,20000);timers.set(++nextTimer,fn);return nextTimer;},clearInterval:id=>timers.delete(id),
  withScanTimeout:async p=>p,waitForComplete:async()=>{for(let i=0;i<3;i++){clock+=20000;for(const tick of [...timers.values()])await tick();}},waitForScanDownload:async()=>{},wait:async ms=>{clock+=ms;},
  openScanTab:async()=>({id:++opens}),scanCoupangTab:async()=>{if(latePrice)clock+=91*60000;if(edgeStatuses){const status=edgeStatuses[opens-1]||200;return {ok:status===200,reason:status===200?'ok':'access-check',accessDiagnostic:{responses:[{route:'product',event:'complete',status,at:new Clock().toISOString()}],page:{marker:status===403?'access denied':''}}};}return mismatch?{ok:false,reason:'product-identifiers-mismatch',accessDiagnostic:{initialIdentity:{pid:true,iid:true,vid:true},urlChanges:[{identityMatch:{pid:true,iid:false,vid:true}}]}}:blocked?{ok:false,reason:'access-check'}:{ok:true,price:10000};},
  finishScan:()=>{c.activeScanPromise=null;},
  createCheckoutTrace:()=>({data:{}}),collectCheckoutDiscountsForTarget:async(t,w,tr,tab)=>{clicks++;assert.ok(tab.id);if(failed)throw Error('synthetic-entry-timeout');return {checkoutDiscountStatus:'captured'};},
  isConfirmedAccessDenied:r=>r.reason==='access-check',accessDiagnosticTabs:new Map(),
  chrome:{runtime:{getURL:p=>'extension://'+p,getManifest:()=>({version:'1.9.66'}),getPlatformInfo:async()=>{livenessCalls++;}},storage:{local:{get:async()=>state,set:async v=>{writes.push(v);Object.assign(state,v);}}},downloads:{download:async options=>{if(options.filename.endsWith('-result.json')&&saveFails&&resultWrites++===0)throw Error('synthetic-file-failure');files.push({filename:options.filename,value:JSON.parse(decodeURIComponent(options.url.split(',')[1]))});return files.length;}},tabs:{remove:async id=>removed.push(id)}},
  fetch:async()=>({ok:true,json:async()=>q})};
 if(sharedStore){c.chrome.runtime.sendNativeMessage=async(_host,q)=>{if(sharedStore.fail)throw Error('unavailable');if(q.op==='extend')sharedStore.until=Math.max(sharedStore.until||0,q.untilMs);return {version:1,ok:true,untilMs:sharedStore.until||0,nowMs:clock};};vm.runInNewContext(readTestFile('chrome-extension/shared-price-cooldown.js','utf8'),c);}
 else {c.SharedPriceCooldown={assert:async()=>{},observe:async()=>0};c.isSharedPriceCooldownError=error=>/shared-price-cooldown-(active|unavailable)/.test(String(error));}
 vm.runInNewContext(models+'\n'+policy+'\n'+edgeGuard+'\n'+source+'\nthis.run=runCompetitorCollection;this.load=loadCompetitorRequest;',c);
 assert.equal((await c.load(q.requestId)).requestId,q.requestId);
 await c.run(q);
 assert.equal(timers.size,0,'Competitor liveness leaked after collection/save');
 if(opens&&!latePrice)assert.ok(livenessCalls>=3,'Long first-page wait had no extension API liveness');
 assert.deepEqual(state.products,['untouched']);assert.deepEqual(state.lastResult,{primary:true});assert.equal(state.lastRunSlot,slot);
 assert.ok(writes.every(v=>Object.keys(v).every(k=>k==='competitorPhaseState')),'No primary progress, catalogue or result writes');
 assert.ok(files.every(f=>f.filename.startsWith('MarketPulse/competitor-'+q.requestId+'-')));
 assert.equal(files.filter(f=>f.filename.endsWith('-result.json')).length,saveFails?0:1);
 return {result:state.competitorPhaseState,opens,clicks,removed,c,q,state,files,timers};
}
// An abandoned timer cannot keep the worker alive beyond the original budget.
{
 const r=await run('edge');const stop=r.c.startCompetitorLiveness(r.q);
 r.q.deadlineAt=new Date(0).toISOString();for(const tick of [...r.timers.values()])await tick();
 assert.equal(r.timers.size,0);stop();
}
for(const browser of ['chrome','whale','edge']){
 let r=await run(browser);assert.equal(r.opens,2);assert.equal(r.clicks,2);assert.equal(r.result.completed,2);assert.equal(r.result.terminal,true);assert.equal(r.result.stoppedReason,null);assert.deepEqual(r.removed,[1,2]);
 r=await run(browser,{mismatch:true});assert.equal(r.opens,2);assert.equal(r.clicks,0);assert.equal(r.result.results[0].accessDiagnostics[0].reason,'product-identifiers-mismatch');assert.equal(r.result.results[0].accessDiagnostics[0].diagnostic.urlChanges[0].identityMatch.iid,false);assert.equal(r.result.results[0].itemId,targets[0].itemId);
 r=await run(browser,{budget:true});assert.equal(r.opens,0);assert.equal(r.result.stoppedReason,'budget');assert.equal(r.result.results.length,0);
 r=await run(browser,{failed:true});assert.equal(r.opens,2);assert.equal(r.clicks,2);assert.equal(r.result.results.filter(x=>!x.ok).length,2);
 if(browser!=='edge'){r=await run(browser,{blocked:true});assert.equal(r.opens,1);assert.equal(r.clicks,0);assert.equal(r.result.stoppedReason,'access-check');}
 r=await run(browser,{saveFails:true});assert.equal(r.result.saveStatus,'failed');assert.equal(r.result.results.length,2);const reply=await new Promise(resolve=>r.c.handleCompetitorPhase({action:'save-result',requestId:r.q.requestId},{url:'extension://competitor.html'},resolve));assert.equal(reply.ok,true);await r.c.activeScanPromise;assert.equal(r.state.competitorPhaseState.saveStatus,'saved');assert.equal(r.opens,2);assert.equal(r.clicks,2);assert.equal(r.files.filter(f=>f.filename.endsWith('-result.json')).length,1);
 r=await run(browser,{latePrice:true,blocked:true});assert.equal(r.result.stoppedReason,'budget');assert.equal(r.result.results.length,0);assert.equal(r.clicks,0);
 r=await run(browser);r.q.targets[0].vendorItemId='wrong';await assert.rejects(r.c.load(r.q.requestId),/identity/);
}
{
 const r=await run('edge',{manual:true});assert.equal(r.result.mode,'manual');assert.equal(r.result.priorRequestId,r.q.priorRequestId);assert.equal(r.result.manualRequestedAt,r.q.manualRequestedAt);assert.equal(r.opens,2);assert.equal(r.clicks,2);
 const manualQ=structuredClone(r.q);delete r.q.mode;await assert.rejects(r.c.load(r.q.requestId),/mode/);
 Object.assign(r.q,manualQ,{priorRequestId:r.q.requestId});await assert.rejects(r.c.load(r.q.requestId),/window/);
 Object.assign(r.q,manualQ,{deadlineAt:new Date(Date.parse(manualQ.manualRequestedAt)+16*60000).toISOString()});await assert.rejects(r.c.load(r.q.requestId),/window/);
}
const deferred=await run('edge',{priorRetryAfter:{version:1,observedAt:new Date(start-1000).toISOString(),retryNotBefore:new Date(start+3600000).toISOString()}});
assert.equal(deferred.opens,0);assert.equal(deferred.result.stoppedReason,'edge-retry-after-active');
const expired=await run('edge',{priorRetryAfter:{version:1,observedAt:new Date(start-3600000).toISOString(),retryNotBefore:new Date(start-1000).toISOString()}});
assert.equal(expired.opens,2);
const deniedEdge=await run('edge',{edgeStatuses:[403,403,200]});
assert.equal(deniedEdge.opens,2);assert.equal(deniedEdge.result.stoppedReason,'edge-confirmed-denial-limit');assert.equal(deniedEdge.result.results.length,2);
console.log('Three-browser dedicated phase, primary file/catalogue/state isolation, one checkout per target, bounded budgets, direct access-stop and request identity passed.');

for(const writer of ['chrome','whale','edge']){
 const sharedStore={until:0};
 const hit=await run(writer,{sharedStore,edgeStatuses:[429,200,200]});
 assert.equal(hit.opens,1);assert.equal(hit.clicks,0);
 assert.equal(hit.result.stoppedReason,'shared-price-cooldown-active');assert.equal(hit.result.unattemptedKeys.length,2);
 for(const reader of ['chrome','whale','edge']){
   const stopped=await run(reader,{sharedStore});
   assert.equal(stopped.opens,0);assert.equal(stopped.result.unattemptedKeys.length,2);assert.equal(stopped.result.completed,0);
 }
}
const bad=await run('chrome',{sharedStore:{fail:true}});
assert.equal(bad.opens,0);assert.equal(bad.result.stoppedReason,'shared-price-cooldown-unavailable');
console.log('Actual competitor collector: all browser permutations, no opens/checkout on active or unavailable, unattempted separation passed.');
