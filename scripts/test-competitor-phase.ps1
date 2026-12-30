$ErrorActionPreference='Stop'
$root=Join-Path ([IO.Path]::GetTempPath()) ('MPCompPhase-'+[guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory $root -Force|Out-Null
. (Join-Path $PSScriptRoot 'scan-recovery.ps1')
. (Join-Path $PSScriptRoot 'brand-lifecycle.ps1')
. (Join-Path $PSScriptRoot 'git-timeout.ps1')
. (Join-Path $PSScriptRoot 'competitor-phase.ps1')
$slot='2026-11-04T08:00+09:00';$script:deployed=$false;$script:starts=@();$script:published=0
function Get-ScanRecoverySlot {return $slot}
function Get-CompetitorSharedCooldownReason {return $script:sharedCooldownReason}
function Start-CompetitorPage($Queue,[string]$RepoPath,[string]$Action){$script:starts+=@($Action+'|'+$Queue.browser+'|'+$Queue.requestId)}
function Get-CompetitorSuccessfulCandidates { @() }
function Get-BlueDeploymentSuccess([string]$Commit){if($script:deployed){return [pscustomobject]@{at=[DateTimeOffset]::UtcNow.AddMinutes(-5).ToString('o')}};return $null}
function Invoke-CompetitorData([string]$RepoPath,[string]$Mode,[string]$CatalogPath,[string]$QueuePath='',[string]$ResultPath=''){if($Mode -eq 'plan'){return [pscustomobject]@{targets=@([pscustomobject]@{competitorKey='1-2-3'})}}}
function Publish-CompetitorResult($Queue,[string]$QueuePath,[string]$ResultPath,[string]$RepoPath,[string]$Folder){if($script:publishFails){throw 'synthetic-publish-failure'};$script:published++;$Queue.finalCommit=('d'*40)}
function Check($v,$m){if(-not $v){throw $m}}
try{
 New-Item -ItemType Directory (Join-Path $root 'reports'),(Join-Path $root 'downloads') -Force|Out-Null
 $folder=Join-Path $root 'downloads';$path=Get-CompetitorQueuePath $root $slot
 $q=[pscustomobject]@{version=1;scope='competitors';state='waiting-deployment';scanSlot=$slot;sourceRunId=('a'*32);sourceStartedAt=$slot;initialCommit=('b'*40);deadlineAt=[DateTimeOffset]::UtcNow.AddHours(1).ToString('o');publicationDeadline=[DateTimeOffset]::UtcNow.AddHours(2).ToString('o');targets=@([pscustomobject]@{competitorKey='1-2-3'});requestId=('c'*32);browser='chrome';attempt='primary';firstPublishedAt=$null;nextCheckAt=$null;lastError=$null;finalCommit=$null}
 function Tick { $v=Read-ScanRecoveryJson $path;$v.nextCheckAt=$null;Write-ScanRecoveryJson $path $v;Invoke-CompetitorPhase $root $folder }
 Write-ScanRecoveryJson $path $q;Tick
 Check ($script:starts.Count -eq 0) 'Competitors started before Pages success'
 $next=[DateTimeOffset]::Parse((Read-ScanRecoveryJson $path).nextCheckAt)
 Check (($next-[DateTimeOffset]::UtcNow).TotalMinutes -gt 4) 'Waiting deployment still polled every minute'
 $script:deployed=$true;
 $ownPath=Join-Path $root 'reports\blue-recovery-priority.json';Write-ScanRecoveryJson $ownPath ([pscustomobject]@{scanSlot=$slot;state='waiting-interval';publicationDeadline=[DateTimeOffset]::UtcNow.AddHours(1).ToString('o')});Tick;Check ($script:starts.Count -eq 0) 'Competitors starved pending own recovery';Remove-Item $ownPath
 Tick;Check ($script:starts.Count -eq 1 -and $script:starts[0] -like 'start|chrome|*') 'First phase did not start after publication'
 $admitted=Read-ScanRecoveryJson $path;Write-ScanRecoveryJson (Join-Path $folder ('competitor-'+$admitted.requestId+'-start-ack.json')) ([pscustomobject]@{requestId=$admitted.requestId;action='start';ok=$false;reason='busy';at=[DateTimeOffset]::UtcNow.AddMinutes(-2).ToString('o')})
 Tick;Check (@($script:starts|Where-Object {$_ -like 'start|*'}).Count -eq 1) 'Lost acknowledgement replayed a start'
 $q=Read-ScanRecoveryJson $path;$originalDeadline=$q.deadlineAt
 $resultPath=Join-Path $folder ('competitor-'+$q.requestId+'-result.json')
 Write-ScanRecoveryJson $resultPath ([pscustomobject]@{scope='competitors';requestId=$q.requestId;sourceRunId=$q.sourceRunId;scanSlot=$slot;terminal=$true;stoppedReason='access-check'})
 Tick;Check ((Read-ScanRecoveryJson $path).browser -eq 'chrome') 'Edge started without idle proof'
 Write-ScanRecoveryJson (Join-Path $folder ('competitor-'+$q.requestId+'-status-ack.json')) ([pscustomobject]@{requestId=$q.requestId;action='status';ok=$true;at=[DateTimeOffset]::UtcNow.ToString('o');sourceRunId=$q.sourceRunId;scanSlot=$q.scanSlot;browser=$q.browser;busy=$false;state=[pscustomobject]@{requestId=$q.requestId}})
 Tick;$q=Read-ScanRecoveryJson $path
 Check ($q.browser -eq 'edge' -and $q.attempt -eq 'edge' -and $q.deadlineAt -ceq $originalDeadline) 'Edge lost the original competitor budget'
 Tick;Check (@($script:starts|Where-Object {$_ -like 'start|edge|*'}).Count -eq 1) 'Expected one Edge phase'
 Write-ScanRecoveryJson (Join-Path $folder ('competitor-'+$q.requestId+'-result.json')) ([pscustomobject]@{scope='competitors';requestId=$q.requestId;sourceRunId=$q.sourceRunId;scanSlot=$slot;terminal=$true;stoppedReason=$null})
 Tick;Check ($script:published -eq 1 -and (Read-ScanRecoveryJson $path).state -eq 'uploaded') 'Result was not separately published'
 $done=Read-ScanRecoveryJson $path;$savedPub=$done.publicationDeadline;$done.publicationDeadline=[DateTimeOffset]::UtcNow.AddSeconds(-1).ToString('o');Write-ScanRecoveryJson $path $done;Tick;Check ((Read-ScanRecoveryJson $path).state -eq 'complete') 'Committed result lost Pages confirmation after publication cutoff';$done=Read-ScanRecoveryJson $path;$done.publicationDeadline=$savedPub;Write-ScanRecoveryJson $path $done
 Tick;Check ($script:published -eq 1) 'Complete queue published twice'
 $q.state='ready';$q.deadlineAt=[DateTimeOffset]::UtcNow.AddSeconds(45).ToString('o');$q.nextCheckAt=$null;Write-ScanRecoveryJson $path $q;$beforePublish=$script:published;Tick;Check ($script:published -eq $beforePublish+1 -and (Read-ScanRecoveryJson $path).state -eq 'uploaded') 'Short budget left competitor models pending instead of publishing not-collected'
 $q.state='ready';$q.deadlineAt=[DateTimeOffset]::UtcNow.AddMinutes(-1).ToString('o');$q.nextCheckAt=$null;Write-ScanRecoveryJson $path $q
 $count=$script:starts.Count;Tick;Check ($script:starts.Count -eq $count) 'Expired competitor budget launched a browser'
 # An idle terminal payload is re-exported without revisiting products or launching Edge.
 $q.state='collecting';$q.browser='chrome';$q.attempt='primary';$q.requestId=('e'*32);$q.deadlineAt=[DateTimeOffset]::UtcNow.AddMinutes(5).ToString('o');$q.nextCheckAt=$null;$q|Add-Member startRequestedAt ([DateTimeOffset]::UtcNow.AddMinutes(-1).ToString('o')) -Force;Write-ScanRecoveryJson $path $q
 $ack=[pscustomobject]@{requestId=$q.requestId;action='status';ok=$true;at=[DateTimeOffset]::UtcNow.ToString('o');sourceRunId=$q.sourceRunId;scanSlot=$q.scanSlot;browser=$q.browser;busy=$false;state=[pscustomobject]@{requestId=$q.requestId;resultAvailable=$true}}
 Write-ScanRecoveryJson (Join-Path $folder ('competitor-'+$q.requestId+'-status-ack.json')) $ack;Tick
 Check ($script:starts[-1] -like 'save-result|chrome|*') 'Completed results were not re-exported'
 $ack.sourceRunId=('f'*32);Check (-not (Test-CompetitorIdleAck $ack $q)) 'Unrelated idle acknowledgement accepted'
 # Edge worker loss is terminal immediately, with no extra start or budget wait.
 $q.browser='edge';$q.attempt='edge';$q.requestId=('9'*32);$q.state='collecting';Write-ScanRecoveryJson $path $q
 $ack.sourceRunId=$q.sourceRunId;$ack.requestId=$q.requestId;$ack.browser='edge';$ack.state=[pscustomobject]@{requestId=$q.requestId;resultAvailable=$false};$ack|Add-Member workerRestarted $true -Force
 Write-ScanRecoveryJson (Join-Path $folder ('competitor-'+$q.requestId+'-status-ack.json')) $ack
 $beforeStarts=$script:starts.Count;$beforePublish=$script:published;$script:publishFails=$true;Tick
 Check ((Read-ScanRecoveryJson $path).state -eq 'publishing') 'Interrupted Edge publication failure lost retry state'
 $terminal=Read-ScanRecoveryJson (Join-Path $root ('reports\competitor-interrupted-'+$q.requestId+'.json'))
 Check ($terminal.stoppedReason -eq 'worker-error' -and $terminal.results.Count -eq 0 -and $terminal.requestId -ceq $q.requestId) 'Interruption invented prices or lost identity'
 $script:publishFails=$false;Tick
 Check ($script:published -eq $beforePublish+1 -and (Read-ScanRecoveryJson $path).state -eq 'uploaded') 'Interrupted Edge remained collecting until deadline'
 Check ($script:starts.Count -eq $beforeStarts) 'Interrupted Edge launched another collection'
 Tick;Tick;Check ($script:published -eq $beforePublish+1) 'Interrupted Edge published twice'
 # Dynamic count regression: 15 current, 16 historical, new catalogue,
 # missing/duplicate/archived/partial/mixed/unattempted rows never qualify.
 foreach($count in @(15,16,17)){
  $active=@(1..$count|ForEach-Object{[pscustomobject]@{brand='Test';mtm="M$_";productId="1$_";itemId="2$_";vendorItemId="3$_";url="https://www.coupang.com/vp/products/1$_";enabled=$true}})
  $archived=[pscustomobject]@{brand='Lenovo';mtm='83N30046KR';productId='999';itemId='999';vendorItemId='999';url='archived';enabled=$false}
  $cat=[pscustomobject]@{products=@($active)+@($archived)}
  $rows=@($active|ForEach-Object{$_|Select-Object *,@{n='ok';e={$false}},@{n='reason';e={'access-check'}},@{n='checkedAt';e={[DateTimeOffset]::UtcNow.ToString('o')}}})
  $p=[pscustomobject]@{complete=$true;targetCount=$count;resultCount=$count;results=$rows}
  Check (Test-AllOwnAccessCheck $p $cat) "Complete $count active access-check rows rejected"
  $rows[0].reason='access-check-not-attempted';Check (-not(Test-AllOwnAccessCheck $p $cat)) 'Unattempted counted as an attempted access-check';$rows[0].reason='access-check'
  $rows[0].ok=$true;Check (-not(Test-AllOwnAccessCheck $p $cat)) 'Mixed success triggered all-access gate';$rows[0].ok=$false
  $p.results=@($rows|Select-Object -Skip 1);Check (-not(Test-AllOwnAccessCheck $p $cat)) 'Partial target set accepted'
  $p.results=@($rows|Select-Object -Skip 1)+@($rows[1]);Check (-not(Test-AllOwnAccessCheck $p $cat)) 'Duplicate target accepted'
  $p.results=@($rows|Select-Object -Skip 1)+@($archived);Check (-not(Test-AllOwnAccessCheck $p $cat)) 'Archived target accepted'
 }
 Check (-not(Test-AllOwnAccessCheck ([pscustomobject]@{complete=$true;targetCount=0;resultCount=0;results=@()}) ([pscustomobject]@{products=@()}))) 'Empty catalogue triggered all-access gate'
 $q.state='ready';$q.browser='edge';$q.attempt='edge';$q.requestId=('7'*32);$q.deadlineAt=[DateTimeOffset]::UtcNow.AddMinutes(5).ToString('o');$q.nextCheckAt=$null
 $q|Add-Member allOwnAccessCheck ([pscustomobject]@{targetCount=15;sourceRunId=$q.sourceRunId}) -Force
 Write-ScanRecoveryJson $path $q
 $beforeStarts=$script:starts.Count;$beforePublish=$script:published;Tick
 Check ($script:starts.Count -eq $beforeStarts -and $script:published -eq $beforePublish+1) 'All-own access-check Edge gate did not skip and publish'
 $terminal=Read-ScanRecoveryJson (Join-Path $root ('reports\competitor-expired-'+$q.requestId+'.json'))
 Check ($terminal.stoppedReason -eq 'edge-access-deferred' -and $terminal.results.Count -eq 0) 'Deferred rows contain invented prices'
 Write-Host 'Dynamic 15/16/17 active target access-check gate, archived/partial/mixed/duplicate/empty exclusions and no Edge start passed.'
 # Real uploader budget uses seconds while extension slots omit them.
 function Invoke-MarketPulseGit {return [pscustomobject]@{Code=0;Output=@(('d'*40))}}
 $addRoot=Join-Path $root 'add';New-Item -ItemType Directory (Join-Path $addRoot 'reports') -Force|Out-Null
 $payload=[pscustomobject]@{scanSlot=$slot;extensionVersion='1.9.69';deadlineAt='2026-11-04T10:00:00+09:00';startedAt='2026-11-04T08:00:01+09:00';runId=('a'*32);browser='chrome'}
 foreach($budgetSlot in @('2026-11-04T08:00:00+09:00','2026-11-03T23:00:00Z')){
  $queueFile=Get-CompetitorQueuePath $addRoot $slot;Remove-Item $queueFile -Force -ErrorAction SilentlyContinue
  Write-ScanRecoveryJson (Join-Path $addRoot 'reports\scheduled-upload-budget.json') ([pscustomobject]@{scanSlot=$budgetSlot;deadlineAt='2026-11-04T10:30:00+09:00'})
  Add-CompetitorPhase $payload $addRoot $folder;Check (Test-Path $queueFile) 'Equivalent original publication budget failed to create queue'
 }
 # A same-slot manual rerun must not reuse the previous physical run's completed queue.
 $old=Read-ScanRecoveryJson $queueFile;$oldText=Get-Content $queueFile -Raw -Encoding UTF8
 $payload.runId=('f'*32)
 $blocked=$false;try{Add-CompetitorPhase $payload $addRoot $folder}catch{$blocked=$true}
 Check $blocked 'Non-complete phase was replaced without idle inspection'
 Check ((Get-Content $queueFile -Raw -Encoding UTF8) -ceq $oldText) 'Rejected replacement modified the old queue'
 $old.state='complete';Write-ScanRecoveryJson $queueFile $old
 Add-CompetitorPhase $payload $addRoot $folder
 $fresh=Read-ScanRecoveryJson $queueFile
 Check ($fresh.sourceRunId -ceq $payload.runId -and $fresh.requestId -cne $old.requestId) 'New own run reused completed competitor identity'
 Check (Test-Path (Join-Path $addRoot ('reports\competitor-superseded-'+$old.requestId+'.json'))) 'Old completed competitor evidence lost'
 Check ([DateTimeOffset]::Parse($fresh.deadlineAt) -eq [DateTimeOffset]::Parse($payload.deadlineAt)) 'Manual rerun extended original budget'
 $originalFreshId=$fresh.requestId
 $payload.runId=('e'*32);$payload|Add-Member modelRecovery ([pscustomobject]@{scope='models';sourceRunId=('f'*32);sourceBrowser='edge'}) -Force
 Add-CompetitorPhase $payload $addRoot $folder
 Check ((Read-ScanRecoveryJson $queueFile).requestId -ceq $originalFreshId) 'Same-lineage model recovery created a duplicate competitor phase'
 $payload.PSObject.Properties.Remove('modelRecovery')
 $payload.runId=('a'*32)
 Remove-Item $queueFile -Force;Write-ScanRecoveryJson (Join-Path $addRoot 'reports\scheduled-upload-budget.json') ([pscustomobject]@{scanSlot='2026-11-04T08:00:01+09:00';deadlineAt='2026-11-04T10:30:00+09:00'})
 $rejected=$false;try{Add-CompetitorPhase $payload $addRoot $folder}catch{$rejected=$true};Check $rejected 'Different original slot accepted'
 Write-Host 'Competitor normalized-slot queue creation, own recovery priority, Pages gate, no start replay, bound idle Edge, durable result re-export, short-budget publication and final deployment passed.'

 # Exercise recovery gate using synthetic source/commit/Pages data.
 $gateRoot=Join-Path $root 'gate';New-Item -ItemType Directory (Join-Path $gateRoot 'brand\test'),(Join-Path $gateRoot 'reports') -Force|Out-Null
 . (Join-Path $PSScriptRoot 'blue-recovery-queue.ps1')
 . (Join-Path $PSScriptRoot 'supplier-daily.ps1')
 $gateQueue=[pscustomobject]@{initialCommit=('a'*40);sourceRunId=('b'*32);scanSlot=$slot;sourceStartedAt=$slot}
 $catalog=[pscustomobject]@{products=@([pscustomobject]@{brand='Test';mtm='OWN';productId='1';itemId='2';vendorItemId='3';enabled=$true})}
 Write-ScanRecoveryJson (Join-Path $folder 'product-catalog.json') $catalog
 $data=[pscustomobject]@{meta=[pscustomobject]@{brand='Test';collectionEvidence=[pscustomobject]@{scanSlot=$slot;runId=$gateQueue.sourceRunId}};products=@([pscustomobject]@{mtm='OWN';productId='1';itemId='2';vendorItemId='3';offers=@([pscustomobject]@{role='mine';finalPrice=100})})}
 $script:liveRaw='window.MARKET_DATA = '+($data|ConvertTo-Json -Depth 20 -Compress)+';'
 $localPath=Join-Path $gateRoot 'brand\test\market-data.js'
 [IO.File]::WriteAllText($localPath,$script:liveRaw,[Text.UTF8Encoding]::new($false))
 $script:candidate='c'*40;$script:head='d'*40;$script:ancestry=$true;$script:same=$true;$script:proof=$true;$script:initialProof=$false;$script:requests=0;$script:dirty=$false
 function Get-CompetitorSuccessfulCandidates { @($script:candidate) }
 function Get-BlueDeploymentSuccess([string]$Commit){
  if($Commit -ceq $gateQueue.initialCommit -and $script:initialProof -or $Commit -ceq $script:candidate -and $script:proof){return [pscustomobject]@{at=[DateTimeOffset]::UtcNow.ToString('o');runId='123'}}
 }
 function Invoke-MarketPulseGit([string]$RepoPath,[string[]]$Arguments){
  $code=0;$output=@()
  switch($Arguments[0]){
   'rev-parse' {$output=@($script:head)}
   'status' {if($script:dirty){$output=@(' M brand/test/market-data.js')}}
   'merge-base' {if(-not $script:ancestry){$code=1}}
   'diff' {if(-not $script:same){$code=1}}
   default {throw 'Unexpected Git command'}
  }
  [pscustomobject]@{Code=$code;Output=$output}
 }
 function Invoke-WebRequest {
  param($Uri,[switch]$UseBasicParsing,$TimeoutSec,$MaximumRedirection)
  $script:requests++
  $stream=[IO.MemoryStream]::new([Text.Encoding]::UTF8.GetBytes($script:liveRaw))
  [pscustomobject]@{StatusCode=200;RawContentStream=$stream}
 }
 function RecoverGate {Get-CompetitorDeploymentSuccess $gateQueue $gateRoot $folder}
 $got=RecoverGate;Check ($got.recovered -and $got.commit -ceq $script:candidate -and $script:requests -eq 1) 'Identical live descendant of failed original did not pass'
 $script:initialProof=$true;$got=RecoverGate;Check (-not $got.recovered -and $script:requests -eq 1) 'Exact success path changed';$script:initialProof=$false
 $script:ancestry=$false;Check (-not (RecoverGate)) 'Unrelated successful commit admitted';$script:ancestry=$true
 $script:same=$false;Check (-not (RecoverGate)) 'Different branch data admitted';$script:same=$true
 $script:proof=$false;Check (-not (RecoverGate)) 'Candidate missing successful Pages jobs admitted';$script:proof=$true
 $script:dirty=$true;Check (-not (RecoverGate)) 'Dirty repository admitted';$script:dirty=$false
 $savedLive=$script:liveRaw;$script:liveRaw=$savedLive.Replace('"finalPrice":100','"finalPrice":101');Check (-not (RecoverGate)) 'Live price mismatch admitted';$script:liveRaw=$savedLive
 $gateQueue.sourceRunId='e'*32;Check (-not (RecoverGate)) 'Different source run admitted';$gateQueue.sourceRunId='b'*32
 $gateQueue.scanSlot='2026-11-04T16:00+09:00';Check (-not (RecoverGate)) 'Different slot admitted';$gateQueue.scanSlot=$slot
 $catalog.products[0].itemId='999';Write-ScanRecoveryJson (Join-Path $folder 'product-catalog.json') $catalog
 $rejected=$false;try{RecoverGate|Out-Null}catch{$rejected=$true};Check $rejected 'Different catalog admitted'
 Write-Host 'Competitor recovered descendant gate: exact success, ancestry, current branch data, successful Pages jobs, clean repo, actual live payload, run/slot/catalog all passed.'
 # No actual HTTP: prove one rolling quota is shared even with many simulated polls.
 $script:MarketPulseDeploymentApiRepo=$gateRoot;$script:apiRequests=0
 function Invoke-RestMethod {param($Uri,$Headers,$TimeoutSec);$script:apiRequests++;return [pscustomobject]@{ok=$true}}
 $quotaPath=Join-Path $gateRoot 'reports\deployment-api-budget.json'
 for($i=0;$i -lt 36;$i++){[void](Invoke-MarketPulseDeploymentApi 'https://example.invalid/test' @{})}
 $denied=$false;try{Invoke-MarketPulseDeploymentApi 'https://example.invalid/test' @{}|Out-Null}catch{$denied=$_.Exception.Message -eq 'deployment-api-local-rate-limit'}
 Check ($denied -and $script:apiRequests -eq 36) 'Local quota allowed excessive calls'
 $state=Read-ScanRecoveryJson $quotaPath;$state.requests=@([DateTimeOffset]::UtcNow.AddHours(-2).ToString('o'));$state.cooldownUntil=[DateTimeOffset]::UtcNow.AddMinutes(15).ToString('o');Write-ScanRecoveryJson $quotaPath $state
 $denied=$false;try{Invoke-MarketPulseDeploymentApi 'https://example.invalid/test' @{}|Out-Null}catch{$denied=$_.Exception.Message -eq 'deployment-api-cooldown'}
 Check ($denied -and $script:apiRequests -eq 36) 'Cooldown allowed API call'
 $state.cooldownUntil=[DateTimeOffset]::UtcNow.AddSeconds(-1).ToString('o');Write-ScanRecoveryJson $quotaPath $state
 [void](Invoke-MarketPulseDeploymentApi 'https://example.invalid/test' @{})
 Check ($script:apiRequests -eq 37 -and @( (Read-ScanRecoveryJson $quotaPath).requests ).Count -eq 1) 'Expired request window not reset'
 Write-Host 'Shared durable API budget, 36/hour ceiling, cooldown, expired-window recovery and five-minute publication poll passed.'
}finally{Remove-Item $root -Recurse -Force -ErrorAction SilentlyContinue}
