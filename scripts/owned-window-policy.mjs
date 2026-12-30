// Independent policy fixture: not connected to browser runtime yet.
export function canRemoveOwnedAnchor(lease,live,proof,now){
  if(!lease||!live||!proof||!Number.isFinite(now))return false;
  if(lease.created!==true||lease.adopted!==false||lease.epoch!==live.epoch||lease.browser!==live.browser||lease.extensionId!==live.extensionId)return false;
  if(!/^[a-f0-9]{32}$/.test(lease.nonce||'')||!Number.isInteger(lease.tabId)||lease.tabId!==live.tabId||lease.windowId!==live.windowId)return false;
  if(live.pendingUrl||live.url!==lease.anchorUrl||lease.anchorUrl!==('chrome-extension://'+lease.extensionId+'/owned-anchor.html?lease='+lease.nonce)||live.otherTabs!==0||live.idle!==true)return false;
  if(proof.leaseNonce!==lease.nonce||proof.runId!==lease.runId||proof.slot!==lease.slot||proof.browser!==lease.browser||proof.allTerminal!==true||proof.allDeploymentsVerified!==true||proof.pending!==false||proof.overlap!==false)return false;
  return Number.isFinite(proof.issuedAt)&&Number.isFinite(lease.createdAt)&&proof.issuedAt>=lease.createdAt&&proof.issuedAt<=now&&now-proof.issuedAt<=30000;
}
