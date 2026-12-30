# New task only. Never modifies the regular task definitions or browser profiles.
param([string]$RepoPath='C:\MarketPulse',[switch]$Install)
$ErrorActionPreference='Stop'
$name='Market Pulse Extension Preflight'
$times=@('06:55','07:55','11:55','14:55','19:55')
if((Get-TimeZone).Id -cne 'Korea Standard Time'){throw 'KST required'}
$existing=Get-ScheduledTask -TaskName 'Market Pulse Chrome Start' -ErrorAction Stop
if(@($existing.Actions).Count -ne 1 -or $existing.Principal.LogonType -ne 'Interactive' -or $existing.Principal.RunLevel -ne 'Limited'){throw 'unexpected existing task principal/action'}
$wrapper=$existing.Actions[0].Execute
if(!(Test-Path -LiteralPath $wrapper -PathType Leaf) -or [IO.Path]::GetFileName($wrapper) -cne 'MarketPulseHiddenV2.exe'){throw 'approved hidden wrapper missing'}
$runner=Join-Path $RepoPath 'scripts\run-extension-preflight.ps1'
if(!(Test-Path -LiteralPath $runner -PathType Leaf)){throw 'preflight runner missing'}
$argument='-NoProfile -NonInteractive -WindowStyle Hidden -ExecutionPolicy Bypass -File "'+$runner+'" -RepoPath "'+$RepoPath+'"'
$action=New-ScheduledTaskAction -Execute $wrapper -Argument $argument
$triggers=@($times|ForEach-Object {New-ScheduledTaskTrigger -Daily -At $_})
$settings=New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -ExecutionTimeLimit (New-TimeSpan -Minutes 3) -MultipleInstances IgnoreNew
$task=New-ScheduledTask -Action $action -Trigger $triggers -Settings $settings -Principal $existing.Principal -Description 'Read-only MP extension check five minutes before price/inventory slots; bounded official maintenance reload only for an already running verified idle registration. No collection or schedule changes.'
if($Install){
 if([IO.Path]::GetFullPath($RepoPath).TrimEnd('\') -ine 'C:\MarketPulse'){throw 'production repository required'}
 if(Get-ScheduledTask -TaskName $name -ErrorAction SilentlyContinue){throw 'preflight already exists; no overwrite'}
 Register-ScheduledTask -TaskName $name -InputObject $task -ErrorAction Stop|Out-Null
}
$task|Select -ExpandProperty Triggers|Select StartBoundary,Enabled