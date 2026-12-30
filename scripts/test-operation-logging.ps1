$ErrorActionPreference='Stop'
$root=Join-Path ([IO.Path]::GetTempPath()) ('mp-op-log-'+[guid]::NewGuid().ToString('N'))
try {
 foreach($kind in @('supplier','blue')){
  $fixture=Join-Path $root $kind;$scripts=Join-Path $fixture 'scripts';$reports=Join-Path $fixture 'reports'
  New-Item -ItemType Directory $scripts,$reports -Force|Out-Null
  Copy-Item (Join-Path $PSScriptRoot 'scan-recovery.ps1') $scripts
  if($kind -eq 'supplier'){
   Copy-Item (Join-Path $PSScriptRoot 'run-supplier-metrics-upload.ps1') $scripts
   $stub=@'
. (Join-Path $PSScriptRoot 'scan-recovery.ps1')
function Read-SupplierLocalState($p){Get-Content $p -Raw|ConvertFrom-Json}
function Save-SupplierLocalState($p,$q){$q|ConvertTo-Json|Set-Content $p}
function Enter-MarketPulseRepositoryLock($p){$m=New-Object Threading.Mutex($false,('Local\Fixture.'+[guid]::NewGuid()));[void]$m.WaitOne();return $m}
function Publish-SupplierDailyMetrics($RepoPath,$Queue,$DownloadRoot,$Day){[IO.File]::AppendAllText((Join-Path $RepoPath 'published.txt'),'x')}
'@
   [IO.File]::WriteAllText((Join-Path $scripts 'supplier-daily.ps1'),$stub)
   $day=[TimeZoneInfo]::ConvertTime([DateTimeOffset]::UtcNow,[TimeZoneInfo]::FindSystemTimeZoneById('Korea Standard Time')).ToString('yyyy-MM-dd')
   $queue=Join-Path $reports 'supplier-daily-queue.json'
   @{day=$day;status='queued';attempts=0;reason='ready';checkedAt=''}|ConvertTo-Json|Set-Content $queue
   $entry='run-supplier-metrics-upload.ps1';$log='supplier-daily-upload.log'
  }else{
   $entry='run-blue-recovery.ps1';$log='blue-recovery.log'
   $source=[IO.File]::ReadAllText((Join-Path $PSScriptRoot $entry)).Replace('Local\MarketPulse.BlueRecoveryPoll',('Local\Fixture.'+[guid]::NewGuid()))
   [IO.File]::WriteAllText((Join-Path $scripts $entry),$source)
   foreach($f in @('brand-lifecycle','git-timeout','model-edge-recovery','blue-recovery-queue','competitor-phase','completion-upload','owned-window-observation')){[IO.File]::WriteAllText((Join-Path $scripts ($f+'.ps1')),'# isolated fixture')}
   $stub=@'
function Invoke-CompletionUpload {throw 'synthetic completion failure'}
function Get-ScanRecoverySlot {return $null}
function Confirm-BlueIssueLedger($RepoPath,$folder){[IO.File]::AppendAllText((Join-Path $RepoPath 'ledger.txt'),'x')}
function Invoke-CompetitorPhase($RepoPath,$folder){[IO.File]::AppendAllText((Join-Path $RepoPath 'competitor.txt'),'x')}
'@
   [IO.File]::WriteAllText((Join-Path $scripts 'completion-upload.ps1'),$stub)
  }
  $held=[IO.File]::Open((Join-Path $reports $log),[IO.FileMode]::Create,[IO.FileAccess]::ReadWrite,[IO.FileShare]::None)
  try {
   & (Join-Path $PSHOME 'powershell.exe') -NoProfile -NonInteractive -File (Join-Path $scripts $entry) -RepoPath $fixture
   $code=$LASTEXITCODE
   if($kind -eq 'supplier'){
    $q=Get-Content $queue -Raw|ConvertFrom-Json
    $ran=if(Test-Path (Join-Path $fixture 'published.txt')){[IO.File]::ReadAllText((Join-Path $fixture 'published.txt'))}else{''}
    Write-Host "supplier exit=$code status=$($q.status) attempts=$($q.attempts) publishes=$($ran.Length)"
    if($code -ne 0 -or $q.status -ne 'published' -or $q.attempts -ne 1 -or $ran -cne 'x'){throw 'Supplier logging interrupted publication'}
   }else{
    $ran=if(Test-Path (Join-Path $fixture 'ledger.txt')){[IO.File]::ReadAllText((Join-Path $fixture 'ledger.txt'))}else{''}
    Write-Host "blue exit=$code ledgerRuns=$($ran.Length)"
    if($code -ne 0 -or $ran -cne 'x'){throw 'Blue logging interrupted ledger recovery'}
   }
   if(-not @(Get-ChildItem $reports -Filter '*-fallback-*.log').Count){throw 'Missing fallback evidence'}
  }finally{$held.Dispose()}
 }
 Write-Host 'Operation logging fixtures PASS'
}finally{Remove-Item $root -Recurse -Force -ErrorAction SilentlyContinue}
