$ErrorActionPreference='Stop'
$repo=Split-Path -Parent $PSScriptRoot
$root=Join-Path ([IO.Path]::GetTempPath()) ('mp-upload-log-test-'+[guid]::NewGuid().ToString('N'))
try {
  foreach($case in @('locked-shared-log','locked-shared-log-import-failure','transcript-unavailable')) {
    $fixture=Join-Path $root $case
    $scripts=Join-Path $fixture 'scripts'
    $reports=Join-Path $fixture 'reports'
    New-Item -ItemType Directory $scripts,$reports -Force|Out-Null
    Copy-Item (Join-Path $PSScriptRoot 'run-scheduled-upload.ps1') $scripts
    Copy-Item (Join-Path $PSScriptRoot 'hidden-powershell.ps1') $scripts
    [IO.File]::WriteAllText((Join-Path $scripts 'supplier-daily.ps1'),'# isolated stub')
    [IO.File]::WriteAllText((Join-Path $scripts 'completion-upload.ps1'),"function Get-ScanRecoverySlot {return '2026-12-26T15:00+09:00'}")
    $importer=@'
param([string]$RepoPath,[switch]$WaitForToday,[string]$ExpectedSlotStart)
[IO.File]::AppendAllText((Join-Path $RepoPath 'import-ran.txt'),'x')
'@
    $mustFail=$case -eq 'locked-shared-log-import-failure'
    if($mustFail){$importer+=[Environment]::NewLine+"throw 'synthetic importer failure'"}
    [IO.File]::WriteAllText((Join-Path $scripts 'import-extension-results.ps1'),$importer)
    $held=$null
    try {
      if($case -like 'locked-*') {
        $log=Join-Path $reports 'scheduled-upload.log'
        $held=[IO.File]::Open($log,[IO.FileMode]::Create,[IO.FileAccess]::ReadWrite,[IO.FileShare]::None)
      } else {
        [IO.File]::WriteAllText((Join-Path $reports 'upload-transcripts'),'not a directory')
      }
      & (Join-Path $PSHOME 'powershell.exe') -NoProfile -NonInteractive -File (Join-Path $scripts 'run-scheduled-upload.ps1') -RepoPath $fixture -Worker -ExpectedSlotStart '2026-12-26T15:00:00+09:00'
      $code=$LASTEXITCODE
      $marker=Join-Path $fixture 'import-ran.txt'
      $runs=if(Test-Path $marker){[IO.File]::ReadAllText($marker)}else{''}
      Write-Host "case=$case exit=$code importerRuns=$($runs.Length)"
      if($runs -cne 'x'){throw "Logging failure prevented importer or repeated it: $case"}
      $expected=if($mustFail){1}else{0}
      if($code -ne $expected){throw "Logging failure changed worker exit: $case"}
      if($held){
        $fallback=@(Get-ChildItem $reports -Filter 'scheduled-upload-fallback-*.log' -File)
        if($fallback.Count -ne 1){throw 'Fallback log not preserved'}
        $value=[IO.File]::ReadAllText($fallback[0].FullName)
        $markerExpected=if($mustFail){'Scheduled upload failed:'}else{'Scheduled upload completed.'}
        if(-not $value.Contains('Scheduled upload worker started.') -or -not $value.Contains($markerExpected)){throw 'Fallback log missing lifecycle evidence'}
      }
    } finally {if($held){$held.Dispose()}}
  }
  Write-Host 'Upload diagnostic file contention, transcript failure, exact importer count and actual exit semantics passed.'
} finally {Remove-Item $root -Recurse -Force -ErrorAction SilentlyContinue}
