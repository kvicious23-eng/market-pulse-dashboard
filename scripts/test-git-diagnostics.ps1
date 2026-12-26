$ErrorActionPreference='Stop'
. (Join-Path $PSScriptRoot 'git-timeout.ps1')
function Check($condition,[string]$message){if(-not $condition){throw $message}}
$root=Join-Path ([IO.Path]::GetTempPath()) ('mp-git-diagnostics-'+[guid]::NewGuid().ToString('N'))
$oldDeadline=$env:MARKET_PULSE_UPLOAD_DEADLINE
function Get-Records([string]$Base=$root){@(Get-ChildItem (Join-Path $Base 'reports\git-diagnostics') -Filter '*.json' -Recurse -File -ErrorAction SilentlyContinue|ForEach-Object {Get-Content $_.FullName -Raw -Encoding UTF8|ConvertFrom-Json})}
try{
  Write-Host 'Git diagnostic fixture stage: setup'
  New-Item -ItemType Directory $root -Force|Out-Null
  $env:MARKET_PULSE_UPLOAD_DEADLINE=$null
  $fake=Join-Path $root 'fake-git.exe'
  Write-Host 'Git diagnostic fixture stage: compile-fixture'
  Add-Type -TypeDefinition @'
using System;
using System.Threading;
public class FakeDiagnosticGit {
  public static int Main(string[] args) {
    string verb=args[2];
    if(verb=="diff"||verb=="merge-base") return 1;
    if(verb=="status") { Console.Error.WriteLine("normal progress"); return 0; }
    if(verb=="fetch") { Console.Error.WriteLine("Could not resolve host: private-host"); return 128; }
    if(verb=="pull") { Console.Error.WriteLine("CONFLICT (content): private-file"); return 1; }
    if(verb=="add") { Console.Error.WriteLine("fatal: unable to create index.lock: Permission denied"); return 128; }
    if(verb=="push") {
      Console.Error.WriteLine("! [rejected] main -> main (non-fast-forward)");
      Console.Error.WriteLine("fatal: Authentication failed for https://secretuser:secretpassword@example.invalid/private?token=secretquery");
      Console.Error.WriteLine("Authorization: Bearer secretbearer");
      Console.WriteLine("secretstdout");
      return 1;
    }
    if(verb=="commit"){ Console.Error.WriteLine("unrecognized private payload secretunknown"); return 1; }
    Thread.Sleep(30000);return 0;
  }
}
'@ -OutputAssembly $fake -OutputType ConsoleApplication
  Write-Host 'Git diagnostic fixture stage: compiled'
  $ExpectedSlotStart='2026-12-18T07:00+09:00'
  Write-Host 'Git diagnostic fixture stage: success'
  $r=Invoke-MarketPulseGit -RepoPath $root -Arguments @('status','--porcelain') -Executable $fake
  Check ($r.Code -eq 0 -and @(Get-Records).Count -eq 0) 'Successful Git progress logged as failure'
  Write-Host 'Git diagnostic fixture stage: predicate-exit'
  foreach($a in @(@('diff','--cached','--quiet'),@('merge-base','--is-ancestor','secretref','HEAD'))){
    $r=Invoke-MarketPulseGit -RepoPath $root -Arguments $a -Executable $fake
    Check ($r.Code -eq 1 -and @(Get-Records).Count -eq 0) 'Expected predicate exit logged as failure'
  }
  Write-Host 'Git diagnostic fixture stage: failure-classification'
  foreach($case in @(@('push','non-fast-forward'),@('fetch','network-dns'),@('pull','merge-conflict'),@('add','repository-lock'),@('commit','unclassified'))){
    $r=Invoke-MarketPulseGit -RepoPath $root -Arguments @($case[0],'origin','main','secretargument') -Executable $fake
    $rec=@(Get-Records|Where-Object {$_.operation -eq $case[0]})
    Check ($rec.Count -eq 1 -and $rec[0].exitCode -eq $r.Code -and $case[1] -in $rec[0].categories) ('Missing Git failure evidence: '+$case[0])
    Check ($rec[0].scanSlot -eq '2026-12-18T07:00:00.0000000+09:00' -and $rec[0].command -match '\[redacted\]' -and -not $rec[0].rawOutputStored) 'Correlation/redaction missing'
    Check ($rec[0].stderrLength -gt 0 -and $rec[0].stage -eq 'exit-code') 'Error metadata missing'
    if($case[0] -eq 'push'){Check ($r.ErrorText -match 'secretpassword' -and ($r.Output -join '') -eq 'secretstdout' -and 'authentication' -in $rec[0].categories) 'Original streams or category changed'}
  }
  Write-Host 'Git diagnostic fixture stage: redaction'
  $reports=@(Get-ChildItem (Join-Path $root 'reports\git-diagnostics') -Filter '*.json' -Recurse -File)
  foreach($file in $reports){Check ((Get-Content $file.FullName -Raw -Encoding UTF8) -notmatch 'secret|private-host|private-file|example\.invalid|Authorization:') 'Sensitive output leaked'}
  Write-Host 'Git diagnostic fixture stage: timeout'
  try{Invoke-MarketPulseGit -RepoPath $root -Arguments @('hang') -Executable $fake -TimeoutSeconds 1|Out-Null;throw 'timeout_not_raised'}catch{Check ($_.Exception.Message -eq 'git_command_timeout') 'Timeout contract changed'}
  Write-Host 'Git diagnostic fixture stage: budget'
  $env:MARKET_PULSE_UPLOAD_DEADLINE=[DateTimeOffset]::UtcNow.AddSeconds(-3).ToString('o')
  try{Invoke-MarketPulseGit -RepoPath $root -Arguments @('push') -Executable $fake|Out-Null;throw 'budget_not_raised'}catch{Check ($_.Exception.Message -eq 'upload_time_budget_exhausted') 'Budget contract changed'}
  $env:MARKET_PULSE_UPLOAD_DEADLINE=$null
  try{Invoke-MarketPulseGit -RepoPath $root -Arguments @('push') -Executable (Join-Path $root 'missing.exe')|Out-Null;throw 'start_not_raised'}catch{Check ($_.Exception.Message -ne 'start_not_raised') 'Missing executable did not fail'}
  $stages=@(Get-Records|ForEach-Object {$_.stage})
  foreach($s in @('command-timeout','upload-budget','process-start')){Check ($s -in $stages) ('Missing stage: '+$s)}
  Write-Host 'Git diagnostic fixture stage: report-write-failure'
  $blocked=Join-Path $root 'blocked';New-Item -ItemType Directory $blocked|Out-Null
  [IO.File]::WriteAllText((Join-Path $blocked 'reports'),'not a directory')
  $r=Invoke-MarketPulseGit -RepoPath $blocked -Arguments @('push') -Executable $fake
  Check ($r.Code -eq 1) 'Logging error changed the original Git exit code'
  # The original Git executable must still surface a real Git failure.
  Write-Host 'Git diagnostic fixture stage: real-git'
  $real=Invoke-MarketPulseGit -RepoPath $root -Arguments @('rev-parse','--verify','HEAD')
  Check ($real.Code -ne 0 -and @(Get-Records|Where-Object {$_.operation -eq 'rev-parse' -and 'repository-state' -in $_.categories}).Count -eq 1) 'Real Git diagnostic missing'
  Write-Host 'Git diagnostic fixture stage: complete'
  Write-Host 'PASS Git diagnostics: success, predicates, five failure classes, original streams, secret exclusion, timeout, budget, start failure, report write failure and real Git error.'
}finally{
  $env:MARKET_PULSE_UPLOAD_DEADLINE=$oldDeadline
  Remove-Item -LiteralPath $root -Recurse -Force -ErrorAction SilentlyContinue
}
