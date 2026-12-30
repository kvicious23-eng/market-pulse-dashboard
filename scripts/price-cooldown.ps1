# No browser/profile/Supplier writes. Query the same native service as the scanner.
function Get-SharedPriceCooldown([string]$Root=(Join-Path $env:LOCALAPPDATA 'MarketPulse\PriceCooldown')) {
  $exe=Join-Path $Root 'PriceCooldownHost.exe'
  if(-not (Test-Path -LiteralPath $exe -PathType Leaf)){throw 'shared-price-cooldown-unavailable'}
  $p=New-Object System.Diagnostics.Process
  try {
    $p.StartInfo.FileName=$exe
    $p.StartInfo.Arguments='chrome-extension://kdamefecpbfjnhlflnophplopmhkkeab/'
    $p.StartInfo.UseShellExecute=$false
    $p.StartInfo.CreateNoWindow=$true
    $p.StartInfo.RedirectStandardInput=$true
    $p.StartInfo.RedirectStandardOutput=$true
    if(-not $p.Start()){throw 'shared-price-cooldown-unavailable'}
    $body=[Text.Encoding]::UTF8.GetBytes('{"version":1,"op":"read"}')
    $inputStream=$p.StandardInput.BaseStream
    $len=[BitConverter]::GetBytes([int]$body.Length)
    $inputStream.Write($len,0,4);$inputStream.Write($body,0,$body.Length);$inputStream.Flush();$p.StandardInput.Close()
    if(-not $p.WaitForExit(10000) -or $p.ExitCode -ne 0){throw 'shared-price-cooldown-unavailable'}
    $reader=New-Object IO.BinaryReader($p.StandardOutput.BaseStream)
    $size=$reader.ReadInt32()
    if($size -lt 2 -or $size -gt 4096){throw 'shared-price-cooldown-unavailable'}
    $bytes=$reader.ReadBytes($size)
    if($bytes.Length -ne $size){throw 'shared-price-cooldown-unavailable'}
    $r=[Text.Encoding]::UTF8.GetString($bytes)|ConvertFrom-Json
    if($r.version -ne 1 -or $r.ok -ne $true -or $r.untilMs -isnot [long] -and $r.untilMs -isnot [int] -or $r.untilMs -lt 0 -or $r.untilMs -gt 253402300799999L -or [math]::Abs([long]$r.nowMs-[DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds()) -gt 60000){throw 'shared-price-cooldown-unavailable'}
    return [long]$r.untilMs
  } catch {throw 'shared-price-cooldown-unavailable'}
  finally {$p.Dispose()}
}
function Assert-SharedPriceCooldown([string]$Root=(Join-Path $env:LOCALAPPDATA 'MarketPulse\PriceCooldown')) {
  if((Get-SharedPriceCooldown $Root) -gt [DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds()){throw 'shared-price-cooldown-active'}
}
