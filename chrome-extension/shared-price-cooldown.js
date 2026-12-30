// One HOST-only state for all price profiles; never use sync or Supplier credentials.
function createSharedPriceCooldown(send, now=()=>Date.now()) {
  const MAX=253402300799999, fallbackMs=15*60*1000;
  async function request(op,untilMs) {
    let response;
    try{response=await send({version:1,op,...(op==='extend'?{untilMs}:{})});}
    catch{throw Error('shared-price-cooldown-unavailable');}
    if(response?.version!==1||response.ok!==true||!Number.isSafeInteger(response.untilMs)||response.untilMs<0||response.untilMs>MAX||
      !Number.isSafeInteger(response.nowMs)||Math.abs(response.nowMs-now())>60000||
      (op==='extend'&&response.untilMs<untilMs))throw Error('shared-price-cooldown-unavailable');
    return response.untilMs;
  }
  function observedUntil(diagnostic) {
    const responses=(diagnostic?.responses||[]).filter(r=>['product','checkout','login','error','other-coupang'].includes(r.route)&&r.event==='complete');
    if([403,429].includes(diagnostic?.page?.navigationStatus)&&!responses.some(r=>r.status===diagnostic.page.navigationStatus))
      responses.push({status:diagnostic.page.navigationStatus,at:diagnostic.observedAt});
    return responses.reduce((max,response)=>Math.max(max,responseUntil(response,diagnostic)),0);
  }
  function responseUntil(response,diagnostic) {
    const status=response.status;
    if(![403,429,503].includes(status))return 0;
    const headers=response?.headers||{},stamp=Date.parse(response?.at??diagnostic?.observedAt);
    const at=Number.isFinite(stamp)?stamp:now();
    let until=0;
    if(headers.retryAfterInvalid===true) return MAX; // unrepresentable guidance: never infer a shorter expiry
    if(Number.isSafeInteger(headers.retryAfterSeconds)&&headers.retryAfterSeconds>=0)
      until=Math.max(until,Math.min(MAX,at+headers.retryAfterSeconds*1000));
    const date=Date.parse(headers.retryAfterDate);
    if(Number.isFinite(date))until=Math.max(until,date);
    // Explicit HTTP denial or rate-limit without actionable future guidance: conservative floor.
    // 503 without guidance is not classified as site refusal.
    if((status===403||status===429)&&until<=now())until=Math.min(MAX,Math.max(at,now())+fallbackMs);
    return until;
  }
  return {
    read:()=>request('read'),
    async assert(){if(await request('read')>now())throw Error('shared-price-cooldown-active');},
    async observe(diagnostic){const until=observedUntil(diagnostic);return until>now()?request('extend',until):0;},
    observedUntil
  };
}
const SharedPriceCooldown=createSharedPriceCooldown(message=>withScanTimeout(
  chrome.runtime.sendNativeMessage('com.marketpulse.pricecooldown',message),10000,'shared-price-cooldown'));
function isSharedPriceCooldownError(error){return /shared-price-cooldown-(active|unavailable)/.test(String(error));}
