import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawn,spawnSync} from 'node:child_process';
import vm from 'node:vm';
import {readTestFile} from './test-source.mjs';
if(process.platform!=='win32'){console.log('Windows native host fixture: platform not Windows (actual Windows runner required).');process.exit(0);}
const tempRoot=fs.mkdtempSync(path.join(os.tmpdir(),'mp-price-cooldown-')),root=path.join(tempRoot,'prepared'),exe=path.join(root,'PriceCooldownHost.exe');
const state=path.join(root,'cooldown.json'),lock=path.join(root,'cooldown.lock');
const origin='chrome-extension://kdamefecpbfjnhlflnophplopmhkkeab/';
const csc=path.join(process.env.WINDIR,'Microsoft.NET','Framework64','v4.0.30319','csc.exe');
const src=path.join(process.cwd(),'scripts','PriceCooldownHost.cs');
function initialize(untilMs=0){fs.writeFileSync(state,JSON.stringify({version:1,untilMs}));fs.writeFileSync(lock,Buffer.from([0]));}
function call(q,caller=origin){
  return new Promise((resolve,reject)=>{
    const child=spawn(exe,[caller],{windowsHide:true,stdio:['pipe','pipe','pipe'],env:{...process.env,MP_PRICE_COOLDOWN_FIXTURE_DIAGNOSTIC:'1'}});
    const bytes=Buffer.from(JSON.stringify(q)),head=Buffer.alloc(4);head.writeUInt32LE(bytes.length);
    const out=[],err=[];child.stderr.on('data',x=>err.push(x));child.stdout.on('data',x=>out.push(x));child.on('error',reject);
    child.on('close',code=>{
      if(code!==0){resolve({exitCode:code});return;}
      try{const b=Buffer.concat(out);assert.equal(b.readUInt32LE(),b.length-4);const response=JSON.parse(b.subarray(4));if(!response.ok&&err.length)response.fixtureDiagnostic=Buffer.concat(err).toString().trim();resolve(response);}catch(e){reject(e);}
    });
    child.stdin.on('error',reject);child.stdin.end(Buffer.concat([head,bytes]));
  });
}
try{
  const build=spawnSync('powershell.exe',['-NoProfile','-NonInteractive','-File',path.join(process.cwd(),'scripts','prepare-price-cooldown-host.ps1'),'-StagingRoot',root],{windowsHide:true,encoding:'utf8'});
  assert.equal(build.status,0,build.stdout+' '+build.stderr);
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(root,'com.marketpulse.pricecooldown.json'),'utf8')).allowed_origins,[origin]);
  assert.deepEqual(JSON.parse(fs.readFileSync(state,'utf8')),{version:1,untilMs:0});
  assert.deepEqual(fs.readFileSync(lock),Buffer.from([0]));
  const now=Date.now(),read={version:1,op:'read'};
  assert.equal((await call(read)).untilMs,0);
  assert.equal((await call(read,'chrome-extension://aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa/')).exitCode,2);
  const source=readTestFile('chrome-extension/shared-price-cooldown.js','utf8');
  const newBrowser=()=>{const c={Date,withScanTimeout:p=>p,chrome:{runtime:{sendNativeMessage:call}}};vm.runInNewContext(source+';this.factory=createSharedPriceCooldown;',c);return c.factory(call);};
  const browsers=['chrome','whale','edge'];
  for(const a of browsers)for(const b of browsers){
    initialize();const writer=newBrowser(),reader=newBrowser();
    await writer.assert();await reader.assert();
    const at=new Date().toISOString(),until=await writer.observe({responses:[{route:'product',event:'complete',status:429,at,headers:{retryAfterSeconds:7200}}]});
    assert.ok(until>Date.now()+7100000,a+' -> '+b);
    await assert.rejects(reader.assert(),/active/);
    await assert.rejects(newBrowser().assert(),/active/);
  }
  initialize();
  const expiries=[12,6,40,20,3,10].map(n=>now+n*60000);
  for(let round=0;round<5;round++){
    initialize();
    const writes=await Promise.all(expiries.map(untilMs=>call({version:1,op:'extend',untilMs})));
    assert.ok(writes.every(x=>x.ok===true),'round '+round+' '+JSON.stringify(writes));
    assert.equal((await call(read)).untilMs,Math.max(...expiries));
    assert.equal(JSON.parse(fs.readFileSync(state,'utf8')).untilMs,Math.max(...expiries));
    assert.equal((await call({version:1,op:'extend',untilMs:now+100})).untilMs,Math.max(...expiries));
  }
  initialize(now-1);await newBrowser().assert();
  fs.writeFileSync(state,'not JSON');assert.equal((await call(read)).ok,false);
  initialize();fs.writeFileSync(lock,Buffer.from([1]));assert.equal((await call(read)).ok,false);
  initialize();fs.unlinkSync(state);assert.equal((await call(read)).ok,false);
  initialize();fs.chmodSync(state,0o444);assert.equal((await call(read)).ok,false);fs.chmodSync(state,0o666);
  assert.equal((await call({version:1,op:'extend',untilMs:-1})).ok,false);
  assert.equal((await call({version:1,op:'read',path:'elsewhere'})).ok,false);
  const script=path.join(process.cwd(),'scripts','price-cooldown.ps1');
  const quote=s=>"'"+s.replaceAll("'","''")+"'";
  const check=spawnSync('powershell.exe',['-NoProfile','-NonInteractive','-Command',". "+quote(script)+"; Assert-SharedPriceCooldown "+quote(root)],{windowsHide:true,encoding:'utf8'});
  assert.equal(check.status,0,check.stdout+' '+check.stderr);
  const untilMs=Date.now()+90000;assert.equal((await call({version:1,op:'extend',untilMs})).untilMs,untilMs);
  const blocked=spawnSync('powershell.exe',['-NoProfile','-NonInteractive','-Command',". "+quote(script)+"; Assert-SharedPriceCooldown "+quote(root)],{windowsHide:true,encoding:'utf8'});
  assert.notEqual(blocked.status,0);assert.match(blocked.stderr,/shared-price-cooldown-active/);
  console.log('Actual Windows native host stdio: 9 cross-context permutations, restart, concurrent maximum, expired, missing/corrupt/read-only/pending, unauthorized and PS handoff gate passed.');
}finally{
  if(fs.existsSync(state))fs.chmodSync(state,0o666);
  fs.rmSync(tempRoot,{recursive:true,force:true});
}
