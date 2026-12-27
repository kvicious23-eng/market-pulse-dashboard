import {wowCouponDetails} from './wow-coupon-policy.mjs';
import fs from "node:fs";
import path from "node:path";
import {parseDataAssignment,validateHistoryShape} from './data-publication-gate.mjs';

const root=process.cwd();
const files=[];
const brandRoot=path.join(root,"brand");
if(fs.existsSync(brandRoot)){
  for(const entry of fs.readdirSync(brandRoot,{withFileTypes:true})){
    if(entry.isDirectory()){
      const relative=path.join("brand",entry.name,"market-data.js");
      if(fs.existsSync(path.join(root,relative))) files.push(relative);
    }
  }
}

const failures=[];
const finite=value=>Number.isFinite(value);
const fail=(file,message)=>failures.push(`${file}: ${message}`);
const soldOut=offer=>["buy-now-button-not-found","buy-now-button-sold-out"].includes(offer?.checkoutDiscountReason)||offer?.status==="품절";

for(const file of [...new Set(files)]){
  const source=fs.readFileSync(path.join(root,file),"utf8");
  let data;
  try{data=parseDataAssignment(source,'MARKET_DATA');}
  catch(error){fail(file,`cannot parse strict market data: ${error.message}`);continue;}
  if(!data||!Array.isArray(data.products)){fail(file,"window.MARKET_DATA.products is missing");continue;}
  const ids=new Set();
  for(const product of data.products){
    const label=product.mtm||product.itemId||"unknown";
    if(!product.itemId) fail(file,`${label}: itemId is missing`);
    if(ids.has(String(product.itemId))) fail(file,`${label}: duplicate itemId ${product.itemId}`);
    ids.add(String(product.itemId));
    if (product.supplierMetrics) {
      const metric=product.supplierMetrics;
      const allowed=['stock','dailySales','monthSales','stockStatus','dailySalesStatus','monthSalesStatus','asOfDate','month','monthThrough','sourceDate','salesBasis','source'];
      const states=['confirmed','sku-unregistered','sku-invalid','sku-conflict','sku-duplicate','csv-missing','csv-invalid','sku-not-found','date-missing','period-incomplete','duplicate-row','value-invalid'];
      if (Object.keys(metric).some(key=>!allowed.includes(key))) fail(file,`${label}: Supplier metric object contains unsupported source fields`);
      for (const field of ['stock','dailySales','monthSales']) {
        if (!states.includes(metric[`${field}Status`])) fail(file,`${label}: Supplier metric ${field} status is invalid`);
        if (metric[`${field}Status`]==='confirmed'?!Number.isSafeInteger(metric[field]):metric[field]!==null) fail(file,`${label}: Supplier metric ${field} must distinguish confirmed count and unavailable`);
      }
      if (!/^\d{4}-\d{2}-\d{2}$/.test(metric.asOfDate||'')||!/^\d{4}-\d{2}$/.test(metric.month||'')||metric.monthThrough!==metric.asOfDate||metric.salesBasis!=='outbound'||metric.source!=='Supplier Hub CSV') fail(file,`${label}: Supplier metric periods or source are invalid`);
    }
    const mine=product.offers?.find(offer=>offer.role==="mine");
    if(!mine){fail(file,`${label}: mine offer is missing`);continue;}
    if((product.offers||[]).some(o=>o.role!=='mine')||(product.references||[]).length)fail(file,`${label}: retired seller listings must be removed`);
    for(const c of product.competitorModels||[]){
      if(c.wowCouponTreatment&&c.checkoutDiscountStatus==='captured'&&finite(c.preCardPrice)){
        const expectedWow=wowCouponDetails(c.observedListPrice,c.productPagePrice,c.checkoutCouponDiscount,c.wowInstantDiscount,c.observedWowCouponDiscount);
        for(const [key,value] of Object.entries(expectedWow))if(c[key]!==value)fail(file,`${label}: competitor WOW coupon mismatch: ${key}`);
      }
      if(c.kind!=='coupang-model'||c.srp!==null||!/^\d+-\d+-\d+$/.test(c.competitorKey||'')||typeof c.alertEligible!=='boolean')fail(file,`${label}: competitor model identity/status invalid`);
      if(Object.prototype.hasOwnProperty.call(c,"shipping"))fail(file,"Retired competitor field is not permitted: "+label);
      if(c.alertEligible&&(!Number.isSafeInteger(c.productPagePrice)||c.productPagePrice<=0||c.preCardPrice!==c.productPagePrice||!Number.isSafeInteger(c.cardDiscount)||c.cardDiscount<0||c.finalPrice!==c.productPagePrice-c.cardDiscount||!finite(c.finalPrice)||c.finalPrice<0||c.phaseState!=='collected'||c.comparisonSlot!==data.meta.collectionEvidence?.scanSlot||c.checkoutDiscountStatus!=='captured'||!['none','captured'].includes(c.cardBenefitStatus)))fail(file,`${label}: competitor needs current checkout/card evidence`);
    }
    if(mine.collectionStatus === "review-needed") {
      if(mine.alertEligible !== false || mine.priceChange !== null || mine.publishedPriceBasis !== "last-verified" ||
         mine.finalPrice !== (mine.lastVerifiedFinalPrice ?? null) || mine.checkoutDiscountStatus !== "stale" ||
         mine.cardBenefitStatus !== "unverified" || !/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(mine.collectionAttemptedAt || "") ||
         !["access-check","access-check-not-attempted","tab-edit-busy","product-unavailable","checkout-unconfirmed"].includes(mine.collectionIssue) ||
         (mine.collectionIssue==="access-check-not-attempted" && (mine.collectionEvidence?.checkedAt!==null || !Number.isFinite(Date.parse(mine.collectionEvidence?.notAttemptedAt)))) ||
         [mine.preCardPrice,mine.cardDiscount,mine.checkoutCouponDiscount,mine.wowInstantDiscount,mine.wowCouponDiscount].some(finite) ||
         (finite(mine.finalPrice) && (!mine.lastVerifiedPriceCheckedAt || mine.priceCheckedAt !== mine.lastVerifiedPriceCheckedAt)))
        fail(file,`${label}: failed collection must retain only a dated reference price and exclude comparisons`);
    }
    if(soldOut(mine)&&mine.alertEligible===true) fail(file,`${label}: sold-out offer cannot be alert eligible`);
    if(mine.cardBenefitStatus==="review-needed"){
      if(soldOut(mine)||mine.alertEligible!==false||mine.checkoutDiscountStatus!=="captured"||
         mine.publishedPriceBasis!=="pre-card"||!finite(mine.preCardPrice)||mine.preCardPrice<0||
         mine.finalPrice!==mine.preCardPrice||mine.cardDiscount!==null)
        fail(file,`${label}: card review needs the current pre-card price, no inferred discount and no final-price eligibility`);
    }
    if(mine.alertEligible===true){
      if(mine.checkoutDiscountStatus!=="captured") fail(file,`${label}: eligible offer needs captured checkout discounts`);
      if(!["captured","none"].includes(mine.cardBenefitStatus)) fail(file,`${label}: eligible offer needs captured/none card status`);
      if(!finite(mine.finalPrice)||mine.finalPrice<0) fail(file,`${label}: eligible finalPrice is invalid`);
      if(finite(mine.preCardPrice)&&finite(mine.cardDiscount)&&mine.finalPrice!==mine.preCardPrice-mine.cardDiscount) {
        fail(file,`${label}: finalPrice does not equal preCardPrice minus cardDiscount`);
      }
    }
    if(mine.checkoutDiscountStatus==="captured"){
      if(mine.checkoutCouponSource!=="checkout") fail(file,`${label}: available-product coupons must come from checkout`);
      const layers=[mine.checkoutCouponDiscount,mine.wowInstantDiscount,mine.wowCouponDiscount];
      if(!(mine.wowCouponTreatment?layers.slice(0,2):layers).every(value=>finite(value)&&value>=0)) fail(file,`${label}: captured checkout layers are incomplete`);
      if(finite(mine.observedListPrice)&&finite(mine.preCardPrice)){
        const expected=mine.observedListPrice-(mine.preCardPrice-(finite(mine.shipping)?mine.shipping:0));
        const total=layers.reduce((sum,value)=>sum+value,0);
        if(mine.priceCalculationPolicy==='product-page-v1'){
          if(mine.wowCouponTreatment){
            const expectedWow=wowCouponDetails(mine.observedListPrice,mine.productPagePrice,mine.checkoutCouponDiscount,mine.wowInstantDiscount,mine.observedWowCouponDiscount);
            for(const [key,value] of Object.entries(expectedWow))if(mine[key]!==value)fail(file,`${label}: conditional WOW coupon mismatch: ${key}`);
          }else if(mine.wowCouponDiscount!==0) fail(file,`${label}: account-bound WOW coupon must be excluded`);
          if(!finite(mine.productPagePrice)||mine.preCardPrice!==mine.productPagePrice+(finite(mine.shipping)?mine.shipping:0)) fail(file,`${label}: pre-card price must equal product-page price plus shipping`);
          if(mine.couponDiscount!==expected||expected<0) fail(file,`${label}: product-page discount total mismatch`);
          if(mine.excludedWowCouponDiscount!=null&&(!finite(mine.excludedWowCouponDiscount)||mine.excludedWowCouponDiscount<0)) fail(file,`${label}: invalid excluded coupon evidence`);
        } else if(expected!==total) fail(file,`${label}: checkout layers ${total} do not equal displayed discount ${expected}`);
      }
    }
    if(soldOut(mine)&&finite(mine.observedListPrice)&&finite(mine.productPagePrice)){
      if(mine.observedListPrice<mine.productPagePrice) fail(file,`${label}: product-page price exceeds displayed basis price`);
    }
    if(soldOut(mine)&&finite(mine.productPagePrice)){
      if(finite(mine.checkoutCouponDiscount)||finite(mine.couponDiscount)) fail(file,`${label}: sold-out offer cannot infer coupon discounts without checkout`);
      if(mine.checkoutCouponSource) fail(file,`${label}: sold-out offer cannot claim a checkout coupon source`);
      if(finite(mine.wowInstantDiscount)||finite(mine.wowCouponDiscount)) fail(file,`${label}: sold-out offer cannot have current checkout WOW discounts`);
      if(finite(mine.preCardPrice)) fail(file,`${label}: sold-out offer cannot have a current pre-card price`);
    }
    if(mine.cardBenefitStatus==="captured"){
      if(!/^(?:dom|dom-snapshot|accessibility)(?:\+(?:dom|dom-snapshot|accessibility))*$/.test(mine.cardEvidenceSource||"")) fail(file,`${label}: card evidence must come from the product page`);
      if(!finite(mine.cardRate)||mine.cardRate<=0||mine.cardRate>100) fail(file,`${label}: captured cardRate is invalid`);
      if(!Array.isArray(mine.cardProviders)||mine.cardProviders.filter(Boolean).length===0) fail(file,`${label}: captured card providers are missing`);
      if(finite(mine.cardDiscount)){
        const basis=soldOut(mine)?mine.productPagePrice:finite(mine.preCardPrice)?mine.preCardPrice-(finite(mine.shipping)?mine.shipping:0):null;
        if(!finite(basis)) fail(file,`${label}: captured cardDiscount needs a verified price basis`);
        else {
        const terms=Array.isArray(mine.cardTerms)&&mine.cardTerms.length?mine.cardTerms:[{rate:mine.cardRate,maxDiscount:mine.cardMaxDiscount,providers:mine.cardProviders}];
        for(const term of terms){
          if(!finite(term.rate)||term.rate<=0||term.rate>100||!Array.isArray(term.providers)||!term.providers.some(Boolean)) fail(file,`${label}: invalid card term`);
        }
        const expected=Math.max(...terms.map(term=>{
          const calculated=Math.floor(basis*term.rate/100);
          return finite(term.maxDiscount)&&term.maxDiscount>0?Math.min(calculated,term.maxDiscount):calculated;
        }));
        if(mine.cardDiscount!==expected) fail(file,`${label}: cardDiscount ${mine.cardDiscount} does not equal ${expected}`);
        if(!terms.some(term=>term.rate===mine.cardRate&&term.maxDiscount===mine.cardMaxDiscount&&
          JSON.stringify(term.providers)===JSON.stringify(mine.cardProviders)&&
          Math.min(Math.floor(basis*term.rate/100),finite(term.maxDiscount)?term.maxDiscount:Infinity)===expected))
          fail(file,`${label}: selected card is not a maximum-discount term`);
        }
      }
    }
    if(mine.cardBenefitStatus==="none"&&finite(mine.cardDiscount)&&mine.cardDiscount!==0) {
      fail(file,`${label}: no-card-benefit offer must have a zero card discount`);
    }
    if("inventory" in product||"inventory" in mine||"stock" in product||"stock" in mine) fail(file,`${label}: inventory fields are not allowed`);
  }
}
if(!files.length)fail('brand','no market data files');
for(const [file,name] of [['dist/price-history.js','MARKET_PULSE_HISTORY'],['dist/competitor-price-history.js','MARKET_PULSE_COMPETITOR_HISTORY']]){
  try{validateHistoryShape(parseDataAssignment(fs.readFileSync(path.join(root,file),'utf8'),name));}
  catch(error){fail(file,'invalid strict history: '+error.message);}
}
if(failures.length){
  console.error(failures.join("\n"));
  process.exit(1);
}
console.log(`Validated ${files.length} market-data file(s).`);

