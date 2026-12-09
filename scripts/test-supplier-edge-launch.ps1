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
