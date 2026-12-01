param([string]$RepoPath=(Split-Path $PSScriptRoot -Parent))
$ErrorActionPreference='Stop'
$entry=Join-Path $RepoPath 'scripts\start-supplier-edge.ps1'
$command='-NoProfile -NonInteractive -WindowStyle Hidden -ExecutionPolicy Bypass -File "'+$entry+'"'
$action=New-ScheduledTaskAction -Execute "$env:SystemRoot\System32\WindowsPowerShell\v1.0\powershell.exe" -Argument $command
$settings=New-ScheduledTaskSettingsSet -StartWhenAvailable -MultipleInstances IgnoreNew -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -RestartCount 2 -RestartInterval (New-TimeSpan -Minutes 2)
Register-ScheduledTask -TaskName 'Market Pulse Supplier Edge Standby' -Action $action -Trigger (New-ScheduledTaskTrigger -Daily -At '08:05') -Settings $settings -Force | Out-Null
