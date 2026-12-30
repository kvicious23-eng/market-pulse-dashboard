# Competitor queues share the original slot budget. No primary price file is consumed or overwritten here.
function Get-CompetitorQueuePath([string]$RepoPath,[string]$Slot){Join-Path $RepoPath ('reports\competitor-phase-'+(Get-ScanSlotKey $Slot)+'.json')}
function Invoke-CompetitorData([string]$RepoPath,[string]$Mode,[string]$CatalogPath,[string]$QueuePath='',[string]$ResultPath=''){
 $args=@((Join-Path $RepoPath 'scripts\competitor-data.mjs'),$Mode,$RepoPath,$CatalogPath)
 if($QueuePath){$args+=@($QueuePath,$ResultPath)}
 $priorErrorPreference=$ErrorActionPreference
 try{$ErrorActionPreference='Continue';$output=& node @args 2>&1;$code=$LASTEXITCODE}finally{$ErrorActionPreference=$priorErrorPreference}
 if($code){if($Mode -eq 'verify-source' -and ($output -join "`n") -match 'Competitor publication superseded'){throw 'Competitor publication superseded'};throw 'Competitor data validation/update failed'}
 if($Mode -eq 'plan'){return ($output -join "`n"|ConvertFrom-Json)}
}
# Only a complete, exact active-catalog set of actually attempted access-check
# results may block the competitor Edge lane. Archived and unattempted rows are
# never counted; do not infer this condition from a number or partial result.
function Test-AllOwnAccessCheck($Payload,$Catalog){
 if(-not $Payload -or -not $Catalog -or $Payload.complete -ne $true){return $false}
 $active=@($Catalog.products|Where-Object {$_.enabled -ne $false})
 $rows=@($Payload.results)
 if(-not $active.Count -or $rows.Count -ne $active.Count -or $Payload.targetCount -ne $active.Count -or $Payload.resultCount -ne $active.Count){return $false}
 $seen=@{}
 foreach($target in $active){
  $id=[string]$target.itemId
  if($id -cnotmatch '^\d+$' -or $seen.ContainsKey($id)){return $false};$seen[$id]=$true
  $matches=@($rows|Where-Object {[string]$_.itemId -ceq $id})
  if($matches.Count -ne 1){return $false}
  $r=$matches[0]
  if($r.ok -ne $false -or $r.reason -cne 'access-check' -or $r.notAttempted -eq $true -or -not $r.checkedAt){return $false}
  foreach($k in @('brand','mtm','productId','itemId','vendorItemId','url')){
   if(-not [string]$target.$k -or [string]$r.$k -cne [string]$target.$k){return $false}
  }
  $at=[DateTimeOffset]::MinValue
  if(-not [DateTimeOffset]::TryParse([string]$r.checkedAt,[ref]$at)){return $false}
 }
 return $true
}
function Add-CompetitorPhase($Payload,[string]$RepoPath,[string]$Folder){
 if(-not $Payload.scanSlot -or [version]$Payload.extensionVersion -lt [version]'1.9.66'){return}
 if(-not (Test-CompetitorScanDue $Payload.scanSlot)){return}
 $path=Get-CompetitorQueuePath $RepoPath $Payload.scanSlot
 $sourceRunId=if($Payload.modelRecovery.scope -ceq 'models'){$Payload.modelRecovery.sourceRunId}else{$Payload.runId}
 $competitorBrowser=if($Payload.browser -ceq 'edge' -or $Payload.modelRecovery.sourceBrowser -ceq 'edge'){'edge'}else{Get-PrimaryScanBrowser $Payload.scanSlot}
 $prior=$null
 if(Test-Path $path){
  $prior=Read-ScanRecoveryJson $path
  if(-not $prior -or $prior.version -ne 1 -or $prior.scope -cne 'competitors' -or $prior.scanSlot -cne $Payload.scanSlot -or $prior.requestId -cnotmatch '^[a-f0-9]{32}$'){throw 'Existing competitor queue invalid; preserve original'}
  if($prior.sourceRunId -ceq $sourceRunId){return}
  if($prior.state -cne 'complete'){throw 'Different own run has a non-complete competitor phase; inspect idle state before replacement'}
 }
 $catalogPath=Join-Path $Folder 'product-catalog.json'
 $plan=Invoke-CompetitorData $RepoPath 'plan' $catalogPath
 if(-not @($plan.targets).Count){return}
 $r=Invoke-MarketPulseGit -RepoPath $RepoPath -Arguments @('rev-parse','HEAD');if($r.Code){throw 'Cannot identify primary publication'}
 $deadline=[DateTimeOffset]::Parse($Payload.deadlineAt)
 $cap=([DateTimeOffset]::Parse($Payload.startedAt)).AddHours(2);if($cap -lt $deadline){$deadline=$cap}
 $budget=Read-ScanRecoveryJson (Join-Path $RepoPath 'reports\scheduled-upload-budget.json')
 if(-not $budget -or [DateTimeOffset]::Parse($budget.scanSlot) -ne [DateTimeOffset]::Parse($Payload.scanSlot)){throw 'Original publication budget missing'}
 $pub=[DateTimeOffset]::Parse($budget.deadlineAt)
 $q=[pscustomobject]@{version=1;scope='competitors';state='waiting-deployment';scanSlot=$Payload.scanSlot;sourceRunId=$sourceRunId;sourceStartedAt=$Payload.startedAt;
   initialCommit=([string]@($r.Output)[0]);deadlineAt=$deadline.ToString('o');publicationDeadline=$pub.ToString('o');targets=@($plan.targets);
   requestId=[guid]::NewGuid().ToString('N');browser=$competitorBrowser;attempt=$(if($competitorBrowser -ceq 'edge'){'edge'}else{'primary'});firstPublishedAt=$null;nextCheckAt=$null;lastError=$null;finalCommit=$null}
 if($Payload.edgeAccessStop){$q|Add-Member accessDeferredReason ([string]$Payload.edgeAccessStop.reason) -Force}
 if(Test-AllOwnAccessCheck $Payload (Read-ScanRecoveryJson $catalogPath)){
  $q|Add-Member allOwnAccessCheck ([pscustomobject]@{targetCount=[int]$Payload.targetCount;sourceRunId=$sourceRunId}) -Force
 }
 if($prior){Copy-Item -LiteralPath $path -Destination (Join-Path $RepoPath ('reports\competitor-superseded-'+$prior.requestId+'.json')) -ErrorAction Stop}
 Write-ScanRecoveryJson $path $q
}
# A failed initial workflow may be recovered by a later main descendant. Never
# accept a SHA merely because it succeeded: require identical current branch
# data, same scan lineage, and actual Pages payload equality.
function Get-CompetitorSuccessfulCandidates {
 $uri='https://api.github.com/repos/kvicious23-eng/market-pulse-dashboard/actions/runs?branch=main&status=success&per_page=30'
 $runs=Invoke-MarketPulseDeploymentApi -Uri $uri -Headers @{'User-Agent'='MarketPulse-CompetitorGate';Accept='application/vnd.github+json'} -TimeoutSec 15
 @($runs.workflow_runs|Where-Object {$_.name -ceq 'Market Pulse Update' -and $_.head_branch -ceq 'main' -and $_.event -cne 'schedule' -and $_.conclusion -ceq 'success' -and $_.head_sha -cmatch '^[a-f0-9]{40}$'}|Select-Object -ExpandProperty head_sha -Unique -First 5)
}
function Test-CompetitorLivePublication($Queue,[string]$RepoPath,[string]$CatalogPath){
 $catalog=Read-ScanRecoveryJson $CatalogPath
 if(-not $catalog -or -not @($catalog.products|Where-Object {$_.enabled -ne $false}).Count){return $false}
 $all=@()
 foreach($brand in @($catalog.products|Where-Object {$_.enabled -ne $false}|ForEach-Object {$_.brand}|Sort-Object -Unique)){
  $slug=([string]$brand).ToLowerInvariant() -replace '[^\p{L}\p{N}]+','-';$slug=$slug.Trim('-')
  $local=Read-BlueMarketData (Get-Content (Join-Path $RepoPath ('brand\'+$slug+'\market-data.js')) -Raw -Encoding UTF8)
  $ev=$local.meta.collectionEvidence
  $source=if($ev.sourceRunId){$ev.sourceRunId}else{$ev.runId}
  if($source -cne $Queue.sourceRunId -or $ev.scanSlot -cne $Queue.scanSlot -or $local.meta.brand -cne $brand){return $false}
  $url='https://kvicious23-eng.github.io/market-pulse-dashboard/brand/'+$slug+'/market-data.js?competitor-proof='+[guid]::NewGuid().ToString('N')
  $response=Invoke-WebRequest -Uri $url -UseBasicParsing -TimeoutSec 12 -MaximumRedirection 0
  if($response.StatusCode -ne 200){return $false}
  $live=Read-BlueMarketData ([Text.Encoding]::UTF8.GetString($response.RawContentStream.ToArray()))
  if((ConvertTo-Json -InputObject $local -Depth 100 -Compress) -cne (ConvertTo-Json -InputObject $live -Depth 100 -Compress)){return $false}
  foreach($p in @($live.products)){
   if(@($p.offers|Where-Object {$_.role -eq 'mine'}).Count -ne 1){return $false}
   $all+=[pscustomobject]@{brand=$brand;mtm=$p.mtm;productId=$p.productId;itemId=$p.itemId;vendorItemId=$p.vendorItemId}
  }
 }
 Assert-ScanCatalog $catalog $all
 return $true
}
function Get-CompetitorDeploymentSuccess($Queue,[string]$RepoPath,[string]$Folder){
 $exact=Get-BlueDeploymentSuccess $Queue.initialCommit
 if($exact){return $exact}
 $candidates=@(Get-CompetitorSuccessfulCandidates)
 if(-not $candidates.Count){return}
 if(-not (Get-Command Enter-MarketPulseRepositoryLock -ErrorAction SilentlyContinue)){. (Join-Path $PSScriptRoot 'supplier-daily.ps1')}
 $lock=Enter-MarketPulseRepositoryLock $RepoPath 0
 try{
  $headResult=Invoke-MarketPulseGit -RepoPath $RepoPath -Arguments @('rev-parse','HEAD')
  $head=[string]@($headResult.Output)[0]
  if($headResult.Code -ne 0 -or $head -cnotmatch '^[a-f0-9]{40}$'){return}
  $clean=Invoke-MarketPulseGit -RepoPath $RepoPath -Arguments @('status','--porcelain')
  if($clean.Code -ne 0 -or @($clean.Output).Count){return}
  $catalogPath=Join-Path $Folder 'product-catalog.json'
  foreach($sha in $candidates){
   if($sha -cnotmatch '^[a-f0-9]{40}$' -or $sha -ceq $Queue.initialCommit){continue}
   $ancestor=Invoke-MarketPulseGit -RepoPath $RepoPath -Arguments @('merge-base','--is-ancestor',$Queue.initialCommit,$sha)
   if($ancestor.Code -ne 0){continue}
   $ancestor=Invoke-MarketPulseGit -RepoPath $RepoPath -Arguments @('merge-base','--is-ancestor',$sha,$head)
   if($ancestor.Code -ne 0){continue}
   $same=Invoke-MarketPulseGit -RepoPath $RepoPath -Arguments @('diff','--quiet',$sha,$head,'--','brand','dist/price-history.js','dist/competitor-price-history.js')
   if($same.Code -ne 0){continue}
   $proof=Get-BlueDeploymentSuccess $sha
   if(-not $proof -or [DateTimeOffset]::Parse($proof.at) -lt [DateTimeOffset]::Parse($Queue.sourceStartedAt)){continue}
   Invoke-CompetitorData $RepoPath 'verify-source' $catalogPath (Get-CompetitorQueuePath $RepoPath $Queue.scanSlot)
   if(-not (Test-CompetitorLivePublication $Queue $RepoPath $catalogPath)){continue}
   $after=Invoke-MarketPulseGit -RepoPath $RepoPath -Arguments @('rev-parse','HEAD')
   $clean=Invoke-MarketPulseGit -RepoPath $RepoPath -Arguments @('status','--porcelain')
   if($after.Code -ne 0 -or [string]@($after.Output)[0] -cne $head -or $clean.Code -ne 0 -or @($clean.Output).Count){return}
   return [pscustomobject]@{at=$proof.at;runId=$proof.runId;commit=$sha;recovered=$true}
  }
 }finally{$lock.ReleaseMutex();$lock.Dispose()}
}

function Get-CompetitorSharedCooldownReason {
 . (Join-Path $PSScriptRoot 'price-cooldown.ps1')
 try {Assert-SharedPriceCooldown;return $null} catch {return $(if($_.Exception.Message -match 'shared-price-cooldown-active'){'shared-price-cooldown-active'}else{'shared-price-cooldown-unavailable'})}
}
function Start-CompetitorPage($Queue,[string]$RepoPath,[string]$Action){
 if($Action -eq 'start'){ $reason=Get-CompetitorSharedCooldownReason;if($reason){throw $reason} }
 . (Join-Path $PSScriptRoot 'browser-profile.ps1')
 $config=switch($Queue.browser){
  'chrome' {@{data='Google\Chrome\User Data';exe='C:\Program Files\Google\Chrome\Application\chrome.exe'}}
  'whale' {@{data='Naver\Naver Whale\User Data';exe='C:\Program Files\Naver\Naver Whale\Application\whale.exe'}}
  'edge' {@{data='Microsoft\Edge\User Data';exe='C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'}}
  default {throw 'Unknown competitor browser'}
 }
 $profiles=@(Get-BrowserExtensionInstallations (Join-Path $env:LOCALAPPDATA $config.data) (Join-Path $RepoPath 'chrome-extension'))
 if($profiles.Count -ne 1){throw 'Competitor browser profile ambiguous'}
 $runtime=Join-Path $RepoPath ('chrome-extension\runtime\competitor-'+$Queue.requestId+'.json')
 Write-ScanRecoveryJson $runtime $Queue
 $url='chrome-extension://'+$profiles[0].Id+'/competitor.html?request='+$Queue.requestId+'&action='+$Action
 Start-Process $config.exe -ArgumentList @(('--profile-directory='+$profiles[0].Profile),$url)
}
function Publish-CompetitorResult($Queue,[string]$QueuePath,[string]$ResultPath,[string]$RepoPath,[string]$Folder){
 if([DateTimeOffset]::UtcNow -ge [DateTimeOffset]::Parse($Queue.publicationDeadline)){throw 'Competitor publication deadline exhausted'}
 . (Join-Path $PSScriptRoot 'supplier-daily.ps1')
 . (Join-Path $PSScriptRoot 'price-publication.ps1')
 $lock=Enter-MarketPulseRepositoryLock $RepoPath 10
 try{
  Repair-PricePublication $RepoPath
  $r=Invoke-MarketPulseGit -RepoPath $RepoPath -Arguments @('pull','--rebase','origin','main');if($r.Code){throw 'Competitor publication fetch failed'}
  if((Invoke-MarketPulseGit -RepoPath $RepoPath -Arguments @('status','--porcelain')).Output){throw 'Competitor publication requires a clean repository'}
  $catalogPath=Join-Path $Folder 'product-catalog.json';$catalog=Read-ScanRecoveryJson $catalogPath
  Start-PricePublication $RepoPath $catalog
  try{
   Invoke-CompetitorData $RepoPath 'merge' $catalogPath $QueuePath $ResultPath
   $r=Invoke-MarketPulseGit -RepoPath $RepoPath -Arguments @('add','--','brand','dist/competitor-price-history.js');if($r.Code){throw 'Competitor stage failed'}
   $diff=Invoke-MarketPulseGit -RepoPath $RepoPath -Arguments @('diff','--cached','--quiet');if($diff.Code -notin @(0,1)){throw 'Competitor diff failed'}
   Prepare-PricePublicationCommit $RepoPath
   if($diff.Code -eq 1){$r=Invoke-MarketPulseGit -RepoPath $RepoPath -Arguments @('commit','-m','data: publish designated Coupang competitor models');if($r.Code){throw 'Competitor commit failed'}}
   $r=Invoke-MarketPulseGit -RepoPath $RepoPath -Arguments @('push','origin','main');if($r.Code){throw 'Competitor push failed'}
   $head=Invoke-MarketPulseGit -RepoPath $RepoPath -Arguments @('rev-parse','HEAD');$Queue.finalCommit=[string]@($head.Output)[0]
   Complete-PricePublication $RepoPath
  }catch{$failure=$_;try{Repair-PricePublication $RepoPath}catch{};throw $failure}
 }finally{$lock.ReleaseMutex();$lock.Dispose()}
}
function Test-CompetitorOwnRecoveryReady([string]$RepoPath,[string]$Slot){
 foreach($file in @(Get-ChildItem (Join-Path $RepoPath 'reports') -Filter 'blue-recovery-*.json' -File -ErrorAction SilentlyContinue)){
  $own=Read-ScanRecoveryJson $file.FullName
  if(-not $own){throw 'Unreadable own recovery queue; competitor start deferred'}
  if($own.scanSlot -and [DateTimeOffset]::Parse($own.scanSlot) -eq [DateTimeOffset]::Parse($Slot) -and
     $own.state -cnotin @('complete','partial','unresolved','deferred','expired','superseded','integrity-failed') -and
     [DateTimeOffset]::UtcNow -lt [DateTimeOffset]::Parse($own.publicationDeadline)){return $false}
 }
 return $true
}
function Get-CompetitorOwnAccessDeferredReason([string]$RepoPath,[string]$Slot){
 foreach($file in @(Get-ChildItem (Join-Path $RepoPath 'reports') -Filter 'blue-recovery-*.json' -File -ErrorAction SilentlyContinue)){
  $own=Read-ScanRecoveryJson $file.FullName
  if($own.scanSlot -ceq $Slot -and $own.accessDeferredReason -cin @('edge-confirmed-denial-limit','edge-retry-after-budget','edge-rate-limit-no-guidance')){return [string]$own.accessDeferredReason}
 }
 return $null
}
function Test-CompetitorIdleAck($Ack,$Queue){
 if(-not $Ack -or $Ack.requestId -cne $Queue.requestId -or $Ack.action -cne 'status' -or $Ack.ok -ne $true -or $Ack.busy -ne $false -or
    $Ack.sourceRunId -cne $Queue.sourceRunId -or $Ack.scanSlot -cne $Queue.scanSlot -or $Ack.browser -cne $Queue.browser -or $Ack.state.requestId -cne $Queue.requestId){return $false}
 try{$at=[DateTimeOffset]::Parse($Ack.at);$start=[DateTimeOffset]::Parse($(if($Queue.startRequestedAt){$Queue.startRequestedAt}else{$Queue.firstPublishedAt}));return $at -ge $start -and $at -le [DateTimeOffset]::UtcNow.AddSeconds(30) -and ([DateTimeOffset]::UtcNow-$at).TotalSeconds -le 180}catch{return $false}
}
function Invoke-CompetitorPhase([string]$RepoPath,[string]$Folder){
 $slot=Get-ScanRecoverySlot;if(-not $slot -or -not (Test-CompetitorScanDue $slot)){return}
 $path=Get-CompetitorQueuePath $RepoPath $slot;$q=Read-ScanRecoveryJson $path
 if(-not $q){return}
 if($q.version -ne 1 -or $q.scope -ne 'competitors' -or $q.scanSlot -cne $slot -or $q.requestId -cnotmatch '^[a-f0-9]{32}$' -or $q.sourceRunId -cnotmatch '^[a-f0-9]{32}$' -or $q.initialCommit -cnotmatch '^[a-f0-9]{40}$' -or $q.attempt -cnotin @('primary','edge') -or $q.browser -cnotin @('chrome','whale','edge') -or $q.targets -isnot [array]){throw 'Invalid competitor queue'}
 $now=[DateTimeOffset]::UtcNow
 if($q.state -cin @('complete','expired','superseded','integrity-failed')){return}
 if($q.nextCheckAt -and $now -lt [DateTimeOffset]::Parse($q.nextCheckAt)){return}
 $pollMinutes=if($q.state -in @('waiting-deployment','uploaded')){5}else{1}
 try{
  if($q.state -eq 'uploaded'){
   if(Get-BlueDeploymentSuccess $q.finalCommit){$q.state='complete'};return
  }
  if($now -ge [DateTimeOffset]::Parse($q.publicationDeadline)){$q.state='expired';return}
  if($q.state -eq 'waiting-deployment'){
   $published=Get-CompetitorDeploymentSuccess $q $RepoPath $Folder;if(-not $published){return};if($published.recovered){$q|Add-Member publicationRecoveryCommit $published.commit -Force;$q|Add-Member publicationRecoveryRunId $published.runId -Force}
   $q.firstPublishedAt=$published.at;$q.state='ready';$q.lastError=$null;$pollMinutes=1
  }
  $resultPath=Join-Path $Folder ('competitor-'+$q.requestId+'-result.json')
  $interruptedPath=Join-Path $RepoPath ('reports\competitor-interrupted-'+$q.requestId+'.json')
  if($q.state -eq 'publishing' -and $q.interruptionEvidence -and (Test-Path $interruptedPath)){$resultPath=$interruptedPath}
  if($q.state -in @('starting','collecting','publishing') -and (Test-Path $resultPath)){
   $r=Read-ScanRecoveryJson $resultPath
   if(-not $r -or $r.scope -ne 'competitors' -or $r.requestId -cne $q.requestId -or $r.sourceRunId -cne $q.sourceRunId -or $r.scanSlot -cne $q.scanSlot -or $r.terminal -ne $true){$q.state='integrity-failed';throw 'Invalid competitor result'}
   if($r.stoppedReason -in @('access-check','worker-error') -and $q.attempt -eq 'primary' -and $now.AddSeconds(75) -lt [DateTimeOffset]::Parse($q.deadlineAt)){
    # The stopped worker must be idle before a different browser takes ownership.
    $ack=Read-ScanRecoveryJson (Join-Path $Folder ('competitor-'+$q.requestId+'-status-ack.json'))
    if(-not (Test-CompetitorIdleAck $ack $q)){Start-CompetitorPage $q $RepoPath 'status';return}
    # Keep actual primary competitor results rather than replacing them by an
    # empty Edge result when the complete own access-check gate blocks Edge.
    $sharedReason=Get-CompetitorSharedCooldownReason
    if($sharedReason -or ($q.allOwnAccessCheck -and $q.allOwnAccessCheck.sourceRunId -ceq $q.sourceRunId)){
     $q|Add-Member accessDeferredReason $(if($sharedReason){$sharedReason}else{'all-own-access-check'}) -Force
     $q.state='publishing';Write-ScanRecoveryJson $path $q
     Publish-CompetitorResult $q $path $resultPath $RepoPath $Folder;$q.state='uploaded';return
    }
    $q.requestId=[guid]::NewGuid().ToString('N');$q.browser='edge';$q.attempt='edge';$q|Add-Member saveAttempts 0 -Force;$q.state='ready';return
   }
   $q.state='publishing';Write-ScanRecoveryJson $path $q
   Publish-CompetitorResult $q $path $resultPath $RepoPath $Folder;$q.state='uploaded';return
  }
  $ack=Read-ScanRecoveryJson (Join-Path $Folder ('competitor-'+$q.requestId+'-status-ack.json'))
  if($q.state -in @('starting','collecting') -and (Test-CompetitorIdleAck $ack $q) -and $ack.state.resultAvailable -eq $true){
   $attempts=if($q.saveAttempts){[int]$q.saveAttempts}else{0}
   if($attempts -lt 2){$q|Add-Member saveAttempts ($attempts+1) -Force;Write-ScanRecoveryJson $path $q;Start-CompetitorPage $q $RepoPath 'save-result';return}
  }
  if($q.state -eq 'ready' -and $q.browser -ceq 'edge' -and $q.allOwnAccessCheck -and $q.allOwnAccessCheck.sourceRunId -ceq $q.sourceRunId){
   $q|Add-Member accessDeferredReason 'all-own-access-check' -Force
  }
  if($q.state -eq 'ready' -and -not $q.accessDeferredReason){
   $deferred=Get-CompetitorSharedCooldownReason
   if(-not $deferred){$deferred=Get-CompetitorOwnAccessDeferredReason $RepoPath $slot}
   if($deferred){$q|Add-Member accessDeferredReason $deferred -Force}
  }
  if(($q.state -eq 'ready' -and $q.accessDeferredReason) -or $q.noTargets -eq $true -or $now -ge [DateTimeOffset]::Parse($q.deadlineAt) -or ($q.state -eq 'ready' -and $now.AddSeconds(75) -ge [DateTimeOffset]::Parse($q.deadlineAt))){
   $empty=Join-Path $RepoPath ('reports\competitor-expired-'+$q.requestId+'.json')
   Write-ScanRecoveryJson $empty ([pscustomobject]@{version=1;scope='competitors';requestId=$q.requestId;sourceRunId=$q.sourceRunId;scanSlot=$q.scanSlot;browser=$q.browser;deadlineAt=$q.deadlineAt;terminal=$true;total=$q.targets.Count;startedAt=$q.firstPublishedAt;completedAt=$now.ToString('o');stoppedReason=$(if($q.accessDeferredReason){'edge-access-deferred'}else{'budget'});results=@()})
   Publish-CompetitorResult $q $path $empty $RepoPath $Folder;$q.state='uploaded';return
  }
  if($q.state -eq 'ready'){
   if(-not (Test-CompetitorOwnRecoveryReady $RepoPath $slot)){return}
   Invoke-CompetitorData $RepoPath 'verify-source' (Join-Path $Folder 'product-catalog.json') $path
   $plan=Invoke-CompetitorData $RepoPath 'plan' (Join-Path $Folder 'product-catalog.json');$keys=@($plan.targets|ForEach-Object {$_.competitorKey})
   $q.targets=@($q.targets|Where-Object {$_.competitorKey -cin $keys})
   if(-not $q.targets.Count){$q|Add-Member noTargets $true -Force;Write-ScanRecoveryJson $path $q;return}
   $q|Add-Member startRequestedAt $now.ToString('o') -Force
   $q.state='starting';Write-ScanRecoveryJson $path $q
   Start-CompetitorPage $q $RepoPath 'start';return
  }
  if($q.state -in @('starting','collecting')){
   if((Test-CompetitorIdleAck $ack $q) -and $ack.workerRestarted -eq $true){
    if($q.attempt -eq 'primary' -and -not (Get-CompetitorSharedCooldownReason)){
     $q.requestId=[guid]::NewGuid().ToString('N');$q.browser='edge';$q.attempt='edge';$q|Add-Member saveAttempts 0 -Force;$q.state='ready';return
    }
    # Edge is the final attempt. Its bound idle/restarted proof is terminal,
    # not ongoing collection. Preserve the proof and publish not-collected now.
    $q|Add-Member interruptionEvidence $ack -Force
    $q.lastError='competitor-edge-worker-restarted'
    $terminal=Join-Path $RepoPath ('reports\competitor-interrupted-'+$q.requestId+'.json')
    Write-ScanRecoveryJson $terminal ([pscustomobject]@{version=1;scope='competitors';requestId=$q.requestId;sourceRunId=$q.sourceRunId;scanSlot=$q.scanSlot;browser=$q.browser;deadlineAt=$q.deadlineAt;terminal=$true;total=$q.targets.Count;startedAt=$q.startRequestedAt;completedAt=$now.ToString('o');stoppedReason='worker-error';results=@()})
    $q.state='publishing';Write-ScanRecoveryJson $path $q
    Publish-CompetitorResult $q $path $terminal $RepoPath $Folder;$q.state='uploaded';return
   }
   # A busy preflight is safe to repeat; an unacknowledged start is not.
   $started=Read-ScanRecoveryJson (Join-Path $Folder ('competitor-'+$q.requestId+'-start-ack.json'))
   if($started -and $started.requestId -ceq $q.requestId -and $started.action -ceq 'start' -and $started.ok -eq $false -and $started.reason -eq 'busy' -and $q.startRequestedAt){
    try{if([DateTimeOffset]::Parse($started.at) -ge [DateTimeOffset]::Parse($q.startRequestedAt)){$q.state='ready';return}}catch{}
   }
   Start-CompetitorPage $q $RepoPath 'status';$q.state='collecting'
  }
 }catch{$q.lastError=$_.Exception.Message;if($q.lastError -match 'superseded'){$q.state='superseded'};Write-MarketPulseOperationLog (Join-Path $RepoPath 'reports\competitor-phase.log') ($now.ToString('o')+' '+$q.lastError)}
 finally{$q.nextCheckAt=$now.AddMinutes($pollMinutes).ToString('o');Write-ScanRecoveryJson $path $q}
}
