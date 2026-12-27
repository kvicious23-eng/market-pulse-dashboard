(() => {
  "use strict";

  const data = window.MARKET_DATA;
  if (!data || !Array.isArray(data.products)) throw new Error("가격 데이터 형식이 올바르지 않습니다.");
  document.title = `${data.meta.brand} Price Dashboard`;

  const $ = (selector) => document.querySelector(selector);
  const refs = {
    headerSnapshot: $("#headerSnapshot"),
    brandSubtitle: $("#brandSubtitle"),
    pageTitle: $("#pageTitle"),
    heroSummary: $("#heroSummary"),
    winCount: $("#winCount"),
    totalCount: $("#totalCount"),
    overviewEyebrow: $("#overviewEyebrow"),
    minAdvantage: $("#minAdvantage"),
    sellerCount: $("#sellerCount"),
    productGrid: $("#productGrid"),
    productMeta: $("#productMeta"),
    referenceCount: $("#referenceCount"),
    priceSignal: $("#priceSignal"),
    offerRows: $("#offerRows"),
    evidenceDialog: $("#evidenceDialog"),
    evidenceTitle: $("#evidenceTitle"),
    evidenceContent: $("#evidenceContent"),
    sourceLink: $("#sourceLink"),
    methodDialog: $("#methodDialog"),
    exportExcel: $("#exportExcel"),
    historyDownload: $("#historyDownload")
  };

  if (!data.products.length) {
    refs.totalCount.textContent = "0";
    refs.winCount.textContent = "0";
    refs.overviewEyebrow.textContent = "0 MTM OVERVIEW";
    refs.pageTitle.innerHTML = '등록 상품<br /><em>없음.</em>';
    refs.heroSummary.textContent = "관리 화면에서 활성 상품을 등록하면 이 브랜드 대시보드가 자동으로 채워집니다.";
    refs.productGrid.innerHTML = '<div class="empty-state">현재 활성화된 상품이 없습니다.</div>';
    refs.priceSignal.innerHTML = '<div class="signal signal--reference"><span class="signal__copy"><span class="signal__icon">i</span><span><strong>비교할 상품이 없습니다.</strong><span>상품을 등록하고 다음 수집을 완료하면 가격 비교가 시작됩니다.</span></span></span></div>';
    refs.minAdvantage.textContent = "—";
    refs.sellerCount.textContent = "0곳";
    refs.brandSubtitle.textContent = `${data.meta.brand} · 과거 기록`;
    refs.headerSnapshot.textContent = new Date(data.meta.snapshotAt).toLocaleString("ko-KR", {timeZone:"Asia/Seoul"}) + " KST";
    const renamed=data.meta.renamedTo;
    refs.heroSummary.textContent = renamed
      ? `현재 상품은 ${renamed.brand} 브랜드로 이동했습니다. 이 페이지에는 기존 브랜드의 과거 기록만 보존합니다.`
      : "활성 상품이 없어 현재 가격 비교를 종료했습니다. 기존 히스토리는 계속 다운로드할 수 있습니다.";
    if (renamed?.slug) refs.productGrid.innerHTML += `<a class="text-button" href="../${encodeURIComponent(renamed.slug)}/">${escapeHtml(renamed.brand)} 대시보드 보기</a>`;
    refs.historyDownload.disabled = !historyRowsForBrand(window.MARKET_PULSE_HISTORY, data.meta.brand).length;
    refs.exportExcel.disabled = !historyRowsForBrand(window.MARKET_PULSE_COMPETITOR_HISTORY, data.meta.brand).length;
    refs.historyDownload.addEventListener("click", exportPriceHistory);
    refs.exportExcel.addEventListener("click", exportCompetitorHistory);
    watchForPublishedData();
    return;
  }

  const overviewProducts = document.documentElement?.dataset?.overviewSort === "daily-sales"
    ? orderByDailySales(data.products)
    : data.products;
  const hashMtm = decodeURIComponent(location.hash.replace(/^#/, ""));
  let activeMtm = data.products.find((product) => product.mtm.toLowerCase() === hashMtm.toLowerCase())?.mtm ?? overviewProducts[0].mtm;
  let activeView = "current";

  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>'\"]/g, (char) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;"
    })[char]);
  }

  function safeUrl(value) {
    try {
      const parsed = new URL(String(value || ""));
      return ["http:", "https:"].includes(parsed.protocol) ? parsed.href : "#";
    } catch {
      return "#";
    }
  }

  function formatWon(value) {
    return Number.isFinite(value) ? `${Math.round(value).toLocaleString("ko-KR")}원` : "—";
  }

  function discountText(value) {
    if (value === null || value === undefined) return '<span class="unknown">미확인</span>';
    if (value === 0) return '<span class="unknown">없음</span>';
    return `−${value.toLocaleString("ko-KR")}원`;
  }

  function cardDiscountText(offer) {
    if (cardReviewRequired(offer)) return '<span class="card-review-label">카드할인 재확인 필요</span>';
    if (isSoldOut(offer)) return offer?.cardBenefitStatus === "captured"
      ? '<span class="unknown">조건만 표시</span>' : escapeHtml(cardStatusText(offer?.cardBenefitStatus));
    if (offer?.cardBenefitStatus === "none") return "0원";
    return discountText(offer?.cardDiscount);
  }

  function cardConditionText(offer, includeProviders = true) {
    if (offer?.cardBenefitStatus !== "captured") return cardStatusText(offer?.cardBenefitStatus);
    const terms = Array.isArray(offer.cardTerms) && offer.cardTerms.length
      ? offer.cardTerms : [{rate:offer.cardRate,maxDiscount:offer.cardMaxDiscount,providers:offer.cardProviders}];
    const conditions = terms.map(term => {
      const providers = includeProviders && Array.isArray(term.providers) ? term.providers.filter(Boolean).join(", ") : "";
      return `${providers ? `${providers}: ` : ""}${term.rate}% · ${Number.isFinite(term.maxDiscount) ? `최대 ${formatWon(term.maxDiscount)}` : "한도 표기 없음"}`;
    });
    return (includeProviders ? conditions : [...new Set(conditions)]).join(" / ");
  }

  function formatDiff(value) {
    if (!Number.isFinite(value)) return "—";
    if (value === 0) return "동일";
    return `${value > 0 ? "+" : "−"}${Math.abs(value).toLocaleString("ko-KR")}원`;
  }

  function priceBreakdown(offer) {
    const srp = Number.isFinite(offer?.srp) ? offer.srp : null;
    const basisPrice = Number.isFinite(offer?.observedListPrice) ? offer.observedListPrice : null;
    const verified = offer?.alertEligible === true || cardReviewRequired(offer);
    const preCardPrice = verified && Number.isFinite(offer?.preCardPrice)
      ? offer.preCardPrice
      : verified && Number.isFinite(offer?.finalPrice) && Number.isFinite(offer?.cardDiscount)
        ? offer.finalPrice + offer.cardDiscount
        : null;
    const matchingDifference = Number.isFinite(srp) && Number.isFinite(basisPrice)
      ? basisPrice - srp : null;
    const shipping = offer?.kind !== "coupang-model" && Number.isFinite(offer?.shipping) ? offer.shipping : 0;
    const preCardItemPrice = Number.isFinite(preCardPrice) ? preCardPrice - shipping : null;
    const couponDiscount = verified || isSoldOut(offer)
      ? Number.isFinite(basisPrice) && Number.isFinite(preCardItemPrice) && basisPrice >= preCardItemPrice
        ? basisPrice - preCardItemPrice
        : Number.isFinite(offer?.couponDiscount) ? offer.couponDiscount : null
      : null;
    return { srp, basisPrice, preCardPrice, matchingDifference, couponDiscount };
  }

  function checkoutDiscounts(offer, couponTotal) {
    const regular = Number.isFinite(offer?.checkoutCouponDiscount) ? offer.checkoutCouponDiscount : null;
    const instant = Number.isFinite(offer?.wowInstantDiscount) ? offer.wowInstantDiscount : null;
    const coupon = Number.isFinite(offer?.wowCouponDiscount) ? offer.wowCouponDiscount : null;
    const fieldStatus = offer?.checkoutDiscountFieldStatus || {};
    const pagePolicy = offer?.priceCalculationPolicy === "product-page-v1";
    const captured = offer?.checkoutDiscountStatus === "captured"
      && Number.isFinite(regular) && Number.isFinite(instant) && (pagePolicy || Number.isFinite(coupon))
      && Number.isFinite(couponTotal) && (pagePolicy || regular + instant + coupon === couponTotal);
    const detailStatus = isSoldOut(offer)
      ? "soldout"
      : captured ? "captured" : offer?.checkoutDiscountStatus === "unverified" ? "unverified"
        : offer?.checkoutDiscountStatus === "summary" ? "summary" : "missing";
    const statusFor=(name,value)=>{
      if(detailStatus==="soldout") return "soldout";
      if(captured) return "captured";
      if(Number.isFinite(value)) return fieldStatus[name]||"captured";
      return fieldStatus[name]||detailStatus;
    };
    return {
      regular, instant, coupon, total:couponTotal, captured, detailStatus,
      regularStatus:statusFor("regular",regular),
      instantStatus:statusFor("wowInstant",instant),
      couponStatus:detailStatus === "soldout" ? "soldout" : pagePolicy && offer?.checkoutDiscountStatus === "captured"
        ? offer.wowCouponTreatment === "included" || offer.wowCouponTreatment === "none" ? "captured"
          : offer.wowCouponTreatment === "unverified" ? "comparison-unverified" : "excluded"
        : statusFor("wowCoupon",coupon)
    };
  }

  function checkoutDiscountText(value, detailStatus = "missing") {
    if (detailStatus === "comparison-unverified") return '<span class="unknown">적용 여부 미확인</span>';
    if (detailStatus === "excluded") return '<span class="unknown">계산 제외</span>';
    if (Number.isFinite(value)) return discountText(value);
    if (detailStatus === "soldout") return '<span class="unknown">주문서 미확인(품절)</span>';
    if (detailStatus === "unverified") return '<span class="unknown">금액 판독 실패</span>';
    return detailStatus === "summary"
      ? '<span class="unknown">상세 구분 미확인</span>'
      : '<span class="unknown">미수집</span>';
  }

  function checkoutDiscountExportValue(value, detailStatus = "missing") {
    if (detailStatus === "comparison-unverified") return "적용 여부 미확인";
    if (Number.isFinite(value)) return value;
    if (detailStatus === "soldout") return "주문서 미확인(품절)";
    if (detailStatus === "unverified") return "금액 판독 실패";
    if (detailStatus === "summary") return "상세 구분 미확인";
    return "미수집";
  }

  function basisTypeText(value) {
    if (value === "crossed-out") return "취소선 가격";
    if (value === "top-visible") return "최상단 표시가격";
    return "미확인";
  }

  function cardStatusText(value) {
    if (value === "review-needed") return "카드할인 재확인 필요";
    if (value === "captured") return "수집 완료";
    if (value === "none") return "혜택 없음";
    if (value === "partial") return "상세정보 미수집";
    return "미확인";
  }

  function effectiveFinalPrice(offer) {
    if (!offer || !Number.isFinite(offer.finalPrice)) return null;
    if (isSoldOut(offer)) return null;
    // Current comparisons are opt-in. Missing eligibility on legacy or
    // server-refreshed offers must never be interpreted as verified.
    if (offer.alertEligible !== true) return null;
    if (offer.role === "mine" && !["captured", "none"].includes(offer.cardBenefitStatus)) return null;
    return offer.finalPrice;
  }

  function cardReviewRequired(offer) {
    return offer?.cardBenefitStatus === "review-needed" && !isSoldOut(offer) &&
      offer.checkoutDiscountStatus === "captured" && offer.publishedPriceBasis === "pre-card" &&
      Number.isFinite(offer.preCardPrice) && offer.finalPrice === offer.preCardPrice && offer.cardDiscount === null;
  }

  function collectionReviewRequired(offer) {
    return offer?.collectionStatus === "review-needed";
  }

  function reviewRequired(offer) {
    return collectionReviewRequired(offer) || cardReviewRequired(offer);
  }

  function reviewLabel(offer) {
    return collectionReviewRequired(offer) ? "수집 오류 · 재확인 필요" : "카드할인 재확인 필요";
  }

  function collectionIssueText(offer) {
    const reasons = {"access-check-not-attempted":"접근 제한으로 미시도", "access-check":"접근 제한", "tab-edit-busy":"브라우저 탭 일시 오류", "product-unavailable":"상품 가격 미확인", "checkout-unconfirmed":"주문 페이지·할인 미확인","competitor-pending":"경쟁모델 업데이트 대기"};
    return reasons[offer?.collectionIssue] || "수집 미확인";
  }

  function publishedPrice(offer) {
    if(offer?.phaseState==='scheduled-reference')return offer.lastVerifiedFinalPrice??offer.finalPrice;
    return collectionReviewRequired(offer) ? offer.lastVerifiedFinalPrice : cardReviewRequired(offer) ? offer.preCardPrice : effectiveFinalPrice(offer);
  }

  function collectionDay(offer) {
    const value = offer?.priceCheckedAt || offer?.checkedAt;
    const match = String(value || "").match(/^\d{4}-\d{2}-\d{2}/);
    return match?.[0] || null;
  }

  function effectiveCompetitorPrice(offer, mine) {
    const sourceRunId=data.meta.collectionEvidence?.sourceRunId||data.meta.collectionEvidence?.runId;
    if(!/^[a-f0-9]{32}$/.test(sourceRunId||'')||offer?.kind!=='coupang-model'||offer.phaseState!=='collected'||offer.comparisonSlot!==data.meta.collectionEvidence?.scanSlot||offer.collectionEvidence?.sourceRunId!==sourceRunId||cardReviewRequired(offer))return null;
    return effectiveFinalPrice(offer);
  }

  function isSoldOut(offer) {
    return !collectionReviewRequired(offer) && (["buy-now-button-not-found", "buy-now-button-sold-out"].includes(offer?.checkoutDiscountReason) || offer?.status === "품절");
  }

  function offerStatus(offer) {
    return isSoldOut(offer) ? "품절" : (offer?.status || "미확인");
  }

  function priceTrend(offer) {
    const current = effectiveFinalPrice(offer);
    const change = Number.isFinite(offer?.priceChange) ? offer.priceChange : null;
    if (!Number.isFinite(current) || !Number.isFinite(change)) return { className: "", label: "" };
    if (change < 0) return { className: "overview-row--price-down", label: `직전 대비 ↓ ${formatWon(Math.abs(change))}` };
    if (change > 0) return { className: "overview-row--price-up", label: `직전 대비 ↑ ${formatWon(change)}` };
    return { className: "", label: "직전과 동일" };
  }

  function downloadWorkbook(headers, rows, sheetName, filename) {
    if (!window.MarketPulseXlsx?.createWorkbook) throw new Error("Excel 생성 모듈을 불러오지 못했습니다.");
    const blob = window.MarketPulseXlsx.createWorkbook(headers, rows, sheetName);
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    // Let the browser take ownership of the Blob URL before releasing it.
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  }

  function exportMyProducts() {
    const brand = data.meta.brand || document.title.split(/\s+/)[0] || "MarketPulse";
    const headers = [
      "브랜드", "모델명(MTM)", "제품명/화면", "용량", "Product ID", "Item ID", "VendorItem ID",
      "판매처", "채널", "상태", "SRP", "표시가", "표시가 종류", "매칭차액",
      "일반 쿠폰할인", "와우 전용 즉시할인", "와우 전용 쿠폰할인", "쿠폰할인 총금액",
      "주문서 할인 상태", "판독 실패 항목", "주문서 할인 근거",
      "카드할인 상태", "카드할인", "카드할인 전 가격", "최종 실구매가", "배송비", "적용 카드사",
      "카드 할인율(%)", "최대 할인한도", "가격 조건", "확인 출처", "신뢰도",
      "신뢰도 설명", "가격 확인 시각", "최근 접근 시각", "상품 URL", "대시보드 조사 기준 시각", "카드사별 전체 조건"
    ];
    const rows = data.products.map((product) => {
      const mine = product.offers.find((offer) => offer.role === "mine") || {};
      const breakdown = priceBreakdown(mine);
      const checkout = checkoutDiscounts(mine, breakdown.couponDiscount);
      return [
        brand, product.mtm, product.display, product.storage, product.productId, product.itemId, product.vendorItemId,
        mine.seller, mine.channel, offerStatus(mine),
        Number.isFinite(breakdown.srp) ? breakdown.srp : "SRP 미입력",
        Number.isFinite(breakdown.basisPrice) ? breakdown.basisPrice : "미확인",
        basisTypeText(mine.priceBasisType),
        Number.isFinite(breakdown.matchingDifference) ? breakdown.matchingDifference : "미확인",
        checkoutDiscountExportValue(checkout.regular, checkout.regularStatus),
        checkoutDiscountExportValue(checkout.instant, checkout.instantStatus),
        checkoutDiscountExportValue(checkout.coupon, checkout.couponStatus),
        Number.isFinite(checkout.total) ? checkout.total : "미확인",
        mine.checkoutDiscountStatus || "missing",
        Array.isArray(mine.checkoutUnparsedFields) ? mine.checkoutUnparsedFields.join(", ") : "",
        Array.isArray(mine.checkoutDiscountEvidence) ? mine.checkoutDiscountEvidence.join(" / ") : "",
        cardStatusText(mine.cardBenefitStatus),
        isSoldOut(mine) ? "조건만 표시" : mine.cardBenefitStatus === "none" ? 0 : Number.isFinite(mine.cardDiscount) ? mine.cardDiscount : "미확인",
        Number.isFinite(breakdown.preCardPrice) ? breakdown.preCardPrice : "미확인",
        Number.isFinite(effectiveFinalPrice(mine)) ? effectiveFinalPrice(mine) : "미확인", mine.shipping,
        Array.isArray(mine.cardProviders) ? mine.cardProviders.filter(Boolean).join(", ") : "",
        mine.cardRate,
        Number.isFinite(mine.cardMaxDiscount) ? mine.cardMaxDiscount : mine.cardBenefitStatus === "captured" ? "한도 표기 없음" : "미확인",
        mine.condition, mine.sourceType, mine.confidence,
        mine.confidenceText, mine.priceCheckedAt || mine.checkedAt, mine.availabilityCheckedAt,
        safeUrl(mine.url) === "#" ? "" : safeUrl(mine.url), data.meta.snapshotAt, cardConditionText(mine)
      ];
    });
    const date = String(data.meta.snapshotAt || new Date().toISOString()).slice(0, 10);
    downloadWorkbook(headers, rows, "내 쿠팡상품", `MarketPulse_${brand}_내상품_${date}.xlsx`);
  }

  function exportCompetitorHistory() {
    const history = window.MARKET_PULSE_COMPETITOR_HISTORY;
    const rows = historyRowsForBrand(history, data.meta.brand);
    if (!rows.length) return;
    const brand = String(data.meta.brand).replace(/[\\/:*?"<>|\x00-\x1f]/g, '_');
    const date = String(rows.at(-1)?.[0] || '').slice(0, 10).replaceAll('-', '');
    downloadWorkbook(history.headers, rows, '경쟁사 가격 이력', `MarketPulse_${brand}_경쟁사가격히스토리_${date}.xlsx`);
  }

  function exportPriceHistory() {
    const history = window.MARKET_PULSE_HISTORY;
    const rows = historyRowsForBrand(history, data.meta.brand);
    if (!rows.length) return;
    const stamp = String(rows.at(-1)?.[0] || '').slice(0, 10).replaceAll('-', '');
    const brand = String(data.meta.brand).replace(/[\\/:*?"<>|\x00-\x1f]/g, '_');
    downloadWorkbook(history.headers, rows, '가격 히스토리', `MarketPulse_${brand}_가격히스토리_${stamp}.xlsx`);
  }

  function historyRowsForBrand(history, brand) {
    const brandColumn = history?.headers?.indexOf('브랜드') ?? -1;
    const selectedBrand = String(brand ?? '').trim().toLowerCase();
    if (brandColumn < 0 || !selectedBrand || !Array.isArray(history?.rows)) return [];
    return history.rows.filter(row => Array.isArray(row) &&
      String(row[brandColumn] ?? '').trim().toLowerCase() === selectedBrand);
  }

  function productStats(product) {
    const mine = product.offers.find((offer) => offer.role === "mine");
    const competitors = [...(product.competitorModels||[])].sort((a,b)=>{
      const x=effectiveCompetitorPrice(a,mine),y=effectiveCompetitorPrice(b,mine);
      return (x??Infinity)-(y??Infinity);
    });
    const competitorBest = competitors.find(o=>Number.isFinite(effectiveCompetitorPrice(o,mine))) || null;
    const mineFinalPrice = effectiveFinalPrice(mine);
    const competitorBestPrice = competitorBest ? effectiveCompetitorPrice(competitorBest, mine) : null;
    const mineReady = Number.isFinite(mineFinalPrice);
    const difference = mineReady && Number.isFinite(competitorBestPrice) ? competitorBestPrice - mineFinalPrice : null;
    const undercutters = mineReady ? competitors.filter((offer) => Number.isFinite(effectiveCompetitorPrice(offer,mine)) && effectiveCompetitorPrice(offer, mine) < mineFinalPrice) : [];
    return { mine, mineFinalPrice, competitors, competitorBest, competitorBestPrice, difference, undercutters };
  }

  function activeProduct() {
    return data.products.find((product) => product.mtm === activeMtm) || data.products[0];
  }

  function confidenceClass(value) {
    return String(value).toLowerCase().replace("/", "");
  }

  function initials(brand, mine) {
    if (mine) return "MY";
    return String(brand || "").trim() || "—";
  }

  function renderHeader() {
    const stats = data.products.map(productStats);
    const wins = stats.filter((item) => Number.isFinite(item.difference) && item.difference >= 0);
    const alerts = stats.filter((item) => item.undercutters.length > 0);
    const advantages = wins.map((item) => item.difference).filter(Number.isFinite);
    const currentSellers = stats.reduce((sum, item) => sum + item.competitors.filter(o=>Number.isFinite(effectiveCompetitorPrice(o,item.mine))).length, 0);
    const total = data.products.length;
    const brand = data.meta.brand || document.title.split(/\s+/)[0] || "Market Pulse";

    const snapshotDate = new Date(data.meta.snapshotAt);
    const snapshotParts = new Intl.DateTimeFormat("ko-KR", {
      timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", hourCycle: "h23"
    }).formatToParts(snapshotDate).reduce((parts, part) => ({ ...parts, [part.type]: part.value }), {});
    refs.headerSnapshot.textContent = `${snapshotParts.year}.${snapshotParts.month}.${snapshotParts.day} ${snapshotParts.hour}:${snapshotParts.minute} KST`;
    refs.winCount.textContent = wins.length;
    if (refs.totalCount) refs.totalCount.textContent = total;
    if (refs.overviewEyebrow) refs.overviewEyebrow.textContent = `${total} MTM OVERVIEW`;
    const categories=[...new Set(data.products.map(product=>product.category).filter(Boolean))];
    if (refs.brandSubtitle) refs.brandSubtitle.textContent = `${brand} ${categories.length===1?categories[0]:"Products"} · Korea`;
    refs.minAdvantage.textContent = advantages.length ? formatWon(Math.min(...advantages)) : "—";
    refs.sellerCount.textContent = `${currentSellers}곳`;

    const mine = stats.map(item => item.mine).filter(Boolean);
    const down = mine.filter(offer => offer.alertEligible === true && offer.priceTrend === 'down').length;
    const up = mine.filter(offer => offer.alertEligible === true && offer.priceTrend === 'up').length;
    const unchanged = mine.filter(offer => offer.alertEligible === true && offer.priceTrend === 'same').length;
    const soldOut = mine.filter(isSoldOut).length;
    const availabilityReports = mine.filter(offer => offer.availabilityReportSource === "operator").length;
    const unknown = total - down - up - unchanged - soldOut;
    refs.pageTitle.innerHTML = `${down}개 하락 · ${up}개 상승<br /><em>${soldOut}개 품절${availabilityReports ? ` · ${availabilityReports}개 재확인 필요` : ""}.</em>`;
    refs.heroSummary.textContent = `내 쿠팡 운영 모델의 직전 정상 수집 대비 가격 변화와 품절 현황입니다. 변동 없음 ${unchanged}개${unknown ? ` · 비교 불가 ${unknown}개` : ''}.`;
    if (refs.historyDownload) refs.historyDownload.disabled = !historyRowsForBrand(window.MARKET_PULSE_HISTORY, data.meta.brand).length;
    refs.exportExcel.disabled = !historyRowsForBrand(window.MARKET_PULSE_COMPETITOR_HISTORY, data.meta.brand).length;

    $("#basisText").textContent = data.meta.comparisonBasis;
    $("#exclusionText").textContent = `${data.meta.exclusions || ''} · 해외구매 상품·현금 결제 전용가는 경쟁 비교에서 제외`;
    const monitoring = data.meta.monitoring;
    const zeroVerified = monitoring?.lastAttemptStatus === "no-verified";
    const attempt = monitoring?.lastAttemptAt ? new Date(monitoring.lastAttemptAt) : null;
    const attemptTime = attempt && !Number.isNaN(attempt.getTime())
      ? new Intl.DateTimeFormat("ko-KR", { timeZone: "Asia/Seoul", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(attempt)
      : null;
    // The first import after updating a PC may still run the already-loaded
    // importer script. Keep the displayed schedule correct for that cycle.
    const quickWatch = "매일 07:00 · 12:00 · 15:00 · 20:00 KST";
    $("#automationStrip").innerHTML = monitoring?.enabled ? `
      <span><i></i>가격 감시 <b>${escapeHtml(quickWatch)}</b></span>
      <span><i></i>경쟁 조사 <b>07·15시 내 상품 게시 후</b></span>
      <span><i></i><b>${escapeHtml(monitoring.dashboardSync)}</b></span>
      ${monitoring.competitionValidationStatus === 'awaiting-1.9.27-scan' ? '<span class="is-partial"><i></i>경쟁가 <b>새 수집으로 재검증 대기</b></span>' : monitoring.competitionValidationStatus === 'no-verified-listings' ? '<span class="is-partial"><i></i>경쟁가 <b>확인된 판매처 없음</b></span>' : ''}
      ${attemptTime ? `<span class="${zeroVerified ? "is-no-verified" : "is-partial"}" title="${escapeHtml(monitoring.lastAttemptText)}"><i></i>최근 자동 확인 <b>${attemptTime} · ${monitoring.lastAttemptStatus === "success" ? "완료" : zeroVerified ? "검증 0건" : "일부 제한"}</b></span>` : ""}` : "";
  }

  function watchForPublishedData() {
    const dataScript = [...document.scripts].find((script) => /market-data\.js(?:\?|$)/.test(script.src));
    const dataUrl = dataScript?.src || new URL("./market-data.js", location.href).href;
    window.setInterval(async () => {
      try {
        const separator = dataUrl.includes("?") ? "&" : "?";
        const response = await fetch(`${dataUrl}${separator}check=${Date.now()}`, { cache: "no-store" });
        const source = await response.text();
        const latest = source.match(/["']?publishedAt["']?\s*:\s*"([^"]+)"/)?.[1]
          || source.match(/["']?snapshotAt["']?\s*:\s*"([^"]+)"/)?.[1];
        const newest=JSON.parse(source.replace(/^\s*window\.MARKET_DATA\s*=\s*/, '').replace(/;\s*$/, ''));
        const competitorChanged=JSON.stringify(newest.meta.competitorPhase||null)!==JSON.stringify(data.meta.competitorPhase||null);
        if (competitorChanged || (latest && latest !== (data.meta.publishedAt || data.meta.snapshotAt))) location.reload();
      } catch {
        // 다음 확인 주기에 다시 시도합니다.
      }
    }, 300000);
  }

  function renderSupplierMetrics(product) {
    const metric=product.supplierMetrics || {};
    const {expected, month}=supplierReportingPeriod();
    const current=metric.asOfDate===expected;
    const reasons={
      'sku-unregistered':'SKUID 등록 필요','sku-invalid':'SKUID 확인 필요','sku-conflict':'SKUID 확인 필요','sku-duplicate':'SKUID 중복',
      'csv-missing':'갱신 지연 · CSV 다운로드 필요','csv-invalid':'갱신 지연 · CSV 확인 필요','sku-not-found':'미확인 · CSV에 해당 SKU 없음',
      'date-missing':'갱신 지연 · 전일 자료 없음','period-incomplete':'갱신 지연 · 월 자료 일부 누락','duplicate-row':'CSV 중복 행 확인','value-invalid':'수량 확인 필요',pending:'연결 준비',stale:'갱신 지연 · 자료 갱신 필요'
    };
    const definitions=[['재고','stock','stockStatus'],['판매','dailySales','dailySalesStatus'],['월판매','monthSales','monthSalesStatus']];
    const tiles=definitions.map(([label,key,statusKey])=>{
      const status=current?(metric[statusKey]||'pending'):(metric.asOfDate?'stale':'pending');
      const valid=status==='confirmed'&&Number.isSafeInteger(metric[key]);
      const period=key==='monthSales'?(metric.monthThrough<`${metric.month}-01`?`${metric.month}월 누적 · 아직 집계일 없음`:`${metric.month}-01 ~ ${metric.monthThrough}`):metric.asOfDate;
      const detail=valid?`${period} · 모든 센터 합계 · ${key==='stock'?'현재재고수량':'출고수량 기준'} · 단위 개`:(reasons[status]||'확인 필요');
      return `<span class="supplier-metric${valid?'':' supplier-metric--pending'}" title="${escapeHtml(detail)}"><span>${label}</span><strong>${valid?metric[key].toLocaleString('ko-KR'):'미확인'}</strong></span>`;
    }).join('');
    const statuses=definitions.map(([,key])=>current?(metric[`${key}Status`]||'pending'):(metric.asOfDate?'stale':'pending'));
    const issues=[...new Set(statuses.filter(s=>s!=='confirmed'))];
    const periodNote=`${expected.slice(5).replace('-','/')} 기준 · ${month}월 누적 · 개`;
    const note=issues.map(s=>reasons[s]||'확인 필요').join(' · ');
    return `<span class="supplier-metrics" aria-label="재고 및 판매 수량">${tiles}</span><small class="supplier-metrics-note" title="판매·월판매는 출고수량 기준">${escapeHtml(periodNote)}</small>${note?`<small class="supplier-metrics-note supplier-metrics-note--pending">${escapeHtml(note)}</small>`:''}`;
  }

  function renderSpecifications(product) {
    const labels = {cpu: "CPU", ram: "RAM", ssd: "SSD", gpu: "GPU", os: "\uC6B4\uC601\uCCB4\uC81C"};
    const entries = Object.entries(labels)
      .map(([key, label]) => [label, product.specifications?.[key]])
      .filter(([, value]) => typeof value === "string" && value.trim());
    return entries.length ? '<span class="product-specifications">' +
      entries.map(([label, value]) => '<span><b>' + escapeHtml(label) + '</b> ' + escapeHtml(value.trim()) + '</span>').join("") +
      '</span>' : "";
  }

  function legacyProductDetails(product) {
    return product.storage && !product.specifications?.ssd?.trim?.() ? [product.storage] : [];
  }

  function supplierReportingPeriod(now = new Date()) {
    const parts=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now).filter(p=>p.type!=='literal').map(p=>[p.type,p.value]));
    const today=`${parts.year}-${parts.month}-${parts.day}`;
    const previous=new Date(`${today}T00:00:00Z`);previous.setUTCDate(previous.getUTCDate()-1);
    const expected=previous.toISOString().slice(0,10);
    return {expected, month:Number(parts.month)};
  }

  function orderByDailySales(products, day = supplierReportingPeriod().expected) {
    const sales = ({supplierMetrics: metric}) =>
      metric?.asOfDate === day && metric.dailySalesStatus === "confirmed" &&
      Number.isSafeInteger(metric.dailySales) && metric.dailySales >= 0 ? metric.dailySales : -1;
    return [...products].sort((a, b) => sales(b) - sales(a));
  }

  function renderCards(products) {
    const rows = products.map((product) => {
      const mine = productStats(product).mine || {};
      const breakdown = priceBreakdown(mine);
      const checkout = checkoutDiscounts(mine, breakdown.couponDiscount);
      const providers = Array.isArray(mine.cardProviders) ? mine.cardProviders.filter(Boolean).join(", ") : "";
      const cardCondition = cardConditionText(mine, false);
      const checkedAt = mine.priceCheckedAt || mine.checkedAt || "미확인";
      const soldOut = isSoldOut(mine);
      const trend = priceTrend(mine);
      return `
        <button class="overview-row ${trend.className} ${reviewRequired(mine) ? "overview-row--card-review" : ""}" type="button" role="tab" data-mtm="${escapeHtml(product.mtm)}" aria-selected="${product.mtm === activeMtm}"${trend.label ? ` title="${escapeHtml(trend.label)}"` : ""}>
          <span class="overview-model" data-label="내 쿠팡상품">
            <small>${escapeHtml(data.meta.brand || "")}</small>
            <strong>${escapeHtml([product.nickname, product.mtm].filter(Boolean).join(" · "))}</strong>
            ${legacyProductDetails(product).length ? `<small>${escapeHtml(legacyProductDetails(product).join(" · "))}</small>` : ""}
            ${renderSpecifications(product)}
            <i class="overview-status ${reviewRequired(mine) ? "overview-status--card-review" : offerStatus(mine) !== "현재가 직접 확인" || mine.alertEligible !== true ? "overview-status--soldout" : ""}">${escapeHtml(reviewRequired(mine) ? reviewLabel(mine) : offerStatus(mine))}</i>
            ${renderSupplierMetrics(product)}
          </span>
          <span class="overview-stack" data-label="가격 기준">
            <span><small>SRP</small>${Number.isFinite(breakdown.srp) ? formatWon(breakdown.srp) : '<span class="unknown">미입력</span>'}</span>
            <span><small>표시가</small>${formatWon(breakdown.basisPrice)}</span>
            <span><small>매칭차액</small>${formatDiff(breakdown.matchingDifference)}</span>
          </span>
          <span class="overview-stack" data-label="할인 상세">
            <span><small>일반 쿠폰</small>${checkoutDiscountText(checkout.regular, checkout.regularStatus)}</span>
            <span><small>와우 즉시</small>${checkoutDiscountText(checkout.instant, checkout.instantStatus)}</span>
            <span><small>와우 쿠폰</small>${checkoutDiscountText(checkout.coupon, checkout.couponStatus)}</span>
            <span class="overview-stack__total"><small>합계</small>${discountText(checkout.total)}</span>
          </span>
          <span class="overview-stack" data-label="카드 상세">
            <span><small>할인 전</small>${formatWon(breakdown.preCardPrice)}</span>
            <span><small>${soldOut ? "카드 혜택 · 조건" : "카드할인"}</small>${cardDiscountText(mine)}</span>
            <span class="overview-stack__text"><small>조건</small><span>${escapeHtml(cardCondition)}</span></span>
            ${providers ? `<span class="overview-stack__text"><small>카드사</small><span>${escapeHtml(providers)}</span></span>` : ""}
          </span>
          <span class="overview-result" data-label="${collectionReviewRequired(mine) ? "마지막 검증 가격 · 참고" : cardReviewRequired(mine) ? "카드 적용 전 금액" : "최종 실구매가"}">
            <strong>${soldOut ? '<span class="unknown">구매 불가</span>' : formatWon(publishedPrice(mine))}</strong>
            ${cardReviewRequired(mine) ? '<small class="card-review-label">카드 적용 전 금액 · 카드할인 재확인 필요</small>' : ""}
            ${collectionReviewRequired(mine) ? `<small class="card-review-label">마지막 검증 가격 · 현재가 미확인</small><small class="card-review-label">${escapeHtml(collectionIssueText(mine))} · ${mine.collectionIssue==='access-check-not-attempted'?'중단 결정':'시도'} ${escapeHtml(mine.collectionAttemptedAt)} KST</small>` : ""}
            <small>확인 ${escapeHtml(checkedAt)}${checkedAt === "미확인" ? "" : " KST"}</small>
            ${trend.label ? `<small class="overview-trend ${trend.className ? `overview-trend--${mine.priceTrend}` : ""}">${escapeHtml(trend.label)}</small>` : ""}
          </span>
        </button>`;
    }).join("");
    refs.productGrid.innerHTML = `
      <div class="overview-head" aria-hidden="true"><span>내 쿠팡상품 · 상태</span><span>가격 기준</span><span>할인 상세</span><span>카드 상세</span><span>최종 실구매가</span></div>
      ${rows}`;
  }

  function renderSignal(product) {
    if (activeView === "reference") {
      refs.priceSignal.innerHTML = `
        <div class="signal signal--reference">
          <span class="signal__copy"><span class="signal__icon">i</span><span><strong>참고가격은 현재 최저가 계산에서 제외</strong><span>품절, 오래된 검색 인덱스 또는 직접 검증이 어려운 가격입니다.</span></span></span>
        </div>`;
      return;
    }

    const stats = productStats(product);
    const ready = Number.isFinite(stats.mineFinalPrice) && Number.isFinite(stats.competitorBestPrice);
    if (!ready) {
      refs.priceSignal.innerHTML = '<div class="signal signal--reference"><span class="signal__copy"><span class="signal__icon">i</span><span><strong>비교가격을 확인하지 못했습니다.</strong><span>카드 상세정보와 경쟁가격이 모두 확인된 경우에만 최종 가격을 비교합니다.</span></span></span></div>';
      return;
    }
    const alert = stats.undercutters.length > 0;
    const gap = Math.abs(stats.difference || 0);
    refs.priceSignal.innerHTML = `
      <div class="signal ${alert ? "signal--alert" : ""}">
        <span class="signal__copy">
          <span class="signal__icon">${alert ? "!" : "✓"}</span>
          <span>
            <strong>${alert ? "가격 역전이 발견됐습니다." : "현재 내 상품이 최저가입니다."}</strong>
            <span>${alert ? `${escapeHtml(stats.competitorBest.seller)}가 내 상품보다 저렴합니다.` : `${escapeHtml(stats.competitorBest.seller)}보다 내 상품 가격이 낮습니다.`}</span>
          </span>
        </span>
        <span class="signal__price"><span>${alert ? "경쟁사 가격 우위" : "내 상품 가격 우위"}</span><strong>${formatWon(gap)}</strong></span>
      </div>`;
  }

  function renderRows(product) {
    const stats = productStats(product);
    const source = activeView === "current"
      ? [stats.mine, ...stats.competitors].filter(Boolean)
      : product.references;

    refs.offerRows.innerHTML = source.map((offer, index) => {
      const mine = offer.role === "mine";
      const detailed=mine||offer.kind==='coupang-model';
      const current = activeView === "current";
      const price = current ? offer.finalPrice : offer.referencePrice;
      const breakdown = detailed ? priceBreakdown(offer) : null;
      const srp = detailed ? breakdown.srp : offer.displayPrice;
      const matchingDifference = mine ? breakdown.matchingDifference : null;
      const couponDiscount = detailed ? breakdown.couponDiscount : offer.couponDiscount;
      const checkout = detailed ? checkoutDiscounts(offer, couponDiscount) : { regular: null, instant: null, coupon: null, total: couponDiscount };
      const offerFinalPrice = current
        ? (mine ? publishedPrice(offer) : effectiveCompetitorPrice(offer, stats.mine))
        : null;
      const difference = current && !mine && Number.isFinite(offerFinalPrice) && Number.isFinite(stats.mineFinalPrice)
        ? offerFinalPrice - stats.mineFinalPrice
        : null;
      const best = current && !mine && offer === stats.competitorBest;
      const alert = current && !mine && difference < 0;
      const rowClass = mine ? (reviewRequired(offer) ? "is-mine is-card-review" : "is-mine") : alert ? "is-alert" : best ? "is-best" : "";
      const soldOut = current && isSoldOut(offer);
      const scheduledReference=offer.phaseState==='scheduled-reference';
      const statusClass = scheduledReference ? "stale" : current
        ? ((mine ? offerStatus(offer) === "현재가 직접 확인" : offer.alertEligible === true) && !soldOut ? "active" : "soldout")
        : "stale";
      const finalCell = scheduledReference
        ? `<strong class="price">${formatWon(offer.lastVerifiedFinalPrice??offer.finalPrice)}</strong><small class="price-checked-at">${escapeHtml(offer.lastVerifiedPriceCheckedAt||offer.priceCheckedAt||'')}</small>`
        : current
        ? `<strong class="price">${formatWon(mine?offerFinalPrice:cardReviewRequired(offer)?offer.preCardPrice:collectionReviewRequired(offer)?offer.lastVerifiedFinalPrice:offerFinalPrice)}</strong>${collectionReviewRequired(offer) ? `<small class="card-review-label">미확인 · 이전 가격 참고 ${escapeHtml(offer.lastVerifiedPriceCheckedAt||offer.priceCheckedAt||'')}</small>` : cardReviewRequired(offer) ? '<small class="card-review-label">카드 적용 전 금액 · 카드할인 재확인 필요</small>' : ""}`
        : `<span class="unknown">현재가 미확인</span><span class="conditional">참고 ${formatWon(price)}</span>`;
      const diffCell = mine
        ? `<span class="diff diff--base">${collectionReviewRequired(offer) ? "계산 제외" : "비교 기준"}</span>`
        : current
          ? (Number.isFinite(difference) ? `<span class="diff diff--${difference < 0 ? "bad" : "good"}">${formatDiff(difference)}</span>` : `<span class="unknown">${scheduledReference?'이번 회차 비교 제외':'기준가 미확인'}</span>`)
          : '<span class="unknown">계산 제외</span>';

      return `
        <tr class="${rowClass}" data-index="${index}">
          <td>
            <span class="seller">
              <span class="seller__mark">${escapeHtml(initials(offer.brand, mine))}</span>
              <span><strong>${escapeHtml(offer.seller)}</strong><small>${escapeHtml(offer.channel)} · ${escapeHtml(offer.priceCheckedAt||'확인 전')}${best ? " · 경쟁 최저" : ""}</small>${offer.note ? `<small>${escapeHtml(offer.note)}</small>` : ""}</span>
            </span>
          </td>
          <td data-label="상태"><span class="row-badge row-badge--${statusClass}">${escapeHtml(offerStatus(offer))}</span></td>
          <td data-label="가격 기준" class="cell-stack">
            <span><small>SRP</small>${mine ? (!Number.isFinite(srp) ? '<span class="unknown">SRP 미입력</span>' : formatWon(srp)) : '<span class="unknown">적용 대상 아님</span>'}</span>
            <span><small>표시가</small>${current && detailed ? formatWon(breakdown.basisPrice) : '<span class="unknown">—</span>'}</span>
            <span><small>매칭차액</small>${current && mine ? formatDiff(matchingDifference) : '<span class="unknown">—</span>'}</span>
          </td>
          <td data-label="할인 상세" class="cell-stack cell-stack--discount">
            <span><small>일반 쿠폰</small>${current && detailed ? checkoutDiscountText(checkout.regular, checkout.regularStatus) : '<span class="unknown">—</span>'}</span>
            <span><small>와우 즉시</small>${current && detailed ? checkoutDiscountText(checkout.instant, checkout.instantStatus) : '<span class="unknown">—</span>'}</span>
            <span><small>와우 쿠폰</small>${current && detailed ? checkoutDiscountText(checkout.coupon, checkout.couponStatus) : '<span class="unknown">—</span>'}</span>
            <span class="cell-stack__total"><small>합계</small>${current ? discountText(checkout.total) : '<span class="unknown">—</span>'}</span>
          </td>
          <td data-label="카드할인">${current ? cardDiscountText(offer) : '<span class="unknown">—</span>'}</td>
          <td data-label="최종 실구매가">${finalCell}</td>
          <td data-label="내 상품 대비">${diffCell}</td>
          <td data-label="신뢰도"><span class="confidence confidence--${confidenceClass(offer.confidence)}">${escapeHtml(offer.confidence)}</span></td>
          <td><button class="evidence-button" type="button" data-evidence-index="${index}" aria-label="${escapeHtml(offer.seller)} 가격 근거 보기" title="가격 근거 보기"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg></button></td>
        </tr>`;
    }).join("") + (!stats.competitors.length ? '<tr><td colspan="9" class="unknown">등록된 경쟁모델 없음 · 상품관리에서 쿠팡 경쟁모델을 추가해.</td></tr>' : '');
  }

  function renderDetail() {
    const product = activeProduct();
    const details = [...legacyProductDetails(product), "Item ID " + product.itemId];
    refs.productMeta.innerHTML = `<strong>${escapeHtml([data.meta.brand, product.nickname, product.mtm].filter(Boolean).join(" "))}</strong> · ${escapeHtml(details.join(" · "))}${renderSpecifications(product)}`;
    refs.referenceCount.textContent = product.references.length;
    document.querySelectorAll("[data-view]").forEach((button) => {
      button.classList.toggle("is-active", button.dataset.view === activeView);
    });
    renderSignal(product);
    renderRows(product);
  }

  function render() {
    renderHeader();
    renderCards(overviewProducts);
    renderDetail();
  }

  function openEvidence(index) {
    const product = activeProduct();
    const list = activeView === "current"
      ? [productStats(product).mine, ...productStats(product).competitors].filter(Boolean)
      : product.references;
    const offer = list[index];
    if (!offer) return;

    const mine = activeView === "current" && (offer.role === "mine" || offer.kind === "coupang-model");
    const breakdown = mine ? priceBreakdown(offer) : null;
    const displayPrice = mine
      ? (Number.isFinite(breakdown.srp) ? formatWon(breakdown.srp) : offer.kind==='coupang-model'?"적용 대상 아님":"SRP 미입력")
      : (Number.isFinite(offer.displayPrice) ? formatWon(offer.displayPrice) : "미확인");
    const finalValue = activeView === "current"
      ? (mine ? publishedPrice(offer) : effectiveCompetitorPrice(offer, productStats(product).mine))
      : offer.referencePrice;
    const providers = Array.isArray(offer.cardProviders) ? offer.cardProviders.filter(Boolean).join(', ') : '';
    refs.evidenceTitle.textContent = offer.seller;
    const priceCheckedAt = offer.priceCheckedAt || offer.checkedAt || "미확인";
    const accessCheckedAt = offer.availabilityCheckedAt || null;
    const checkout = mine ? checkoutDiscounts(offer, breakdown.couponDiscount) : null;
    const unparsedLabels={checkoutCouponDiscount:"일반 쿠폰",wowInstantDiscount:"와우 즉시",wowCouponDiscount:"와우 쿠폰"};
    const unparsed=mine&&Array.isArray(offer.checkoutUnparsedFields)
      ? offer.checkoutUnparsedFields.map(value=>unparsedLabels[value]||value).filter(Boolean) : [];
    const checkoutEvidence=mine&&Array.isArray(offer.checkoutDiscountEvidence)
      ? offer.checkoutDiscountEvidence.filter(Boolean) : [];
    refs.evidenceContent.innerHTML = `
      <div class="evidence__item"><span>MTM</span><strong>${escapeHtml(offer.model||product.mtm)}</strong></div>
      <div class="evidence__item"><span>채널·상태</span><strong>${escapeHtml(offer.channel)} · ${escapeHtml(offer.status)}</strong></div>
      <div class="evidence__item"><span>SRP</span><strong>${displayPrice}</strong></div>
      ${mine ? `<div class="evidence__item"><span>표시가</span><strong>${formatWon(breakdown.basisPrice)}</strong></div>
      <div class="evidence__item"><span>표시가 종류</span><strong>${escapeHtml(basisTypeText(offer.priceBasisType))}</strong></div>
      <div class="evidence__item"><span>매칭차액</span><strong>${formatDiff(breakdown.matchingDifference)}</strong></div>
      <div class="evidence__item"><span>일반 쿠폰할인</span><strong>${checkoutDiscountText(checkout.regular, checkout.regularStatus)}</strong></div>
      <div class="evidence__item"><span>와우 전용 즉시할인</span><strong>${checkoutDiscountText(checkout.instant, checkout.instantStatus)}</strong></div>
      <div class="evidence__item"><span>와우 전용 쿠폰할인</span><strong>${checkoutDiscountText(checkout.coupon, checkout.couponStatus)}</strong></div>
      <div class="evidence__item"><span>쿠폰할인 총금액</span><strong>${discountText(breakdown.couponDiscount)}</strong></div>
      ${offer.priceCalculationPolicy === 'product-page-v1' ? `<div class="evidence__item"><span>가격 기준</span><strong>상품 화면 가격 · 와우 쿠폰은 주문서 가격 비교로 표시</strong></div>${Number.isFinite(offer.checkoutPreCardItemPrice) ? `<div class="evidence__item"><span>주문서 할인 반영 상품금액 · 카드·배송비 제외</span><strong>${formatWon(offer.checkoutPreCardItemPrice)}</strong></div>` : ''}${Number.isFinite(offer.observedWowCouponDiscount) && ['excluded','unverified'].includes(offer.wowCouponTreatment) ? `<div class="evidence__item"><span>주문서 와우 쿠폰 · ${offer.wowCouponTreatment === 'excluded' ? '계산 제외' : '적용 여부 미확인'}</span><strong>${formatWon(offer.observedWowCouponDiscount)}</strong></div>` : ''}` : ''}
      <div class="evidence__item"><span>카드할인 전 가격</span><strong>${formatWon(breakdown.preCardPrice)}</strong></div>
      <div class="evidence__item"><span>카드할인 상태</span><strong>${escapeHtml(cardStatusText(offer.cardBenefitStatus))}</strong></div>
      <div class="evidence__item"><span>${isSoldOut(offer) ? "카드 혜택 · 조건" : "카드할인 금액"}</span><strong>${cardDiscountText(offer)}</strong></div>
      ${unparsed.length ? `<div class="evidence__item evidence__item--wide"><span>판독 실패 항목</span><p>${escapeHtml(unparsed.join(', '))}</p></div>` : ""}
      ${checkoutEvidence.length ? `<div class="evidence__item evidence__item--wide"><span>주문서 할인 근거</span><p>${checkoutEvidence.map(escapeHtml).join('<br>')}</p></div>` : ""}` : ""}
      <div class="evidence__item"><span>${activeView === "current" ? collectionReviewRequired(offer) ? "마지막 검증 가격 · 참고" : cardReviewRequired(offer) ? "카드 적용 전 금액 · 카드할인 재확인 필요" : "최종 실구매가" : "참고가격"}</span><strong>${formatWon(finalValue)}</strong></div>
      ${providers && !isSoldOut(offer) ? `<div class="evidence__item"><span>적용 카드사</span><strong>${escapeHtml(providers)}</strong></div>` : ""}
      ${offer.cardBenefitStatus === "captured" ? `<div class="evidence__item evidence__item--wide"><span>카드사별 전체 조건</span><strong>${escapeHtml(cardConditionText(offer))}</strong></div>` : ""}
      <div class="evidence__item"><span>신뢰도</span><strong>${escapeHtml(offer.confidence)} · ${escapeHtml(offer.confidenceText)}</strong></div>
      <div class="evidence__item"><span>가격 확인 시각</span><strong>${escapeHtml(priceCheckedAt)}${priceCheckedAt === "미확인" ? "" : " KST"}</strong></div>
      ${collectionReviewRequired(offer) ? `<div class="evidence__item"><span>최근 수집 오류</span><strong>${escapeHtml(collectionIssueText(offer))} · ${escapeHtml(offer.collectionAttemptedAt)} KST</strong></div>` : ""}
      ${accessCheckedAt ? `<div class="evidence__item"><span>최근 접근 시각</span><strong>${escapeHtml(accessCheckedAt)} KST</strong></div>` : ""}
      <div class="evidence__item evidence__item--wide"><span>가격 조건</span><p>${escapeHtml(offer.condition)}</p></div>
      ${!mine && offer.productTitle ? `<div class="evidence__item evidence__item--wide"><span>판매 상품명</span><p>${escapeHtml(offer.productTitle)}</p></div>` : ""}
      ${!mine && offer.priceLabel ? `<div class="evidence__item evidence__item--wide"><span>판매 행 가격·결제 근거</span><p>${escapeHtml(offer.priceLabel)}</p></div>` : ""}
      <div class="evidence__item evidence__item--wide"><span>확인 출처</span><p>${escapeHtml(offer.sourceType)}</p></div>`;
    refs.sourceLink.href = safeUrl(offer.url);
    refs.sourceLink.hidden = refs.sourceLink.href.endsWith("#");
    refs.evidenceDialog.showModal();
  }

  refs.productGrid.addEventListener("click", (event) => {
    const card = event.target.closest("[data-mtm]");
    if (!card) return;
    activeMtm = card.dataset.mtm;
    activeView = "current";
    history.replaceState(null, "", `#${encodeURIComponent(activeMtm)}`);
    render();
    if (matchMedia("(max-width: 880px)").matches) {
      $(".detail").scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });

  document.querySelectorAll("[data-view]").forEach((button) => {
    button.addEventListener("click", () => {
      activeView = button.dataset.view;
      renderDetail();
    });
  });

  refs.offerRows.addEventListener("click", (event) => {
    const button = event.target.closest("[data-evidence-index]");
    if (button) openEvidence(Number(button.dataset.evidenceIndex));
  });

  refs.exportExcel.addEventListener("click", exportCompetitorHistory);
  refs.historyDownload?.addEventListener("click", exportPriceHistory);
  $("#methodButton").addEventListener("click", () => refs.methodDialog.showModal());
  document.querySelectorAll("[data-close-modal]").forEach((button) => {
    button.addEventListener("click", () => button.closest("dialog").close());
  });
  document.querySelectorAll("dialog").forEach((dialog) => {
    dialog.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); });
  });

  render();
  watchForPublishedData();
  window.MarketPulse = { productStats, formatWon, exportMyProducts, getActiveMtm: () => activeMtm };
})();
