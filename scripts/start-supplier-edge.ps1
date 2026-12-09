param([string]$RepoPath=(Split-Path $PSScriptRoot -Parent))
$ErrorActionPreference='Stop'
. (Join-Path $PSScriptRoot 'supplier-daily.ps1')
. (Join-Path $PSScriptRoot 'supplier-deadline.ps1')
$root=Join-Path ([Environment]::GetFolderPath('UserProfile')) 'Downloads'
$queue=Invoke-SupplierDeadline $RepoPath $root ([DateTimeOffset]::UtcNow)
if ($queue) {
  $status=[Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes('{"operation":"daily_status"}'))
  $reply=(& (Join-Path $PSScriptRoot 'supplier-daily-bridge.ps1') -RepoPath $RepoPath -RequestBase64 $status) | ConvertFrom-Json
  if (!$reply.ok) { throw 'Supplier publication status check failed' }
  return
}
$edge=Join-Path (Join-Path $env:SystemDrive 'Program Files (x86)') 'Microsoft\Edge\Application\msedge.exe'
$profile=Join-Path $env:LOCALAPPDATA 'MarketPulse\SupplierEdgeDaily'
$extension=Join-Path $RepoPath 'supplier-hub-extension'
if(!(Test-Path -LiteralPath (Join-Path $extension 'manifest.json'))){throw 'Supplier extension missing'}
. (Join-Path $PSScriptRoot 'supplier-browser-launch.ps1')
Invoke-SupplierBrowserLaunch { Start-Process $edge -WindowStyle Minimized -ArgumentList @(('--user-data-dir="'+$profile+'"'),('--load-extension="'+$extension+'"'),'--no-first-run','--no-default-browser-check','about:blank') }
