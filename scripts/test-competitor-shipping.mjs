import assert from 'node:assert/strict';
import fs from 'node:fs';import path from 'node:path';import os from 'node:os';import vm from 'node:vm';
import {readTestFile} from './test-source.mjs';
import {offerFor,headers,readHistory,writeHistory} from './competitor-data.mjs';
const bg=readTestFile('chrome-extension/background.js','utf8'),ui=readTestFile('dist/app.js','utf8');
assert(!/readShipping|shippingAmount|checkoutShipping/.test(bg),'Checkout capture must not inspect or emit competitor delivery charges');
assert(!ui.includes('<small>배송비</small>'),'No competitor delivery row in UI');
const target={competitorKey:'1-2-3',model:'Rocket',url:'https://www.coupang.com/vp/products/1?itemId=2&vendorItemId=3'};
const row={ok:true,checkedAt:'2026-12-10T07:18:36+09:00',price:568100,basisPrice:598000,strikePrice:598000,basisEvidence:{text:'598000'},priceBasisType:'top-visible',priceBasisSource:'visible-product-price',strikeReliable:true,strikeAnchorVerified:true,checkoutDiscountStatus:'captured',checkoutCouponSource:'checkout',checkoutCouponDiscount:0,wowInstantDiscount:0,wowCouponDiscount:29900,checkoutDiscountTotal:29900,cardBenefitStatus:'none',cardDiscount:0};
const o=offerFor(row,target);
assert.equal(o.alertEligible,true);assert.equal(o.preCardPrice,568100);assert.equal(o.finalPrice,568100);assert.equal(o.couponDiscount,29900);assert.equal(o.wowCouponDiscount,29900);assert.equal(Object.hasOwn(o,'shipping'),false);
for(const legacy of [0,3000,null,-1,'unknown'])assert.deepEqual(offerFor({...row,checkoutShipping:legacy},target),o);
const start=ui.indexOf('  function priceBreakdown('),end=ui.indexOf('  function checkoutDiscounts(',start);
const ctx={cardReviewRequired:()=>false,isSoldOut:()=>false};vm.runInNewContext(ui.slice(start,end)+';this.calc=priceBreakdown;',ctx);
assert.equal(ctx.calc({...o,shipping:3000}).couponDiscount,29900);
assert.equal(ctx.calc({role:'mine',alertEligible:true,observedListPrice:598000,preCardPrice:571100,shipping:3000}).couponDiscount,29900,'Own product behavior remains intact');
const root=fs.mkdtempSync(path.join(os.tmpdir(),'mp-rocket-history-'));try{
 fs.mkdirSync(path.join(root,'dist'));const p=path.join(root,'dist/competitor-price-history.js');
 const oldRows=[['2026-12-10','HP','OWN','Rocket','1-2-3','slot','request','현재가 직접 확인',598000,0,0,29900,0,568100,'time',target.url,0],['2026-12-09','HP','OWN','Rocket','1-2-3','slot2','request2','수집 미확인',null,null,null,null,null,null,'time',target.url,null]];
 const old={schema:2,headers:[...headers,'배송비'],rows:oldRows};const write=x=>fs.writeFileSync(p,'window.MARKET_PULSE_COMPETITOR_HISTORY = '+JSON.stringify(x)+';');
 write(old);const result=readHistory(root);assert.equal(result.schema,3);assert.deepEqual(result.rows,oldRows.map(r=>r.slice(0,-1)));assert(!result.headers.includes('배송비'));writeHistory(root,result);assert.deepEqual(readHistory(root),result);assert(!fs.readFileSync(path.join(root,'reports/competitor-price-history.csv'),'utf8').includes('배송비'));
 const paid=structuredClone(old);paid.rows[0][16]=3000;write(paid);assert.throws(()=>readHistory(root),/requires review/);assert.deepEqual(JSON.parse(fs.readFileSync(p,'utf8').split(' = ')[1].slice(0,-1)),paid);
}finally{fs.rmSync(root,{recursive:true,force:true});}
console.log('Rocket competitor: no delivery parser/field/row, legacy payload independence, same own math, and lossless zero/null history projection passed.');
