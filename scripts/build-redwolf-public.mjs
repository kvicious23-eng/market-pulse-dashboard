import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {discoverPublicBrands,readPublicSources} from './build-public-dashboard.mjs';

const escape = value => String(value).replace(/[&<>"']/g, char =>
  ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[char]);
const won = new Intl.NumberFormat('ko-KR');
const brandKey = brand => createHash('sha256').update(brand).digest('hex').slice(0, 16);
const modelId = ({brand, model}) => createHash('sha256').update(JSON.stringify([brand.toLowerCase(), model.toLowerCase()])).digest('hex').slice(0, 24);
const specificationLabels = {cpu: 'CPU', ram: 'RAM', ssd: 'SSD', gpu: 'GPU', os: '\uC6B4\uC601\uCCB4\uC81C'};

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

function isSoldOut(offer) {
  return offer.collectionStatus !== 'review-needed' &&
    (offer.status === '\uD488\uC808' || ['buy-now-button-not-found', 'buy-now-button-sold-out'].includes(offer.checkoutDiscountReason));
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
      const soldOut = isSoldOut(offers[0]);
      const price = showPrices && !soldOut ? finalPrice(offers[0]) : null;
      const listPrice = Number.isSafeInteger(offers[0].observedListPrice) && offers[0].observedListPrice > 0
        ? offers[0].observedListPrice : null;
      const nickname = typeof product.nickname === 'string' ? product.nickname.trim() : '';
      products.push({
        brand,
        model,
        ...(nickname && {nickname}),
        category: product.category?.trim() || '',
        url,
        ...(soldOut && {soldOut}),
        ...(Object.keys(specifications).length && {specifications}),
        ...(showPrices && {price, listPrice}),
      });
    }
  }
  return products.sort((a, b) => a.brand.localeCompare(b.brand, 'ko') || a.model.localeCompare(b.model, 'ko'));
}

function renderPrices({price, listPrice, soldOut}) {
  const list = Number.isSafeInteger(listPrice)
    ? '<span class="list-price">표시가 ' + won.format(listPrice) + '원</span>' : '';
  const result = soldOut
    ? '<span class="sold-out">일시품절 중</span>'
    : Number.isSafeInteger(price)
    ? '<span>최대 구매혜택가</span><strong>~' + won.format(price) + '원</strong>' : '';
  return list || result ? '<p class="price">' + list + result + '</p>' : '';
}

export function renderRedwolfCatalog(template, products, {trackViews = false} = {}) {
  const card = ({brand, nickname, model, category, specifications, price, listPrice, soldOut, url}) => `      <li>
        <a class="card" href="${trackViews ? "/go/" + modelId({brand, model}) : escape(url)}">
          <span class="brand" data-brand-key="${brandKey(brand)}">${escape(brand)}</span>
          ${nickname ? `<p class="nickname">${escape(nickname)}</p>` : ''}
          <h3>${escape(model)}</h3>
          ${category ? `<p class="category">${escape(category)}</p>` : ''}
          ${renderSpecifications(specifications)}
          ${renderPrices({price, listPrice, soldOut})}
          ${trackViews ? `<p class="model-views">&#45572;&#51201; &#51312;&#54924;&#49688; <strong data-model-views="${modelId({brand, model})}">&mdash;</strong></p>` : ''}
          <span class="action">쿠팡에서 보기 <span aria-hidden="true">↗</span></span>
        </a>
      </li>`;
  const purchasePrice = product => !product.soldOut && Number.isSafeInteger(product.price) ? product.price : Infinity;
  const priceOrder = [...products].sort((a, b) => purchasePrice(a) - purchasePrice(b));
  const listing = priceOrder.length
    ? `<ul class="cards">\n${priceOrder.map(card).join('\n')}\n    </ul>`
    : '<p class="empty">현재 공개된 상품이 없어요.</p>';
  const note = products.some(product => Number.isSafeInteger(product.price) || Number.isSafeInteger(product.listPrice))
    ? '<p class="pricing-note"><span class="guide-line">안내된 금액은 다를 수 있으니 카드 혜택과 결제 금액은</span><span class="guide-line"><span class="coupang-delivery"><img src="/coupang-logo.svg" width="307" height="70" alt="쿠팡">로켓배송에서</span> 직접 확인하세요</span></p>'
    : '';
  const shell = trackViews ? template : template
    .replace(/\s*<section class="visit-counts"[\s\S]*?<\/section>/, '')
    .replace(/\s*<script src="\/views\.js" defer><\/script>/, '');
  return shell.replace('<!-- catalog -->', () => listing).replace('<!-- pricing-note -->', () => note);
}

export function parseRedwolfBrandSource(slug,data,html) {
  if(typeof data!=='string'||typeof html!=='string')throw Error('Missing Redwolf published brand: '+slug);
  const dashboard=JSON.parse(data.replace(/^\s*window\.MARKET_DATA\s*=\s*/, '').replace(/;\s*$/, ''));
  const brand=dashboard.meta?.brand?.trim().toLowerCase().replace(/[^\p{L}\p{Nd}]+/gu,'-').replace(/^-+|-+$/g,'');
  if(brand!==slug||!Array.isArray(dashboard.products))throw Error('Redwolf source brand mismatch: '+slug);
  const color=html.match(/data-brand-color="(#[a-f\d]{6})"/i)?.[1];
  return {dashboard,color};
}
export async function buildRedwolfCatalog(output, {trackViews = false, published = false} = {}) {
  const root = new URL('../brand/', import.meta.url);
  const assets = new URL('../redwolf/', import.meta.url);
  const config = JSON.parse(await fs.readFile(new URL('../config/redwolf-public.json', import.meta.url), 'utf8'));
  if (typeof config.showPrices !== 'boolean') throw Error('Explicit Redwolf price visibility required');
  const brands=await discoverPublicBrands(root);
  // A deploy builds from a stable, actually published Pages snapshot, not
  // whatever data happens to be at the branch tip. Local/PR builds remain offline.
  const live=published?await readPublicSources(fetch,brands):null;
  const sources = await Promise.all(brands.map(async slug => {
    const folder = new URL(encodeURIComponent(slug) + '/', root);
    const [data, html] = live ? [live.get('brand/'+slug+'/market-data.js'),live.get('brand/'+slug+'/index.html')] : await Promise.all([
      fs.readFile(new URL('market-data.js', folder), 'utf8'),
      fs.readFile(new URL('index.html', folder), 'utf8'),
    ]);
    return parseRedwolfBrandSource(slug,data,html);
  }));
  const products = collectRedwolfProducts(sources.map(source => source.dashboard), config);
  const brandStyles = sources.filter(source => source.color).map(({dashboard, color}) => {
    const key = brandKey(dashboard.meta.brand.trim());
    return '.brand[data-brand-key="' + key + '"] { color: ' + color +
      '; color: color-mix(in srgb, ' + color + ' 82%, #17243a); }';
  });
  const template = await fs.readFile(new URL('index.html', assets), 'utf8');
  await fs.mkdir(output, {recursive: true});
  if ((await fs.readdir(output)).length) throw Error('Redwolf output directory must be empty');
  await fs.writeFile(path.join(output, 'index.html'), renderRedwolfCatalog(template, products, {trackViews}));
  const styles = await fs.readFile(new URL('catalog.css', assets), 'utf8');
  await fs.writeFile(path.join(output, 'catalog.css'), styles + '\n' + brandStyles.join('\n') + '\n');
  await fs.copyFile(new URL('young4ty-squad.webp', assets), path.join(output, 'young4ty-squad.webp'));
  await fs.copyFile(new URL('coupang-logo.svg', assets), path.join(output, 'coupang-logo.svg'));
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
    "  Content-Security-Policy: default-src 'none'; style-src 'self'; img-src 'self'; script-src 'self'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'",
    '',
  ].join('\n'));
  console.log('Redwolf public products: ' + products.length);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const output = process.argv[2];
  if (!output) throw Error('Explicit empty Redwolf output directory required');
  await buildRedwolfCatalog(output, {trackViews: process.env.REDWOLF_VIEWS_ENABLED === 'true', published: process.env.REDWOLF_PUBLISHED_SOURCE === 'true'});
}
