import {safeDiagnostic} from './auth-core.mjs';
import {premiumReport} from './premium-core.mjs';
document.querySelector('#version').textContent='v'+chrome.runtime.getManifest().version;
let diagnosticReport={};
let premiumDiagnostic=null;
const labels={not_checked:'아직 확인 전',checking:'연결 확인 중',connected:'로그인 연결 정상',verification_required:'사용자 인증 필요',access_blocked:'접근 제한 표시',unverified:'화면 확인 필요',credentials_required:'계정 등록 필요',login_required:'로그인 필요',logging_in:'재로그인 중',login_failed:'재로그인 확인 실패',connection_error:'Supplier 연결 처리 오류'};
const reasons={daily_retry_attempt_started:'전날 일반 로그인 미확인 후 오전 정규 회차에서 1회 다시 연결하는 중이야.',manual_attempt_started:'사용자 요청으로 저장된 계정의 로그인을 1회 재시도하고 있어.',login_input_changed:'입력 후 계정 또는 비밀번호 값이 바뀌어 제출하지 않았어. 자동완성 영향을 확인해줘.',login_form_invalid:'입력 화면의 유효성 검사를 통과하지 못해 제출하지 않았어.',login_submit_not_observed:'로그인 제출 이벤트가 확인되지 않았어. 화면을 확인해줘.',opening_supplier:'Supplier Hub 화면을 여는 중이야.',supplier_session_confirmed:'로그인된 Supplier Hub 화면을 확인했어.',relogin_confirmed:'재로그인 후 Supplier Hub 화면을 확인했어.',additional_verification:'Supplier Hub를 열어 추가 인증을 완료해줘.',access_message:'접근 제한 문구가 보여. 실제 원인은 별도 확인이 필요해.',credential_error:'아이디·비밀번호 오류 문구가 보여. 저장 계정을 확인해줘.',page_not_confirmed:'로그인 여부를 확정할 화면 근거가 없어. Supplier Hub를 열어 확인해줘.',interrupted_attempt_requires_review:'이전 로그인 시도가 중단됐어. 화면을 확인하고 필요한 경우 저장 계정을 갱신해줘.',local_credentials_missing:'계정 등록 버튼으로 PC 설정 창에서 입력해줘.',automatic_login_disabled:'직접 로그인하거나 자동 연결을 켜줘.',retry_blocked_until_credentials_updated:'로그인‘로그인 1회 재시도’를 누르거나 직접 로그인해서 확인해줘.',retry_cooldown:'최근 로그인 시도가 있어 잠시 기다려.',attempt_started:'공식 로그인 화면에 저장 계정으로 접속하는 중이야.',credentials_changed_during_attempt:'계정 정보가 바뀌었어. 다시 연결을 확인해줘.',login_form_changed:'로그인 화면 구조가 달라 입력하지 않았어.',login_not_confirmed:'로그인 후 연결이 확인되지 않았어. 화면을 직접 확인해줘.',local_host_or_browser_error:'PC 연결 프로그램 설치와 Chrome 탭 상태를 확인해줘.',credentials_removed:'저장된 계정을 삭제했어.'};
Object.assign(reasons,{supplier_dashboard_confirmed:'Supplier Hub 대시보드의 필수진행사항·납품률·입고기준 미준수·마이샵을 함께 확인했어.',relogin_dashboard_confirmed:'재로그인 후 Supplier Hub 대시보드의 필수진행사항·납품률·입고기준 미준수·마이샵을 함께 확인했어.'});
Object.assign(reasons,{password_reminder_postponed:'비밀번호 변경 권고에서 나중에 변경하기를 누른 뒤 정상 연결을 확인하고 있어.',password_reminder_not_confirmed:'비밀번호 변경 권고를 처리하지 못했어. 화면을 직접 확인해줘.'});
Object.assign(reasons,{page_still_loading:'Supplier Hub로 이동하거나 화면을 불러오는 중이야. 잠시 뒤 연결 확인을 눌러줘.',unsupported_target_page:'확인이 허용된 Supplier Hub 주소에 도착하지 않았어. 판독 진단을 확인해줘.',page_probe_error:'Supplier Hub 화면을 읽지 못했어. 탭을 열고 판독 진단을 확인해줘.',target_tab_closed:'확인 대상 탭이 닫혔어. Supplier Hub 열기를 눌러줘.'});
Object.assign(reasons,{recovering_supplier_tab:'기존 탭 오류로 Supplier 탭을 한 번 새로 열고 있어.',supplier_recovery_tab_opened:'새 Supplier 탭에서 연결을 확인하고 있어.',supplier_tab_error:'Supplier 탭을 열거나 새로고침하지 못했어.',native_status_error:'PC 연결 프로그램의 상태 확인에 실패했어.',native_read_error:'PC의 저장 계정 읽기에 실패했어.',login_submit_error:'로그인 제출 중 오류가 발생했어. 중복 제출을 막고 화면 확인을 기다리고 있어.',supplier_probe_error:'Supplier 화면 판독 중 오류가 발생했어.',supplier_reminder_error:'비밀번호 변경 권고 화면 처리에 실패했어.',supplier_state_error:'연결 상태 기록 처리에 실패했어.'});
const send=message=>chrome.runtime.sendMessage(message);
function render(s,vault) {
  document.querySelector('#status').textContent=labels[s.status]||'화면 확인 필요';
  document.querySelector('#reason').textContent=reasons[s.reason]||'';
  document.querySelector('#checked').textContent=s.checkedAt?'확인 시각: '+new Date(s.checkedAt).toLocaleString('ko-KR'):'';
  document.querySelector('#enabled').checked=s.enabled;
  diagnosticReport={failure:s.failure||null,tabRecoveryUsed:s.tabRecoveryUsed===true,submission:s.submission?{accountMatched:s.submission.accountMatched===true,submitObserved:s.submission.submitObserved===true}:null,extensionVersion:chrome.runtime.getManifest().version,checkedAt:s.checkedAt,status:s.status,reason:s.reason,observation:safeDiagnostic(s.diagnostic||{})};
  document.querySelector('#diagnostic').textContent=JSON.stringify(diagnosticReport,null,2);
  document.querySelector('#diagnostic-panel').open=s.status==='unverified'||s.status==='connection_error';
  if(vault) document.querySelector('#vault').textContent=vault.ok===false?({supplier_native_start:'PC 연결 프로그램 실행 실패. 브라우저 실행 환경을 확인해줘.',supplier_native_missing:'PC 연결 프로그램 등록을 확인해줘.',supplier_native_forbidden:'PC 연결 프로그램 접근 권한을 확인해줘.',supplier_native_exit:'PC 연결 프로그램이 응답 전에 종료됐어.',supplier_native_protocol:'PC 연결 프로그램 통신 규격 오류야.',supplier_native_timeout:'PC 연결 프로그램 응답 시간이 초과됐어.'}[vault.reason]||'PC 연결 프로그램과 통신하지 못했어. 설치 여부와 별도로 진단이 필요해.'):vault.configured?'PC에 계정이 저장돼 있어.':'PC에 저장된 계정이 없어.';
  const list=document.querySelector('#events');list.replaceChildren();
  for(const e of [...(s.events||[])].reverse()){const li=document.createElement('li');li.textContent=new Date(e.at).toLocaleString('ko-KR')+' · '+(labels[e.status]||e.status)+' · '+(reasons[e.reason]||e.reason);list.append(li);}
}
function renderPremium(report) {
  if(!report)return;
  premiumDiagnostic=premiumReport({state:report.status,diagnostic:report.observation},report.extensionVersion,report.checkedAt);
  const messages={premium_route_opened:premiumDiagnostic.observation.downloadReady?'지정한 주소와 전체 데이터 다운로드 버튼을 확인했어. 실제 파일 수집은 별도 단계야.':'지정한 주소와 화면을 확인했어. 다운로드 버튼은 아직 확인되지 않았어.',premium_login_required:'로그인이 필요해. 기존 연결 확인으로 로그인 상태를 복구한 뒤 다시 열어줘.',premium_verification_required:'추가 인증이 보여. 공식 화면에서 인증을 완료해줘.',premium_access_message:'접근 제한 문구가 보여. 실제 원인은 별도 확인이 필요해.',premium_page_not_confirmed:'지정한 주소의 로딩과 화면 읽기를 확인하지 못했어. 열린 페이지와 진단을 확인해줘.'};
  document.querySelector('#premium-status').textContent=messages[premiumDiagnostic.reason]||reasons[premiumDiagnostic.reason]||'화면 확인 필요';
  document.querySelector('#premium-diagnostic').textContent=JSON.stringify(premiumDiagnostic,null,2);
}
async function refresh(){const r=await send({type:'STATUS'});render(r.state,r.vault);renderPremium(r.premium);
  const job=r.daily||{},report={extensionVersion:chrome.runtime.getManifest().version,day:job.day||'',stage:job.stage||'waiting',reason:job.reason||'morning_scan_pending',checkedAt:job.checkedAt||'',asOfDate:job.asOfDate||'',publication:r.publication||{}};
  const stages={waiting:'08시 가격 수집 완료 대기',authentication:'인증 확인 중',page:'CSV 화면 준비 중',download:'다운로드 완료 대기',validating:'파일 기준일 검증 중',complete:'CSV 검증 완료',stopped:'CSV 작업 확인 필요',uncertain:'다운로드 요청 확인 필요'};
  document.querySelector('#daily-status').textContent=(stages[report.stage]||report.stage)+' · '+report.reason;
  document.querySelector('#daily-diagnostic').textContent=JSON.stringify(report,null,2);
}
for(const [id,type] of [['open-premium','OPEN_PREMIUM'],['check-premium','CHECK_PREMIUM']]) document.querySelector('#'+id).addEventListener('click',async event=>{
  const button=event.currentTarget;button.disabled=true;document.querySelector('#premium-status').textContent='화면을 확인하는 중이야.';
  try{renderPremium(await send({type}));}catch{document.querySelector('#premium-status').textContent='연결 관리 화면을 다시 열어줘.';}finally{button.disabled=false;}
});
document.querySelector('#copy-premium').addEventListener('click',async()=>{if(!premiumDiagnostic){document.querySelector('#notice').textContent='먼저 프리미엄 데이터 2.0 화면을 확인해줘.';return;}try{await navigator.clipboard.writeText(JSON.stringify(premiumDiagnostic,null,2));document.querySelector('#notice').textContent='화면 진단을 복사했어. 업무 데이터·계정·인증 URL은 포함하지 않아.';}catch{document.querySelector('#notice').textContent='화면 진단을 캡처해줘.';}});
for(const [id,type] of [['open','OPEN'],['check','CHECK'],['retry-login','RETRY_LOGIN'],['configure','CONFIGURE'],['forget','FORGET']]) document.querySelector('#'+id).addEventListener('click',async event=>{
  if(type==='FORGET'&&!confirm('PC에 저장된 Supplier Hub 계정을 삭제하고 자동 연결을 끌까?'))return;
  const button=event.currentTarget;button.disabled=true;
  try{const r=await send({type});document.querySelector('#notice').textContent=r?.ok===false?'PC 연결 프로그램과 설치 상태를 확인해줘.':type==='CONFIGURE'?'PC 계정 설정 창을 열었어. 저장한 뒤 연결 확인을 눌러줘.':'';await refresh();}catch{document.querySelector('#notice').textContent='연결 관리 화면을 다시 열어줘.';}finally{button.disabled=false;}
});
document.querySelector('#copy-diagnostic').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(JSON.stringify(diagnosticReport,null,2));document.querySelector('#notice').textContent='진단 정보를 복사했어. 계정·비밀번호·페이지 본문·인증 URL은 포함하지 않아.';}catch{document.querySelector('#notice').textContent='복사하지 못했어. 판독 진단 화면을 캡처해줘.';}});
document.querySelector('#enabled').addEventListener('change',async event=>{await send({type:'ENABLE',enabled:event.target.checked});await refresh();});
refresh();
chrome.storage.onChanged.addListener((changes,area)=>{if(area==='local'&&(changes.dailyCsv||changes.connection))refresh().catch(()=>{});});
