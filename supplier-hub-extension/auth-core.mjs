import {authAuditRecord,keepAuthAudit} from './auth-audit-core.mjs';
export const ENTRY = 'https://supplier.coupang.com/dashboard/KR';
export const CHECK_ALARM = 'supplier-session-check';
export const RETRY_INTERVAL = 60 * 60 * 1000;
export const DEFAULT_STATE = {enabled:false,status:'not_checked',reason:'',tabId:null,checkedAt:'',lastAutoAt:0,blockedVersion:'',retryableFailureAt:null,pendingAttempt:false,tabRecoveryUsed:false,events:[],diagnostic:null};

// Only a confirmed ordinary login-form persistence can renew an old block.
// Legacy state requires the complete matching attempt and outcome, not a stale failure field.
const retainedRetryReasons=new Set(['retry_blocked_until_credentials_updated','retry_cooldown']);
function legacyRetryableAt(s){
  if(s.retryableFailureAt!==null||s.pendingAttempt||s.submission?.submitObserved!==true||
     s.failure?.stage!=='post_login_probe'||s.failure?.kind!=='login_form_persisted')return 0;
  const attempt=s.lastAutoAt,events=s.events||[];
  if(!Number.isFinite(attempt)||attempt<=0)return 0;
  const start=events.findIndex(e=>e.status==='logging_in'&&['attempt_started','manual_attempt_started'].includes(e.reason)&&Math.abs(Date.parse(e.at)-attempt)<5000);
  if(start<0)return 0;
  const end=events.findIndex((e,i)=>i>start&&e.status==='login_failed'&&e.reason==='login_not_confirmed'&&e.failure?.stage==='post_login_probe'&&e.failure?.kind==='login_form_persisted');
  if(end<0||events.slice(start+1,end).some(e=>e.status!=='checking')||
     events.slice(end+1).some(e=>e.status!=='checking'&&!retainedRetryReasons.has(e.reason)))return 0;
  return attempt;
}
function morningRetryAllowed(s,now){
  const local=new Date(now+9*3600000);
  if(local.getUTCHours()!==8||local.getUTCMinutes()>=5||s.pendingAttempt)return false;
  const at=s.retryableFailureAt===null?legacyRetryableAt(s):s.retryableFailureAt;
  return Number.isFinite(at)&&at>0&&at===s.lastAutoAt&&at<now&&
    new Date(at+9*3600000).toISOString().slice(0,10)<local.toISOString().slice(0,10);
}

// Convert browser-provided errors to fixed categories only; never save raw messages.
export function classifyNativeError(error) {
  const codes=['supplier_native_timeout','supplier_native_start','supplier_native_missing','supplier_native_forbidden','supplier_native_exit','supplier_native_protocol','supplier_native_transport'];
  if(codes.includes(error?.code))return error.code;
  const message=String(error?.message||'');
  if(/failed to start native messaging host/i.test(message))return 'supplier_native_start';
  if(/not found|not registered/i.test(message))return 'supplier_native_missing';
  if(/forbidden|not allowed|access denied/i.test(message))return 'supplier_native_forbidden';
  if(/native host has exited|disconnected/i.test(message))return 'supplier_native_exit';
  if(/error when communicating|protocol/i.test(message))return 'supplier_native_protocol';
  return 'supplier_native_transport';
}

// Allow only fixed labels, boolean observations and bounded counts into saved diagnostics.
export function safeDiagnostic(raw={}) {
  const out={extensionVersion:/^\d+\.\d+\.\d+$/.test(raw.extensionVersion||'')?raw.extensionVersion:'',probe:['inspected','loading','tab_missing','unsupported_page','script_error','unavailable'].includes(raw.probe)?raw.probe:'unavailable',host:['supplier','seller_auth','other'].includes(raw.host)?raw.host:'other',view:['dashboard','login','password-reminder','other'].includes(raw.view)?raw.view:'other'};
  for(const key of ['visiblePassword','logoutPresent','logoutVisible','requiredTasks','deliveryRate','receivingIssues','myshop','englishLanguage']) out[key]=raw[key]===true;
  out.scheme=['https','http','about','chrome','chrome-error','chrome-extension','none','other'].includes(raw.scheme)?raw.scheme:'none';
  out.tabStatus=['loading','complete','unknown'].includes(raw.tabStatus)?raw.tabStatus:'unknown';
  out.pendingOfficial=raw.pendingOfficial===true;
  out.frameCount=Number.isInteger(raw.frameCount)?Math.max(0,Math.min(raw.frameCount,50)):0;
  return out;
}

export function permittedUrl(url) {
  try {
    const u=new URL(url);
    return u.protocol==='https:' && !u.username && !u.password && !u.port &&
      (u.hostname==='supplier.coupang.com' || (u.hostname==='xauth.coupang.com' && u.pathname.startsWith('/auth/realms/seller/')));
  } catch { return false; }
}

export function officialOrPending(tab) { return !!tab && permittedUrl(tab.pendingUrl||tab.url); }

function tabDiagnostic(tab,extensionVersion) {
  let u;try{u=new URL(tab?.url);}catch{}
  return {extensionVersion,host:u?.hostname==='supplier.coupang.com'?'supplier':u?.hostname==='xauth.coupang.com'?'seller_auth':'other',view:u && /^\/dashboard\/KR\/?$/.test(u.pathname)?'dashboard':u && /\/login(?:\/|$)|\/login-actions\//.test(u.pathname)?'login':'other',scheme:u?u.protocol.slice(0,-1):'none',tabStatus:tab?.status==='loading'?'loading':tab?.status==='complete'?'complete':'unknown',pendingOfficial:permittedUrl(tab?.pendingUrl)};
}

// Read only an allowed, loaded document. A new tab may still expose about:blank
// or no URL while its official pendingUrl is navigating; never inspect that placeholder.
export async function probeSupplierTab(io,id) {
  let last={state:'unverified',diagnostic:{extensionVersion:io.extensionVersion,probe:'loading'}};
  for(let i=0;i<20;i++) {
    const tab=await io.tab(id);const diagnostic=tabDiagnostic(tab,io.extensionVersion);
    if(!tab) return {state:'unverified',diagnostic:{...diagnostic,probe:'tab_missing'}};
    if(tab.pendingUrl && !permittedUrl(tab.pendingUrl)) return {state:'unverified',diagnostic:{...diagnostic,probe:'unsupported_page'}};
    if(!permittedUrl(tab.url)) {
      const placeholder=!tab.url || tab.url==='about:blank' || /^chrome:\/\/(newtab|new-tab-page)\/?$/.test(tab.url);
      if(!diagnostic.pendingOfficial && !placeholder) return {state:'unverified',diagnostic:{...diagnostic,probe:'unsupported_page'}};
      last={state:'unverified',diagnostic:{...diagnostic,probe:'loading'}};
    } else if(tab.status==='complete' && !tab.pendingUrl) {
      try {
        const result=await io.inspect(id);
        if(result) last={...result,diagnostic:{...diagnostic,...result.diagnostic,extensionVersion:io.extensionVersion}};
        if(result && result.state!=='unverified') return last;
      } catch {last={state:'unverified',diagnostic:{...diagnostic,probe:'script_error'}};}
    } else last={state:'unverified',diagnostic:{...diagnostic,probe:'loading'}};
    await io.sleep(750);
  }
  return last;
}

// Never persist page text, account names, URLs, cookies, tokens, or credentials.
export class SupplierConnector {
  constructor(io) { this.io=io; this.running=false; }
  async read() {
    try {return {...DEFAULT_STATE,...await this.io.load()};}
    catch {throw Object.assign(new Error('supplier_storage_failed'),{supplierStage:'state_load'});}
  }
  async save(value) {
    try {return await this.io.save(value);}
    catch {throw Object.assign(new Error('supplier_storage_failed'),{supplierStage:'state_save'});}
  }
  async noteProbe(p) { const observation=safeDiagnostic(p.diagnostic);if(this.auditContext){this.auditContext.observation=observation;if(p.state==='login_form')this.auditContext.loginFormSeen=true;}await this.save({...await this.read(),diagnostic:observation}); }
  emitAudit(record) { if(record && this.io.audit){try{Promise.resolve(this.io.audit(record)).catch(()=>{});}catch{}} }
  async state(status,reason,extra={},context=null) {
    const old=await this.read(); const at=new Date(this.io.now()).toISOString();
    // Any terminal result other than the known protection/cooldown invalidates eligibility.
    const keepRetry=status==='checking'||retainedRetryReasons.has(reason);
    const next={...old,...(keepRetry?{}:{retryableFailureAt:0}),...extra,status,reason,checkedAt:at};if(status==="connected")next.failure=null;
    next.events=[...(old.events||[]),{at,status,reason,...(extra.failure?{failure:extra.failure}:{})}].slice(-50);
    const record=context && (status!=='checking')?authAuditRecord(next,context,at,extra):null;
    if(record)next.authAudit=keepAuthAudit(old.authAudit,record);
    await this.save(next);
    // Local state is committed first; optional HOST audit cannot block or authorize login.
    this.emitAudit(record);
    return next;
  }
  async check({manualRetry=false,morningRetry=false,automatic=false}={}) {
    if(this.running) return this.read();
    this.running=true;
    let attemptArmed=false,submissionPossible=false,pendingAtStart=false,attemptAt=0,phase='state_load';
    this.auditContext={phase:()=>phase,manualRetry:manualRetry===true,extensionVersion:this.io.extensionVersion,loginFormSeen:false,submitInvoked:false};
    const state=(status,reason,extra={})=>this.state(status,reason,extra,this.auditContext);
    try {
      let s=await this.read();
      pendingAtStart=s.pendingAttempt===true;Object.assign(this.auditContext,{startStatus:s.status,startReason:s.reason,initialPending:pendingAtStart,initialBlocked:!!s.blockedVersion,enabled:s.enabled===true});
      phase='tab_lookup';
      let tab=await this.io.tab(s.tabId);
      let opened=false;
      if(!officialOrPending(tab)&&this.io.findExisting) {
        tab=await this.io.findExisting();
        if(officialOrPending(tab))s=await state('checking','existing_supplier_tab_found',{tabId:tab.id});
      }
      // A replaced or navigated tab is not used as a credential destination.
      if(!officialOrPending(tab)) {
        phase='tab_open';
        tab=await this.io.open(ENTRY,{automatic});
        opened=true;
        s=await state('checking','opening_supplier',{tabId:tab.id});
      }
      // Verify a fresh Supplier response, rather than an old authenticated DOM.
      // Only the connector's own tab is refreshed; xauth challenge/login pages are left in place.
      // Replace a broken connector tab at most once per disconnected episode.
      // Persist before opening so worker restarts cannot multiply recovery tabs.
      const recoverTab=async reason=>{
        if(opened || s.tabRecoveryUsed || s.pendingAttempt)return false;
        phase='tab_recovery';
        s=await state('checking','recovering_supplier_tab',{tabRecoveryUsed:true,failure:{stage:reason==='reload_failed'?'tab_refresh':'page_probe',kind:reason}});
        phase='tab_open';
        tab=await this.io.open(ENTRY,{automatic});
        opened=true;
        s=await state('checking','supplier_recovery_tab_opened',{tabId:tab.id});
        return true;
      };
      if(!opened && !tab.pendingUrl && tab.status!=='loading' && permittedUrl(tab.url) && new URL(tab.url).hostname==='supplier.coupang.com') {
        phase='tab_refresh';
        try {await this.io.refresh(tab.id);}
        catch {if(!await recoverTab('reload_failed'))throw new Error('supplier_refresh_failed');}
      }
      // One optional reminder action per check, including the post-login loop.
      // Dismissal is never positive authentication evidence by itself.
      let reminderAttempted=false,languageAttempted=false;
      const probe=async()=>{
        let result=await this.io.probe(tab.id);
        if(result.state==='supplier_language_english'){
          await this.noteProbe(result);
          if(languageAttempted)return {...result,state:'supplier_language_unresolved'};
          languageAttempted=true;
          const action=await this.io.normalizeLanguage?.(tab.id);
          if(action?.clicked!==true)return {...result,state:'supplier_language_unresolved'};
          await state('checking','supplier_language_switching');
          for(let i=0;i<4;i++){
            await this.io.sleep(750);
            result=await this.io.probe(tab.id);
            if(!['supplier_language_english','unverified'].includes(result.state))break;
          }
          if(['supplier_language_english','unverified'].includes(result.state))return {...result,state:'supplier_language_unresolved'};
        }
        if(result.state!=='password_reminder')return result;
        await this.noteProbe(result);
        if(reminderAttempted)return {...result,state:'password_reminder_unresolved'};
        reminderAttempted=true;
        phase='password_reminder';
        const action=await this.io.postponePassword?.(tab.id);
        if(action?.clicked!==true)return {...result,state:'password_reminder_unresolved'};
        await state('checking','password_reminder_postponed');
        await this.io.sleep(750);
        result=await this.io.probe(tab.id);
        return result.state==='password_reminder'?{...result,state:'password_reminder_unresolved'}:result;
      };
      phase='page_probe';
      let p=await probe();
      await this.noteProbe(p);
      if(p.state==='unverified' && ['script_error','tab_missing'].includes(p.diagnostic?.probe) && await recoverTab(p.diagnostic.probe)) {
        phase='page_probe';p=await probe();await this.noteProbe(p);
      }
      if(p.state==='supplier_language_unresolved')return await state('unverified','supplier_korean_language_not_restored');
      if(p.state==='password_reminder_unresolved')return await state('unverified','password_reminder_not_confirmed');
      if(p.state==='authenticated') return await state('connected',p.evidence==='supplier_dashboard_widgets'?'supplier_dashboard_confirmed':'supplier_session_confirmed',{pendingAttempt:false,blockedVersion:'',tabRecoveryUsed:false,failure:null});
      if(p.state==='verification') return await state('verification_required','additional_verification');
      if(p.state==='access_blocked') return await state('access_blocked','access_message');
      if(p.state==='credential_error') return await state('login_failed','credential_error');
      if(p.state!=='login_form') return await state('unverified',({loading:'page_still_loading',unsupported_page:'unsupported_target_page',script_error:'page_probe_error',tab_missing:'target_tab_closed'})[p.diagnostic?.probe]||'page_not_confirmed');
      if(s.pendingAttempt) return await state('login_failed','interrupted_attempt_requires_review',{pendingAttempt:false});
      phase='native_status';
      const info=await this.io.native('status');
      this.auditContext.nativeConfigured=info?.ok===false?null:info?.configured===true;
      this.auditContext.sameVersion=info?.configured===true?!!s.blockedVersion&&s.blockedVersion===info.version:null;
      if(info?.ok===false) return await state('connection_error','native_status_error',{failure:{stage:phase,kind:'native_rejected'}});
      if(!info?.configured) return await state('credentials_required','local_credentials_missing');
      if(!s.enabled) return await state('login_required','automatic_login_disabled');
      // Only the Chrome daily morning path can renew a proven ordinary prior-day failure.
      // The current challenge/error checks and interrupted attempt guard above still win.
      const renewed=s.blockedVersion===info.version&&!manualRetry&&morningRetry===true&&morningRetryAllowed(s,this.io.now());
      if(s.blockedVersion===info.version && !manualRetry&&!renewed) return await state('login_failed','retry_blocked_until_credentials_updated');
      if(s.lastAutoAt && this.io.now()-s.lastAutoAt<RETRY_INTERVAL && !manualRetry) return await state('login_required','retry_cooldown');
      // Consume eligibility and arm the block before obtaining credentials, even across restart.
      attemptAt=this.io.now();
      await state('logging_in',manualRetry?'manual_attempt_started':renewed?'daily_retry_attempt_started':'attempt_started',{lastAutoAt:attemptAt,blockedVersion:info.version,pendingAttempt:true,submission:null,failure:null,retryableFailureAt:0});
      attemptArmed=true;
      let credential=null;
      try {
        phase='credential_read';
        credential=await this.io.native('read');
        if(!credential?.configured || credential.version!==info.version) return await state('credentials_required','credentials_changed_during_attempt',{pendingAttempt:false,blockedVersion:''});
        submissionPossible=true;
        phase='login_submit';
        this.auditContext.submitInvoked=true;
        const result=await this.io.submit(tab.id,credential.username,credential.password);
        this.auditContext.submitted=typeof result?.submitted==='boolean'?result.submitted:null;
        this.auditContext.submitObserved=typeof result?.submitObserved==='boolean'?result.submitObserved:null;
        const reason=['login_input_changed','login_form_invalid','login_submit_not_observed'].includes(result?.reason)?result.reason:'login_form_changed';
        const submission={accountMatched:result?.accountMatched===true,submitObserved:result?.submitObserved===true};
        if(!result?.submitted) return await state('login_failed',reason,{pendingAttempt:false,submission});
        await this.save({...await this.read(),submission});
      } finally { if(credential) { credential.password=''; credential.username=''; } credential=null; }
      for(let i=0;i<15;i++) {
        phase='post_login_probe';
        await this.io.sleep(2000); p=await probe();
        await this.noteProbe(p);
        if(p.state==='supplier_language_unresolved')return await state('unverified','supplier_korean_language_not_restored',{pendingAttempt:false});
        if(p.state==='password_reminder_unresolved')return await state('unverified','password_reminder_not_confirmed',{pendingAttempt:false});
        if(p.state==='authenticated') return await state('connected',p.evidence==='supplier_dashboard_widgets'?'relogin_dashboard_confirmed':'relogin_confirmed',{blockedVersion:'',retryableFailureAt:0,pendingAttempt:false,tabRecoveryUsed:false,failure:null});
        if(p.state==='verification') return await state('verification_required','additional_verification',{pendingAttempt:false});
        if(p.state==='access_blocked') return await state('access_blocked','access_message',{pendingAttempt:false});
        if(p.state==='credential_error') return await state('login_failed','credential_error',{pendingAttempt:false});
      }
      return await state('login_failed','login_not_confirmed',{pendingAttempt:false,retryableFailureAt:p.state==='login_form'&&this.auditContext.submitted===true&&this.auditContext.submitObserved===true?attemptAt:0,failure:{stage:'post_login_probe',kind:p.state==='login_form'?'login_form_persisted':p.diagnostic?.probe==='loading'?'navigation_pending':'authentication_unverified'}});
    } catch(error) {
      if(['state_load','state_save'].includes(error?.supplierStage))phase=error.supplierStage;
      const kind=({supplier_native_timeout:'native_timeout',supplier_native_start:'native_start_failed',supplier_native_missing:'native_host_missing',supplier_native_forbidden:'native_host_forbidden',supplier_native_exit:'native_host_exited',supplier_native_protocol:'native_protocol_error',supplier_native_transport:'native_transport_error'})[error?.code]||'operation_failed';
      // Fixed operation labels only; never retain exception text or secret values.
      const reason=({tab_lookup:'supplier_tab_error',tab_open:'supplier_tab_error',tab_refresh:'supplier_tab_error',tab_recovery:'supplier_tab_error',native_status:'native_status_error',credential_read:'native_read_error',login_submit:'login_submit_error',page_probe:'supplier_probe_error',post_login_probe:'supplier_probe_error',password_reminder:'supplier_reminder_error'})[phase]||'supplier_state_error';
      try { return await state('connection_error',reason,{failure:{stage:phase,kind},...(pendingAtStart?{pendingAttempt:true}:attemptArmed?{pendingAttempt:false}:{}),...attemptArmed&&!submissionPossible?{blockedVersion:''}:{}}); }
      catch(stateError) {
        // Storage itself may be inaccessible. Record the fixed failure at HOST if available,
        // without pretending the local state was saved or changing the original rejection.
        if(['state_load','state_save'].includes(stateError?.supplierStage))phase=stateError.supplierStage;
        this.emitAudit(authAuditRecord({status:'connection_error',reason:'supplier_state_error'},this.auditContext,new Date(this.io.now()).toISOString(),{failure:{stage:phase,kind:'operation_failed'}}));
        throw stateError;
      }
    } finally { this.auditContext=null;this.running=false; }
  }
}

// Serialized into the top-level official page. Positive authenticated evidence is required.
export function inspectSupplierPage() {
  const visible=e=>e && e.getClientRects().length && getComputedStyle(e).visibility!=='hidden' && getComputedStyle(e).display!=='none';
  const text=(document.body?.innerText||'').replace(/\s+/g,' ');
  const compact=text.replace(/[\s\u200b-\u200d\ufeff]/g,'');
  const u=new URL(location.href);
  const password=[...document.querySelectorAll('input[type="password"]')].find(visible);
  const logoutElements=[...document.querySelectorAll('a,button,[role="button"]')].filter(e=>/^(로그아웃|logout|log out)$/i.test((e.innerText||e.getAttribute('aria-label')||'').trim()));
  const diagnostic={probe:'inspected',host:u.hostname==='supplier.coupang.com'?'supplier':u.hostname==='xauth.coupang.com'?'seller_auth':'other',view:/^\/dashboard\/KR\/?$/.test(u.pathname)?'dashboard':/\/login(?:\/|$)|\/login-actions\//.test(u.pathname)?'login':'other',visiblePassword:!!password,logoutPresent:logoutElements.length>0,logoutVisible:logoutElements.some(visible),requiredTasks:compact.includes('필수진행사항'),deliveryRate:compact.includes('납품률'),receivingIssues:compact.includes('입고기준미준수'),myshop:compact.includes('마이샵'),frameCount:document.querySelectorAll('iframe').length};
  const finish=(state,evidence)=>({state,...evidence?{evidence}:{},diagnostic});
  if(u.protocol!=='https:' || u.port || u.username || u.password) return finish('unverified');
  if(!['supplier.coupang.com','xauth.coupang.com'].includes(u.hostname)) return finish('unverified');
  if(/접근이 제한|접근이 차단|Access Denied|접속이 차단/i.test(text)) return finish('access_blocked');
  if(/자동.?입력.?방지|로봇이 아닙|보안.?문자|인증번호.{0,20}(입력|전송)|본인.?인증|Verify you are human/i.test(text) || [...document.querySelectorAll('iframe')].some(e=>visible(e)&&/captcha|challenge/i.test(e.src))) return finish('verification');
  if(/아이디.{0,20}비밀번호.{0,30}(일치하지|확인해|잘못)|Invalid username or password|비밀번호가.{0,15}(올바르지|틀렸|잘못)/i.test(text)) return finish('credential_error');
  if(u.origin==='https://supplier.coupang.com' && u.pathname==='/password-expiring' && !password &&
      compact.includes('90일간격으로비밀번호를변경하실것을권장합니다')) {
    diagnostic.view='password-reminder';
    return finish('password_reminder');
  }
  if(u.hostname==='xauth.coupang.com' && u.pathname.startsWith('/auth/realms/seller/') && password) {
    const form=password.form;
    const action=form?new URL(form.action||location.href):null;
    const username=form && [...form.querySelectorAll('input')].find(e=>visible(e)&&e!==password&&(/username|email|login/i.test(e.name||e.id)||e.autocomplete==='username'));
    const client=u.searchParams.get('client_id')||action?.searchParams.get('client_id');
    if(username && client==='supplier-hub' && action?.origin===u.origin && action.pathname.startsWith('/auth/realms/seller/')) {diagnostic.view='login';return finish('login_form');}
  }
  if(u.hostname==='supplier.coupang.com' && !password && !/\/login(?:\/|$)/.test(u.pathname)) {
    // Observed Korean Supplier Hub dashboard: the account menu can hide Logout.
    // Require several rendered dashboard sections together, never the URL alone.
    const dashboard=/^\/dashboard\/KR\/?$/.test(u.pathname);
    diagnostic.englishLanguage=dashboard&&[...document.querySelectorAll('button')].filter(e=>visible(e)&&(e.innerText||'').trim()==='English').length===1;
    if(diagnostic.englishLanguage)return finish('supplier_language_english');
    if(diagnostic.logoutVisible)return finish('authenticated','logout_control');
    if(dashboard && diagnostic.requiredTasks && diagnostic.deliveryRate && diagnostic.receivingIssues && diagnostic.myshop) return finish('authenticated','supplier_dashboard_widgets');
  }
  return finish('unverified');
}

// Restore the official Korean UI in the inventory profile before using CSV controls.
export async function normalizeSupplierLanguage(){
  const u=new URL(location.href);
  const visible=e=>e && e.getClientRects().length && getComputedStyle(e).visibility!=='hidden' && getComputedStyle(e).display!=='none';
  const safePage=()=>location.href===u.href&&
    !/Access Denied|\uc811\uadfc.{0,12}(\uc81c\ud55c|\ucc28\ub2e8)|\uc811\uc18d.{0,12}\ucc28\ub2e8|Verify you are human|\ubcf8\uc778.?\uc778\uc99d|\uc778\uc99d\ubc88\ud638|\ubcf4\uc548.?\ubb38\uc790|\uc790\ub3d9.?\uc785\ub825.?\ubc29\uc9c0/i.test(document.body?.innerText||'')&&
    ![...document.querySelectorAll('input[type="password"],iframe')].some(e=>visible(e)&&(e.tagName==='INPUT'||/captcha|challenge/i.test(e.src)));
  if(u.origin!=='https://supplier.coupang.com'||u.username||u.password||!/^\/dashboard\/KR\/?$/.test(u.pathname)||!safePage())return {clicked:false};
  const find=label=>[...document.querySelectorAll('button')].filter(e=>visible(e)&&!e.disabled&&e.getAttribute('aria-disabled')!=='true'&&(e.innerText||'').trim()===label);
  const english=find('English'),korean='\ud55c\uad6d\uc5b4';
  if(english.length!==1)return {clicked:false};
  if(!find(korean).length)english[0].click();
  for(let i=0;i<10;i++){
    if(!safePage())return {clicked:false};
    const options=find(korean);
    if(options.length===1){options[0].click();return {clicked:true};}
    if(options.length>1)break;
    await new Promise(resolve=>setTimeout(resolve,100));
  }
  return {clicked:false};
}

// Serialized into the exact optional reminder page. Do not change passwords or
// follow arbitrary links, and do not dismiss mandatory verification screens.
export function postponeSupplierPasswordReminder() {
  const u=new URL(location.href);
  const visible=e=>e && e.getClientRects().length && getComputedStyle(e).visibility!=='hidden' && getComputedStyle(e).display!=='none';
  const text=(document.body?.innerText||'').replace(/\s+/g,' '),compact=text.replace(/[\s\u200b-\u200d\ufeff]/g,'');
  if(u.origin!=='https://supplier.coupang.com'||u.username||u.password||u.pathname!=='/password-expiring'||
      !compact.includes('90일간격으로비밀번호를변경하실것을권장합니다')||
      [...document.querySelectorAll('input[type="password"]')].some(visible)||
      /접근이 제한|접근이 차단|Access Denied|접속이 차단|자동.?입력.?방지|로봇이 아닙|보안.?문자|인증번호.{0,20}(입력|전송)|본인.?인증|Verify you are human/i.test(text)||
      [...document.querySelectorAll('iframe')].some(e=>visible(e)&&/captcha|challenge/i.test(e.src)))return {clicked:false,reason:'reminder_not_verified'};
  const buttons=[...document.querySelectorAll('button')].filter(e=>visible(e)&&(e.innerText||'').trim()==='나중에 변경하기');
  if(buttons.length!==1||buttons[0].disabled||buttons[0].getAttribute?.('aria-disabled')==='true')return {clicked:false,reason:'reminder_button_unconfirmed'};
  buttons[0].click();return {clicked:true,reason:'password_reminder_postponed'};
}

export async function submitSupplierLogin(username,password) {
  const u=new URL(location.href);
  if(u.protocol!=='https:' || u.hostname!=='xauth.coupang.com' || u.port || !u.pathname.startsWith('/auth/realms/seller/')) return {submitted:false};
  const visible=e=>e && e.getClientRects().length && getComputedStyle(e).visibility!=='hidden' && getComputedStyle(e).display!=='none';
  const text=(document.body?.innerText||'').replace(/\s+/g,' ');
  if(/접근이 제한|접근이 차단|Access Denied|자동.?입력.?방지|로봇이 아닙|보안.?문자|인증번호.{0,20}(입력|전송)|본인.?인증|Verify you are human/i.test(text) || [...document.querySelectorAll('iframe')].some(e=>visible(e)&&/captcha|challenge/i.test(e.src))) return {submitted:false};
  const pw=[...document.querySelectorAll('input[type="password"]')].find(visible);
  const form=pw?.form; if(!form) return {submitted:false};
  const action=new URL(form.action||location.href);
  if(action.origin!==u.origin || !action.pathname.startsWith('/auth/realms/seller/')) return {submitted:false};
  if((u.searchParams.get('client_id')||action.searchParams.get('client_id'))!=='supplier-hub') return {submitted:false};
  const accounts=[...form.querySelectorAll('input')].filter(e=>visible(e)&&e!==pw&&/username|email|login/i.test([e.name,e.id,e.autocomplete].join(' ')));
  const buttons=[...form.querySelectorAll('button,input[type="submit"]')].filter(e=>visible(e)&&!e.disabled&&e.type==='submit'&&/^(로그인|sign\s?in|log\s?in)$/i.test((e.innerText||e.value||'').trim()));
  if(accounts.length!==1 || buttons.length!==1 || !username || !password) return {submitted:false};
  const account=accounts[0],button=buttons[0];
  const setter=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;
  for(const [element,value] of [[account,username],[pw,password]]) {
    setter.call(element,value); element.dispatchEvent(new Event('input',{bubbles:true})); element.dispatchEvent(new Event('change',{bubbles:true}));
  }
  // Allow framework input handlers and autofill to settle before trusting the DOM.
  await new Promise(resolve=>setTimeout(resolve,100));
  const accountMatched=account.value===username;
  const valuesMatched=accountMatched&&pw.value===password;
  username='';password='';
  if(!valuesMatched) return {submitted:false,reason:'login_input_changed',accountMatched,submitObserved:false};
  const currentAction=new URL(form.action||location.href);
  if(currentAction.origin!==action.origin||!currentAction.pathname.startsWith('/auth/realms/seller/')||(u.searchParams.get('client_id')||currentAction.searchParams.get('client_id'))!=='supplier-hub')return {submitted:false,reason:'login_form_invalid',accountMatched,submitObserved:false};
  // Observed official handlers use exactly one blank as the empty-input error.
  // A stale empty marker can survive synthetic events. Mirror only that rule,
  // after value equality, and preserve every other browser/custom constraint.
  for(const element of [account,pw]) {
    if(element.value.trim()&&element.validity?.customError&&element.validationMessage===' ')element.setCustomValidity('');
  }
  if(account.form!==form||pw.form!==form||button.form!==form||!visible(account)||!visible(pw)||!visible(button)||button.disabled||!form.checkValidity()) return {submitted:false,reason:'login_form_invalid',accountMatched,submitObserved:false};
  let submitObserved=false;
  const observe=()=>{submitObserved=true;};
  form.addEventListener('submit',observe,true);
  try {
    // Use the validated native form submission; a button click alone is not evidence.
    HTMLFormElement.prototype.requestSubmit.call(form,button);
  } finally {form.removeEventListener('submit',observe,true);}
  return {submitted:submitObserved,reason:submitObserved?'login_submit_dispatched':'login_submit_not_observed',accountMatched,submitObserved};
}
