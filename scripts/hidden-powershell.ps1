# Start a real PowerShell child in the existing user session without creating a console.
# Return the actual child handle/PID: callers keep their original wait, timeout,
# exit-code, asynchronous dispatch and process-tree cleanup semantics.
function Start-MarketPulseHiddenPowerShell {
  param([Parameter(Mandatory=$true)][string]$FilePath,[Parameter(Mandatory=$true)][string]$Arguments)
  $p=New-Object Diagnostics.Process
  try {
    $p.StartInfo.FileName=$FilePath
    $p.StartInfo.Arguments=$Arguments
    $p.StartInfo.WorkingDirectory=(Get-Location).ProviderPath
    $p.StartInfo.UseShellExecute=$false
    $p.StartInfo.CreateNoWindow=$true
    if(-not $p.Start()){throw 'PowerShell child did not start'}
    return $p
  } catch {$p.Dispose();throw}
}