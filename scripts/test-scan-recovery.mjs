import {readTestFile} from './test-source.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=readTestFile('chrome-extension/background.js','utf8');
const scan=source.slice(source.indexOf('async function scanAll('),source.indexOf('\nconst SCHEDULED_SCAN_TIMES'));
const products=[{brand:'Acer',mtm:'A',productId:'1',itemId:'2',vendorItemId:'3',url:'https://www.coupang.com/vp/products/1?itemId=2&vendorItemId=3',skuId:'private'},
 {brand:'Lenovo',mtm:'B',productId:'4',itemId:'5',vendorItemId:'6',url:'https://www.coupang.com/vp/products/4?itemId=5&vendorItemId=6'}];
async function run(edge=false,recovery=null,failWitness=false,slot='2026-10-07T20:00+09:00',blocked=false,{firstStartedAt=null,elapsedMs=1000,confirmed=false,whale=false,retryDenied=false,failStop=false,frozenSlot=null,failCompletedSave=false,common=false,mutableCatalog=false,edgeStatuses=null,priorRetryAfter=null,failRetryPersistence=false,sharedStore=null,sharedReject=false}={}) {
 const files=[],events=[],sharedArchives=[],state=firstStartedAt?{scheduledScanBudget:{scanSlot:slot,firstStartedAt}}:{};let scanCount=0,stopWrites=0;const actualProducts=edgeStatuses?[...products,{brand:'HP',mtm:'C',productId:'7',itemId:'8',vendorItemId:'9',url:'https://www.coupang.com/vp/products/7?itemId=8&vendorItemId=9'}]:products;
 if(priorRetryAfter)state.edgePriceRetryAfter=priorRetryAfter;
 if(frozenSlot)state.workerInterruptionHandoff={scanSlot:frozenSlot};
 if(whale||common)state.primaryRequest={scanSlot:slot,requestId:'c'.repeat(32),primaryProtocolId:common?'windows-primary-v2':null,targets:common?actualProducts:null,deadlineAt:new Date(Date.parse(slot)+120*60000).toISOString()};
 class Clock extends Date{constructor(...a){super(...(a.length?a:[Date.parse(slot||'2026-10-07T20:00+09:00')+elapsedMs]));}static now(){return Date.parse(slot||'2026-10-07T20:00+09:00')+elapsedMs;}}
 const context={WORKER_INSTANCE_ID:'d'.repeat(32),Date:Clock,URL,Object,Set,crypto:{randomUUID:()=> 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'},navigator:{userAgent:edge?'Edg/1':whale?'Whale/1':'Chrome/1'},isEdgeBrowser:edge,primaryStopRequestId:null,
  createCheckoutTrace:()=>({data:{version:1,events:[]}}),saveCheckoutDiagnosticArchive:async()=>'not-needed',accessDiagnosticTabs:new Map(),saveAccessDiagnosticArchive:async payload=>{if(String(payload?.stopReason).includes('shared-price-cooldown'))sharedArchives.push(payload);return 'not-needed';},saveCompletedScan:async payload=>{if(failCompletedSave)throw Error('completion-save-failed');const filename=payload.recovery?`MarketPulse/edge-recovery-${payload.runId}.json`:'MarketPulse/latest-coupang-scan.json';const id=await context.chrome.downloads.download({url:'data:application/json,'+encodeURIComponent(JSON.stringify(payload)),filename});await context.waitForScanDownload(id,filename);},withScanTimeout:async p=>p,wait:async ms=>{events.push(`wait:${ms}`);if(edgeStatuses)elapsedMs+=ms;},getTargets:async()=>{if(mutableCatalog)throw Error('Mutable catalog must not be used by a common request');return actualProducts;},validateProductCatalog:()=>[],
  waitForScanDownload:async id=>{if(failWitness&&id===1)throw Error('interrupted');events.push('complete:'+id);},
  openScanTab:async()=>{events.push('open');return {id:1};},waitForComplete:async()=>{},scanCoupangTab:async()=>{const index=scanCount++;if(edgeStatuses){const entry=edgeStatuses[index]||{status:200};return {ok:entry.status===200,...(entry.status!==200?{reason:'access-check',accessCheckDetail:'http-'+entry.status}:{}),accessDiagnostic:{observedAt:new Clock().toISOString(),responses:[{route:'product',event:'complete',status:entry.status,at:new Clock().toISOString(),headers:entry.headers||{}}],page:{marker:entry.status===403?'access denied':''}}};}const denied=blocked&&(index===0||retryDenied&&index>=products.length);return {ok:!denied,...(denied?{reason:'access-check',accessCheckDetail:'access-denied-message'}:{}),accessDiagnostic:{observedAt:new Clock().toISOString(),responses:[{route:'product',event:'complete',status:denied&&confirmed&&(!retryDenied||index>=products.length)?403:200}],page:{marker:denied?'access denied':''}}};},collectCheckoutDiscountsForTarget:async()=>({checkoutDiscountStatus:'captured'}),localDay:()=> '2026-10-07',
  chrome:{runtime:{getPlatformInfo:async()=>({}),getManifest:()=>({version:'1.9.55'})},storage:{local:{get:async()=>({...state}),set:async v=>{if(failRetryPersistence&&v.edgePriceRetryAfter)throw Error("synthetic-edge-persistence-failure");Object.assign(state,v);}}},tabs:{query:async()=>[],remove:async()=>{}},
   downloads:{download:async o=>{if(o.filename.includes('access-stop')&&failStop&&(failStop===true||stopWrites++===0))throw Error('stop-save-failed');files.push({...o,data:JSON.parse(decodeURIComponent(o.url.split(',')[1]))});events.push('download:'+files.length);return files.length;}}}};
 if(sharedStore){context.chrome.runtime.sendNativeMessage=async(_host,q)=>{if(sharedStore.fail)throw Error('unavailable');if(q.op==='extend')sharedStore.until=Math.max(sharedStore.until||0,q.untilMs);return {version:1,ok:true,untilMs:sharedStore.until||0,nowMs:Clock.now()};};vm.runInNewContext(readTestFile('chrome-extension/shared-price-cooldown.js','utf8'),context);}
 else {context.SharedPriceCooldown={assert:async()=>{},observe:async()=>0};context.isSharedPriceCooldownError=error=>/shared-price-cooldown-(active|unavailable)/.test(String(error));}
 vm.runInNewContext(readTestFile('chrome-extension/scan-policy.js','utf8')+';'+source.slice(source.indexOf('function isConfirmedAccessDenied('),source.indexOf('async function saveAccessDiagnosticArchive('))+';'+source.slice(source.indexOf('function scanSaveTargets('),source.indexOf('async function saveCompletedScan('))+';'+scan+';this.run=scanAll;',context);
 if(sharedReject)await assert.rejects(context.run(slot,recovery,(whale||common)?'c'.repeat(32):null),/shared-price-cooldown-(active|unavailable)/);
 else if(priorRetryAfter&&Date.parse(priorRetryAfter.retryNotBefore)>Clock.now())await assert.rejects(context.run(slot,recovery),/edge-retry-after-active/);
 else if(failRetryPersistence)await assert.rejects(context.run(slot,recovery),/edge-retry-after-persistence-unavailable/);
 else if(frozenSlot)await assert.rejects(context.run(slot,recovery),/primary-frozen-for-edge/);else if(failCompletedSave)await assert.rejects(context.run(slot,recovery),/completion-save-failed/);else if(failWitness) await assert.rejects(context.run(slot,recovery),/interrupted/); else if(failStop===true)await assert.rejects(context.run(slot,recovery,(whale||common)?'c'.repeat(32):null),/stop-save-failed/); else await context.run(slot,recovery,(whale||common)?'c'.repeat(32):null);
 return {files,events,state,sharedArchives};
}
let f=await run();assert.equal(f.files.length,2);assert.equal(f.files[0].filename,'MarketPulse/scan-start.json');
assert.ok(f.events.indexOf('complete:1')<f.events.indexOf('open'),'No price work precedes durable start witness');
assert.equal(f.files[0].data.targetCount,2);assert.equal(f.files[0].data.targets.some(p=>p.skuId),false);
assert.equal(f.files[0].data.results,undefined,'Start witness is not partial pricing');
assert.equal(f.files[1].data.runId,f.files[0].data.runId);assert.equal(f.files[1].data.complete,true);
f=await run(false,null,true);assert.equal(f.events.includes('open'),false);assert.equal(f.state.running,false);
f=await run(false,null,false,null);assert.equal(f.files.length,1,'Manual scans have no scheduled exit witness');
const recovery={runId:'b'.repeat(32),reason:'chrome-process-exit',chromeRunId:'a'.repeat(32),triggeredAt:new Date().toISOString()};
f=await run(true,recovery);assert.equal(f.files.length,1);assert.equal(f.files[0].filename,'MarketPulse/edge-recovery-'+recovery.runId+'.json');
assert.equal(f.files[0].data.results.length,2,'Edge recollects all targets');assert.equal(f.files[0].data.recovery.reason,'chrome-process-exit');
assert.equal(f.files[0].data.scanSlot,'2026-10-07T20:00+09:00');
f=await run(false,null,false,null,true);
const recovered=f.files[0].data.results[0];assert.equal(recovered.ok,true);assert.equal(recovered.reason,undefined);assert.equal(recovered.retryStatus,'recovered');assert.deepEqual(recovered.accessDiagnostics.map(x=>x.phase),['initial','retry']);assert.equal(recovered.accessDiagnostics[0].reason,'access-check');assert.equal(recovered.accessDiagnostics[1].reason,'ok');
const settings=readTestFile('scripts/set-local-schedule.ps1','utf8');assert.match(settings,/run-scheduled-scan\.ps1/);assert.match(settings,/-ExecutionTimeLimit \(New-TimeSpan -Minutes 120\)/);
console.log('Start witness ordering, no partial prices/SKUID, interrupted witness, manual isolation, full Edge recollection and unique recovery file passed.');
await assert.rejects(run(true,{runId:'b'.repeat(32),reason:'access-check',deadlineAt:'2000-01-01T00:00:00Z'}),/scan-save-recovery-budget-exhausted/);
console.log('Actual Edge collector stops before product work when the inherited recovery budget has expired.');

await assert.rejects(run(false,null,false,'2026-10-26T16:00+09:00',false,{firstStartedAt:'2026-10-26T16:00+09:00',elapsedMs:121*60000}),/scan-save-recovery-budget-exhausted/);
const late=await run(false,null,false,'2026-10-26T16:00+09:00',false,{elapsedMs:75*60000});
assert.equal(Date.parse(late.state.scheduledScanBudget.deadlineAt),Date.parse('2026-10-26T18:20+09:00'));
console.log('Ordinary Chrome restart preserves the first-start budget; delayed collection is capped before upload.');

// Run the actual collector: verified 403 stops BOTH primaries before the next
// product, checkout, competitor work or retry. Never create a publication file.
for(const whale of [false,true]) {
 const slot=whale?'2026-10-30T20:00+09:00':'2026-10-30T16:00+09:00';
 const stopped=await run(false,null,false,slot,true,{confirmed:true,whale});
 assert.equal(stopped.events.filter(x=>x==='open').length,1);
 assert.equal(stopped.files.length,2); // start witness + separate terminal proof
 const proof=stopped.files[1].data;
 assert.equal(proof.complete,false);assert.equal(proof.terminal,true);
 assert.equal(proof.targets.length,2);assert.equal(proof.attemptedCount,1);
 assert.equal(proof.results,undefined);assert.equal(proof.targets.some(x=>x.skuId),false);
 assert.match(stopped.files[1].filename,/access-stop-[a-f0-9]{32}\.json$/);
 assert.equal(stopped.state.lastScanSave,undefined);assert.equal(stopped.state.lastResult,undefined);
 assert.equal(stopped.state.running,false);assert.equal(stopped.state.lastRunSlot,slot);
 if(whale){assert.equal(stopped.state.primaryRequest.handoff,true);assert.equal(stopped.state.primaryRequest.accessStopRunId,proof.runId);}
 const failed=await run(false,null,false,slot,true,{confirmed:true,whale,failStop:true});
 assert.equal(failed.events.filter(x=>x==='open').length,1);assert.equal(failed.state.running,false);
 assert.equal(failed.state.lastAccessStop.terminal,true);assert.equal(failed.state.lastResult,undefined);
}
const edgeDenied=await run(true,recovery,false,'2026-10-30T16:00+09:00',true,{confirmed:true});
assert.equal(edgeDenied.files[0].data.complete,true,'Edge retains bounded full-result error publication; no recursive handoff');
const bounded={...recovery,deadlineAt:'2026-10-30T18:00+09:00'};
const deniedTwice=await run(true,bounded,false,'2026-10-30T16:00+09:00',false,{edgeStatuses:[{status:403},{status:403},{status:200}]});
const deniedPayload=deniedTwice.files[0].data;
assert.equal(deniedTwice.events.filter(x=>x==='open').length,2);
assert.equal(deniedPayload.complete,true);assert.equal(deniedPayload.edgeAccessStop.reason,'edge-confirmed-denial-limit');
assert.equal(deniedPayload.results[2].notAttempted,true);assert.equal(deniedPayload.results[2].checkedAt,null);assert.equal(deniedPayload.results[2].accessDiagnostics,undefined);
const spaced=await run(true,bounded,false,'2026-10-30T16:00+09:00',false,{edgeStatuses:[{status:403,headers:{retryAfterSeconds:50}},{status:200},{status:403}]});
assert.equal(spaced.events.filter(x=>x==='open').length,3);assert.equal(spaced.files[0].data.edgeAccessStop,undefined);
assert.ok(spaced.events.filter(x=>x==='wait:20000').length>=2);
const overBudget=await run(true,bounded,false,'2026-10-30T16:00+09:00',false,{edgeStatuses:[{status:503,headers:{retryAfterSeconds:9999}}]});
assert.equal(overBudget.events.filter(x=>x==='open').length,1);assert.equal(overBudget.files[0].data.edgeAccessStop.reason,'edge-retry-after-budget');
assert.equal(overBudget.state.edgePriceRetryAfter.retryNotBefore,overBudget.files[0].data.edgeAccessStop.retryNotBefore);
const nextSlot='2026-10-30T18:00+09:00';
const later={...bounded,deadlineAt:'2026-10-30T20:00+09:00',runId:'e'.repeat(32)};
const blockedNext=await run(true,later,false,nextSlot,false,{priorRetryAfter:overBudget.state.edgePriceRetryAfter});
assert.equal(blockedNext.events.filter(x=>x==='open').length,0);assert.equal(blockedNext.files.length,0);assert.equal(blockedNext.state.running,false);
const badStore=await run(true,bounded,false,'2026-10-30T16:00+09:00',false,{edgeStatuses:[{status:503,headers:{retryAfterSeconds:9999}}],failRetryPersistence:true});
assert.equal(badStore.events.filter(x=>x==='open').length,1);assert.equal(badStore.files.length,0);assert.equal(badStore.state.running,false);
const rateLimited=await run(true,bounded,false,'2026-10-30T16:00+09:00',false,{edgeStatuses:[{status:429}]});
assert.equal(rateLimited.events.filter(x=>x==='open').length,1);assert.equal(rateLimited.files[0].data.edgeAccessStop.reason,'edge-rate-limit-no-guidance');
console.log('Edge: two consecutive confirmed denials, reset on success, Retry-After wait, original deadline and 429 without guidance passed.');
const manualDenied=await run(false,null,false,null,true,{confirmed:true});
assert.equal(manualDenied.files[0].data.complete,true,'Unscheduled manual scan has no automatic Windows handoff');
console.log('Confirmed 403 stops Chrome/Whale, freezes retry, retains full targets without partial prices, isolates manual/Edge and handles failed proof writes.');

const retryStop=await run(false,null,false,'2026-10-30T16:00+09:00',true,{confirmed:true,retryDenied:true});
assert.equal(retryStop.events.filter(x=>x==='open').length,3);
assert.equal(retryStop.files[1].data.attempt.phase,'retry');assert.equal(retryStop.files[1].data.complete,false);
assert.equal(retryStop.state.lastResult,undefined);

for(const whale of [false,true]) {
 const recoveredProof=await run(false,null,false,whale?'2026-10-30T20:00+09:00':'2026-10-30T16:00+09:00',true,{confirmed:true,whale,failStop:'once'});
 assert.match(recoveredProof.files[1].filename,/access-stop-[a-f0-9]{32}-saved\.json$/);
 assert.equal(recoveredProof.events.filter(x=>x==='open').length,1);
 assert.equal(recoveredProof.state.lastResult,undefined);
}
console.log('A transient stop-proof write failure uses one unique fallback without re-collecting or publishing partial prices.');

// The real collector, including success summaries and immediate 403 stop, uses the seven-day 40-second window.
for(const [day,arm,ms] of [['03','B',40000],['04','B',40000],['05','B',40000],['06','B',40000],['07','B',40000],['08','B',40000],['09','B',40000]]) {
 for(const hour of day<'06'?['08','16']:day==='06'?['08','15']:['07','15']) {
  const slot=`2026-11-${day}T${hour}:00+09:00`;
  for(let restart=0;restart<2;restart++) {
   const x=await run(false,null,false,slot);
   const summary=x.files.find(f=>f.filename.includes('cadence-summary')).data;
   assert.equal(summary.arm,arm);assert.equal(summary.delayMs,ms);
   assert.equal(summary.productOperations,2);assert.equal(summary.checkoutOperations,2);
   assert.equal(summary.waits.length,2);assert.equal(summary.waits[0].configuredMs,ms);
   assert.equal(summary.first403,null);assert.equal(x.events.filter(e=>e==='wait:20000').length,ms===40000?4:2);
   assert.equal(JSON.stringify(summary).includes('private'),false);assert.equal(summary.results,undefined);
  }
 }
}
const bstop=await run(false,null,false,'2026-11-04T16:00+09:00',true,{confirmed:true});
const bs=bstop.files.find(f=>f.filename.includes('cadence-summary')).data;
assert.equal(bs.first403.ordinal,1);assert.equal(bs.productOperations,1);assert.equal(bs.checkoutOperations,0);
assert.equal(bs.waits.length,0);assert.equal(bstop.state.lastResult,undefined);
await assert.rejects(run(false,null,false,'2026-11-04T08:00+09:00',false,{firstStartedAt:'2026-11-04T08:00+09:00',elapsedMs:121*60000}),/budget-exhausted/);
console.log('Seven-day real collector: fourteen slots, deterministic restarts, waits, success metadata, immediate 403 and inherited budget passed.');

const frozen=await run(false,null,false,'2026-11-04T08:00+09:00',false,{frozenSlot:'2026-11-04T08:00+09:00'});
assert.equal(frozen.events.includes('open'),false);assert.equal(frozen.files.length,0);
const failedSave=await run(false,null,false,'2026-11-04T08:00+09:00',false,{failCompletedSave:true});
assert.equal(failedSave.state.lastCadenceSummary.outcome,'interrupted-or-failed');
assert.equal(failedSave.state.lastCadenceSummary.completionSaved,false);
assert.equal(failedSave.state.lastResult,undefined);
console.log('Persisted primary handoff blocks restart; failed completion storage never reports saved.');

for(const whale of [false,true]){
 const slot=whale?'2026-11-04T12:00+09:00':'2026-11-04T08:00+09:00';
 const x=await run(false,null,false,slot,false,{whale,common:true});
 const witness=x.files[0],result=x.files.find(f=>f.data.complete===true).data;
 assert.equal(witness.data.browser,whale?'whale':'chrome');
 assert.equal(witness.data.primaryProtocolId,'windows-primary-v2');
 assert.equal(result.primaryRequestId,'c'.repeat(32));
 assert.equal(result.primaryProtocolId,'windows-primary-v2');
 assert.match(witness.filename,new RegExp('MarketPulse/'+(whale?'whale':'chrome')+'-scan-start-'));
 const summary=x.files.find(f=>f.filename.includes('cadence-summary'));
 if(whale){assert.equal(summary,undefined)}else{assert.equal(summary.data.delayMs,40000)}
 const denied=await run(false,null,false,slot,true,{whale,common:true,confirmed:true});
 const proof=denied.files.find(f=>f.filename.includes('access-stop')).data;
 assert.equal(proof.browser,whale?'whale':'chrome');assert.equal(proof.primaryRequestId,'c'.repeat(32));assert.equal(proof.primaryProtocolId,'windows-primary-v2');
 assert.equal(denied.events.filter(e=>e==='open').length,1);assert.equal(denied.state.lastResult,undefined);
}
console.log('Common Chrome/Whale real collectors preserve request, protocol, cadence and immediate 403 handoff.');

for(const whale of [false,true]){const x=await run(false,null,false,whale?'2026-11-04T12:00+09:00':'2026-11-04T08:00+09:00',false,{whale,common:true,mutableCatalog:true});assert.equal(x.files.find(f=>f.data.complete===true).data.results.length,2);}
console.log('Common collectors use pinned request targets even when the mutable catalog reader fails.');

/* Actual shared-policy integration, separate from legacy Edge guard unit cases. */
for(const writer of ['chrome','whale','edge']){
 const sharedStore={until:0};
 const slot='2026-12-30T07:00+09:00';
 const hit=await run(writer==='edge',writer==='edge'?recovery:null,false,slot,false,{whale:writer==='whale',common:writer!=='edge',sharedStore,sharedReject:true,edgeStatuses:[{status:429,headers:{retryAfterSeconds:7200}}]});
 assert.equal(hit.events.filter(x=>x==='open').length,1);
 assert.equal(hit.sharedArchives[0].results.filter(r=>r.notAttempted).length,2);
 assert.equal(hit.state.lastResult,undefined);
 for(const reader of ['chrome','whale','edge']){
   const deferred=await run(reader==='edge',reader==='edge'?recovery:null,false,slot,false,{whale:reader==='whale',common:reader!=='edge',sharedStore,sharedReject:true});
   assert.equal(deferred.events.includes('open'),false);
   assert.equal(deferred.sharedArchives[0].results.every(r=>r.notAttempted),true);
 }
}
const unavailable=await run(false,null,false,'2026-12-30T07:00+09:00',false,{common:true,sharedStore:{fail:true},sharedReject:true});
assert.equal(unavailable.events.includes('open'),false);
const deny={until:0};
const denied=await run(false,null,false,'2026-12-30T07:00+09:00',true,{common:true,confirmed:true,sharedStore:deny});
assert.equal(denied.events.filter(x=>x==='open').length,1);
assert.ok(deny.until>0);assert.ok(denied.files.some(f=>f.filename.includes('access-stop')));
console.log('Actual scanAll shared policy: cross-browser zero opens while active, 429 unattempted archive, confirmed 403 write-before-proof, unavailable fail-closed passed.');
