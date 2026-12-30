# Build an isolated native host staging package. No browser registry/profile writes.
[CmdletBinding()]
param([Parameter(Mandatory=$true)][string]$StagingRoot)
$ErrorActionPreference='Stop'
$root=[IO.Path]::GetFullPath($StagingRoot).TrimEnd('\')
$live=[IO.Path]::GetFullPath((Join-Path $env:LOCALAPPDATA 'MarketPulse\PriceCooldown')).TrimEnd('\')
if($root -ieq $live -or $root.StartsWith($live+'\',[StringComparison]::OrdinalIgnoreCase) -or (Test-Path -LiteralPath $root)){throw 'Use a fresh isolated staging directory, never the live root.'}
$parent=Get-Item -LiteralPath (Split-Path -Parent $root)
if(-not $parent.PSIsContainer -or ($parent.Attributes -band [IO.FileAttributes]::ReparsePoint)){throw 'Invalid staging parent'}
$sid=[Security.Principal.WindowsIdentity]::GetCurrent().User
$admin=[Security.Principal.SecurityIdentifier]::new('S-1-5-32-544')
$acl=[Security.AccessControl.DirectorySecurity]::new()
$acl.SetAccessRuleProtection($true,$false)
$acl.SetOwner($sid)
foreach($id in @($sid,$admin)){
  $rule=[Security.AccessControl.FileSystemAccessRule]::new($id,'FullControl','ContainerInherit,ObjectInherit','None','Allow')
  $acl.AddAccessRule($rule)
}
[void][IO.Directory]::CreateDirectory($root,$acl)
$actual=Get-Acl -LiteralPath $root
if(-not $actual.AreAccessRulesProtected -or @($actual.GetAccessRules($true,$true,[Security.Principal.SecurityIdentifier])|Where-Object {$_.IdentityReference -ne $sid -and $_.IdentityReference -ne $admin}).Count){throw 'Unexpected staging ACL'}
$exe=Join-Path $root 'PriceCooldownHost.exe'
$csc=Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
& $csc /nologo /target:winexe /r:System.Web.Extensions.dll "/out:$exe" (Join-Path $PSScriptRoot 'PriceCooldownHost.cs')
if($LASTEXITCODE -ne 0 -or -not (Test-Path -LiteralPath $exe)){throw 'Native host compilation failed'}
$utf8=[Text.UTF8Encoding]::new($false)
[IO.File]::WriteAllText((Join-Path $root 'cooldown.json'),'{"version":1,"untilMs":0}',$utf8)
[IO.File]::WriteAllBytes((Join-Path $root 'cooldown.lock'),[byte[]]@(0))
$manifest=[ordered]@{name='com.marketpulse.pricecooldown';description='Market Pulse shared price cooldown';path=$exe;type='stdio';allowed_origins=@('chrome-extension://kdamefecpbfjnhlflnophplopmhkkeab/')}
[IO.File]::WriteAllText((Join-Path $root 'com.marketpulse.pricecooldown.json'),($manifest|ConvertTo-Json -Depth 4 -Compress),$utf8)
[pscustomobject]@{stagingRoot=$root;operatorSid=$sid.Value;acl=$actual.Sddl;binarySHA256=(Get-FileHash -LiteralPath $exe -Algorithm SHA256).Hash;registryChanged=$false}
