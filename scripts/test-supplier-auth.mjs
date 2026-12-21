import assert from 'node:assert/strict';
import {readTestFile as readFileSync} from './test-source.mjs';
import {createHash} from 'node:crypto';
import vm from 'node:vm';
import {classifyNativeError,SupplierConnector,ENTRY,DEFAULT_STATE,permittedUrl,RETRY_INTERVAL,inspectSupplierPage,submitSupplierLogin,postponeSupplierPasswordReminder,safeDiagnostic,probeSupplierTab,officialOrPending,normalizeSupplierLanguage} from '../supplier-hub-extension/auth-core.mjs';
const official='https://xauth.coupang.com/auth/realms/seller/login-actions/authenticate?client_id=supplier-hub';
function fixture(states,extra={}) {
  let saved={...DEFAULT_STATE,enabled:true,tabId:7,...extra};let clock=RETRY_INTERVAL*2;let submits=0,reads=0,opens=0;
  let probes=[...states];let version='v1';
  const io={load:async()=>saved,save:async s=>{saved=structuredClone(s);},now:()=>clock,sleep:async ms=>{clock+=ms;},refresh:async()=>{},tab:async()=>({id:7,url:official}),open:async()=>{opens++;return{id:8};},probe:async()=>({state:probes.length>1?probes.shift():probes[0]}),native:async op=>{if(op==='status')return {ok:true,configured:true,version};reads++;return {configured:true,username:'test-user',password:'test-secret',version};},submit:async()=>{submits++;return{submitted:true};}};
  return {connector:new SupplierConnector(io),io,get:()=>({saved,submits,reads,opens}),states:s=>{probes=[...s];},version:v=>{version=v;},advance:ms=>{clock+=ms;}};
}
for(const url of ['http://supplier.coupang.com/','https://supplier.coupang.com.evil.test/','https://supplier.coupang.com@evil.test/','https://xauth.coupang.com/other/','https://supplier.coupang.com:444/']) assert.equal(permittedUrl(url),false,url);
assert.equal(permittedUrl(official),true);
const unsafeDiagnostic={extensionVersion:'test-secret',probe:'test-secret',host:'test-user',view:'test-secret',visiblePassword:'test-secret',frameCount:999,body:'test-secret',username:'test-user',url:official};
assert.equal(JSON.stringify(safeDiagnostic(unsafeDiagnostic)).includes('test-secret'),false);
assert.equal(JSON.stringify(safeDiagnostic(unsafeDiagnostic)).includes('test-user'),false);
assert.equal(safeDiagnostic(unsafeDiagnostic).frameCount,50);
// Exercise the production tab-loading loop, not only DOM classification.
async function probeFixture(tabs,results=[{state:'authenticated',diagnostic:{probe:'inspected'}}]) {
  let reads=0,inspections=0,wait=0;
  const result=await probeSupplierTab({extensionVersion:'0.1.4',tab:async()=>tabs[Math.min(reads++,tabs.length-1)],sleep:async ms=>{wait+=ms;},inspect:async()=>{const r=results[Math.min(inspections++,results.length-1)];if(r instanceof Error)throw r;return r;}},7);
  return {result,reads,inspections,wait};
}
const dashboardTab={id:7,url:'https://supplier.coupang.com/dashboard/KR',status:'complete'};
assert.equal(ENTRY,dashboardTab.url);
let probeCase=await probeFixture([{url:'about:blank',pendingUrl:'https://supplier.coupang.com/',status:'loading'},{pendingUrl:'https://supplier.coupang.com/',status:'loading'},dashboardTab]);
assert.equal(probeCase.result.state,'authenticated');assert.equal(probeCase.inspections,1);assert.equal(probeCase.wait,1500);
probeCase=await probeFixture([{url:'about:blank',status:'complete'},dashboardTab]);assert.equal(probeCase.result.state,'authenticated');assert.equal(probeCase.inspections,1);
probeCase=await probeFixture([{...dashboardTab,pendingUrl:official},dashboardTab]);assert.equal(probeCase.inspections,1);assert.equal(probeCase.wait,750,'Do not classify the old document while a new official navigation is pending');
probeCase=await probeFixture([{url:'https://evil.test/',status:'complete'}]);assert.equal(probeCase.result.diagnostic.probe,'unsupported_page');assert.equal(probeCase.result.diagnostic.scheme,'https');assert.equal(probeCase.inspections,0);
probeCase=await probeFixture([{...dashboardTab,pendingUrl:'https://evil.test/'}]);assert.equal(probeCase.inspections,0);assert.equal(probeCase.result.diagnostic.probe,'unsupported_page');
probeCase=await probeFixture([{url:'about:blank',status:'loading'}]);assert.equal(probeCase.result.diagnostic.probe,'loading');assert.equal(probeCase.inspections,0);assert.equal(probeCase.wait,15000);
probeCase=await probeFixture([null]);assert.equal(probeCase.result.diagnostic.probe,'tab_missing');assert.equal(probeCase.inspections,0);
probeCase=await probeFixture([dashboardTab],[{state:'unverified',diagnostic:{probe:'inspected'}},{state:'authenticated',diagnostic:{probe:'inspected'}}]);assert.equal(probeCase.inspections,2);assert.equal(probeCase.result.state,'authenticated');
probeCase=await probeFixture([dashboardTab],[new Error('test-private-server-error')]);assert.equal(probeCase.result.diagnostic.probe,'script_error');assert.equal(JSON.stringify(probeCase.result).includes('test-private-server-error'),false);
assert.equal(officialOrPending({url:'about:blank',pendingUrl:'https://supplier.coupang.com/'}),true);
assert.equal(officialOrPending({...dashboardTab,pendingUrl:'https://evil.test/'}),false);
let f=fixture(['login_form'],{tabId:null,enabled:false});
f.io.tab=async()=>null;
f.io.open=async url=>{assert.equal(url,dashboardTab.url);return {id:dashboardTab.id,url};};
assert.equal((await f.connector.check()).reason,'automatic_login_disabled');
assert.equal(f.get().submits,0);
f=fixture(['authenticated']);assert.equal((await f.connector.check()).status,'connected');assert.equal(f.get().reads,0);
f=fixture(['authenticated']);let refreshes=0;f.io.tab=async()=>({id:7,url:'https://supplier.coupang.com/dashboard/KR'});f.io.refresh=async()=>{refreshes++;};await f.connector.check();assert.equal(refreshes,1);
f=fixture(['authenticated']);f.io.tab=async()=>({id:7,pendingUrl:'https://supplier.coupang.com/',status:'loading'});f.io.refresh=async()=>{throw Error('Pending navigation must not be reloaded');};await f.connector.check();assert.equal(f.get().opens,0);assert.equal(f.get().reads,0);
for(const state of ['verification','access_blocked','unverified','credential_error']){f=fixture([state]);await f.connector.check();assert.equal(f.get().reads,0,state);assert.equal(f.get().submits,0,state);}
let languageSwitches=0;
f=fixture(['supplier_language_english','unverified','authenticated']);
f.io.normalizeLanguage=async()=>{languageSwitches++;return {clicked:true};};
assert.equal((await f.connector.check()).status,'connected');assert.equal(f.get().reads,0);assert.equal(languageSwitches,1);
f=fixture(['login_form','supplier_language_english','access_blocked']);
f.io.normalizeLanguage=async()=>({clicked:true});
assert.equal((await f.connector.check()).status,'access_blocked');assert.equal(f.get().submits,1);
f=fixture(['supplier_language_english']);
f.io.normalizeLanguage=async()=>({clicked:false});
assert.equal((await f.connector.check()).reason,'supplier_korean_language_not_restored');assert.equal(f.get().submits,0);
{
  let menu=false,clicks=0;
  const button=(innerText,click)=>({innerText,click,getClientRects:()=>[{}],getAttribute:()=>null});
  const english=button('English',()=>{menu=true;});
  const korean=button('\ud55c\uad6d\uc5b4',()=>{clicks++;});
  const document={body:{innerText:''},querySelectorAll:selector=>selector==='button'?(menu?[english,korean]:[english]):[]};
  const context={URL,document,location:{href:dashboardTab.url},getComputedStyle:()=>({visibility:'visible',display:'block'}),setTimeout};
  const normalize=vm.runInNewContext('('+normalizeSupplierLanguage.toString()+')',context);
  const inspect=vm.runInNewContext('('+inspectSupplierPage.toString()+')',context);
  assert.equal(inspect().state,'supplier_language_english');
  assert.equal((await normalize()).clicked,true);assert.equal(clicks,1);
  document.body.innerText='Access Denied';
  assert.equal(inspect().state,'access_blocked');
  assert.equal((await normalize()).clicked,false);assert.equal(clicks,1);
}
f=fixture(['login_form'],{enabled:false});assert.equal((await f.connector.check()).reason,'automatic_login_disabled');assert.equal(f.get().reads,0);
f=fixture(['login_form']);f.io.native=async()=>({configured:false});assert.equal((await f.connector.check()).status,'credentials_required');
f=fixture(['login_form']);f.io.native=async()=>({ok:false});assert.equal((await f.connector.check()).status,'connection_error');
f=fixture(['login_form','authenticated']);assert.equal((await f.connector.check()).reason,'relogin_confirmed');assert.equal(f.get().submits,1);
assert.equal(JSON.stringify(f.get().saved).includes('test-secret'),false);assert.equal(JSON.stringify(f.get().saved).includes('test-user'),false);
f=fixture(['login_form','credential_error']);assert.equal((await f.connector.check()).reason,'credential_error');f.states(['login_form']);f.advance(RETRY_INTERVAL*2);assert.equal((await f.connector.check()).reason,'retry_blocked_until_credentials_updated');assert.equal(f.get().submits,1);
f.version('v2');f.states(['login_form','authenticated']);assert.equal((await f.connector.check()).reason,'relogin_confirmed');assert.equal(f.get().submits,2);
f=fixture(['login_form','verification']);assert.equal((await f.connector.check()).status,'verification_required');assert.equal(f.get().submits,1);
f=fixture(['login_form'],{pendingAttempt:true,blockedVersion:'v1'});assert.equal((await f.connector.check()).reason,'interrupted_attempt_requires_review');assert.equal(f.get().submits,0);
f=fixture(['login_form'],{lastAutoAt:RETRY_INTERVAL*2-1000});assert.equal((await f.connector.check()).reason,'retry_cooldown');assert.equal(f.get().reads,0);
f=fixture(['login_form']);assert.equal((await f.connector.check()).reason,'login_not_confirmed');assert.equal(f.get().saved.failure.kind,'login_form_persisted');assert.equal(f.get().submits,1);
f=fixture(['login_form']);f.io.submit=async()=>({submitted:false});assert.equal((await f.connector.check()).reason,'login_form_changed');
f=fixture(['authenticated']);f.io.tab=async()=>({id:7,url:'https://evil.test/'});await f.connector.check();assert.equal(f.get().opens,1);assert.equal(f.get().reads,0);
// Concurrent manual/alarm invocations cannot submit a second password.
f=fixture(['login_form','authenticated']);await Promise.all([f.connector.check(),f.connector.check()]);assert.equal(f.get().submits,1);

// A broken existing tab is replaced once before any credential submission.
f=fixture(['authenticated']);f.io.tab=async()=>dashboardTab;f.io.refresh=async()=>{throw Error('test-secret test-user');};
assert.equal((await f.connector.check()).status,'connected');assert.equal(f.get().opens,1);assert.equal(f.get().reads,0);
assert.equal(f.get().saved.tabRecoveryUsed,false);assert.equal(f.get().saved.failure,null);
assert.equal(f.get().saved.events.find(e=>e.reason==='recovering_supplier_tab').failure.stage,'tab_refresh');
assert.equal(JSON.stringify(f.get().saved).includes('test-secret'),false);
f=fixture(['login_form','authenticated']);f.io.tab=async()=>dashboardTab;f.io.refresh=async()=>{throw Error('reload failed');};
assert.equal((await f.connector.check()).reason,'relogin_confirmed');assert.equal(f.get().opens,1);assert.equal(f.get().submits,1);assert.equal(f.get().saved.tabRecoveryUsed,false);
// Persist the single-recovery budget even across worker instances.
f=fixture(['unverified']);f.io.tab=async()=>dashboardTab;f.io.refresh=async()=>{throw Error('reload failed');};
await f.connector.check();assert.equal(f.get().opens,1);assert.equal(f.get().saved.tabRecoveryUsed,true);
assert.equal((await new SupplierConnector(f.io).check()).reason,'supplier_tab_error');assert.equal(f.get().opens,1);
assert.equal(f.get().saved.failure.stage,'tab_refresh');
// Recovery must retain pending-attempt, cooldown and credential-version barriers.
f=fixture(['login_form','authenticated'],{pendingAttempt:true,blockedVersion:'v1'});f.io.tab=async()=>dashboardTab;f.io.refresh=async()=>{throw Error('reload failed');};
assert.equal((await f.connector.check()).reason,'supplier_tab_error');assert.equal(f.get().opens,0);assert.equal(f.get().submits,0);assert.equal(f.get().saved.pendingAttempt,true);
await f.connector.check({manualRetry:true});assert.equal(f.get().saved.pendingAttempt,true);assert.equal(f.get().submits,0);
f=fixture(['login_form'],{blockedVersion:'v1'});f.io.tab=async()=>dashboardTab;f.io.refresh=async()=>{throw Error('reload failed');};
assert.equal((await f.connector.check()).reason,'retry_blocked_until_credentials_updated');assert.equal(f.get().opens,1);assert.equal(f.get().reads,0);
f=fixture(['login_form'],{lastAutoAt:RETRY_INTERVAL*2-10});f.io.tab=async()=>dashboardTab;f.io.refresh=async()=>{throw Error('reload failed');};
assert.equal((await f.connector.check()).reason,'retry_cooldown');assert.equal(f.get().submits,0);
// Closed/unreadable pages can recover; challenges and server errors cannot.
for(const probe of ['script_error','tab_missing']) {
 f=fixture(['unverified','authenticated']);let calls=0;
 f.io.probe=async()=>++calls===1?{state:'unverified',diagnostic:{probe}}:{state:'authenticated'};
 assert.equal((await f.connector.check()).status,'connected');assert.equal(f.get().opens,1);assert.equal(f.get().reads,0);
}
for(const state of ['verification','access_blocked','credential_error','password_reminder_unresolved']) {
 f=fixture([state]);await f.connector.check();assert.equal(f.get().opens,0);assert.equal(f.get().submits,0);
}
// Native and submit failures identify the operation and do not create new tabs.
f=fixture(['login_form']);f.io.native=async()=>{throw Error('test-secret test-user');};
assert.equal((await f.connector.check()).reason,'native_status_error');assert.equal(f.get().saved.failure.stage,'native_status');assert.equal(f.get().opens,0);
assert.equal(JSON.stringify(f.get().saved).includes('test-secret'),false);
f=fixture(['login_form']);const nativeRead=f.io.native;f.io.native=async op=>{if(op==='read')throw Error('secret');return nativeRead(op);};
assert.equal((await f.connector.check()).reason,'native_read_error');assert.equal(f.get().saved.blockedVersion,'');assert.equal(f.get().submits,0);
f=fixture(['login_form']);f.io.submit=async()=>{throw Error('secret');};
assert.equal((await f.connector.check()).reason,'login_submit_error');assert.equal(f.get().saved.blockedVersion,'v1');
f.advance(RETRY_INTERVAL*2);assert.equal((await f.connector.check()).reason,'retry_blocked_until_credentials_updated');assert.equal(f.get().opens,0);

for(const [code,kind] of [['supplier_native_timeout','native_timeout'],['supplier_native_start','native_start_failed'],['supplier_native_missing','native_host_missing'],['supplier_native_forbidden','native_host_forbidden'],['supplier_native_exit','native_host_exited'],['supplier_native_protocol','native_protocol_error'],['supplier_native_transport','native_transport_error']]) {
 f=fixture(['login_form']);f.io.native=async()=>{throw Object.assign(new Error('test-secret'),{code});};
 await f.connector.check();assert.equal(f.get().saved.failure.kind,kind);assert.equal(f.get().opens,0);
}
f=fixture(['authenticated']);const originalSave=f.io.save;let saveFails=true;
f.io.save=async value=>{if(saveFails){saveFails=false;throw Error('test-secret');}return originalSave(value);};
assert.equal((await f.connector.check()).reason,'supplier_state_error');assert.equal(f.get().saved.failure.stage,'state_save');

// A failed initial storage read cannot clear an unknown pending submission.
f=fixture(['login_form'],{pendingAttempt:true,blockedVersion:'v1'});const originalLoad=f.io.load;let loadFails=true;
f.io.load=async()=>{if(loadFails){loadFails=false;throw Error('test-secret');}return originalLoad();};
assert.equal((await f.connector.check()).reason,'supplier_state_error');assert.equal(f.get().saved.failure.stage,'state_load');
assert.equal(f.get().saved.pendingAttempt,true);assert.equal(f.get().submits,0);

for(const [message,code] of [['Failed to start native messaging host.','supplier_native_start'],['Specified native messaging host not found.','supplier_native_missing'],['Native messaging host name is not registered.','supplier_native_missing'],['Access to the specified native messaging host is forbidden.','supplier_native_forbidden'],['Native host has exited.','supplier_native_exit'],['Error when communicating with the native messaging host.','supplier_native_protocol'],['test-secret','supplier_native_transport']]) {
 assert.equal(classifyNativeError(new Error(message)),code);
}
// Explicit retry, cooldown and pending-operation barriers are independent.
f=fixture(['login_form','authenticated'],{blockedVersion:'v1',reason:'retry_blocked_until_credentials_updated',lastAutoAt:RETRY_INTERVAL*2-100});
assert.equal((await f.connector.check({manualRetry:true})).status,'connected');assert.equal(f.get().submits,1);
f=fixture(['verification'],{blockedVersion:'v1'});await f.connector.check({manualRetry:true});assert.equal(f.get().submits,0);
f=fixture(['login_form'],{pendingAttempt:true,blockedVersion:'v1'});await f.connector.check({manualRetry:true});assert.equal(f.get().submits,0);
f=fixture(['login_form']);const native=f.io.native;f.io.native=async op=>{if(op==='read')throw Error('native unavailable');return native(op);};
await f.connector.check();assert.equal(f.get().saved.blockedVersion,'');assert.equal(f.get().submits,0);
f=fixture(['login_form']);f.io.submit=async()=>{throw Error('uncertain submission');};await f.connector.check();assert.equal(f.get().saved.blockedVersion,'v1');

// Optional reminder is handled once, without granting authentication by itself.
f=fixture(['password_reminder','authenticated']);let postpones=0;f.io.postponePassword=async()=>{postpones++;return {clicked:true};};
assert.equal((await f.connector.check()).status,'connected');assert.equal(postpones,1);assert.equal(f.get().submits,0);assert.equal(f.get().reads,0);
f=fixture(['login_form','password_reminder','authenticated']);postpones=0;f.io.postponePassword=async()=>{postpones++;return {clicked:true};};
assert.equal((await f.connector.check()).reason,'relogin_confirmed');assert.equal(postpones,1);assert.equal(f.get().submits,1);
f=fixture(['password_reminder']);postpones=0;f.io.postponePassword=async()=>{postpones++;return {clicked:true};};
assert.equal((await f.connector.check()).reason,'password_reminder_not_confirmed');assert.equal(postpones,1);assert.equal(f.get().reads,0);
f=fixture(['password_reminder']);f.io.postponePassword=async()=>({clicked:false});assert.equal((await f.connector.check()).reason,'password_reminder_not_confirmed');assert.equal(f.get().submits,0);
f=fixture(['password_reminder','verification']);f.io.postponePassword=async()=>({clicked:true});assert.equal((await f.connector.check()).status,'verification_required');assert.equal(f.get().reads,0);
f=fixture(['password_reminder','unverified']);f.io.postponePassword=async()=>({clicked:true});assert.equal((await f.connector.check()).status,'unverified','Click is not proof of login');

// Exercise actual injected functions using a minimal official login DOM.
const original={location:global.location,document:global.document,getComputedStyle:global.getComputedStyle,HTMLInputElement:global.HTMLInputElement,HTMLFormElement:global.HTMLFormElement};
try {
  const input=extra=>({getClientRects:()=>[{}],dispatchEvent:()=>{},...extra});
  const account=input({name:'username'}),password=input({type:'password'});let clicks=0;let submitListener=null,valid=true,emitSubmit=true;let onWrite=()=>{};
  const button={getClientRects:()=>[{}],type:'submit',disabled:false,innerText:'로그인',click:()=>{throw Error('A click is not submission evidence');}};
  const form={action:official,checkValidity:()=>valid,addEventListener:(type,fn)=>{submitListener=fn;},removeEventListener:()=>{submitListener=null;},querySelectorAll:s=>s==='input'?[account,password]:[button]};password.form=form;account.form=form;button.form=form;global.HTMLFormElement=function(){};global.HTMLFormElement.prototype.requestSubmit=function(b){assert.equal(this,form);assert.equal(b,button);clicks++;if(emitSubmit)submitListener();};
  global.location={href:official};global.getComputedStyle=()=>({display:'block',visibility:'visible'});
  global.HTMLInputElement=function(){};Object.defineProperty(global.HTMLInputElement.prototype,'value',{get(){return this.valueWritten;},set(value){this.valueWritten=value;onWrite(this);}});
  Object.setPrototypeOf(account,global.HTMLInputElement.prototype);Object.setPrototypeOf(password,global.HTMLInputElement.prototype);
  let body='';global.document={body:{get innerText(){return body;}},querySelectorAll:s=>s==='input[type="password"]'?[password]:[]};
  assert.equal(inspectSupplierPage().state,'login_form');assert.equal((await submitSupplierLogin('test-user','test-secret')).submitted,true);assert.equal(clicks,1);
  // Official empty-only custom validity may survive injected input events.
  let customMessage=' ';account.validity={get customError(){return !!customMessage;}};
  Object.defineProperty(account,'validationMessage',{get:()=>customMessage});account.setCustomValidity=v=>{customMessage=v;};
  const plainCheck=form.checkValidity;form.checkValidity=()=>valid&&!customMessage;
  assert.equal((await submitSupplierLogin('test-user','test-secret')).submitted,true);assert.equal(customMessage,'');
  customMessage='server-specific validation';assert.equal((await submitSupplierLogin('test-user','test-secret')).reason,'login_form_invalid');assert.equal(customMessage,'server-specific validation');
  customMessage='';form.checkValidity=plainCheck;clicks=1;
  // Input overwritten after framework events: never submit the other account.
  onWrite=e=>{if(e===password)account.valueWritten='other-account';};
  assert.equal((await submitSupplierLogin('test-user','test-secret')).reason,'login_input_changed');assert.equal(clicks,1);
  onWrite=()=>{};valid=false;assert.equal((await submitSupplierLogin('test-user','test-secret')).reason,'login_form_invalid');assert.equal(clicks,1);
  valid=true;emitSubmit=false;assert.equal((await submitSupplierLogin('test-user','test-secret')).reason,'login_submit_not_observed');
  emitSubmit=true;
  // A delayed form-action change cannot send credentials to another origin.
  onWrite=e=>{if(e===password)form.action='https://evil.test/';};
  assert.equal((await submitSupplierLogin('test-user','test-secret')).submitted,false);form.action=official;onWrite=()=>{};
  body='보안 문자';assert.equal(inspectSupplierPage().state,'verification');assert.equal((await submitSupplierLogin('test-user','test-secret')).submitted,false);
  body='';form.action='https://evil.test/';assert.equal(inspectSupplierPage().state,'unverified');assert.equal((await submitSupplierLogin('test-user','test-secret')).submitted,false);
  form.action=official.replace('supplier-hub','other-client');global.location.href=form.action;assert.equal(inspectSupplierPage().state,'unverified');assert.equal((await submitSupplierLogin('test-user','test-secret')).submitted,false);
  form.action=official;global.location.href='https://evil.test/';assert.equal((await submitSupplierLogin('test-user','test-secret')).submitted,false);
  global.location.href='https://supplier.coupang.com/dashboard/KR';global.document.querySelectorAll=s=>s==='a,button,[role="button"]'?[{getClientRects:()=>[{}],innerText:'로그아웃'}]:[];assert.equal(inspectSupplierPage().state,'authenticated');
  global.document.querySelectorAll=()=>[];
  body='';assert.equal(inspectSupplierPage().state,'unverified','Dashboard URL alone is insufficient');
  const sections=['필수진행사항 (90)','납품률','입고기준 미준수','마이샵'];
  body=sections.join(' ');assert.equal(inspectSupplierPage().evidence,'supplier_dashboard_widgets');
  body='필수 진 행 사항 납 품 률 입고기준 미준수 마이 샵';assert.equal(inspectSupplierPage().evidence,'supplier_dashboard_widgets','Rendered label whitespace is normalized');
  body=sections.join(' ');assert.equal(inspectSupplierPage().diagnostic.logoutVisible,false);
  body+=' 주식회사 테스트 Company Code: test-private-account';assert.equal(JSON.stringify(inspectSupplierPage()).includes('test-private-account'),false);
  for(let i=0;i<sections.length;i++){body=sections.filter((_,j)=>i!==j).join(' ');assert.equal(inspectSupplierPage().state,'unverified','Missing dashboard section must remain unverified');}
  body=sections.join(' ');global.location.href='https://supplier.coupang.com/login';assert.equal(inspectSupplierPage().state,'unverified');
  global.location.href='https://evil.test/dashboard/KR';assert.equal(inspectSupplierPage().state,'unverified');
  global.location.href='https://supplier.coupang.com/dashboard/KR';
  for(const [phrase,state] of [['보안 문자','verification'],['접근이 제한','access_blocked'],['Invalid username or password','credential_error']]){body=sections.join(' ')+' '+phrase;assert.equal(inspectSupplierPage().state,state);}
  body=sections.join(' ');global.document.querySelectorAll=s=>s==='input[type="password"]'?[password]:[];assert.equal(inspectSupplierPage().state,'unverified','Visible login form excludes dashboard recognition');
  f=fixture(['authenticated'],{pendingAttempt:true,blockedVersion:'v1'});f.io.probe=async()=>({state:'authenticated',evidence:'supplier_dashboard_widgets'});assert.equal((await f.connector.check()).reason,'supplier_dashboard_confirmed');assert.equal(f.get().submits,0);assert.equal(f.get().saved.blockedVersion,'');
  f=fixture(['unverified']);f.io.probe=async()=>({state:'unverified',diagnostic:unsafeDiagnostic});await f.connector.check();assert.equal(JSON.stringify(f.get().saved).includes('test-secret'),false);assert.equal(JSON.stringify(f.get().saved).includes('test-user'),false);
} finally {Object.assign(global,original);}
// Exercise the real injected reminder classifier/action on exact observed UI.
try {
  let clicks=0,body='계정 보호를 위하여 90일 간격으로 비밀번호를 변경하실 것을 권장합니다.',passwords=[],frames=[];
  const later={innerText:'나중에 변경하기',getClientRects:()=>[{}],getAttribute:()=>null,click:()=>{clicks++;}};
  let buttons=[later];global.location={href:'https://supplier.coupang.com/password-expiring'};
  global.getComputedStyle=()=>({visibility:'visible',display:'block'});
  global.document={body:{get innerText(){return body;}},querySelectorAll:s=>s==='button'?buttons:s==='input[type="password"]'?passwords:s==='iframe'?frames:[]};
  assert.equal(inspectSupplierPage().state,'password_reminder');assert.equal(postponeSupplierPasswordReminder().clicked,true);assert.equal(clicks,1);
  for(const url of ['https://evil.test/password-expiring','http://supplier.coupang.com/password-expiring','https://supplier.coupang.com:444/password-expiring','https://supplier.coupang.com/dashboard/KR','https://user:secret@supplier.coupang.com/password-expiring']){global.location.href=url;assert.equal(postponeSupplierPasswordReminder().clicked,false);assert.notEqual(inspectSupplierPage().state,'password_reminder');}
  global.location.href='https://supplier.coupang.com/password-expiring';
  for(const extra of [' 보안 문자',' Access Denied',' 인증번호 입력']){body+=' '+extra;assert.equal(postponeSupplierPasswordReminder().clicked,false);assert.notEqual(inspectSupplierPage().state,'password_reminder');body=body.slice(0,-extra.length-1);}
  buttons=[];assert.equal(postponeSupplierPasswordReminder().clicked,false);
  buttons=[later,later];assert.equal(postponeSupplierPasswordReminder().clicked,false);
  buttons=[{...later,disabled:true}];assert.equal(postponeSupplierPasswordReminder().clicked,false);
  buttons=[{...later,getAttribute:()=> 'true'}];assert.equal(postponeSupplierPasswordReminder().clicked,false);
  buttons=[{...later,getClientRects:()=>[]}];assert.equal(postponeSupplierPasswordReminder().clicked,false);
  buttons=[{...later,innerText:'지금 변경하기'}];assert.equal(postponeSupplierPasswordReminder().clicked,false);
  buttons=[later];passwords=[later];assert.equal(postponeSupplierPasswordReminder().clicked,false);passwords=[];
  frames=[{...later,src:'https://example.test/captcha'}];assert.equal(postponeSupplierPasswordReminder().clicked,false);frames=[];
  body='비밀번호를 반드시 변경하세요';assert.notEqual(inspectSupplierPage().state,'password_reminder');assert.equal(postponeSupplierPasswordReminder().clicked,false);assert.equal(clicks,1);
} finally {Object.assign(global,original);}
const manifest=JSON.parse(readFileSync(new URL('../supplier-hub-extension/manifest.json',import.meta.url)));
const id=[...createHash('sha256').update(Buffer.from(manifest.key,'base64')).digest().subarray(0,16)].map(b=>String.fromCharCode(97+(b>>4),97+(b&15))).join('');
assert.equal(manifest.permissions.includes('cookies'),false);assert.equal(manifest.permissions.includes('debugger'),false);assert.equal(manifest.permissions.includes('nativeMessaging'),true);
// Maintenance must reject unavailable/busy workers and distinguish reload from verification.
const maintenance=readFileSync(new URL('../supplier-hub-extension/maintenance.js',import.meta.url),'utf8');
async function maintain(mode,health,worker='0.1.21') {
  let reloads=0,closes=0,receipt=null;const status={textContent:''};
  const chrome={runtime:{sendMessage:async m=>{assert.equal(m.type,'SUPPLIER_MAINTENANCE_HEALTH');return health;},getManifest:()=>({version:worker}),reload:()=>{reloads++;}},alarms:{getAll:async()=>[{name:'supplier-daily-csv'}]},downloads:{download:async spec=>{receipt=JSON.parse(decodeURIComponent(spec.url.split(',').slice(1).join(',')));return 1;},search:async()=>[{state:'complete',filename:'C:/Downloads/MarketPulse/supplier-maintenance-'+mode+'.json'}]},tabs:{getCurrent:async()=>({id:3}),remove:async()=>{closes++;}}};
  await vm.runInNewContext(maintenance,{chrome,URLSearchParams,location:{search:'?mode='+mode+'&nonce='+'a'.repeat(32)+'&version=0.1.21'},document:{querySelector:()=>status},setTimeout,clearTimeout,Promise});
  return {reloads,closes,receipt};
}
let m=await maintain('reload',{version:'0.1.21',busy:true});assert.equal(m.reloads,0);assert.equal(m.receipt.status,'busy');
m=await maintain('reload',null);assert.equal(m.reloads,0);assert.equal(m.receipt,null);
m=await maintain('verify',{version:'0.1.20',busy:false});assert.equal(m.receipt.status,'verification-failed');assert.equal(m.closes,0);
m=await maintain('reload',{version:'0.1.21',busy:false});assert.equal(m.reloads,1);assert.equal(m.receipt.status,'reload-requested');
m=await maintain('verify',{version:'0.1.21',busy:false});assert.equal(m.receipt.status,'verified');assert.equal(m.closes,1);
console.log('Supplier auth checks passed. Separate extension ID: '+id);

/* Persistent authentication observations must never change the protection decision. */
{
  const f=fixture(['login_form'],{blockedVersion:'v1',status:'login_failed',reason:'login_not_confirmed'});
  const host=[]; f.io.extensionVersion='0.1.37';f.io.audit=async record=>{host.push(structuredClone(record));};
  f.io.probe=async()=>({state:'login_form',diagnostic:{probe:'inspected',host:'seller_auth',view:'login',visiblePassword:true,body:'secret-marker'}});
  const result=await f.connector.check();const event=result.authAudit.entries.at(-1);
  assert.equal(result.reason,'retry_blocked_until_credentials_updated');
  assert.equal(f.get().submits,0);assert.equal(f.get().reads,0);
  assert.equal(event.sameVersion,true);assert.equal(event.initialBlocked,true);assert.equal(event.submitInvoked,false);
  assert.equal(event.loginFormSeen,true);assert.equal(event.nativeConfigured,true);assert.equal(event.startReason,'login_not_confirmed');
  assert.deepEqual(host,[event]);assert(!JSON.stringify(host).includes('secret-marker'));assert(!JSON.stringify(host).includes('v1'));
}
{
  const f=fixture(['login_form','credential_error']);const host=[];
  f.io.audit=record=>{host.push(record);return Promise.reject(Error('private native error'));};
  f.io.submit=async()=>({submitted:true,submitObserved:true});
  const result=await f.connector.check();const [start,end]=result.authAudit.entries;
  assert.equal(start.reason,'attempt_started');assert.equal(start.submitInvoked,false);
  assert.equal(end.reason,'credential_error');assert.equal(end.submitInvoked,true);assert.equal(end.submitted,true);assert.equal(end.submitObserved,true);
  assert.equal(result.blockedVersion,'v1');assert.equal(host.length,2);assert(!JSON.stringify(host).includes('test-secret'));
}
{
  for(const [page,expected] of [['verification','additional_verification'],['access_blocked','access_message'],['credential_error','credential_error']]){
    const f=fixture([page]);let emitted;f.io.audit=r=>{emitted=r;};
    const result=await f.connector.check();assert.equal(result.reason,expected);assert.equal(emitted.submitInvoked,false);
    assert.equal(emitted.nativeConfigured,null);assert.equal(f.get().reads,0);
  }
}
{
  const f=fixture(['login_form'],{pendingAttempt:true});let event;f.io.audit=r=>{event=r;throw Error('audit failure');};
  assert.equal((await f.connector.check()).reason,'interrupted_attempt_requires_review');
  assert.equal(event.initialPending,true);assert.equal(event.submitInvoked,false);assert.equal(f.get().submits,0);
}
{
  const f=fixture(['login_form'],{blockedVersion:'v1'});let pendingSave;const orig=f.io.save;
  f.io.save=async value=>{if(value.reason==='retry_blocked_until_credentials_updated'){await new Promise(r=>{pendingSave=r;});}await orig(value);};
  const task=f.connector.check();while(!pendingSave)await new Promise(r=>setTimeout(r,0));
  assert.equal(f.connector.running,true);pendingSave();await task;assert.equal(f.connector.running,false);
}
{
  const {keepAuthAudit}=await import('../supplier-hub-extension/auth-audit-core.mjs');
  let ledger;for(let i=0;i<200;i++)ledger=keepAuthAudit(ledger,{at:'2026-12-18T00:00:00.000Z',i});
  assert.equal(ledger.entries.length,160);assert.equal(ledger.entries[0].i,0);assert.equal(ledger.entries.at(-1).i,199);
}
console.log('Supplier auth persistent audit checks passed.');

{
  const f=fixture(['login_form']);let event;f.io.audit=r=>{event=r;};f.io.submit=async()=>undefined;
  assert.equal((await f.connector.check()).reason,'login_form_changed');
  assert.equal(event.submitInvoked,true);assert.equal(event.submitted,null);assert.equal(event.submitObserved,null);
}
{
  const f=fixture(['login_form']);let event;f.io.audit=r=>{event=r;};
  f.io.load=async()=>{throw Error('private storage error');};
  await assert.rejects(f.connector.check(),/supplier_storage_failed/);
  assert.equal(event.phase,'state_load');assert.equal(event.reason,'supplier_state_error');
  assert.equal(event.submitInvoked,false);assert.equal(f.connector.running,false);
  assert(!JSON.stringify(event).includes('private storage error'));
}

// 0.1.38: only a proved ordinary failure may renew its same-version block at 08:00 KST.
{
  const prev=Date.parse('2026-12-18T18:52:20+09:00'),morning=Date.parse('2026-12-19T08:00:00+09:00');
  const clock=(f,now)=>f.advance(now-f.io.now());
  const observed=f=>{const submit=f.io.submit;f.io.submit=async(...args)=>({...await submit(...args),submitObserved:true,accountMatched:true});};
  const ordinary=async()=>{const f=fixture(['login_form']);clock(f,prev);observed(f);
    assert.equal((await f.connector.check()).reason,'login_not_confirmed');
    assert.equal(f.get().saved.retryableFailureAt,prev);
    return f;
  };
  let f=await ordinary();clock(f,morning);
  assert.equal((await f.connector.check()).reason,'retry_blocked_until_credentials_updated','Periodic/manual check must not renew the old block');
  f.states(['login_form']);assert.equal((await f.connector.check({morningRetry:true})).reason,'login_not_confirmed');
  assert.equal(f.get().submits,2);assert.equal(f.get().saved.retryableFailureAt,morning);
  assert.ok(f.get().saved.authAudit.entries.some(a=>a.reason==='daily_retry_attempt_started'));
  assert.equal((await f.connector.check({morningRetry:true})).reason,'retry_blocked_until_credentials_updated');
  assert.equal(f.get().submits,2);
  clock(f,Date.parse('2026-12-20T08:00:00+09:00'));
  f.states(['login_form','authenticated']);assert.equal((await f.connector.check({morningRetry:true})).status,'connected');
  assert.equal(f.get().submits,3);assert.equal(f.get().saved.retryableFailureAt,0);
  for(const now of [Date.parse('2026-12-18T18:59:00+09:00'),morning-1,morning+300000]){
    f=await ordinary();clock(f,now);assert.equal((await f.connector.check({morningRetry:true})).reason,'retry_blocked_until_credentials_updated');assert.equal(f.get().submits,1);
  }
  for(const blocked of ['verification','access_blocked','credential_error','unverified']){
    f=await ordinary();clock(f,morning);f.states([blocked]);await f.connector.check({morningRetry:true});
    f.states(['login_form']);clock(f,morning+86400000);
    assert.equal((await f.connector.check({morningRetry:true})).reason,'retry_blocked_until_credentials_updated',blocked);
    assert.equal(f.get().submits,1,blocked);
  }
  f=fixture(['login_form'],{blockedVersion:'v1',lastAutoAt:prev,pendingAttempt:true,retryableFailureAt:prev});
  clock(f,morning);assert.equal((await f.connector.check({morningRetry:true})).reason,'interrupted_attempt_requires_review');
  assert.equal((await f.connector.check({morningRetry:true})).reason,'retry_blocked_until_credentials_updated');assert.equal(f.get().reads,0);
  f=fixture(['login_form']);clock(f,prev);await f.connector.check();assert.equal(f.get().saved.retryableFailureAt,0);
  clock(f,morning);assert.equal((await f.connector.check({morningRetry:true})).reason,'retry_blocked_until_credentials_updated');assert.equal(f.get().submits,1);
  const failure={stage:'post_login_probe',kind:'login_form_persisted'};
  const start={at:new Date(prev).toISOString(),status:'logging_in',reason:'attempt_started'};
  const end={at:new Date(prev+30000).toISOString(),status:'login_failed',reason:'login_not_confirmed',failure};
  for(const [events,allowed] of [[[start,end],true],[[end],false],[[start,end,{status:'verification_required',reason:'additional_verification'}],false]]){
    f=fixture(['login_form','authenticated'],{blockedVersion:'v1',lastAutoAt:prev,submission:{submitObserved:true},failure,events});
    clock(f,morning);const result=await f.connector.check({morningRetry:true});
    assert.equal(result.status,allowed?'connected':'login_failed');assert.equal(f.get().submits,allowed?1:0);
  }
  console.log('Supplier next-morning bounded retry checks passed.');
}
