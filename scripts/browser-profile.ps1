# Only extension path/enable metadata is read; no credentials or browser session data.
. (Join-Path $PSScriptRoot 'hidden-powershell.ps1')
function Get-BrowserExtensionInstallations {
  param([string]$UserDataPath,[string]$ExtensionPath)
  $expectedPath=[IO.Path]::GetFullPath($ExtensionPath).TrimEnd('\')
  foreach ($profile in @(Get-ChildItem $UserDataPath -Directory -ErrorAction SilentlyContinue |
    Where-Object { $_.Name -eq 'Default' -or $_.Name -match '^Profile \d+$' })) {
    $byId=@{}
    foreach ($filename in @('Preferences','Secure Preferences')) {
      $path=Join-Path $profile.FullName $filename
      if (-not (Test-Path -LiteralPath $path)) { continue }
      try { $settings=(Get-Content -LiteralPath $path -Raw -Encoding UTF8 | ConvertFrom-Json).extensions.settings } catch { continue }
      if (-not $settings) { continue }
      foreach ($property in $settings.PSObject.Properties) {
        if ($property.Name -notmatch '^[a-p]{32}$') { continue }
        if (-not $byId.ContainsKey($property.Name)) { $byId[$property.Name]=@{} }
        foreach ($field in @('path','state','disable_reasons')) {
          if ($property.Value.PSObject.Properties[$field]) { $byId[$property.Name][$field]=$property.Value.$field }
        }
      }
    }
    foreach ($id in $byId.Keys) {
      $entry=$byId[$id]
      if (-not $entry.path) { continue }
      try { $path=[IO.Path]::GetFullPath([string]$entry.path).TrimEnd('\') } catch { continue }
      if ($path -ine $expectedPath) { continue }
      # New Edge profiles omit legacy state=1. Explicit disabled state/reasons
      # still exclude an installation; a fresh matching Edge JSON proves execution.
      if ($entry.ContainsKey('state') -and [string]$entry.state -ne '1') { continue }
      if (@($entry.disable_reasons | Where-Object { $null -ne $_ -and [string]$_ -notin @('','0') }).Count) { continue }
      [pscustomobject]@{Profile=$profile.Name;Id=$id}
    }
  }
}


# Read-only visibility for the scheduled primary; never launches Edge.
function Get-PriceEdgeRecoveryReadiness {
  param([string]$UserDataPath,[string]$ExtensionPath)
  $eligible=@(Get-BrowserExtensionInstallations $UserDataPath $ExtensionPath)
  $status=if($eligible.Count -eq 1){'ready'}elseif($eligible.Count -eq 0){'missing-price-extension'}else{'ambiguous-price-extension'}
  [pscustomobject]@{status=$status;count=$eligible.Count}
}

# Diagnostic only. The existing installation gate stays authoritative.
function Get-PriceEdgeReadinessDiagnostic {
  param([string]$UserDataPath,[string]$ExtensionPath,[string]$ExpectedId='kdamefecpbfjnhlflnophplopmhkkeab')
  $ready=Get-PriceEdgeRecoveryReadiness $UserDataPath $ExtensionPath
  $pathExpected=[IO.Path]::GetFullPath($ExtensionPath).TrimEnd('\')
  $profiles=@(foreach($p in @(Get-ChildItem $UserDataPath -Directory -ErrorAction SilentlyContinue|Where-Object {$_.Name -eq 'Default' -or $_.Name -match '^Profile \d+$'})){
    $entries=@{};$bad=$false
    foreach($name in @('Preferences','Secure Preferences')){
      $path=Join-Path $p.FullName $name
      if(!(Test-Path -LiteralPath $path)){continue}
      try{$settings=(Get-Content -LiteralPath $path -Raw -Encoding UTF8|ConvertFrom-Json).extensions.settings}catch{$bad=$true;continue}
      foreach($prop in @($settings.PSObject.Properties)){
        if($prop.Name -notmatch '^[a-p]{32}$'){continue}
        if(!$entries.ContainsKey($prop.Name)){$entries[$prop.Name]=@{}}
        foreach($f in @('path','state','disable_reasons')){if($prop.Value.PSObject.Properties[$f]){$entries[$prop.Name][$f]=$prop.Value.$f}}
      }
    }
    $reasons=@();$matching=0;$recognized=0
    foreach($id in $entries.Keys){
      $e=$entries[$id];$exact=$false
      try{if($e.path){$exact=[IO.Path]::GetFullPath([string]$e.path).TrimEnd('\') -ieq $pathExpected}}catch{}
      if(!$exact -and $id -cne $ExpectedId){continue}
      $recognized++
      if($exact){$matching++}elseif(!$e.path){$reasons+='path-missing'}else{$reasons+='path-mismatch'}
      if(($e.ContainsKey('state') -and [string]$e.state -ne '1') -or @($e.disable_reasons|Where-Object {$null -ne $_ -and [string]$_ -notin @('','0')}).Count){$reasons+='disabled'}
    }
    if(!$recognized){$reasons+='registration-missing'}
    if($ready.count -gt 1 -and $matching -gt 0){$reasons+='duplicate-registration'}
    if($matching -gt 1){$reasons+='multiple-matching-paths'}
    if($bad){$reasons+='metadata-unreadable'}
    [pscustomobject]@{profile=$p.Name;reasons=@($reasons|Sort-Object -Unique);matchingPaths=$matching}
  })
  [pscustomobject]@{status=$ready.status;count=$ready.count;profiles=$profiles}
}
# Best-effort local Windows notification (no external endpoint or focus change).
function Send-PriceEdgeReadinessNotice([string]$RepoPath) {
  if([IO.Path]::GetFullPath($RepoPath).TrimEnd('\') -ine 'C:\MarketPulse'){return 'non-production-repo'}
  if((Get-Process -Id $PID).SessionId -eq 0){return 'no-interactive-session'}
  $notice=@'
try {
 Add-Type -AssemblyName System.Windows.Forms
 Add-Type -AssemblyName System.Drawing
 $n=New-Object System.Windows.Forms.NotifyIcon
 try {
  $n.Icon=[System.Drawing.SystemIcons]::Warning
  $n.Visible=$true
  $n.BalloonTipTitle='Market Pulse: Edge recovery unavailable'
  $n.BalloonTipText='Check the approved Edge price scanner registration. No installation or profile change was made.'
  $n.BalloonTipIcon=[System.Windows.Forms.ToolTipIcon]::Warning
  $n.ShowBalloonTip(5000)
  Start-Sleep -Seconds 6
 } finally {$n.Dispose()}
} catch {exit 1}
'@
  $encoded=[Convert]::ToBase64String([Text.Encoding]::Unicode.GetBytes($notice))
  $child=Start-MarketPulseHiddenPowerShell -FilePath "$env:SystemRoot\System32\WindowsPowerShell\v1.0\powershell.exe" -Arguments ('-NoProfile -NonInteractive -STA -WindowStyle Hidden -EncodedCommand '+$encoded);$child.Dispose()
  return 'dispatched'
}
function Write-PriceEdgeReadinessObservation {
  param([string]$RepoPath,[string]$Slot,[ValidateSet('slot-start','primary-end','edge-post-launch')][string]$Stage,[string]$UserDataPath=(Join-Path $env:LOCALAPPDATA 'Microsoft\Edge\User Data'))
  try {
    $d=Get-PriceEdgeReadinessDiagnostic $UserDataPath (Join-Path $RepoPath 'chrome-extension')
    $path=Join-Path $RepoPath ('reports\edge-readiness-'+([datetimeoffset]::Parse($Slot).ToOffset([timespan]::FromHours(9)).ToString('yyyyMMddHHmm'))+'-'+$Stage+'.json')
    if(Test-Path -LiteralPath $path){return $d}
    $r=[ordered]@{version=1;slot=$Slot;stage=$Stage;observedAt=[DateTimeOffset]::Now.ToString('o');status=$d.status;eligible=$d.count;profiles=$d.profiles;notification='not-needed'}
    if($d.count -ne 1){$r.notification='pending'}
    [IO.Directory]::CreateDirectory((Split-Path $path -Parent))|Out-Null
    $fs=[IO.File]::Open($path,[IO.FileMode]::CreateNew,[IO.FileAccess]::Write,[IO.FileShare]::Read)
    try{$w=New-Object IO.StreamWriter($fs,(New-Object Text.UTF8Encoding($false)));try{$w.Write(($r|ConvertTo-Json -Depth 8))}finally{$w.Dispose()}}finally{$fs.Dispose()}
    if($d.count -ne 1){
      try{$r.notification=Send-PriceEdgeReadinessNotice $RepoPath}catch{$r.notification='dispatch-failed'}
      try{[IO.File]::WriteAllText($path,($r|ConvertTo-Json -Depth 8),(New-Object Text.UTF8Encoding($false)))}catch{}
      Write-Warning ("Edge price recovery unavailable: eligible="+$d.count+"; "+$Stage)
    }
    return $d
  } catch {Write-Warning 'Edge readiness observation unavailable; existing recovery gate remains unchanged';return $null}
}
