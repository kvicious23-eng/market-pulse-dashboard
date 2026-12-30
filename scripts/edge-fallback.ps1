param(
  [string]$RepoPath = 'C:\MarketPulse',
  [int]$TimeoutMinutes = 40,
  $StartWitness=$null,
  $ExitProof=$null,
  $SaveFailure=$null,
  $PrimaryFailure=$null,
  $WorkerFailure=$null,
  $AccessStop=$null,
  [ValidateSet('chrome','whale')][string]$PrimaryBrowser='chrome'
)
$ErrorActionPreference = 'Stop'
$resultFolder = Join-Path ([Environment]::GetFolderPath('UserProfile')) 'Downloads\MarketPulse'
$extensionPath = Join-Path $RepoPath 'chrome-extension'
. (Join-Path $PSScriptRoot 'scan-recovery.ps1')
. (Join-Path $PSScriptRoot 'brand-lifecycle.ps1')
. (Join-Path $PSScriptRoot 'browser-profile.ps1')

function Get-LatestScan {
  if($PrimaryBrowser -eq 'whale' -or (Get-CommonProtocolId (Get-ScanRecoverySlot))) {
    $path=Get-SavedPrimaryResultPath $resultFolder (Get-ScanRecoverySlot) $RepoPath
    if($path){return [pscustomobject]@{File=Get-Item $path;Data=(Read-ScanRecoveryJson $path)}}
    return $null
  }
  $file = Get-ChildItem $resultFolder -Filter 'latest-coupang-scan*.json' -File -ErrorAction SilentlyContinue |
    Sort-Object LastWriteTimeUtc -Descending | Select-Object -First 1
  if (-not $file) { return $null }
  try {
    $data = Get-Content -Raw -Encoding UTF8 $file.FullName | ConvertFrom-Json -ErrorAction Stop
    return [pscustomobject]@{ File=$file; Data=$data }
  } catch { return $null }
}

function Get-EdgeScannerInstallations {
  param([string]$UserDataPath,[string]$ExtensionPath)
  Get-BrowserExtensionInstallations $UserDataPath $ExtensionPath
}

$scan = Get-LatestScan
$slot=Get-ScanRecoverySlot
$handoffMutex=New-Object Threading.Mutex($false,('Local\MarketPulseEdgeHandoff.'+((Get-ScanRecoverySlot) -replace '[^0-9]','')))
$handoffHeld=$false
try {
  try {$handoffHeld=$handoffMutex.WaitOne(0)}catch [Threading.AbandonedMutexException]{$handoffHeld=$true}
  if(-not $handoffHeld){return}
  $existing=Read-EdgeOwnership $RepoPath (Get-ScanRecoverySlot)
  if($existing -and $existing.scanSlot -ceq (Get-ScanRecoverySlot)){return}
if((Get-PrimaryScanBrowser (Get-ScanRecoverySlot)) -cne $PrimaryBrowser){throw 'Wrong primary browser for the recovery slot.'}
$processExit=$null -ne $StartWitness
$receipt=$null;$receiptPath=Get-EdgeReceiptPath $RepoPath (Get-ScanRecoverySlot)
if ($AccessStop) {
  $slot=Get-ScanRecoverySlot
  $catalog=Read-ScanRecoveryJson (Join-Path $resultFolder 'product-catalog.json')
  $q=if($PrimaryBrowser -eq 'whale'){Read-WhalePrimaryRequest $RepoPath $slot}else{$null}
  $w=if(Get-CommonProtocolId $slot){Get-CommonStartWitness $resultFolder (Read-CommonRequest $RepoPath $slot)}elseif($PrimaryBrowser -eq 'whale'){Get-WhaleStartWitness $resultFolder $q}else{Read-ScanRecoveryJson (Join-Path $resultFolder 'scan-start.json')}
  Assert-AccessStop $AccessStop $slot $catalog $w $RepoPath
  $targets=@($w.targets)
  $receipt=[pscustomobject]@{version=1;state='started';scanSlot=$slot;runId=[guid]::NewGuid().ToString('N');
    reason='access-check';chromeRunId=$AccessStop.runId;chromeStartedAt=$AccessStop.startedAt;chromeCompletedAt=$AccessStop.stoppedAt;
    chromeExtensionVersion=$AccessStop.extensionVersion;triggeredAt=[DateTimeOffset]::UtcNow.ToString('o');
    blockedCount=1;targets=$targets;accessStopEvidence=$AccessStop}
  Write-Host "$PrimaryBrowser confirmed HTTP 403 + Access Denied; primary stopped; starting full Edge recollection."
} elseif ($WorkerFailure) {
  $catalog=Read-ScanRecoveryJson (Join-Path $resultFolder 'product-catalog.json')
  $w=Read-ScanRecoveryJson (Join-Path $resultFolder 'scan-start.json')
  Assert-ChromeWorkerFailure $WorkerFailure $slot $catalog $w
  $finished=Read-ScanRecoveryJson (Get-SavedPrimaryResultPath $resultFolder $slot $RepoPath)
  if($finished -and $finished.runId -ceq $w.runId -and $finished.complete -eq $true){return}
  $targets=@($w.targets)
  $receipt=[pscustomobject]@{version=1;state='started';scanSlot=$slot;runId=[guid]::NewGuid().ToString('N');
    reason='chrome-worker-interrupted';chromeRunId=$w.runId;chromeStartedAt=$w.startedAt;
    chromeExtensionVersion=$w.extensionVersion;triggeredAt=[DateTimeOffset]::UtcNow.ToString('o');
    targets=$targets;workerFailureEvidence=$WorkerFailure}
  Write-Host 'Chrome worker interruption confirmed and primary frozen; starting full Edge recollection.'
} elseif ($PrimaryFailure -and (Get-CommonProtocolId $slot)) {
  $catalog=Read-ScanRecoveryJson (Join-Path $resultFolder 'product-catalog.json');$q=Read-CommonRequest $RepoPath $slot
  $w=Get-CommonStartWitness $resultFolder $q;Assert-CommonFailure $PrimaryFailure $slot $catalog $q $w
  $targets=@($q.targets)
  $receipt=[pscustomobject]@{version=1;state='started';scanSlot=$slot;runId=[guid]::NewGuid().ToString('N');reason='primary-worker-failed';chromeRunId=$w.runId;chromeStartedAt=$w.startedAt;chromeExtensionVersion=$w.extensionVersion;triggeredAt=[DateTimeOffset]::UtcNow.ToString('o');targets=$targets;primaryFailureEvidence=$PrimaryFailure}
} elseif ($PrimaryFailure) {
  if($PrimaryBrowser -ne 'whale'){throw 'Primary worker failure is only valid for Whale.'}
  $slot=$PrimaryFailure.scanSlot
  $catalog=Read-ScanRecoveryJson (Join-Path $resultFolder 'product-catalog.json')
  $q=Read-WhalePrimaryRequest $RepoPath $slot
  Assert-WhalePrimaryFailure $PrimaryFailure $slot $catalog $q
  $targets=@($q.targets)
  $receipt=[pscustomobject]@{version=1;state='started';scanSlot=$slot;runId=[guid]::NewGuid().ToString('N');
    reason='whale-primary-failed';chromeRunId=$q.requestId;chromeStartedAt=$q.requestedAt;chromeExtensionVersion=$PrimaryFailure.workerVersion;
    triggeredAt=[DateTimeOffset]::UtcNow.ToString('o');targets=$targets;primaryFailureEvidence=$PrimaryFailure}
} elseif ($SaveFailure) {
  $slot=$SaveFailure.scanSlot
  $catalog=Read-ScanRecoveryJson (Join-Path $resultFolder 'product-catalog.json')
  Assert-ScanSaveFailure $SaveFailure $slot $catalog -RepoPath $RepoPath
  $targets=@($SaveFailure.targets)
  $receipt=[pscustomobject]@{version=1;state='started';scanSlot=$slot;runId=[guid]::NewGuid().ToString('N');
    reason='file-save-error';chromeRunId=$SaveFailure.runId;chromeStartedAt=$SaveFailure.startedAt;
    chromeCompletedAt=$SaveFailure.completedAt;chromeExtensionVersion=$SaveFailure.extensionVersion;
    triggeredAt=[DateTimeOffset]::UtcNow.ToString('o');targets=$targets}
  Write-Host "$PrimaryBrowser save recovery exhausted; starting one full Edge recollection."
} elseif ($processExit) {
  $slot=Get-ScanRecoverySlot
  $catalog=Read-ScanRecoveryJson (Join-Path $resultFolder 'product-catalog.json')
  if(Get-CommonProtocolId $slot){Assert-CommonWitness $StartWitness (Read-CommonRequest $RepoPath $slot) $catalog}else{Assert-ScanStartWitness $StartWitness $slot $catalog $PrimaryBrowser}
  $session=(Get-Process -Id $PID).SessionId
  if (-not $ExitProof.chromeSeen -or [int]$ExitProof.absentChecks -lt 2 -or
      ([DateTimeOffset]::UtcNow-[DateTimeOffset]::Parse([string]$ExitProof.observedAt)).TotalSeconds -gt 30 -or
      [DateTimeOffset]::Parse([string]$ExitProof.observedAt) -gt [DateTimeOffset]::UtcNow.AddSeconds(2) -or
      @(Get-Process -ErrorAction Stop | Where-Object {$_.ProcessName -eq $PrimaryBrowser -and $_.SessionId -eq $session}).Count) {
    throw 'Chrome process-exit proof is absent or Chrome has restarted; no Edge handoff.'
  }
  if (-not (Test-ChromeExitRecovery $StartWitness $scan.Data $true 2)) { return }
  $targets=@($StartWitness.targets)
  $scanEnd=[DateTimeOffset]::UtcNow
  $receipt=[pscustomobject]@{version=1;state='started';scanSlot=$slot;runId=[guid]::NewGuid().ToString('N');
    reason=$(if($PrimaryBrowser -eq 'whale'){'whale-process-exit'}else{'chrome-process-exit'});chromeRunId=$StartWitness.runId;chromeStartedAt=$StartWitness.startedAt;
    chromeExtensionVersion=$StartWitness.extensionVersion;triggeredAt=$scanEnd.ToString('o');
    processObservation=$ExitProof;targets=$targets}
  Write-Host "$PrimaryBrowser process exit observed; cause unknown. Starting full Edge recollection for slot $slot."
} else {
  if (-not $scan) { return }
  $blocked = @($scan.Data.results | Where-Object { $_.ok -ne $true -and $_.reason -eq 'access-check' })
  if (-not $blocked.Count -or $scan.Data.browser -cne $PrimaryBrowser -or $scan.Data.complete -ne $true) { return }
  try { $scanEnd = [DateTimeOffset]::Parse([string]$scan.Data.completedAt) } catch { return }
  if (([DateTimeOffset]::UtcNow - $scanEnd.ToUniversalTime()).TotalHours -gt 3) { return }
  $targets=@(foreach($row in @($scan.Data.results)) {
    [pscustomobject]@{brand=$row.brand;mtm=$row.mtm;category=$row.category;srp=$row.srp;enabled=$true;
      productId=$row.productId;itemId=$row.itemId;vendorItemId=$row.vendorItemId;url=$row.url}
  })
  if ($scan.Data.runId -notmatch '^[a-f0-9]{32}$' -or $scan.Data.scanSlot -notmatch '^\d{4}-\d{2}-\d{2}T(08|12|16|20):00\+09:00$') { throw 'Chrome access-check recovery needs an identified scheduled scan.' }
  if ([int]$scan.Data.targetCount -ne $targets.Count -or [int]$scan.Data.resultCount -ne $targets.Count) { throw 'Chrome access-check target count is invalid.' }
  $catalog=Read-ScanRecoveryJson (Join-Path $resultFolder 'product-catalog.json')
  Assert-ScanCatalog -Catalog $catalog -Results $targets
  $receipt=[pscustomobject]@{version=1;state='started';scanSlot=$scan.Data.scanSlot;runId=[guid]::NewGuid().ToString('N');
    reason='access-check';chromeRunId=$scan.Data.runId;chromeStartedAt=$scan.Data.startedAt;chromeCompletedAt=$scan.Data.completedAt;
    chromeExtensionVersion=$scan.Data.extensionVersion;triggeredAt=[DateTimeOffset]::UtcNow.ToString('o');
    blockedCount=$blocked.Count;targets=$targets}
  Write-Host "$PrimaryBrowser access-check on $($blocked.Count) product(s); starting Edge fallback."
}

if($receipt.scanSlot -cne (Get-ScanRecoverySlot)){throw 'Recovery must belong to the current slot.'}
if(Get-CommonProtocolId $slot){
  $request=Read-CommonRequest $RepoPath $slot;Assert-CommonRequest $request $slot $catalog
  $sourceId=if($AccessStop){$AccessStop.primaryRequestId}elseif($PrimaryFailure){$PrimaryFailure.requestId}elseif($StartWitness){$StartWitness.primaryRequestId}elseif($SaveFailure){$SaveFailure.primaryRequestId}else{$scan.Data.primaryRequestId}
  if($sourceId -cne $request.requestId){throw 'Common handoff request mismatch'}
  foreach($field in @('primaryRequestId','primaryProtocolId','policyId','primaryBrowser')){$value=switch($field){'primaryRequestId'{$request.requestId};'primaryProtocolId'{$request.primaryProtocolId};'policyId'{$request.policyId};'primaryBrowser'{$request.browser}};$receipt|Add-Member -NotePropertyName $field -NotePropertyValue $value -Force}
  if($PrimaryBrowser -eq 'whale'){$receipt|Add-Member deadlineAt (Get-CommonDeadline $request).ToString('o');$remaining=[math]::Floor(((Get-CommonDeadline $request)-[DateTimeOffset]::UtcNow).TotalMinutes);if($remaining -lt 1){throw 'Common budget exhausted'};$TimeoutMinutes=[math]::Min($TimeoutMinutes,$remaining)}
}
if($PrimaryBrowser -eq 'whale' -and -not(Get-CommonProtocolId $slot)) {
  $request=Read-WhalePrimaryRequest $RepoPath $slot
  Assert-WhalePrimaryRequest $request $receipt.scanSlot $catalog
  $sourceId=if($AccessStop){$AccessStop.primaryRequestId}elseif($PrimaryFailure){$PrimaryFailure.requestId}elseif($StartWitness){$StartWitness.primaryRequestId}elseif($SaveFailure){$SaveFailure.primaryRequestId}else{$scan.Data.primaryRequestId}
  if($sourceId -cne $request.requestId){throw 'Whale handoff request mismatch.'}
  $receipt|Add-Member primaryBrowser 'whale'
  $receipt|Add-Member primaryRequestId $request.requestId
  $receipt|Add-Member policyId $request.policyId
  $receipt|Add-Member deadlineAt (Get-WhaleDeadline $request).ToString('o')
  $remaining=[math]::Floor(((Get-WhaleDeadline $request)-[DateTimeOffset]::UtcNow).TotalMinutes)
  if($remaining -lt 1){throw 'No Whale request budget remains for Edge.'}
  $TimeoutMinutes=[math]::Min($TimeoutMinutes,$remaining)
}
# Chrome full recovery shares the originating collector's deadline as well.
if($PrimaryBrowser -eq 'chrome') {
  $first=if($SaveFailure){$SaveFailure.firstStartedAt}else{$receipt.chromeStartedAt}
  $end=[DateTimeOffset]::Parse($first).AddHours(2)
  $absolute=[DateTimeOffset]::Parse($receipt.scanSlot).AddMinutes(140)
  if($end -gt $absolute){$end=$absolute}
  $carried=if(Get-CommonProtocolId $slot){(Get-CommonDeadline $request).ToString('o')}elseif($AccessStop){$AccessStop.deadlineAt}elseif($SaveFailure){$SaveFailure.deadlineAt}elseif($WorkerFailure){$WorkerFailure.deadlineAt}elseif($StartWitness){$StartWitness.deadlineAt}else{$scan.Data.deadlineAt}
  if($carried -and [DateTimeOffset]::Parse($carried) -lt $end){$end=[DateTimeOffset]::Parse($carried)}
  $remaining=[math]::Floor(($end-[DateTimeOffset]::UtcNow).TotalMinutes)
  if($remaining -lt 1){throw 'No Chrome request budget remains for Edge.'}
  $TimeoutMinutes=[math]::Min($TimeoutMinutes,$remaining)
  $receipt|Add-Member deadlineAt $end.ToString('o')
}
$edgeCandidates = @(
  "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe",
  "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe",
  "$env:LOCALAPPDATA\Microsoft\Edge\Application\msedge.exe"
)
$edge = $edgeCandidates | Where-Object { $_ -and (Test-Path $_) } | Select-Object -First 1
if (-not $edge) { throw 'Edge fallback unavailable: Microsoft Edge is not installed.' }
$userData = Join-Path $env:LOCALAPPDATA 'Microsoft\Edge\User Data'
$installedExtensions = @(Get-EdgeScannerInstallations -UserDataPath $userData -ExtensionPath $extensionPath)
if ($installedExtensions.Count -ne 1) {
  throw "Edge fallback requires exactly one eligible C:\MarketPulse\chrome-extension installation in Edge (found $($installedExtensions.Count)). Check the approved Edge profile and load/enable only the price scanner, not the separate Supplier Hub extension; no automatic install or profile switch."
}
# A cross-profile site restriction must not become a browser handoff.
. (Join-Path $PSScriptRoot 'price-cooldown.ps1')
Assert-SharedPriceCooldown
$selected = $installedExtensions[0]
$recovery=[pscustomobject]@{runId=$receipt.runId;reason=$receipt.reason;chromeRunId=$receipt.chromeRunId;
  chromeStartedAt=$receipt.chromeStartedAt;triggeredAt=$receipt.triggeredAt;primaryBrowser=$receipt.primaryBrowser;primaryRequestId=$receipt.primaryRequestId;primaryProtocolId=$receipt.primaryProtocolId;policyId=$receipt.policyId;deadlineAt=$receipt.deadlineAt}
$edgeRequest=[pscustomobject]@{version=1;browser='edge';scanSlot=$receipt.scanSlot;runId=$receipt.runId;products=$targets;recovery=$recovery}
Write-ScanRecoveryJson (Join-Path $RepoPath 'chrome-extension\runtime\edge-request.json') $edgeRequest
$triggerUrl="chrome-extension://$($selected.Id)/fallback.html?slot=$([uri]::EscapeDataString($receipt.scanSlot))&runId=$($receipt.runId)"
Write-ScanRecoveryJson $receiptPath $receipt

try {
  Assert-SharedPriceCooldown
  Start-Process -FilePath $edge -ArgumentList @("--profile-directory=`"$($selected.Profile)`"",'--new-window',$triggerUrl)
  $deadline = [DateTime]::UtcNow.AddMinutes($TimeoutMinutes)
  $edgeHealthAt=[DateTime]::UtcNow.AddSeconds(30);$edgeHealthObserved=$false
  while ([DateTime]::UtcNow -lt $deadline) {
    Start-Sleep -Seconds 15
    if(!$edgeHealthObserved -and [DateTime]::UtcNow -ge $edgeHealthAt){$edgeHealthObserved=$true;try{$null=Write-PriceEdgeReadinessObservation $RepoPath $slot 'edge-post-launch'}catch{}}
    $path=Get-SavedEdgeRunPath $resultFolder $receipt.runId
    $candidateData=Read-ScanRecoveryJson $path
    if (-not $candidateData) { continue }
    Assert-EdgeRecoveryResult -Payload $candidateData -Receipt $receipt -Targets $targets
    $catalog=Read-ScanRecoveryJson (Join-Path $resultFolder 'product-catalog.json')
    Assert-ScanCatalog -Catalog $catalog -Results @($candidateData.results)
    $receipt.state='result-ready'
    Write-ScanRecoveryJson $receiptPath $receipt
    Write-Host "Edge $($receipt.reason) recovery saved and list-matched: $($candidateData.resultCount) product(s). Publication validation is next."
    # Supplier errors must not turn a valid price recovery into a failed receipt.
    if ($receipt.scanSlot -ceq @(Get-ScheduledSlotsForDay ([DateTimeOffset]::Parse($receipt.scanSlot)).ToString('yyyy-MM-dd'))[0]) {
      try { & (Join-Path $PSScriptRoot 'supplier-after-edge.ps1') -RepoPath $RepoPath -ResultFolder $resultFolder }
      catch { Write-Warning 'Supplier Hub morning resume failed; inspect supplier-edge-resume.log. Price recovery remains ready.' }
    }
    return
  }
  throw 'Edge fallback did not finish before the timeout; the existing dashboard is preserved.'
} catch {
  if ($receipt) {
    $receipt.state='failed'
    $receipt | Add-Member failureKind $(if($_.Exception.Message -eq 'Edge fallback did not finish before the timeout; the existing dashboard is preserved.'){'monitor-timeout'}else{'launch-or-validation-failed'}) -Force
    $receipt | Add-Member -NotePropertyName failure -NotePropertyValue $_.Exception.Message -Force
    Write-ScanRecoveryJson $receiptPath $receipt
  }
  throw
}

} finally {if($handoffHeld){$handoffMutex.ReleaseMutex()};$handoffMutex.Dispose()}
