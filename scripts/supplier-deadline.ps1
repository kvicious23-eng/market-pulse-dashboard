function Invoke-SupplierDeadline($RepoPath,$DownloadRoot,[DateTimeOffset]$Now) {
  $zone=[TimeZoneInfo]::FindSystemTimeZoneById('Korea Standard Time')
  $local=[TimeZoneInfo]::ConvertTime($Now,$zone)
  if ($local.TimeOfDay -lt [timespan]'08:05:00') { return }
  $date=$local.ToString('yyyy-MM-dd')
  $start=[DateTimeOffset]::Parse($date+'T08:00:00+09:00')
  $queuePath=Join-Path $RepoPath 'reports\supplier-daily-queue.json'
  $failurePath=Join-Path $RepoPath 'reports\supplier-inventory-deadline.json'
  $lock=Enter-MarketPulseRepositoryLock $RepoPath
  try {
    $queue=Read-SupplierLocalState $queuePath
    if ($queue -and $queue.day -eq $date) { return $queue }
    $folders=@($DownloadRoot,(Join-Path $DownloadRoot 'MarketPulse'),(Join-Path $DownloadRoot 'MarketPulse\SupplierPending'))
    $batchLagEvidence=$null
    foreach ($folder in $folders) {
      if (!(Test-Path -LiteralPath $folder -PathType Container)) { continue }
      $files=Get-ChildItem -LiteralPath $folder -File -Filter 'basic_operation_rocket_*.csv' -ErrorAction Stop |
        Where-Object { $_.LastWriteTimeUtc -ge $start.UtcDateTime } | Sort-Object LastWriteTimeUtc -Descending
      foreach ($file in $files) {
        $check=Test-SupplierDailyCsv -Path $file.FullName -DownloadRoot $DownloadRoot -Day $local.Date -RequestedAt $start
        if (!$check.ok) {
          if (!$batchLagEvidence -and $check.batchLag -and $check.actualThrough -ceq $local.Date.AddDays(-2).ToString('yyyy-MM-dd')) {
            $batchLagEvidence=[pscustomobject]@{actualThrough=$check.actualThrough;filename=$file.Name;lastWriteAt=$file.LastWriteTimeUtc.ToString('o');observedAt=$local.ToString('o')}
          }
          continue
        }
        $queue=[pscustomobject]@{day=$date;filename=$file.FullName;requestedAt=$start.ToString('o');status='queued';attempts=0;reason='csv_validated';checkedAt=$local.ToString('o')}
        Save-SupplierLocalState $queuePath $queue
        return $queue
      }
    }
    $failure=Read-SupplierLocalState $failurePath
    if (!$failure -or $failure.day -ne $date) {
      $reason=if($batchLagEvidence){'csv_previous_day_missing'}else{'validated_csv_missing'}
      Save-SupplierLocalState $failurePath @{day=$date;status='publication_failed';reason=$reason;batchLagEvidence=$batchLagEvidence;checkedAt=$local.ToString('o');recoveryBrowser='edge'}
    }
    $ownerPath=Join-Path $RepoPath 'reports\supplier-browser-owner.json'
    $owner=Read-SupplierLocalState $ownerPath
    if (!$owner -or $owner.day -ne $date) {
      $owner=[pscustomobject]@{day=$date;browser='chrome';claimed=$false;reserved=$false;blocked=$false;seenAt=$null}
    }
    if ($owner.browser -eq 'chrome' -or ($owner.reserved -and $owner.watchOnly -and !$owner.deadlineAssigned)) {
      $owner.browser='edge'
      $owner.claimed=$false
      $owner.reserved=$false
      $owner.PSObject.Properties.Remove('watchOnly')
    }
    if (!$owner.deadlineAssigned) {
      $owner | Add-Member -Force NoteProperty deadlineAssigned $true
      Save-SupplierLocalState $ownerPath $owner
    }
  } finally { $lock.ReleaseMutex();$lock.Dispose() }
}
