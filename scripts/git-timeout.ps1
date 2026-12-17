# Bounded Git execution for Windows PowerShell 5.1. No interactive prompts.
function ConvertTo-MarketPulseArgument([string]$Value) {
  return '"' + (($Value -replace '(\\*)"', '$1$1\"') -replace '(\\+)$', '$1$1') + '"'
}
function Stop-MarketPulseProcessTree($Process) {
  if ($Process.HasExited) { return }
  if ([Environment]::OSVersion.Platform -eq [PlatformID]::Win32NT) {
    $killer=New-Object Diagnostics.Process
    $killer.StartInfo.FileName=Join-Path $env:SystemRoot 'System32\taskkill.exe'
    $killer.StartInfo.Arguments='/PID '+$Process.Id+' /T /F'
    $killer.StartInfo.UseShellExecute=$false
    $killer.StartInfo.CreateNoWindow=$true
    [void]$killer.Start()
    if (-not $killer.WaitForExit(5000)) { $killer.Kill() }
    $killer.Dispose()
  } else { $Process.Kill($true) }
  if (-not $Process.WaitForExit(5000)) { throw 'process_tree_stop_failed' }
}
# Diagnostics are observational only: never retry Git, change its result, or print raw
# stdout/stderr (remote helpers may echo secrets). Keep only bounded, known fragments.
function Get-MarketPulseGitEvidence([string]$Stdout,[string]$Stderr) {
  $patterns=[ordered]@{
    'non-fast-forward'='non-fast-forward|fetch first|updates were rejected because the remote contains work'
    'merge-conflict'='CONFLICT \((?:content|add/add|modify/delete|rename/rename)\)|Automatic merge failed|could not apply|unmerged files|unresolved conflict'
    'repository-lock'='index\.lock|packed-refs\.lock|cannot lock ref|unable to create lock file|another git process seems to be running'
    'local-permission'='permission denied|access is denied|operation not permitted|could not create work tree dir'
    'authentication'='authentication failed|invalid username or token|could not read username|terminal prompts disabled|publickey|HTTP(?: error| status)?[ :]+401'
    'authorization'='write access to repository not granted|permission to .*? denied|HTTP(?: error| status)?[ :]+403|requested URL returned error: 403'
    'network-dns'='could not resolve host|could not resolve proxy|name resolution failed'
    'network-connection'='failed to connect|connection refused|connection reset|connection timed out|network is unreachable|remote end hung up unexpectedly|early EOF|RPC failed|HTTP(?: error| status)?[ :]+(?:429|502|503|504)|requested URL returned error: (?:429|502|503|504)'
    'tls'='SSL certificate problem|certificate verification failed|SSL connect error|TLS handshake failed|unable to get local issuer certificate'
    'remote-rejection'='remote rejected|pre-receive hook declined|protected branch hook declined|GH006|GH013'
    'push-failed'='failed to push some refs'
    'repository-not-found'='repository not found'
    'http-error'='requested URL returned error: (?:400|401|404|408|422|500)'
    'disk-space'='no space left on device|disk full|not enough space on the disk'
    'repository-state'='not a git repository|bad revision|unknown revision|ambiguous argument|invalid reference|not possible to fast-forward|cannot pull with rebase|unstaged changes|uncommitted changes|rebase in progress|nothing to commit|author identity unknown|unable to auto-detect email address|couldn.t find remote ref'
  }
  # The authorization pattern above includes a variable segment; never retain that
  # matched segment. All other fragments consist only of the fixed words/numbers.
  $found=@()
  foreach($source in @(@{Name='stderr';Text=$Stderr},@{Name='stdout';Text=$Stdout})){
    foreach($entry in $patterns.GetEnumerator()){
      $m=[regex]::Match([string]$source.Text,[string]$entry.Value,[Text.RegularExpressions.RegexOptions]::IgnoreCase)
      if($m.Success){
        $fragment=if($entry.Key -eq 'authorization' -and $m.Value -match '^permission to '){'permission to [redacted] denied'}else{$m.Value}
        $found+=@([pscustomobject]@{category=$entry.Key;stream=$source.Name;fragment=$fragment})
      }
    }
  }
  return @($found)
}
function Write-MarketPulseGitDiagnostic {
  param([string]$RepoPath,[string[]]$Arguments,[string]$Stage,$ExitCode,[string]$Stdout='', [string]$Stderr='',
    [DateTimeOffset]$StartedAt,[int]$TimeoutSeconds,[string]$ExceptionType='')
  # Do not let a report write or diagnostic error mask the original Git result.
  try {
    $id=[guid]::NewGuid().ToString('N')
    $now=[DateTimeOffset]::Now.ToOffset([TimeSpan]::FromHours(9))
    $safeArgs=@('add','commit','pull','push','fetch','status','diff','rev-parse','merge-base','write-tree','reset','show','ls-remote','--version','--rebase','--ff-only','--cached','--quiet','--exit-code','--porcelain','--is-ancestor','--verify','--','-m','-q','origin','main','HEAD','brand','dist/price-history.js','dist/competitor-price-history.js')
    $safeCommand='git '+(@($Arguments|ForEach-Object {if($_ -cin $safeArgs){$_}else{'[redacted]'}}) -join ' ')
    $operation=if($Arguments.Count -and $Arguments[0] -cin $safeArgs){$Arguments[0]}else{'other'}
    $callers=@(Get-PSCallStack|ForEach-Object {if($_.ScriptName){[IO.Path]::GetFileName($_.ScriptName)}}|Where-Object {$_ -cin @('import-extension-results.ps1','run-scheduled-upload.ps1','price-publication.ps1','competitor-phase.ps1','supplier-daily.ps1','run-supplier-metrics-upload.ps1','blue-recovery-queue.ps1','blue-recovery-worker.ps1','completion-upload.ps1','run-blue-recovery.ps1')}|Select-Object -Unique)
    $slot=$null
    foreach($name in @('ExpectedSlotStart','recoverySlot')){
      $v=Get-Variable -Name $name -ErrorAction SilentlyContinue
      if($v -and [string]$v.Value -match '^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?(?:Z|[+-]\d{2}:\d{2})$'){$slot=([DateTimeOffset]::Parse([string]$v.Value)).ToOffset([TimeSpan]::FromHours(9)).ToString('o');break}
    }
    $evidence=@(Get-MarketPulseGitEvidence $Stdout $Stderr)
    $categories=@($evidence|ForEach-Object {$_.category}|Select-Object -Unique)
    if($Stage -ne 'exit-code'){$categories=@($Stage)+$categories}
    if(-not $categories.Count){$categories=@('unclassified')}
    $event=[ordered]@{version=1;id=$id;at=$now.ToString('o');startedAt=$StartedAt.ToOffset([TimeSpan]::FromHours(9)).ToString('o');
      elapsedMs=[long][math]::Max(0,($now-$StartedAt).TotalMilliseconds);scanSlot=$slot;pid=$PID;callers=$callers;
      operation=$operation;command=$safeCommand;stage=$Stage;exitCode=$ExitCode;timeoutSeconds=$TimeoutSeconds;categories=$categories;
      evidence=$evidence;stderrLength=$Stderr.Length;stdoutLength=$Stdout.Length;exceptionType=$ExceptionType;
      rawOutputStored=$false}
    $dir=Join-Path $RepoPath ('reports\git-diagnostics\'+$now.ToString('yyyyMMdd'))
    [IO.Directory]::CreateDirectory($dir)|Out-Null
    $path=Join-Path $dir ($now.ToString('HHmmssfff')+'-'+$id+'.json')
    $tmp=$path+'.tmp'
    [IO.File]::WriteAllText($tmp,($event|ConvertTo-Json -Depth 6 -Compress),[Text.UTF8Encoding]::new($false))
    [IO.File]::Move($tmp,$path)
    Write-Host ('Git diagnostic: id='+$id+' command='+$safeCommand+' stage='+$Stage+' exit='+$ExitCode+' categories='+($categories -join ',')+' evidence='+(@($evidence|ForEach-Object {$_.fragment}) -join '; '))
  } catch {
    try {Write-Host 'Git diagnostic recording failed; original Git result preserved.'} catch {}
  }
}
function Test-MarketPulseGitPredicateExit([string[]]$Arguments,[int]$Code) {
  if($Code -ne 1 -or -not $Arguments.Count){return $false}
  return (($Arguments[0] -ceq 'diff' -and ('--quiet' -cin $Arguments -or '--exit-code' -cin $Arguments)) -or
    ($Arguments[0] -ceq 'merge-base' -and '--is-ancestor' -cin $Arguments))
}

function Invoke-MarketPulseGit {
  param([string]$RepoPath,[string[]]$Arguments,[int]$TimeoutSeconds=600,[string]$Executable='')
  $diagnosticStart=[DateTimeOffset]::UtcNow
  $process=$null;$started=$false;$stdout=$null;$stderr=$null
  $stage='resolve-executable'
  try {
    if (-not $Executable) { $Executable=(Get-Command git -ErrorAction Stop).Source }
    $stage='upload-budget'
    if ($env:MARKET_PULSE_UPLOAD_DEADLINE) {
      $remaining=([DateTimeOffset]::Parse($env:MARKET_PULSE_UPLOAD_DEADLINE)-[DateTimeOffset]::UtcNow).TotalSeconds
      if ($remaining -le 0) { throw 'upload_time_budget_exhausted' }
      $TimeoutSeconds=[int][math]::Max(1,[math]::Min($TimeoutSeconds,[math]::Floor($remaining)))
    }
    $stage='process-start'
    $process=New-Object Diagnostics.Process
    $process.StartInfo.FileName=$Executable
    $process.StartInfo.WorkingDirectory=$RepoPath
    $process.StartInfo.Arguments=(@(@('-C',$RepoPath)+$Arguments) | ForEach-Object {ConvertTo-MarketPulseArgument ([string]$_)}) -join ' '
    $process.StartInfo.UseShellExecute=$false
    $process.StartInfo.CreateNoWindow=$true
    $process.StartInfo.RedirectStandardOutput=$true
    $process.StartInfo.RedirectStandardError=$true
    $process.StartInfo.EnvironmentVariables['GIT_TERMINAL_PROMPT']='0'
    $process.StartInfo.EnvironmentVariables['GCM_INTERACTIVE']='Never'
    [void]$process.Start();$started=$true
    $stage='output-read'
    $stdout=$process.StandardOutput.ReadToEndAsync()
    $stderr=$process.StandardError.ReadToEndAsync()
    $stage='command-timeout'
    if (-not $process.WaitForExit($TimeoutSeconds*1000)) {
      Stop-MarketPulseProcessTree $process
      throw 'git_command_timeout'
    }
    $stage='output-timeout'
    if (-not $stdout.Wait(5000) -or -not $stderr.Wait(5000)) { throw 'git_output_timeout' }
    $stage='exit-code'
    $code=$process.ExitCode
    if($code -ne 0 -and -not (Test-MarketPulseGitPredicateExit $Arguments $code)){
      Write-MarketPulseGitDiagnostic -RepoPath $RepoPath -Arguments $Arguments -Stage $stage -ExitCode $code -Stdout $stdout.Result -Stderr $stderr.Result -StartedAt $diagnosticStart -TimeoutSeconds $TimeoutSeconds
    }
    return [pscustomobject]@{Code=$code;Output=@($stdout.Result -split '\r?\n' | Where-Object {$_});ErrorText=$stderr.Result}
  } catch {
    # Capture only already-completed streams: no new wait, process, or retry.
    $failure=$_
    try {
      $safeOut=if($stdout -and $stdout.Status -eq 'RanToCompletion'){$stdout.Result}else{''}
      $safeErr=if($stderr -and $stderr.Status -eq 'RanToCompletion'){$stderr.Result}else{''}
      $exitCode=if($started -and $process.HasExited){$process.ExitCode}else{$null}
      Write-MarketPulseGitDiagnostic -RepoPath $RepoPath -Arguments $Arguments -Stage $stage -ExitCode $exitCode -Stdout $safeOut -Stderr $safeErr -StartedAt $diagnosticStart -TimeoutSeconds $TimeoutSeconds -ExceptionType $failure.Exception.GetType().Name
    }catch {}
    throw $failure
  } finally {
    if ($started -and -not $process.HasExited) { Stop-MarketPulseProcessTree $process }
    if($process){$process.Dispose()}
  }
}

# Absolute per-slot upload cutoff. A delayed/restarted supervisor cannot move it.
function Get-MarketPulseUploadDeadline([string]$Slot,[DateTimeOffset]$StartedAt,[int]$TimeoutSeconds=7200) {
  $at=[DateTimeOffset]::Parse($Slot).ToOffset([TimeSpan]::FromHours(9))
  if($at.Hour -notin @(7,8,12,15,16,20) -or $at.Minute -ne 0 -or $at.Second -ne 0){throw 'Invalid upload slot.'}
  $end=$StartedAt.AddSeconds($TimeoutSeconds)
  $absolute=$at.AddMinutes(150)
  if($end -gt $absolute){$end=$absolute}
  return $end
}
