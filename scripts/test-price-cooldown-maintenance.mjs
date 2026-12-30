import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readTestFile} from './test-source.mjs';
const src=readTestFile('chrome-extension/maintenance.js','utf8');
const helper=src.slice(src.indexOf('async function readMaintenanceSharedCooldown()'),src.indexOf('async function maintainExtension()'));
const now=Date.now(), expiry=now+60000;
async function run(permission,reply){
  let calls=0;
  const chrome={permissions:{contains:async p=>{assert.equal(p.permissions[0],'nativeMessaging');return permission;}},runtime:{sendNativeMessage:async(name,request)=>{
    calls++;assert.equal(name,'com.marketpulse.pricecooldown');assert.equal(request.version,1);assert.equal(request.op,'read');assert.equal(Object.keys(request).length,2);
    if(reply instanceof Error)throw reply;
    return reply;
  }}};
  const context={chrome,Date,maintenanceTimeout:p=>p};
  vm.runInNewContext(helper+';this.read=readMaintenanceSharedCooldown;',context);
  return {proof:await context.read(),calls};
}
const valid={version:1,ok:true,untilMs:expiry,nowMs:now};
const success=await run(true,valid);
assert.equal(success.proof.sharedCooldownReady,true);
assert.equal(success.proof.sharedCooldownUntilMs,expiry);
assert.equal(success.calls,1);
const missing=await run(false,valid);
assert.equal(missing.calls,0);assert.equal(missing.proof.sharedCooldownReady,false);
for(const reply of [null,new Error('host not found'),{...valid,version:2},{...valid,ok:false},{...valid,untilMs:-1},{...valid,untilMs:1.5},{...valid,untilMs:253402300800000},{...valid,nowMs:now-120000}]){
  const result=await run(true,reply);assert.equal(result.proof.sharedCooldownReady,false);assert.equal(result.proof.sharedCooldownUntilMs,null);
}
assert.match(src,/!permission\|\|!receipt\.sharedCooldownReady\)throw Error\('sync-preflight-failed'\)/);
assert.match(src,/&&permission&&receipt\.sharedCooldownReady\)receipt\.status=/);
console.log('read-only native maintenance proof and fail-closed receipt: PASS');
