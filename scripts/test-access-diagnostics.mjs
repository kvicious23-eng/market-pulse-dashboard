import {readTestFile} from './test-source.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const source=readTestFile(new URL('../chrome-extension/background.js',import.meta.url),'utf8');
const start=source.indexOf('async function readDisplayedPrice(');
const end=source.indexOf('\nfunction snapshotCardDetailText(',start);
assert.ok(start>0&&end>start);
async function check(url,body){
  const context={URL,location:{href:url},document:{body:{innerText:body}}};
  const fn=vm.runInNewContext(`(${source.slice(start,end)})`,context);
  return fn('9235110727','27303279355','95415897534',1109000);
}
const product='https://www.coupang.com/vp/products/9235110727?itemId=27303279355&vendorItemId=95415897534';
assert.equal((await check(product,'Access Denied')).reason,'access-check');
assert.equal((await check(product,'Access Denied')).accessCheckDetail,'access-denied-message');
assert.equal((await check(product,'요청하신 페이지의 사용권한이 없습니다.')).accessCheckDetail,'access-denied-message');
assert.equal((await check(product,'사용권한이 제한된 페이지입니다.')).reason,'access-check');
assert.equal((await check(product.replace('95415897534','123'),'사용권한이 없습니다')).reason,'product-identifiers-mismatch');
assert.equal((await check(product,'로봇이 아닙니다')).accessCheckDetail,'verification-message');
assert.equal((await check(product,'잠시 후 다시 시도')).accessCheckDetail,'temporary-message');
assert.equal((await check('https://www.coupang.com/error','정상 페이지')).reason,'product-identifiers-mismatch');
assert.match(source,/delete result\.reason;\s*delete result\.accessCheckDetail;/);
assert.match(source,/result\.retryStatus='browser-error'/);
// Execute the passive observer with browser mocks, including registration failure.
const helper=source.slice(source.indexOf('const accessDiagnosticTabs='),source.indexOf('\nasync function waitForScanDownload('));
function diagnostics(failRegistration=false){
 const listeners={},files=[];
 const context={URL,Date,Map,Number,Array,encodeURIComponent,
  document:{body:{innerText:'Access Denied Reference #18.abcdef.1234567890.abcdef'}},
  performance:{getEntriesByType:()=>[{responseStatus:403,type:'navigate'}]},
  withScanTimeout:async promise=>promise,waitForScanDownload:async()=>{},
  chrome:{webRequest:Object.fromEntries(['onCompleted','onBeforeRedirect','onErrorOccurred'].map(name=>[name,{addListener:(fn,filter,options)=>{if(failRegistration)throw Error('permission');listeners[name]={fn,filter,options};}}])),
   tabs:{onRemoved:{addListener:fn=>listeners.remove=fn},onUpdated:{addListener:fn=>listeners.update=fn}},
   scripting:{executeScript:async()=>[{result:context.readAccessPageDiagnostic()}]},
   downloads:{download:async options=>{files.push(JSON.parse(decodeURIComponent(options.url.split(',')[1])));return 1;}}}};
 vm.runInNewContext(helper+';Object.assign(this,{safeAccessRoute,safeAccessHeaders,observeAccessResponse,readAccessPageDiagnostic,captureAccessDiagnostic,saveAccessDiagnosticArchive,accessDiagnosticTabs});',context);
 return {context,listeners,files};
}
let {context:d,listeners,files}=diagnostics();
assert.equal(d.safeAccessRoute(product),'product');assert.equal(d.safeAccessRoute('https://evil.example/vp/products/1'),null);
const headers=[{name:'Server',value:'AkamaiGHost'},{name:'Retry-After',value:'30'},{name:'X-Cache',value:'Error from cloudfront'},{name:'Content-Type',value:'text/html; charset=utf-8'},
 {name:'Set-Cookie',value:'secret-cookie'},{name:'Authorization',value:'secret-token'},{name:'X-Forwarded-For',value:'private-ip'},{name:'Location',value:'private-url'}];
assert.deepEqual(JSON.parse(JSON.stringify(d.safeAccessHeaders(headers))),{server:'AkamaiGHost',retryAfterSeconds:30,cache:'Error from cloudfront',contentType:'text/html; charset=utf-8'});
assert.deepEqual(JSON.parse(JSON.stringify(d.safeAccessHeaders([{name:'Server',value:'AkamaiGHost private'},{name:'Retry-After',value:'private'}]))),{});
assert.deepEqual(JSON.parse(JSON.stringify(listeners.onCompleted.filter)),{urls:['https://www.coupang.com/*'],types:['main_frame']});
assert.deepEqual(Array.from(listeners.onCompleted.options),['responseHeaders']);
d.accessDiagnosticTabs.set(7,{openedAt:'now',expected:{pid:'9235110727',iid:'27303279355',vid:'95415897534'},responses:[],urlChanges:[]});
const response={tabId:7,type:'main_frame',frameId:0,url:product+'&secret=query',statusCode:403,timeStamp:123456,fromCache:false,responseHeaders:headers};
listeners.onCompleted.fn({...response,tabId:8});listeners.onCompleted.fn({...response,type:'xmlhttprequest'});listeners.onCompleted.fn({...response,frameId:1});
assert.equal(d.accessDiagnosticTabs.get(7).responses.length,0);
for(let i=0;i<8;i++)listeners.onCompleted.fn(response);
assert.equal(d.accessDiagnosticTabs.get(7).responses.length,6);
const changed=product.replace('27303279355','29616452905');
listeners.onBeforeRedirect.fn({...response,statusCode:302,redirectUrl:changed});
listeners.update(8,{url:changed});
for(let i=0;i<8;i++)listeners.update(7,{url:changed});
let evidence=await d.captureAccessDiagnostic(7);
assert.deepEqual(JSON.parse(JSON.stringify(evidence.responses.at(-1).identityMatch)),{pid:true,iid:true,vid:true});
assert.deepEqual(JSON.parse(JSON.stringify(evidence.responses.at(-1).redirectIdentityMatch)),{pid:true,iid:false,vid:true});
assert.equal(evidence.urlChanges.length,6);assert.equal(evidence.urlChanges.at(-1).identityMatch.iid,false);
assert.equal(JSON.stringify(evidence).includes('29616452905'),false);
assert.equal(JSON.stringify(evidence).includes('27303279355'),false);
assert.equal(evidence.page.reference,'18.abcdef.1234567890.abcdef');assert.equal(evidence.page.navigationStatus,403);
assert.equal(evidence.observerStatus,'registered');assert.equal(evidence.networkObservation,'observed');
// Execute the actual fallback classifier; a previous 403 must not taint a later 200.
const failed=(statuses,reason='price-not-found',ok=false)=>({ok,reason,accessDiagnostic:{responses:statuses.map(status=>({route:'product',event:'complete',status}))}});
assert.equal(d.classifyAccessFailure(failed([403])).accessCheckDetail,'http-403');
assert.equal(d.classifyAccessFailure(failed([429])).accessCheckDetail,'http-429');
assert.equal(d.classifyAccessFailure(failed([403,200])).reason,'price-not-found');
assert.equal(d.classifyAccessFailure(failed([403],'product-identifiers-mismatch')).reason,'product-identifiers-mismatch');
assert.equal(d.classifyAccessFailure(failed([403],'ok',true)).reason,'ok');
assert.equal(d.classifyAccessFailure({ok:false,reason:'price-not-found',accessDiagnostic:{page:{navigationStatus:403}}}).reason,'access-check');
assert.equal(d.classifyAccessFailure(failed([])).reason,'price-not-found');
d.document.body.innerText='사용권한이 없습니다 Ref: ABCDEF12_1234ABCD_'+ '1'.repeat(13);
let permissionEvidence=d.readAccessPageDiagnostic();assert.equal(permissionEvidence.marker,'사용권한이 없습니다');assert.ok(permissionEvidence.reference);
d.document.body.innerText='normal product '+ 'x'.repeat(2000)+' 사용권한이 없습니다';assert.equal(d.readAccessPageDiagnostic().marker,'');
const serialized=JSON.stringify(evidence);for(const secret of ['secret','private','itemId','vendorItemId','https:'])assert.equal(serialized.includes(secret),false);
d.document.body.innerText='ordinary page Reference #18.abcdef.1234567890.abcdef';d.performance.getEntriesByType=()=>[{responseStatus:0}];
assert.equal(d.readAccessPageDiagnostic().reference,null);assert.equal(d.readAccessPageDiagnostic().navigationStatus,null);
d.chrome.scripting.executeScript=async()=>{throw Error('closed tab');};
assert.equal((await d.captureAccessDiagnostic(7)).page,null);
assert.equal((await d.captureAccessDiagnostic(999)).networkObservation,'not-observed');
const payload={browser:'chrome',extensionVersion:'1.9.38',runId:'abc',scanSlot:'slot',startedAt:'start',completedAt:'end',results:[{mtm:'A',ok:true,url:'private-url',skuId:'private-sku',accessDiagnostics:[{phase:'initial',reason:'access-check',diagnostic:evidence},{phase:'retry',reason:'ok',diagnostic:evidence}]}]};
assert.equal(await d.saveAccessDiagnosticArchive(payload),'saved');assert.equal(files[0].results[0].attempts.length,2);
assert.equal(JSON.stringify(files[0]).includes('private'),false);
assert.equal(await d.saveAccessDiagnosticArchive({...payload,results:[{mtm:'A',ok:true}]}),'not-needed');
assert.equal(await d.saveAccessDiagnosticArchive({...payload,results:[{mtm:'B',ok:false,accessDiagnostics:[{reason:'product-identifiers-mismatch',diagnostic:evidence}]}]}),'saved');
assert.equal(await d.saveAccessDiagnosticArchive({...payload,browser:'edge',results:[{mtm:'A',ok:true}],recovery:{reason:'access-check',chromeRunId:'chrome-run'}}),'saved');assert.equal(files[2].chromeRunId,'chrome-run');
d.chrome.downloads.download=async()=>{throw Error('disk failure');};assert.equal(await d.saveAccessDiagnosticArchive(payload),'save-failed');
listeners.remove(7);assert.equal(d.accessDiagnosticTabs.size,0);
d=diagnostics(true).context;assert.equal((await d.captureAccessDiagnostic(999)).observerStatus,'registration-failed');
const manifest=JSON.parse(readTestFile('chrome-extension/manifest.json','utf8'));assert.ok(manifest.permissions.includes('webRequest'));
console.log('Access classification, passive scope, privacy whitelist, unavailable evidence, bounded attempts and local archive success/failure passed.');

// Exercise real maintenance code: busy scans cannot reload; verification needs worker evidence.
const maintenance=readTestFile('chrome-extension/maintenance.js','utf8');
async function checkMaintenance(mode,running,workerVersion='1.9.38',catalogSaving=false,nativeReady=true) {
 const receipts=[],effects=[];
 const context={URLSearchParams,Date,setTimeout,clearTimeout,Promise,navigator:{userAgent:'Chrome/1'},location:{search:`?mode=${mode}&nonce=${'a'.repeat(32)}&version=1.9.38`},document:{querySelector:()=>({})},
 chrome:{runtime:{getManifest:()=>({version:'1.9.38'}),sendMessage:async m=>m.type==='GET_SCAN_STATUS'?{running,catalogSaving}:m.type==='GET_PRODUCTS'?{ok:true,products:[{brand:'Test',mtm:'A',productId:'1',itemId:'2',vendorItemId:'3'}]}:{version:workerVersion,observerStatus:'registered'},sendNativeMessage:async(name,request)=>{assert.equal(name,'com.marketpulse.pricecooldown');assert.equal(request.op,'read');if(!nativeReady)throw Error('native host unavailable');return {version:1,ok:true,untilMs:0,nowMs:Date.now()};},reload:()=>effects.push('reload')},
 permissions:{contains:async()=>true},alarms:{getAll:async()=>[]},tabs:{getCurrent:async()=>({id:9}),remove:async()=>effects.push('close')},
 downloads:{download:async o=>{receipts.push(JSON.parse(decodeURIComponent(o.url.split(',')[1])));return 1;},search:async()=>[{state:'complete',filename:'C:/Downloads/MarketPulse/extension-maintenance-chrome.json'}]}}};
 vm.runInNewContext(maintenance.slice(0,maintenance.lastIndexOf('\nmaintainExtension().catch')),context);
 await context.maintainExtension();return {receipt:receipts[0],effects};
}
let maintenanceResult=await checkMaintenance('reload',true);assert.equal(maintenanceResult.receipt.status,'busy');assert.deepEqual(maintenanceResult.effects,[]);
maintenanceResult=await checkMaintenance('reload',false,'1.9.38',true);assert.equal(maintenanceResult.receipt.status,'busy');assert.deepEqual(maintenanceResult.effects,[]);
maintenanceResult=await checkMaintenance('reload',false);assert.deepEqual(maintenanceResult.effects,['reload']);
maintenanceResult=await checkMaintenance('verify',false,'1.9.37');assert.equal(maintenanceResult.receipt.status,'verification-failed');assert.deepEqual(maintenanceResult.effects,[]);
maintenanceResult=await checkMaintenance('verify',false);assert.equal(maintenanceResult.receipt.targetIdentities.length,1);assert.equal(maintenanceResult.receipt.status,'verified');assert.deepEqual(maintenanceResult.effects,['close']);
maintenanceResult=await checkMaintenance('verify',false,'1.9.38',false,false);assert.equal(maintenanceResult.receipt.status,'verification-failed');assert.equal(maintenanceResult.receipt.sharedCooldownReady,false);assert.deepEqual(maintenanceResult.effects,[]);
console.log('Extension maintenance busy guard, reload request and actual worker-version verification passed.');
