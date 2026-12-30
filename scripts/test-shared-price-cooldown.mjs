import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readTestFile} from './test-source.mjs';
const src=readTestFile('chrome-extension/shared-price-cooldown.js','utf8');
const browserNames=['chrome','whale','edge'];
function browser(send,now){
  const c={Date,withScanTimeout:p=>p,chrome:{runtime:{sendNativeMessage:send}}};
  vm.runInNewContext(src+';this.factory=createSharedPriceCooldown;',c);
  return c.factory(send,now);
}
let clock=Date.parse('2026-12-30T07:00:05+09:00'),state=0,fail=false;
const send=async q=>{
  if(fail)throw Error('port closed');
  if(q.op==='extend')state=Math.max(state,q.untilMs);
  return {version:1,ok:true,untilMs:state,nowMs:clock};
};
function witness(status,headers={},at=clock){
  return {observedAt:new Date(at).toISOString(),responses:[{route:'product',event:'complete',status,at:new Date(at).toISOString(),headers}]};
}
for(const source of browserNames)for(const target of browserNames){
  state=0;
  const a=browser(send,()=>clock), b=browser(send,()=>clock);
  await a.assert();await b.assert();
  const until=await a.observe(witness(429,{retryAfterSeconds:7200}));
  assert.equal(until,clock+7200000,source+' -> '+target);
  await assert.rejects(b.assert(),/shared-price-cooldown-active/);
  const restarted=browser(send,()=>clock);
  await assert.rejects(restarted.assert(),/shared-price-cooldown-active/);
  assert.equal(await restarted.read(),until);
  await b.observe(witness(403,{retryAfterSeconds:1}));
  assert.equal(state,until,'shorter observation cannot shorten shared expiry');
  clock=until+1;await restarted.assert();
}
state=0;
const a=browser(send,()=>clock);
assert.equal(await a.observe(witness(403)),clock+15*60000);
state=0;assert.equal(await a.observe(witness(429,{retryAfterDate:new Date(clock+90000000).toISOString()})),clock+90000000);
state=0;assert.equal(await a.observe(witness(503)),0);
assert.equal(await a.observe(witness(200,{retryAfterSeconds:100})),0);
assert.equal(await a.observe(witness(503,{retryAfterSeconds:120})),clock+120000);
state=0;assert.equal(await a.observe(witness(429,{retryAfterInvalid:true})),253402300799999);
state=0;const mixed=witness(429,{retryAfterSeconds:7200});mixed.responses.push({route:'product',event:'complete',status:200,at:new Date(clock).toISOString(),headers:{}});
assert.equal(await a.observe(mixed),clock+7200000,'later HTTP 200 must not erase explicit denial guidance');
state=0;
fail=true;await assert.rejects(a.assert(),/unavailable/);await assert.rejects(a.observe(witness(403)),/unavailable/);
for(const response of [null,{version:1,ok:false},{version:1,ok:true,untilMs:-1,nowMs:clock},{version:1,ok:true,untilMs:0,nowMs:clock-61000}]){
  await assert.rejects(browser(async()=>response,()=>clock).assert(),/unavailable/);
}
await assert.rejects(browser(async()=>({version:1,ok:true,untilMs:0,nowMs:clock}),()=>clock).observe(witness(429)),/unavailable/);
console.log('Shared cooldown: 9 browser permutations, restart, maximum expiry, delta/date, 403/429/503, malformed and unavailable transport passed.');
