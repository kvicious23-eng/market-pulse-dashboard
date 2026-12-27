# Conditional same-day recovery. Only a completed, structurally valid D-2 CSV
# can arm a new request. Caller holds the existing repository mutex when writing.
function Get-SupplierBatchRetrySlot([DateTimeOffset]$Now) {
  $local=$Now.ToOffset([TimeSpan]::FromHours(9))
  foreach($time in @('09:00','09:30','11:00','14:00','18:00')){
    $at=[DateTimeOffset]::Parse($local.ToString('yyyy-MM-dd')+'T'+$time+':00+09:00')
    if($local -ge $at -and $local -lt $at.AddMinutes(10)){return $at.ToString('yyyy-MM-ddTHH:mmzzz')}
  }
  return ''
}
function Get-SupplierBatchRetryPlan([string]$RepoPath,[DateTimeOffset]$Now) {
  $day=$Now.ToOffset([TimeSpan]::FromHours(9)).ToString('yyyy-MM-dd')
  $slot=Get-SupplierBatchRetrySlot $Now
  if(!$slot){return @{ok=$true;ready=$false;reason='outside_batch_retry_window';day=$day}}
  $queue=Read-SupplierLocalState (Join-Path $RepoPath 'reports\supplier-daily-queue.json')
  if($queue -and $queue.day -ceq $day){return @{ok=$true;ready=$false;day=$day;scanSlot=$slot;reason='current_day_csv_already_queued'}}
  $state=Read-SupplierLocalState (Join-Path $RepoPath 'reports\supplier-batch-retry.json')
  if(!$state -or $state.version -ne 1 -or $state.day -cne $day -or $state.browser -cnotin @('chrome','edge') -or
    !$state.lastEvidence -or $state.lastEvidence.actualThrough -cne ([datetime]$day).AddDays(-2).ToString('yyyy-MM-dd')){
    return @{ok=$true;ready=$false;day=$day;scanSlot=$slot;reason='no_confirmed_batch_lag'}
  }
  if($state.activeSlot -and $state.activeSlot -cne $slot){
    return @{ok=$true;ready=$false;day=$day;scanSlot=$slot;reason='previous_attempt_unresolved'}
  }
  if(!$state.activeSlot -and $slot -cin @($state.attempts|ForEach-Object {$_.slot})){
    return @{ok=$true;ready=$false;day=$day;scanSlot=$slot;reason='slot_already_attempted'}
  }
  $owner=Read-SupplierLocalState (Join-Path $RepoPath 'reports\supplier-browser-owner.json')
  # The original reservation is released only after the confirmed terminal
  # download has transitioned to inspection-only. Never clear a live reservation.
  if(!$owner -or $owner.day -cne $day -or (!$state.activeSlot -and (!$owner.reserved -or !$owner.watchOnly)) -or
    ($state.activeSlot -and $owner.reserved -and (!$owner.watchOnly -or $owner.batchRetrySlot -ceq $state.activeSlot))){
    return @{ok=$true;ready=$false;day=$day;scanSlot=$slot;reason='reservation_not_safe'}
  }
  return @{ok=$true;ready=$true;day=$day;scanSlot=$slot;source=$state.browser;status='batch_retry_ready'}
}
function Test-SupplierBatchDownloadIdentity($Request,[DateTimeOffset]$Now) {
  try{
    if([string]$Request.browser -cnotin @('chrome','edge') -or [string]$Request.downloadId -notmatch '^[1-9]\d{0,9}$'){return $false}
    $at=[DateTimeOffset]::Parse([string]$Request.requestedAt).ToOffset([TimeSpan]::FromHours(9))
    $local=$Now.ToOffset([TimeSpan]::FromHours(9))
    if($at.Date -ne $local.Date -or $at -gt $local -or $at.TimeOfDay -lt [timespan]'08:00:00'){return $false}
    return $true
  }catch{return $false}
}
function Test-SupplierBatchRetryReceipt([string]$RepoPath,$Request,[DateTimeOffset]$Now) {
  if(!(Test-SupplierBatchDownloadIdentity $Request $Now)){return $false}
  $date=$Now.ToOffset([TimeSpan]::FromHours(9)).ToString('yyyy-MM-dd')
  $state=Read-SupplierLocalState (Join-Path $RepoPath 'reports\supplier-batch-retry.json')
  if(!$state -or $state.version -ne 1 -or $state.day -cne $date -or $state.browser -cne [string]$Request.browser -or
    !$state.activeSlot -or $state.activeSlot -cne [string]$Request.batchRetrySlot -or
    [string]$state.lastEvidence.downloadId -ceq [string]$Request.downloadId){return $false}
  $requestAt=[DateTimeOffset]::Parse([string]$Request.requestedAt)
  $file=Get-Item -LiteralPath ([string]$Request.filename) -ErrorAction Stop
  if($file.LastWriteTimeUtc -lt $requestAt.UtcDateTime){return $false}
  $slot=[DateTimeOffset]::Parse([string]$state.activeSlot)
  $attempt=@($state.attempts|Where-Object {$_.slot -ceq $state.activeSlot -and $_.status -ceq 'granted'})
  return ($attempt.Count -eq 1 -and $requestAt -ge $slot -and $requestAt -ge [DateTimeOffset]::Parse([string]$attempt[0].grantedAt))
}
function Save-SupplierBatchLagEvidence([string]$RepoPath,$Request,$Check,[DateTimeOffset]$Now) {
  if(!$Check.batchLag -or !(Test-SupplierBatchDownloadIdentity $Request $Now)){return $false}
  $local=$Now.ToOffset([TimeSpan]::FromHours(9));$day=$local.ToString('yyyy-MM-dd')
  $requestAt=[DateTimeOffset]::Parse([string]$Request.requestedAt)
  $file=Get-Item -LiteralPath ([string]$Request.filename) -ErrorAction Stop
  if($file.LastWriteTimeUtc -lt $requestAt.UtcDateTime -or $Check.actualThrough -cne $local.Date.AddDays(-2).ToString('yyyy-MM-dd')){return $false}
  $queue=Read-SupplierLocalState (Join-Path $RepoPath 'reports\supplier-daily-queue.json')
  if($queue -and $queue.day -ceq $day){return $false}
  $owner=Read-SupplierLocalState (Join-Path $RepoPath 'reports\supplier-browser-owner.json')
  if(!$owner -or $owner.day -cne $day -or !$owner.reserved -or ($owner.browser -cne [string]$Request.browser -and !($owner.watchOnly -and $owner.browser -ceq 'edge' -and $Request.browser -ceq 'chrome'))){return $false}
  $path=Join-Path $RepoPath 'reports\supplier-batch-retry.json'
  $state=Read-SupplierLocalState $path
  $evidence=[pscustomobject]@{downloadId=[string]$Request.downloadId;requestedAt=$requestAt.ToString('o');checkedAt=$local.ToString('o');actualThrough=$Check.actualThrough;filename=$file.Name;bytes=$file.Length;reason='csv_previous_day_missing'}
  if($Request.batchRetrySlot){
    if(!(Test-SupplierBatchRetryReceipt $RepoPath $Request $Now)){
      # A response lost after a prior successful write may replay the exact
      # completed receipt. Do not consume another slot or change its evidence.
      return [bool]($state -and $state.day -ceq $day -and $state.browser -ceq [string]$Request.browser -and
        [string]$state.lastEvidence.downloadId -ceq $evidence.downloadId -and [DateTimeOffset]$state.lastEvidence.requestedAt -eq $requestAt -and
        @($state.attempts|Where-Object {$_.slot -ceq $Request.batchRetrySlot -and $_.status -ceq 'stale'}).Count -eq 1)
    }
    $attempt=@($state.attempts|Where-Object {$_.slot -ceq $state.activeSlot})[0]
    $attempt.status='stale';$attempt|Add-Member -Force NoteProperty completedAt $local.ToString('o')
    $state.activeSlot='';$state.lastEvidence=$evidence
  }else{
    if($requestAt.ToOffset([TimeSpan]::FromHours(9)).TimeOfDay -ge [timespan]'11:00:00'){return $false}
    if($state -and $state.day -ceq $day){
      return [bool]($state.browser -ceq [string]$Request.browser -and [string]$state.lastEvidence.downloadId -ceq $evidence.downloadId -and [DateTimeOffset]$state.lastEvidence.requestedAt -eq $requestAt)
    }
    $state=[pscustomobject]@{version=1;day=$day;browser=[string]$Request.browser;lastEvidence=$evidence;attempts=@();activeSlot=''}
  }
  Save-SupplierLocalState $path $state
  return $true
}
function Grant-SupplierBatchRetry([string]$RepoPath,$Request,[DateTimeOffset]$Now) {
  $plan=Get-SupplierBatchRetryPlan $RepoPath $Now
  if(!$plan.ready){return $plan}
  $path=Join-Path $RepoPath 'reports\supplier-batch-retry.json';$state=Read-SupplierLocalState $path
  if(!(Test-SupplierBatchDownloadIdentity $Request $Now) -or $plan.source -cne [string]$Request.browser -or
    $plan.scanSlot -cne [string]$Request.scanSlot -or [string]$state.lastEvidence.downloadId -cne [string]$Request.downloadId -or
    [DateTimeOffset]$state.lastEvidence.requestedAt -ne [DateTimeOffset]$Request.requestedAt){return @{ok=$true;ready=$false;reason='batch_receipt_mismatch';day=$plan.day}}
  if(!$state.activeSlot){
    $state.activeSlot=$plan.scanSlot
    $state.attempts=@($state.attempts)+@([pscustomobject]@{slot=$plan.scanSlot;status='granted';grantedAt=$Now.ToString('o');fromDownloadId=$state.lastEvidence.downloadId})
    Save-SupplierLocalState $path $state
  }
  $ownerPath=Join-Path $RepoPath 'reports\supplier-browser-owner.json';$owner=Read-SupplierLocalState $ownerPath
  $owner.browser=$plan.source;$owner.claimed=$true;$owner.reserved=$false;$owner.seenAt=$Now.ToString('o')
  $owner|Add-Member -Force NoteProperty watchOnly $false
  $owner|Add-Member -Force NoteProperty batchRetrySlot $plan.scanSlot
  Save-SupplierLocalState $ownerPath $owner
  return @{ok=$true;ready=$true;day=$plan.day;scanSlot=$plan.scanSlot;status='batch_retry_granted'}
}
function Complete-SupplierBatchRetry([string]$RepoPath,$Request,[DateTimeOffset]$Now) {
  if(!$Request.batchRetrySlot -or !(Test-SupplierBatchRetryReceipt $RepoPath $Request $Now)){return}
  $path=Join-Path $RepoPath 'reports\supplier-batch-retry.json';$state=Read-SupplierLocalState $path
  $attempt=@($state.attempts|Where-Object {$_.slot -ceq $state.activeSlot})[0]
  $attempt.status='validated';$attempt|Add-Member -Force NoteProperty completedAt $Now.ToString('o')
  $state.activeSlot='';Save-SupplierLocalState $path $state
}
