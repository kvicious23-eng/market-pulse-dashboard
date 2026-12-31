import {readTestFile} from './test-source.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {DailyCsv,kstDay,supplierDownload,csvName} from '../supplier-hub-extension/daily-csv-core.mjs';
const fixed=Date.parse('2026-10-08T08:15:00+09:00');
function fixture(saved={}){
  const f={saved:structuredClone(saved),now:fixed,ready:true,auth:{status:'connected'},items:[],clicks:0,checks:0,publications:0};
  f.io={now:()=>f.now,load:async()=>structuredClone(f.saved),save:async s=>{f.saved=structuredClone(s);},signal:async()=>({ready:f.ready,day:kstDay(f.now),completedAt:new Date(f.now).toISOString()}),authenticate:async()=>f.auth,openPage:async()=>({status:'page_opened'}),click:async()=>{assert.equal(f.saved.stage,'download');assert.ok(f.saved.requestedAt);f.clicks++;return {ok:true};},downloads:async()=>f.items,validate:async()=>{f.checks++;return f.valid||{ok:true,asOfDate:'2026-10-07',monthThrough:'2026-10-07'};},publishStatus:async()=>{f.publications++;}};
  return f;
}
const download=f=>({id:12,filename:'C:\\Users\\Test\\Downloads\\MarketPulse\\basic_operation_rocket_2026100120261007.csv',startTime:new Date(f.now).toISOString(),state:'complete',url:'blob:https://supplier.coupang.com/a',referrer:'https://supplier.coupang.com/rpd/web-v2/basic/rocket'});
let f=fixture();f.ready=false;await new DailyCsv(f.io).tick();assert.equal(f.clicks,0);assert.equal(f.saved.day,undefined);
f=fixture();let daily=new DailyCsv(f.io);await Promise.all([daily.tick(),daily.tick()]);assert.equal(f.clicks,1);assert.equal(f.checks,0);assert.equal(f.saved.stage,'download');
// Recover after worker termination without clicking twice; wait for real completion.
f.items=[{...download(f),state:'in_progress'}];daily=new DailyCsv(f.io);await daily.tick();assert.equal(f.clicks,1);assert.equal(f.checks,0);
f.items[0].state='complete';await daily.tick();assert.equal(f.saved.stage,'complete');assert.equal(f.checks,1);await daily.tick();assert.equal(f.clicks,1);assert.equal(f.publications,1);
f=fixture();f.auth={status:'verification_required',reason:'additional_verification'};await new DailyCsv(f.io).tick();assert.equal(f.saved.stage,'stopped');assert.equal(f.clicks,0);
f.auth={status:'connected'};f.io.authState=async()=>f.auth;await new DailyCsv(f.io).tick();assert.equal(f.saved.stage,'download');assert.equal(f.clicks,1,'Restored authentication continues before a first request');
f=fixture();f.auth={status:'connection_error',reason:'local_host_or_browser_error'};daily=new DailyCsv(f.io);for(let i=0;i<5;i++)await daily.tick();assert.equal(f.saved.stage,'stopped');assert.equal(f.clicks,0);
f=fixture();daily=new DailyCsv(f.io);await daily.tick();f.items=[{...download(f),state:'interrupted'}];await daily.tick();assert.equal(f.saved.reason,'csv_download_interrupted');assert.equal(f.checks,0);
f=fixture();daily=new DailyCsv(f.io);await daily.tick();f.valid={ok:false,reason:'csv_period_mismatch'};f.items=[download(f)];await daily.tick();assert.equal(f.saved.stage,'stopped');assert.equal(f.saved.reason,'csv_period_mismatch');assert.equal(f.publications,0);
f=fixture();daily=new DailyCsv(f.io);await daily.tick();f.now+=21*60000;await new DailyCsv(f.io).tick();assert.equal(f.saved.stage,'uncertain');assert.equal(f.clicks,1);
f=fixture();daily=new DailyCsv(f.io);await daily.tick();f.items=[download(f),{...download(f),id:13}];await daily.tick();assert.equal(f.saved.stage,'uncertain');assert.equal(f.checks,0);
f=fixture();daily=new DailyCsv(f.io);await daily.tick();assert.equal(supplierDownload({...download(f),url:'https://evil.test/a',referrer:'https://evil.test/'},f.saved),false);assert.equal(supplierDownload({...download(f),startTime:'2026-10-07T08:00:00+09:00'},f.saved),false);assert.equal(csvName('../other.csv'),'');
f.now=Date.parse('2026-10-09T07:59:00+09:00');f.ready=false;await new DailyCsv(f.io).tick();assert.equal(f.clicks,1,'Yesterday is not retried as today');
assert.equal(kstDay(Date.parse('2026-10-07T15:00:00Z')),'2026-10-08');
const worker=readTestFile('chrome-extension/background.js','utf8');assert.match(worker,/browser:[^\n]+\n\s+scanSlot,/);
const supplier=readTestFile('supplier-hub-extension/background.js','utf8');assert.match(supplier,/delta\.state\?\.current!=='complete'/);
assert.match(supplier,/if\(!await tab\(id\)\)[\s\S]{0,300}premium\.check\(true,\{automatic\}\)/,'A durable export recovers its official page after browser restart');
assert.doesNotMatch(supplier,/chrome\.downloads\.onDeterminingFilename\.addListener/,'Supplier must not intercept price/catalogue/start-witness download filenames');
assert.equal(supplierDownload({...download(f),filename:'C:\\Users\\Test\\Downloads\\basic_operation_rocket_2026100120261007.csv',startTime:new Date(f.now).toISOString()}, {requestedAt:new Date(f.now).toISOString()}),true,'The original CSV in Downloads is accepted without a renaming listener');
assert.match(supplier,/daily\.read\(\)\)\.day===kstDay\(Date\.now\(\)\)/,'Automatic authentication monitoring waits for this morning signal');
console.log('Daily CSV: morning gate, single request, worker recovery, real download completion, authentication stops, ambiguity and date validation passed.');

// A delayed export control must not arm a download until it is ready.
f=fixture();f.io.prepare=async()=>({ok:false,reason:'csv_button_missing'});daily=new DailyCsv(f.io);
await daily.tick();assert.equal(f.saved.stage,'page');assert.equal(f.saved.requestedAt,undefined);assert.equal(f.clicks,0);
f.io.prepare=async()=>({ok:true});await daily.tick();assert.equal(f.clicks,1);
// Exhausted readiness retries do not loop forever after authentication succeeds.
f=fixture();f.io.authState=async()=>f.auth;f.io.prepare=async()=>({ok:false,reason:'csv_button_missing'});daily=new DailyCsv(f.io);
for(let i=0;i<8;i++)await daily.tick();assert.equal(f.saved.stage,'stopped');assert.equal(f.saved.pageChecks,5);assert.equal(f.clicks,0);
// Legacy explicit no-click stop resumes only when download history is empty.
f=fixture({day:kstDay(fixed),stage:'stopped',reason:'csv_button_missing',requestedAt:new Date(fixed).toISOString()});
await new DailyCsv(f.io).tick();assert.equal(f.clicks,1);
f=fixture({day:kstDay(fixed),stage:'stopped',reason:'csv_button_missing',requestedAt:new Date(fixed).toISOString()});f.items=[download(f)];
await new DailyCsv(f.io).tick();assert.equal(f.clicks,0);assert.equal(f.saved.stage,'download');
f=fixture({day:kstDay(fixed),stage:'stopped',reason:'csv_click_error',requestedAt:new Date(fixed).toISOString()});
await new DailyCsv(f.io).tick();assert.equal(f.clicks,0);assert.equal(f.saved.stage,'stopped');
console.log('Readiness and legacy no-click recovery passed; unknown clicks remain blocked.');

f=fixture();f.io.prepare=async()=>({ok:false,reason:'csv_login_required'});await new DailyCsv(f.io).tick();assert.equal(f.saved.stage,'authentication');assert.equal(f.clicks,0);assert.equal(f.saved.requestedAt,undefined);

// Opening the export form and submitting its request are separately durable.
f=fixture();let submits=0;f.io.exportForm=async(job,submit)=>{if(submit){assert.ok(f.saved.exportRequestAt);submits++;return {phase:'requested'};}return {phase:'form'};};
daily=new DailyCsv(f.io);await daily.tick();assert.equal(submits,1);assert.equal(f.saved.exportClicked,true);await new DailyCsv(f.io).tick();assert.equal(submits,1);
f=fixture();f.io.exportForm=async(job,submit)=>submit?{phase:'unverified',reason:'export_request_disabled'}:{phase:'form'};await new DailyCsv(f.io).tick();assert.equal(f.saved.stage,'uncertain');assert.ok(f.saved.exportRequestAt);

f=fixture();let received=0;f.io.exportForm=async(job,submit)=>({phase:submit?'requested':'form'});f.io.receiveFile=async(job,click)=>{if(click){assert.equal(f.saved.exportRequestId,'123');assert.ok(f.saved.fileClickAt);received++;return {phase:'clicked'};}return {phase:'ready',requestId:'123'};};await new DailyCsv(f.io).tick();assert.equal(received,1);await new DailyCsv(f.io).tick();assert.equal(received,1);

// A late server row is recovered from the same durable request after 65 minutes.
// It must not submit a replacement export.
f=fixture({day:kstDay(fixed),stage:'uncertain',reason:'csv_download_not_observed',requestedAt:new Date(fixed-66*60000).toISOString(),exportRequestAt:new Date(fixed-66*60000).toISOString(),exportClicked:true});
let lateChecks=0,lateClicks=0,lateSubmits=0;
f.io.exportForm=async(job,submit)=>{if(submit)lateSubmits++;return {phase:'form'};};
f.io.receiveFile=async(job,click)=>{lateChecks++;if(click){lateClicks++;return {phase:'clicked'};}return {phase:'ready',requestId:'2963723'};};
await new DailyCsv(f.io).tick();assert.equal(lateSubmits,0);assert.equal(lateChecks,2);assert.equal(lateClicks,1);assert.equal(f.saved.exportRequestId,'2963723');assert.equal(f.saved.stage,'download');

// KST day-only download matching spans UTC midnight and ignores request clock time.
const calendarJob={requestedAt:'2026-10-08T14:00:59.999+09:00'};
const calendarDownload={...download(f),startTime:'2026-10-07T15:00:00Z'};
assert.equal(supplierDownload(calendarDownload,calendarJob),true);
assert.equal(supplierDownload({...calendarDownload,startTime:'2026-10-07T14:59:59.999Z'},calendarJob),false);
assert.equal(supplierDownload({...calendarDownload,startTime:'2026-10-08T15:00:00Z'},calendarJob),false);
assert.equal(supplierDownload({...calendarDownload,startTime:'invalid'},calendarJob),false);
assert.match(supplier,/startedAfter:new Date\(kstDay\(Date.parse\(job.requestedAt\)\)\+'T00:00:00\+09:00'\)/);

// Native clock readiness needs no price JSON, including absent/failed price runs.
f=fixture();f.io.signal=async()=>({version:3,ready:true,source:'independent',day:kstDay(f.now)});
await new DailyCsv(f.io).tick();assert.equal(f.clicks,1);assert.equal(f.saved.scanBrowser,'independent');assert.equal(f.saved.scanRunId,null);
const bridge=readTestFile('scripts/supplier-daily-bridge.ps1','utf8');
assert.match(bridge,/\$signal=Get-SupplierInventorySignal \$now/);
assert.doesNotMatch(bridge,/Read-SupplierLocalState \$signalPath/,'Stale price readiness must not bypass the inventory clock');

const {supplierCsvNames}=await import('../supplier-hub-extension/daily-csv-core.mjs');
assert.deepEqual(supplierCsvNames('2026-11-01'),['basic_operation_rocket_2026100120261031','basic_operation_rocket_2026103120261031']);
assert.deepEqual(supplierCsvNames('2027-01-01'),['basic_operation_rocket_2026120120261231','basic_operation_rocket_2026123120261231']);
assert.deepEqual(supplierCsvNames('2028-03-01'),['basic_operation_rocket_2028020120280229','basic_operation_rocket_2028022920280229']);
assert.deepEqual(supplierCsvNames('2026-11-02'),['basic_operation_rocket_2026110120261101']);
assert.throws(()=>supplierCsvNames('2026-02-30'));

f=fixture();daily=new DailyCsv(f.io);await daily.tick();f.items=[download(f)];
f.valid={ok:false,reason:'csv_queue_busy'};await daily.tick();
assert.equal(f.saved.stage,'validating');assert.equal(f.saved.downloadId,f.items[0].id);
f.valid=null;await daily.tick();
assert.equal(f.saved.stage,'complete');assert.equal(f.clicks,1);assert.equal(f.checks,2);
assert.match(supplier,/if\(!state\.enabled\)await connector\.save\(\{\.\.\.state,enabled:true\}\);\s+await schedule\(\);/);
console.log('Transient queue lock retries the same completed download; Edge ensures session monitoring is scheduled.');

const {supplierBatchRetrySlot}=await import('../supplier-hub-extension/daily-csv-core.mjs');
const at=t=>Date.parse('2026-10-08T'+t+'+09:00');
for(const t of ['09:00','09:30','11:00','14:00','18:00']){
  assert.equal(supplierBatchRetrySlot(at(t+':00')),'2026-10-08T'+t+'+09:00');
  assert.ok(supplierBatchRetrySlot(at(t+':00')+599999));
  assert.equal(supplierBatchRetrySlot(at(t+':00')+600000),'');
}
for(const t of ['08:59:59','09:29:59'])assert.equal(supplierBatchRetrySlot(at(t)),'');
assert.equal(supplierBatchRetrySlot(at('10:59:59')),'');
f=fixture();f.valid={ok:false,reason:'csv_period_incomplete',status:'batch_lag'};
let grants=0;
f.io.batchRetry=async(job,slot)=>{grants++;assert.equal(job.batchEvidenceRecorded,true);return {ready:true,day:job.day,scanSlot:slot}};
daily=new DailyCsv(f.io);await daily.tick();const old=download(f);f.items=[old];await daily.tick();
assert.equal(f.saved.stage,'stopped');assert.equal(f.saved.batchEvidenceRecorded,true);
await daily.tick();assert.equal(grants,0);assert.equal(f.clicks,1);
f.now=at('09:01:00');await daily.tick();assert.equal(grants,1);assert.equal(f.clicks,2);
assert.equal(f.saved.batchRetrySlot,'2026-10-08T09:00+09:00');assert.equal(f.saved.previousDownloadId,12);
assert.equal(f.saved.stage,'download');assert.equal(f.checks,1);
assert.equal(supplierDownload(old,f.saved),false);
assert.equal(supplierDownload({...download(f),id:14,filename:'C:\\Downloads\\basic_operation_rocket_2026100120261006.csv'},f.saved),false);
f.items.push({...download(f),id:13,filename:'C:\\Downloads\\basic_operation_rocket_2026100120261007 (1).csv'});await daily.tick();
assert.equal(f.saved.stage,'stopped');assert.equal(f.saved.downloadId,13);
f.now=at('09:31:00');await daily.tick();assert.equal(grants,2);assert.equal(f.clicks,3);
f.items.push({...download(f),id:14});f.valid=null;await daily.tick();assert.equal(f.saved.stage,'complete');assert.equal(f.checks,3);
f.now=at('18:00:00');await daily.tick();assert.equal(grants,2);assert.equal(f.clicks,3);assert.equal(f.publications,1);
// Earlier downloaded same-day CSV remains an observation, not the new result.
f=fixture();f.saved={day:kstDay(fixed),stage:'stopped',reason:'csv_period_incomplete',requestedAt:new Date(fixed).toISOString(),downloadId:12};f.items=[download(f)];
f.io.validate=async p=>{assert.equal(p.batchEvidenceOnly,true);assert.equal(p.downloadId,12);return {ok:false,reason:'csv_period_incomplete',status:'batch_lag'}};
f.io.batchRetry=async()=>{throw Error('no grant outside slot')};await new DailyCsv(f.io).tick();
assert.equal(f.saved.batchEvidenceRecorded,true);assert.equal(f.clicks,0);
// Generic incomplete CSV, auth/unknown download, or uncertainty never arms a grant.
for(const state of [
 {stage:'stopped',reason:'csv_period_incomplete',batchEvidenceChecked:true,batchEvidenceRecorded:false,downloadId:12},
 {stage:'stopped',reason:'credential_error'}, {stage:'uncertain',reason:'csv_download_ambiguous',downloadId:12},
 {stage:'stopped',reason:'csv_download_interrupted',downloadId:12} ]){
 f=fixture({day:kstDay(fixed),requestedAt:new Date(fixed).toISOString(),...state});f.now=at('11:01:00');f.io.batchRetry=async()=>{throw Error('Unexpected grant')};
 await new DailyCsv(f.io).tick();assert.equal(f.clicks,0);
}
f=fixture({day:kstDay(fixed),stage:'authentication',batchRetrySlot:'2026-10-08T11:00+09:00'});f.now=at('11:11:00');
await new DailyCsv(f.io).tick();assert.equal(f.saved.reason,'batch_retry_start_window_expired');assert.equal(f.clicks,0);
console.log('Batch retry: exact KST windows, stale-only grant, new download isolation, legacy terminal evidence, success cancels later slots, and protected stops passed.');

/* Maintenance incident regression: no synthetic CSV, browser, native host or credentials. */
{
  const {ReadOnlyWatchProbe,maintenanceBusyReasons}=await import('../supplier-hub-extension/watch-probe-core.mjs');
  const defer=()=>{let resolve;const promise=new Promise(r=>{resolve=r;});return {promise,resolve};};
  const cycle=()=>new Promise(r=>setImmediate(r));
  let q=fixture();q.ready=false;let saves=0,inspections=0;const load=q.io.load;
  q.io.load=async()=>{throw Error('fixture_initial_read_failure');};
  q.io.save=async()=>{saves++;};q.io.inspect=async()=>{inspections++;};
  let d=new DailyCsv(q.io);
  await assert.rejects(d.tick(),/fixture_initial_read_failure/);
  assert.equal(d.running,false);assert.equal(d.runningSince,null);assert.equal(d.activePhase,null);
  assert.equal(saves,0);assert.equal(inspections,0);
  q.io.load=load;await d.tick();assert.equal(d.running,false);assert.equal(q.clicks,0);

  q=fixture({day:kstDay(fixed),stage:'download',requestedAt:new Date(fixed).toISOString()});
  q.items=[download(q)];q.valid={ok:false,reason:'csv_period_incomplete',status:'batch_lag'};
  const gate=defer(),started=defer(),save=q.io.save;
  q.io.save=async value=>{if(value.stage==='stopped'){started.resolve();await gate.promise;}await save(value);};
  let seen; q.io.inspect=async()=>{seen=q.saved.stage;};
  d=new DailyCsv(q.io);const pending=d.tick();await started.promise;
  assert.equal(d.running,true);assert.equal(q.saved.stage,'validating');
  await d.tick();assert.equal(q.checks,1);assert.equal(q.clicks,0);
  gate.resolve();await pending;assert.equal(seen,'stopped');assert.equal(d.running,false);

  q=fixture();q.ready=false;let reads=0;const original=q.io.load;
  q.io.load=async()=>{if(++reads===2)throw Error('fixture_cleanup_read_failure');return original();};
  d=new DailyCsv(q.io);await assert.rejects(d.tick(),/fixture_cleanup_read_failure/);
  assert.equal(d.running,false);assert.equal(d.activePhase,null);

  const probe=new ReadOnlyWatchProbe({timeoutMs:15});
  const late=defer();let calls=0,aborted=false;
  const stalled=await probe.run(async signal=>{calls++;await late.promise;aborted=signal.aborted;return 'late-result';});
  assert.deepEqual(stalled,{ok:false,reason:'watch_probe_timeout'});
  assert.ok(probe.pending);assert.deepEqual(maintenanceBusyReasons({watchProbePending:true}),['edge_watch_pending']);
  assert.deepEqual(await probe.run(async()=>{calls++;}),{ok:false,reason:'watch_probe_pending'});
  assert.equal(calls,1);late.resolve();await cycle();assert.equal(aborted,true);assert.equal(probe.pending,null);
  assert.deepEqual(await probe.run(async()=>({state:'authenticated'})),{ok:true,value:{state:'authenticated'}});
  assert.deepEqual(await probe.run(async()=>{throw Error('mock tab query');}),{ok:false,reason:'watch_probe_failed'});
  assert.equal(probe.pending,null);
  assert.deepEqual(maintenanceBusyReasons({dailyRunning:true,connectorRunning:true,premiumRunning:true,csvClickRunning:true,edgeWatchRunning:true,watchProbePending:true,stage:'download'}),['daily_tick','session_check','premium_check','csv_click','edge_watch','edge_watch_pending','csv_download']);
  assert.deepEqual(maintenanceBusyReasons({stage:'validating'}),['csv_validating']);
  assert.deepEqual(maintenanceBusyReasons({stage:'stopped'}),[]);
  // A read-only caller timeout must release the DailyCsv tick, not the unresolved probe.
  q=fixture({day:kstDay(fixed),stage:'stopped',requestedAt:new Date(fixed).toISOString(),reason:'csv_period_mismatch'});
  const held=defer();q.io.claim=async()=>false;q.io.inspect=()=>probe.run(()=>held.promise);
  d=new DailyCsv(q.io);await d.tick();assert.equal(d.running,false);assert.ok(probe.pending);
  assert.equal(q.clicks,0);assert.equal(q.checks,0);assert.equal(q.saved.stage,'stopped');
  held.resolve();await cycle();assert.equal(probe.pending,null);
  const maintenance=readTestFile('supplier-hub-extension/maintenance.js','utf8');
  assert.match(maintenance,/status:health\.busy\?'busy'/);
  assert.match(supplier,/watchProbePending:!!watchProbe\.pending/);
  assert.match(supplier,/premiumRunning:premium\.running/);
  console.log('Maintenance diagnostics: initial read rejection, save ordering, cleanup rejection, read-only timeout/late result, non-overlap, fail-closed health and unchanged terminal state passed.');
}

{
  const {supplierPublicationComplete,supplierScheduledAuthRequired}=await import('../supplier-hub-extension/daily-csv-core.mjs');
  const day='2026-12-30', proof={ok:true,day,status:'published',deploymentVerified:true,publicationCommit:'a'.repeat(40)};
  for(const browser of ['chrome','edge']){
    assert.equal(supplierPublicationComplete(proof,day),true,browser);
    for(const patch of [{ok:false},{day:'2026-12-29'},{status:'pending'},{deploymentVerified:false},{publicationCommit:'invalid'}])
      assert.equal(supplierPublicationComplete({...proof,...patch},day),false,browser);
    assert.equal(supplierPublicationComplete(undefined,day),false,browser);
    assert.equal(supplierPublicationComplete(proof,'2026-12-31'),false,browser);
  }
  for(const browser of ['chrome','edge']){
    const notQueued={ok:true,day,status:'not_queued',deploymentVerified:false};
    assert.equal(supplierScheduledAuthRequired(notQueued,day,{}),true,browser);
    for(const status of ['queued','published','failed','pending','proof_unavailable','invalid'])
      assert.equal(supplierScheduledAuthRequired({...notQueued,status},day,{}),false,browser);
    for(const reply of [undefined,null,{},proof,{...notQueued,ok:false},{...notQueued,day:'2026-12-29'},{...notQueued,deploymentVerified:true},{...notQueued,deploymentVerified:undefined}])
      assert.equal(supplierScheduledAuthRequired(reply,day,{}),false,browser);
    assert.equal(supplierScheduledAuthRequired(notQueued,day,{day,stage:'complete'}),false,browser);
    assert.equal(supplierScheduledAuthRequired(notQueued,day,{day:'2026-12-29',stage:'complete'}),true,browser);
  }
  assert.match(supplier,/if\(!supplierScheduledAuthRequired\(proof,day,job\)\)return;\s*if\(supplierBrowser===/);
  assert.match(supplier,/message\.type==='CHECK'\)\s*\{const result=await connector\.check\(\)/);
  console.log('Post-publication scheduled authentication gate: proved, pending, missing, next-day and manual behavior passed.');
}
