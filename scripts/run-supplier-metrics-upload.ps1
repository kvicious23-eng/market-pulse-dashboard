param([string]$RepoPath='C:\MarketPulse')
$ErrorActionPreference='Stop'
. (Join-Path $PSScriptRoot 'supplier-daily.ps1')
$mutex=$null;$queue=$null;$phase='queue'
$queuePath=Join-Path $RepoPath 'reports\supplier-daily-queue.json'
$log=Join-Path $RepoPath 'reports\supplier-daily-upload.log'
try {
  $zone=[TimeZoneInfo]::FindSystemTimeZoneById('Korea Standard Time')
  $day=[TimeZoneInfo]::ConvertTime([DateTimeOffset]::UtcNow,$zone).Date
  $queue=Read-SupplierLocalState $queuePath
  if (-not $queue -or $queue.day -ne $day.ToString('yyyy-MM-dd') -or $queue.status -eq 'published') { exit 0 }
  $phase='lock'
  $mutex=Enter-MarketPulseRepositoryLock $RepoPath
  $phase='publication'
  $queue=Read-SupplierLocalState $queuePath
  if (-not $queue -or $queue.day -ne $day.ToString('yyyy-MM-dd') -or $queue.status -eq 'published') { exit 0 }
  if ([int]$queue.attempts -ge 4) { throw 'publication_retry_limit' }
  $queue.attempts=[int]$queue.attempts+1;$queue.status='publishing';$queue.reason='publication_started';$queue.checkedAt=[DateTimeOffset]::UtcNow.ToString('o')
  Save-SupplierLocalState $queuePath $queue
  Write-MarketPulseOperationLog $log ($queue.checkedAt+' Supplier metrics publication started.')
  Publish-SupplierDailyMetrics -RepoPath $RepoPath -Queue $queue -DownloadRoot (Join-Path ([Environment]::GetFolderPath('UserProfile')) 'Downloads') -Day $day
  $queue.status='published';$queue.reason='github_push_completed';$queue.checkedAt=[DateTimeOffset]::UtcNow.ToString('o')
  # Record the exact pushed revision while still holding the repo mutex.
  # A diagnostic lookup failure must not trigger another Supplier import.
  try{
    $head=Invoke-MarketPulseGit -RepoPath $RepoPath -Arguments @('rev-parse','HEAD')
    $commit=[string]@($head.Output)[0]
    if($head.Code -ne 0 -or $commit -cnotmatch '^[a-f0-9]{40}$'){throw 'supplier_commit_not_pinned'}
    $queue|Add-Member publicationCommit $commit -Force
  }catch{Write-MarketPulseOperationLog $log 'Supplier push completed; deployment revision observation unavailable.'}
  Save-SupplierLocalState $queuePath $queue
  Write-MarketPulseOperationLog $log ($queue.checkedAt+' Supplier metrics GitHub push completed; Pages deployment is separate.')
  exit 0
} catch {
  $reason=switch ($_.Exception.Message) { 'catalog_publication_mismatch' { 'catalog_publication_mismatch' }; 'catalog_missing' { 'catalog_missing' }; 'repository_has_pending_changes' { 'repository_has_pending_changes' }; default { 'publication_failed' } }
  if ($mutex -and $queue) { $queue.status='failed';$queue.reason=$reason;$queue.checkedAt=[DateTimeOffset]::UtcNow.ToString('o');$queue | Add-Member -NotePropertyName nextAttemptAt -NotePropertyValue ([DateTimeOffset]::UtcNow.AddMinutes(15).ToString('o')) -Force;Save-SupplierLocalState $queuePath $queue }
  $failure=switch ($phase) { 'lock' { 'repository_lock_unavailable' }; 'queue' { 'queue_read_failed' }; default { $reason } }
  Write-MarketPulseOperationLog $log ([DateTimeOffset]::UtcNow.ToString('o')+' Supplier metrics publication failed: '+$failure+'.')
  exit 1
} finally { if ($mutex) { $mutex.ReleaseMutex();$mutex.Dispose() } }
