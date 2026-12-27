param(
  [string]$RepoPath = (Split-Path -Parent $PSScriptRoot),
  [switch]$WaitForToday,
  [string]$ExpectedSlotStart = '',
  [int]$MaxScanAgeHours = 24,
  [string]$ModelRecoverySource = ''
)
$ErrorActionPreference = 'Stop'
$resultFolder = Join-Path ([Environment]::GetFolderPath('UserProfile')) 'Downloads\MarketPulse'
$catalogPath = Join-Path $resultFolder 'product-catalog.json'
$kstZone = [TimeZoneInfo]::FindSystemTimeZoneById('Korea Standard Time')
$minimumStart=if ($ExpectedSlotStart) { [DateTimeOffset]::Parse($ExpectedSlotStart) } else { $null }
. (Join-Path $PSScriptRoot 'scan-recovery.ps1')
. (Join-Path $PSScriptRoot 'model-edge-recovery.ps1')
. (Join-Path $PSScriptRoot 'blue-recovery-queue.ps1')
. (Join-Path $PSScriptRoot 'git-timeout.ps1')
. (Join-Path $PSScriptRoot 'brand-lifecycle.ps1')
$recoverySlot=if($minimumStart){$minimumStart.ToOffset([TimeSpan]::FromHours(9)).ToString('yyyy-MM-ddTHH:mmzzz')}else{Get-ScanRecoverySlot}

# Windows PowerShell 5.1 can surface Git's normal stderr progress (for example,
# "From https://github.com/...") as an ErrorRecord. Judge Git by its exit code.
function Invoke-Git {
  param([string[]]$Arguments, [int[]]$AcceptedExitCodes = @(0))
  $result=Invoke-MarketPulseGit -RepoPath $RepoPath -Arguments $Arguments
  if ($result.Code -notin $AcceptedExitCodes) { throw "Git operation failed (exit $($result.Code))." }
  return $result.Code
}

. (Join-Path $PSScriptRoot 'supplier-daily.ps1')
$competitorModule=Join-Path $PSScriptRoot 'competitor-phase.ps1'
$competitorEnabled=(Test-Path $competitorModule) -and (Test-Path (Join-Path $PSScriptRoot 'competitor-data.mjs'))
if($competitorEnabled){. $competitorModule}
. (Join-Path $PSScriptRoot 'price-publication.ps1')
Repair-PricePublication $RepoPath
# Collection/recovery waits do not own the shared repository publication lock.

function Get-LatestResultPath {
  if($ModelRecoverySource){return $ModelRecoverySource}
  $receipt=Read-EdgeOwnership $RepoPath $recoverySlot
  if ($receipt -and $receipt.scanSlot -ceq $recoverySlot) {
    $edgePath=Get-EdgeRecoveryResultPath -RepoPath $RepoPath -ResultFolder $resultFolder -Slot $recoverySlot
    if($edgePath){return Resolve-BluePublicationResult $edgePath $recoverySlot $resultFolder $RepoPath}
    return $edgePath
  }
  $normalSlot=if($minimumStart -or (Get-CommonProtocolId $recoverySlot) -or (Get-PrimaryScanBrowser $recoverySlot) -eq 'whale'){$recoverySlot}else{''}
  return Get-SavedPrimaryResultPath $resultFolder $normalSlot $RepoPath
}

$deadline = [DateTime]::UtcNow.AddMinutes(45)
$candidateError=''
do {
  if(Get-CommonProtocolId $recoverySlot){$deadline=(Get-CommonResultWaitDeadline $RepoPath $recoverySlot ([DateTimeOffset]$deadline)).UtcDateTime}
  if ($recoverySlot -and -not $ModelRecoverySource) {
    if(Get-CommonProtocolId $recoverySlot){Invoke-CommonPrimaryStep $RepoPath $resultFolder $recoverySlot}
    Invoke-ChromeWorkerRecovery $RepoPath $resultFolder $recoverySlot
    Invoke-AccessStopRecovery $RepoPath $resultFolder $recoverySlot
    Invoke-ScanSaveRecovery $RepoPath $resultFolder $recoverySlot
  }
  $resultPath = Get-LatestResultPath
  $payload=$null
  if ($resultPath) {
    try {
      $payload=Get-Content -Raw -Encoding UTF8 $resultPath -ErrorAction Stop | ConvertFrom-Json -ErrorAction Stop
      $candidateError=''
    } catch {
      $candidateError="The latest scan JSON cannot be read yet: $resultPath ($($_.Exception.Message))"
      if (-not $WaitForToday) { throw $candidateError }
    }
  }
  if ($payload) {
    try { $scanAt = [DateTimeOffset]$payload.scannedAt } catch { $scanAt = $null }
    if ($scanAt) {
      $age = [DateTimeOffset]::UtcNow - $scanAt.ToUniversalTime()
      if ($age.TotalMinutes -lt -10) { throw 'The scan timestamp is in the future. Check the Windows clock and time zone.' }
      $resultDay = [TimeZoneInfo]::ConvertTime($scanAt,$kstZone).ToString('yyyy-MM-dd')
      $todayKst = [TimeZoneInfo]::ConvertTime([DateTimeOffset]::UtcNow,$kstZone).ToString('yyyy-MM-dd')
      $fresh = $age.TotalHours -le $MaxScanAgeHours
      $slotMatches=$true
      if ($minimumStart) {
        try { $slotMatches=([DateTimeOffset]$payload.startedAt) -ge $minimumStart } catch { $slotMatches=$false }
      }
      if ($fresh -and $slotMatches -and (-not $WaitForToday -or $resultDay -eq $todayKst)) { break }
    }
  }
  if (-not $WaitForToday) { throw 'No fresh Market Pulse scan result was found.' }
  if ([DateTime]::UtcNow -ge $deadline) { throw "Timed out waiting for a fresh Market Pulse scan result. $candidateError" }
  Start-Sleep -Seconds 30
} while ($true)

# A manual Whale validation is never a production source.
Assert-PrimaryScanSource $payload $recoverySlot $resultFolder $RepoPath
if($ModelRecoverySource -and $payload.browser -cne 'mixed'){throw 'Expected a verified post-publication composite.'}

# Derived diagnostics stay on this PC and do not affect price publication.
# Include recovered first-attempt denials rather than logging only final failures.
$accessAnalyzer=Join-Path $PSScriptRoot 'analyze-access-diagnostics.mjs'
if (Test-Path $accessAnalyzer) {
  try {
    if ([string]$payload.runId -notmatch '^[a-f0-9]{32}$') { throw 'Invalid diagnostic run ID.' }
    $nodeApplication=Get-Command node -CommandType Application -ErrorAction Stop | Select-Object -First 1
    $accessSummaryPath=Join-Path $RepoPath ("reports\access-summary-$($payload.runId).json")
    $accessSummaryLines=& $nodeApplication.Source $accessAnalyzer --folder $resultFolder --slot ([string]$payload.scanSlot) --output $accessSummaryPath
    if ($LASTEXITCODE -ne 0) { throw 'Diagnostic analysis process failed.' }
    foreach ($line in $accessSummaryLines) { Write-Host $line }
  } catch { Write-Warning 'Access summary unavailable; price validation and existing recovery continue.' }
}

# Wait for this slot's completed Chrome JSON before deciding whether Edge is
# needed. At a scheduled upload the Chrome scan may still be running.
$blockedChrome=@($payload.results | Where-Object { $_.ok -ne $true -and $_.reason -eq 'access-check' })
if ($blockedChrome.Count -gt 0 -and [string]$payload.browser -cin @('chrome','whale')) {
  foreach ($blocked in $blockedChrome) {
    $safeMtm=[regex]::Replace([string]$blocked.mtm,'[\r\n]',' ')
    $safeDetail=[regex]::Replace([string]$blocked.accessCheckDetail,'[\r\n]',' ')
    $safeRetry=[regex]::Replace([string]$blocked.retryStatus,'[\r\n]',' ')
    Write-Host "$($payload.browser) access-check: MTM=$safeMtm; detail=$safeDetail; retry=$safeRetry; retryAt=$($blocked.retryCheckedAt)"
  }
  $chromeCompletedAt=[DateTimeOffset]::Parse([string]$payload.completedAt)
  $edgeFallback=Join-Path $RepoPath 'scripts\edge-fallback.ps1'
  if (-not (Test-Path $edgeFallback)) { throw 'Edge fallback script is missing; the blocked Chrome scan cannot be published.' }
  & $edgeFallback -RepoPath $RepoPath -PrimaryBrowser ([string]$payload.browser)
  $resultPath=Get-LatestResultPath
  if (-not $resultPath) { throw 'Edge fallback did not save a scan JSON.' }
  $payload=Get-Content -Raw -Encoding UTF8 $resultPath | ConvertFrom-Json -ErrorAction Stop
  Assert-PrimaryScanSource $payload $recoverySlot $resultFolder $RepoPath
  if ([string]$payload.browser -ne 'edge' -or [DateTimeOffset]::Parse([string]$payload.startedAt) -le $chromeCompletedAt) {
    throw 'Edge fallback did not produce a newer Edge scan; the blocked Chrome scan cannot be published.'
  }
}

# Serialize only the repository read/modify/push phase with inventory publication.
$repositoryMutex=Enter-MarketPulseRepositoryLock $RepoPath
try {
Invoke-Git -Arguments @('pull','--rebase','origin','main') | Out-Null
if($payload.modelRecovery){Assert-BlueRecoveryCurrentPublication $payload $RepoPath}

# Payload v5 and scanner 1.9.18 are required for evidence-aware checkout capture of all three
# discount layers, checkout zero handling, and sold-out product-page fallback.
if ([int]$payload.version -ne 5) {
  throw 'This scan was created by an incompatible extension. Reload Market Pulse scanner 1.9.18 and scan again.'
}
try { $extensionVersion=[version]([string]$payload.extensionVersion) } catch {
  throw 'The scan does not contain a valid extensionVersion.'
}
if ($extensionVersion -lt [version]'1.9.18') {
  throw 'This scan was created by an old reference-price rule. Reload Market Pulse scanner 1.9.18 and scan again.'
}
if ($extensionVersion -eq [version]'1.9.19') {
  throw 'Scanner 1.9.19 cannot verify checkout discounts because its tabs.query filter is unsupported. Reload scanner 1.9.20 and scan again.'
}

try {
  $startedAt=[DateTimeOffset]$payload.startedAt
  $completedAt=[DateTimeOffset]$payload.completedAt
  $scannedAt=[DateTimeOffset]$payload.scannedAt
} catch {
  throw 'The scan does not contain valid startedAt, completedAt, and scannedAt timestamps.'
}
if ($completedAt -lt $startedAt) { throw 'The scan completedAt timestamp is earlier than startedAt.' }
if (($completedAt-$startedAt).TotalHours -gt 3) { throw 'The scan duration exceeds the three-hour safety limit.' }
if ([math]::Abs(($scannedAt-$completedAt).TotalMinutes) -gt 10) {
  throw 'The scan completedAt and scannedAt timestamps do not describe the same scan.'
}

$payloadResults=@($payload.results)
# A complete zero-target scan is admitted only with a matching saved catalogue below.
$duplicateItemIds=@($payloadResults | Group-Object {[string]$_.itemId} | Where-Object {$_.Name -and $_.Count -gt 1})
if ($duplicateItemIds.Count -gt 0) { throw "Duplicate itemId values were found in the scan: $(@($duplicateItemIds.Name) -join ', ')" }
$duplicateVendorItemIds=@($payloadResults | Group-Object {[string]$_.vendorItemId} | Where-Object {$_.Name -and $_.Count -gt 1})
if ($duplicateVendorItemIds.Count -gt 0) { throw "Duplicate vendorItemId values were found in the scan: $(@($duplicateVendorItemIds.Name) -join ', ')" }
$duplicateBrandMtms=@($payloadResults | Group-Object {("$([string]$_.brand)|$([string]$_.mtm)").ToLowerInvariant()} | Where-Object {$_.Name -and $_.Count -gt 1})
if ($duplicateBrandMtms.Count -gt 0) { throw "Duplicate brand and MTM pairs were found in the scan: $(@($duplicateBrandMtms.Name) -join ', ')" }
foreach ($result in $payloadResults) {
  if (-not $result.productId -or -not $result.itemId -or -not $result.vendorItemId -or -not $result.brand -or -not $result.mtm) {
    throw 'Every scan result must contain brand, MTM, productId, itemId, and vendorItemId.'
  }
  try { $resultCheckedAt=[DateTimeOffset]$result.checkedAt } catch {
    throw "The scan result for $($result.mtm) has an invalid checkedAt timestamp."
  }
  if ($resultCheckedAt -lt $startedAt.AddMinutes(-5) -or $resultCheckedAt -gt $completedAt.AddMinutes(10)) {
    throw "The scan result for $($result.mtm) falls outside the scan time window."
  }
  if ($result.checkoutDiscountCapturedAt) {
    try { $checkoutCapturedAt=[DateTimeOffset]$result.checkoutDiscountCapturedAt } catch {
      throw "The scan result for $($result.mtm) has an invalid checkout capture timestamp."
    }
    if ($checkoutCapturedAt -lt $startedAt.AddMinutes(-5) -or $checkoutCapturedAt -gt $completedAt.AddMinutes(10)) {
      throw "The checkout result for $($result.mtm) falls outside the scan time window."
    }
  }
}
if ($null -eq $payload.targetCount -or $null -eq $payload.resultCount -or $payload.complete -ne $true) {
  throw 'Incomplete scan: targetCount, resultCount, and complete=true are required.'
}
if ([int]$payload.targetCount -ne $payloadResults.Count) {
  throw "Incomplete scan: expected $($payload.targetCount) products but found $($payloadResults.Count)."
}
if ([int]$payload.resultCount -ne $payloadResults.Count) {
  throw "Inconsistent scan: resultCount is $($payload.resultCount) but the file contains $($payloadResults.Count) results."
}
# Finished, identity-matched scans may contain per-model capture failures.
# Structural/catalogue/time integrity checks still reject the whole payload.
# Downgrade incomplete multi-rate evidence per product; publish only the verified pre-card price.
# The scanner reports only one selected rate and cap; after checkout coupons a
# different card might provide the largest discount.
foreach ($result in $payloadResults) {
  if ([string]$result.cardBenefitStatus -ne 'captured') { continue }
  $observedRates=@([regex]::Matches([string]$result.cardBenefitText,'(?<!\d)(\d+(?:\.\d+)?)\s*%') |
    ForEach-Object { [decimal]::Parse($_.Groups[1].Value,[Globalization.CultureInfo]::InvariantCulture) } |
    Sort-Object -Unique)
  $termRates=@($result.cardTerms | ForEach-Object { [decimal]$_.rate } | Sort-Object -Unique)
  if ($observedRates.Count -gt 1 -and ($termRates.Count -ne $observedRates.Count -or
      @($observedRates | Where-Object { $_ -notin $termRates }).Count -gt 0)) {
    $result | Add-Member -NotePropertyName cardBenefitStatus -NotePropertyValue 'partial' -Force
    $result | Add-Member -NotePropertyName cardTerms -NotePropertyValue @() -Force
  }
}
$retiredScanTimes=@('2026-09-27T14:17:34+09:00')
$scanKst = [TimeZoneInfo]::ConvertTime([DateTimeOffset]$payload.scannedAt,$kstZone).ToString('yyyy-MM-ddTHH:mm:sszzz')
if ($scanKst -in $retiredScanTimes) {
  throw "The partial scan at $scanKst was retired and cannot be republished."
}
$catalog = if (Test-Path $catalogPath) { Get-Content -Raw -Encoding UTF8 $catalogPath | ConvertFrom-Json } else { $null }
. (Join-Path $PSScriptRoot 'brand-lifecycle.ps1')
Assert-ScanCatalog -Catalog $catalog -Results $payloadResults
Assert-ScanPublicationOrder $payload $RepoPath
. (Join-Path $PSScriptRoot 'supplier-daily.ps1')
$competitorModule=Join-Path $PSScriptRoot 'competitor-phase.ps1'
$competitorEnabled=(Test-Path $competitorModule) -and (Test-Path (Join-Path $PSScriptRoot 'competitor-data.mjs'))
if($competitorEnabled){. $competitorModule}
$metricDay=[TimeZoneInfo]::ConvertTime([DateTimeOffset]::UtcNow,$kstZone).Date
$metricPublishedAt=[TimeZoneInfo]::ConvertTime([DateTimeOffset]::UtcNow,$kstZone).ToString('yyyy-MM-ddTHH:mm:sszzz')
$supplierBatch=Get-SupplierMetricBatch -Catalog $catalog -CsvFolders @((Split-Path -Parent $resultFolder),$resultFolder) -AsOfDay $metricDay -RequireDailyValidation -DownloadRoot (Split-Path -Parent $resultFolder)
$dailyQueue=Read-SupplierLocalState (Join-Path $RepoPath 'reports\supplier-daily-queue.json')
if ($dailyQueue -and $dailyQueue.day -eq $metricDay.ToString('yyyy-MM-dd')) {
  $dailyCheck=Test-SupplierDailyCsv -Path $dailyQueue.filename -DownloadRoot (Split-Path -Parent $resultFolder) -Day $metricDay -RequestedAt ([DateTimeOffset]::Parse($dailyQueue.requestedAt))
  if ($dailyCheck.ok) { $supplierBatch=Get-SupplierRowMetrics -Catalog $catalog -Rows @(Read-SupplierCsvRows $dailyQueue.filename) -AsOfDay $metricDay }
}
function Decode-Utf8([string]$value) {
  return [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($value))
}
function Get-SafeCardBenefitText([string]$value) {
  $compact=[regex]::Replace([string]$value,'https?://\S+',' ')
  $compact=[regex]::Replace($compact,'\s+',' ').Trim()
  $summary=[regex]::Match($compact,'^.*?카드\s*즉시할인\s*\([^)]*\)')
  if ($summary.Success) { return $summary.Value }
  if ($compact.Length -gt 240) { return $compact.Substring(0,240) }
  return $compact
}
function Get-SafeCheckoutEvidence($values) {
  $safe=@()
  foreach ($value in @($values)) {
    $compact=[regex]::Replace([string]$value,'\s+',' ').Trim()
    if (-not $compact) { continue }
    if ($compact -notmatch '(일반\s*쿠폰할인|상품\s*쿠폰\s*할인|쿠폰\s*할인|와우.*(?:즉시|쿠폰)\s*할인|와우.*총\s*추가\s*혜택)') { continue }
    if ($compact -match '(결제수단|카드번호|배송지|수령인|전화번호|개인정보|쿠페이|쿠팡캐시|https?://)') { continue }
    if ($compact.Length -gt 180) { $compact=$compact.Substring(0,180) }
    if ($safe -notcontains $compact) { $safe+=$compact }
    if ($safe.Count -ge 12) { break }
  }
  return @($safe)
}
function Test-MarketPulseNumber($Value,[double]$Maximum,[switch]$Whole) {
  if($null -eq $Value -or $Value -isnot [ValueType] -or $Value -is [bool]){return $false}
  try{$number=[double]$Value}catch{return $false}
  return -not [double]::IsNaN($number) -and -not [double]::IsInfinity($number) -and $number -ge 0 -and $number -le $Maximum -and (-not $Whole -or [math]::Floor($number) -eq $number)
}
function Test-MarketPulseMoney($Value){return Test-MarketPulseNumber $Value 7000000 -Whole}
function Resolve-CheckoutDiscounts($result) {
  $status=if ($result.checkoutDiscountStatus) {[string]$result.checkoutDiscountStatus}else{'missing'}
  $reason=[string]$result.checkoutDiscountReason
  $soldOut=$reason -in @('buy-now-button-not-found','buy-now-button-sold-out')
  if ($soldOut) {
    # No checkout means no verified coupon, even when the product page displays
    # a lower price. Keep the availability result and all coupon layers unknown.
    return [pscustomobject]@{Status='soldout';Reason=$reason;Regular=$null;Instant=$null;Coupon=$null;Total=$null}
  }
  if(@($result.checkoutCouponDiscount,$result.wowInstantDiscount,$result.wowCouponDiscount,$result.checkoutDiscountTotal|Where-Object {$null -ne $_ -and -not (Test-MarketPulseMoney $_)}).Count){
    return [pscustomobject]@{Status='unverified';Reason='checkout-amount-invalid';Regular=$null;Instant=$null;Coupon=$null;Total=$null}
  }
  if ($status -ne 'captured') {
    $partialRegular=if ($null -ne $result.checkoutCouponDiscount) {[long]$result.checkoutCouponDiscount}else{$null}
    $partialInstant=if ($null -ne $result.wowInstantDiscount) {[long]$result.wowInstantDiscount}else{$null}
    $partialCoupon=if ($null -ne $result.wowCouponDiscount) {[long]$result.wowCouponDiscount}else{$null}
    return [pscustomobject]@{Status=$status;Reason=$reason;Regular=$partialRegular;Instant=$partialInstant;Coupon=$partialCoupon;Total=$null}
  }
  if ([string]$result.checkoutCouponSource -ne 'checkout') {
    return [pscustomobject]@{Status='unverified';Reason='checkout-coupon-source-invalid';Regular=$null;Instant=$null;Coupon=$null;Total=$null}
  }
  $regular=if ($null -ne $result.checkoutCouponDiscount) {[long]$result.checkoutCouponDiscount}else{$null}
  $instant=if ($null -ne $result.wowInstantDiscount) {[long]$result.wowInstantDiscount}else{$null}
  $coupon=if ($null -ne $result.wowCouponDiscount) {[long]$result.wowCouponDiscount}else{$null}
  if ($null -ne $regular -and $null -ne $instant -and $null -ne $coupon -and
      $regular -ge 0 -and $instant -ge 0 -and $coupon -ge 0) {
    $total=$regular+$instant+$coupon
    if ($null -ne $result.checkoutDiscountTotal -and [long]$result.checkoutDiscountTotal -ne $total) {
      return [pscustomobject]@{Status='unverified';Reason='checkout-full-total-mismatch';Regular=$regular;Instant=$null;Coupon=$null;Total=$regular}
    }
    return [pscustomobject]@{Status='captured';Reason=$reason;Regular=$regular;Instant=$instant;Coupon=$coupon;Total=$total}
  }
  return [pscustomobject]@{Status='unverified';Reason='checkout-three-fields-invalid';Regular=$null;Instant=$null;Coupon=$null;Total=$null}
}
function Resolve-WowCouponDisplay($Basis,$Page,$Regular,$Instant,$Observed) {
  $raw=if(Test-MarketPulseMoney $Observed){$Observed}else{$null}
  $answer=[pscustomobject]@{Observed=$raw;Checkout=$null;Treatment='unverified';Applied=$null;Excluded=$null}
  foreach($value in @($Basis,$Page,$Regular,$Instant,$Observed)){if(-not(Test-MarketPulseMoney $value)){return $answer}}
  if($Page -gt $Basis){return $answer}
  $checkout=[long]$Basis-[long]$Regular-[long]$Instant-[long]$Observed
  if($checkout -lt 0 -or $checkout -gt $Basis){return $answer}
  $answer.Checkout=$checkout
  $answer.Treatment=if($Observed -eq 0){'none'}elseif($checkout -eq $Page){'included'}elseif($checkout -lt $Page){'excluded'}else{'unverified'}
  if($answer.Treatment -in @('included','none')){$answer.Applied=$Observed}
  elseif($answer.Treatment -eq 'excluded'){$answer.Applied=0;$answer.Excluded=$Observed}
  return $answer
}
$text = @{
  Current = Decode-Utf8 '7ZiE7J6s6rCAIOyngeygkSDtmZXsnbg='
  CurrentDetail = Decode-Utf8 '64+Z7J28IEl0ZW0gSUTsnZgg7J2867CYIENocm9tZSDtmZTrqbTsl5DshJwg6rCA6rKpIO2ZleyduA=='
  RecentFailed = Decode-Utf8 '7LWc6re8IOqygOymneqwgCDCtyBDaHJvbWUg7ZmV7J24IOyLpO2MqA=='
  MissingFailed = Decode-Utf8 '6rCA6rKpIOuvuO2ZleyduCDCtyBDaHJvbWUg7ZmV7J24IOyLpO2MqA=='
  Marketplace = Decode-Utf8 '7Jik7ZSI66eI7LyT'
  Manufacturer = Decode-Utf8 '7KCc7KGw7IKs66qw'
  Specialist = Decode-Utf8 '7KCE66y466qw'
  OnSale = Decode-Utf8 '7YyQ66ek7KSR'
  SellerCondition = Decode-Utf8 '64uk64KY7JmAIOuwsOyGoeu5hCDtj6ztlagg6rO16rCcIO2MkOunpOqwgC4g7LaU6rCAIOy/oO2PsMK37Lm065Oc7ZWg7J247J2AIOuvuO2ZleyduC4='
  SellerSource = Decode-Utf8 '64uk64KY7JmAIOqwgOqyqeu5hOq1kCDtjJDrp6Tsspgg66qp66Gd'
  SellerDetail = Decode-Utf8 '7KCV7ZmV7ZWcIE1UTeydmCDsh7ztlZHrqrDrs4Qg7YyQ66ek6rCA66W8IOydvOuwmCBDaHJvbWXsl5DshJwg7ZmV7J24'
  Schedule = '매일 07:00 · 12:00 · 15:00 · 20:00 KST'
  Route = Decode-Utf8 'V2luZG93cyBQQyDCtyDsnbzrsJggQ2hyb21lIO2Zleyepe2UhOuhnOq3uOueqA=='
  MarketplacePattern = Decode-Utf8 'MTHrsojqsIB87Jil7IWYfEfrp4jsvJN866Gv642wT0587L+g7YyhfFNTR3zrhKTsnbTrsoQ='
  AcerPattern = Decode-Utf8 'QWNlcnzsl5DsnbTshJw='
  ScanSummary = Decode-Utf8 '7J2867CYIENocm9tZSDsobDsgqwgwrcg7ZiE7J6s6rCAIO2ZleyduA=='
  Coupang = Decode-Utf8 '7L+g7Yyh'
  MyProduct = Decode-Utf8 '64K0IOy/oO2MoSDsg4Htkog='
  SoldOut = Decode-Utf8 '7ZKI7KCI'
  Partial = Decode-Utf8 '6rCA6rKpwrftlaDsnbgg7J2867aAIO2ZleyduA=='
  ManagedUrl = Decode-Utf8 '6rSA66as7ZmU66m0IOuTseuhnSBVUkw='
  FirstScan = Decode-Utf8 '7LKrIENocm9tZSDsobDsgqwg64yA6riw'
  ManagedProduct = Decode-Utf8 '7IKs7Jqp7J6QIOq0gOumrCDsg4Htkog='
}
if ([string]$payload.browser -in @('edge','whale','mixed')) {
  $label=if($payload.browser -eq 'whale'){'Whale'}else{'Edge'}
  foreach ($key in @($text.Keys)) { $text[$key]=([string]$text[$key]).Replace('Chrome',$label) }
}

if($payload.browser -eq 'mixed'){$text.Route='Windows PC · Edge 전체 복구 + 배포 후 모델별 추가 복구'}

function Set-ModelCollectionFailure($Mine,$Result,[string]$AttemptedAt) {
  $reason=if ($Result.ok -ne $true) {'product-unavailable'} else {'checkout-unconfirmed'}
  if ($Result.notAttempted -eq $true) {$reason='access-check-not-attempted'}
  elseif ($Result.reason -eq 'access-check') {$reason='access-check'}
  elseif ([string]$Result.checkoutDiscountReason -match 'Tabs cannot be edited right now') {$reason='tab-edit-busy'}
  $previous=$Mine.lastVerifiedFinalPrice
  $values=@{
    collectionStatus='review-needed'; collectionIssue=$reason; collectionAttemptedAt=$AttemptedAt
    status='수집 오류 · 재확인 필요'; alertEligible=$false; priceChange=$null; priceTrend='unavailable'; priceComparisonAt=''
    publishedPriceBasis='last-verified'; finalPrice=$previous
    priceCheckedAt=[string]$Mine.lastVerifiedPriceCheckedAt; checkedAt=[string]$Mine.lastVerifiedPriceCheckedAt
    availabilityCheckedAt=$null; checkoutDiscountStatus='stale'; checkoutDiscountReason='collection-failed'
    cardBenefitStatus='unverified'; cardRate=$null; cardMaxDiscount=$null; cardProviders=@(); cardTerms=@(); cardBenefitText=''; cardEvidenceSource=''
    priceBasisType='unverified'; observedListPrice=$null; productPagePrice=$null; preCardPrice=$null; instantDiscount=$null; couponDiscount=$null; cardDiscount=$null
    checkoutCouponDiscount=$null; checkoutCouponSource=$null; wowInstantDiscount=$null; wowCouponDiscount=$null
    checkoutDiscountCheckedAt=''; checkoutDiscountEvidence=@(); checkoutUnparsedFields=@(); checkoutDiscountFieldStatus=$null
    condition='이번 회차 수집 오류. 마지막 검증 가격은 참고용이며 현재 가격 비교에서 제외.'; confidence='C'; confidenceText='재확인 필요'
  }
  foreach ($key in $values.Keys) {$Mine | Add-Member -NotePropertyName $key -NotePropertyValue $values[$key] -Force}
}

function Read-Data($path) {
  $raw=[IO.File]::ReadAllText($path,[Text.Encoding]::UTF8)
  return ($raw -replace '^\s*window\.MARKET_DATA\s*=\s*','' -replace ';\s*$','') | ConvertFrom-Json
}
function Write-Data($path,$data) {
  $json=$data | ConvertTo-Json -Depth 100
  [IO.File]::WriteAllText($path,"window.MARKET_DATA = $json;`n",(New-Object Text.UTF8Encoding($false)))
}

function Get-BrandSlug([string]$brand) {
  $slug=($brand.Trim().ToLowerInvariant() -replace '[^\p{L}\p{Nd}]+','-').Trim('-')
  if (-not $slug) { throw "Brand name cannot be converted to a dashboard URL." }
  return $slug
}

function Write-BrandTouchIcon([string]$initial,[string]$color,[string]$indexPath) {
  Add-Type -AssemblyName System.Drawing
  $bitmap=New-Object System.Drawing.Bitmap(180,180)
  $graphics=$null;$font=$null;$format=$null
  $destination=Join-Path (Split-Path -Parent $indexPath) 'apple-touch-icon-v2.png'
  $temporary=$destination+'.'+[guid]::NewGuid().ToString('N')+'.tmp'
  try {
    $graphics=[System.Drawing.Graphics]::FromImage($bitmap)
    $graphics.Clear([System.Drawing.ColorTranslator]::FromHtml($color))
    $graphics.TextRenderingHint=[System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
    $font=New-Object System.Drawing.Font('Arial',128,[System.Drawing.FontStyle]::Bold,[System.Drawing.GraphicsUnit]::Pixel)
    $format=New-Object System.Drawing.StringFormat
    $format.Alignment=[System.Drawing.StringAlignment]::Center
    $format.LineAlignment=[System.Drawing.StringAlignment]::Center
    $graphics.DrawString($initial,$font,[System.Drawing.Brushes]::White,(New-Object System.Drawing.RectangleF(0,0,180,180)),$format)
    $bitmap.Save($temporary,[System.Drawing.Imaging.ImageFormat]::Png)
    Move-Item -LiteralPath $temporary -Destination $destination -Force
  } finally {
    if($format){$format.Dispose()};if($font){$font.Dispose()};if($graphics){$graphics.Dispose()};$bitmap.Dispose()
    if(Test-Path -LiteralPath $temporary){Remove-Item -LiteralPath $temporary -Force}
  }
}

function Get-BrandBrowserIcon([string]$brand,[string]$indexPath) {
  $fixed=@{acer='#009b3a';lenovo='#c8202f';godox='#1769c2';hp='#946b00'}
  $color=$fixed[$brand.Trim().ToLowerInvariant()]
  if (-not $color -and (Test-Path $indexPath)) {
    $existing=[IO.File]::ReadAllText($indexPath,[Text.Encoding]::UTF8)
    if ($existing -match 'data-brand-color="(#[a-fA-F0-9]{6})"') {$color=$Matches[1].ToLowerInvariant()}
  }
  if (-not $color) {
    $used=@($fixed.Values)
    foreach ($file in @(Get-ChildItem (Join-Path $RepoPath 'brand') -Filter index.html -Recurse -File)) {
      $html=[IO.File]::ReadAllText($file.FullName,[Text.Encoding]::UTF8)
      if ($html -match 'data-brand-color="(#[a-fA-F0-9]{6})"') {$used+=$Matches[1].ToLowerInvariant()}
    }
    for ($attempt=0; $attempt -lt 10000; $attempt++) {
      $rgb=@(Get-Random -Minimum 0 -Maximum 167; Get-Random -Minimum 0 -Maximum 167; Get-Random -Minimum 0 -Maximum 167)
      $candidate='#'+(('{0:x2}{1:x2}{2:x2}' -f $rgb[0],$rgb[1],$rgb[2]))
      if ($candidate -in $used) {continue}
      $luminance=0.0
      $weights=@(0.2126,0.7152,0.0722)
      for ($i=0;$i -lt 3;$i++) {$v=$rgb[$i]/255.0; $linear=if($v -le 0.04045){$v/12.92}else{[Math]::Pow(($v+0.055)/1.055,2.4)}; $luminance+=$weights[$i]*$linear}
      if (1.05/($luminance+0.05) -lt 4.5) {continue}
      $near=$false
      if ($attempt -lt 500) {
        foreach ($prior in $used) {
          $distance=0
          for ($i=0;$i -lt 3;$i++) {$delta=$rgb[$i]-[Convert]::ToInt32($prior.Substring(1+2*$i,2),16);$distance+=$delta*$delta}
          if ($distance -lt 4096) {$near=$true;break}
        }
      }
      if (-not $near) {$color=$candidate;break}
    }
    if (-not $color) {throw 'Unable to allocate a unique dark brand color'}
  }
  $initial=if($brand -match '[A-Za-z]'){$Matches[0].ToUpperInvariant()}else{[Globalization.StringInfo]::GetNextTextElement($brand.Trim()).ToUpperInvariant()}
  Write-BrandTouchIcon $initial $color $indexPath
  $letter=[Net.WebUtility]::HtmlEncode($initial)
  $svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="'+$color+'"/><text x="32" y="33" dy=".35em" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="44" font-weight="700" fill="white">'+$letter+'</text></svg>'
  return '<link rel="icon" type="image/svg+xml" data-brand-color="'+$color+'" href="data:image/svg+xml,'+[Uri]::EscapeDataString($svg)+'" />'
}

function New-BrandDashboard([string]$brand,[string]$dataPath,[string]$category) {
  $directory=Split-Path -Parent $dataPath
  New-Item -ItemType Directory -Path $directory -Force | Out-Null
  $indexPath=Join-Path $directory 'index.html'
  $safeBrand=[Net.WebUtility]::HtmlEncode($brand)
  $safeCategory=[Net.WebUtility]::HtmlEncode($(if ($category) {$category} else {'Products'}))
  $html=[IO.File]::ReadAllText((Join-Path $RepoPath 'brand\acer\index.html'),[Text.Encoding]::UTF8)
  $html=$html -replace '<meta name="description" content="[^"]*" />',("<meta name=`"description`" content=`"$safeBrand online price dashboard`" />")
  $html=$html -replace '<title>.*?</title>',("<title>$safeBrand Price Dashboard</title>")
  $icon=Get-BrandBrowserIcon $brand $indexPath
  $html=[regex]::Replace($html,'<link\s+rel="apple-touch-icon"[^>]*>','')
  $html=[regex]::Replace($html,'<link\s+rel="icon"[^>]*>',[Text.RegularExpressions.MatchEvaluator]{param($match) $icon})
  $html=$html.Replace($icon,$icon+"`n    <link rel=`"apple-touch-icon`" sizes=`"180x180`" href=`"apple-touch-icon-v2.png`" />")
  $html=$html -replace '<small id="brandSubtitle">.*?</small>',("<small id=`"brandSubtitle`">$safeBrand $safeCategory · Korea</small>")
  $html=$html -replace '<h1 id="pageTitle">.*?</h1>','<h1 id="pageTitle">가격 현황<br /><em>확인 중.</em></h1>'
  $html=$html -replace 'href="(?:\.\.\/dist\/|\.\/)styles\.css([^\"]*)"','href="../../dist/styles.css$1"'
  $html=$html -replace 'src="\.\.\/dist\/xlsx-export\.js([^\"]*)"','src="../../dist/xlsx-export.js$1"'
  $html=$html -replace 'src="(?:\.\.\/dist\/|\.\/)app\.js([^\"]*)"','src="../../dist/app.js$1"'
  [IO.File]::WriteAllText($indexPath,$html,(New-Object Text.UTF8Encoding($false)))
  if (-not (Test-Path $dataPath)) {
    $empty=[pscustomobject]@{
      meta=[pscustomobject]@{
        brand=$brand; snapshotAt=$scanKst; sourceFile='product-catalog.json'
        comparisonBasis='Exact model and item price comparison'
        exclusions='Personal rewards and unverified benefits are excluded'
        monitoring=[pscustomobject]@{
          enabled=$true; quickWatch='Daily 07:00, 12:00, 15:00 and 20:00 KST'; fullResearch='Basic and precision scan'
          dashboardSync='GitHub Pages automatic deployment'; lastAttemptAt=$scanKst
          lastAttemptStatus='pending'; lastAttemptText='Waiting for first scan'
          collectionRoute='Windows PC and Chrome extension'
          competitionLastAttemptAt=''
        }
      }
      products=@()
    }
    Write-Data $dataPath $empty
  }
}

Invoke-Git -Arguments @('pull','--rebase','origin','main') | Out-Null
Assert-ScanPublicationOrder $payload $RepoPath
Start-PricePublication $RepoPath $catalog
$historyRows=@()
$specs=@(Get-BrandSpecs -Catalog $catalog -RepositoryPath $RepoPath)
# A verified scan can be published from its saved JSON while the PC importer
# is interrupted. Merge those public rows into the ignored local CSV before
# any early return or later collection, so a subsequent PC upload retains them.
$historyPath=Join-Path $RepoPath 'reports\my-coupang-price-history.csv'
$competitorHistoryPath=Join-Path $RepoPath 'reports\competitor-price-history.csv'
$publishedCompetitorHistoryPath=Join-Path $RepoPath 'dist\competitor-price-history.js'
$historyStart=[DateTimeOffset]::Parse('2026-09-23T09:20:52+09:00')
# The 14:17 scan was published before full-scan admission was enforced. The
# operator retired that entire partial snapshot, including competitor rows.
# Filter ignored PC CSVs as well as public history so the next import cannot
# resurrect it when the local and public histories are merged.
$publishedHistoryPath=Join-Path $RepoPath 'dist\price-history.js'
if (Test-Path $publishedHistoryPath) {
  $historySource=[IO.File]::ReadAllText($publishedHistoryPath,[Text.Encoding]::UTF8)
  $historyJson=$historySource -replace '^\s*window\.MARKET_PULSE_HISTORY\s*=\s*','' -replace ';\s*$',''
  $publicHistory=$historyJson | ConvertFrom-Json
  $headers=@($publicHistory.headers)
  $localRows=@(if (Test-Path $historyPath) { Import-Csv -Path $historyPath -Encoding UTF8 | Where-Object { [string]$_.'수집시각' -notin $retiredScanTimes } })
  $knownHistoryKeys=New-Object 'System.Collections.Generic.HashSet[string]'
  foreach ($row in $localRows) {
    [void]$knownHistoryKeys.Add("$($row.'수집시각')|$($row.'브랜드')|$($row.MTM)")
  }
  foreach ($values in @($publicHistory.rows)) {
    if (@($values).Count -ne $headers.Count) { throw 'Published history has a row with an unexpected number of columns.' }
    $fields=[ordered]@{}
    for ($i=0;$i -lt $headers.Count;$i++) { $fields[[string]$headers[$i]]=[string]$values[$i] }
    $row=[pscustomobject]$fields
    if ([string]$row.'수집시각' -in $retiredScanTimes) { continue }
    $key="$($row.'수집시각')|$($row.'브랜드')|$($row.MTM)"
    if ([DateTimeOffset]::Parse([string]$row.'수집시각') -ge $historyStart -and $knownHistoryKeys.Add($key)) {
      $localRows+= $row
    }
  }
  if ($localRows.Count -gt 0) {
    . (Join-Path $PSScriptRoot 'apply-history-corrections.ps1')
    $localRows=@(Apply-HistoryCorrections -Rows $localRows -CorrectionsPath (Join-Path $RepoPath 'scripts\history-corrections.json'))
    $localRows=@($localRows | Sort-Object '수집시각','브랜드','MTM')
    New-Item -ItemType Directory -Path (Split-Path -Parent $historyPath) -Force | Out-Null
    $localRows | Export-Csv -Path $historyPath -NoTypeInformation -Encoding UTF8
  }
}
# A retry after a commit/push failure must push the existing import, not recalculate
# the same scan against its own last verified price (which would erase its trend).
$alreadyImported=$specs.Count -gt 0
$competitorHistoryRows=@()
foreach ($spec in $specs) {
  $existingPath=Join-Path $RepoPath $spec.Path
  if (-not (Test-Path $existingPath)) { $alreadyImported=$false; break }
  $existingData=Read-Data $existingPath
  if ([string]$existingData.meta.snapshotAt -ne $scanKst) { $alreadyImported=$false; break }
  if ($catalog) {
    $expected=@($catalog.products | Where-Object {$_.brand -ceq $spec.Brand -and $_.enabled -ne $false} | ForEach-Object {[string]$_.itemId} | Sort-Object)
    $actual=@($existingData.products | ForEach-Object {[string]$_.itemId} | Sort-Object)
    if ([string]$existingData.meta.brand -cne $spec.Brand -or ($expected -join ',') -ne ($actual -join ',')) { $alreadyImported=$false; break }
  }
}
if ($alreadyImported) {
  # Apply catalogue changes and inventory metrics without
  # recalculating a price scan against itself or adding duplicate history rows.
  foreach ($spec in $specs) {
    $existingPath=Join-Path $RepoPath $spec.Path
    $existingData=Read-Data $existingPath
    $changed=Set-BrandSupplierMetrics -Data $existingData -Batch $supplierBatch -PublishedAt $metricPublishedAt -PreserveExistingOnSourceFailure
    $activeByItem=@{}
    foreach ($config in @($catalog.products | Where-Object {$_.brand -ceq $spec.Brand -and $_.enabled -ne $false})) {
      $activeByItem[[string]$config.itemId]=$config
    }
    foreach ($product in $existingData.products) {
      $config=$activeByItem[[string]$product.itemId]
      if (!$config) { continue }
      if (Set-ManagedProductNickname $product $config) { $changed=$true }
      if (Set-ManagedProductSpecifications $product $config) { $changed=$true }
      if (Set-ManagedRedwolfSelection $product $config) { $changed=$true }
    }
    if ($changed) { Write-Data $existingPath $existingData }
  }
  Invoke-Git -Arguments @('add','--','brand') | Out-Null
  $metricDiff=Invoke-Git -Arguments @('diff','--cached','--quiet') -AcceptedExitCodes @(0,1)
  Prepare-PricePublicationCommit $RepoPath
  if ($metricDiff -eq 1) { Invoke-Git -Arguments @('commit','-m','data: refresh product metadata and Supplier Hub metrics') | Out-Null }
  Write-Host "This price scan was already imported at $scanKst; publishing pending data without repeating price history."
  Invoke-Git -Arguments @('pull','--rebase','origin','main') | Out-Null
  Invoke-Git -Arguments @('push','origin','main') | Out-Null
  Add-BlueRecoveryQueue $payload $resultPath $RepoPath $resultFolder
  Save-BlueRecoveryFinalCommit $payload $RepoPath
  Update-BlueIssueLedger $payload $RepoPath $resultFolder
  if($competitorEnabled){try{Add-CompetitorPhase $payload $RepoPath $resultFolder}catch{Write-Warning 'Competitor phase queue needs inspection; primary publication succeeded.'}}
  Complete-PricePublication $RepoPath
  return
}
foreach ($spec in $specs) {
  $path=Join-Path $RepoPath $spec.Path
  $data=Read-Data $path
  $data.meta | Add-Member -NotePropertyName brand -NotePropertyValue $spec.Brand -Force
  $data.meta | Add-Member -NotePropertyName historyBrands -NotePropertyValue @($spec.HistoryBrands | Where-Object {$_} | Sort-Object -Unique) -Force
  $brandResults=@($payload.results | Where-Object {$_.brand -eq $spec.Brand})
  $catalogProducts=@($catalog.products | Where-Object {$_.brand -eq $spec.Brand -and $_.enabled -ne $false})
  if ($catalog -and $catalogProducts.Count -ge 0) {
    $activeIds=@($catalogProducts | ForEach-Object {[string]$_.itemId})
    $data.products=@($data.products | Where-Object {$activeIds -contains [string]$_.itemId})
    foreach ($config in $catalogProducts) {
      $product=$data.products | Where-Object {[string]$_.itemId -eq [string]$config.itemId} | Select-Object -First 1
      if (-not $product) {
        $product=[pscustomobject]@{
          mtm=[string]$config.mtm; storage=''; display=[string]$config.mtm
          productId=[string]$config.productId; itemId=[string]$config.itemId; vendorItemId=[string]$config.vendorItemId
          category=[string]$config.category; srp=$config.srp; validation='identifiers-verified'
          offers=@([pscustomobject]@{
            role='mine'; channel=$text.Coupang; seller=$text.MyProduct; status=$text.MissingFailed
            displayPrice=$null; instantDiscount=$null; couponDiscount=$null; cardDiscount=$null
            cardBenefitStatus='unverified'; priceBasisType=$null
            finalPrice=$null; shipping=0; condition=$text.ManagedProduct; sourceType=$text.ManagedUrl
            checkedAt=''; confidence='C'; confidenceText=$text.FirstScan; url=[string]$config.url
          }); references=@()
        }
        $data.products+= $product
      }
      foreach ($field in @('mtm','productId','itemId','vendorItemId','category','srp')) {
        $product | Add-Member -NotePropertyName $field -NotePropertyValue $config.PSObject.Properties[$field].Value -Force
      }
      $mine=$product.offers | Where-Object {$_.role -eq 'mine'} | Select-Object -First 1
      if ($mine) { $mine.url=[string]$config.url }
      [void](Set-ManagedProductNickname $product $config)
      [void](Set-ManagedProductSpecifications $product $config)
      [void](Set-ManagedRedwolfSelection $product $config)

    }
  }
  $verified=0
  $soldOutCount=0
  $partialCount=0
  $validatedCompetitorCount=0
  foreach ($product in $data.products) {
    $result=$brandResults | Where-Object {
      $_.productId -and $_.itemId -and $_.vendorItemId -and
      [string]$_.productId -eq [string]$product.productId -and
      [string]$_.itemId -eq [string]$product.itemId -and
      [string]$_.vendorItemId -eq [string]$product.vendorItemId
    } | Select-Object -First 1
    $mine=$product.offers | Where-Object {$_.role -eq 'mine'} | Select-Object -First 1
    if (-not $mine) { continue }
    if($payload.modelRecovery -and ($result.collectionSource.runId -ceq $payload.modelRecovery.sourceRunId -or
      ($mine.collectionEvidence.runId -ceq $result.collectionSource.runId -and $mine.collectionEvidence.checkedAt -ceq $result.checkedAt))) {
      if($mine.collectionStatus -eq 'review-needed' -or $mine.cardBenefitStatus -eq 'review-needed'){$partialCount++}
      elseif($result.checkoutDiscountReason -cin @('buy-now-button-not-found','buy-now-button-sold-out')){$soldOutCount++}
      else{$verified++}
      continue
    }
    $rowSource=if($payload.browser -eq 'mixed'){$result.collectionSource}else{$payload}
    $mine|Add-Member collectionEvidence ([pscustomobject]@{browser=$rowSource.browser;extensionVersion=$rowSource.extensionVersion;runId=$rowSource.runId;checkedAt=$result.checkedAt;notAttemptedAt=$(if($result.notAttempted -eq $true){$result.notAttemptedAt}else{$null})}) -Force
    foreach ($key in @('collectionStatus','collectionIssue','collectionAttemptedAt')) {$mine.PSObject.Properties.Remove($key)}
    # A fresh scan replaces any operator report attached to an older snapshot.
    $mine.PSObject.Properties.Remove('availabilityReportAt')
    $mine.PSObject.Properties.Remove('availabilityReportSource')
    $mine.PSObject.Properties.Remove('checkoutReprocessedFrom')
    $alertEligible=$false
    $cardReviewRequired=$false
    $currentVerifiedFinal=$null
    $checkoutStatus='missing'
    $soldOut=$false
    $previousFinalPrice=if($null -ne $mine.lastVerifiedFinalPrice){[long]$mine.lastVerifiedFinalPrice}elseif($mine.alertEligible -eq $true -and $null -ne $mine.finalPrice){[long]$mine.finalPrice}else{$null}
    $previousPriceCheckedAt=if($mine.lastVerifiedPriceCheckedAt){[string]$mine.lastVerifiedPriceCheckedAt}elseif($null -ne $previousFinalPrice){[string]$mine.priceCheckedAt}else{''}
    if ($null -ne $previousFinalPrice) {
      $mine | Add-Member -NotePropertyName lastVerifiedFinalPrice -NotePropertyValue $previousFinalPrice -Force
      $mine | Add-Member -NotePropertyName lastVerifiedPriceCheckedAt -NotePropertyValue $previousPriceCheckedAt -Force
    }
    if (-not $result) {
      $mine | Add-Member -NotePropertyName alertEligible -NotePropertyValue $false -Force
      $mine | Add-Member -NotePropertyName priceChange -NotePropertyValue $null -Force
      $mine | Add-Member -NotePropertyName priceTrend -NotePropertyValue 'unavailable' -Force
      $mine.status=if($null -ne $mine.finalPrice){$text.RecentFailed}else{$text.MissingFailed}
      $partialCount++
      continue
    }
    $kst=[TimeZoneInfo]::ConvertTime([DateTimeOffset]$result.checkedAt,$kstZone).ToString('yyyy-MM-dd HH:mm')
    $availabilityAt=if ($result.checkoutDiscountStatus -eq 'captured' -and $result.checkoutDiscountCapturedAt) {
      [TimeZoneInfo]::ConvertTime([DateTimeOffset]$result.checkoutDiscountCapturedAt,$kstZone).ToString('yyyy-MM-dd HH:mm')
    } else {$kst}
    $mine | Add-Member -NotePropertyName availabilityCheckedAt -NotePropertyValue $availabilityAt -Force
    $minimumPrice=if ($null -ne $product.srp -and [long]$product.srp -gt 0 -and [long]$product.srp -lt 250000) {10000} else {250000}
    if ($result.ok -and ($result.checkoutDiscountStatus -eq 'captured' -or [string]$result.checkoutDiscountReason -in @('buy-now-button-not-found','buy-now-button-sold-out')) -and (Test-MarketPulseMoney $result.price) -and [long]$result.price -ge $minimumPrice -and [long]$result.price -le 7000000) {
      $productPagePrice=[long]$result.price
      # The managed catalog/dashboard value is authoritative. A scan result can
      # be older than a catalog edit, so it must not overwrite the current SRP.
      $srp=if ($null -ne $product.srp -and [long]$product.srp -gt 0) {
        [long]$product.srp
      } else {
        $null
      }
      # A visible price anchored to the selected product is required.
      $visualBasisValid=$result.priceBasisSource -eq 'visible-product-price' -and
        $result.strikeReliable -eq $true -and $result.strikeAnchorVerified -eq $true -and
        $null -ne $result.basisEvidence -and
        (Test-MarketPulseMoney $result.basisPrice) -and (Test-MarketPulseMoney $result.strikePrice) -and
        [long]$result.basisPrice -eq [long]$result.strikePrice -and
        [long]$result.basisPrice -ge $minimumPrice -and [long]$result.basisPrice -le 7000000
      $strike=if ($visualBasisValid) {[long]$result.basisPrice} else {$null}
      $basisType=if ($visualBasisValid -and $result.priceBasisType -in @('crossed-out','top-visible')) {
        [string]$result.priceBasisType
      } else {'unverified'}
      $checkout=Resolve-CheckoutDiscounts $result
      $checkoutStatus=[string]$checkout.Status
      $checkoutCoupon=$checkout.Regular
      $wowInstant=$checkout.Instant
      $wowCoupon=$checkout.Coupon
      # Product-page current price is authoritative. Checkout coupon rows are
      # evidence only; account-bound WOW coupons must never be subtracted again.
      $preCardItemPrice=if ($checkoutStatus -eq 'captured' -and $null -ne $strike) {
        $productPagePrice
      } else {$null}
      if ($null -ne $preCardItemPrice -and ($preCardItemPrice -lt 0 -or $preCardItemPrice -gt $strike)) {
        $checkoutStatus='unverified'
        $checkout.Reason='pre-card-price-out-of-range'
        $preCardItemPrice=$null
      }
      $preCardPrice=if($null -ne $preCardItemPrice){$preCardItemPrice+[long]($mine.shipping)}else{$null}
      $cardBenefitStatus=if ($result.cardBenefitStatus) {[string]$result.cardBenefitStatus}else{'partial'}
      if ($cardBenefitStatus -notin @('none','captured','partial','unverified')) { $cardBenefitStatus='unverified' }
      $cardProviders=@($result.cardProviders | Where-Object { $_ })
      $cardRateValid=(Test-MarketPulseNumber $result.cardRate 100) -and [decimal]$result.cardRate -gt 0
      $cardSource=[string]$result.cardEvidenceSource
      $cardCapturedValid=$cardBenefitStatus -eq 'captured' -and $cardRateValid -and $cardProviders.Count -gt 0 -and
        $cardSource -match '^(?:dom|dom-snapshot|accessibility)(?:\+(?:dom|dom-snapshot|accessibility))*$'
      if ($cardBenefitStatus -eq 'captured' -and -not $cardCapturedValid) { $cardBenefitStatus='unverified' }
      $soldOut=([string]$result.checkoutDiscountReason -in @('buy-now-button-not-found','buy-now-button-sold-out'))
       $cardTerms=@($result.cardTerms | Where-Object { $null -ne $_ })
       if ($cardCapturedValid -and $cardTerms.Count -eq 0) {
         $cardTerms=@([pscustomobject]@{rate=$result.cardRate;maxDiscount=$result.cardMaxDiscount;providers=$cardProviders})
       }
       $validTerms=@($cardTerms | Where-Object {
         (Test-MarketPulseNumber $_.rate 100) -and [decimal]$_.rate -gt 0 -and
         ($null -eq $_.maxDiscount -or ((Test-MarketPulseMoney $_.maxDiscount) -and [long]$_.maxDiscount -gt 0)) -and
         @($_.providers | Where-Object { $_ }).Count -gt 0
       })
       if ($cardCapturedValid -and ($validTerms.Count -eq 0 -or $validTerms.Count -ne $cardTerms.Count)) {
         $cardBenefitStatus='unverified'; $cardCapturedValid=$false
       }
       $pageBest=$null; $checkoutBest=$null
       if ($cardCapturedValid) {
         $pageBest=@($validTerms | ForEach-Object {
           $amount=[long][math]::Floor($productPagePrice*[decimal]$_.rate/100)
           if ($null -ne $_.maxDiscount) {$amount=[long][math]::Min($amount,[long]$_.maxDiscount)}
           [pscustomobject]@{term=$_;amount=$amount}
         } | Sort-Object -Property amount -Descending)[0]
         if ($null -ne $preCardItemPrice) {
           $checkoutBest=@($validTerms | ForEach-Object {
             $amount=[long][math]::Floor($preCardItemPrice*[decimal]$_.rate/100)
             if ($null -ne $_.maxDiscount) {$amount=[long][math]::Min($amount,[long]$_.maxDiscount)}
             [pscustomobject]@{term=$_;amount=$amount}
           } | Sort-Object -Property amount -Descending)[0]
         }
       }
       $cardDiscount=if ($cardBenefitStatus -eq 'none') {
        if ($null -ne $result.cardDiscount -and (-not (Test-MarketPulseMoney $result.cardDiscount) -or [long]$result.cardDiscount -ne 0)) {
          $cardBenefitStatus='unverified'
          $null
        } elseif ($null -ne $preCardItemPrice) { 0 } else { $null }
      } elseif ($cardCapturedValid) {
        # Validate the product-page observation, then calculate the applicable
        # discount from the product-page item price when available.
         if (-not (Test-MarketPulseMoney $result.cardDiscount) -or [long]$result.cardDiscount -ne $pageBest.amount) {
          $cardBenefitStatus='unverified'
          $null
        } elseif ($soldOut) {
          # Without checkout, preserve card terms only; no applicable discount amount.
           $null
         } elseif ($null -ne $checkoutBest) {
           $checkoutBest.amount
        } else { $null }
      } else {
        $null
      }
       $selectedTerm=if ($soldOut) {$pageBest.term} elseif ($null -ne $checkoutBest) {$checkoutBest.term} else {$null}
       $selectedProviders=if ($selectedTerm) {@($selectedTerm.providers | Where-Object { $_ })} else {$cardProviders}
       # A missing checkout layer or card detail is not a verified current final price.
      $cardReviewRequired=(-not $soldOut) -and $checkoutStatus -eq 'captured' -and
        $null -ne $preCardPrice -and $null -eq $cardDiscount
      if ($cardReviewRequired) { $cardBenefitStatus='review-needed' }
      $alertEligible=(-not $soldOut) -and $checkoutStatus -eq 'captured' -and $null -ne $cardDiscount -and
        $null -ne $preCardPrice -and $cardDiscount -le $preCardPrice
      $currentVerifiedFinal=if ($alertEligible){$preCardPrice-$cardDiscount}else{$null}
      $final=if ($alertEligible){$currentVerifiedFinal}elseif($cardReviewRequired){$preCardPrice}else{$previousFinalPrice}
      $couponTotal=if ($null -ne $preCardItemPrice -and $null -ne $strike) {$strike-$preCardItemPrice} else {$null}
      $mine.displayPrice=$srp
      $mine.finalPrice=$final
      $mine.instantDiscount=if ($null -ne $srp -and $null -ne $strike -and $srp -ge $strike){$srp-$strike}else{$null}
      $mine.couponDiscount=$couponTotal
      $mine.cardDiscount=$cardDiscount
      $mine | Add-Member -NotePropertyName srp -NotePropertyValue $srp -Force
      $mine | Add-Member -NotePropertyName observedListPrice -NotePropertyValue $strike -Force
      $mine | Add-Member -NotePropertyName productPagePrice -NotePropertyValue $productPagePrice -Force
      $mine.PSObject.Properties.Remove('checkoutPriceBasis')
      $mine | Add-Member -NotePropertyName preCardPrice -NotePropertyValue $preCardPrice -Force
      $mine | Add-Member -NotePropertyName priceBasisType -NotePropertyValue $basisType -Force
      $mine | Add-Member -NotePropertyName cardBenefitStatus -NotePropertyValue $cardBenefitStatus -Force
      $mine | Add-Member -NotePropertyName publishedPriceBasis -NotePropertyValue $(if($cardReviewRequired){'pre-card'}elseif($alertEligible){'final'}else{'unavailable'}) -Force
      $mine | Add-Member -NotePropertyName cardEvidenceSource -NotePropertyValue $cardSource -Force
       $mine | Add-Member -NotePropertyName cardRate -NotePropertyValue $(if($selectedTerm){$selectedTerm.rate}else{$null}) -Force
       $mine | Add-Member -NotePropertyName cardMaxDiscount -NotePropertyValue $(if($selectedTerm){$selectedTerm.maxDiscount}else{$null}) -Force
       $mine | Add-Member -NotePropertyName cardProviders -NotePropertyValue @($selectedProviders) -Force
       $mine | Add-Member -NotePropertyName cardTerms -NotePropertyValue @($validTerms) -Force
      $mine | Add-Member -NotePropertyName cardBenefitText -NotePropertyValue (Get-SafeCardBenefitText ([string]$result.cardBenefitText)) -Force
      $mine | Add-Member -NotePropertyName checkoutDiscountStatus -NotePropertyValue $checkoutStatus -Force
      $mine | Add-Member -NotePropertyName checkoutDiscountReason -NotePropertyValue ([string]$checkout.Reason) -Force
      $mine | Add-Member -NotePropertyName checkoutCouponDiscount -NotePropertyValue $checkoutCoupon -Force
      $checkoutSource=if($soldOut){$null}else{[string]$result.checkoutCouponSource}
      $mine | Add-Member -NotePropertyName checkoutCouponSource -NotePropertyValue $checkoutSource -Force
      $mine | Add-Member -NotePropertyName wowInstantDiscount -NotePropertyValue $wowInstant -Force
      $samePricePolicy=[string]$mine.priceCalculationPolicy -eq 'product-page-v1'
      $mine | Add-Member -NotePropertyName priceCalculationPolicy -NotePropertyValue 'product-page-v1' -Force
      $wowDisplay=Resolve-WowCouponDisplay $strike $productPagePrice $checkoutCoupon $wowInstant $wowCoupon
      $mine | Add-Member -NotePropertyName observedWowCouponDiscount -NotePropertyValue $wowDisplay.Observed -Force
      $mine | Add-Member -NotePropertyName checkoutPreCardItemPrice -NotePropertyValue $wowDisplay.Checkout -Force
      $mine | Add-Member -NotePropertyName wowCouponTreatment -NotePropertyValue $wowDisplay.Treatment -Force
      $mine | Add-Member -NotePropertyName excludedWowCouponDiscount -NotePropertyValue $wowDisplay.Excluded -Force
      $mine | Add-Member -NotePropertyName wowCouponDiscount -NotePropertyValue $wowDisplay.Applied -Force
      $mine | Add-Member -NotePropertyName checkoutDiscountCheckedAt -NotePropertyValue ([string]$result.checkoutDiscountCapturedAt) -Force
      $mine | Add-Member -NotePropertyName checkoutUnparsedFields -NotePropertyValue @($result.checkoutUnparsedFields | Where-Object { $_ }) -Force
      $mine | Add-Member -NotePropertyName checkoutDiscountFieldStatus -NotePropertyValue $result.checkoutDiscountFieldStatus -Force
      $mine | Add-Member -NotePropertyName checkoutDiscountEvidence -NotePropertyValue @(Get-SafeCheckoutEvidence $result.checkoutDiscountEvidence) -Force
      $mine | Add-Member -NotePropertyName alertEligible -NotePropertyValue $alertEligible -Force
      $priceChange=if($alertEligible -and $samePricePolicy -and $null -ne $previousFinalPrice){[long]$currentVerifiedFinal-[long]$previousFinalPrice}else{$null}
      $priceTrend=if($null -eq $priceChange){'unavailable'}elseif($priceChange -lt 0){'down'}elseif($priceChange -gt 0){'up'}else{'same'}
      $mine | Add-Member -NotePropertyName priceChange -NotePropertyValue $priceChange -Force
      $mine | Add-Member -NotePropertyName priceTrend -NotePropertyValue $priceTrend -Force
      $mine | Add-Member -NotePropertyName priceComparisonAt -NotePropertyValue $(if($samePricePolicy){$previousPriceCheckedAt}else{''}) -Force
      if ($alertEligible) {
        $mine | Add-Member -NotePropertyName lastVerifiedFinalPrice -NotePropertyValue $currentVerifiedFinal -Force
        $mine | Add-Member -NotePropertyName lastVerifiedPriceCheckedAt -NotePropertyValue $kst -Force
      }
      $mine.checkedAt=$kst; $mine | Add-Member -NotePropertyName priceCheckedAt -NotePropertyValue $kst -Force
      $mine.status=if($soldOut){$text.SoldOut}elseif($alertEligible){$text.Current}else{$text.Partial}
      $mine.condition=if($soldOut){'정확한 Item ID 확인. 품절 상품의 주문서 쿠폰은 미확인.'}elseif($alertEligible){'정확한 Item ID와 상품페이지·주문서 할인을 직접 확인.'}else{'정확한 Item ID 확인. 할인 세부 근거는 일부 확인.'}
      $mine.confidence=if($alertEligible -or $soldOut){'A'}else{'B'}
      $mine.confidenceText=if($alertEligible -or $soldOut){$text.CurrentDetail}else{$text.Partial}
      if ($alertEligible) {$verified++} elseif ($soldOut) {$soldOutCount++} else {$partialCount++}
    } else {
      $mine | Add-Member -NotePropertyName alertEligible -NotePropertyValue $false -Force
      $mine | Add-Member -NotePropertyName priceChange -NotePropertyValue $null -Force
      $mine | Add-Member -NotePropertyName priceTrend -NotePropertyValue 'unavailable' -Force
      $mine | Add-Member -NotePropertyName priceComparisonAt -NotePropertyValue '' -Force
      $mine.status=if($null -ne $mine.finalPrice){$text.RecentFailed}else{$text.MissingFailed}
      $partialCount++
    }
    if (-not $alertEligible -and -not $soldOut -and -not $cardReviewRequired) {
      $dispositionKst=if($result.notAttempted -eq $true){([DateTimeOffset]::Parse($result.notAttemptedAt)).ToOffset([TimeSpan]::FromHours(9)).ToString('yyyy-MM-dd HH:mm')}else{$kst}
      Set-ModelCollectionFailure $mine $result $dispositionKst
      $checkoutStatus='stale'
    }
    $product.offers=@($product.offers|Where-Object {$_.role -eq 'mine'})
    $product | Add-Member -NotePropertyName references -NotePropertyValue @() -Force
    $historyHasCurrentPrice=($result.ok -eq $true -and $mine.collectionStatus -ne 'review-needed')
    $historyCollectionSucceeded=$alertEligible -or $checkoutStatus -eq 'soldout'
    $historySrp=if($historyHasCurrentPrice -and $null -ne $mine.srp){$mine.srp}elseif($historyHasCurrentPrice -and $null -ne $product.srp){$product.srp}else{$null}
    $historyBasis=if($historyHasCurrentPrice){$mine.observedListPrice}else{$null}
    $historyPreCard=if($historyHasCurrentPrice){$mine.preCardPrice}else{$null}
    $historyMatch=if($null -ne $historyBasis -and $null -ne $historySrp){[long]$historyBasis-[long]$historySrp}else{$null}
    $historyPreCardItem=if($null -ne $historyPreCard){[long]$historyPreCard-[long]($mine.shipping)}else{$null}
    $historyCouponTotal=if($null -ne $historyBasis -and $null -ne $historyPreCardItem -and [long]$historyBasis -ge [long]$historyPreCardItem){[long]$historyBasis-[long]$historyPreCardItem}else{$null}
    $historyRows += [pscustomobject][ordered]@{
      '수집일'=$scanKst.Substring(0,10)
      '수집시각'=$scanKst
      '브랜드'=$spec.Brand
      'MTM'=[string]$product.mtm
      '상태'=[string]$mine.status
      '수집결과'=if($historyCollectionSucceeded){'success'}else{'failed'}
      'SRP'=$historySrp
      '표시가'=$historyBasis
      '표시가 종류'=[string]$mine.priceBasisType
      '매칭차액'=$historyMatch
      '일반 쿠폰할인'=if($historyHasCurrentPrice){$mine.checkoutCouponDiscount}else{$null}
      '와우 전용 즉시할인'=if($historyHasCurrentPrice){$mine.wowInstantDiscount}else{$null}
      '와우 전용 쿠폰할인'=if($historyHasCurrentPrice){$mine.wowCouponDiscount}else{$null}
      '쿠폰할인 총금액'=$historyCouponTotal
      '카드할인 전 가격'=$historyPreCard
      '카드할인 상태'=if($historyHasCurrentPrice){[string]$mine.cardBenefitStatus}else{'unverified'}
      '카드할인'=if($historyHasCurrentPrice){$mine.cardDiscount}else{$null}
      '적용 카드사'=if($historyHasCurrentPrice){(@($mine.cardProviders) -join ', ')}else{''}
      '카드 할인율(%)'=if($historyHasCurrentPrice){$mine.cardRate}else{$null}
      '최대 할인한도'=if($historyHasCurrentPrice){$mine.cardMaxDiscount}else{$null}
      '최종 실구매가'=if($alertEligible){$currentVerifiedFinal}else{$null}
      '가격 확인 시각'=if($historyHasCurrentPrice){[string]$mine.priceCheckedAt}else{''}
      '상품 URL'=[string]$mine.url
    }
  }
  $data.meta.monitoring.lastAttemptStatus=if($partialCount -eq 0){'success'}elseif($verified -eq 0){'no-verified'}else{'partial'}
  $data.meta.monitoring.lastAttemptText="$($spec.Brand) 수집 결과: 검증 $verified, 품절 $soldOutCount, 일부 $partialCount / 전체 $(@($data.products).Count)"
  if($data.meta.monitoring.lastAttemptStatus -ceq 'no-verified'){
    $data.meta.monitoring.lastAttemptText+=' · 검증가 없음'
    Write-Warning "$($spec.Brand): no verified price in this attempt; existing publication and recovery gates remain active."
  }
  $data.meta.snapshotAt=$scanKst
  $data.meta | Add-Member -NotePropertyName collectionEvidence -NotePropertyValue (Get-ScanCollectionEvidence $payload) -Force
  $recoveryEvidence=$null
  if ($payload.recovery -and $payload.recovery.reason -in @('primary-worker-failed','chrome-worker-interrupted','chrome-process-exit','whale-process-exit','whale-primary-failed','access-check','file-save-error')) {
    $receipt=Read-EdgeOwnership $RepoPath $recoverySlot
    Assert-EdgeRecoveryResult -Payload $payload -Receipt $receipt -Targets @($receipt.targets)
    $recoveryEvidence=[pscustomobject]@{reason=$receipt.reason;exitCause='unknown';primaryBrowser=$receipt.primaryBrowser;scanSlot=$payload.scanSlot;
      chromeRunId=$receipt.chromeRunId;edgeRunId=$payload.runId;chromeStartedAt=$receipt.chromeStartedAt;
      chromeExtensionVersion=$receipt.chromeExtensionVersion;edgeExtensionVersion=$payload.extensionVersion;
      chromeCompletedAt=$receipt.chromeCompletedAt;accessCheckCount=$receipt.blockedCount;
      processObservedAt=$receipt.processObservation.observedAt;absentChecks=$receipt.processObservation.absentChecks;
      edgeStartedAt=$payload.startedAt;targetCount=$payload.targetCount;resultCount=$payload.resultCount;listMatched=$true}
  }
  if($payload.modelRecovery){$recoveryEvidence=[pscustomobject]@{reason='post-publication-blue-retry';scope='models';primaryBrowser=$payload.modelRecovery.primaryBrowser;primaryRunId=$payload.modelRecovery.primaryRunId;sourceRunId=$payload.modelRecovery.sourceRunId;edgeRunId=$payload.modelRecovery.edgeRunId;attempted=$payload.modelRecovery.attempted;recovered=$payload.modelRecovery.recovered;unresolved=$payload.modelRecovery.unresolved;state=$payload.modelRecovery.state}}
  $data.meta | Add-Member -NotePropertyName recoveryEvidence -NotePropertyValue $recoveryEvidence -Force
  $data.meta | Add-Member -NotePropertyName publishedAt -NotePropertyValue $scanKst -Force
  $data.meta.monitoring.lastAttemptAt=$scanKst
  $data.meta.monitoring | Add-Member -NotePropertyName competitionValidationStatus -NotePropertyValue 'coupang-models' -Force
  $data.meta.monitoring | Add-Member -NotePropertyName alertEvaluation -NotePropertyValue '' -Force
  $data.meta.monitoring.quickWatch=$text.Schedule
  $data.meta.monitoring.collectionRoute=$text.Route
  Set-BrandLifecycle -Data $data -Spec $spec -Catalog $catalog
  [void](Set-BrandSupplierMetrics -Data $data -Batch $supplierBatch -PublishedAt $metricPublishedAt -PreserveExistingOnSourceFailure)
  Write-Data $path $data
}
if($competitorEnabled){Invoke-CompetitorData $RepoPath 'prepare' $catalogPath}
if ($historyRows.Count -gt 0) {
  New-Item -ItemType Directory -Path (Split-Path -Parent $historyPath) -Force | Out-Null
  $combined=@()
  if (Test-Path $historyPath) {
    $combined+=@(Import-Csv -Path $historyPath -Encoding UTF8 | Where-Object {
      try { ([DateTimeOffset]::Parse([string]$_.'수집시각') -ge $historyStart) -and ([string]$_.'수집시각' -notin $retiredScanTimes) } catch { $false }
    })
  }
  $keys=New-Object 'System.Collections.Generic.HashSet[string]'
  foreach ($row in $combined) { [void]$keys.Add("$($row.'수집시각')|$($row.'브랜드')|$($row.MTM)") }
  foreach ($row in $historyRows) {
    $key="$($row.'수집시각')|$($row.'브랜드')|$($row.MTM)"
    if ([string]$row.'수집시각' -notin $retiredScanTimes -and [DateTimeOffset]::Parse([string]$row.'수집시각') -ge $historyStart -and $keys.Add($key)) { $combined+=$row }
  }
  # Reconcile the PC's ignored CSV with audited public corrections before
  # regenerating the downloadable history on the next scheduled upload.
  $correctionsPath=Join-Path $RepoPath 'scripts\history-corrections.json'
  . (Join-Path $PSScriptRoot 'apply-history-corrections.ps1')
  $combined=@(Apply-HistoryCorrections -Rows $combined -CorrectionsPath $correctionsPath)
  $combined=@($combined | Sort-Object '수집시각','브랜드','MTM')
  $combined | Export-Csv -Path $historyPath -NoTypeInformation -Encoding UTF8
  $headers=@($combined[0].PSObject.Properties.Name)
  $numberColumns=@('SRP','표시가','매칭차액','일반 쿠폰할인','와우 전용 즉시할인','와우 전용 쿠폰할인','쿠폰할인 총금액','카드할인 전 가격','카드할인','카드 할인율(%)','최대 할인한도','최종 실구매가')
  $publicRows=@(foreach ($entry in $combined) {
    ,@($headers | ForEach-Object {
      $value=[string]$entry.$_
      if ($_ -in $numberColumns -and $value -match '^-?\d+(\.\d+)?$') { [decimal]$value }
      else { $value }
    })
  })
  $published=@{headers=$headers;rows=$publicRows} | ConvertTo-Json -Depth 5 -Compress
  [IO.File]::WriteAllText((Join-Path $RepoPath 'dist\price-history.js'),"window.MARKET_PULSE_HISTORY = $published;",[Text.UTF8Encoding]::new($false))
  Write-Host "Price history saved: $historyPath ($($combined.Count) rows)"
}
if (Test-Path (Join-Path $RepoPath 'brand')) { Invoke-Git -Arguments @('add','--','brand') | Out-Null }
Invoke-Git -Arguments @('add','--','dist/price-history.js') | Out-Null
Invoke-Git -Arguments @('add','--','dist/competitor-price-history.js') | Out-Null
$diffExit=Invoke-Git -Arguments @('diff','--cached','--quiet') -AcceptedExitCodes @(0,1)
Prepare-PricePublicationCommit $RepoPath
if ($diffExit -eq 1) {
  Invoke-Git -Arguments @('commit','-m','data: import Coupang prices from Chrome extension') | Out-Null
}
Invoke-Git -Arguments @('pull','--rebase','origin','main') | Out-Null
Invoke-Git -Arguments @('push','origin','main') | Out-Null
Add-BlueRecoveryQueue $payload $resultPath $RepoPath $resultFolder
Save-BlueRecoveryFinalCommit $payload $RepoPath
  Update-BlueIssueLedger $payload $RepoPath $resultFolder

  if($competitorEnabled){try{Add-CompetitorPhase $payload $RepoPath $resultFolder}catch{Write-Warning 'Competitor phase queue needs inspection; primary publication succeeded.'}}
  Complete-PricePublication $RepoPath
} catch {
  $publicationError=$_
  try{Repair-PricePublication $RepoPath}catch{Write-Warning 'Price publication recovery is pending; preserve the journal and inspect the upload log.'}
  throw $publicationError
} finally { if($repositoryMutex){$repositoryMutex.ReleaseMutex();$repositoryMutex.Dispose()} }

