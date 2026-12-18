param([string]$RepoPath=(Split-Path $PSScriptRoot -Parent))
$ErrorActionPreference='Stop'
. (Join-Path $PSScriptRoot 'supplier-daily.ps1')
. (Join-Path $PSScriptRoot 'supplier-batch-retry.ps1')
. (Join-Path $PSScriptRoot 'supplier-browser-launch.ps1')
. (Join-Path $PSScriptRoot 'browser-profile.ps1')
$now=[DateTimeOffset]::Now
$log=Join-Path $RepoPath 'reports\supplier-batch-retry.log'
function Write-BatchRetryLog([string]$Message){Add-Content -LiteralPath $log -Encoding UTF8 -Value ($now.ToString('o')+' '+$Message)}
$mutex=Enter-MarketPulseRepositoryLock $RepoPath 3
try{$plan=Get-SupplierBatchRetryPlan $RepoPath $now}finally{$mutex.ReleaseMutex();$mutex.Dispose()}
if(!$plan.ready){Write-BatchRetryLog ($plan.scanSlot+' skipped: '+$plan.reason);return}
$ext=Join-Path $RepoPath 'supplier-hub-extension'
if($plan.source -ceq 'edge'){
  $exe=Join-Path (Join-Path $env:SystemDrive 'Program Files (x86)') 'Microsoft\Edge\Application\msedge.exe'
  $profile=Join-Path $env:LOCALAPPDATA 'MarketPulse\SupplierEdgeDaily'
  $installed=@(Get-BrowserExtensionInstallations $profile $ext|Where-Object {$_.Id -ceq 'djmlkkflbncanonpjhkdhghjmcompjnp'})
  if($installed.Count -ne 1){throw 'Expected one Supplier Edge extension installation'}
  $running=@(Get-CimInstance Win32_Process -Filter "Name='msedge.exe'"|Where-Object {$_.CommandLine -and $_.CommandLine.IndexOf($profile,[StringComparison]::OrdinalIgnoreCase) -ge 0 -and $_.CommandLine -notmatch '--type='})
  if(!$running.Count){Invoke-SupplierBrowserLaunch {Start-Process $exe -WindowStyle Minimized -ArgumentList @(('--user-data-dir="'+$profile+'"'),('--load-extension="'+$ext+'"'),'--no-first-run','--no-default-browser-check','about:blank')};Write-BatchRetryLog ($plan.scanSlot+' edge profile launched; awaiting official worker grant')}
  else{Write-BatchRetryLog ($plan.scanSlot+' edge profile already running; awaiting official worker grant')}
}elseif($plan.source -ceq 'chrome'){
  $profiles=@(Get-BrowserExtensionInstallations (Join-Path $env:LOCALAPPDATA 'Google\Chrome\User Data') $ext|Where-Object {$_.Id -ceq 'djmlkkflbncanonpjhkdhghjmcompjnp'})
  if($profiles.Count -ne 1){throw 'Expected one Supplier Chrome extension installation'}
  $exe=@("$env:ProgramFiles\Google\Chrome\Application\chrome.exe","${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe","$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe")|Where-Object {Test-Path -LiteralPath $_}|Select-Object -First 1
  if(!$exe){throw 'Chrome installation missing'}
  if(!(Get-Process chrome -ErrorAction SilentlyContinue)){Invoke-SupplierBrowserLaunch {Start-Process $exe -WindowStyle Minimized -ArgumentList @(('--profile-directory="'+$profiles[0].Profile+'"'),'about:blank')};Write-BatchRetryLog ($plan.scanSlot+' chrome profile launched; awaiting official worker grant')}
  else{Write-BatchRetryLog ($plan.scanSlot+' chrome already running; awaiting official worker grant')}
}
