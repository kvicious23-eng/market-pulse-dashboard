$ErrorActionPreference='Stop'
. (Join-Path $PSScriptRoot 'hidden-powershell.ps1')
$root=Join-Path ([IO.Path]::GetTempPath()) ('MPHidden-'+[guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory $root|Out-Null
$old=$env:MARKET_PULSE_TEST_HIDDEN
try{
 $env:MARKET_PULSE_TEST_HIDDEN='inherited-marker'
 $code=@"
Add-Type -Namespace MPNative -Name Console -MemberDefinition '[System.Runtime.InteropServices.DllImport("kernel32.dll")] public static extern System.IntPtr GetConsoleWindow();'
"@
 $code+=[Environment]::NewLine+'$f=New-Object System.Windows.Forms.Form;try{[pscustomobject]@{console=[MPNative.Console]::GetConsoleWindow().ToInt64();session=(Get-Process -Id $PID).SessionId;pid=$PID;cwd=(Get-Location).Path;env=$env:MARKET_PULSE_TEST_HIDDEN;gui=$f.Handle.ToInt64()}|ConvertTo-Json -Compress|Set-Content -LiteralPath "'+(Join-Path $root 'receipt.json')+'"}finally{$f.Dispose()};exit 37'
 $code='Add-Type -AssemblyName System.Windows.Forms;'+[Environment]::NewLine+$code
 $encoded=[Convert]::ToBase64String([Text.Encoding]::Unicode.GetBytes($code))
 $p=Start-MarketPulseHiddenPowerShell -FilePath (Join-Path $PSHOME 'powershell.exe') -Arguments ('-NoProfile -NonInteractive -STA -EncodedCommand '+$encoded)
 try{
  if(!$p.WaitForExit(15000)){throw 'Probe timed out'}
  if($p.ExitCode -ne 37){throw "Exit mismatch $($p.ExitCode)"}
  $r=Get-Content (Join-Path $root 'receipt.json') -Raw|ConvertFrom-Json
  if($r.console -ne 0 -or $r.pid -ne $p.Id -or $r.session -ne (Get-Process -Id $PID).SessionId -or $r.cwd -ne (Get-Location).ProviderPath -or $r.env -ne 'inherited-marker' -or $r.gui -eq 0){throw "Hidden child invariant $($r|ConvertTo-Json -Compress)"}
 }finally{if(!$p.HasExited){$p.Kill()};$p.Dispose()}
 'Real PowerShell child console=0, exact child PID/exit/environment/cwd and GUI session verified.'
}finally{$env:MARKET_PULSE_TEST_HIDDEN=$old;Remove-Item $root -Recurse -Force -ErrorAction SilentlyContinue}