# Strict allowlist and independent files; no queue, owner, task or auth mutations.
function Save-SupplierAuthDiagnostic {
  param([string]$RepoPath,$Request,[DateTimeOffset]$Now)
  if($Request.browser -cnotin @('chrome','edge') -or $Request.handoff -or $null -eq $Request.authDiagnostic){return $false}
  $a=$Request.authDiagnostic
  $labels=@{
    status=@('unknown','not_checked','checking','logging_in','connected','verification_required','access_blocked','login_failed','unverified','connection_error','credentials_required','login_required')
    reason=@('unknown','existing_supplier_tab_found','opening_supplier','recovering_supplier_tab','supplier_recovery_tab_opened','supplier_language_switching','password_reminder_postponed','supplier_korean_language_not_restored','password_reminder_not_confirmed','supplier_dashboard_confirmed','supplier_session_confirmed','additional_verification','access_message','credential_error','page_still_loading','unsupported_target_page','page_probe_error','target_tab_closed','page_not_confirmed','interrupted_attempt_requires_review','native_status_error','local_credentials_missing','automatic_login_disabled','retry_blocked_until_credentials_updated','retry_cooldown','manual_attempt_started','daily_retry_attempt_started','attempt_started','credentials_changed_during_attempt','login_input_changed','login_form_invalid','login_submit_not_observed','login_form_changed','relogin_dashboard_confirmed','relogin_confirmed','login_not_confirmed','supplier_tab_error','native_read_error','login_submit_error','supplier_probe_error','supplier_reminder_error','supplier_state_error','credentials_removed')
    startStatus=@('unknown','not_checked','checking','logging_in','connected','verification_required','access_blocked','login_failed','unverified','connection_error','credentials_required','login_required')
    startReason=@('unknown','existing_supplier_tab_found','opening_supplier','recovering_supplier_tab','supplier_recovery_tab_opened','supplier_language_switching','password_reminder_postponed','supplier_korean_language_not_restored','password_reminder_not_confirmed','supplier_dashboard_confirmed','supplier_session_confirmed','additional_verification','access_message','credential_error','page_still_loading','unsupported_target_page','page_probe_error','target_tab_closed','page_not_confirmed','interrupted_attempt_requires_review','native_status_error','local_credentials_missing','automatic_login_disabled','retry_blocked_until_credentials_updated','retry_cooldown','manual_attempt_started','daily_retry_attempt_started','attempt_started','credentials_changed_during_attempt','login_input_changed','login_form_invalid','login_submit_not_observed','login_form_changed','relogin_dashboard_confirmed','relogin_confirmed','login_not_confirmed','supplier_tab_error','native_read_error','login_submit_error','supplier_probe_error','supplier_reminder_error','supplier_state_error','credentials_removed')
    phase=@('unknown','state_load','state_save','tab_lookup','tab_open','tab_refresh','tab_recovery','page_probe','password_reminder','native_status','credential_read','login_submit','post_login_probe')
    failureStage=@('unknown','state_load','state_save','tab_lookup','tab_open','tab_refresh','tab_recovery','page_probe','password_reminder','native_status','credential_read','login_submit','post_login_probe')
    failureKind=@('unknown','native_rejected','reload_failed','script_error','tab_missing','login_form_persisted','navigation_pending','authentication_unverified','native_timeout','native_start_failed','native_host_missing','native_host_forbidden','native_host_exited','native_protocol_error','native_transport_error','operation_failed')
    probe=@('unknown','inspected','loading','tab_missing','unsupported_page','script_error','unavailable')
    host=@('unknown','supplier','seller_auth','other')
    view=@('unknown','dashboard','login','password-reminder','other')
  }
  $bools=@('visiblePassword','initialPending','initialBlocked','sameVersion','nativeConfigured','enabled','manualRetry','loginFormSeen','submitInvoked','submitObserved','submitted')
  $safe=[ordered]@{schema=1;browser=[string]$Request.browser;receivedAt=$Now.ToString('o')}
  if($a.at -isnot [string] -or $a.at -cnotmatch '^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$' -or $a.extensionVersion -isnot [string] -or $a.extensionVersion -cnotmatch '^\d{1,3}\.\d{1,3}\.\d{1,3}$'){return $false}
  try {$observed=[DateTimeOffset]::ParseExact($a.at,"yyyy-MM-ddTHH:mm:ss.fff'Z'",[Globalization.CultureInfo]::InvariantCulture,[Globalization.DateTimeStyles]::AssumeUniversal)}catch{return $false}
  if([Math]::Abs(($Now-$observed).TotalMinutes) -gt 10){return $false}
  $safe.observedAt=$observed.ToString('o');$safe.extensionVersion=$a.extensionVersion
  foreach($key in $labels.Keys){$value=$a.$key;if($value -isnot [string] -or $value -cnotin $labels[$key]){return $false};$safe[$key]=$value}
  foreach($key in $bools){if(!$a.PSObject.Properties[$key]){return $false};$value=$a.$key;if($null -ne $value -and $value -isnot [bool]){return $false};$safe[$key]=$value}
  $allowed=@('at','extensionVersion')+@($labels.Keys)+$bools
  if(@($a.PSObject.Properties.Name|Where-Object {$_ -cnotin $allowed}).Count){return $false}
  $folder=Join-Path $RepoPath ('reports\supplier-auth-diagnostics\'+$Now.ToString('yyyyMMdd'))
  New-Item -ItemType Directory -Path $folder -Force | Out-Null
  if(@(Get-ChildItem -LiteralPath $folder -File -Filter '*.json').Count -ge 512){return $false}
  $name=$Now.ToString('HHmmssfff')+'-'+$Request.browser+'-'+[guid]::NewGuid().ToString('N')+'.json'
  Save-SupplierLocalState (Join-Path $folder $name) ([pscustomobject]$safe)
  return $true
}
