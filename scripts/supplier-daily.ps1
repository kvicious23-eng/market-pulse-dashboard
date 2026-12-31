# Local CSV automation helpers. No credential access or raw CSV output.
. (Join-Path $PSScriptRoot 'supplier-metrics.ps1')
. (Join-Path $PSScriptRoot 'git-timeout.ps1')
. (Join-Path $PSScriptRoot 'scan-recovery.ps1')
. (Join-Path $PSScriptRoot 'brand-lifecycle.ps1')
function Enter-MarketPulseRepositoryLock([string]$RepoPath,[int]$Seconds=600) {
  $sha=[Security.Cryptography.SHA256]::Create()
  try { $key=([BitConverter]::ToString($sha.ComputeHash([Text.Encoding]::UTF8.GetBytes([IO.Path]::GetFullPath($RepoPath).ToLowerInvariant())))).Replace('-','') } finally { $sha.Dispose() }
  $mutex=New-Object Threading.Mutex($false,('Local\MarketPulse.Repository.'+$key))
  try { $held=$mutex.WaitOne([TimeSpan]::FromSeconds($Seconds)) } catch [Threading.AbandonedMutexException] { $held=$true }
  if (-not $held) { $mutex.Dispose();throw 'Repository upload is busy.' }
  return $mutex
}
function Save-SupplierLocalState([string]$Path,$State) {
  New-Item -ItemType Directory -Path (Split-Path -Parent $Path) -Force | Out-Null
  $temp=$Path+'.'+[guid]::NewGuid().ToString('N')+'.tmp'
  [IO.File]::WriteAllText($temp,($State | ConvertTo-Json -Depth 12 -Compress),(New-Object Text.UTF8Encoding($false)))
  Move-Item -LiteralPath $temp -Destination $Path -Force
}
function Read-SupplierLocalState([string]$Path) {
  if (Test-Path -LiteralPath $Path) { return Get-Content -LiteralPath $Path -Raw -Encoding UTF8 | ConvertFrom-Json }
  return $null
}
# Inventory has its own KST daily start; a price result is never a prerequisite.
function Get-SupplierInventorySignal([DateTimeOffset]$Now) {
  $zone=[TimeZoneInfo]::FindSystemTimeZoneById('Korea Standard Time')
  $local=[TimeZoneInfo]::ConvertTime($Now,$zone)
  return [pscustomobject]@{version=3;ready=($local.Hour -ge 8);day=$local.ToString('yyyy-MM-dd');
    source='independent';startedAfter=($local.ToString('yyyy-MM-dd')+'T08:00+09:00')}
}
function Get-SupplierMorningSignal([string]$Folder,[datetime]$Day,[DateTimeOffset]$Now,[string]$RepoPath='') {
  try {
    $slot=@(Get-ScheduledSlotsForDay $Day.ToString('yyyy-MM-dd'))[0]
    $common=Get-CommonProtocolId $slot
    if($common -and -not $RepoPath){return $null}
    $receipt=if ($RepoPath) {Read-EdgeOwnership $RepoPath $slot} else {$null}
    $edge=$receipt -and $receipt.scanSlot -ceq $slot
    if ($edge) {
      # Pending/failed recovery must never fall back to a blocked or late Chrome JSON.
      if ($receipt.state -ne 'result-ready' -or $receipt.runId -notmatch '^[a-f0-9]{32}$' -or
          $receipt.chromeRunId -notmatch '^[a-f0-9]{32}$' -or $receipt.reason -notin @('access-check','chrome-process-exit','chrome-worker-interrupted','primary-worker-failed','file-save-error')) {return $null}
      $path=Get-EdgeRecoveryResultPath $RepoPath $Folder $slot
    } elseif($common) { $path=Get-CommonSavedResult $Folder $slot $RepoPath $Now }
    else { $path=Get-SavedChromeResultPath $Folder $slot }
    if ((Get-Item -LiteralPath $path).Length -gt 10MB) { return $null }
    $scan=Read-SupplierLocalState $path
    if($common){Assert-PrimaryScanSource $scan $slot $Folder $RepoPath}
    $start=[DateTimeOffset]::Parse([string]$scan.startedAt);$end=[DateTimeOffset]::Parse([string]$scan.completedAt)
    $slotStart=[DateTimeOffset]::Parse($slot)
    $rows=@($scan.results);$ids=@($rows | ForEach-Object { [string]$_.itemId })
    $browser=if ($edge) {'edge'} else {'chrome'}
    if ($scan.browser -ne $browser -or $scan.complete -ne $true -or $scan.scanSlot -cne $slot -or
        $scan.runId -notmatch '^[a-f0-9]{32}$' -or $scan.version -lt 5 -or
        $start -lt $slotStart -or $start -ge $slotStart.AddHours(4) -or $end -lt $start -or $end -gt $Now.AddMinutes(1) -or
        ($end-$start).TotalHours -gt 3 -or
        [int]$scan.targetCount -ne $ids.Count -or [int]$scan.resultCount -ne $ids.Count -or
        $ids.Count -lt 1 -or @($ids | Sort-Object -Unique).Count -ne $ids.Count -or @($ids | Where-Object { -not $_ }).Count -gt 0) { return $null }
    # Price outcome is independent of SKU-based inventory; require a complete, correlated run only.
    $catalog=Read-ScanRecoveryJson (Join-Path $Folder 'product-catalog.json')
    if (-not $catalog -or -not $catalog.PSObject.Properties['products']) {return $null}
    Assert-ScanCatalog -Catalog $catalog -Results $rows
    return [pscustomobject]@{version=2;ready=$true;day=$Day.ToString('yyyy-MM-dd');source=$browser;
      runId=$scan.runId;scanSlot=$slot;completedAt=$end.ToString('o')}
  } catch { return $null }
}
function Test-SupplierDailyCsv {
  param([string]$Path,[string]$DownloadRoot,[datetime]$Day,[DateTimeOffset]$RequestedAt)
  try {
    $full=[IO.Path]::GetFullPath($Path);$root=[IO.Path]::GetFullPath($DownloadRoot).TrimEnd('\','/')
    $parent=[IO.Path]::GetDirectoryName($full)
    if ($parent -ine $root -and $parent -ine (Join-Path $root 'MarketPulse') -and $parent -ine (Join-Path $root 'MarketPulse\SupplierPending')) { return @{ok=$false;reason='csv_path_not_allowed'} }
    $name=[IO.Path]::GetFileName($full)
    if ($name -notmatch '^basic_operation_rocket_(\d{8})(\d{8})(?: \(\d+\))?\.csv$') { return @{ok=$false;reason='csv_filename_invalid'} }
    $from=ConvertTo-SupplierDay $Matches[1];$through=ConvertTo-SupplierDay $Matches[2]
    $previous=$Day.Date.AddDays(-1);$start=if ($Day.Day -eq 1) { $previous } else { $Day.Date.AddDays(1-$Day.Day) }
    if ($from -gt $start -or $through -ne $previous) { return @{ok=$false;reason='csv_period_mismatch'} }
    $file=Get-Item -LiteralPath $full
    $zone=[TimeZoneInfo]::FindSystemTimeZoneById('Korea Standard Time')
    if ([TimeZoneInfo]::ConvertTimeFromUtc($file.LastWriteTimeUtc,$zone).Date -ne $Day.Date) { return @{ok=$false;reason='csv_file_not_fresh'} }
    # Only direct files in the known download folders; no junction/symlink escape.
    $entries=@($file)
    for ($directory=$parent;$directory.Length -ge $root.Length;$directory=[IO.Path]::GetDirectoryName($directory)) { $entries+=Get-Item -LiteralPath $directory }
    foreach ($entry in $entries) {
      if ($entry.Attributes -band [IO.FileAttributes]::ReparsePoint) { return @{ok=$false;reason='csv_path_not_allowed'} }
    }
    $rows=@(Read-SupplierCsvRows $full)
    if ($rows.Count -lt 1 -or $rows.Count -gt 200000) { return @{ok=$false;reason='csv_invalid'} }
    $columns=@{}
    foreach ($name in $rows[0].PSObject.Properties.Name) {
      $key=([string]$name -replace '\s','').ToUpperInvariant()
      if ($columns.ContainsKey($key)) { return @{ok=$false;reason='csv_invalid'} };$columns[$key]=[string]$name
    }
    foreach ($name in @('날짜','센터','SKUID','현재재고수량','출고수량')) { if (-not $columns.ContainsKey($name)) { return @{ok=$false;reason='csv_invalid'} } }
    $days=New-Object 'System.Collections.Generic.HashSet[string]';$keys=New-Object 'System.Collections.Generic.HashSet[string]'
    foreach ($row in $rows) {
      $date=ConvertTo-SupplierDay ([string]$row.($columns['날짜']))
      $sku=([string]$row.($columns['SKUID'])).Trim();$center=([string]$row.($columns['센터'])).Trim().ToUpperInvariant()
      if ($date -lt $from -or $date -gt $through -or $sku -notmatch '^\d+$' -or -not $center -or
          -not (Get-SupplierQuantity $row.($columns['현재재고수량'])).valid -or -not (Get-SupplierQuantity $row.($columns['출고수량'])).valid) { return @{ok=$false;reason='csv_invalid'} }
      $dateKey=$date.ToString('yyyy-MM-dd');[void]$days.Add($dateKey)
      if (-not $keys.Add("$dateKey|$sku|$center")) { return @{ok=$false;reason='csv_duplicate_row'} }
    }
    $missing=@()
    for ($date=$start;$date -le $previous;$date=$date.AddDays(1)) {
      if (-not $days.Contains($date.ToString('yyyy-MM-dd'))) { $missing+=@($date.ToString('yyyy-MM-dd')) }
    }
    if($missing.Count){
      $actualThrough=@($days|Sort-Object)[-1]
      # Only a complete earlier period ending exactly D-2 is a batch-delay
      # witness. Other incomplete/corrupt/incorrect-period data stay blocked.
      $lag=$missing.Count -eq 1 -and $missing[0] -ceq $previous.ToString('yyyy-MM-dd') -and $actualThrough -ceq $previous.AddDays(-1).ToString('yyyy-MM-dd')
      return @{ok=$false;reason='csv_period_incomplete';batchLag=$lag;actualThrough=$actualThrough}
    }
    return @{ok=$true;asOfDate=$previous.ToString('yyyy-MM-dd');monthThrough=$previous.ToString('yyyy-MM-dd')}
  } catch { return @{ok=$false;reason='csv_invalid'} }
}
function Invoke-SupplierGit([string]$RepoPath,[string[]]$Arguments,[int[]]$Accepted=@(0)) {
  $result=Invoke-MarketPulseGit -RepoPath $RepoPath -Arguments $Arguments
  if ($result.Code -notin $Accepted) { throw 'Supplier metrics Git operation failed.' }
  return $result
}
function Publish-SupplierDailyMetrics {
  param([string]$RepoPath,$Queue,[string]$DownloadRoot,[datetime]$Day)
  $publicationLock=Enter-MarketPulseRepositoryLock $RepoPath
  try {
  . (Join-Path $PSScriptRoot 'price-publication.ps1')
  # A killed price uploader must not consume all independent inventory retries.
  if(Test-Path (Join-Path $RepoPath 'reports\price-publication-transaction.json')){
    . (Join-Path $PSScriptRoot 'price-publication.ps1')
    Repair-PricePublication $RepoPath
  }
  $check=Test-SupplierDailyCsv -Path $Queue.filename -DownloadRoot $DownloadRoot -Day $Day -RequestedAt ([DateTimeOffset]::Parse($Queue.requestedAt))
  if (-not $check.ok) { throw $check.reason }
  $catalog=Read-SupplierLocalState (Join-Path $DownloadRoot 'MarketPulse\product-catalog.json')
  if (-not $catalog -or $null -eq $catalog.products) { throw 'catalog_missing' }
  $dirty=Invoke-SupplierGit $RepoPath @('status','--porcelain')
  if ($dirty.Output.Count) { throw 'repository_has_pending_changes' }
  [void](Invoke-SupplierGit $RepoPath @('pull','--ff-only','origin','main'))
  $rows=@(Read-SupplierCsvRows $Queue.filename)
  $batch=Get-SupplierRowMetrics $catalog $rows $Day
  $products=@($catalog.products | Where-Object { $_.enabled -ne $false })
  $managed=New-Object 'System.Collections.Generic.HashSet[string]' ([StringComparer]::Ordinal)
  foreach ($product in $products) {
    $key=[string]$product.brand+'|'+[string]$product.itemId
    if (!$managed.Add($key)) { throw 'catalog_publication_mismatch' }
  }
  $published=New-Object 'System.Collections.Generic.HashSet[string]' ([StringComparer]::Ordinal)
  $files=@()
  foreach ($file in @(Get-ChildItem -LiteralPath (Join-Path $RepoPath 'brand') -Filter 'market-data.js' -File -Recurse)) {
    $raw=[IO.File]::ReadAllText($file.FullName,[Text.Encoding]::UTF8)
    $data=($raw -replace '^\s*window\.MARKET_DATA\s*=\s*','' -replace ';\s*$','') | ConvertFrom-Json
    foreach ($product in @($data.products)) {
      $key=[string]$data.meta.brand+'|'+[string]$product.itemId
      if (!$managed.Contains($key) -or !$published.Add($key)) { throw 'catalog_publication_mismatch' }
    }
    $files+=@{file=$file;data=$data}
  }
  # Newly managed products can wait for their price publication. Apply metrics
  # only to existing identities and preserve the published product list.
  if (!$published.Count) { throw 'catalog_publication_mismatch' }
  $zone=[TimeZoneInfo]::FindSystemTimeZoneById('Korea Standard Time')
  $stamp=[TimeZoneInfo]::ConvertTime([DateTimeOffset]::UtcNow,$zone).ToString('yyyy-MM-ddTHH:mm:sszzz')
  Start-PricePublication $RepoPath $catalog
  try {
  foreach ($entry in $files) {
    if (Set-BrandSupplierMetrics -Data $entry.data -Batch $batch -PublishedAt $stamp) {
      $json=$entry.data | ConvertTo-Json -Depth 100
      [IO.File]::WriteAllText($entry.file.FullName,"window.MARKET_DATA = $json;`n",(New-Object Text.UTF8Encoding($false)))
    }
  }
  # Only these brand data files are staged. Price/competitor history is untouched.
  foreach ($entry in $files) { [void](Invoke-SupplierGit $RepoPath @('add','--',$entry.file.FullName)) }
  $diff=Invoke-SupplierGit $RepoPath @('diff','--cached','--quiet') @(0,1)
  Prepare-PricePublicationCommit $RepoPath
  if ($diff.Code -eq 1) { [void](Invoke-SupplierGit $RepoPath @('commit','-m','data: refresh daily Supplier Hub metrics')) }
  [void](Invoke-SupplierGit $RepoPath @('push','origin','main'))
  Complete-PricePublication $RepoPath
  } catch {
    $publicationError=$_
    try {Repair-PricePublication $RepoPath} catch {Write-Warning 'Supplier publication recovery is pending; preserve the journal and inspect supplier-daily-upload.log.'}
    throw $publicationError
  }
  } finally {$publicationLock.ReleaseMutex();$publicationLock.Dispose()}
}

# A pushed queue alone is not evidence of deployment. Reuse the existing
# read-only Blue observation receipt, without making any new API call.
function Get-SupplierPublicationProof([string]$RepoPath,[string]$Day,[DateTimeOffset]$Now) {
  $result=@{ok=$true;day=$Day;status='not_queued';deploymentVerified=$false}
  try {
    $path=Join-Path $RepoPath 'reports\supplier-daily-queue.json'
    if(!(Test-Path -LiteralPath $path -ErrorAction Stop)){return $result}
    $queue=Read-SupplierLocalState $path
    # A corrupt, empty or future-dated queue is not evidence that collection is needed.
    if(!$queue -or [string]$queue.day -cnotmatch '^\d{4}-\d{2}-\d{2}$'){throw 'Queue day unavailable'}
    $queueDay=[datetime]::ParseExact([string]$queue.day,'yyyy-MM-dd',[Globalization.CultureInfo]::InvariantCulture)
    $requestedDay=[datetime]::ParseExact($Day,'yyyy-MM-dd',[Globalization.CultureInfo]::InvariantCulture)
    if($queueDay -gt $requestedDay){throw 'Queue day is in the future'}
    if($queueDay -lt $requestedDay){return $result}
    $result.status=[string]$queue.status
    if($queue.status -cne 'published' -or $queue.publicationCommit -cnotmatch '^[a-f0-9]{40}$'){return $result}
    $commit=[string]$queue.publicationCommit
    $receipt=Read-SupplierLocalState (Join-Path $RepoPath ('reports\deployment-observation-'+$commit+'.json'))
    if(!$receipt -or $receipt.version -ne 1 -or $receipt.commit -cne $commit -or $receipt.state -cne 'pages-verified-by-workflow' -or $receipt.conclusion -cne 'success' -or [string]$receipt.runId -notmatch '^[1-9][0-9]*$'){return $result}
    $requested=[DateTimeOffset]::Parse([string]$queue.requestedAt)
    $confirmed=[DateTimeOffset]::Parse([string]$receipt.confirmedAt)
    $checked=[DateTimeOffset]::Parse([string]$receipt.checkedAt)
    if($confirmed -lt $requested -or $checked -lt $confirmed -or $checked -gt $Now){return $result}
    $result.deploymentVerified=$true
    $result.publicationCommit=$commit
    return $result
  } catch {return @{ok=$false;day=$Day;status='proof_unavailable';deploymentVerified=$false}}
}
