# The approved ordinary Edge Supplier profile is explicit. Never pick another profile
# or create one merely because the persisted extension entry is missing.
. (Join-Path $PSScriptRoot 'browser-profile.ps1')
. (Join-Path $PSScriptRoot 'supplier-browser-launch.ps1')
function Get-SupplierEdgeProfileName { 'Default' }
function Get-SupplierEdgeUserDataPath { Join-Path $env:LOCALAPPDATA 'Microsoft\Edge\User Data' }
# Ordinary Edge may have been opened without --user-data-dir. Count that as
# the standard root; explicit other data roots (including price recovery) are not ours.
function Get-SupplierEdgeMainProcessCount {
  param([object[]]$Processes,[string]$UserDataPath)
  $expected=[IO.Path]::GetFullPath($UserDataPath).TrimEnd('\')
  $standard=[IO.Path]::GetFullPath((Get-SupplierEdgeUserDataPath)).TrimEnd('\')
  $count=0
  foreach($p in $Processes){
    $command=[string]$p.CommandLine
    if(!$command){throw 'supplier_edge_process_state_unavailable'}
    if($command -match '(?:^|\s)--type='){continue}
    $match=[regex]::Match($command,'(?i)(?:^|\s)(?:"--user-data-dir=([^"]+)"|--user-data-dir=(?:"([^"]+)"|([^\s"]+)))(?=\s|$)')
    if($match.Success){
      $root=($match.Groups[1..3]|Where-Object Success|Select-Object -First 1).Value
      if(@([regex]::Matches($command,'(?i)(?:^|\s)"?--user-data-dir(?:=|\s|$)')).Count -ne 1){throw 'supplier_edge_process_root_ambiguous'}
      try{$actual=[IO.Path]::GetFullPath($root).TrimEnd('\')}catch{throw 'supplier_edge_process_root_unavailable'}
    }elseif($command -match '(?i)(?:^|\s)"?--user-data-dir(?:=|\s|$)'){throw 'supplier_edge_process_root_unavailable'}
    else{$actual=$standard}
    if($actual -ieq $expected){$count++}
  }
  return $count
}
function Get-SupplierEdgeLaunchPlan {
  param([string]$UserDataPath,[string]$ExtensionPath,[int]$RunningCount)
  $name=Get-SupplierEdgeProfileName
  if($RunningCount -lt 0 -or $RunningCount -gt 1){throw 'supplier_edge_process_ambiguous'}
  if(!(Test-Path -LiteralPath (Join-Path $UserDataPath $name) -PathType Container)){throw 'supplier_edge_approved_profile_missing'}
  try {$state=Get-Content -LiteralPath (Join-Path $UserDataPath 'Local State') -Raw -Encoding UTF8 -ErrorAction Stop|ConvertFrom-Json -ErrorAction Stop}
  catch {throw 'supplier_edge_profile_state_unavailable'}
  if($state.profile.last_used -cne $name -or -not $state.profile.info_cache.PSObject.Properties[$name]){throw 'supplier_edge_profile_changed'}
  $active=@($state.profile.last_active_profiles|Where-Object {$_})
  if(@($active|Where-Object {$_ -cne $name}).Count -or ($RunningCount -eq 1 -and $active.Count -ne 1)){throw 'supplier_edge_active_profile_ambiguous'}
  if(!(Test-Path -LiteralPath (Join-Path $ExtensionPath 'manifest.json') -PathType Leaf)){throw 'supplier_edge_extension_source_missing'}
  $installed=@(Get-BrowserExtensionInstallations $UserDataPath $ExtensionPath|Where-Object {$_.Id -ceq 'djmlkkflbncanonpjhkdhghjmcompjnp'})
  if($installed.Count -ne 1 -or $installed[0].Profile -cne $name){throw 'supplier_edge_approved_extension_missing_or_ambiguous'}
  [pscustomobject]@{Profile=$name;ShouldLaunch=($RunningCount -eq 0);Arguments=@(('--user-data-dir="'+$UserDataPath+'"'),('--profile-directory="'+$name+'"'),'--no-first-run','--no-default-browser-check','about:blank')}
}
function Start-SupplierEdge {
  param([string]$UserDataPath,[string]$ExtensionPath,[string]$EdgeExe)
  $mutex=New-Object Threading.Mutex($false,'Local\MarketPulse.SupplierEdgeLaunch')
  $held=$false
  try {
    try{$held=$mutex.WaitOne(0)}catch [Threading.AbandonedMutexException]{$held=$true}
    if(!$held){throw 'supplier_edge_launch_already_running'}
    $processes=@(Get-CimInstance Win32_Process -Filter "Name='msedge.exe'" -ErrorAction Stop|Where-Object {$_.CommandLine -notmatch '--type='})
    if(@($processes|Where-Object {!$_.CommandLine}).Count){throw 'supplier_edge_process_state_unavailable'}
    $legacyRoot=Join-Path $env:LOCALAPPDATA 'MarketPulse\SupplierEdgeDaily'
    if(@(Get-BrowserExtensionInstallations $legacyRoot $ExtensionPath).Count){throw 'supplier_edge_legacy_extension_present'}
    $running=Get-SupplierEdgeMainProcessCount $processes $UserDataPath
    $plan=Get-SupplierEdgeLaunchPlan $UserDataPath $ExtensionPath $running
    if(!$plan.ShouldLaunch){return 'already_running'}
    if(!(Test-Path -LiteralPath $EdgeExe -PathType Leaf)){throw 'supplier_edge_executable_missing'}
    # Existing, explicitly approved installed profile only. No load-extension flag,
    # browser restart, automatic profile repair, or credential operation.
    Invoke-SupplierBrowserLaunch {Start-Process $EdgeExe -WindowStyle Minimized -ArgumentList $plan.Arguments}
    return 'launched'
  } finally {if($held){$mutex.ReleaseMutex()};$mutex.Dispose()}
}
