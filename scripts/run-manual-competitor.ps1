param([Parameter(Mandatory=$true)][switch]$ApproveManual,[Parameter(Mandatory=$true)][string]$ExpectedSlot,[Parameter(Mandatory=$true)][string]$ExpectedSourceRunId,[string]$RepoPath='C:\MarketPulse')
$ErrorActionPreference='Stop'
if(-not $ApproveManual){throw 'Explicit manual approval required'}
foreach($name in @('scan-recovery','brand-lifecycle','git-timeout','model-edge-recovery','blue-recovery-queue','competitor-phase','price-publication','supplier-daily')){. (Join-Path $PSScriptRoot ($name+'.ps1'))}
$folder=Join-Path ([Environment]::GetFolderPath('UserProfile')) 'Downloads\MarketPulse'
$catalog=Join-Path $folder 'product-catalog.json'
$key=([IO.Path]::GetFullPath($RepoPath) -replace '[^a-zA-Z0-9]','')
$blue=New-Object Threading.Mutex($false,'Local\MarketPulse.BlueRecoveryPoll')
$supervisor=New-Object Threading.Mutex($false,('Local\MarketPulse.UploadSupervisor.'+$key))
$heldBlue=$false;$heldSupervisor=$false;$repoLock=$null;$q=$null;$path=$null
try{
 try{$heldBlue=$blue.WaitOne(0)}catch [Threading.AbandonedMutexException]{$heldBlue=$true}
 if(-not $heldBlue){throw 'Blue recovery busy'}
 try{$heldSupervisor=$supervisor.WaitOne(0)}catch [Threading.AbandonedMutexException]{$heldSupervisor=$true}
 if(-not $heldSupervisor){throw 'Upload supervisor busy'}
 $repoLock=Enter-MarketPulseRepositoryLock $RepoPath 0
 $now=[DateTimeOffset]::UtcNow
 if((Get-ScanRecoverySlot) -cne $ExpectedSlot -or -not (Test-CompetitorScanDue $ExpectedSlot) -or $now.AddMinutes(35) -ge (Get-NextScanTime $ExpectedSlot)){throw 'No safe manual competitor window'}
 $priorPath=Get-CompetitorQueuePath $RepoPath $ExpectedSlot
 $prior=Read-ScanRecoveryJson $priorPath
 if(-not $prior -or $prior.state -cne 'complete' -or $prior.sourceRunId -cne $ExpectedSourceRunId -or $prior.requestId -cnotmatch '^[a-f0-9]{32}$' -or $prior.finalCommit -cnotmatch '^[a-f0-9]{40}$' -or $now -lt [DateTimeOffset]::Parse($prior.deadlineAt)){throw 'Original phase is not a completed matching request'}
 if(-not (Test-CompetitorOwnRecoveryReady $RepoPath $ExpectedSlot)){throw 'Own recovery not terminal'}
 foreach($f in @(Get-ChildItem (Join-Path $RepoPath 'reports') -Filter 'competitor-manual-*.json' -File)){
  $old=Read-ScanRecoveryJson $f.FullName
  if(-not $old -or $old.sourceRunId -ceq $ExpectedSourceRunId){throw 'Manual request already exists for this source; preserve it'}
 }
 $priorHash=(Get-FileHash $priorPath -Algorithm SHA256).Hash
 $r=Invoke-MarketPulseGit -RepoPath $RepoPath -Arguments @('status','--porcelain');if($r.Code -or $r.Output){throw 'Repository is not clean'}
 $head=Invoke-MarketPulseGit -RepoPath $RepoPath -Arguments @('rev-parse','HEAD');if($head.Code){throw 'HEAD unavailable'}
 $sha=[string]@($head.Output)[0]
 $remote=Invoke-MarketPulseGit -RepoPath $RepoPath -Arguments @('ls-remote','origin','refs/heads/main');if($remote.Code -or ([string]@($remote.Output)[0] -split '\s+')[0] -cne $sha){throw 'Remote base mismatch'}
 if(-not (Get-BlueDeploymentSuccess $prior.finalCommit)){throw 'Original terminal publication unverified'}
 if(-not (Test-CompetitorLivePublication $prior $RepoPath $catalog)){throw 'Current own publication does not match'}
 $plan=Invoke-CompetitorData $RepoPath 'plan' $catalog
 if(-not @($plan.targets).Count){throw 'No designated targets'}
 $priorKeys=@($prior.targets|ForEach-Object {$_.competitorKey}|Sort-Object)
 $planKeys=@($plan.targets|ForEach-Object {$_.competitorKey}|Sort-Object)
 if(($priorKeys -join '|') -cne ($planKeys -join '|')){throw 'Designated targets changed since original request'}
 $now=[DateTimeOffset]::UtcNow
 if($now.AddMinutes(35) -ge (Get-NextScanTime $ExpectedSlot)){throw 'Manual window no longer safe'}
 $q=[pscustomobject]@{version=1;scope='competitors';mode='manual';manualRequestedAt=$now.ToString('o');priorRequestId=$prior.requestId;state='starting';scanSlot=$ExpectedSlot;sourceRunId=$ExpectedSourceRunId;sourceStartedAt=$prior.sourceStartedAt;initialCommit=$sha;firstPublishedAt=$prior.firstPublishedAt;deadlineAt=$now.AddMinutes(15).ToString('o');publicationDeadline=$now.AddMinutes(25).ToString('o');targets=@($plan.targets);requestId=[guid]::NewGuid().ToString('N');browser=$prior.browser;attempt=$prior.attempt;finalCommit=$null;lastError=$null}
 $path=Join-Path $RepoPath ('reports\competitor-manual-'+$q.requestId+'.json')
 Write-ScanRecoveryJson $path $q
 Invoke-CompetitorData $RepoPath 'verify-source' $catalog $path
 $repoLock.ReleaseMutex();$repoLock.Dispose();$repoLock=$null
 Start-CompetitorPage $q $RepoPath 'start'
 Write-Output ('MANUAL REQUEST '+$q.requestId+' '+$q.browser)
 $ackPath=Join-Path $folder ('competitor-'+$q.requestId+'-start-ack.json')
 $resultPath=Join-Path $folder ('competitor-'+$q.requestId+'-result.json')
 $ackLimit=$now.AddSeconds(60)
 while([DateTimeOffset]::UtcNow -lt $ackLimit -and -not (Test-Path $ackPath)){Start-Sleep -Seconds 2}
 $ack=Read-ScanRecoveryJson $ackPath
 if(-not $ack -or $ack.requestId -cne $q.requestId -or $ack.action -cne 'start' -or $ack.ok -ne $true -or $ack.started -ne $true){throw 'Manual start not acknowledged; no repeat'}
 $q.state='collecting';Write-ScanRecoveryJson $path $q
 $resultLimit=([DateTimeOffset]::Parse($q.deadlineAt)).AddSeconds(45)
 while([DateTimeOffset]::UtcNow -lt $resultLimit -and -not (Test-Path $resultPath)){Start-Sleep -Seconds 3}
 $result=Read-ScanRecoveryJson $resultPath
 if(-not $result -or $result.mode -cne 'manual' -or $result.extensionVersion -cne '1.9.91' -or $result.requestId -cne $q.requestId -or $result.terminal -ne $true){throw 'Manual result unavailable or invalid; no repeat'}
 if((Get-FileHash $priorPath -Algorithm SHA256).Hash -cne $priorHash){throw 'Original queue changed; stop'}
 $q.state='publishing';Write-ScanRecoveryJson $path $q
 Publish-CompetitorResult $q $path $resultPath $RepoPath $folder
 $q.state='uploaded';Write-ScanRecoveryJson $path $q
 Write-Output ('MANUAL UPLOADED '+$q.finalCommit+' RESULT SHA256 '+(Get-FileHash $resultPath -Algorithm SHA256).Hash)
}catch{if($q -and $path){$q.lastError=$_.Exception.Message;$q.state='stopped';Write-ScanRecoveryJson $path $q};throw}
finally{
 if($repoLock){$repoLock.ReleaseMutex();$repoLock.Dispose()}
 if($heldSupervisor){$supervisor.ReleaseMutex()};$supervisor.Dispose()
 if($heldBlue){$blue.ReleaseMutex()};$blue.Dispose()
}