import assert from 'node:assert/strict';
import {workflows,provedStartupFailure,chooseRecovery,confirmedTransientStartup} from './ci-recovery-controller.mjs';
const head='a'.repeat(40),repo='owner/repo',now=Date.parse('2026-12-27T07:00:00Z');
const base=(i,extra={})=>({id:100+i,name:workflows[i].name,path:'.github/workflows/'+workflows[i].file,head_branch:'main',head_repository:{full_name:repo},event:workflows[i].event,head_sha:head,status:'completed',conclusion:'failure',run_attempt:1,created_at:new Date(now-60000).toISOString(),...extra});
const startup={name:'windows_history',status:'completed',conclusion:'startup_failure',steps:[{name:'Set up job',conclusion:'failure'},{name:'Validate',conclusion:'skipped'}]};
const ok=['update','windows_history','deploy'].map(name=>({name,status:'completed',conclusion:'success'}));
const choose=(runs,jobs={100:[startup],101:[startup],102:[startup]},over={})=>chooseRecovery({head,repo,now,runs,loadJobs:async id=>jobs[id]||[],loadStartupEvidence:async()=>["The job was not acquired by Runner of type hosted even after multiple attempts."],...over});
assert.ok(provedStartupFailure(base(0),[startup]));
assert.ok(confirmedTransientStartup(['The job was not acquired by Runner of type hosted even after multiple attempts.']));
for(const messages of [[],['unknown startup error'],['Permission denied'],['The job was not acquired by Runner of type hosted even after multiple attempts.','Resource not accessible by integration; permission denied']]){
 assert.equal(confirmedTransientStartup(messages),false);
 assert.equal(await choose([[base(0)],[],[]],undefined,{loadStartupEvidence:async()=>messages}),null);
}
assert.equal(await chooseRecovery({head,repo,now,runs:[[base(0)],[],[]],loadJobs:async()=>[startup]}),null);
assert.equal((await choose([[base(0)],[],[]])).runId,100);
assert.equal((await choose([[base(0,{run_attempt:2})],[],[]])).attempt,2);
assert.equal(await choose([[base(0,{run_attempt:3})],[],[]]),null);
assert.equal(await choose([[base(0,{head_sha:'b'.repeat(40)})],[],[]]),null);
assert.equal(await choose([[base(0,{event:'workflow_dispatch'})],[],[]]),null);
assert.equal(await choose([[base(0,{head_repository:{full_name:'fork/repo'}})],[],[]]),null);
assert.equal(await choose([[base(0)],[base(1,{status:'in_progress'})],[]]),null);
assert.equal(await choose([[base(0)],[base(1,{status:'queued'})],[]]),null);
assert.equal(await choose([[base(0,{created_at:new Date(now-4*3600000).toISOString()})],[],[]]),null);
assert.equal(await choose([[base(0,{conclusion:'success'}),base(0,{id:99,created_at:new Date(now-120000).toISOString()})],[],[]]),null);
for(const j of [
  {...startup,conclusion:'failure',steps:[{name:'Validate dashboard data',conclusion:'failure'}]},
  {...startup,conclusion:'timed_out',steps:[{name:'Windows regression',conclusion:'timed_out'}]},
  {...startup,steps:[]},
  {...startup,steps:[{name:'Set up job',conclusion:'success'},{name:'Deploy dashboard',conclusion:'failure'}]},
  {...startup,status:'in_progress'}
])assert.equal(await choose([[base(0)],[],[]],{100:[j]}),null);
assert.equal(await choose([[base(0)],[],[]],{100:[startup,{...startup,name:'update',conclusion:'failure'}]}),null);
assert.equal(await choose([[base(0,{conclusion:'success'})],[base(1)],[]],{100:ok,101:[startup]}).then(x=>x.runId),101);
assert.equal(await choose([[base(0,{conclusion:'success'})],[base(1)],[]],{100:ok.filter(j=>j.name!=='deploy'),101:[startup]}),null);
assert.equal(await choose([[],[],[base(2)]],{102:[startup]}),null);
assert.equal(await choose([[base(0,{conclusion:'success'})],[],[base(2)]],{100:ok,102:[startup]}).then(x=>x.runId),102);
console.log('CI recovery: same SHA, explicit runner startup evidence, max two accepted reruns, stale/busy/manual/unknown/deterministic exclusions and upstream publication proof passed.');
