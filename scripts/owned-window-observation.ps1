# Called only from existing Blue poll, after its own/competitor/publication logic.
# This is fail-closed; it never launches or closes a process or changes a queue.
function Get-OwnedWindowDownstreamProof($Commit,$Pages,$Runs) {
 if($Commit -cnotmatch '^[a-f0-9]{40}$' -or $Pages.state -cne 'pages-verified-by-workflow' -or $Pages.commit -cne $Commit -or $Pages.conclusion -cne 'success' -or [string]$Pages.runId -notmatch '^[1-9][0-9]*$'){return}
 $out=@{commit=$Commit;pages=@{commit=$Commit;state='success';runId=[string]$Pages.runId;confirmedAt=$Pages.confirmedAt}}
 foreach($x in @(@('cloudflare','.github/workflows/public-dashboard.yml','MP-CF'),@('redwolf','.github/workflows/redwolf-public.yml','MP-REDWOLF'))){
  $title=$x[2]+':'+$Commit+':'+$Pages.runId
  $match=@($Runs|Where-Object {$_.path -ceq $x[1] -and $_.display_title -ceq $title -and $_.event -ceq 'workflow_run' -and $_.status -ceq 'completed' -and $_.conclusion -ceq 'success' -and $_.head_repository.full_name -ceq 'kvicious23-eng/market-pulse-dashboard' -and $_.head_sha -ceq $Commit -and $_.head_branch -ceq 'main' -and $_.publishVerified -eq $true -and [string]$_.id -match '^[1-9][0-9]*$'})
  if($match.Count -ne 1){return}
  $out[$x[0]]=@{commit=$Commit;state='success';runId=[string]$match[0].id;confirmedAt=$match[0].updated_at}
 }
 return $out
}
function Test-OwnedWindowPublishJob($Run,$Jobs) {
 $name=if($Run.path -ceq '.github/workflows/public-dashboard.yml'){'publish'}elseif($Run.path -ceq '.github/workflows/redwolf-public.yml'){'catalog'}else{return $false}
 $step=if($name -ceq 'publish'){'Publish and verify independent brand sites'}else{'Publish and verify Redwolf Pages site'}
 $job=@($Jobs|Where-Object {$_.name -ceq $name -and $_.status -ceq 'completed' -and $_.conclusion -ceq 'success' -and [string]$_.run_id -ceq [string]$Run.id -and $_.head_sha -ceq $Run.head_sha})
 return ($job.Count -eq 1 -and @($job[0].steps|Where-Object {$_.name -ceq $step -and $_.status -ceq 'completed' -and $_.conclusion -ceq 'success'}).Count -eq 1)
}
function Get-OwnedWindowLeaseRequest($Lease,[string]$RepoPath,[string]$Folder){
 if($Lease.nonce -cnotmatch '^[a-f0-9]{32}$' -or $Lease.requestId -cnotmatch '^[a-f0-9]{32}$' -or $Lease.launchToken -cnotmatch '^[a-f0-9]{32}$' -or $Lease.extensionId -cne 'kdamefecpbfjnhlflnophplopmhkkeab' -or $Lease.browser -cnotin @('chrome','whale','edge')){return $false}
 $runtime=Join-Path $RepoPath 'chrome-extension\runtime'
 switch($Lease.kind){
  'primary'{
   $q=Read-ScanRecoveryJson (Get-CommonRequestPath $RepoPath $Lease.slot)
   $r=Read-ScanRecoveryJson (Join-Path $Folder ('common-primary-'+$Lease.browser+'-'+(Get-ScanSlotKey $Lease.slot)+'-'+$Lease.requestId+'-'+$Lease.launchToken+'.json'))
   return ($q -and $q.requestId -ceq $Lease.requestId -and $q.browser -ceq $Lease.browser -and $q.scanSlot -ceq $Lease.slot -and $r -and $r.nonce -ceq $Lease.launchToken -and $r.requestId -ceq $Lease.requestId -and $r.scanSlot -ceq $Lease.slot -and $r.mode -ceq 'start' -and $r.ok -eq $true)
  }
  'competitor'{
   $q=Read-ScanRecoveryJson (Join-Path $runtime ('competitor-'+$Lease.requestId+'.json'))
   return ($q -and $q.requestId -ceq $Lease.requestId -and $q.browser -ceq $Lease.browser -and $q.scanSlot -ceq $Lease.slot -and $q.scope -ceq 'competitors' -and !$q.mode -and $Lease.launchToken -ceq $Lease.requestId)
  }
  'recovery'{
   if($Lease.browser -cne 'edge' -or $Lease.launchToken -cne $Lease.requestId){return $false}
   $q=Read-ScanRecoveryJson (Join-Path $runtime ('model-edge-'+$Lease.requestId+'.json'))
   if(!$q){$q=Read-ScanRecoveryJson (Join-Path $runtime 'edge-request.json')}
   return ($q -and $q.runId -ceq $Lease.requestId -and $q.scanSlot -ceq $Lease.slot -and $q.browser -ceq 'edge')
  }
 }
 return $false
}
function Observe-OwnedWindowPublication([string]$RepoPath,[string]$Folder){
 $slot=Get-ScanRecoverySlot;if(!$slot){return}
 # Do not close near a slot boundary or during any actual scheduled work.
 $now=[DateTimeOffset]::UtcNow
 if((Get-NextScanTime $slot) -le $now.AddMinutes(5)){return}
 $leases=@(Get-ChildItem -LiteralPath $Folder -Filter 'owned-window-lease-*.json' -File -ErrorAction SilentlyContinue|Where-Object {$_.LastWriteTimeUtc -gt $now.UtcDateTime.AddHours(-6)}|ForEach-Object {Read-ScanRecoveryJson $_.FullName}|Where-Object {$_ -and $_.slot -ceq $slot -and $_.created -eq $true -and $_.adopted -eq $false -and (Get-OwnedWindowLeaseRequest $_ $RepoPath $Folder)})
 $supplierFlag=Read-ScanRecoveryJson (Join-Path $RepoPath 'supplier-hub-extension\runtime\supplier-owned-window-enabled.json')
 $supplierEnabled=$supplierFlag -and $supplierFlag.enabled -eq $true -and $supplierFlag.version -ceq '0.1.43'
 if(!$leases.Count -and !$supplierEnabled){return}
 $tasks=@(Get-ScheduledTask -ErrorAction Stop|Where-Object {$_.TaskName -in @('Market Pulse Chrome Start','Market Pulse Result Upload','Market Pulse Supplier Batch Retry','Market Pulse Supplier Edge Standby','Market Pulse Supplier Metrics','Market Pulse Extension Preflight')})
 if($tasks.Count -ne 6 -or @($tasks|Where-Object {$_.State -ne 'Ready'}).Count){return}
 if(@($tasks|ForEach-Object {Get-ScheduledTaskInfo -InputObject $_}|Where-Object {$_.NextRunTime -gt (Get-Date) -and $_.NextRunTime -lt (Get-Date).AddMinutes(2)}).Count){return}
 $q=Read-ScanRecoveryJson (Join-Path $RepoPath 'reports\scheduled-upload-budget.json')
 $supplier=Read-ScanRecoveryJson (Join-Path $RepoPath 'reports\supplier-daily-queue.json')
 if(!$q -or [DateTimeOffset]::Parse($q.scanSlot) -ne [DateTimeOffset]::Parse($slot) -or $q.status -cne 'completed' -or $q.ownStatus -cne 'completed' -or !$supplier -or $supplier.status -cne 'published' -or $supplier.day -cne $slot.Substring(0,10)){return}
 $due=Test-CompetitorScanDue $slot
 $comp=if($due){Read-ScanRecoveryJson (Get-CompetitorQueuePath $RepoPath $slot)}else{$null}
 if($due -and (!$comp -or $comp.state -cne 'complete')){return}
 $blue=@(Get-ChildItem (Join-Path $RepoPath 'reports') -Filter ('blue-recovery-'+(Get-ScanSlotKey $slot)+'-*.json') -File -ErrorAction Stop|ForEach-Object {Read-ScanRecoveryJson $_.FullName})
 if(@($blue|Where-Object {!$_ -or $_.state -cnotin @('complete','partial','unresolved','deferred')}).Count){return}
 $commits=@($q.publicationReceipt.commit,$supplier.publicationCommit,$comp.finalCommit)+@($blue|ForEach-Object {$_.finalCommit})
 $commits=@($commits|Where-Object {$_ -cmatch '^[a-f0-9]{40}$'}|Select-Object -Unique)
 $cachePath=Join-Path $RepoPath 'reports\owned-window-downstream-cache.json'
 $cache=Read-ScanRecoveryJson $cachePath
 if((Test-Path $cachePath) -and !$cache){return}
 # Supplier-only observation shares the same limiter; once all current exact
 # commits are cached with successful jobs, do not make extra API calls.
 if(!$leases.Count -and $cache){
  $already=@(foreach($commit in $commits){$p=Read-ScanRecoveryJson (Join-Path $RepoPath ('reports\deployment-observation-'+$commit+'.json'));if($p){Get-OwnedWindowDownstreamProof $commit $p $cache.runs}})
  if($commits.Count -and $already.Count -eq $commits.Count){return}
 }
 # Shared API limiter: one list per ten minutes, at most one exact terminal job
 # receipt per observation. Never accept an all-skipped success or stale head.
 if(!$cache -or $now -ge [DateTimeOffset]::Parse($cache.checkedAt).AddMinutes(10)){
  $prior=@($cache.runs|Where-Object {$_.jobChecked -eq $true})
  $cache=[pscustomobject]@{checkedAt=$now.ToString('o');runs=@()}
  Write-ScanRecoveryJson $cachePath $cache
  $r=Invoke-MarketPulseDeploymentApi -Uri 'https://api.github.com/repos/kvicious23-eng/market-pulse-dashboard/actions/runs?event=workflow_run&per_page=50' -Headers @{'User-Agent'='MarketPulse-ClosureProof';Accept='application/vnd.github+json'} -TimeoutSec 15
  $cache.runs=@($r.workflow_runs|Where-Object {$_.path -cin @('.github/workflows/public-dashboard.yml','.github/workflows/redwolf-public.yml')}|Select-Object name,path,display_title,event,status,conclusion,id,updated_at,head_repository,head_sha,head_branch,@{n='jobChecked';e={$false}},@{n='publishVerified';e={$false}})
  foreach($run in $cache.runs){$old=@($prior|Where-Object {$_.id -eq $run.id -and $_.path -ceq $run.path -and $_.head_sha -ceq $run.head_sha -and $_.updated_at -ceq $run.updated_at});if($old.Count -eq 1){$run.jobChecked=$true;$run.publishVerified=$old[0].publishVerified}}
  Write-ScanRecoveryJson $cachePath $cache
 }
 $pending=@($cache.runs|Where-Object {$_.head_sha -cin $commits -and $_.head_branch -ceq 'main' -and $_.status -ceq 'completed' -and $_.conclusion -ceq 'success' -and $_.event -ceq 'workflow_run' -and $_.head_repository.full_name -ceq 'kvicious23-eng/market-pulse-dashboard' -and $_.display_title -match '^MP-(CF|REDWOLF):[a-f0-9]{40}:[1-9][0-9]*$' -and [string]$_.id -match '^[1-9][0-9]*$' -and !$_.jobChecked})
 if($pending.Count){
  $run=$pending[0]
  $j=Invoke-MarketPulseDeploymentApi -Uri ('https://api.github.com/repos/kvicious23-eng/market-pulse-dashboard/actions/runs/'+$run.id+'/jobs?per_page=10') -Headers @{'User-Agent'='MarketPulse-ClosureProof';Accept='application/vnd.github+json'} -TimeoutSec 15
  $run.publishVerified=Test-OwnedWindowPublishJob $run $j.jobs
  $run.jobChecked=$true
  Write-ScanRecoveryJson $cachePath $cache
 }
 $deployments=@(foreach($commit in $commits){$p=Read-ScanRecoveryJson (Join-Path $RepoPath ('reports\deployment-observation-'+$commit+'.json'));if($p){Get-OwnedWindowDownstreamProof $commit $p $cache.runs}})
 if($deployments.Count -ne $commits.Count){return}
 # Recheck exact snapshots after bounded API call, before emitting any proof.
 if((Get-ScanRecoverySlot) -cne $slot){return}
 $freshTasks=@(Get-ScheduledTask -ErrorAction Stop|Where-Object {$_.TaskName -in $tasks.TaskName})
 if($freshTasks.Count -ne 6 -or @($freshTasks|Where-Object {$_.State -ne 'Ready'}).Count){return}
 if((ConvertTo-Json (Read-ScanRecoveryJson (Join-Path $RepoPath 'reports\scheduled-upload-budget.json')) -Depth 20 -Compress) -cne (ConvertTo-Json $q -Depth 20 -Compress)){return}
 if((ConvertTo-Json (Read-ScanRecoveryJson (Join-Path $RepoPath 'reports\supplier-daily-queue.json')) -Depth 20 -Compress) -cne (ConvertTo-Json $supplier -Depth 20 -Compress)){return}
 if($due -and (ConvertTo-Json (Read-ScanRecoveryJson (Get-CompetitorQueuePath $RepoPath $slot)) -Depth 20 -Compress) -cne (ConvertTo-Json $comp -Depth 20 -Compress)){return}
 # Production proof is computed by a separate Node module from exact snapshots.
 $proofScript=Join-Path $RepoPath 'scripts\owned-window-proof-cli.mjs'
 foreach($l in $leases){
  $inputData=@{lease=$l;now=[DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds();activeSlot=$slot;activeTasks=@();queue=$q;competitorDue=$due;competitor=$comp;blue=$blue;supplier=$supplier;deployments=$deployments}
  $json=ConvertTo-Json -InputObject $inputData -Depth 20 -Compress
  $raw=$json|& node $proofScript
  if($LASTEXITCODE -ne 0 -or !$raw){continue}
  $proof=$raw|ConvertFrom-Json
  if($proof -and $proof.leaseNonce -ceq $l.nonce){Write-ScanRecoveryJson (Join-Path $RepoPath ('chrome-extension\runtime\owned-window-proof-'+$l.nonce+'.json')) $proof}
 }
}
