import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import vm from 'node:vm';
import {collectRedwolfProducts, renderRedwolfCatalog, parseRedwolfBrandSource} from './build-redwolf-public.mjs';
const fixtureData='window.MARKET_DATA = '+JSON.stringify({meta:{brand:'Test Brand'},products:[]})+';';
assert.equal(parseRedwolfBrandSource('test-brand',fixtureData,'data-brand-color="#123456"').color,'#123456');
assert.throws(()=>parseRedwolfBrandSource('wrong-brand',fixtureData,''),/brand mismatch/);
assert.throws(()=>parseRedwolfBrandSource('test-brand',undefined,''),/Missing Redwolf published brand/);

const offer = {
  role: 'mine',
  url: 'https://www.coupang.com/vp/products/100?itemId=200&vendorItemId=300&tracking=private',
  alertEligible: true,
  publishedPriceBasis: 'final',
  checkoutDiscountStatus: 'captured',
  cardBenefitStatus: 'captured',
  cardDiscount: 50_000,
  observedListPrice: 700_000,
  preCardPrice: 650_000,
  finalPrice: 600_000,
};
const product = {
  redwolfPublic: true,
  productId: '100',
  itemId: '200',
  vendorItemId: '300',
  mtm: 'Model <Zoom>',
  nickname: '  HP & Gear  ',
  category: 'Notebook',
  offers: [offer, {...offer, role: 'competitor', finalPrice: 1}],
  supplierMetrics: {stock: 78942, sku: 'private-sku'},
  history: {price: 9876543},
};
const dashboards = products => [{meta: {brand: 'Example'}, products}];
const template = await fs.readFile(new URL('../redwolf/index.html', import.meta.url), 'utf8');
const includePrices = {showPrices: true};
const current = collectRedwolfProducts(dashboards([product, {...product, redwolfPublic: 'true'}, {...product, redwolfPublic: false}]), includePrices);
assert.deepEqual(current, [{
  brand: 'Example',
  model: 'Model <Zoom>',
  nickname: 'HP & Gear',
  category: 'Notebook',
  url: 'https://www.coupang.com/vp/products/100?itemId=200&vendorItemId=300',
  price: 600_000,
  listPrice: 700_000,
}]);
const html = renderRedwolfCatalog(template, current, {trackViews: true});
const staticHtml = renderRedwolfCatalog(template, current);
assert(!staticHtml.includes('data-catalog-views') && !staticHtml.includes('/views.js'));
assert(staticHtml.includes(current[0].url.replace('&', '&amp;')));
assert.match(html, /<header\b[\s\S]*?<p class="link-guide">[\s\S]*?<\/p>\s*<p class="pricing-note">[\s\S]*?<\/p>\s*<\/div>\s*<\/header>/);
const introCopy = html.match(/<p class="link-guide">([\s\S]*?)<\/p>/)[1];
const priceCopy = html.match(/<p class="pricing-note">([\s\S]*?)<\/p>/)[1];
assert.match(introCopy, /src="\/coupang-logo\.svg"[^>]*>\uB85C\uCF13\uBC30\uC1A1\uC5D0\uC11C<\/span><\/span>\s*<span class="guide-line guide-connection">/);
assert.match(introCopy, /\uC5F0\uACB0\uB429\uB2C8\uB2E4 \(\uC548\uC804\uD55C \uB9C1\uD06C\uC785\uB2C8\uB2E4\u{1F44C}\)<\/span>/u);
assert.match(priceCopy, /\uAE08\uC561\uC740<\/span><span class="guide-line"><span class="coupang-delivery"><img src="\/coupang-logo\.svg"[^>]*>\uB85C\uCF13\uBC30\uC1A1\uC5D0\uC11C<\/span> \uC9C1\uC811 \uD655\uC778\uD558\uC138\uC694/);
assert.doesNotMatch(introCopy.replace(/<[^>]*>/g, '') + priceCopy.replace(/<[^>]*>/g, ''), /\./);
assert.doesNotMatch(html.match(/<footer\b[\s\S]*?<\/footer>/)[0], /pricing-note/);
assert.match(html, /600,000원/);
assert.match(html, /data-brand-key="[^"]+">Example<\/span>\s*<p class="nickname">HP &amp; Gear<\/p>\s*<h3>Model &lt;Zoom&gt;<\/h3>/);
assert.match(html, /class="list-price">\uD45C\uC2DC\uAC00 700,000\uC6D0<\/span><span>\uCD5C\uB300 \uAD6C\uB9E4\uD61C\uD0DD\uAC00<\/span>/);
assert.match(html, /class="social-icon social-icon--instagram"[\s\S]+class="social-icon social-icon--youtube"/);
assert.match(html, /<a class="card" href="\/go\/[a-f\d]{24}">/);
assert.doesNotMatch(html, /78942|private|tracking|9876543|supplier|stock|inventory/i);
const noPrices = collectRedwolfProducts(dashboards([product]), {showPrices: false});
assert.equal(Object.hasOwn(noPrices[0], 'price'), false);
assert.equal(Object.hasOwn(noPrices[0], 'listPrice'), false);
assert.doesNotMatch(renderRedwolfCatalog(template, noPrices), /class="list-price"/);
assert.equal(Object.hasOwn(noPrices[0], 'listPrice'), false);
assert.doesNotMatch(renderRedwolfCatalog(template, noPrices), /600,000원|표시 가격/);
for (const fields of [{publishedPriceBasis: 'last-verified'}, {publishedPriceBasis: 'pre-card'},
  {alertEligible: false}, {cardBenefitStatus: 'review-needed'}, {finalPrice: 640_000}]) {
  const modified = {...product, offers: [{...offer, ...fields}]};
  assert.equal(collectRedwolfProducts(dashboards([modified]), includePrices)[0].price, null);
}
assert.equal(collectRedwolfProducts(dashboards([{...product, offers: [
  {...offer, cardBenefitStatus: 'none', cardDiscount: 0, finalPrice: 650_000},
]}]), includePrices)[0].price, 650_000);
for (const url of ['https://example.com/', offer.url.replace('vendorItemId=300', 'vendorItemId=999'),
  'javascript:alert(1)']) {
  assert.deepEqual(collectRedwolfProducts(dashboards([{...product, offers: [{...offer, url}]}]), includePrices), []);
}
assert.match(renderRedwolfCatalog(template, []), /현재 공개된 상품이 없어요/);
console.log('Redwolf selection, verified card pricing, price-off mode, link validation, HTML escaping, and data minimization passed.');

const withSpecs = collectRedwolfProducts(dashboards([{...product, specifications: {
  cpu: ' Ryzen 7 ', ram: '16 GB', ssd: ' 512 GB ', gpu: ' <graphics> ', screen: '14 inch', os: 'Windows 11', skuId: 'private-sku',
}}]), includePrices);
assert.deepEqual(withSpecs[0].specifications, {cpu: 'Ryzen 7', ram: '16 GB', ssd: '512 GB', gpu: '<graphics>', os: 'Windows 11'});
const specsHtml = renderRedwolfCatalog(template, withSpecs);
assert.match(specsHtml, /<dt>CPU<\/dt><dd>Ryzen 7<\/dd>/);
assert.match(specsHtml, /<dt>GPU<\/dt><dd>&lt;graphics&gt;<\/dd>/);
assert.match(specsHtml, /<dd>Windows 11<\/dd>/);
assert.match(specsHtml, /<dt>CPU<\/dt>[\s\S]*?<dt>RAM<\/dt>[\s\S]*?<dt>SSD<\/dt>[\s\S]*?<dt>GPU<\/dt>[\s\S]*?Windows 11/);
assert.doesNotMatch(specsHtml, /private-sku|<graphics>|14 inch/);
assert.doesNotMatch(renderRedwolfCatalog(template, current), /class="product-specifications"/);

const withoutCardDiscount = collectRedwolfProducts(dashboards([{...product, offers: [
  {...offer, cardBenefitStatus: 'none', cardDiscount: 0, finalPrice: 650_000},
]}]), includePrices);
const discountLabel = '\uCD5C\uB300 \uAD6C\uB9E4\uD61C\uD0DD\uAC00';
assert.match(html, new RegExp('<span>' + discountLabel + '</span>'));
const noDiscountHtml = renderRedwolfCatalog(template, withoutCardDiscount);
assert.match(noDiscountHtml, new RegExp("<span>" + discountLabel + "</span><strong>~650,000"));
assert.doesNotMatch(noDiscountHtml, />최종가</);

const id = html.match(/href="\/go\/([a-f\d]{24})"/)[1];
assert.match(html, new RegExp('data-model-views="' + id + '"'));
for (const period of ['today', 'month', 'total']) assert(html.includes('data-catalog-views="' + period + '"'));

const workerSource = await fs.readFile(new URL('../redwolf/view-worker.js', import.meta.url), 'utf8');
const worker = (await import('data:text/javascript;base64,' + Buffer.from(
  'const revision = "test"; const destinations = ' + JSON.stringify({[id]: current[0].url}) + ';\n' + workerSource
).toString('base64'))).default;
const counters = new Map();
const VIEWS = {
  prepare: sql => ({bind: (...keys) => ({
    async run() { counters.set(keys[0], (counters.get(keys[0]) ?? 0) + 1); },
    async all() {
      assert.match(sql, /^SELECT/);
      return {results: keys.filter(key => counters.has(key)).map(key => ({key, count: counters.get(key)}))};
    },
    sql,
  })}),
  batch: statements => Promise.all(statements.map(statement => statement.sql.startsWith('SELECT') ? statement.all() : statement.run())),
};
const call = (pathname, init, env = {VIEWS}) => worker.fetch(new Request('https://redwolfcorp.pages.dev' + pathname, init), env);
const stats = '/api/catalog-views';
const visit = {method: 'POST', headers: {'Sec-Fetch-Site': 'same-origin'}};
assert.equal((await (await call(stats)).json()).total, 0);
assert.equal((await call(stats, {method: 'POST'})).status, 403);
for (let i = 0; i < 2; i++) await call(stats, visit);
const before = await (await call(stats)).json();
assert.deepEqual([before.today, before.month, before.total, before.models[id]], [2, 2, 2, 0]);
const link = '/go/' + id;
assert.equal((await call(link, {method: 'HEAD'})).status, 302);
assert.equal((await call(link, {headers: {'Sec-Purpose': 'prefetch'}})).status, 302);
const opened = await call(link);
assert.equal(opened.status, 302);
assert.equal(opened.headers.get('Location'), current[0].url);
assert.equal((await (await call(stats)).json()).models[id], 1);
assert.equal((await call('/go/' + '0'.repeat(24))).status, 404);
assert.equal((await call(link, undefined, {})).status, 302);

const soldOutOffer = {...offer, status: '\uD488\uC808', checkoutDiscountReason: 'buy-now-button-not-found'};
const soldOutProducts = collectRedwolfProducts(dashboards([{...product, offers: [soldOutOffer]}]), includePrices);
assert.equal(soldOutProducts[0].soldOut, true);
assert.equal(soldOutProducts[0].price, null);
const soldOutHtml = renderRedwolfCatalog(template, soldOutProducts);
assert.match(soldOutHtml, /class="sold-out">\uC77C\uC2DC\uD488\uC808 \uC911<\/span>/);
assert.match(soldOutHtml, /class="list-price">[^<]*700,000[^<]*<\/span><span class="sold-out">/);
assert.doesNotMatch(soldOutHtml, /<strong>~600,000/);
const reviewProducts = collectRedwolfProducts(dashboards([{...product, offers: [
  {...soldOutOffer, collectionStatus: 'review-needed', alertEligible: false},
]}]), includePrices);
assert.doesNotMatch(renderRedwolfCatalog(template, reviewProducts), /class="sold-out"/);
assert.match(html, /class="hero-title-brand"><img[^>]+src="\/young4ty-squad\.webp"[^>]*>Young4ty Squad<\/span>\s*<span class="hero-title-guide">SNS /);

const rankingProducts = [
  {...current[0], model: 'Sold Out', price: null, soldOut: true},
  {...current[0], model: 'High Price', price: 900_000},
  {...current[0], model: 'Unknown Price', price: null},
  {...current[0], model: 'Low Price', price: 500_000},
  {...current[0], model: 'Middle Price', price: 700_000},
];
const sortedHtml = renderRedwolfCatalog(template, rankingProducts, {trackViews: true});
const rankedCards = [...sortedHtml.matchAll(/<h3>([^<]+)<\/h3>[\s\S]*?data-model-views="([^"]+)"/g)]
  .map(([, model, id]) => {
    const field = {dataset: {modelViews: id}};
    return {model, field, querySelector: () => field};
  });
const priceOrder = ['Low Price', 'Middle Price', 'High Price', 'Sold Out', 'Unknown Price'];
assert.deepEqual(rankedCards.map(card => card.model), priceOrder);
const staticOrder = [...renderRedwolfCatalog(template, rankingProducts).matchAll(/<h3>([^<]+)<\/h3>/g)]
  .map(([, model]) => model);
assert.deepEqual(staticOrder, priceOrder);
const viewsScript = await fs.readFile(new URL("../redwolf/views.js", import.meta.url), "utf8");
const byModel = {"Low Price": 2, "Middle Price": 1, "High Price": 2, "Sold Out": 3, "Unknown Price": 2};
const counts = {models: Object.fromEntries(rankedCards.map(card => [card.field.dataset.modelViews, byModel[card.model]]))};
const list = {children: rankedCards, append(...cards) { this.children = cards; }};
const requests = [];
const document = {
  querySelector: () => list,
  querySelectorAll: selector => selector === "[data-model-views]" ? rankedCards.map(card => card.field) : [],
};
await vm.runInNewContext(viewsScript, {document, fetch: async (_url, options) => {
  requests.push(options.method ?? "GET");
  return options.method === "POST" ? {ok: false} : {ok: true, json: async () => counts};
}});
assert.deepEqual(requests, ["POST", "GET"]);
assert.deepEqual(Array.from(list.children, card => card.model), ["Sold Out", "Low Price", "High Price", "Unknown Price", "Middle Price"]);
assert.equal(rankedCards[0].field.textContent, "2");
console.log("Redwolf ranks by descending views, then displayed price, with a read-only counter fallback.");
