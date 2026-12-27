// A fast lane is optional; missing evidence always requires the original full gate.
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const sha=/^[0-9a-f]{40}$/;
const brandFile=/^brand\/[a-z0-9-]+\/market-data\.js$/;
const historyNames={'dist/price-history.js':'MARKET_PULSE_HISTORY','dist/competitor-price-history.js':'MARKET_PULSE_COMPETITOR_HISTORY'};
export const dataPath=f=>brandFile.test(f)||Object.hasOwn(historyNames,f);
const same=(a,b)=>JSON.stringify(canonical(a))===JSON.stringify(canonical(b));
function canonical(value){if(Array.isArray(value))return value.map(canonical);if(value&&typeof value==='object')return Object.fromEntries(Object.keys(value).sort().map(k=>[k,canonical(value[k])]));return value;}
function insist(ok,message){if(!ok)throw Error(message);}
function plain(value){return value!==null&&typeof value==='object'&&!Array.isArray(value);}
function safeKeys(value){if(!value||typeof value!=='object')return;for(const k of Object.keys(value)){insist(!['__proto__','constructor','prototype'].includes(k),'unsafe object key');safeKeys(value[k]);}}
export function parseDataAssignment(source,name){
  const match=String(source).match(/^\uFEFF?\s*window\.([A-Z_]+)\s*=\s*([\s\S]*);\s*$/);
  insist(match&&match[1]===name,'not an exact JSON assignment');
  const value=JSON.parse(match[2]);insist(plain(value),'data must be an object');safeKeys(value);return value;
}
function git(args,cwd=process.cwd()){
  const r=spawnSync('git',args,{cwd,encoding:'utf8',maxBuffer:50*1024*1024,windowsHide:true});
  if(r.error||r.status!==0)throw Error('git evidence unavailable: '+args[0]);return r.stdout;
}
const validSha=x=>sha.test(x||'');
export function gitAdapter(cwd=process.cwd()){
  const run=(...args)=>git(args,cwd);
  return {
    ancestor:(a,b)=>{try{run('merge-base','--is-ancestor',a,b);return true;}catch{return false;}},
    changes:(a,b)=>{const parts=run('diff','--name-status','-z','--no-renames',a,b,'--').split('\0');parts.pop();const out=[];for(let i=0;i<parts.length;i+=2)out.push({status:parts[i],file:parts[i+1]});return out;},
    files:(ref)=>run('ls-tree','-r','--name-only','-z',ref).split('\0').filter(Boolean),
    mode:(ref,file)=>run('ls-tree',ref,'--',file).split(' ')[0],
    read:(ref,file)=>run('show',ref+':'+file)
  };
}
function changedDataOnly(g,a,b){
  const changes=g.changes(a,b);
  return changes.length>0&&changes.every(({status,file})=>status==='M'&&dataPath(file)&&g.mode(a,file)==='100644'&&g.mode(b,file)==='100644');
}
const without=(o,keys)=>Object.fromEntries(Object.entries(o).filter(([k])=>!keys.includes(k)));
const metaMutable=['snapshotAt','sourceFile','monitoring','competitorPhase','collectionEvidence','recoveryEvidence','publishedAt','updatedAt','pricePolicyAppliedAt','wowCouponPolicyAppliedAt'];
const modelKey=p=>[p.productId,p.itemId,p.vendorItemId].join('-');
function exactUrl(value,key){
  const u=new URL(value);return u.protocol==='https:'&&u.hostname==='www.coupang.com'&&u.username===''&&u.password===''&&u.port===''&&u.hash===''&&u.pathname==='/vp/products/'+key.split('-')[0]&&u.searchParams.getAll('itemId').length===1&&u.searchParams.getAll('vendorItemId').length===1&&u.searchParams.get('itemId')===key.split('-')[1]&&u.searchParams.get('vendorItemId')===key.split('-')[2];
}
function indexModels(data,all){
  insist(plain(data.meta)&&Array.isArray(data.products)&&typeof data.meta.brand==='string','invalid brand data');
  for(const p of data.products){
    const key=modelKey(p);insist(/^\d+-\d+-\d+$/.test(key)&&typeof p.mtm==='string'&&p.mtm.length>0&&!all.own.has(data.meta.brand+'|'+p.mtm),'invalid or duplicate own identity');
    insist(Array.isArray(p.offers)&&p.offers.length===1&&p.offers[0].role==='mine'&&exactUrl(p.offers[0].url,key),'own URL identity mismatch');
    all.own.set(data.meta.brand+'|'+p.mtm,{p,offer:p.offers[0],meta:data.meta,key});
    for(const c of p.competitorModels||[]){
      insist(/^\d+-\d+-\d+$/.test(c.competitorKey)&&typeof c.model==='string'&&exactUrl(c.url,c.competitorKey),'competitor URL identity mismatch');
      const k=data.meta.brand+'|'+p.mtm+'|'+c.model+'|'+c.competitorKey;
      insist(!all.competitors.has(k),'duplicate competitor identity');all.competitors.set(k,{c,meta:data.meta});
    }
  }
}
function staticCompetitor(c){return ['role','kind','competitorKey','model','seller','channel','url','sourceType','brand'].map(k=>c[k]);}
function compareBrand(old,next){
  insist(same(without(old.meta,metaMutable),without(next.meta,metaMutable)),'non-data brand metadata changed');
  insist(Array.isArray(old.products)&&Array.isArray(next.products)&&old.products.length===next.products.length,'model count changed');
  const map=new Map(old.products.map(p=>[modelKey(p),p]));insist(map.size===old.products.length,'duplicate old model');
  for(const p of next.products){
    const before=map.get(modelKey(p));insist(before&&same(without(before,['offers','competitorModels','supplierMetrics']),without(p,['offers','competitorModels','supplierMetrics'])),'product definition changed');
    insist(p.offers.length===1&&before.offers.length===1&&same(['role','channel','seller','url','sourceType','shipping'].map(k=>p.offers[0][k]),['role','channel','seller','url','sourceType','shipping'].map(k=>before.offers[0][k])),'offer definition changed');
    const sorted=(rows)=>(rows||[]).map(staticCompetitor).sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b)));
    insist(same(sorted(before.competitorModels),sorted(p.competitorModels)),'competitor definition changed');
  }
}
const scalar=x=>x===null||typeof x==='string'||typeof x==='boolean'||Number.isFinite(x);
const money=x=>Number.isSafeInteger(x)&&x>=0;
const empty=x=>x===null||x==='';
export function validateHistoryShape(data){
  insist(Array.isArray(data.headers)&&data.headers.length>0&&data.headers.every(x=>typeof x==='string')&&new Set(data.headers).size===data.headers.length,'invalid history headers');
  insist(Array.isArray(data.rows)&&data.rows.every(r=>Array.isArray(r)&&r.length===data.headers.length&&r.every(scalar)),'invalid history rows');
}
function additions(old,next){
  validateHistoryShape(old);validateHistoryShape(next);insist(same(old.headers,next.headers),'history headers changed');
  const counts=new Map();for(const row of old.rows){const k=JSON.stringify(row);counts.set(k,(counts.get(k)||0)+1);}
  const extra=[];for(const row of next.rows){const k=JSON.stringify(row),n=counts.get(k)||0;if(n)counts.set(k,n-1);else extra.push(row);}
  insist([...counts.values()].every(n=>n===0),'existing history changed or removed');return extra;
}
function checkHistoryRow(file,r,current){
  if(file==='dist/price-history.js'){
    const m=current.own.get(r[2]+'|'+r[3]);insist(m&&r[22]===m.offer.url&&Number.isFinite(Date.parse(r[1]))&&['success','failed'].includes(r[5]),'own history identity/time/status mismatch');
    if(!empty(r[20])){
      insist(r[5]==='success'&&money(r[20])&&money(r[14])&&money(r[16])&&r[14]-r[16]===r[20]&&m.offer.alertEligible===true&&m.offer.finalPrice===r[20]&&Date.parse(r[1])===Date.parse(m.meta.snapshotAt),'verified price history mismatch');
    }
  }else{
    const m=current.competitors.get(r[1]+'|'+r[2]+'|'+r[3]+'|'+r[4]);insist(m&&r[15]===m.c.url&&Number.isFinite(Date.parse(r[0]))&&Number.isFinite(Date.parse(r[5]))&&/^[0-9a-f]{32}$/.test(r[6]),'competitor history identity/time/request mismatch');
    if(!empty(r[13]))insist(money(r[13])&&m.c.alertEligible===true&&m.c.finalPrice===r[13]&&m.c.comparisonSlot===r[5],'competitor verified history mismatch');
  }
}
export function verifyDataDelta(g,before,head){
  insist(validSha(before)&&validSha(head)&&g.ancestor(before,head)&&changedDataOnly(g,before,head),'not a data-only existing-file change');
  const previousFiles=g.files(before).filter(dataPath).sort(),currentFiles=g.files(head).filter(dataPath).sort();
  insist(same(previousFiles,currentFiles)&&currentFiles.some(f=>brandFile.test(f)),'data files changed');
  const current={own:new Map(),competitors:new Map()},prior={own:new Map(),competitors:new Map()};
  const changed=new Set(g.changes(before,head).map(x=>x.file)),newOwnProofs=[];
  for(const file of currentFiles.filter(f=>brandFile.test(f))){
    const old=parseDataAssignment(g.read(before,file),'MARKET_DATA'),next=parseDataAssignment(g.read(head,file),'MARKET_DATA');
    compareBrand(old,next);indexModels(old,prior);indexModels(next,current);
    if(changed.has(file)&&!same(old.meta.collectionEvidence,next.meta.collectionEvidence)){
      const e=next.meta.collectionEvidence;insist(e&&/^[0-9a-f]{32}$/.test(e.runId)&&Number.isFinite(Date.parse(e.scanSlot))&&Number.isFinite(Date.parse(e.completedAt))&&Number.isSafeInteger(e.targetCount)&&e.targetCount>0&&e.resultCount===e.targetCount,'new collection proof incomplete');
      newOwnProofs.push(e);
    }
  }
  insist(current.own.size===prior.own.size&&current.competitors.size===prior.competitors.size,'identity count changed');
  insist(newOwnProofs.every(e=>e.targetCount===current.own.size),'collection target proof does not cover the pinned catalogue');
  const ownHistory=new Set(),competitorHistory=new Set();
  for(const file of currentFiles.filter(f=>Object.hasOwn(historyNames,f))){
    const old=parseDataAssignment(g.read(before,file),historyNames[file]),next=parseDataAssignment(g.read(head,file),historyNames[file]);
    for(const r of additions(old,next)){
      checkHistoryRow(file,r,current);
      if(file==='dist/price-history.js')ownHistory.add(r[2]+'|'+r[3]);
      else competitorHistory.add(r[1]+'|'+r[2]+'|'+r[3]+'|'+r[4]);
    }
  }
  for(const [key,m] of current.own){
    const old=prior.own.get(key);
    if(!same(old.offer,m.offer)){
      const e=m.meta.collectionEvidence;
      insist(e&&!same(old.meta.collectionEvidence,e)&&ownHistory.has(key),'changed own offer lacks new collection/history evidence');
    }
  }
  for(const [key,m] of current.competitors){
    const old=prior.competitors.get(key);
    // Scheduled-reference transition is part of a new own receipt. All actual
    // competitor changes require appended phase history, even if unverified.
    if(!same(old.c,m.c))insist(competitorHistory.has(key)||(['pending','scheduled-reference'].includes(m.c.phaseState)&&m.c.alertEligible===false&&!same(old.meta.collectionEvidence,m.meta.collectionEvidence)),'changed competitor lacks phase evidence');
  }
  return {own:current.own.size,competitors:current.competitors.size};
}
export function isTrustedFullRun(run,jobs,repo){
  if(!run||run.name!=='Market Pulse Update'||run.path!=='.github/workflows/market-pulse.yml'||run.status!=='completed'||run.conclusion!=='success'||run.head_branch!=='main'||!['push','schedule'].includes(run.event)||run.head_repository?.full_name!==repo||!validSha(run.head_sha))return false;
  const w=jobs.filter(j=>j.name==='windows_history'&&j.conclusion==='success'),u=jobs.filter(j=>j.name==='update'&&j.conclusion==='success');
  return w.length===1&&u.length===1&&w[0].steps?.some(s=>s.name==='Full validation attested'&&s.conclusion==='success')===true;
}
export async function selectLane({event,ref,head,before,repo,g,listRuns,listJobs}){
  const full=reason=>({mode:'full',reason,proofSha:'',proofRun:''});
  try{
    if(event!=='push'||ref!=='refs/heads/main'||!validSha(head)||!validSha(before)||!g.ancestor(before,head))return full('event-or-history-not-eligible');
    verifyDataDelta(g,before,head);
    // The same workflow must have already run the complete Windows gate on an
    // ancestor whose entire non-data tree is byte/mode-identical to this head.
    for(const r of (await listRuns()).slice(0,30)){
      if(r.head_sha===head||!validSha(r.head_sha)||!g.ancestor(r.head_sha,before)||!changedDataOnly(g,r.head_sha,head))continue;
      if(!isTrustedFullRun(r,await listJobs(r.id),repo))continue;
      return {mode:'data',reason:'validated-data-delta-and-full-ancestor',proofSha:r.head_sha,proofRun:String(r.id)};
    }
    return full('no-exact-full-code-attestation');
  }catch{return full('uncertain-or-ineligible-data-delta');}
}
async function api(route){
  const root=process.env.GITHUB_API_URL,repo=process.env.GITHUB_REPOSITORY,token=process.env.GH_TOKEN;
  insist(root&&repo&&token&&/^https:\/\//.test(root),'missing API evidence');
  const r=await fetch(root+'/repos/'+repo+route,{headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'},signal:AbortSignal.timeout(10000)});
  insist(r.ok,'API unavailable');return r.json();
}
async function main(){
  const event=process.env.GITHUB_EVENT_NAME,ref=process.env.GITHUB_REF,head=process.env.GITHUB_SHA,repo=process.env.GITHUB_REPOSITORY;
  const payload=process.env.GITHUB_EVENT_PATH?JSON.parse(fs.readFileSync(process.env.GITHUB_EVENT_PATH,'utf8')):{};
  const result=await selectLane({event,ref,head,before:payload.before,repo,g:gitAdapter(),listRuns:async()=> (await api('/actions/workflows/market-pulse.yml/runs?branch=main&status=success&per_page=30')).workflow_runs,listJobs:async id=>(await api('/actions/runs/'+id+'/jobs?per_page=100')).jobs});
  console.log('Validation gate:',JSON.stringify(result));
  if(process.env.GITHUB_OUTPUT)fs.appendFileSync(process.env.GITHUB_OUTPUT,'mode='+result.mode+'\nproof_sha='+result.proofSha+'\nproof_run='+result.proofRun+'\n');
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))await main();
