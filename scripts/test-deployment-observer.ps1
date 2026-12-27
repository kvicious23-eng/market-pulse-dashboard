$ErrorActionPreference='Stop'
$root=Join-Path ([IO.Path]::GetTempPath()) ('MPDeployObserve-'+[guid]::NewGuid().ToString('N'))
. (Join-Path $PSScriptRoot 'scan-recovery.ps1')
. (Join-Path $PSScriptRoot 'blue-recovery-queue.ps1')
function Check($ok,$message){if(-not $ok){throw $message}}
try{
 New-Item -ItemType Directory (Join-Path $root 'reports') -Force|Out-Null
 $script:MarketPulseDeploymentApiRepo=$root
 $commit='a'*40;$script:status='completed';$script:conclusion='failure';$script:branch='main';$script:deploySuccess=$true
 function Invoke-RestMethod {
  param($Uri,$Headers,$TimeoutSec)
  if($Uri -match '/jobs\?'){
   return [pscustomobject]@{jobs=@([pscustomobject]@{name='update';conclusion='success'},[pscustomobject]@{name='windows_history';conclusion='success'},[pscustomobject]@{name='deploy';conclusion=$(if($script:deploySuccess){'success'}else{'failure'});completed_at=[DateTimeOffset]::UtcNow.ToString('o')})}
  }
  [pscustomobject]@{workflow_runs=@([pscustomobject]@{id=123;head_sha=$commit;name='Market Pulse Update';head_branch=$script:branch;event='push';status=$script:status;conclusion=$script:conclusion})}
 }
 $path=Join-Path $root ('reports\deployment-observation-'+$commit+'.json')
 Check (-not(Get-BlueDeploymentSuccess $commit)) 'Failed run counted as deployment'
 Check ((Read-ScanRecoveryJson $path).state -eq 'workflow-failure') 'Failure not observed distinctly'
 $script:status='in_progress';$script:conclusion=$null
 Check (-not(Get-BlueDeploymentSuccess $commit) -and (Read-ScanRecoveryJson $path).state -eq 'workflow-pending') 'Pending run counted as success'
 $script:status='completed';$script:conclusion='success';$script:deploySuccess=$false
 Check (-not(Get-BlueDeploymentSuccess $commit) -and (Read-ScanRecoveryJson $path).state -eq 'workflow-proof-missing') 'Missing Pages job counted as success'
 $script:deploySuccess=$true;$script:branch='candidate'
 Check (-not(Get-BlueDeploymentSuccess $commit) -and (Read-ScanRecoveryJson $path).state -eq 'workflow-not-found') 'Non-main proof accepted'
 $script:branch='main';$proof=Get-BlueDeploymentSuccess $commit
 $saved=Read-ScanRecoveryJson $path
 Check ($proof -and $saved.state -eq 'pages-verified-by-workflow' -and $saved.commit -ceq $commit -and $saved.confirmedAt -ceq $proof.at) 'Exact Pages proof not persisted'
 Write-Host 'Deployment observer: push, pending, failed, proof missing, non-main and verified Pages remain distinct.'
}finally{Remove-Item $root -Recurse -Force -ErrorAction SilentlyContinue}
