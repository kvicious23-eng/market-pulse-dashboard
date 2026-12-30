param([string]$RepoPath='C:\MarketPulse',[switch]$AuditOnly,[string]$AuditSlot)
$ErrorActionPreference='Stop'
. (Join-Path $PSScriptRoot 'extension-preflight.ps1')
function Send-MpPreflightNotice([string]$RepoPath) {
 if([IO.Path]::GetFullPath($RepoPath).TrimEnd('\') -ine 'C:\MarketPulse'){return 'non-production-repo'}
 if((Get-Process -Id $PID).SessionId -eq 0){return 'no-interactive-session'}
 $notice=@"
try {
 Add-Type -AssemblyName System.Windows.Forms
 Add-Type -AssemblyName System.Drawing
 `$n=New-Object System.Windows.Forms.NotifyIcon
 try {
  `$n.Icon=[System.Drawing.SystemIcons]::Warning
  `$n.Visible=`$true
  `$n.BalloonTipTitle='Market Pulse: pre-slot extension warning'
  `$n.BalloonTipText='Check Market Pulse extension registration now. Review reports/extension-preflight receipt. No browser settings were changed.'
  `$n.BalloonTipIcon=[System.Windows.Forms.ToolTipIcon]::Warning
  `$n.ShowBalloonTip(5000)
  Start-Sleep -Seconds 6
 } finally {`$n.Dispose()}
} catch {exit 1}
"@
 $encoded=[Convert]::ToBase64String([Text.Encoding]::Unicode.GetBytes($notice))
 $child=Start-MarketPulseHiddenPowerShell -FilePath "$env:SystemRoot\System32\WindowsPowerShell\v1.0\powershell.exe" -Arguments ('-NoProfile -NonInteractive -STA -WindowStyle Hidden -EncodedCommand '+$encoded);$child.Dispose()
 return 'dispatched'
}
function Write-MpPreflightReceipt($Path,$Receipt) {
 $temp=$Path+'.'+[guid]::NewGuid().ToString('N')+'.tmp'
 [IO.File]::WriteAllText($temp,($Receipt|ConvertTo-Json -Depth 8),(New-Object Text.UTF8Encoding($false)))
 try{if(Test-Path -LiteralPath $Path){[IO.File]::Replace($temp,$Path,$null)}else{[IO.File]::Move($temp,$Path)}}finally{if(Test-Path -LiteralPath $temp){[IO.File]::Delete($temp)}}
}
$now=[DateTimeOffset]::Now
if($AuditOnly){
 $slot=[DateTimeOffset]::Parse($AuditSlot)
 @(Get-MpPreflightTargets $slot $env:LOCALAPPDATA $RepoPath|ForEach-Object {Get-MpExtensionRegistration $_})|ConvertTo-Json -Depth 7 -Compress;return
}
if([IO.Path]::GetFullPath($RepoPath).TrimEnd('\') -ine 'C:\MarketPulse'){throw 'production path required; use AuditOnly for inspection'}
$slot=Get-MpPreflightSlot $now
if(!$slot){return}
$mutex=New-Object Threading.Mutex($false,'Local\MarketPulse.ExtensionPreflight')
$held=$false
try{
 try{$held=$mutex.WaitOne(0)}catch [Threading.AbandonedMutexException]{$held=$true}
 if(!$held){return}
 $key=$slot.ToString('yyyyMMddHHmm')
 $reports=Join-Path $RepoPath 'reports'
 [IO.Directory]::CreateDirectory($reports)|Out-Null
 $path=Join-Path $reports ('extension-preflight-'+$key+'.json')
 if(Test-Path -LiteralPath $path){return}
 $download=Join-Path ([Environment]::GetFolderPath('UserProfile')) 'Downloads\MarketPulse'
 $results=@()
 foreach($target in @(Get-MpPreflightTargets $slot $env:LOCALAPPDATA $RepoPath)){
  try{$results+=,(Invoke-MpPreflightTarget $target $slot $download)}catch{$results+=,[pscustomobject]@{browser=$target.browser;kind=$target.kind;id=$target.id;profile=$target.profile;eligible=$null;developerMode=$null;packageVersion=$null;registeredVersion=$null;workerVersion=$null;workerStatus='inspection-error';restoration='not-confirmed';reasons=@('inspection-error')}}
 }
 $problems=@($results|Where-Object {$_.reasons.Count -gt 0})
 $receipt=[ordered]@{version=1;slot=$slot.ToString('o');observedAt=[DateTimeOffset]::Now.ToString('o');targets=$results;status=$(if($problems.Count){'warning'}else{'metadata-ready'});notification=$(if($problems.Count){'pending'}else{'not-needed'})}
 try{Write-MpPreflightReceipt $path $receipt}catch{try{$null=Send-MpPreflightNotice $RepoPath}catch{};throw}
 if($problems.Count){try{$receipt.notification=Send-MpPreflightNotice $RepoPath}catch{$receipt.notification='dispatch-failed'};Write-MpPreflightReceipt $path $receipt}
 Write-Output ("MP extension preflight: "+$receipt.status+"; slot="+$slot.ToString('o')+"; warnings="+$problems.Count+"; notification="+$receipt.notification)
}finally{if($held){$mutex.ReleaseMutex()};$mutex.Dispose()}