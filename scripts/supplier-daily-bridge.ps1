param([string]$RequestBase64,[string]$RepoPath=(Split-Path $PSScriptRoot -Parent))
$ErrorActionPreference='Stop'
. (Join-Path $PSScriptRoot 'supplier-daily.ps1')
. (Join-Path $PSScriptRoot 'supplier-batch-retry.ps1')
. (Join-Path $PSScriptRoot 'supplier-auth-diagnostic.ps1')
$root=Join-Path ([Environment]::GetFolderPath('UserProfile')) 'Downloads'
$folder=Join-Path $root 'MarketPulse'
$zone=[TimeZoneInfo]::FindSystemTimeZoneById('Korea Standard Time')
$now=[TimeZoneInfo]::ConvertTime([DateTimeOffset]::UtcNow,$zone);$day=$now.Date;$date=$day.ToString('yyyy-MM-dd')
$queuePath=Join-Path $RepoPath 'reports\supplier-daily-queue.json'
function Start-PendingSupplierPublication($Queue) {
  if ($Queue -and $Queue.PSObject.Properties['nextAttemptAt'] -and $Queue.nextAttemptAt -and $now -lt [DateTimeOffset]::Parse($Queue.nextAttemptAt)) { return }
  # A validated current-day queue is ready immediately; 08:31 is backup only.
  if ($Queue -and $Queue.day -eq $date -and $Queue.status -ne 'published' -and [int]$Queue.attempts -lt 4) {
    $task=Get-ScheduledTask -TaskName 'Market Pulse Supplier Metrics' -ErrorAction SilentlyContinue
    if ($task -and $task.State -ne 'Running') { Start-ScheduledTask -InputObject $task }
  }
}
try {
  $request=[Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($RequestBase64)) | ConvertFrom-Json
  $result=@{ok=$false;reason='invalid_operation'}
  if ($request.operation -ceq 'daily_status' -and $request.supplierClosureProof -eq $true) {
    if($request.handoff -or $request.publicationProofOnly -or $request.PSObject.Properties['authDiagnostic']){throw 'Mixed closure proof request'}
    . (Join-Path $PSScriptRoot 'supplier-owned-closure-proof.ps1')
    $proof=Get-SupplierOwnedClosureProof $RepoPath $request $date $now
    if($proof){$proof|ConvertTo-Json -Compress}else{@{ok=$false;reason='closure_proof_unavailable'}|ConvertTo-Json -Compress}
    return
  }
  if ($request.operation -eq 'daily_status' -and $request.publicationProofOnly -eq $true) {
    if($request.handoff -or $request.PSObject.Properties['authDiagnostic']){throw 'Mixed proof request'}
    Get-SupplierPublicationProof $RepoPath $date $now | ConvertTo-Json -Compress
    return
  }
  if ($request.operation -eq 'daily_status' -and $request.PSObject.Properties['authDiagnostic']) {
    $saved=Save-SupplierAuthDiagnostic $RepoPath $request $now
    $result=if($saved){@{ok=$true;status='auth_diagnostic_saved'}}else{@{ok=$false;reason='auth_diagnostic_rejected'}}
    $result | ConvertTo-Json -Compress
    return
  }
  if ($request.operation -eq 'daily_status' -and $request.handoff) {
    $browser=[string]$request.browser
    $action=[string]$request.handoff
    if($browser -cnotin @('chrome','edge') -or $action -cnotin @('claim','reserve','release','unclicked','blocked','inspect','restored','batch_retry') -or $request.day -cne $date){throw 'Invalid handoff request'}
    $lock=Enter-MarketPulseRepositoryLock $RepoPath 3
    try {
      if($action -ceq 'batch_retry'){
        Grant-SupplierBatchRetry $RepoPath $request $now | ConvertTo-Json -Compress
        return
      }
      $file=Join-Path $RepoPath 'reports\supplier-browser-owner.json'
      $owner=Read-SupplierLocalState $file
      $queue=Read-SupplierLocalState $queuePath
      if(!$owner -or $owner.day -cne $date){
        $owner=[pscustomobject]@{day=$date;browser='chrome';claimed=$false;reserved=$false;blocked=$false;seenAt=$null}
      }
      $ready=$now.Hour -ge 8 -and !($queue -and $queue.day -ceq $date)
      # A fresh successful check by the previously blocked browser clears the hold.
      if($action -ceq 'restored'){
        $restored=$ready -and !$owner.deadlineAssigned -and $browser -ceq 'chrome' -and $owner.browser -ceq 'edge' -and $owner.blocked -and !$owner.reserved
        if($restored){$owner.blocked=$false;Save-SupplierLocalState $file $owner}
        @{ok=$true;ready=$restored;day=$date}|ConvertTo-Json -Compress
        return
      }
      $checkOnly=$false
      if($ready -and $action -ceq 'claim' -and $browser -ceq 'edge' -and $owner.browser -ceq 'chrome' -and ($owner.blocked -or $owner.reserved) -and $owner.seenAt -and ($now-[DateTimeOffset]::Parse($owner.seenAt)).TotalMinutes -ge 5){$owner.browser='edge';$owner.claimed=$false;if($owner.reserved){$owner|Add-Member -Force NoteProperty watchOnly $true}}
      if($ready -and $action -ceq 'claim' -and $browser -ceq 'edge' -and !$owner.blocked -and (!$owner.claimed -or (!$owner.seenAt -or ($now-[DateTimeOffset]::Parse($owner.seenAt)).TotalMinutes -ge 5)) -and !$owner.reserved -and $now.TimeOfDay -ge [timespan]'08:05:00'){$owner.browser='edge'}
      $allowed=$ready -and $owner.browser -ceq $browser
      if($allowed){
        if($action -ceq 'claim'){$owner.claimed=$true;$owner.seenAt=$now.ToString('o')}
        if($action -ceq 'blocked'){$owner.blocked=$true;$owner.browser='edge'}
        if($action -ceq 'inspect'){$owner.browser='edge';$owner.reserved=$true}
        $checkOnly=$browser -ceq 'edge' -and $action -ceq 'claim' -and (($owner.blocked -and !$owner.deadlineAssigned) -or ($owner.reserved -and $owner.watchOnly))
        if($action -ceq 'inspect'){$owner|Add-Member -Force NoteProperty watchOnly $true}
        if($action -ceq 'unclicked'){$owner.reserved=$false}
        if($action -ceq 'reserve'){$allowed=!$owner.reserved;$owner.reserved=$true}
        if($action -ceq 'release' -and $browser -ceq 'chrome' -and !$owner.blocked -and !$owner.reserved){$owner.browser='edge';$owner.claimed=$false}
        Save-SupplierLocalState $file $owner
      }
      $result=@{ok=$true;ready=$allowed;day=$date;status=if($checkOnly){'inspect_only'}else{'normal'}}
    } finally {$lock.ReleaseMutex();$lock.Dispose()}
  } elseif ($request.operation -eq 'morning_status') {
    $signal=Get-SupplierInventorySignal $now
    # Preserve the trusted Edge acknowledgement when available, without making
    # inventory depend on a price run or a pending/failed recovery receipt.
    if ($signal.ready) {
      $priceSignal=Get-SupplierMorningSignal -Folder $folder -Day $day -Now $now -RepoPath $RepoPath
      if ($priceSignal) { $signal=$priceSignal }
    }
    Save-SupplierLocalState (Join-Path $RepoPath 'reports\supplier-inventory-signal.json') $signal
    $result=$signal
  } elseif ($request.operation -eq 'csv_complete') {
    if ([string]$request.day -cne $date) { $result=@{ok=$false;reason='csv_day_mismatch'} }
    else {
      $check=Test-SupplierDailyCsv -Path ([string]$request.filename) -DownloadRoot $root -Day $day -RequestedAt ([DateTimeOffset]::Parse([string]$request.requestedAt))
      $result=$check
      if ($request.batchEvidenceOnly -eq $true -and !$check.batchLag) {
        $result=@{ok=$false;reason='csv_not_confirmed_batch_lag'}
      } elseif ($check.ok -or $check.batchLag) {
        try { $lock=Enter-MarketPulseRepositoryLock $RepoPath 3 }
        catch { @{ok=$false;reason='csv_queue_busy'} | ConvertTo-Json -Compress;return }
        try {
          $queue=Read-SupplierLocalState $queuePath
          if($check.batchLag){
            if(Save-SupplierBatchLagEvidence $RepoPath $request $check $now){$result.status='batch_lag'}
          } elseif($check.ok) {
            # A lost success response may be replayed for precisely the same
            # already queued CSV. No new queue is created without a valid grant.
            $sameQueue=$queue -and $queue.day -ceq $date -and $queue.filename -ceq [string]$request.filename -and [DateTimeOffset]$queue.requestedAt -eq [DateTimeOffset]$request.requestedAt
            if($request.batchRetrySlot -and !$sameQueue -and !(Test-SupplierBatchRetryReceipt $RepoPath $request $now)){
              $result=@{ok=$false;reason='csv_batch_retry_unverified'}
            }else{
              if (-not $queue -or $queue.day -ne $date) {
                $queue=[pscustomobject]@{day=$date;filename=[string]$request.filename;requestedAt=[string]$request.requestedAt;status='queued';attempts=0;reason='csv_validated';checkedAt=$now.ToString('o')}
                Save-SupplierLocalState $queuePath $queue
              }
              Complete-SupplierBatchRetry $RepoPath $request $now
            }
          }
        } finally { $lock.ReleaseMutex();$lock.Dispose() }
        if($result.ok){Start-PendingSupplierPublication $queue}
      }
    }
  } elseif ($request.operation -eq 'daily_status') {
    $queue=Read-SupplierLocalState $queuePath
    Start-PendingSupplierPublication $queue
    $result=if ($queue -and $queue.day -eq $date) { @{ok=$true;day=$queue.day;status=$queue.status;attempts=$queue.attempts;reason=$queue.reason;checkedAt=$queue.checkedAt} } else { @{ok=$true;day=$date;status='not_queued'} }
  }
  $result | ConvertTo-Json -Depth 5 -Compress
} catch { @{ok=$false;reason='daily_local_connection_error'} | ConvertTo-Json -Compress }
