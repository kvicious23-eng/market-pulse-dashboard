# Fail-closed read-only closure proof. Reuse exact Blue evidence; never query GitHub.
. (Join-Path $PSScriptRoot 'owned-window-observation.ps1')
function Get-SupplierOwnedClosureProofSnapshot([string]$RepoPath,$Request,[string]$Today,[DateTimeOffset]$Now,[scriptblock]$Trace) {
 try {
  if($Request.day -cne $Today -or $Request.browser -cnotin @('chrome','edge') -or $Request.leaseNonce -cnotmatch '^[a-f0-9]{32}$' -or $Request.createdAt -isnot [ValueType]){return}
  if($Trace){& $Trace 'request-valid'}
  $created=[long]$Request.createdAt
  if($created -lt $Now.AddHours(-15).ToUnixTimeMilliseconds() -or $created -gt $Now.ToUnixTimeMilliseconds()){return}
  if($Trace){& $Trace 'age-valid'}
  $flag=Read-ScanRecoveryJson (Join-Path $RepoPath 'supplier-hub-extension\runtime\supplier-owned-window-enabled.json')
  if(!$flag -or $flag.enabled -ne $true -or $flag.version -cne '0.1.43'){return}
  if($Trace){& $Trace 'activation-valid'}
  $slot=Get-ScanRecoverySlot $Now
  if(!$slot -or $slot.Substring(0,10) -cne $Today -or (Get-NextScanTime $slot) -le $Now.AddMinutes(30)){return}
  if($Trace){& $Trace 'slot-valid'}
  $names=@('Market Pulse Chrome Start','Market Pulse Result Upload','Market Pulse Supplier Batch Retry','Market Pulse Supplier Edge Standby','Market Pulse Supplier Metrics','Market Pulse Extension Preflight')
  $tasks=@(Get-ScheduledTask -ErrorAction Stop|Where-Object {$_.TaskName -cin $names})
  if($tasks.Count -ne $names.Count -or @($tasks|Where-Object {$_.State -ne 'Ready'}).Count){return}
  if(@($tasks|ForEach-Object {Get-ScheduledTaskInfo -InputObject $_}|Where-Object {$_.NextRunTime -gt $Now.LocalDateTime -and $_.NextRunTime -lt $Now.LocalDateTime.AddMinutes(2)}).Count){return}
  if($Trace){& $Trace 'tasks-idle'}
  $reports=Join-Path $RepoPath 'reports'
  $q=Read-ScanRecoveryJson (Join-Path $reports 'scheduled-upload-budget.json')
  $supplier=Read-ScanRecoveryJson (Join-Path $reports 'supplier-daily-queue.json')
  if(!$supplier -or $supplier.day -cne $Today -or $supplier.status -cne 'published' -or $supplier.publicationCommit -cnotmatch '^[a-f0-9]{40}$'){return}
  if($Trace){& $Trace 'supplier-published'}
  $due=Test-CompetitorScanDue $slot
  $comp=if($due){Read-ScanRecoveryJson (Join-Path $reports ('competitor-phase-'+(Get-ScanSlotKey $slot)+'.json'))}else{$null}
  $blue=@(Get-ChildItem $reports -Filter ('blue-recovery-'+(Get-ScanSlotKey $slot)+'-*.json') -File -ErrorAction Stop|ForEach-Object {Read-ScanRecoveryJson $_.FullName})
  $cache=Read-ScanRecoveryJson (Join-Path $reports 'owned-window-downstream-cache.json')
  if(!$cache -or !$cache.runs){return}
  if($Trace){& $Trace 'cache-present'}
  $commits=@($q.publicationReceipt.commit,$supplier.publicationCommit,$comp.finalCommit)+@($blue|ForEach-Object {$_.finalCommit})
  if($Trace){& $Trace 'cache-present'}
  $commits=@($commits|Where-Object {$_ -cmatch '^[a-f0-9]{40}$'}|Select-Object -Unique)
  $deployments=@(foreach($commit in $commits){$p=Read-ScanRecoveryJson (Join-Path $reports ('deployment-observation-'+$commit+'.json'));if($p){Get-OwnedWindowDownstreamProof $commit $p $cache.runs}})
  if(!$commits.Count -or $deployments.Count -ne $commits.Count){return}
  if($Trace){& $Trace 'downstream-exact'}
  $lease=@{nonce=$Request.leaseNonce;requestId=$Request.leaseNonce;createdAt=$created;kind='supplier';browser=$Request.browser;slot=$slot}
  $data=@{lease=$lease;now=$Now.ToUnixTimeMilliseconds();activeSlot=$slot;activeTasks=@();queue=$q;competitorDue=$due;competitor=$comp;blue=$blue;supplier=$supplier;deployments=$deployments}
  $wire=ConvertTo-Json -InputObject $data -Depth 20 -Compress
  $raw=$wire|& node (Join-Path $RepoPath 'scripts\supplier-owned-proof-cli.mjs')
  if($Trace){
   & $Trace ('node-exit:'+$LASTEXITCODE+'; output-present:'+ [bool]$raw)
   & $Trace ('types: queue='+$q.GetType().Name+'; blueCount='+@($blue).Count+'; deploymentCount='+@($deployments).Count+'; created='+$created.GetType().Name+'; now='+$Now.ToUnixTimeMilliseconds().GetType().Name)
   & $Trace ('time-types: pushed='+$q.publicationReceipt.pushedAt.GetType().Name+'; requested='+$supplier.requestedAt.GetType().Name+'; confirmed='+$deployments[0].pages.confirmedAt.GetType().Name)
  }
  if($LASTEXITCODE -ne 0 -or !$raw){return}
  if($Trace){& $Trace 'node-proof-output'}
  $proof=$raw|ConvertFrom-Json
  if(!$proof -or $proof.leaseNonce -cne $Request.leaseNonce){return}
  if($Trace){& $Trace 'node-proof-valid'}
  # Snapshot recheck: no closure if the slot, queue, recovery or task changed.
  if((Get-ScanRecoverySlot) -cne $slot){return}
  $freshTasks=@(Get-ScheduledTask -ErrorAction Stop|Where-Object {$_.TaskName -cin $names})
  if($freshTasks.Count -ne $names.Count -or @($freshTasks|Where-Object {$_.State -ne 'Ready'}).Count){return}
  $freshBlue=@(Get-ChildItem $reports -Filter ('blue-recovery-'+(Get-ScanSlotKey $slot)+'-*.json') -File -ErrorAction Stop|ForEach-Object {Read-ScanRecoveryJson $_.FullName})
  if((ConvertTo-Json -InputObject $freshBlue -Depth 20 -Compress) -cne (ConvertTo-Json -InputObject $blue -Depth 20 -Compress)){return}
  if((ConvertTo-Json (Read-ScanRecoveryJson (Join-Path $reports 'scheduled-upload-budget.json')) -Depth 20 -Compress) -cne (ConvertTo-Json $q -Depth 20 -Compress)){return}
  if((ConvertTo-Json (Read-ScanRecoveryJson (Join-Path $reports 'supplier-daily-queue.json')) -Depth 20 -Compress) -cne (ConvertTo-Json $supplier -Depth 20 -Compress)){return}
  if($due -and (ConvertTo-Json (Read-ScanRecoveryJson (Join-Path $reports ('competitor-phase-'+(Get-ScanSlotKey $slot)+'.json'))) -Depth 20 -Compress) -cne (ConvertTo-Json $comp -Depth 20 -Compress)){return}
  if($Trace){& $Trace 'snapshots-unchanged'}
  $proof|Add-Member NoteProperty day $Today
  $proof|Add-Member NoteProperty publicationCommit $supplier.publicationCommit
  return $proof
 }catch{if($Trace){& $Trace ('exception:'+$_.Exception.GetType().Name+':line:'+$_.InvocationInfo.ScriptLineNumber)};return}
}

function Get-SupplierOwnedClosureProof([string]$RepoPath,$Request,[string]$Today,[DateTimeOffset]$Now) {
 $locks=@()
 try{
  foreach($name in @('Local\MarketPulse.BlueRecoveryPoll','Local\MarketPulse.UploadSupervisor.CMarketPulse')){
   $m=New-Object Threading.Mutex($false,$name)
   try{$held=$m.WaitOne(0)}catch [Threading.AbandonedMutexException]{$held=$true}
   if(!$held){$m.Dispose();return}
   $locks+=@($m)
  }
  $locks+=@(Enter-MarketPulseRepositoryLock $RepoPath 0)
  Get-SupplierOwnedClosureProofSnapshot $RepoPath $Request $Today $Now
 }catch{return}finally{foreach($m in $locks){$m.ReleaseMutex();$m.Dispose()}}
}