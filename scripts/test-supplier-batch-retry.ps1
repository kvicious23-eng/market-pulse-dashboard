$ErrorActionPreference='Stop'
. (Join-Path $PSScriptRoot 'supplier-daily.ps1')
. (Join-Path $PSScriptRoot 'supplier-batch-retry.ps1')
function Check($ok,[string]$message){if(!$ok){throw $message}}
$root=Join-Path ([IO.Path]::GetTempPath()) ('SupplierBatchRetry-'+[guid]::NewGuid().ToString('N'))
$repo=Join-Path $root 'repo';$downloads=Join-Path $root 'Downloads'
$day='2026-10-08';$date=[datetime]$day
function At([string]$time){[DateTimeOffset]::Parse($day+'T'+$time+'+09:00')}
function Make-CSV([string]$suffix,[int[]]$days,[DateTimeOffset]$stamp){
  $name='basic_operation_rocket_2026100120261007'+$suffix+'.csv'
  $path=Join-Path $downloads $name
  @($days|ForEach-Object {[pscustomobject]@{'날짜'=('202610{0:00}' -f $_);'SKU ID'='001';'센터'='FC';'현재재고수량'='1';'출고수량'='1'}})|Export-Csv -LiteralPath $path -Encoding UTF8 -NoTypeInformation
  (Get-Item -LiteralPath $path).LastWriteTimeUtc=$stamp.UtcDateTime
  return $path
}
function Request($file,$id,$at,$slot=''){[pscustomobject]@{browser='edge';filename=$file;day=$day;downloadId=$id;requestedAt=$at.ToString('o');batchRetrySlot=$slot}}
function Grant($request,$slot,$at){$request|Add-Member -Force NoteProperty scanSlot $slot;Grant-SupplierBatchRetry $repo $request $at}
try{
  New-Item -ItemType Directory -Path $downloads,(Join-Path $repo 'reports') -Force|Out-Null
  $ownerPath=Join-Path $repo 'reports\supplier-browser-owner.json';$statePath=Join-Path $repo 'reports\supplier-batch-retry.json';$queuePath=Join-Path $repo 'reports\supplier-daily-queue.json'
  $owner=[pscustomobject]@{day=$day;browser='edge';reserved=$true;watchOnly=$true;blocked=$true;claimed=$true;deadlineAssigned=$true;seenAt=(At '08:06:00').ToString('o')}
  Save-SupplierLocalState $ownerPath $owner
  $morning=Make-CSV '' @(1,2,3,4,5,6) (At '08:06:00')
  $bad=Make-CSV ' (9)' @(1,3,4,5,6) (At '08:06:00')
  $r=Request $morning 12 (At '08:05:00')
  $stale=Test-SupplierDailyCsv $morning $downloads $date (At '08:05:00')
  Check (!$stale.ok -and $stale.batchLag -and $stale.actualThrough -ceq '2026-10-06') 'D-2 evidence not identified'
  # A structurally complete D-2 file present at 08:05 changes the reason only,
  # never creates a publication queue or a batch retry grant.
  . (Join-Path $PSScriptRoot 'supplier-deadline.ps1')
  $deadlineRoot=Join-Path $root 'deadline-proof';$deadlineDownloads=Join-Path $deadlineRoot 'Downloads'
  New-Item -ItemType Directory $deadlineDownloads -Force|Out-Null
  $deadlineCsv=Join-Path $deadlineDownloads (Split-Path $morning -Leaf)
  Copy-Item $morning $deadlineCsv
  (Get-Item -LiteralPath $deadlineCsv).LastWriteTimeUtc=(At '08:04:59').UtcDateTime
  $null=Invoke-SupplierDeadline $deadlineRoot $deadlineDownloads (At '08:05:00')
  $failure=Read-SupplierLocalState (Join-Path $deadlineRoot 'reports\supplier-inventory-deadline.json')
  Check ($failure.reason -ceq 'csv_previous_day_missing' -and $failure.batchLagEvidence.actualThrough -ceq '2026-10-06') 'Deadline reason not backed by D-2 file'
  Check (!(Test-Path (Join-Path $deadlineRoot 'reports\supplier-daily-queue.json')) -and !(Get-SupplierBatchRetryPlan $deadlineRoot (At '09:00:00')).ready) 'Deadline observation armed a download or publication'
  $invalid=Test-SupplierDailyCsv $bad $downloads $date (At '08:05:00')
  Check (!$invalid.ok -and !$invalid.batchLag) 'Internal missing dates incorrectly armed batch retry'
  Check (!(Get-SupplierBatchRetryPlan $repo (At '11:00:00')).ready) 'Missing evidence granted a retry'
  Check (!(Save-SupplierBatchLagEvidence $repo (Request $bad 99 (At '08:05:00')) $invalid (At '08:06:00'))) 'Other error armed retry'
  Check (Save-SupplierBatchLagEvidence $repo $r $stale (At '08:06:30')) 'Morning stale evidence not recorded'
  Check (!(Get-SupplierBatchRetryPlan $repo (At '10:59:59')).ready) 'Early retry'
  Check (!(Get-SupplierBatchRetryPlan $repo (At '11:10:00')).ready) 'Expired retry'
  $slots=@('09:00','09:30','11:00','14:00','18:00')
  foreach($t in $slots){Check ((Get-SupplierBatchRetrySlot (At ($t+':00'))) -ceq ($day+'T'+$t+'+09:00')) 'KST slot mismatch'}
  foreach($t in @('08:59:59','09:10:00','09:29:59','09:40:00')){Check (!(Get-SupplierBatchRetryPlan $repo (At $t)).ready) 'Outside early retry window'}
  Check ((Get-SupplierBatchRetryPlan $repo (At '09:00:00')).ready -and (Get-SupplierBatchRetryPlan $repo (At '09:30:00')).ready) 'Early confirmed lag not eligible'
  # Test first two slots with separate durable state; existing 11/14/18 progression remains unchanged.
  $early=Join-Path $root 'early-repo'
  New-Item -ItemType Directory (Join-Path $early 'reports') -Force|Out-Null
  foreach($f in @('supplier-browser-owner.json','supplier-batch-retry.json')){Copy-Item (Join-Path $repo ('reports\'+$f)) (Join-Path $early ('reports\'+$f))}
  $r|Add-Member -Force NoteProperty scanSlot ($day+'T09:00+09:00')
  Check ((Grant-SupplierBatchRetry $early $r (At '09:00:00')).ready) '09:00 grant missing'
  Check ((Get-SupplierBatchRetryPlan $early (At '09:30:00')).reason -ceq 'previous_attempt_unresolved') '09:30 allowed duplicate unresolved request'
  $s11=$day+'T11:00+09:00';$s14=$day+'T14:00+09:00';$s18=$day+'T18:00+09:00'
  $wrong=Request $morning 999 (At '08:05:00')
  Check (!(Grant $wrong $s11 (At '11:00:00')).ready) 'Wrong receipt granted'
  $owner.watchOnly=$false;Save-SupplierLocalState $ownerPath $owner
  Check (!(Grant $r $s11 (At '11:00:00')).ready) 'Active reservation cleared'
  $owner.watchOnly=$true;Save-SupplierLocalState $ownerPath $owner
  Check ((Grant $r $s11 (At '11:00:00')).ready) 'First slot not granted'
  Check ((Grant $r $s11 (At '11:00:01')).ready -and @( (Read-SupplierLocalState $statePath).attempts ).Count -eq 1) 'Lost grant response duplicated attempt'
  $owner=Read-SupplierLocalState $ownerPath;Check (!$owner.reserved -and $owner.blocked -and $owner.batchRetrySlot -ceq $s11) 'Grant bypassed security or ownership'
  $owner.reserved=$true;Save-SupplierLocalState $ownerPath $owner
  Check (!(Grant $r $s11 (At '11:00:02')).ready) 'In-flight request reset by repeated grant'
  Check ((Get-SupplierBatchRetryPlan $repo (At '14:00:00')).reason -ceq 'previous_attempt_unresolved') 'Uncertain prior attempt allowed next slot'
  $again=Make-CSV ' (1)' @(1,2,3,4,5,6) (At '11:02:00');$r11=Request $again 13 (At '11:01:00') $s11
  Check (!(Test-SupplierBatchRetryReceipt $repo (Request $morning 13 (At '11:01:00') $s11) (At '11:02:00'))) 'Old CSV accepted'
  $checked=Test-SupplierDailyCsv $again $downloads $date (At '11:01:00')
  Check (Save-SupplierBatchLagEvidence $repo $r11 $checked (At '11:02:30')) 'Completed stale retry did not allow later slot'
  Check (Save-SupplierBatchLagEvidence $repo $r11 $checked (At '11:02:31')) 'Lost stale response not idempotent'
  $owner=Read-SupplierLocalState $ownerPath;$owner.watchOnly=$true;Save-SupplierLocalState $ownerPath $owner
  Check (!(Get-SupplierBatchRetryPlan $repo (At '11:03:00')).ready) 'Same slot granted again after stale'
  Check ((Grant $r11 $s14 (At '14:00:00')).ready) 'Second slot missing'
  $owner=Read-SupplierLocalState $ownerPath;$owner.reserved=$true;Save-SupplierLocalState $ownerPath $owner
  $again2=Make-CSV ' (2)' @(1,2,3,4,5,6) (At '14:02:00');$r14=Request $again2 14 (At '14:01:00') $s14
  $checked=Test-SupplierDailyCsv $again2 $downloads $date (At '14:01:00')
  Check (Save-SupplierBatchLagEvidence $repo $r14 $checked (At '14:02:30')) 'Second stale receipt missing'
  $owner=Read-SupplierLocalState $ownerPath;$owner.watchOnly=$true;Save-SupplierLocalState $ownerPath $owner
  Check ((Grant $r14 $s18 (At '18:00:00')).ready) 'Third slot missing'
  $fresh=Make-CSV ' (3)' @(1,2,3,4,5,6,7) (At '18:02:00');$r18=Request $fresh 15 (At '18:01:00') $s18
  Check ((Test-SupplierDailyCsv $fresh $downloads $date (At '18:01:00')).ok) 'Fresh D-1 file rejected'
  Check (Test-SupplierBatchRetryReceipt $repo $r18 (At '18:02:30')) 'New valid receipt rejected'
  Complete-SupplierBatchRetry $repo $r18 (At '18:02:30')
  Save-SupplierLocalState $queuePath @{day=$day;status='queued';attempts=0}
  Check (!(Get-SupplierBatchRetryPlan $repo (At '18:03:00')).ready) 'Validated queue allowed additional export'
  $state=Read-SupplierLocalState $statePath
  Check (@($state.attempts).Count -eq 3 -and ($state.attempts.status -join ',') -eq 'stale,stale,validated') 'Attempt ledger incorrect'
  Check (!(Get-SupplierBatchRetryPlan $repo ([DateTimeOffset]'2026-10-09T11:00:00+09:00')).ready) 'Previous day evidence carried forward'
  Write-Host 'PASS batch retry: exact D-2, missing interior date exclusion, slots, ownership, idempotent grant/receipt, stale retry progression, valid queue stop, rollover.'

  # Exercise the real bridge branch with mocked publication dispatch and isolated files.
  & {
    $RepoPath=Join-Path $root 'bridge-repo';$root=$downloads;$folder=Join-Path $root 'MarketPulse'
    $queuePath=Join-Path $RepoPath 'reports\supplier-daily-queue.json';$ownerPath=Join-Path $RepoPath 'reports\supplier-browser-owner.json'
    $date=$day;$day=[datetime]$date;$now=[DateTimeOffset]'2026-10-08T08:06:30+09:00'
    $mock=[pscustomobject]@{dispatches=0}
    function Start-PendingSupplierPublication($queue){$mock.dispatches++}
    $ast=[Management.Automation.Language.Parser]::ParseFile((Join-Path $PSScriptRoot 'supplier-daily-bridge.ps1'),[ref]$null,[ref]$null)
    $branches=@($ast.FindAll({param($n) $n -is [Management.Automation.Language.IfStatementAst]},$true)|ForEach-Object {$_.Clauses}|Where-Object {$_.Item1.Extent.Text -eq '$request.operation -eq ''csv_complete'''})
    Check ($branches.Count -eq 1) 'Cannot find bridge csv_complete branch'
    $body=[scriptblock]::Create($branches[0].Item2.Statements.Extent.Text -join [Environment]::NewLine)
    $owner=[pscustomobject]@{day=$date;browser='edge';reserved=$true;watchOnly=$true;blocked=$true;claimed=$true;deadlineAssigned=$true;seenAt=$now.ToString('o')}
    Save-SupplierLocalState $ownerPath $owner
    $request=[pscustomobject]@{browser='edge';filename=$morning;day=$date;downloadId=12;requestedAt='2026-10-08T08:05:00+09:00';batchEvidenceOnly=$true}
    $result=$null;. $body
    Check ($result.status -eq 'batch_lag' -and !$result.ok -and !(Test-Path $queuePath) -and $mock.dispatches -eq 0) 'Legacy evidence-only path queued or dispatched stale file'
    $now=[DateTimeOffset]'2026-10-08T11:00:00+09:00'
    $request|Add-Member NoteProperty scanSlot ($date+'T11:00+09:00')
    Check ((Grant-SupplierBatchRetry $RepoPath $request $now).ready) 'Bridge stale result failed to arm retry'
    $owner=Read-SupplierLocalState $ownerPath;$owner.reserved=$true;Save-SupplierLocalState $ownerPath $owner
    $now=[DateTimeOffset]'2026-10-08T11:03:00+09:00'
    $file=$fresh
    (Get-Item -LiteralPath $file).LastWriteTimeUtc=([DateTimeOffset]'2026-10-08T11:02:00+09:00').UtcDateTime
    $request=[pscustomobject]@{browser='edge';filename=$file;day=$date;downloadId=22;requestedAt='2026-10-08T11:01:00+09:00';batchRetrySlot=($date+'T11:00+09:00')}
    $result=$null;. $body
    Check ($result.ok -and (Read-SupplierLocalState $queuePath).status -eq 'queued' -and $mock.dispatches -eq 1) 'Valid retry did not use standard ASAP queue'
    $result=$null;. $body
    Check ($result.ok -and (Read-SupplierLocalState $queuePath).filename -ceq $file -and @( (Read-SupplierLocalState (Join-Path $RepoPath 'reports\supplier-batch-retry.json')).attempts ).Count -eq 1) 'Valid retry replay changed queue or attempt'
  }
  # Check exact Windows trigger registration without touching the real scheduler.
  & {
    $mock=[pscustomobject]@{registered=0}
    function New-ScheduledTaskAction {param($Execute,$Argument) [pscustomobject]@{Execute=$Execute;Argument=$Argument}}
    function New-ScheduledTaskTrigger {param([switch]$Daily,[datetime]$At) Check $Daily 'Not daily';[pscustomobject]@{At=$At}}
    function New-ScheduledTaskSettingsSet {param([switch]$StartWhenAvailable,$MultipleInstances,[switch]$AllowStartIfOnBatteries,[switch]$DontStopIfGoingOnBatteries,$ExecutionTimeLimit) Check ($MultipleInstances -eq 'IgnoreNew') 'Task permitted duplicates';[pscustomobject]@{multiple=$MultipleInstances}}
    function Register-ScheduledTask {param($TaskName,$Action,$Trigger,$Settings,$Description,[switch]$Force) Check ($TaskName -eq 'Market Pulse Supplier Batch Retry' -and (($Trigger|ForEach-Object {$_.At.ToString('HH:mm')}) -join ',') -eq '09:00,09:30,11:00,14:00,18:00' -and $Action.Argument -match 'start-supplier-batch-retry.ps1') 'Unexpected scheduler registration';$mock.registered++}
    & (Join-Path $PSScriptRoot 'register-supplier-batch-retry.ps1') -RepoPath (Split-Path $PSScriptRoot -Parent)
    Check ($mock.registered -eq 1) 'Daily schedule not registered exactly once'
  }
  Write-Host 'PASS bridge integration and exact five daily Windows task triggers (mocked, no operational task changes).'
} finally {Remove-Item -LiteralPath $root -Recurse -Force}
