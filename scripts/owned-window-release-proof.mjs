// Pure HOST-side release proof. Inputs must be snapshots from verified local receipts,
// not untrusted browser assertions. A missing, stale or ambiguous input denies closure.
const sha=v=>typeof v==='string'&&/^[a-f0-9]{40}$/.test(v);
const id=v=>typeof v==='string'&&/^[a-f0-9]{32}$/.test(v);
const time=v=>typeof v==='string'?Date.parse(v):NaN;
const sameSlot=(a,b)=>Number.isFinite(time(a))&&time(a)===time(b);
const success=(record,commit,after,now)=>record?.commit===commit&&record.state==='success'&&
  /^\d+$/.test(String(record.runId||''))&&Number.isFinite(time(record.confirmedAt))&&
  time(record.confirmedAt)>=after&&time(record.confirmedAt)<=now;
// Deployments must be verified from the exact workflow-run source SHA; mere push,
// HTTP 200, GitHub downstream default-branch SHA, or an unrelated success is inadequate.
export function issueOwnedWindowProof({lease,now,activeSlot,activeTasks,queue,competitorDue,competitor,blue,supplier,deployments}) {
  if(!lease||!id(lease.nonce)||!id(lease.requestId)||!Number.isFinite(lease.createdAt)||
    !Number.isFinite(now)||now<lease.createdAt||!['primary','competitor','recovery','supplier'].includes(lease.kind)||
    !['chrome','whale','edge'].includes(lease.browser)||activeSlot!==lease.slot||
    !Array.isArray(activeTasks)||activeTasks.length||!Array.isArray(blue)||!Array.isArray(deployments))return null;
  const commits=new Map();
  const add=(commit,at)=>{if(!sha(commit)||!Number.isFinite(at)||at>now)return false;commits.set(commit,Math.max(commits.get(commit)||0,at));return true;};
  if(!queue||!sameSlot(queue.scanSlot,lease.slot)||queue.status!=='completed'||queue.ownStatus!=='completed'||
    !id(queue.publicationReceipt?.runId)||!sameSlot(queue.publicationReceipt?.scanSlot,lease.slot)||
    !add(queue.publicationReceipt.commit,time(queue.publicationReceipt.pushedAt)))return null;
  if(competitorDue!==true&&competitorDue!==false)return null;
  if(competitorDue&&(!competitor||!sameSlot(competitor.scanSlot,lease.slot)||competitor.state!=='complete'||
    !add(competitor.finalCommit,time(competitor.firstPublishedAt))))return null;
  for(const item of blue) {
    if(!item||!sameSlot(item.scanSlot,lease.slot)||!['complete','partial','unresolved','deferred'].includes(item.state))return null;
    if(item.finalCommit&&!add(item.finalCommit,time(item.finalPublishedAt)))return null;
    if(!item.finalCommit&&item.state!=='deferred')return null;
  }
  // No closing while same-day Supplier completion is unknown; all scheduled
  // browser activity shares the profile, even if the lease belongs to price.
  const day=lease.slot.slice(0,10);
  if(!supplier||supplier.day!==day||supplier.status!=='published'||
    !add(supplier.publicationCommit,time(supplier.requestedAt)))return null;
  for(const [commit,after] of commits){
    const matches=deployments.filter(x=>x?.commit===commit);
    if(matches.length!==1)return null;
    const d=matches[0];
    if(!success(d.pages,commit,after,now)||!success(d.cloudflare,commit,after,now)||
      !success(d.redwolf,commit,after,now))return null;
  }
  return {leaseNonce:lease.nonce,requestId:lease.requestId,kind:lease.kind,slot:lease.slot,browser:lease.browser,
    allTerminal:true,allDeploymentsVerified:true,pending:false,overlap:false,issuedAt:now};
}
