param([ValidateSet('2026-10-26T08:00+09:00','2026-10-26T16:00+09:00','2026-10-25T20:00+09:00')][string]$FlowSlot='2026-10-26T16:00+09:00')
$ErrorActionPreference='Stop'
. (Join-Path $PSScriptRoot 'scan-recovery.ps1')
. (Join-Path $PSScriptRoot 'brand-lifecycle.ps1')
function Must-Fail([scriptblock]$Action) { $failed=$false;try {& $Action}catch{$failed=$true};if(-not $failed){throw 'Expected validation failure.'} }
# Fixed historical Chrome slots: never select or skip a branch using the CI clock.
$slot=$FlowSlot
$start=[DateTimeOffset]::Parse($slot)
$row=[pscustomobject]@{brand='Acer';mtm='Current';enabled=$true;productId='1';itemId='2';vendorItemId='3';url='https://www.coupang.com/vp/products/1?itemId=2&vendorItemId=3'}
$catalog=[pscustomobject]@{products=@($row)}
$w=[pscustomobject]@{version=1;browser='chrome';runId=('a'*32);scanSlot=$slot;startedAt=$start.ToString('o');targetCount=1;targets=@($row)}
Assert-ScanStartWitness $w $slot $catalog
if(Test-ChromeExitRecovery $null $null $true 2){throw 'Missing witness triggered recovery.'}
if(Test-ChromeExitRecovery $w $null $false 2){throw 'Unobserved Chrome triggered recovery.'}
if(Test-ChromeExitRecovery $w $null $true 1){throw 'One absent observation triggered recovery.'}
if(-not(Test-ChromeExitRecovery $w $null $true 2)){throw 'Proven exit failed to recover.'}
$completed=[pscustomobject]@{browser='chrome';runId=$w.runId;scanSlot=$slot;complete=$true}
if(Test-ChromeExitRecovery $w $completed $true 3){throw 'Already completed Chrome triggered recovery.'}
$wrong=$w | ConvertTo-Json -Depth 8 | ConvertFrom-Json;$wrong.scanSlot='2000-01-01T08:00+09:00';Must-Fail {Assert-ScanStartWitness $wrong $slot $catalog}
$wrong=$w | ConvertTo-Json -Depth 8 | ConvertFrom-Json;$wrong.targets+= $wrong.targets[0];$wrong.targetCount=2;Must-Fail {Assert-ScanStartWitness $wrong $slot $catalog}
$changed=[pscustomobject]@{products=@([pscustomobject]@{brand='Acer';mtm='Deleted';productId='4';itemId='5';vendorItemId='6'})}
Must-Fail {Assert-ScanStartWitness $w $slot $changed}
$receipt=[pscustomobject]@{state='started';scanSlot=$slot;runId=('b'*32);chromeRunId=$w.runId;reason='chrome-process-exit';triggeredAt=$start.AddMinutes(3).ToString('o');targets=@($row)}
$resultRow=$row | ConvertTo-Json | ConvertFrom-Json;$resultRow | Add-Member ok $true
$payload=[pscustomobject]@{browser='edge';complete=$true;scanSlot=$slot;runId=$receipt.runId;recovery=[pscustomobject]@{reason=$receipt.reason;chromeRunId=$w.runId};startedAt=$start.AddMinutes(4).ToString('o');targetCount=1;resultCount=1;results=@($resultRow)}
Assert-EdgeRecoveryResult $payload $receipt $receipt.targets
$payload.runId='c'*32;Must-Fail {Assert-EdgeRecoveryResult $payload $receipt $receipt.targets};$payload.runId=$receipt.runId
$payload.startedAt=$start.ToString('o');Must-Fail {Assert-EdgeRecoveryResult $payload $receipt $receipt.targets};$payload.startedAt=$start.AddMinutes(4).ToString('o')
$payload.results[0].ok=$false;Assert-EdgeRecoveryResult $payload $receipt $receipt.targets;$payload.results[0].ok=$true
$evidence=Get-ScanCollectionEvidence $payload
if ($evidence.browser -ne 'edge' -or $evidence.targetCount -ne 1 -or $evidence.PSObject.Properties['results']) {throw 'Public collection evidence is incorrect or contains raw results.'}
$importSource=Get-Content (Join-Path $PSScriptRoot 'import-extension-results.ps1') -Raw -Encoding UTF8
$textStart=$importSource.IndexOf('$text = @{');$textEnd=$importSource.IndexOf('function Read-Data($path)', $textStart)
function Decode-Utf8([string]$Value) {[Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($Value))}
. ([ScriptBlock]::Create($importSource.Substring($textStart,$textEnd-$textStart)))
if ($text.Route -notmatch 'Edge' -or @($text.Values | Where-Object {$_ -match 'Chrome'}).Count) {throw 'Edge collection is incorrectly labelled Chrome.'}
$temp=Join-Path ([IO.Path]::GetTempPath()) ('MPRecovery-'+[guid]::NewGuid().ToString('N'))
try {
  $folder=Join-Path $temp 'Downloads';New-Item -ItemType Directory $folder -Force | Out-Null
  $zero=[pscustomobject]@{browser='chrome';complete=$true;scanSlot=$slot;runId=('9'*32);targetCount=0;resultCount=0;results=@()}
  $zeroPath=Join-Path $folder 'latest-coupang-scan-empty.json';Write-ScanRecoveryJson $zeroPath $zero
  if(Get-SavedChromeResultPath $folder $slot){throw 'Unconfirmed empty Chrome catalog admitted.'}
  Write-ScanRecoveryJson (Join-Path $folder 'product-catalog.json') ([pscustomobject]@{products=@()})
  if((Get-SavedChromeResultPath $folder $slot) -cne $zeroPath){throw 'Confirmed empty Chrome production result was excluded.'}
  Write-ScanRecoveryJson (Join-Path $folder 'product-catalog.json') $catalog
  if(Get-SavedChromeResultPath $folder $slot){throw 'Empty Chrome result hid a nonempty catalog.'}
  Remove-Item $zeroPath -Force
  $path=Join-Path $temp 'reports\edge-recovery.json'
  Write-ScanRecoveryJson $path $receipt
  if(Get-EdgeRecoveryResultPath $temp $folder $slot){throw 'Pending recovery selected a late Chrome result.'}
  if(Get-EdgeRecoveryResultPath $temp $folder '2000-01-01T08:00+09:00'){throw 'Old recovery selected for another slot.'}
  $receipt.state='result-ready';Write-ScanRecoveryJson $path $receipt
  Write-ScanRecoveryJson (Join-Path $folder "edge-recovery-$($receipt.runId).json") $payload
  $selected=Get-EdgeRecoveryResultPath $temp $folder $slot
  if(-not $selected -or $selected -match 'latest-coupang'){throw 'Recovery file was not pinned.'}
  $receipt.state='failed';Write-ScanRecoveryJson $path $receipt;Must-Fail {Get-EdgeRecoveryResultPath $temp $folder $slot}
  Write-Host 'Process-exit evidence, completed scan exclusion, stale/duplicate/catalogue checks, Edge timing/identity/completeness and pinned publication selection passed.'
} finally {Remove-Item $temp -Recurse -Force -ErrorAction SilentlyContinue}

# Exercise the real watchdog -> Edge transport -> receipt -> importer selection
# with isolated profile/download files and fake process observations. Never close
# a real browser or navigate to Coupang in this regression test.
$temp=Join-Path ([IO.Path]::GetTempPath()) ('MPRecoveryFlow-'+[guid]::NewGuid().ToString('N'))
$originalProgramFiles=$env:ProgramFiles;$originalLocalAppData=$env:LOCALAPPDATA
$second=[pscustomobject]@{brand='Lenovo';mtm='Second';enabled=$true;productId='4';itemId='5';vendorItemId='6';url='https://www.coupang.com/vp/products/4?itemId=5&vendorItemId=6'}
$catalog.products+= $second;$w.targets+= $second;$w.targetCount=2
$global:RecoveryTestFolder=Join-Path $temp 'Downloads'
$global:RecoveryProcessChecks=0;$global:RecoveryLaunches=0;$global:RecoveryTestSlot=$slot;$global:RecoveryExpectedReason='chrome-process-exit'
function Get-Process {
  param($Id,[string]$Name,[string]$ErrorAction)
  if ($Id) {return [pscustomobject]@{SessionId=1}}
  $global:RecoveryProcessChecks++
  if ($global:RecoveryProcessChecks -eq 1) {[pscustomobject]@{SessionId=1;ProcessName='chrome'}}
}
function Start-Sleep { param([int]$Seconds) }
function Start-Process {
  param([string]$FilePath,[string[]]$ArgumentList)
  if ($FilePath -match 'chrome\.exe$') {
    if(($ArgumentList -join ' ') -notmatch '--profile-directory="Default"'){throw 'Chrome scanner profile is not pinned.'}
    Write-ScanRecoveryJson (Join-Path $global:RecoveryTestFolder 'scan-start.json') $w
    return
  }
  if ($FilePath -notmatch 'msedge\.exe$') {throw 'Unexpected test process.'}
  $global:RecoveryLaunches++
  $url=@($ArgumentList | Where-Object {$_ -match '^chrome-extension://'})[0]
  if (-not $url) {throw 'Missing Edge extension handoff URL.'}
  $query=@{}
  foreach ($pair in ([uri]$url).Query.TrimStart('?').Split('&')) {
    $fields=$pair.Split('=',2);$query[$fields[0]]=[uri]::UnescapeDataString($fields[1])
  }
  $transport=Read-ScanRecoveryJson (Join-Path $env:ProgramFiles 'chrome-extension\runtime\edge-request.json');$sent=@($transport.products);$context=$transport.recovery
  if ($query.slot -cne $slot -or $sent.Count -ne 2 -or $context.reason -ne $global:RecoveryExpectedReason) {throw 'Wrong handoff context.'}
  foreach ($product in $sent) {$product | Add-Member ok $true -Force}
  $edgePayload=[pscustomobject]@{browser='edge';complete=$true;scanSlot=$query.slot;runId=$context.runId;recovery=$context;
    completedAt=[DateTimeOffset]::Parse($context.triggeredAt).AddMilliseconds(2).ToString('o');startedAt=[DateTimeOffset]::Parse($context.triggeredAt).AddMilliseconds(1).ToString('o');targetCount=$sent.Count;resultCount=$sent.Count;results=$sent}
  # Simulate a late Chrome result during Edge work; it must not be selected.
  Write-ScanRecoveryJson (Join-Path $global:RecoveryTestFolder 'latest-coupang-scan.json') ([pscustomobject]@{browser='chrome';runId=$w.runId;scanSlot=$slot;complete=$true})
  Write-ScanRecoveryJson (Join-Path $global:RecoveryTestFolder "edge-recovery-$($context.runId).json") $edgePayload
}
try {
  $env:ProgramFiles=$temp;$env:LOCALAPPDATA=$temp
  New-Item -ItemType Directory (Join-Path $temp 'chrome-extension') -Force|Out-Null
  Copy-Item (Join-Path $PSScriptRoot '..\chrome-extension\scan-policy.js') (Join-Path $temp 'chrome-extension\scan-policy.js')
  $scripts=Join-Path $temp 'scripts'
  New-Item -ItemType Directory $scripts,$global:RecoveryTestFolder -Force | Out-Null
  foreach ($name in @('scan-recovery.ps1','brand-lifecycle.ps1','browser-profile.ps1','hidden-powershell.ps1')) {Copy-Item (Join-Path $PSScriptRoot $name) $scripts}
  $edgeSource=Get-Content (Join-Path $PSScriptRoot 'edge-fallback.ps1') -Raw -Encoding UTF8
  $edgeSource=$edgeSource.Replace("`$resultFolder = Join-Path ([Environment]::GetFolderPath('UserProfile')) 'Downloads\MarketPulse'",' $resultFolder=$global:RecoveryTestFolder')
  $edgeSource=$edgeSource.Replace('[DateTimeOffset]::UtcNow',"([DateTimeOffset]::Parse('$($start.AddMinutes(30).ToString('o'))'))")
  $edgeSource=$edgeSource.Replace('$slot=Get-ScanRecoverySlot','$slot=$global:RecoveryTestSlot').Replace('(Get-ScanRecoverySlot)','($global:RecoveryTestSlot)')
  $edgeSource | Set-Content (Join-Path $scripts 'edge-fallback.ps1') -Encoding UTF8
  'function Assert-SharedPriceCooldown {}'|Set-Content (Join-Path $scripts 'price-cooldown.ps1') -Encoding UTF8
  $watchSource=Get-Content (Join-Path $PSScriptRoot 'run-scheduled-scan.ps1') -Raw -Encoding UTF8
  $watchSource=$watchSource.Replace("`$folder=Join-Path ([Environment]::GetFolderPath('UserProfile')) 'Downloads\MarketPulse'",'$folder=$global:RecoveryTestFolder')
  $watchSource=$watchSource.Replace('[DateTimeOffset]::UtcNow',"([DateTimeOffset]::Parse('$($start.AddMinutes(30).ToString('o'))'))").Replace('[DateTime]::UtcNow',"([DateTimeOffset]::Parse('$($start.AddMinutes(30).ToString('o'))').UtcDateTime)")
  $watchSource=$watchSource.Replace('$slot=Get-ScanRecoverySlot','$slot=$global:RecoveryTestSlot').Replace('if (-not $slot -or ([DateTimeOffset]::UtcNow-[DateTimeOffset]::Parse($slot)).TotalMinutes -gt 75) { exit 0 }','if (-not $slot) { exit 0 }')
  $watchSource | Set-Content (Join-Path $scripts 'run-scheduled-scan.ps1') -Encoding UTF8
  foreach ($exe in @('Google\Chrome\Application\chrome.exe','Microsoft\Edge\Application\msedge.exe')) {
    $path=Join-Path $temp $exe;New-Item -ItemType Directory (Split-Path $path) -Force | Out-Null;New-Item -ItemType File $path | Out-Null
  }
  $chromeProfile=Join-Path $temp 'Google\Chrome\User Data\Default';New-Item -ItemType Directory $chromeProfile -Force|Out-Null
  @{extensions=@{settings=@{('a'*32)=@{path=(Join-Path $temp 'chrome-extension')}}}}|ConvertTo-Json -Depth 8|Set-Content (Join-Path $chromeProfile 'Secure Preferences') -Encoding UTF8
  $profile=Join-Path $temp 'Microsoft\Edge\User Data\Default';New-Item -ItemType Directory $profile -Force | Out-Null
  @{extensions=@{settings=@{('a'*32)=@{path=(Join-Path $temp 'chrome-extension')}}}} | ConvertTo-Json -Depth 8 | Set-Content (Join-Path $profile 'Secure Preferences') -Encoding UTF8
  Write-ScanRecoveryJson (Join-Path $global:RecoveryTestFolder 'product-catalog.json') $catalog
  if ($true) {
    & (Join-Path $scripts 'run-scheduled-scan.ps1') -RepoPath $temp
    $receipt=Read-ScanRecoveryJson (Join-Path $temp 'reports\edge-recovery.json')
    if ($global:RecoveryLaunches -ne 1 -or $receipt.state -ne 'result-ready' -or $receipt.processObservation.absentChecks -ne 2) {Get-Content (Join-Path $temp 'reports\scan-watchdog.log') -ErrorAction SilentlyContinue;throw 'Watchdog did not produce exactly one proven full recollection.'}
    $selected=Get-EdgeRecoveryResultPath $temp $global:RecoveryTestFolder $slot
    if ($selected -match 'latest-coupang' -or -not $selected) {throw 'Late Chrome result overrode the Edge result.'}
    Write-Host 'Isolated watchdog -> Edge launch -> full collection -> pinned receipt -> upload selection passed; no live browser was touched.'
    # Replay the new save-error branch through the real handoff with the same isolated transport.
    Remove-Item (Join-Path $temp 'reports\edge-recovery.json'),(Join-Path $global:RecoveryTestFolder 'latest-coupang-scan.json') -Force
    $proofNow=$start.AddMinutes(30);$proofEnd=$proofNow.AddHours(2)
    # Advance only the copied module's clock. Real production files are untouched.
    & {
      $saveProof=[pscustomobject]@{version=1;browser='chrome';reason='file-save-error';error='FILE_ACCESS_DENIED';saveAttempts=2;stage='edge-ready';chromeRetries=1;scanSlot=$slot;runId=('c'*32);firstStartedAt=$proofNow.ToString('o');startedAt=$proofNow.ToString('o');completedAt=$proofNow.ToString('o');deadlineAt=$proofEnd.ToString('o');extensionVersion='1.9.39';targetCount=2;targets=@($w.targets)}
      Write-ScanRecoveryJson (Join-Path $global:RecoveryTestFolder ('scan-save-recovery-'+('c'*32)+'.json')) $saveProof
      $global:RecoveryExpectedReason='file-save-error'
      $handoffSource=Get-Content (Join-Path $scripts 'scan-recovery.ps1') -Raw -Encoding UTF8
      $handoffSource=$handoffSource.Replace('[DateTimeOffset]::UtcNow',"([DateTimeOffset]::Parse('$($proofNow.ToString('o'))'))")
      $handoffPath=Join-Path $scripts 'scan-recovery.ps1'
      $handoffSource | Set-Content -LiteralPath $handoffPath -Encoding UTF8
      # File-backed loading preserves PSScriptRoot for policy AND Edge paths.
      . $handoffPath
      if ((Get-PrimaryScanBrowser $slot) -cne 'chrome') {throw 'File-backed shared routing policy was not loaded.'}
      Invoke-ScanSaveRecovery $temp $global:RecoveryTestFolder $slot
      $savedReceipt=Read-ScanRecoveryJson (Join-Path $temp 'reports\edge-recovery.json')
      if ($global:RecoveryLaunches -ne 2 -or $savedReceipt.reason -ne 'file-save-error' -or $savedReceipt.state -ne 'result-ready') {throw 'Confirmed save failure did not produce one full Edge recovery.'}
      Remove-Item (Join-Path $global:RecoveryTestFolder 'latest-coupang-scan.json') -Force
      Invoke-ScanSaveRecovery $temp $global:RecoveryTestFolder $slot
      if ($global:RecoveryLaunches -ne 2) {throw 'A second monitor duplicated the save-error Edge handoff.'}
      Write-Host 'Save-error proof -> one Edge transport -> full result -> receipt deduplication passed.'
    }

  }
} finally {
  $env:ProgramFiles=$originalProgramFiles;$env:LOCALAPPDATA=$originalLocalAppData
  Remove-Item Function:\Get-Process,Function:\Start-Process,Function:\Start-Sleep -ErrorAction SilentlyContinue
  Remove-Variable RecoveryTestFolder,RecoveryProcessChecks,RecoveryLaunches,RecoveryTestSlot,RecoveryExpectedReason -Scope Global -ErrorAction SilentlyContinue
  Remove-Item $temp -Recurse -Force -ErrorAction SilentlyContinue
}

# File-save failures are a distinct, proved branch with one consumed Chrome retry.
$catalog=[pscustomobject]@{products=@($row)}
$saveNow=$start.AddMinutes(45)
$saveFailure=[pscustomobject]@{version=1;browser='chrome';reason='file-save-error';error='FILE_ACCESS_DENIED';saveAttempts=2;stage='edge-ready';chromeRetries=1;scanSlot=$slot;runId=('c'*32);firstStartedAt=$start.ToString('o');startedAt=$start.AddMinutes(20).ToString('o');completedAt=$start.AddMinutes(40).ToString('o');deadlineAt=$start.AddHours(2).ToString('o');targetCount=1;targets=@($row)}
Assert-ScanSaveFailure $saveFailure $slot $catalog $saveNow
foreach ($change in @(@{field='chromeRetries';value=0},@{field='stage';value='chrome-retry-queued'},@{field='error';value='NETWORK_FAILED'},@{field='saveAttempts';value=1},@{field='targetCount';value=2},@{field='scanSlot';value='2000-01-01T08:00+09:00'})) {
  $bad=$saveFailure | ConvertTo-Json -Depth 8 | ConvertFrom-Json;$bad.($change.field)=$change.value
  Must-Fail {Assert-ScanSaveFailure $bad $slot $catalog $saveNow}
}
Must-Fail {Assert-ScanSaveFailure $saveFailure $slot $catalog $start.AddHours(2)}
$bad=$saveFailure | ConvertTo-Json -Depth 8 | ConvertFrom-Json;$bad.deadlineAt=$start.AddHours(3).ToString('o');Must-Fail {Assert-ScanSaveFailure $bad $slot $catalog $saveNow}
$bad=$saveFailure | ConvertTo-Json -Depth 8 | ConvertFrom-Json;$bad.targets[0].url='https://evil.example/vp/products/1';Must-Fail {Assert-ScanSaveFailure $bad $slot $catalog $saveNow}
$temp=Join-Path ([IO.Path]::GetTempPath()) ('MPSave-'+[guid]::NewGuid().ToString('N'))
try {
  New-Item $temp -ItemType Directory -Force | Out-Null
  $normal=Join-Path $temp 'latest-coupang-scan.json';$unique=Join-Path $temp ('latest-coupang-scan-'+('a'*32)+'.json')
  $chrome=[pscustomobject]@{browser='chrome';complete=$true;scanSlot=$slot;runId=('a'*32);targetCount=1;resultCount=1;results=@($row)}
  Write-ScanRecoveryJson $normal ([pscustomobject]@{browser='chrome';complete=$true;scanSlot='old'})
  Write-ScanRecoveryJson $unique $chrome
  if ((Get-SavedChromeResultPath $temp $slot) -cne $unique) {throw 'Unique saved Chrome result was not selected.'}
  if (Get-SavedChromeResultPath $temp 'different') {throw 'Another slot was selected.'}
  Write-ScanRecoveryJson $normal ([pscustomobject]@{browser='chrome';complete=$true;scanSlot=$slot;runId=('b'*32);targetCount=2;resultCount=2;results=@($row)})
  (Get-Item $normal).LastWriteTimeUtc=[DateTime]::UtcNow.AddSeconds(1)
  if ((Get-SavedChromeResultPath $temp $slot) -cne $unique) {throw 'Invalid completed-looking JSON overrode the full result.'}
  $edgeSaved=Join-Path $temp ('edge-recovery-'+('b'*32)+'-saved.json');Write-ScanRecoveryJson $edgeSaved @{}
  if ((Get-SavedEdgeRunPath $temp ('b'*32)) -cne $edgeSaved) {throw 'Unique Edge save retry was not selected.'}
} finally {Remove-Item $temp -Recurse -Force}
Write-Host 'Save-error proof, dates, budget, exact catalogue and unique result selection passed.'

# Explicit inactive-worker evidence: valid proof and independent rejection boundaries.
$workerSlot='2026-10-30T08:00+09:00'
$workerStart=[DateTimeOffset]::Parse($workerSlot)
$workerWitness=[pscustomobject]@{version=1;browser='chrome';runId=('d'*32);scanSlot=$workerSlot;startedAt=$workerStart.ToString('o');deadlineAt=$workerStart.AddHours(2).ToString('o');extensionVersion='1.9.59';targetCount=1;targets=@($row)}
$workerProof=[pscustomobject]@{version=1;browser='chrome';status='interrupted';reason='chrome-worker-interrupted';running=$false;primaryFrozen=$true;nonce=('e'*32);scanSlot=$workerSlot;runId=$workerWitness.runId;startedAt=$workerWitness.startedAt;deadlineAt=$workerWitness.deadlineAt;workerVersion='1.9.59';total=1;completed=0;observedAt=$workerStart.AddMinutes(2).ToString('o');progressUpdatedAt=$workerStart.AddMinutes(1).ToString('o')}
Assert-ChromeWorkerFailure $workerProof $workerSlot ([pscustomobject]@{products=@($row)}) $workerWitness $workerStart.AddMinutes(2)
foreach($field in @('running','primaryFrozen','runId','scanSlot','deadlineAt','status','workerVersion','nonce','observedAt')){
 $bad=$workerProof|ConvertTo-Json|ConvertFrom-Json
 switch($field){'running'{$bad.running=$true};'primaryFrozen'{$bad.primaryFrozen=$false};'runId'{$bad.runId='f'*32};'scanSlot'{$bad.scanSlot='2026-10-30T16:00+09:00'};'deadlineAt'{$bad.deadlineAt=$workerStart.AddHours(3).ToString('o')};'status'{$bad.status='running'};'workerVersion'{$bad.workerVersion='1.9.58'};'nonce'{$bad.nonce='invalid'};'observedAt'{$bad.observedAt=$workerStart.AddMinutes(-1).ToString('o')}}
 Must-Fail {Assert-ChromeWorkerFailure $bad $workerSlot ([pscustomobject]@{products=@($row)}) $workerWitness $workerStart.AddMinutes(2)}
}
Write-Host 'Explicit Chrome worker proof accepted; busy/unfrozen/mismatched/stale/version/nonce/deadline evidence refused.'
