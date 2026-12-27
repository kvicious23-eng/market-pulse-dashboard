. (Join-Path $PSScriptRoot 'blue-retry-policy.ps1')
# Queue after the FIRST full Edge publication. Git push, Pages deployment and
# ten-minute delay are distinct gates. This module never starts collection.
function Get-BlueRecoveryQueuePath([string]$RepoPath,$Base) {
  if($Base.runId -cnotmatch '^[a-f0-9]{32}$'){throw 'Invalid blue recovery source run.'}
  Join-Path $RepoPath ('reports\blue-recovery-'+(Get-ScanSlotKey $Base.scanSlot)+'-'+$Base.runId+'.json')
}
function Read-BlueMarketData([string]$Text) {
  ($Text.TrimStart([char]0xFEFF) -replace '^\s*window\.MARKET_DATA\s*=\s*','' -replace ';\s*$','')|ConvertFrom-Json
}
function Get-BluePublicationState($Base,$Catalog,[string]$RepoPath,[switch]$Remote,[string[]]$AllowedRunIds=@()) {
  if(-not $AllowedRunIds.Count){$AllowedRunIds=@($Base.runId)}
  $all=@();$blue=@()
  foreach($brand in @($Catalog.products|Where-Object {$_.enabled -ne $false}|ForEach-Object {$_.brand}|Sort-Object -Unique)) {
    $slug=([string]$brand).ToLowerInvariant() -replace '[^\p{L}\p{N}]+','-';$slug=$slug.Trim('-')
    if($Remote) {
      $url='https://kvicious23-eng.github.io/market-pulse-dashboard/brand/'+$slug+'/market-data.js?blue-recovery='+$Base.runId
      $raw=(Invoke-WebRequest -Uri $url -UseBasicParsing -TimeoutSec 20).Content
    } else {$raw=Get-Content (Join-Path $RepoPath ('brand\'+$slug+'\market-data.js')) -Raw -Encoding UTF8}
    $data=Read-BlueMarketData $raw
    if($data.meta.collectionEvidence.runId -cnotin $AllowedRunIds) {
      if([DateTimeOffset]::Parse($data.meta.snapshotAt) -lt [DateTimeOffset]::Parse($Base.scannedAt)){throw 'blue-publication-not-visible'}
      throw 'blue-publication-superseded'
    }
    if($data.meta.collectionEvidence.scanSlot -cne $Base.scanSlot){throw 'blue-publication-superseded'}
    if(([string]$data.meta.brand).Trim() -and ([string]$data.meta.brand).Trim() -cne ([string]$brand).Trim()){throw 'blue-publication-brand-mismatch'}
    foreach($product in @($data.products)) {
      # Public rows inherit their brand from meta/file; unlike scan rows they
      # intentionally do not carry a redundant brand property.
      $all+=[pscustomobject]@{brand=$brand;mtm=$product.mtm;productId=$product.productId;itemId=$product.itemId;vendorItemId=$product.vendorItemId}
      $mine=@($product.offers|Where-Object {$_.role -eq 'mine'})
      if($mine.Count -ne 1){throw 'blue-publication-invalid-offer'}
      if($mine[0].collectionStatus -eq 'review-needed' -or $mine[0].cardBenefitStatus -eq 'review-needed'){$blue+=[string]$product.itemId}
    }
  }
  Assert-ScanCatalog $Catalog $all
  [pscustomobject]@{blueItemIds=@($blue|Sort-Object -Unique);total=$all.Count}
}
function Assert-BlueRecoveryQueue($Queue,$Base) {
  if($Queue.activeAttempt -and $Queue.activeAttempt -notin @(1,2)){throw 'Invalid recovery attempt number.'}
  if(-not $Queue -or $Queue.version -ne 1 -or $Queue.sourceRunId -cne $Base.runId -or $Queue.scanSlot -cne $Base.scanSlot -or
    $Queue.initialCommit -cnotmatch '^[a-f0-9]{40}$' -or $Queue.sourceHash -cnotmatch '^[a-f0-9]{64}$' -or
    -not @($Queue.targetItemIds).Count -or @($Queue.targetItemIds|Sort-Object -Unique).Count -ne @($Queue.targetItemIds).Count -or
    -not $Queue.firstPublishedAt -or ([DateTimeOffset]::Parse($Queue.notBefore)-[DateTimeOffset]::Parse($Queue.firstPublishedAt)).TotalSeconds -ne 600) {throw 'Unverified first publication or ten-minute interval.'}
  if([DateTimeOffset]::Parse($Queue.firstPublishedAt) -lt [DateTimeOffset]::Parse($Base.completedAt)){throw 'First deployment predates its full Edge source.'}
  $ids=@($Base.results|ForEach-Object {[string]$_.itemId})
  if(@($Queue.targetItemIds|Where-Object {$_ -cnotin $ids}).Count){throw 'Queued recovery targets outside the first full Edge scan.'}
  if($Base.edgeAccessStop -or @($Base.results|Where-Object {$_.accessPolicyDeferred -eq $true -and [string]$_.itemId -cin @($Queue.targetItemIds)}).Count){throw 'Same-slot retry blocked by Edge access disposition.'}
}
function Add-BlueRecoveryQueue($Payload,[string]$SourcePath,[string]$RepoPath,[string]$Folder) {
  if(-not(Test-ModelEdgeEnabled $Payload)){return}
  $catalog=Read-ScanRecoveryJson (Join-Path $Folder 'product-catalog.json')
  Assert-ModelEdgeBase $Payload $catalog $Payload.scanSlot
  $receipt=Read-ScanRecoveryJson (Get-EdgeReceiptPath $RepoPath $Payload.scanSlot)
  Assert-EdgeRecoveryResult $Payload $receipt @($receipt.targets)
  $path=Get-BlueRecoveryQueuePath $RepoPath $Payload
  $state=Get-BluePublicationState $Payload $catalog $RepoPath
  # An explicit site stop is not a reason to switch route/browser or retry
  # in the same slot. Preserve blue ledger status and the next normal slot.
  if($Payload.edgeAccessStop){Write-Host 'Edge site-access stop: automatic same-slot Blue visits deferred.';return}
  $deferredIds=@($Payload.results|Where-Object {$_.accessPolicyDeferred -eq $true -or $_.notAttempted -eq $true}|ForEach-Object {[string]$_.itemId})
  $state.blueItemIds=@($state.blueItemIds|Where-Object {$_ -cnotin $deferredIds})
  if(-not $state.blueItemIds.Count){return}
  $prior=Read-ScanRecoveryJson $path
  if($prior){if($prior.sourceRunId -cne $Payload.runId){throw 'Blue queue source changed.'};return}
  $budget=Read-ScanRecoveryJson (Join-Path $RepoPath 'reports\scheduled-upload-budget.json')
  if(-not $budget -or [DateTimeOffset]::Parse($budget.scanSlot) -ne [DateTimeOffset]::Parse($Payload.scanSlot)){throw 'Original slot upload budget is missing.'}
  $git=Invoke-MarketPulseGit -RepoPath $RepoPath -Arguments @('rev-parse','HEAD')
  $commit=[string]@($git.Output)[0]
  if($git.Code -ne 0 -or $commit -cnotmatch '^[a-f0-9]{40}$'){throw 'Cannot identify first publication commit.'}
  $paths=Get-ModelEdgePaths $RepoPath $Payload
  $tmp=$paths.source+'.tmp';Copy-Item -LiteralPath $SourcePath -Destination $tmp;Move-Item -LiteralPath $tmp -Destination $paths.source -Force
  $queue=[pscustomobject]@{version=1;state='waiting-deployment';scanSlot=$Payload.scanSlot;sourceRunId=$Payload.runId;sourceHash=(Get-FileHash $paths.source -Algorithm SHA256).Hash.ToLowerInvariant();
    initialCommit=$commit;createdAt=[DateTimeOffset]::UtcNow.ToString('o');targetItemIds=@($state.blueItemIds);firstPublishedAt=$null;notBefore=$null;nextCheckAt=$null;
    publicationDeadline=$budget.deadlineAt;lastError=$null;finalCommit=$null;finalPublishedAt=$null;activeAttempt=1;maxAttempts=if([version]$Payload.extensionVersion -ge [version]'1.9.54'){2}else{1}}
  Write-ModelEdgeJson $path $queue
  Write-Host "Blue retry queued AFTER first upload: run=$($Payload.runId); models=$($state.blueItemIds.Count); waiting for Pages success + 10 minutes."
}
# One bounded unauthenticated request budget for all deployment lookups in
# the minute poll. Its mutex serializes updates; it never grants publication.
function Invoke-MarketPulseDeploymentApi([string]$Uri,[hashtable]$Headers,[int]$TimeoutSec=20){
 $state=$null;$path=$null
 if($script:MarketPulseDeploymentApiRepo){
  $path=Join-Path $script:MarketPulseDeploymentApiRepo 'reports\deployment-api-budget.json'
  $state=Read-ScanRecoveryJson $path
  if((Test-Path $path) -and (-not $state -or $state.version -ne 1)){throw 'deployment-api-budget-invalid'}
  if(-not $state){$state=[pscustomobject]@{version=1;requests=@();cooldownUntil=$null;lastHttpStatus=$null}}
  $now=[DateTimeOffset]::UtcNow
  if($state.cooldownUntil -and $now -lt [DateTimeOffset]::Parse($state.cooldownUntil)){throw 'deployment-api-cooldown'}
  $state.requests=@($state.requests|Where-Object {$_ -and [DateTimeOffset]::Parse($_) -gt $now.AddHours(-1)})
  if($state.requests.Count -ge 36){throw 'deployment-api-local-rate-limit'}
  # Charge even failed requests, before touching the public API.
  $state.requests+=@($now.ToString('o'));$state.cooldownUntil=$null
  Write-ScanRecoveryJson $path $state
 }
 try{return Invoke-RestMethod -Uri $Uri -Headers $Headers -TimeoutSec $TimeoutSec}
 catch{
  $response=$_.Exception.Response
  $status=if($response){[int]$response.StatusCode}else{0}
  if($state -and $status -in @(403,429)){
   $now=[DateTimeOffset]::UtcNow;$until=$now.AddMinutes(15)
   try{
    $seconds=0
    if([int]::TryParse([string]$response.Headers['Retry-After'],[ref]$seconds) -and $seconds -gt 0){$until=$now.AddSeconds($seconds)}
    $reset=0L
    if([string]$response.Headers['X-RateLimit-Remaining'] -eq '0' -and [long]::TryParse([string]$response.Headers['X-RateLimit-Reset'],[ref]$reset)){
     $resetAt=[DateTimeOffset]::FromUnixTimeSeconds($reset).AddSeconds(5);if($resetAt -gt $until){$until=$resetAt}
    }
   }catch{}
   $state.cooldownUntil=$until.ToString('o');$state.lastHttpStatus=$status;Write-ScanRecoveryJson $path $state
  }
  if($status){throw ('deployment-api-http-'+$status)}
  throw 'deployment-api-request-failed'
 }
}
function Write-MarketPulseDeploymentObservation([string]$Commit,[string]$State,$Run,$At=$null){
 if(-not $script:MarketPulseDeploymentApiRepo){return}
 $path=Join-Path $script:MarketPulseDeploymentApiRepo ('reports\deployment-observation-'+$Commit+'.json')
 # Evidence is local diagnostic state only. Never let a diagnostic write failure
 # mint a success or prevent the independently verified recovery gate.
 try{
  Write-ScanRecoveryJson $path ([pscustomobject]@{version=1;commit=$Commit;state=$State;runId=$(if($Run){[string]$Run.id}else{$null});conclusion=$(if($Run){$Run.conclusion}else{$null});confirmedAt=$At;checkedAt=[DateTimeOffset]::UtcNow.ToString('o')})
 }catch{Write-MarketPulseOperationLog (Join-Path $script:MarketPulseDeploymentApiRepo 'reports\blue-recovery.log') 'Deployment observation write failed.'}
}
function Get-BlueDeploymentSuccess([string]$Commit) {
  if($Commit -cnotmatch '^[a-f0-9]{40}$'){throw 'Invalid deployment commit.'}
  $root='https://api.github.com/repos/kvicious23-eng/market-pulse-dashboard'
  $headers=@{'User-Agent'='MarketPulse-Local-BlueRecovery';Accept='application/vnd.github+json'}
  $runs=Invoke-MarketPulseDeploymentApi -Uri ($root+'/actions/runs?head_sha='+$Commit+'&per_page=10') -Headers $headers -TimeoutSec 20
  $matching=@($runs.workflow_runs|Where-Object {$_.head_sha -ceq $Commit -and $_.name -eq 'Market Pulse Update' -and $_.head_branch -ceq 'main' -and $_.event -cin @('push','workflow_dispatch')})
  foreach($run in @($matching|Where-Object {$_.conclusion -eq 'success'})) {
    $jobs=Invoke-MarketPulseDeploymentApi -Uri ($root+'/actions/runs/'+$run.id+'/jobs?per_page=100') -Headers $headers -TimeoutSec 20
    $deploy=@($jobs.jobs|Where-Object {$_.name -eq 'deploy' -and $_.conclusion -eq 'success'})
    if($deploy.Count -eq 1 -and @($jobs.jobs|Where-Object {$_.name -cin @('update','windows_history') -and $_.conclusion -eq 'success'}).Count -eq 2) {
      $at=([DateTimeOffset]::Parse($deploy[0].completed_at)).ToString('o')
      Write-MarketPulseDeploymentObservation $Commit 'pages-verified-by-workflow' $run $at
      return [pscustomobject]@{at=$at;runId=[string]$run.id}
    }
  }
  $latest=$matching|Select-Object -First 1
  $state=if(-not $latest){'workflow-not-found'}elseif($latest.status -ne 'completed'){'workflow-pending'}elseif($latest.conclusion -eq 'success'){'workflow-proof-missing'}else{'workflow-'+$latest.conclusion}
  Write-MarketPulseDeploymentObservation $Commit $state $latest
  return $null
}
# Keep push receipts separate from deployment proof. Never re-import a pushed
# result because CI failed; failure is observable and requires diagnosis.
function Observe-ScheduledPublication([string]$RepoPath){
 $budget=Read-ScanRecoveryJson (Join-Path $RepoPath 'reports\scheduled-upload-budget.json')
 $supplier=Read-ScanRecoveryJson (Join-Path $RepoPath 'reports\supplier-daily-queue.json')
 $commits=@($budget.publicationReceipt.commit,$supplier.publicationCommit)|Where-Object {$_ -cmatch '^[a-f0-9]{40}$'}|Select-Object -Unique
 foreach($commit in $commits){
  $path=Join-Path $RepoPath ('reports\deployment-observation-'+$commit+'.json')
  $prior=Read-ScanRecoveryJson $path
  if($prior -and $prior.state -eq 'pages-verified-by-workflow'){continue}
  if($prior -and [DateTimeOffset]::UtcNow -lt ([DateTimeOffset]::Parse($prior.checkedAt)).AddMinutes(10)){continue}
  try{[void](Get-BlueDeploymentSuccess $commit)}
  catch{Write-MarketPulseDeploymentObservation $commit 'verification-unavailable' $null;Write-MarketPulseOperationLog (Join-Path $RepoPath 'reports\blue-recovery.log') ('Deployment verification deferred: '+$_.Exception.Message)}
  break
 }
}
function Assert-BlueRecoveryCurrentPublication($Payload,[string]$RepoPath) {
  $paths=Get-ModelEdgePaths $RepoPath ([pscustomobject]@{scanSlot=$Payload.scanSlot;runId=$Payload.modelRecovery.sourceRunId})
  $base=Read-ScanRecoveryJson $paths.source
  $folder=Join-Path ([Environment]::GetFolderPath('UserProfile')) 'Downloads\MarketPulse'
  $catalog=Read-ScanRecoveryJson (Join-Path $folder 'product-catalog.json')
  $allowed=@($base.runId,$Payload.runId)
  if($Payload.modelRecovery.attemptCount -eq 2){$allowed+= (Read-ScanRecoveryJson $paths.merged).runId}
  [void](Get-BluePublicationState $base $catalog $RepoPath -AllowedRunIds $allowed)
}

function Resolve-BluePublicationResult([string]$BasePath,[string]$Slot,[string]$Folder,[string]$RepoPath) {
  $base=Read-ScanRecoveryJson $BasePath
  if(-not(Test-ModelEdgeEnabled $base)){return $BasePath}
  $q=Read-ScanRecoveryJson (Get-BlueRecoveryQueuePath $RepoPath $base)
  if($q) {
    foreach($attempt in @(2,1)) {
      if($attempt -eq 2 -and $q.activeAttempt -ne 2){continue}
      $paths=Get-ModelEdgePaths $RepoPath $base $attempt;$m=Read-ScanRecoveryJson $paths.merged
      if($m -and $m.modelRecovery.recovered -gt 0 -and ($attempt -eq 1 -or @($m.modelRecovery.newlyRecoveredItemIds).Count -gt 0)){
        Assert-ModelEdgeComposite $m $Slot $Folder $RepoPath;return $paths.merged
      }
    }
  }
  return $BasePath
}

function Save-BlueRecoveryFinalCommit($Payload,[string]$RepoPath) {
  if(-not $Payload.modelRecovery){return}
  $base=[pscustomobject]@{scanSlot=$Payload.scanSlot;runId=$Payload.modelRecovery.sourceRunId}
  $path=Get-BlueRecoveryQueuePath $RepoPath $base;$q=Read-ScanRecoveryJson $path
  $payloadAttempt=if($Payload.modelRecovery.attemptCount -eq 2){2}else{1}
  $activeAttempt=if($q.activeAttempt -eq 2){2}else{1}
  if($payloadAttempt -lt $activeAttempt){return}
  if($q.lastFinalRunId -ceq $Payload.runId -and $q.finalCommit -and $q.state -cin @('complete','partial','deferred')){return}
  $git=Invoke-MarketPulseGit -RepoPath $RepoPath -Arguments @('rev-parse','HEAD')
  $commit=[string]@($git.Output)[0]
  if($git.Code -ne 0 -or $commit -cnotmatch '^[a-f0-9]{40}$'){throw 'Cannot pin final recovery publication commit.'}
  $q|Add-Member lastFinalRunId $Payload.runId -Force
  $q.finalCommit=$commit;$q.state='final-uploaded';Write-ModelEdgeJson $path $q
}

