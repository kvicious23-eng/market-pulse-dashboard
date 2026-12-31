param(
    [switch]$Apply
)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$reports = Join-Path $root 'reports'
$now = Get-Date
$maxDelete = 2000

# Retention policy (days). Patterns matched against file name in reports root.
$policy = [ordered]@{
    'extension-preflight-*'    = 30
    'completion-dispatch-*'    = 30
    'access-summary*'          = 30
    'primary-request-*'        = 30
    'competitor-phase-*'       = 30
    'edge-*'                   = 30
    'deployment-observation*'  = 30
    '*.log'                    = 14
}
$folderRetentionDays = 30

# Permanent keep-list (active files referenced by code).
$keepList = @(
    'my-coupang-price-history.csv',
    'scheduled-upload.log',
    'owned-window-downstream-cache.json'
)

$targets = New-Object System.Collections.Generic.List[object]

foreach ($file in Get-ChildItem -LiteralPath $reports -File) {
    if ($keepList -contains $file.Name) { continue }
    if ($file.Name -like 'cleanup-*.log') {
        if ($file.LastWriteTime -lt $now.AddDays(-90)) {
            $targets.Add([pscustomobject]@{ Path = $file.FullName; Bytes = $file.Length; Kind = 'file' })
        }
        continue
    }
    foreach ($pattern in $policy.Keys) {
        if ($file.Name -like $pattern) {
            if ($file.LastWriteTime -lt $now.AddDays(-$policy[$pattern])) {
                $targets.Add([pscustomobject]@{ Path = $file.FullName; Bytes = $file.Length; Kind = 'file' })
            }
            break
        }
    }
}

foreach ($dir in Get-ChildItem -LiteralPath $reports -Directory) {
    if ($dir.Name -like '*backup*') { continue }
    $latest = Get-ChildItem -LiteralPath $dir.FullName -Recurse -File -ErrorAction SilentlyContinue |
        Sort-Object LastWriteTime -Descending | Select-Object -First 1
    $lastActivity = if ($latest) { $latest.LastWriteTime } else { $dir.LastWriteTime }
    if ($lastActivity -lt $now.AddDays(-$folderRetentionDays)) {
        $bytes = (Get-ChildItem -LiteralPath $dir.FullName -Recurse -File -ErrorAction SilentlyContinue |
            Measure-Object Length -Sum).Sum
        if (-not $bytes) { $bytes = 0 }
        $targets.Add([pscustomobject]@{ Path = $dir.FullName; Bytes = [long]$bytes; Kind = 'folder' })
    }
}

$totalBytes = ($targets | Measure-Object Bytes -Sum).Sum
if (-not $totalBytes) { $totalBytes = 0 }
Write-Output ("Targets: {0} items, {1:N1} MB" -f $targets.Count, ($totalBytes / 1MB))

if ($targets.Count -gt $maxDelete) {
    Write-Output "ABORT: target count exceeds safety cap $maxDelete"
    exit 2
}

if (-not $Apply) {
    $targets | ForEach-Object { Write-Output ("DRYRUN {0} {1}" -f $_.Kind, $_.Path) }
    Write-Output 'Dry run only. Re-run with -Apply to delete.'
    exit 0
}

$logPath = Join-Path $reports ("cleanup-{0}.log" -f $now.ToString('yyyyMMdd'))
$lines = New-Object System.Collections.Generic.List[string]
$lines.Add(("{0} cleanup start: {1} items, {2} bytes" -f $now.ToString('yyyy-MM-dd HH:mm:ss'), $targets.Count, $totalBytes))
foreach ($t in $targets) {
    Remove-Item -LiteralPath $t.Path -Recurse -Force
    $lines.Add(("deleted {0} {1} ({2} bytes)" -f $t.Kind, $t.Path, $t.Bytes))
}
$lines.Add('cleanup done')
[IO.File]::WriteAllLines($logPath, $lines, (New-Object Text.UTF8Encoding $false))
Write-Output ("Deleted {0} items, {1:N1} MB. Log: {2}" -f $targets.Count, ($totalBytes / 1MB), $logPath)
