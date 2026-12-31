$ErrorActionPreference='Stop'
. (Join-Path $PSScriptRoot 'extension-preflight.ps1')
$root=Join-Path ([IO.Path]::GetTempPath()) ('mp-preflight-'+[guid]::NewGuid().ToString('N'))
$profile=Join-Path $root 'Default';$ext=Join-Path $root 'scanner';$id='kdamefecpbfjnhlflnophplopmhkkeab'
New-Item -ItemType Directory $profile,$ext -Force|Out-Null
[IO.File]::WriteAllText((Join-Path $ext 'manifest.json'),'{"version":"1.9.93"}')
$target=[pscustomobject]@{browser='chrome';kind='price';id=$id;profile='Default';root=$root;extension=$ext}
$checks=0
function Assert-That([bool]$Condition,[string]$Label){if(!$Condition){throw "FAILED: $Label"};$script:checks++}
function Save-Meta($Entry,$Dev=$true,[string]$Name='Secure Preferences',[string]$Folder=$profile){
 New-Item -ItemType Directory $Folder -Force|Out-Null
 $ui=@{};if($null -ne $Dev){$ui.developer_mode=$Dev}
 $json=@{extensions=@{ui=$ui;settings=@{$id=$Entry}}}|ConvertTo-Json -Depth 9
 [IO.File]::WriteAllText((Join-Path $Folder $Name),$json)
}
try {
 foreach($h in @(7,8,12,15,20)){
  $slot=[DateTimeOffset]::new(2026,12,31,$h,0,0,[timespan]::FromHours(9))
  Assert-That ((Get-MpPreflightSlot $slot.AddMinutes(-5)) -eq $slot) 'five minute window'
  Assert-That ($null -eq (Get-MpPreflightSlot $slot)) 'no run at slot'
  Assert-That ($null -eq (Get-MpPreflightSlot $slot.AddMinutes(-7))) 'too early'
  $targets=@(Get-MpPreflightTargets $slot $root $root)
  Assert-That ($targets.Count -eq $(if($h -eq 8){5}else{3})) 'price and inventory targets'
 }
 Save-Meta @{path=$ext;location=4}
 $r=Get-MpExtensionRegistration $target
 Assert-That ($r.eligible -eq 1 -and $r.developerMode -eq $true -and !$r.reasons.Count -and $r.packageVersion -eq '1.9.93' -and $null -eq $r.workerVersion) 'healthy metadata, not worker proof'
 Save-Meta @{path=$ext;location=4;disable_reasons=@(1)}
 $r=Get-MpExtensionRegistration $target;Assert-That ($r.eligible -eq 0 -and 'disabled' -in $r.reasons) 'disable'
 Save-Meta @{path=$ext} $false
 $r=Get-MpExtensionRegistration $target;Assert-That ('developer-mode-off' -in $r.reasons) 'developer mode off'
 Save-Meta @{path=$ext} $null
 Assert-That ('developer-mode-unknown' -in (Get-MpExtensionRegistration $target).reasons) 'developer mode unknown'
 Save-Meta @{path=$ext;state=0} $true
 Assert-That ('disabled' -in (Get-MpExtensionRegistration $target).reasons) 'legacy disable'
 Save-Meta @{path=$ext;state=1;manifest=@{version='1.9.92'}}
 Assert-That ('registered-version-mismatch' -in (Get-MpExtensionRegistration $target).reasons) 'registered version mismatch'
 Save-Meta @{path=$ext;state=1} $true 'Preferences'
 Save-Meta @{path=$ext;state=0} $false
 $r=Get-MpExtensionRegistration $target;Assert-That ('metadata-conflict-state' -in $r.reasons -and 'developer-mode-unknown' -in $r.reasons) 'conflicting metadata'
 Remove-Item (Join-Path $profile 'Preferences')
 Save-Meta @{path=$ext}
 Save-Meta @{path=$ext} $true 'Secure Preferences' (Join-Path $root 'Profile 1')
 Assert-That ('eligible-count-2' -in (Get-MpExtensionRegistration $target).reasons) 'ambiguous'
 Remove-Item (Join-Path $root 'Profile 1') -Recurse
 Save-Meta @{}
 Assert-That ('registration-missing' -in (Get-MpExtensionRegistration $target).reasons) 'missing registration'
 [IO.File]::WriteAllText((Join-Path $profile 'Secure Preferences'),'{bad')
 Assert-That ('metadata-unreadable' -in (Get-MpExtensionRegistration $target).reasons) 'corrupt metadata'
 $w=[pscustomobject]@{browser='whale';exe=(Join-Path $root 'Application\whale.exe');root=$root;profile='Default'}
 Assert-That (Test-MpApprovedLiveExecutable $w (Join-Path $root 'Application\5.41.429.7\whale.exe')) 'Whale installed version executable'
 Assert-That (!(Test-MpApprovedLiveExecutable $w (Join-Path $root 'Other\5.41.429.7\whale.exe'))) 'reject unrelated parent'
 Assert-That (!(Test-MpApprovedLiveExecutable $w (Join-Path $root 'Application\fake\whale.exe'))) 'reject unversioned directory'
 Assert-That (!(Test-MpApprovedLiveExecutable $w (Join-Path $root 'Application\5.41.429.7\other.exe'))) 'reject unrelated executable'
 [IO.File]::WriteAllText((Join-Path $root 'Local State'),'{"profile":{"last_used":"Default","profiles_order":["Default"]},"Other":1,"other":2}')
 Assert-That (Test-MpDefaultProfile $w) 'Whale case-sensitive profile JSON'
 [IO.File]::WriteAllText((Join-Path $root 'Local State'),'{"profile":{"last_used":"Default","profiles_order":["Default","Profile 1"]}}')
 Assert-That (!(Test-MpDefaultProfile $w)) 'reject ambiguous Whale profile'
 # Mock maintenance only: no browser launch, login, or real profile operation.
 $script:called=@();$script:responses=@();$script:live=$true;$script:idle=$true;$script:presence='closed'
 function Test-MpExistingBrowser($Target){$script:live}
 function Get-MpBrowserPresence($Target){$script:presence}
 function Test-MpPreflightIdle {$script:idle}
 function Invoke-MpPreflightMaintenance($Target,$Expected,$Mode,$Slot,$DownloadFolder){$script:called+=,$Mode;$v=$script:responses[0];$script:responses=@($script:responses|Select-Object -Skip 1);return $v}
 $slot=[DateTimeOffset]::Now.AddMinutes(5)
 Save-Meta @{path=$ext;disable_reasons=@(1)}
 $r=Invoke-MpPreflightTarget $target $slot $root
 Assert-That ($r.restoration -eq 'manual-browser-approval-required' -and !$script:called.Count) 'never bypass disabled extension'
 Save-Meta @{path=$ext}
 $script:live=$false;$r=Invoke-MpPreflightTarget $target $slot $root
 Assert-That ($r.workerStatus -eq 'closed-no-worker-proof' -and !$script:called.Count -and !$r.reasons.Count) 'intentional close, no cold launch or claimed worker proof'
 $script:presence='background-only';$r=Invoke-MpPreflightTarget $target $slot $root
 Assert-That ($r.workerStatus -eq 'background-only-no-worker-proof' -and !$script:called.Count -and !$r.reasons.Count) 'expected background worker without UI is not a verified worker'
 foreach($script:presence in @('present','unknown')){
  $r=Invoke-MpPreflightTarget $target $slot $root
  Assert-That ($r.workerStatus -eq 'live-profile-unconfirmed' -and 'worker-profile-unconfirmed' -in $r.reasons -and !$script:called.Count) 'ambiguous live profile alerts without restore'
 }
 $script:live=$true;$script:idle=$false;$r=Invoke-MpPreflightTarget $target $slot $root
 Assert-That ($r.workerStatus -eq 'busy-or-task-state-unconfirmed' -and 'worker-idle-unconfirmed' -in $r.reasons -and !$script:called.Count) 'busy guard alerts'
 $script:idle=$true;$script:called=@()
 $script:responses=@([pscustomobject]@{status='verification-failed';version='1.9.92';workerVersion='1.9.92'},[pscustomobject]@{status='reload-requested'},[pscustomobject]@{status='verified';version='1.9.93';workerVersion='1.9.93'})
 $r=Invoke-MpPreflightTarget $target $slot $root
 Assert-That ($r.restoration -eq 'official-maintenance-reload-verified' -and $r.workerVersion -eq '1.9.93' -and ($script:called -join ',') -eq 'verify,reload,verify' -and !$r.reasons.Count) 'bounded successful restore'
 $script:called=@();$script:responses=@([pscustomobject]@{status='verification-failed';version='1.9.92';workerVersion='1.9.92'},[pscustomobject]@{status='busy'})
 $r=Invoke-MpPreflightTarget $target $slot $root
 Assert-That ($r.restoration -eq 'reload-not-confirmed' -and $r.reasons.Count -gt 0 -and ($script:called -join ',') -eq 'verify,reload') 'failed restore warns'
 $receiptPath=Join-Path $root 'synthetic-preflight-receipt.json'
 Write-MpPreflightReceipt $receiptPath @{notification='pending'}
 Assert-That ((Get-Content -LiteralPath $receiptPath -Raw|ConvertFrom-Json).notification -eq 'pending') 'first receipt'
 Write-MpPreflightReceipt $receiptPath @{notification='dispatched'}
 Assert-That ((Get-Content -LiteralPath $receiptPath -Raw|ConvertFrom-Json).notification -eq 'dispatched') 'atomic notification status update'
 Assert-That (@(Get-ChildItem $root | Where-Object { $_.Name -match '^synthetic-preflight-receipt\.json\.[a-f0-9]+\.(tmp|bak)$' }).Count -eq 0) 'no temporary receipt artifacts'
 Write-Output "Extension preflight: $checks assertions passed; no real browser/profiles touched."
}finally{Remove-Item $root -Recurse -Force -ErrorAction SilentlyContinue}