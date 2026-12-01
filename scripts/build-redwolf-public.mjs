import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {discoverPublicBrands} from './build-public-dashboard.mjs';

const escape = value => String(value).replace(/[&<>"']/g, char =>
  ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[char]);
const won = new Intl.NumberFormat('ko-KR');
const modelId = ({brand, model}) => createHash('sha256').update(JSON.stringify([brand.toLowerCase(), model.toLowerCase()])).digest('hex').slice(0, 24);
const specificationLabels = {cpu: 'CPU', ram: 'RAM', gpu: 'GPU', screen: '\uD654\uBA74 \uC0AC\uC591', os: '\uC6B4\uC601\uCCB4\uC81C'};

function productSpecifications(values) {
  return Object.fromEntries(Object.keys(specificationLabels)
    .map(key => [key, values?.[key]])
    .filter(([, value]) => typeof value === 'string' && value.trim())
    .map(([key, value]) => [key, value.trim()]));
}

function renderSpecifications(specifications = {}) {
  const entries = Object.entries(specifications);
  return entries.length ? '<dl class="product-specifications">' +
    entries.map(([key, value]) => '<div><dt>' + escape(specificationLabels[key]) + '</dt><dd>' + escape(value) + '</dd></div>').join('') +
    '</dl>' : '';
}

function productUrl(product, link) {
  let url;
  try { url = new URL(link); } catch { return null; }
  if (url.protocol !== 'https:' || url.port || url.username || url.password ||
      !['www.coupang.com', 'coupang.com'].includes(url.hostname)) return null;
  const ids = ['productId', 'itemId', 'vendorItemId'].map(key => String(product[key] ?? ''));
  const [productId, itemId, vendorItemId] = ids;
  if (!ids.every(id => /^\d+$/.test(id)) || url.pathname !== '/vp/products/' + productId ||
      url.searchParams.get('itemId') !== itemId || url.searchParams.get('vendorItemId') !== vendorItemId) return null;
  const canonical = new URL('/vp/products/' + productId, 'https://www.coupang.com');
  canonical.search = new URLSearchParams({itemId, vendorItemId});
  return canonical.href;
}

function finalPrice(offer) {
  if (offer.alertEligible !== true || offer.publishedPriceBasis !== 'final' ||
      offer.checkoutDiscountStatus !== 'captured' ||
      !['captured', 'none'].includes(offer.cardBenefitStatus)) return null;
  const {finalPrice: total, preCardPrice, cardDiscount} = offer;
  if (![total, preCardPrice, cardDiscount].every(Number.isSafeInteger) ||
      total <= 0 || cardDiscount < 0 || preCardPrice - cardDiscount !== total ||
      (offer.cardBenefitStatus === 'none' && cardDiscount !== 0)) return null;
  return total;
}

export function collectRedwolfProducts(dashboards, {showPrices}) {
  const products = [];
  for (const dashboard of dashboards) {
    const brand = dashboard.meta?.brand?.trim();
    if (!brand || !Array.isArray(dashboard.products)) throw Error('Invalid brand dashboard for Redwolf');
    for (const product of dashboard.products) {
      if (product.redwolfPublic !== true) continue;
      const model = product.mtm?.trim();
      const offers = product.offers?.filter(offer => offer.role === 'mine') ?? [];
      const url = offers.length === 1 && productUrl(product, offers[0].url);
      if (!model || !url) {
        console.warn('Skipped a selected Redwolf item with no matching managed Coupang URL or model.');
        continue;
      }
      const specifications = productSpecifications(product.specifications);
      const price = showPrices ? finalPrice(offers[0]) : null;
      products.push({
        brand,
        model,
        category: product.category?.trim() || '',
        url,
        ...(Object.keys(specifications).length && {specifications}),
        ...(showPrices && {price, cardDiscountApplied: price !== null && offers[0].cardDiscount > 0}),
      });
    }
  }
  return products.sort((a, b) => a.brand.localeCompare(b.brand, 'ko') || a.model.localeCompare(b.model, 'ko'));
}

export function renderRedwolfCatalog(template, products, {trackViews = false} = {}) {
  const card = ({brand, model, category, specifications, price, cardDiscountApplied, url}) => `      <li>
        <a class="card" href="${trackViews ? "/go/" + modelId({brand, model}) : escape(url)}">
          <span class="brand">${escape(brand)}</span>
          <h3>${escape(model)}</h3>
          ${category ? `<p class="category">${escape(category)}</p>` : ''}
          ${renderSpecifications(specifications)}
          ${Number.isSafeInteger(price) ? `<p class="price"><span>${cardDiscountApplied ? '카드 혜택 반영 최종가' : '최종가'}</span><strong>${won.format(price)}원</strong></p>` : ''}
          ${trackViews ? `<p class="model-views">&#45572;&#51201; &#51312;&#54924;&#49688; <strong data-model-views="${modelId({brand, model})}">&mdash;</strong></p>` : ''}
          <span class="action">쿠팡에서 보기 <span aria-hidden="true">↗</span></span>
        </a>
      </li>`;
  const listing = products.length
    ? `<ul class="cards">\n${products.map(card).join('\n')}\n    </ul>`
    : '<p class="empty">현재 공개된 상품이 없어요.</p>';
  const note = products.some(product => Number.isSafeInteger(product.price))
    ? '<p class="pricing-note">표시 가격은 수집 시점 기준이에요. 카드 혜택과 결제 금액은 쿠팡에서 확인해 주세요.</p>'
    : '';
  const shell = trackViews ? template : template
    .replace(/\s*<section class="visit-counts"[\s\S]*?<\/section>/, '')
    .replace(/\s*<script src="\/views\.js" defer><\/script>/, '');
  return shell.replace('<!-- catalog -->', () => listing).replace('<!-- pricing-note -->', () => note);
}

export async function buildRedwolfCatalog(output, {trackViews = false} = {}) {
  const root = new URL('../brand/', import.meta.url);
  const assets = new URL('../redwolf/', import.meta.url);
  const config = JSON.parse(await fs.readFile(new URL('../config/redwolf-public.json', import.meta.url), 'utf8'));
  if (typeof config.showPrices !== 'boolean') throw Error('Explicit Redwolf price visibility required');
  const dashboards = await Promise.all((await discoverPublicBrands(root)).map(async brand => {
    const source = await fs.readFile(new URL(encodeURIComponent(brand) + '/market-data.js', root), 'utf8');
    return JSON.parse(source.replace(/^\s*window\.MARKET_DATA\s*=\s*/, '').replace(/;\s*$/, ''));
  }));
  const products = collectRedwolfProducts(dashboards, config);
  const template = await fs.readFile(new URL('index.html', assets), 'utf8');
  await fs.mkdir(output, {recursive: true});
  if ((await fs.readdir(output)).length) throw Error('Redwolf output directory must be empty');
  await fs.writeFile(path.join(output, 'index.html'), renderRedwolfCatalog(template, products, {trackViews}));
  await fs.copyFile(new URL('catalog.css', assets), path.join(output, 'catalog.css'));
  if (trackViews) {
    await fs.copyFile(new URL('views.js', assets), path.join(output, 'views.js'));
    const worker = await fs.readFile(new URL('view-worker.js', assets), 'utf8');
    const routes = JSON.stringify(Object.fromEntries(products.map(product => [modelId(product), product.url])));
    const revision = createHash('sha256').update(worker).update(routes).digest('hex');
    await fs.writeFile(path.join(output, '_worker.js'), 'const revision = ' + JSON.stringify(revision) +
      ';\nconst destinations = ' + routes + ';\n' + worker);
  }
  await fs.writeFile(path.join(output, '_headers'), [
    '/*',
    '  Cache-Control: no-cache',
    '  X-Content-Type-Options: nosniff',
    '  Referrer-Policy: no-referrer',
    "  Content-Security-Policy: default-src 'none'; style-src 'self'; script-src 'self'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'",
    '',
  ].join('\n'));
  console.log('Redwolf public products: ' + products.length);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const output = process.argv[2];
  if (!output) throw Error('Explicit empty Redwolf output directory required');
  await buildRedwolfCatalog(output, {trackViews: process.env.REDWOLF_VIEWS_ENABLED === 'true'});
}
