import assert from 'node:assert/strict';
import {issueOwnedWindowProof as issue} from './owned-window-release-proof.mjs';
const slot='2026-12-30T15:00:00+09:00',now=Date.parse('2026-12-30T15:25:00+09:00'),at='2026-12-30T15:10:00+09:00',own='a'.repeat(40),comp='b'.repeat(40),sup='c'.repeat(40),id='d'.repeat(32);
const deployment=commit=>({commit,...Object.fromEntries(['pages','cloudflare','redwolf'].map(k=>[k,{commit,state:'success',runId:'123',confirmedAt:'2026-12-30T15:20:00+09:00'}]))});
const fixture=()=>({lease:{nonce:id,requestId:id,createdAt:now-90000,kind:'primary',browser:'chrome',slot},now,activeSlot:slot,activeTasks:[],queue:{scanSlot:slot,status:'completed',ownStatus:'completed',publicationReceipt:{scanSlot:slot,runId:id,commit:own,pushedAt:at}},competitorDue:true,competitor:{scanSlot:slot,state:'complete',finalCommit:comp,firstPublishedAt:at},blue:[],supplier:{day:'2026-12-30',status:'published',publicationCommit:sup,requestedAt:'2026-12-30T08:00:00+09:00'},deployments:[own,comp,sup].map(deployment)});
let n=0;const reject=mut=>{const f=fixture();mut(f);assert.equal(issue(f),null);n++};
assert.equal(issue(fixture()).allDeploymentsVerified,true);n++;
for(const mut of [
 f=>f.activeTasks.push('Supplier'),f=>f.activeSlot='another',f=>f.queue.status='running',f=>f.queue.ownStatus='failed',
 f=>delete f.queue.publicationReceipt,f=>f.queue.publicationReceipt.scanSlot='other',f=>f.queue.publicationReceipt.commit='bad',
 f=>f.competitor.state='uploaded',f=>delete f.competitor,f=>delete f.competitorDue,
 f=>f.blue.push({scanSlot:slot,state:'waiting-deployment'}),f=>f.blue.push({scanSlot:slot,state:'expired'}),
 f=>f.supplier.status='pending',f=>f.supplier.day='2026-12-29',f=>f.deployments.pop(),f=>f.deployments.push(deployment(own)),
 f=>f.deployments[0].pages.state='pending',f=>f.deployments[0].cloudflare.commit='e'.repeat(40),
 f=>f.deployments[0].redwolf.confirmedAt='2026-12-30T15:09:00+09:00',
 f=>f.deployments[0].redwolf.confirmedAt='2026-12-30T15:26:00+09:00',
 f=>f.lease.nonce='bad',f=>f.lease.createdAt=now+1
])reject(mut);
const noComp=fixture();noComp.competitorDue=false;noComp.competitor=null;noComp.deployments.splice(1,1);assert.ok(issue(noComp));n++;
const recovery=fixture();recovery.blue.push({scanSlot:slot,state:'complete',finalCommit:'e'.repeat(40),finalPublishedAt:at});assert.equal(issue(recovery),null);n++;recovery.deployments.push(deployment('e'.repeat(40)));assert.ok(issue(recovery));n++;
console.log('HOST owned-window release proof: '+n+' assertions passed.');
