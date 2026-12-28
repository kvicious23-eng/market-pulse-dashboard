// Deliberately narrow recovery: no re-run for ordinary failures or unknown causes.
import path from 'node:path';
import {fileURLToPath} from 'node:url';
export const workflows=[
  {file:'market-pulse.yml',name:'Market Pulse Update',event:'push'},
  {file:'public-dashboard.yml',name:'Market Pulse External Dashboard',event:'workflow_run'},
  {file:'redwolf-public.yml',name:'Redwolf Consumer Catalog',event:'workflow_run'}
];
const validSha=s=>/^[0-9a-f]{40}$/.test(s||'');
const idOk=id=>Number.isSafeInteger(id)&&id>0;
const active=r=>r.status!=='completed';
const matches=(r,s,repo)=>r.name===s.name&&r.path==='.github/workflows/'+s.file&&r.head_branch==='main'&&r.head_repository?.full_name===repo&&r.event===s.event;
const recent=(r,now)=>Number.isFinite(Date.parse(r.created_at))&&Date.parse(r.created_at)<=now&&now-Date.parse(r.created_at)<=3*3600000;
export function provedStartupFailure(run,jobs){
  if(!['failure','startup_failure'].includes(run.conclusion)||!Array.isArray(jobs)||!jobs.length||jobs.some(j=>j.status!=='completed'))return false;
  const failed=jobs.filter(j=>!['success','skipped','neutral'].includes(j.conclusion));
  // A failing test, timeout, verification, deploy action, or ambiguous/missing step
  // is not evidence of an infrastructure startup failure.
  return failed.length>0&&failed.every(j=>{
    if(j.conclusion!=='startup_failure'&&run.conclusion!=='startup_failure')return false;
    const steps=j.steps||[],bad=steps.filter(s=>!['success','skipped','neutral'].includes(s.conclusion));
    return bad.length===1&&bad[0].name==='Set up job'&&['failure','startup_failure'].includes(bad[0].conclusion)&&
      steps.every(s=>s.name==='Set up job'||s.name==='Complete job'||s.conclusion==='skipped');
  });
}
function latest(rows,spec,repo){return rows.filter(r=>matches(r,spec,repo)).sort((a,b)=>Date.parse(b.created_at)-Date.parse(a.created_at)||b.id-a.id)[0];}
function hasExactPublishedProof(run,jobs,head,repo){
  return run&&matches(run,workflows[0],repo)&&run.head_sha===head&&run.conclusion==='success'&&run.status==='completed'&&
    ['update','windows_history','deploy'].every(n=>jobs.filter(j=>j.name===n&&j.status==='completed'&&j.conclusion==='success').length===1);
}
 // A startup conclusion alone can also conceal permission/configuration errors.
 // Require a narrowly recognized hosted-runner infrastructure annotation for
 // every failed job. Unknown, absent, truncated or conflicting evidence stops.
 export function confirmedTransientStartup(messages){
   if(!Array.isArray(messages)||!messages.length||messages.some(m=>typeof m!=='string'))return false;
   const forbidden=/permission|unauthori[sz]ed|forbidden|access denied|authentication|credential|token|secret|invalid|configuration|quota|billing|not allowed|not found/i;
   if(messages.some(m=>forbidden.test(m)))return false;
   const transient=[/^The job was not acquired by Runner of type hosted even after multiple attempts\.?$/i,
     /^The hosted runner could not be allocated due to a temporary service issue\.?$/i,
     /^The runner was unable to connect to the service due to a transient network issue\.?$/i];
   return messages.every(m=>transient.some(re=>re.test(m.trim())));
 }
 export async function chooseRecovery({head,repo,runs,loadJobs,loadStartupEvidence=async()=>[],now=Date.now()}){
  if(!validSha(head)||!Array.isArray(runs)||runs.length!==3||runs.some(a=>!Array.isArray(a)||a.some(active)))return null;
  const newest=workflows.map((s,i)=>latest(runs[i],s,repo));
  for(let i=0;i<newest.length;i++){
    const r=newest[i],s=workflows[i];
    if(!r||!idOk(r.id)||r.head_sha!==head||r.status!=='completed'||!recent(r,now)||!Number.isInteger(r.run_attempt)||r.run_attempt<1||r.run_attempt>=3||!['failure','startup_failure'].includes(r.conclusion))continue;
    if(i>0){
      const parent=newest[0];if(!parent||!hasExactPublishedProof(parent,await loadJobs(parent.id),head,repo))continue;
    }
    const jobs=await loadJobs(r.id);
    if(!provedStartupFailure(r,jobs))continue;
    const failed=jobs.filter(j=>!['success','skipped','neutral'].includes(j.conclusion));
    let confirmed=true;
    for(const job of failed){if(!confirmedTransientStartup(await loadStartupEvidence(job))){confirmed=false;break;}}
    if(!confirmed)continue;
    return {runId:r.id,attempt:r.run_attempt,sha:head,workflow:s.file,reason:'explicit-runner-startup-failure'};
  }
  return null;
}
function requireOk(x,msg){if(!x)throw Error(msg);}
function apiClient(repo,token,root){
  requireOk(repo&&token&&/^https:\/\//.test(root||''),'authorized GitHub context missing');
  return async(route,method='GET')=>{
    const r=await fetch(root+'/repos/'+repo+route,{method,headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'},signal:AbortSignal.timeout(10000)});
    requireOk(r.ok,'GitHub API '+method+' returned '+r.status);
    if(method==='POST')return {accepted:true};
    return r.json();
  };
}
async function main(){
  if(process.env.GITHUB_EVENT_NAME!=='schedule'||process.env.GITHUB_REF!=='refs/heads/main'){console.log('Not the approved scheduled controller; no action.');return;}
  const repo=process.env.GITHUB_REPOSITORY,api=apiClient(repo,process.env.GH_TOKEN,process.env.GITHUB_API_URL);
  const head=async()=> (await api('/git/ref/heads/main')).object.sha;
  const loadRuns=async()=>Promise.all(workflows.map(async s=>(await api('/actions/workflows/'+s.file+'/runs?branch=main&per_page=30')).workflow_runs));
  const loadJobs=async id=>{const j=await api('/actions/runs/'+id+'/jobs?filter=latest&per_page=100');requireOk(j.total_count<=100,'job evidence truncated');return j.jobs;};
  const loadStartupEvidence=async job=>{
    const u=new URL(job.check_run_url||'https://invalid.invalid/');
    const apiRoot=new URL(process.env.GITHUB_API_URL);
    const prefix=apiRoot.pathname.replace(/\/$/,'')+'/repos/'+repo+'/check-runs/';
    if(u.origin!==apiRoot.origin||!u.pathname.startsWith(prefix)||u.search||u.hash)return [];
    const id=u.pathname.slice(prefix.length);if(!/^[0-9]+$/.test(id))return [];
    const annotations=await api('/check-runs/'+id+'/annotations?per_page=100');
    if(!Array.isArray(annotations)||annotations.length>=100)return [];
    return annotations.filter(a=>a.annotation_level==='failure'||a.annotation_level==='warning').map(a=>a.message);
  };
  const first=await head(),runs=await loadRuns(),plan=await chooseRecovery({head:first,repo,runs,loadJobs,loadStartupEvidence});
  if(!plan){console.log('No explicitly eligible same-SHA startup failure; no rerun.');return;}
  // Recheck the remote ref, newest workflow attempts and all active jobs immediately
  // before the only side effect. The platform run_attempt is the durable retry cap.
  const finalHead=await head();if(finalHead!==first){console.log('Main advanced; no rerun.');return;}
  const fresh=await chooseRecovery({head:finalHead,repo,runs:await loadRuns(),loadJobs,loadStartupEvidence});
  if(!fresh||JSON.stringify(fresh)!==JSON.stringify(plan)){console.log('Run state changed; no rerun.');return;}
  if(await head()!==first){console.log('Main advanced during evidence check; no rerun.');return;}
  console.log('Requesting one failed-jobs rerun:',JSON.stringify(plan));
  await api('/actions/runs/'+plan.runId+'/rerun-failed-jobs','POST');
  console.log('GitHub accepted the rerun request; success is not yet verified.');
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  try{await main();}catch(error){console.error('Recovery controller stopped without another request:',error.message);process.exitCode=1;}
}
