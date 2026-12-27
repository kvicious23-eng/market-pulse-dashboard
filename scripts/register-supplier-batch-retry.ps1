param([string]$RepoPath=(Split-Path $PSScriptRoot -Parent))
$ErrorActionPreference='Stop'
$entry=Join-Path $RepoPath 'scripts\start-supplier-batch-retry.ps1'
if(!(Test-Path -LiteralPath $entry)){throw 'Supplier batch retry entry missing'}
$action=New-ScheduledTaskAction -Execute "$env:SystemRoot\System32\WindowsPowerShell\v1.0\powershell.exe" -Argument ('-NoProfile -NonInteractive -WindowStyle Hidden -ExecutionPolicy Bypass -File "'+$entry+'" -RepoPath "'+$RepoPath+'"')
$triggers=@('09:00','09:30','11:00','14:00','18:00'|ForEach-Object {New-ScheduledTaskTrigger -Daily -At ([datetime]::Today.Add([timespan]::Parse($_)))})
$settings=New-ScheduledTaskSettingsSet -StartWhenAvailable -MultipleInstances IgnoreNew -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -ExecutionTimeLimit (New-TimeSpan -Minutes 2)
Register-ScheduledTask -TaskName 'Market Pulse Supplier Batch Retry' -Action $action -Trigger $triggers -Settings $settings -Description '09:00, 09:30, 11:00, 14:00, 18:00 KST only after confirmed missing previous-day CSV; no duplicate export or stale publication.' -Force|Out-Null
