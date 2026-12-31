$ErrorActionPreference='Stop'
. (Join-Path $PSScriptRoot 'scan-recovery.ps1')
. (Join-Path $PSScriptRoot 'supplier-owned-closure-proof.ps1')
# Synthetic source snapshots and no OS task, process, repository lock or API access.
$now=[DateTimeOffset]::Parse('2026-12-31T08:40:00+09:00')
$slot='2026-12-31T07:00+09:00';$day='2026-12-31';$sha='a'*40;$id='b'*32
$names=@('Market Pulse Chrome Start','Market Pulse Result Upload','Market Pulse Supplier Batch Retry','Market Pulse Supplier Edge Standby','Market Pulse Supplier Metrics','Market Pulse Extension Preflight')
function Get-ScheduledTask {foreach($n in $names){[pscustomobject]@{TaskName=$n;State=$script:taskState}}}
function Get-ScheduledTaskInfo {param([Parameter(ValueFromPipeline=$true)]$InputObject);process{[pscustomobject]@{NextRunTime=$now.LocalDateTime.AddHours(1)}}}
function Get-ScanRecoverySlot {$slot}
function Get-NextScanTime {[DateTimeOffset]::Parse('2026-12-31T12:00+09:00')}
function Test-CompetitorScanDue {$false}
function Get-ScanSlotKey {'202612310700'}
function Check($value,$why){if(!$value){throw $why}}
$script:taskState='Ready'
$dir=Join-Path ([IO.Path]::GetTempPath()) ('mp-supplier-closure-'+[guid]::NewGuid().ToString('N'))
try{
 New-Item -ItemType Directory -Path (Join-Path $dir 'scripts') -Force|Out-Null
 # This is only the exact pure proof CLI and module; no production directories.
 Copy-Item (Join-Path $PSScriptRoot 'supplier-owned-proof-cli.mjs') (Join-Path $dir 'scripts')
 Copy-Item (Join-Path $PSScriptRoot 'owned-window-release-proof.mjs') (Join-Path $dir 'scripts')
 function Save($path,$value){Write-ScanRecoveryJson (Join-Path $dir $path) $value}
 $request=@{day=$day;browser='chrome';leaseNonce=$id;createdAt=$now.AddMinutes(-30).ToUnixTimeMilliseconds()}
 $q=@{scanSlot=$slot;status='completed';ownStatus='completed';publicationReceipt=@{runId=$id;scanSlot=$slot;commit=$sha;pushedAt=$now.AddMinutes(-25).ToString('o')}}
 $supplier=@{day=$day;status='published';publicationCommit=$sha;requestedAt=$now.AddMinutes(-20).ToString('o')}
 $pages=@{state='pages-verified-by-workflow';commit=$sha;conclusion='success';runId='123';confirmedAt=$now.AddMinutes(-10).ToString('o')}
 $runs=@(foreach($v in @(@('.github/workflows/public-dashboard.yml','MP-CF',456),@('.github/workflows/redwolf-public.yml','MP-REDWOLF',789))){@{path=$v[0];display_title=$v[1]+':'+$sha+':123';event='workflow_run';status='completed';conclusion='success';head_repository=@{full_name='kvicious23-eng/market-pulse-dashboard'};head_sha=$sha;head_branch='main';publishVerified=$true;id=$v[2];updated_at=$now.AddMinutes(-5).ToString('o')}})
 Save 'supplier-hub-extension\runtime\supplier-owned-window-enabled.json' @{enabled=$true;version='0.1.43'}
 Save 'reports\scheduled-upload-budget.json' $q
 Save 'reports\supplier-daily-queue.json' $supplier
 Save ('reports\deployment-observation-'+$sha+'.json') $pages
 Save 'reports\owned-window-downstream-cache.json' @{runs=$runs}
 $p=Get-SupplierOwnedClosureProofSnapshot $dir $request $day $now {param($label) Write-Host ("Supplier closure fixture: "+$label)}
 Check ($p -and $p.publicationCommit -ceq $sha -and $p.leaseNonce -ceq $id) 'Exact all-terminal proof missing'
 $runs[0].publishVerified=$false;Save 'reports\owned-window-downstream-cache.json' @{runs=$runs}
 Check (!(Get-SupplierOwnedClosureProofSnapshot $dir $request $day $now)) 'Skipped publish accepted'
 $runs[0].publishVerified=$true;Save 'reports\owned-window-downstream-cache.json' @{runs=$runs}
 $script:taskState='Running';Check (!(Get-SupplierOwnedClosureProofSnapshot $dir $request $day $now)) 'Active task accepted';$script:taskState='Ready'
 $supplier.status='pending';Save 'reports\supplier-daily-queue.json' $supplier
 Check (!(Get-SupplierOwnedClosureProofSnapshot $dir $request $day $now)) 'Pending Supplier accepted'
 $supplier.status='published';Save 'reports\supplier-daily-queue.json' $supplier
 Save 'supplier-hub-extension\runtime\supplier-owned-window-enabled.json' @{enabled=$false;version='0.1.43'}
 Check (!(Get-SupplierOwnedClosureProofSnapshot $dir $request $day $now)) 'Disabled accepted'
 Write-Output 'Supplier HOST closure proof: exact downstream, terminal state, active task, disabled cases passed.'
}finally{Remove-Item -LiteralPath $dir -Recurse -Force}
