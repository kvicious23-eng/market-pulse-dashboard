param([string]$RepoPath=(Split-Path $PSScriptRoot -Parent))
$ErrorActionPreference='Stop'
$edge=Join-Path (Join-Path $env:SystemDrive 'Program Files (x86)') 'Microsoft\Edge\Application\msedge.exe'
$profile=Join-Path $env:LOCALAPPDATA 'MarketPulse\SupplierEdgeDaily'
$extension=Join-Path $RepoPath 'supplier-hub-extension'
if(!(Test-Path -LiteralPath (Join-Path $extension 'manifest.json'))){throw 'Supplier extension missing'}
Start-Process $edge -WindowStyle Minimized -ArgumentList @(('--user-data-dir="'+$profile+'"'),('--load-extension="'+$extension+'"'),'--no-first-run','--no-default-browser-check','about:blank')
