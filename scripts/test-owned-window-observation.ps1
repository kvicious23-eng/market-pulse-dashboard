$ErrorActionPreference='Stop'
. (Join-Path $PSScriptRoot 'owned-window-observation.ps1')
function Check($value,$message){if(!$value){throw $message}}
$sha='a'*40
$pages=[pscustomobject]@{state='pages-verified-by-workflow';commit=$sha;conclusion='success';runId='123';confirmedAt='2026-12-30T09:59:00Z'}
function New-Runs {
 @([pscustomobject]@{name='Market Pulse External Dashboard';display_title="MP-CF:$($sha):123";event='workflow_run';status='completed';conclusion='success';head_repository=@{full_name='kvicious23-eng/market-pulse-dashboard'};id=456;updated_at='2026-12-30T10:00:00Z'},[pscustomobject]@{name='Redwolf Consumer Catalog';display_title="MP-REDWOLF:$($sha):123";event='workflow_run';status='completed';conclusion='success';head_repository=@{full_name='kvicious23-eng/market-pulse-dashboard'};id=789;updated_at='2026-12-30T10:00:00Z'})
}
$r=New-Runs;$proof=Get-OwnedWindowDownstreamProof $sha $pages $r
Check ($proof.cloudflare.runId -eq '456' -and $proof.redwolf.runId -eq '789') 'Exact downstream proof unavailable'
foreach($case in @('wrong-title','failed','pending','manual','wrong-repo','duplicate','missing')){
 $r=New-Runs
 switch($case){
  'wrong-title'{$r[0].display_title='wrong'}
  'failed'{$r[0].conclusion='failure'}
  'pending'{$r[0].status='in_progress'}
  'manual'{$r[0].event='workflow_dispatch'}
  'wrong-repo'{$r[0].head_repository.full_name='other'}
  'duplicate'{$r+=@($r[0])}
  'missing'{$r=@($r[0])}
 }
 Check (!(Get-OwnedWindowDownstreamProof $sha $pages $r)) "Accepted $case"
}
$pages.state='workflow-pending'
Check (!(Get-OwnedWindowDownstreamProof $sha $pages (New-Runs))) 'Accepted incomplete Pages'
Write-Host 'Owned-window exact downstream proof positive and negative fixtures passed.'
