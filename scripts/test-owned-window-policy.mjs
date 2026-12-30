import assert from 'node:assert/strict';
import {canRemoveOwnedAnchor as check} from './owned-window-policy.mjs';
const now=120000, nonce='a'.repeat(32), extensionId='b'.repeat(32);
const lease={created:true,adopted:false,epoch:'boot',browser:'chrome',extensionId,nonce,tabId:3,windowId:9,anchorUrl:'chrome-extension://'+extensionId+'/owned-anchor.html?lease='+nonce,runId:'run',slot:'slot',createdAt:100000};
const live={epoch:'boot',browser:'chrome',extensionId,tabId:3,windowId:9,url:lease.anchorUrl,otherTabs:0,idle:true};
const proof={leaseNonce:nonce,runId:'run',slot:'slot',browser:'chrome',allTerminal:true,allDeploymentsVerified:true,pending:false,overlap:false,issuedAt:119000};
for(const browser of ['chrome','edge','whale']){
 const a={...lease,browser},b={...live,browser},c={...proof,browser};
 assert.equal(check(a,b,c,now),true);
 for(const patch of [{created:false},{adopted:true},{nonce:'x'},{epoch:'old'}])assert.equal(check({...a,...patch},b,c,now),false);
 for(const patch of [{epoch:'restart'},{tabId:4},{windowId:8},{url:'https://example.com'},{pendingUrl:'about:blank'},{otherTabs:1},{idle:false}])assert.equal(check(a,{...b,...patch},c,now),false);
 for(const patch of [{allTerminal:false},{allDeploymentsVerified:false},{pending:true},{overlap:true},{issuedAt:89000},{issuedAt:121000},{runId:'other'},{slot:'other'},{leaseNonce:'other'}])assert.equal(check(a,b,{...c,...patch},now),false);
 assert.equal(check(a,b,null,now),false);
}
console.log('Three-browser pure ownership policy: 66 positive/negative assertions passed; no runtime close operation performed.');
