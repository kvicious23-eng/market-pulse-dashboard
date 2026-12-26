import assert from 'node:assert/strict';
import vm from 'node:vm';import {readTestFile} from './test-source.mjs';
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
import {offerFor,syncData,readHistory,assertCurrentSource} from './competitor-data.mjs';
const root=fs.mkdtempSync(path.join(os.tmpdir(),'mp-competitor-'));
const url='https://www.coupang.com/vp/products/1?itemId=2&vendorItemId=3',key='1-2-3',slot='2026-11-04T08:00+09:00';
const mine={role:'mine',finalPrice:12345,priceChange:-100,collectionEvidence:{runId:'a'.repeat(32)},supplierPrivateMarker:'preserve'};
const own={brand:'Acer',mtm:'A1',productId:'10',itemId:'20',vendorItemId:'30',enabled:true,competitors:[{brand:'Brand A',model:'Comp',url,note:'spec'}]};
const catalog={products:[own,{...own,mtm:'A2',itemId:'21'}]};
const target={competitorKey:key,model:'Comp',productId:'1',itemId:'2',vendorItemId:'3',url};
const q={sourceRunId:'a'.repeat(32),requestId:'b'.repeat(32),browser:'chrome',scanSlot:slot,deadlineAt:'2026-11-04T10:00:00+09:00',publicationDeadline:'2026-11-04T10:30:00+09:00',firstPublishedAt:'2026-11-04T08:34:00+09:00',targets:[target]};
const row={...target,ok:true,checkedAt:'2026-11-04T08:40:00+09:00',basisPrice:1500000,strikePrice:1500000,basisEvidence:{text:'1,500,000원'},price:1259000,priceBasisType:'crossed-out',priceBasisSource:'visible-product-price',strikeReliable:true,strikeAnchorVerified:true,checkoutDiscountStatus:'captured',checkoutCouponSource:'checkout',checkoutCouponDiscount:241000,wowInstantDiscount:0,wowCouponDiscount:0,checkoutDiscountTotal:241000,cardBenefitStatus:'captured',cardEvidenceSource:'dom',cardDiscount:20000,cardTerms:[{rate:2,maxDiscount:20000,providers:['A']} ]};
const result={version:1,...q,scope:'competitors',terminal:true,startedAt:'2026-11-04T08:35:00+09:00',completedAt:'2026-11-04T08:41:00+09:00',total:1,results:[row]};
try{
 fs.mkdirSync(path.join(root,'brand/acer'),{recursive:true});fs.mkdirSync(path.join(root,'dist'));
 const file=path.join(root,'brand/acer/market-data.js');
 const initial={meta:{brand:'Acer',collectionEvidence:{scanSlot:slot,runId:q.sourceRunId},snapshotAt:slot,monitoring:{}},products:catalog.products.map(p=>({...p,offers:[structuredClone(mine),{role:'competitor',sourceType:'다나와'}],references:[{sourceType:'에누리'}],supplierMetrics:{stock:17}}))};
 fs.writeFileSync(file,'window.MARKET_DATA = '+JSON.stringify(initial)+';');
 const read=()=>JSON.parse(fs.readFileSync(file,'utf8').replace(/^window.MARKET_DATA\s*=\s*/,'').replace(/;\s*$/,''));
 syncData(root,catalog);let d=read();assert.equal(d.products[0].competitorModels[0].phaseState,'pending');assert.equal(d.products[0].offers.length,1);assert.equal(d.products[0].references.length,0);
 syncData(root,catalog,{queue:q,result});d=read();const c=d.products[0].competitorModels[0];assert.equal(c.brand,'Brand A');assert.equal(c.finalPrice,1239000);assert.equal(c.cardDiscount,20000);assert.equal(c.srp,null);assert.equal(c.alertEligible,true);assert.equal(c.comparisonSlot,slot);
 for(const p of d.products){assert.deepEqual(p.offers[0],mine);assert.deepEqual(p.supplierMetrics,{stock:17});}
 assert.equal(d.meta.snapshotAt,slot);assert.deepEqual(d.meta.collectionEvidence,initial.meta.collectionEvidence);
 assert.equal(readHistory(root).rows.length,2,'One physical result can serve two owner links');
 const relabeled=structuredClone(catalog);relabeled.products[0].competitors[0].brand='Brand B';syncData(root,relabeled);assert.equal(read().products[0].competitorModels[0].brand,'Brand B');assert.equal(read().products[0].competitorModels[0].finalPrice,1239000,'Metadata refresh must retain verified prices');assert.equal(readHistory(root).rows.length,2,'Brand edits do not rewrite price history');
 assert.equal(c.collectionIssue,null,'A valid price cannot carry a product-unavailable marker');
 const composite=read();composite.meta.collectionEvidence.runId='e'.repeat(32);composite.meta.collectionEvidence.sourceRunId=q.sourceRunId;fs.writeFileSync(file,'window.MARKET_DATA = '+JSON.stringify(composite)+';');syncData(root,catalog,{queue:q,result});assert.equal(read().products[0].competitorModels[0].alertEligible,true,'A model-only Edge composite must retain its proven source lineage');
 const sameSlotNewOwn=read();sameSlotNewOwn.meta.collectionEvidence.runId='f'.repeat(32);delete sameSlotNewOwn.meta.collectionEvidence.sourceRunId;fs.writeFileSync(file,'window.MARKET_DATA = '+JSON.stringify(sameSlotNewOwn)+';');
 assert.throws(()=>assertCurrentSource(root,catalog,q),/superseded/);
 const beforeStale=fs.readFileSync(file,'utf8'),historyBeforeStale=fs.readFileSync(path.join(root,'dist/competitor-price-history.js'),'utf8');
 assert.throws(()=>syncData(root,catalog,{queue:q,result}),/superseded/);assert.equal(fs.readFileSync(file,'utf8'),beforeStale);assert.equal(fs.readFileSync(path.join(root,'dist/competitor-price-history.js'),'utf8'),historyBeforeStale);
 syncData(root,catalog);assert.equal(read().products[0].competitorModels[0].alertEligible,false);assert.equal(read().products[0].competitorModels[0].phaseState,'pending');assert.equal(read().products[0].competitorModels[0].lastVerifiedFinalPrice,c.finalPrice);
 sameSlotNewOwn.meta.collectionEvidence.runId=q.sourceRunId;fs.writeFileSync(file,'window.MARKET_DATA = '+JSON.stringify(sameSlotNewOwn)+';');
 syncData(root,catalog,{queue:q,result});assert.equal(readHistory(root).rows.length,2,'Repeated publication is idempotent');
 const renamed={products:catalog.products.map(p=>({...p,competitors:p.competitors.map(c=>({...c,model:'Renamed'}))}))};syncData(root,renamed,{queue:q,result});assert.equal(readHistory(root).rows.length,2,'Renaming a link cannot duplicate a collected history event');
 const manualQ={...q,mode:'manual',requestId:'1'.repeat(32),priorRequestId:q.requestId,manualRequestedAt:'2026-11-04T10:21:00+09:00',deadlineAt:'2026-11-04T10:36:00+09:00',publicationDeadline:'2026-11-04T10:46:00+09:00'};
 const manualResult={...result,...manualQ,startedAt:'2026-11-04T10:22:00+09:00',completedAt:'2026-11-04T10:25:00+09:00',results:[{...row,checkedAt:'2026-11-04T10:24:00+09:00'}]};
 assert.throws(()=>syncData(root,catalog,{queue:manualQ,result:{...manualResult,priorRequestId:'2'.repeat(32)}}),/manual provenance/);
 syncData(root,catalog,{queue:manualQ,result:manualResult});assert.equal(read().meta.competitorPhase.mode,'manual');assert.equal(read().products[0].competitorModels[0].collectionEvidence.priorRequestId,q.requestId);assert.equal(read().products[0].competitorModels[0].collectionEvidence.requestId,manualQ.requestId);
 assert.deepEqual(read().products[0].offers[0],mine);assert.deepEqual(read().products[0].supplierMetrics,{stock:17});
 const previous=fs.readFileSync(file,'utf8');assert.throws(()=>syncData(root,catalog,{queue:q,result:{...result,requestId:'wrong'}}));assert.equal(fs.readFileSync(file,'utf8'),previous);
 assert.throws(()=>syncData(root,catalog,{queue:q,result:{...result,results:[{...row,vendorItemId:'9'}]}}));
 assert.throws(()=>syncData(root,catalog,{queue:q,result:{...result,results:[{...row,checkedAt:'2026-11-04T10:01:00+09:00'}]}}));
 const changed={products:[{...own,competitors:[]},{...catalog.products[1]}]};syncData(root,changed,{queue:q,result});assert.equal(read().products[0].competitorModels.length,0,'Removed link cannot be restored by old results');assert.equal(read().products[1].competitorModels.length,1);
 assert.deepEqual(offerFor({...row,checkoutShipping:3000},target),offerFor(row,target),'Legacy field must not change Rocket prices');
 assert.deepEqual(offerFor({...row,checkoutShipping:null},target),offerFor(row,target));assert.equal(Object.hasOwn(c,'shipping'),false);assert.equal(readHistory(root).schema,3);assert.equal(readHistory(root).headers.length,16);
 for(const reason of ['access-check','product-identifiers-mismatch','unknown-private-detail']){const failure=offerFor({...row,ok:false,reason,actualItemId:'sensitive-fixture'},target);assert.equal(failure.collectionIssue,reason==='unknown-private-detail'?'product-unavailable':reason);assert.equal(failure.finalPrice,null);assert.equal(failure.alertEligible,false);assert.equal(failure.collectionStatus,'review-needed');assert.equal(Object.hasOwn(failure,'actualItemId'),false);}
 assert.equal(offerFor({...row,checkoutDiscountStatus:'missing'},target).alertEligible,false);
 assert.equal(offerFor({...row,checkoutCouponSource:'page'},target).alertEligible,false);
 assert.equal(offerFor({...row,checkoutDiscountTotal:1},target).alertEligible,false);
 assert.equal(offerFor({...row,cardDiscount:99},target).alertEligible,false);
 assert.equal(offerFor({...row,cardEvidenceSource:'guessed'},target).alertEligible,false);
 assert.equal(offerFor({...row,cardBenefitStatus:'none',cardDiscount:0},target).finalPrice,1259000);
 const sold=offerFor({...row,checkoutDiscountReason:'buy-now-button-sold-out'},target);assert.equal(sold.status,'품절');assert.equal(sold.finalPrice,null);
 const partial=offerFor({...row,cardBenefitStatus:'partial'},target);assert.equal(partial.publishedPriceBasis,'pre-card');assert.equal(partial.finalPrice,1259000);assert.equal(partial.alertEligible,false);
 const pending=read();const last=pending.products[1].competitorModels[0];last.lastVerifiedFinalPrice=last.finalPrice;last.lastVerifiedPriceCheckedAt=last.priceCheckedAt;last.finalPrice=null;last.alertEligible=false;last.phaseState='pending';fs.writeFileSync(file,'window.MARKET_DATA = '+JSON.stringify(pending)+';');
 syncData(root,changed,{queue:{...q,requestId:'e'.repeat(32)},result:{...result,requestId:'e'.repeat(32),results:[{...row,ok:false,reason:'product-identifiers-mismatch'}]}});const failed=read().products[1].competitorModels[0];assert.equal(failed.collectionIssue,'product-identifiers-mismatch');assert.equal(failed.finalPrice,null);assert.equal(failed.alertEligible,false);assert.equal(read().products[1].competitorModels[0].lastVerifiedFinalPrice,1239000,'Failure after a pending update must retain the dated prior reference');
 syncData(root,changed,{queue:q,result:{...result,results:[],stoppedReason:'budget'}});assert.equal(read().products[1].competitorModels[0].phaseState,'not-collected');assert.equal(read().products[1].competitorModels[0].alertEligible,false);
 assert.throws(()=>syncData(root,{}, {queue:q,result}),/catalog/);
 // Invalid/missing timestamps must fail closed before any public/history write.
 for(const patch of [{startedAt:'bad'},{completedAt:null},{results:[],stoppedReason:null}]){const prior=fs.readFileSync(file,'utf8');assert.throws(()=>syncData(root,catalog,{queue:q,result:{...result,...patch}}));assert.equal(fs.readFileSync(file,'utf8'),prior);}
 const missingSourceBefore=fs.readFileSync(file,'utf8');assert.throws(()=>syncData(root,catalog,{queue:{...q,sourceRunId:null},result:{...result,sourceRunId:null}}));assert.equal(fs.readFileSync(file,'utf8'),missingSourceBefore);
 assert.equal(offerFor({...row,checkoutCouponDiscount:0.5},target).alertEligible,false);
 const evidence=offerFor({...row,checkoutDiscountEvidence:['일반 쿠폰할인 241000원','배송지 수령인 전화번호 일반 쿠폰할인','일반 쿠폰할인 241000원']},target);assert.deepEqual(evidence.checkoutDiscountEvidence,['일반 쿠폰할인 241000원']);
 // Removing every owner still removes stale competitor links without changing own prices.
 syncData(root,{products:[]},{queue:q,result});assert(read().products.every(p=>p.competitorModels.length===0));assert.deepEqual(read().products[0].offers[0],mine);
 const hp=path.join(root,'dist/competitor-price-history.js'),historyBefore=fs.readFileSync(hp,'utf8');fs.writeFileSync(hp,'window.MARKET_PULSE_COMPETITOR_HISTORY = {"schema":99,"headers":[],"rows":[]};');assert.throws(()=>readHistory(root),/schema/);assert.equal(readHistory(root,{allowRetired:true}).rows.length,0);fs.writeFileSync(hp,historyBefore);
 console.log('Separate publication, coupon-first card caps, shared results, own price/inventory preservation, idempotent history, deletion races, malformed/late evidence and partial budgets passed.');
}finally{fs.rmSync(root,{recursive:true,force:true});}

// The actual UI also rejects stale source identities within the same slot.
const ui=readTestFile('dist/app.js','utf8'),ua=ui.indexOf('  function effectiveCompetitorPrice('),ub=ui.indexOf('\n\n  function isSoldOut(',ua);
const uc={data:{meta:{collectionEvidence:{scanSlot:slot,runId:'f'.repeat(32)}}},cardReviewRequired:()=>false,effectiveFinalPrice:o=>o.finalPrice};
vm.runInNewContext(ui.slice(ua,ub)+';this.price=effectiveCompetitorPrice;',uc);
const o={kind:'coupang-model',phaseState:'collected',comparisonSlot:slot,finalPrice:100,collectionEvidence:{sourceRunId:'a'.repeat(32)}};
assert.equal(uc.price(o),null);uc.data.meta.collectionEvidence.sourceRunId='a'.repeat(32);assert.equal(uc.price(o),100);

uc.data.meta.collectionEvidence={scanSlot:slot};const missing={...o,collectionEvidence:{}};assert.equal(uc.price(missing),null,'Two missing source IDs cannot establish identity');
assert.throws(()=>assertCurrentSource(root,{products:[]},{sourceRunId:null}),/identity/);
