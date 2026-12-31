# Read only the approved extension metadata; never persist browser preferences.
. (Join-Path $PSScriptRoot 'browser-profile.ps1')
function Get-MpPreflightTargets([DateTimeOffset]$Slot,[string]$LocalRoot,[string]$RepoPath) {
 $price='kdamefecpbfjnhlflnophplopmhkkeab'; $supplier='djmlkkflbncanonpjhkdhghjmcompjnp'
 $rows=@(@('chrome','Google\Chrome','chrome.exe','price',$price,'chrome-extension'),@('whale','Naver\Naver Whale','whale.exe','price',$price,'chrome-extension'),@('edge','Microsoft\Edge','msedge.exe','price',$price,'chrome-extension'))
 if($Slot.ToOffset([timespan]::FromHours(9)).Hour -eq 8){$rows+=,@('chrome','Google\Chrome','chrome.exe','supplier',$supplier,'supplier-hub-extension');$rows+=,@('edge','Microsoft\Edge','msedge.exe','supplier',$supplier,'supplier-hub-extension')}
 foreach($x in $rows){
  $exe=@($env:ProgramFiles,[Environment]::GetFolderPath('ProgramFilesX86'),$LocalRoot)|Where-Object {$_}|ForEach-Object {Join-Path $_ ($x[1]+'\Application\'+$x[2])}|Where-Object {Test-Path -LiteralPath $_ -PathType Leaf}|Select-Object -First 1
  [pscustomobject]@{browser=$x[0];kind=$x[3];id=$x[4];profile='Default';root=(Join-Path $LocalRoot ($x[1]+'\User Data'));extension=(Join-Path $RepoPath $x[5]);exe=$exe;process=[IO.Path]::GetFileNameWithoutExtension($x[2])}
 }
}
function Get-MpPreflightSlot([DateTimeOffset]$Now) {
 $kst=$Now.ToOffset([timespan]::FromHours(9))
 foreach($h in @(7,8,12,15,20)){
  $s=[DateTimeOffset]::new($kst.Year,$kst.Month,$kst.Day,$h,0,0,$kst.Offset)
  $mins=($s-$kst).TotalMinutes
  if($mins -gt 0 -and $mins -le 6){return $s}
 }
 return $null
}
function Get-MpExtensionRegistration($Target) {
 $reasons=New-Object 'Collections.Generic.List[string]'
 $package=$null
 try{$package=(Get-Content -LiteralPath (Join-Path $Target.extension 'manifest.json') -Raw -Encoding UTF8 -ErrorAction Stop|ConvertFrom-Json -ErrorAction Stop).version;if($package -notmatch '^\d+\.\d+\.\d+$'){throw 'bad package'}}catch{$reasons.Add('package-version-unavailable')}
 $expected=[IO.Path]::GetFullPath($Target.extension).TrimEnd('\')
 $eligible=@(Get-BrowserExtensionInstallations $Target.root $Target.extension)
 if($eligible.Count -ne 1){$reasons.Add('eligible-count-'+$eligible.Count)}
 elseif($eligible[0].Id -cne $Target.id -or $eligible[0].Profile -cne $Target.profile){$reasons.Add('identity-or-profile-mismatch')}
 $conf=@{};$devModes=@();$versions=@();$read=0
 $folder=Join-Path $Target.root $Target.profile
 foreach($n in @('Preferences','Secure Preferences')){
  $path=Join-Path $folder $n
  if(!(Test-Path -LiteralPath $path -PathType Leaf)){continue}
  try{$j=Get-Content -LiteralPath $path -Raw -Encoding UTF8 -ErrorAction Stop|ConvertFrom-Json -ErrorAction Stop;$read++}catch{$reasons.Add('metadata-unreadable');continue}
  if($j.extensions.ui -and $j.extensions.ui.PSObject.Properties['developer_mode']){$v=$j.extensions.ui.developer_mode;if($v -is [bool]){$devModes+=,$v}else{$reasons.Add('developer-mode-invalid')}}
  $e=$j.extensions.settings.($Target.id)
  if(!$e){continue}
  foreach($field in @('path','state','location')){
   if($e.PSObject.Properties[$field]){
    $v=[string]$e.$field
    if($conf.ContainsKey($field) -and $conf[$field] -cne $v){$reasons.Add('metadata-conflict-'+$field)}
    $conf[$field]=$v
   }
  }
  if(@($e.disable_reasons|Where-Object {$null -ne $_ -and [string]$_ -notin @('','0')}).Count){$reasons.Add('disabled')}
  if($e.manifest.version){$versions+=,[string]$e.manifest.version}
 }
 if(!$read){$reasons.Add('profile-unavailable')}
 if(!$conf.ContainsKey('path')){$reasons.Add('registration-missing')}
 else {try{if([IO.Path]::GetFullPath($conf.path).TrimEnd('\') -ine $expected){$reasons.Add('path-mismatch')}}catch{$reasons.Add('path-invalid')}}
 if($conf.ContainsKey('state') -and $conf.state -ne '1'){$reasons.Add('disabled')}
 if($conf.ContainsKey('location') -and $conf.location -ne '4'){$reasons.Add('not-approved-unpacked')}
 $dev=$null
 if($devModes.Count -gt 0 -and @($devModes|Select-Object -Unique).Count -eq 1){$dev=[bool]$devModes[0]}
 if($dev -ne $true){$reasons.Add($(if($dev -eq $false){'developer-mode-off'}else{'developer-mode-unknown'}))}
 if($versions.Count -gt 0 -and (@($versions|Select-Object -Unique).Count -ne 1 -or $versions[0] -cne $package)){$reasons.Add('registered-version-mismatch')}
 [pscustomobject]@{browser=$Target.browser;kind=$Target.kind;id=$Target.id;profile=$Target.profile;eligible=$eligible.Count;developerMode=$dev;packageVersion=$package;registeredVersion=$(if($versions.Count){$versions[0]}else{$null});reasons=@($reasons|Sort-Object -Unique);workerVersion=$null;workerStatus='not-probed';restoration='not-needed'}
}
function Test-MpPreflightIdle {
 try{
  $names=@('Market Pulse Chrome Start','Market Pulse Result Upload','Market Pulse Supplier Batch Retry','Market Pulse Supplier Edge Standby','Market Pulse Supplier Metrics')
  $tasks=@(Get-ScheduledTask -ErrorAction Stop|Where-Object {$_.TaskName -in $names})
  if($tasks.Count -ne $names.Count -or @($tasks|Where-Object {$_.State -ne 'Ready'}).Count){return $false}
  # Do not wake/reload a worker while a previous slot still has unfinished work.
  $repo=Split-Path $PSScriptRoot -Parent
  $budget=Get-Content -LiteralPath (Join-Path $repo 'reports\scheduled-upload-budget.json') -Raw -Encoding UTF8 -ErrorAction Stop|ConvertFrom-Json -ErrorAction Stop
  if($budget.status -cnotin @('completed','failed','expired','superseded')){return $false}
  $day=[DateTimeOffset]::Now.ToOffset([timespan]::FromHours(9)).ToString('yyyyMMdd')
  foreach($file in @(Get-ChildItem (Join-Path $repo 'reports') -File -ErrorAction Stop|Where-Object {$_.Name -match ('^(blue-recovery|competitor-phase)-'+$day) -and $_.Extension -eq '.json'})){
   $q=Get-Content -LiteralPath $file.FullName -Raw -Encoding UTF8 -ErrorAction Stop|ConvertFrom-Json -ErrorAction Stop
   if($q.state -cnotin @('complete','partial','unresolved','deferred','expired','superseded','integrity-failed','failed')){return $false}
  }
  return $true
 }catch{return $false}
}
function Test-MpApprovedLiveExecutable($Target,[string]$Actual) {
 if(!$Target.exe -or !$Actual){return $false}
 if($Actual -ieq $Target.exe){return $true}
 if($Target.browser -cne 'whale'){return $false}
 $parent=[IO.Path]::GetDirectoryName($Target.exe)
 $versionDir=[IO.Path]::GetDirectoryName($Actual)
 return ([IO.Path]::GetDirectoryName($versionDir) -ieq $parent -and [IO.Path]::GetFileName($versionDir) -match '^\d+\.\d+\.\d+\.\d+$' -and [IO.Path]::GetFileName($Actual) -ieq 'whale.exe')
}
function Test-MpDefaultProfile($Target) {
 try {
  $path=Join-Path $Target.root 'Local State'
  if($Target.browser -ceq 'whale'){
   # Whale may use case-sensitive JSON keys that PS5.1 cannot decode; return only a boolean, never raw profile data.
   $check=& node -e "try{const q=JSON.parse(require('fs').readFileSync(process.argv[1],'utf8')).profile;console.log(q.last_used==='Default'&&Array.isArray(q.profiles_order)&&q.profiles_order.length===1&&q.profiles_order[0]==='Default'&&!(q.last_active_profiles||[]).some(x=>x!=='Default')?'ok':'bad')}catch{console.log('bad')}" $path 2>$null
   return ($LASTEXITCODE -eq 0 -and $check -ceq 'ok' -and $Target.profile -ceq 'Default')
  }
  $state=Get-Content -LiteralPath $path -Raw -Encoding UTF8 -ErrorAction Stop|ConvertFrom-Json -ErrorAction Stop
  return ($state.profile.last_used -ceq $Target.profile -and !@($state.profile.last_active_profiles|Where-Object {$_ -cne $Target.profile}).Count)
 }catch{return $false}
}
function Get-MpExistingBrowserExecutable($Target,[switch]$AllowBackground) {
 try{
  if(!$Target.exe -or (Get-Process -Id $PID).SessionId -eq 0 -or !(Test-MpDefaultProfile $Target)){return $null}
  $session=(Get-Process -Id $PID).SessionId
  $main=@(Get-CimInstance Win32_Process -Filter ("Name='"+$Target.process+".exe'") -ErrorAction Stop|Where-Object {$_.SessionId -eq $session -and $_.CommandLine -notmatch '(?:^|\s)--type='})
  if($main.Count -ne 1 -or !$main[0].CommandLine -or $main[0].CommandLine -match '(?i)--user-data-dir(?:=|\s)' -or !(Test-MpApprovedLiveExecutable $Target $main[0].ExecutablePath)){return $null}
  if(!$AllowBackground -and !@(Get-Process -Name $Target.process -ErrorAction Stop|Where-Object {$_.SessionId -eq $session -and $_.MainWindowHandle -ne 0}).Count){return $null}
  return $main[0].ExecutablePath
 }catch{return $null}
}
function Test-MpExistingBrowser($Target) {return [bool](Get-MpExistingBrowserExecutable $Target)}
# A closed browser is expected after owned-window closure. A live but unconfirmed
# profile is different: do not launch/reload it, and report the missing worker proof.
function Get-MpBrowserPresence($Target) {
 try {
  $session=(Get-Process -Id $PID -ErrorAction Stop).SessionId
  if($session -eq 0 -or !$Target.process){return 'unknown'}
  $matching=@(Get-Process -ErrorAction Stop|Where-Object {$_.ProcessName -ieq $Target.process -and $_.SessionId -eq $session})
  if($matching.Count){
   if(!@($matching|Where-Object {$_.MainWindowHandle -ne 0}).Count -and (Get-MpExistingBrowserExecutable $Target -AllowBackground)){return 'background-only'}
   return 'present'
  }
  return 'closed'
 }catch{return 'unknown'}
}
function Invoke-MpPreflightMaintenance($Target,[string]$Expected,[ValidateSet('verify','reload')][string]$Mode,[DateTimeOffset]$Slot,[string]$DownloadFolder) {
 if(($Slot-[DateTimeOffset]::Now).TotalSeconds -lt 90 -or !(Test-MpPreflightIdle) -or !(Test-MpExistingBrowser $Target)){return $null}
 $nonce=[guid]::NewGuid().ToString('N')
 $filename=if($Target.kind -eq 'price'){'extension-maintenance-'+$Target.browser+'.json'}else{'supplier-maintenance-'+$Mode+'.json'}
 $path=Join-Path $DownloadFolder $filename
 $url='chrome-extension://'+$Target.id+'/maintenance.html?mode='+$Mode+'&version='+$Expected+'&nonce='+$nonce
 $start=[DateTimeOffset]::Now
 $liveExe=Get-MpExistingBrowserExecutable $Target; if(!$liveExe){return $null}
 Start-Process -FilePath $liveExe -ArgumentList @('--profile-directory=Default',$url)
 for($i=0;$i -lt 18;$i++){
  Start-Sleep -Milliseconds 500
  try{$r=Get-Content -LiteralPath $path -Raw -Encoding UTF8 -ErrorAction Stop|ConvertFrom-Json -ErrorAction Stop
   if($r.nonce -cne $nonce -or $r.mode -cne $Mode -or $r.expected -cne $Expected){continue}
   $at=[DateTimeOffset]::Parse($r.at);if($at -lt $start.AddSeconds(-2) -or $at -gt [DateTimeOffset]::Now.AddSeconds(2)){continue}
   if($Target.kind -eq 'price' -and $r.browser -cne $Target.browser){continue}
   return $r
  }catch{}
 }
 return $null
}
function Invoke-MpPreflightTarget($target,[DateTimeOffset]$slot,[string]$download) {
  $r=Get-MpExtensionRegistration $target
  if('metadata-unreadable' -in $r.reasons -or 'developer-mode-unknown' -in $r.reasons){
   Start-Sleep -Milliseconds 350
   $r=Get-MpExtensionRegistration $target
   if(!$r.reasons.Count){$r.restoration='transient-read-recovered'}
  }
  $hardFaults=@($r.reasons|Where-Object {$_ -ne 'registered-version-mismatch'})
  if($hardFaults.Count){$r.restoration='manual-browser-approval-required';return $r}
  # Never start closed browsers or enter a real supplier/product page for preflight.
  # The approved maintenance page is the only automatic restoration path.
  if(!(Test-MpExistingBrowser $target)){
   $presence=Get-MpBrowserPresence $target
   if($presence -cin @('closed','background-only')){$r.workerStatus=$presence+'-no-worker-proof';if($r.reasons.Count){$r.restoration='deferred-no-safe-live-worker'}}
   else{$r.workerStatus='live-profile-unconfirmed';$r.reasons+=,'worker-profile-unconfirmed';$r.restoration='deferred-no-safe-live-worker'}
   return $r
  }
  if(!(Test-MpPreflightIdle)){$r.workerStatus='busy-or-task-state-unconfirmed';$r.reasons+=,'worker-idle-unconfirmed';$r.restoration='deferred-busy';return $r}
  if(($slot-[DateTimeOffset]::Now).TotalSeconds -lt 90){$r.workerStatus='time-budget-exhausted';$r.reasons+=,'worker-unverified-time-budget';return $r}
  try{
   $proof=Invoke-MpPreflightMaintenance $target $r.packageVersion 'verify' $slot $download
   if(!$proof){$r.workerStatus='verification-unavailable';$r.reasons+=,'worker-unverified'}
   else{
    $r.workerVersion=$proof.workerVersion;$r.workerStatus=$proof.status
    if($proof.status -ceq 'verified' -and $proof.version -ceq $r.packageVersion -and $proof.workerVersion -ceq $r.packageVersion){$r.reasons=@();$r.workerStatus='verified';if($r.restoration -eq 'not-needed'){$r.restoration='not-needed'}}
    elseif($proof.status -ceq 'verification-failed' -and $proof.workerVersion -and $proof.version -and ($proof.workerVersion -cne $r.packageVersion -or $proof.version -cne $r.packageVersion)){
     $r.reasons+=,'worker-version-mismatch'
     # One bounded reload only, on a positively identified existing profile; maintenance page rejects busy.
     if(($slot-[DateTimeOffset]::Now).TotalSeconds -ge 120){
      $reload=Invoke-MpPreflightMaintenance $target $r.packageVersion 'reload' $slot $download
      if($reload.status -ceq 'reload-requested'){
       Start-Sleep -Seconds 2
       $verified=Invoke-MpPreflightMaintenance $target $r.packageVersion 'verify' $slot $download
       if($verified.status -ceq 'verified' -and $verified.version -ceq $r.packageVersion -and $verified.workerVersion -ceq $r.packageVersion){
        $r.workerVersion=$verified.workerVersion;$r.workerStatus='verified';$r.restoration='official-maintenance-reload-verified';$r.reasons=@()
       }else{$r.restoration='reload-not-verified'}
      }else{$r.restoration='reload-not-confirmed'}
     }else{$r.restoration='insufficient-safe-time'}
    }elseif($proof.status -ceq 'busy'){$r.workerStatus='worker-busy';$r.reasons+=,'worker-busy-unverified';$r.restoration='deferred-busy'}
    else{$r.reasons+=,'worker-health-failed'}
   }
  }catch{$r.workerStatus='verification-error';$r.reasons+=,'worker-unverified'}
  $r.reasons=@($r.reasons|Sort-Object -Unique);return $r
}


# Windows PowerShell 5.1 marshals a null backup path to an invalid path in File.Replace.
# Use a unique same-directory backup; remove it only after successful replacement.
function Write-MpPreflightReceipt($Path,$Receipt) {
 $temp=$Path+'.'+[guid]::NewGuid().ToString('N')+'.tmp'
 $backup=$Path+'.'+[guid]::NewGuid().ToString('N')+'.bak'
 $replaced=$false
 try{
  [IO.File]::WriteAllText($temp,($Receipt|ConvertTo-Json -Depth 8),(New-Object Text.UTF8Encoding($false)))
  if(Test-Path -LiteralPath $Path){[IO.File]::Replace($temp,$Path,$backup);$replaced=$true}else{[IO.File]::Move($temp,$Path)}
 }finally{
  if(Test-Path -LiteralPath $temp){[IO.File]::Delete($temp)}
  if($replaced -and (Test-Path -LiteralPath $backup)){[IO.File]::Delete($backup)}
 }
}
