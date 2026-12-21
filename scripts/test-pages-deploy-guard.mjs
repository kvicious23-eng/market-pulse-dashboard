import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {retryDecision,checkRetry,verifyInternal} from './pages-deploy-guard.mjs';

assert.equal(retryDecision('failure','https://site',200,'deployment_failed'),true);
assert.equal(retryDecision('failure','',404,''),true);
for(const status of ['deployment_queued','deployment_working','deployment_attempt_error','deployment_content_failed','deployment_cancelled','deployment_lost','unknown_status','not_found','unrecognized','succeed','']){
  assert.equal(retryDecision('failure','https://site',200,status),false);
  assert.equal(retryDecision('failure','',200,status),false);
}
for(const code of [0,401,403,429,500,503]) assert.equal(retryDecision('failure','',code,''),false);
assert.equal(retryDecision('failure','https://site',404,''),false);
assert.equal(retryDecision('success','',404,''),false);
assert.equal(retryDecision('cancelled','',404,''),false);
const opts={outcome:'failure',pageUrl:'',repository:'owner/repo',sha:'a'.repeat(40),token:'fixture'};
let count=0;
assert.equal(await checkRetry(opts,async()=>{count++;return {status:404};},async()=>{}),true);
assert.equal(count,3);
count=0;
assert.equal(await checkRetry(opts,async()=>({status:++count===1?404:200,json:async()=>({status:'deployment_working'})}),async()=>{}),false);
assert.equal(count,2);
assert.equal(await checkRetry({...opts,pageUrl:'https://site'},async()=>({status:200,json:async()=>({status:'deployment_failed'})}),async()=>{}),true);
assert.equal(await checkRetry(opts,async()=>{throw Error('network');},async()=>{}),false);
const root=await fs.mkdtemp(path.join(os.tmpdir(),'pages-guard-'));
try{
  const files=['brand/acer/index.html','brand/acer/market-data.js','dist/price-history.js','dist/competitor-price-history.js','dist/app.js','dist/styles.css','dist/xlsx-export.js'];
  for(const file of files){await fs.mkdir(path.dirname(path.join(root,file)),{recursive:true});await fs.writeFile(path.join(root,file),file+'\n');}
  let reads=0;
  const good=async url=>{reads++;const file=decodeURIComponent(url.pathname.split('/market-pulse-dashboard/')[1]);return {status:200,arrayBuffer:async()=>Buffer.from(file+'\r\n')};};
  assert.equal(await verifyInternal(root,good,async()=>{}),files.length);
  assert.equal(reads,files.length);
  reads=0;
  const transient=async url=>{if(reads++<files.length)return {status:200,arrayBuffer:async()=>Buffer.from('stale')};const file=decodeURIComponent(url.pathname.split('/market-pulse-dashboard/')[1]);return {status:200,arrayBuffer:async()=>Buffer.from(file+'\n')};};
  assert.equal(await verifyInternal(root,transient,async()=>{}, {attempts:2,delayMs:0}),files.length);
  await assert.rejects(verifyInternal(root,async()=>({status:200,arrayBuffer:async()=>Buffer.from('stale')}),async()=>{},{attempts:2,delayMs:0}),/snapshot did not match/);
  await assert.rejects(verifyInternal(root,async()=>({status:302}),async()=>{},{attempts:1,delayMs:0}),/snapshot did not match/);
}finally{await fs.rm(root,{recursive:true,force:true});}
console.log('Pages retry and real snapshot verification tests passed');
