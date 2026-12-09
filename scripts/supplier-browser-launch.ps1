# Restore the standard Windows command interpreter only in the child launch environment.
# Do not modify machine/user environment variables or browser security policy.
function Invoke-SupplierBrowserLaunch {
  param([Parameter(Mandatory)][scriptblock]$Launch)
  $cmd=Join-Path ([Environment]::GetFolderPath('System')) 'cmd.exe'
  if(-not(Test-Path -LiteralPath $cmd -PathType Leaf)){throw 'Supplier browser command interpreter is unavailable.'}
  $previous=[Environment]::GetEnvironmentVariable('ComSpec','Process')
  try {
    [Environment]::SetEnvironmentVariable('ComSpec',$cmd,'Process')
    & $Launch
  } finally {
    [Environment]::SetEnvironmentVariable('ComSpec',$previous,'Process')
  }
}
