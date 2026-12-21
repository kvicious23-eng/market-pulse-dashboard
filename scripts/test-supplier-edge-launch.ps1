$ErrorActionPreference='Stop'
. (Join-Path $PSScriptRoot 'supplier-browser-launch.ps1')
$previous=[Environment]::GetEnvironmentVariable('ComSpec','Process')
$expected=Join-Path ([Environment]::GetFolderPath('System')) 'cmd.exe'
$folder=Join-Path ([IO.Path]::GetTempPath()) ('SupplierLaunch-'+[guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory $folder|Out-Null
try {
  $out=Join-Path $folder 'child.txt'
  $code="[IO.File]::WriteAllText('"+$out.Replace("'","''")+"',[Environment]::GetEnvironmentVariable('ComSpec','Process'))"
  $encoded=[Convert]::ToBase64String([Text.Encoding]::Unicode.GetBytes($code))
  foreach($initial in @($null,'invalid-test-command-interpreter')) {
    [Environment]::SetEnvironmentVariable('ComSpec',$initial,'Process')
    Invoke-SupplierBrowserLaunch {
      if($env:ComSpec -ine $expected){throw 'ComSpec not restored in launch context'}
      $child=Start-Process (Join-Path $PSHOME 'powershell.exe') -ArgumentList @('-NoProfile','-NonInteractive','-EncodedCommand',$encoded) -Wait -PassThru
      if($child.ExitCode -ne 0 -or [IO.File]::ReadAllText($out) -ine $expected){throw 'Browser child did not inherit ComSpec'}
    }
    if([Environment]::GetEnvironmentVariable('ComSpec','Process') -cne $initial){throw 'Parent environment was changed'}
    $failed=$false
    try{Invoke-SupplierBrowserLaunch {throw 'fixture_launch_failure'}}catch{$failed=$_.Exception.Message -eq 'fixture_launch_failure'}
    if(!$failed -or [Environment]::GetEnvironmentVariable('ComSpec','Process') -cne $initial){throw 'Launch failure did not restore parent environment'}
  }
  Write-Host 'Supplier Edge launch: missing/invalid ComSpec, actual child inheritance and error cleanup passed.'
} finally {
  [Environment]::SetEnvironmentVariable('ComSpec',$previous,'Process')
  Remove-Item -LiteralPath $folder -Recurse -Force
}

# Ordinary Supplier profile fixture: only the user-approved Default is usable.
. (Join-Path $PSScriptRoot 'supplier-edge-profile.ps1')
$fixture=Join-Path ([IO.Path]::GetTempPath()) ('SupplierEdgeProfile-'+[guid]::NewGuid().ToString('N'))
$root=Join-Path $fixture 'User Data'
$ext=Join-Path $fixture 'Supplier'
$id='djmlkkflbncanonpjhkdhghjmcompjnp'
function Write-LocalState($last,$active,$cached) {
  $cache=@{};foreach($name in $cached){$cache[$name]=@{name='fixture'}}
  @{profile=@{last_used=$last;last_active_profiles=@($active);info_cache=$cache}}|ConvertTo-Json -Depth 8|Set-Content (Join-Path $root 'Local State') -Encoding UTF8
}
function Write-Installation($name,$entry) {
  $p=Join-Path $root $name;New-Item $p -ItemType Directory -Force|Out-Null
  @{extensions=@{settings=@{$id=$entry}}}|ConvertTo-Json -Depth 8|Set-Content (Join-Path $p 'Secure Preferences') -Encoding UTF8
}
function Expect-Denied($expected,[int]$count=0) {
  $actual='';try{Get-SupplierEdgeLaunchPlan $root $ext $count|Out-Null}catch{$actual=$_.Exception.Message}
  if($actual -cne $expected){throw "Expected $expected, got $actual"}
}
try {
  New-Item $root,$ext -ItemType Directory -Force|Out-Null
  '{}'|Set-Content (Join-Path $ext 'manifest.json') -Encoding ASCII
  Write-LocalState 'Profile 3' @('Profile 3') @('Profile 3')
  Write-Installation 'Profile 3' @{path=$ext;state=1}
  Expect-Denied 'supplier_edge_approved_profile_missing'
  Write-Installation 'Default' @{path=$ext;disable_reasons=@()}
  Write-LocalState 'Default' @('Default') @('Default')
  Expect-Denied 'supplier_edge_approved_extension_missing_or_ambiguous'
  Remove-Item (Join-Path $root 'Profile 3') -Recurse -Force
  $p=Get-SupplierEdgeLaunchPlan $root $ext 0
  if(!$p.ShouldLaunch -or $p.Profile -cne 'Default' -or $p.Arguments -notcontains '--profile-directory="Default"' -or @($p.Arguments|Where-Object {$_ -match '^--load-extension|^--profile-directory=.*Profile 3'}).Count){throw 'Wrong Supplier Edge launch plan'}
  if((Get-SupplierEdgeLaunchPlan $root $ext 1).ShouldLaunch){throw 'Duplicate Edge start was allowed'}
  Expect-Denied 'supplier_edge_process_ambiguous' 2
  Write-LocalState 'Profile 3' @('Profile 3') @('Default','Profile 3')
  Expect-Denied 'supplier_edge_profile_changed'
  Write-LocalState 'Default' @('Default','Profile 3') @('Default','Profile 3')
  Expect-Denied 'supplier_edge_active_profile_ambiguous' 1
  Write-LocalState 'Default' @() @('Default')
  Expect-Denied 'supplier_edge_active_profile_ambiguous' 1
  if(!(Get-SupplierEdgeLaunchPlan $root $ext 0).ShouldLaunch){throw 'Closed approved profile could not launch'}
  Write-LocalState 'Default' @('Default') @('Default')
  Write-Installation 'Default' @{path=$ext;disable_reasons=@(1)}
  Expect-Denied 'supplier_edge_approved_extension_missing_or_ambiguous'
  Write-Installation 'Default' @{path=$ext;disable_reasons=@()}
  Remove-Item (Join-Path $ext 'manifest.json')
  Expect-Denied 'supplier_edge_extension_source_missing'
  '{}'|Set-Content (Join-Path $ext 'manifest.json') -Encoding ASCII
  '{broken'|Set-Content (Join-Path $root 'Local State')
  Expect-Denied 'supplier_edge_profile_state_unavailable'
  Write-Host 'Supplier Edge approved profile, explicit launch, active profile mismatch, registration ambiguity/disable and duplicate prevention passed.'
} finally {Remove-Item -LiteralPath $fixture -Recurse -Force -ErrorAction SilentlyContinue}

# The ordinary browser process frequently has no --user-data-dir argument.
$standard=Get-SupplierEdgeUserDataPath
$ordinary=[pscustomobject]@{CommandLine='"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" about:blank'}
$explicit=[pscustomobject]@{CommandLine=('msedge.exe --user-data-dir="'+$standard+'" --profile-directory=Default about:blank')}
$quoted=[pscustomobject]@{CommandLine=('msedge.exe "--user-data-dir='+$standard+'" about:blank')}
$other=[pscustomobject]@{CommandLine='msedge.exe --user-data-dir="C:\Other Edge" about:blank'}
$child=[pscustomobject]@{CommandLine='msedge.exe --type=renderer'}
if((Get-SupplierEdgeMainProcessCount @($ordinary,$other,$child) $standard) -ne 1){throw 'Ordinary process not counted exactly once'}
if((Get-SupplierEdgeMainProcessCount @($explicit,$quoted) $standard) -ne 2){throw 'Explicit ordinary processes not counted'}
if((Get-SupplierEdgeMainProcessCount @($other) $standard) -ne 0){throw 'Another browser root counted as ordinary'}
foreach($bad in @('msedge.exe --user-data-dir "C:\Other Edge"','msedge.exe --user-data-dir=C:\One --user-data-dir=C:\Two')){
  $denied=$false;try{Get-SupplierEdgeMainProcessCount @([pscustomobject]@{CommandLine=$bad}) $standard|Out-Null}catch{$denied=$true}
  if(!$denied){throw 'Ambiguous browser command line accepted'}
}
Write-Host 'Supplier ordinary Edge process-root classification passed.'
