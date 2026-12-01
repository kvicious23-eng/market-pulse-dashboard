import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {spawnSync} from 'node:child_process';

const project = 'redwolfcorp';
const branch = 'main';
const origin = 'https://redwolfcorp.pages.dev/';
const marker = 'MARKET_PULSE_REDWOLF_CATALOG';
const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
const token = process.env.CLOUDFLARE_API_TOKEN;
const directory = process.argv[2];
if (!/^[a-f\d]{32}$/.test(accountId ?? '') || !token || !directory) {
  throw Error('Cloudflare Pages configuration and Redwolf output directory are required');
}

const trackViews = process.env.REDWOLF_VIEWS_ENABLED === 'true';
const assetFiles = trackViews ? ['index.html', 'catalog.css', 'views.js'] : ['index.html', 'catalog.css'];
const files = [...assetFiles, '_headers', ...(trackViews ? ['_worker.js'] : [])];
const entries = await fs.readdir(directory, {withFileTypes: true});
if (entries.length !== files.length || entries.some(entry => !entry.isFile() || !files.includes(entry.name))) {
  throw Error('Redwolf upload contains unexpected files');
}
const assets = await Promise.all(assetFiles.map(async file =>
  [file === 'index.html' ? '' : file, await fs.readFile(path.join(directory, file), 'utf8')]));

const accountApi = 'https://api.cloudflare.com/client/v4/accounts/' + accountId;
const endpoint = accountApi + '/pages/projects';
const revision = trackViews ? (await fs.readFile(path.join(directory, '_worker.js'), 'utf8')).match(/^const revision = "([a-f\d]{64})";/)?.[1] : null;
if (trackViews && !revision) throw Error('Missing Redwolf view worker revision');
async function request(url, method, body, apiToken = token) {
  const response = await fetch(url, {
    method,
    headers: {Authorization: 'Bearer ' + apiToken, 'Content-Type': 'application/json'},
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(20_000),
  });
  return {status: response.status, data: await response.json()};
}

async function matchesPublishedSite() {
  try {
    const matches = await Promise.all(assets.map(async ([file, source]) => {
      const url = new URL(file, origin);
      url.searchParams.set('verify', String(Date.now()));
      const response = await fetch(url, {redirect: 'manual', cache: 'no-store', signal: AbortSignal.timeout(12_000)});
      return response.ok && await response.text() === source;
    }));
    if (!matches.every(Boolean)) return false;
    if (!trackViews) return true;
    const stats = await fetch(new URL('/api/catalog-views', origin), {cache: 'no-store', signal: AbortSignal.timeout(12_000)});
    return stats.ok && (await stats.json()).version === revision;
  } catch { return false; }
}

let result = await request(endpoint + '/' + project, 'GET');
if (result.status === 404) {
  result = await request(endpoint, 'POST', {
    name: project,
    production_branch: branch,
    deployment_configs: {production: {env_vars: {[marker]: {type: 'plain_text', value: project}}}},
  });
}
if (!result.data.success) {
  const codes = (result.data.errors ?? []).map(error => error.code).join(',');
  throw Error('Cloudflare project ' + project + ' is unavailable (HTTP ' + result.status + ', codes ' + codes + ')');
}
const owned = result.data.result;
if (owned.name !== project || owned.subdomain !== project + '.pages.dev' || owned.source ||
    owned.production_branch !== branch || owned.deployment_configs?.production?.env_vars?.[marker]?.value !== project) {
  const details = {
    requested: project + '.pages.dev',
    assigned: owned.subdomain,
    productionBranch: owned.production_branch,
    source: owned.source?.type ?? null,
    marked: owned.deployment_configs?.production?.env_vars?.[marker]?.value === project,
    createdOn: owned.created_on,
  };
  throw Error('Unexpected Cloudflare project metadata: ' + JSON.stringify(details));
}
async function configureDatabase() {
  const name = 'redwolf-catalog-views';
  const d1Token = process.env.CLOUDFLARE_D1_API_TOKEN;
  const endpoint = accountApi + '/d1/database';
  const found = await request(endpoint + '?name=' + name, 'GET', undefined, d1Token);
  if (!found.data.success) throw Error('Cannot list Redwolf D1 database (HTTP ' + found.status + '; requires D1 Read or Write)');
  let database = found.data.result.find(entry => entry.name === name);
  if (!database) {
    const created = await request(endpoint, 'POST', {name}, d1Token);
    if (!created.data.success) throw Error('Cannot create Redwolf D1 database (HTTP ' + created.status + '; requires D1 Write)');
    database = created.data.result;
  }
  const schema = await request(endpoint + '/' + database.uuid + '/query', 'POST', {
    sql: 'CREATE TABLE IF NOT EXISTS views (key TEXT PRIMARY KEY, count INTEGER NOT NULL)',
  }, d1Token);
  if (!schema.data.success || schema.data.result?.[0]?.success !== true) throw Error('Cannot initialize Redwolf D1 database (HTTP ' + schema.status + '; requires D1 Write)');
  return database.uuid;
}

if (await matchesPublishedSite()) {
  console.log('Redwolf public site already matches ' + origin);
} else {
  const databaseId = trackViews ? await configureDatabase() : null;
  const temp = await fs.mkdtemp(path.join(os.tmpdir(), 'redwolf-wrangler-'));
  try {
    const config = path.join(temp, 'wrangler.json');
    if (trackViews) await fs.writeFile(config, JSON.stringify({
      name: project,
      compatibility_date: '2026-12-01',
      pages_build_output_dir: path.resolve(directory),
      d1_databases: [{binding: 'VIEWS', database_name: 'redwolf-catalog-views', database_id: databaseId}],
    }));
    const deploy = spawnSync('npx', ['--no-install', 'wrangler', 'pages', 'deploy', path.resolve(directory),
      ...(trackViews ? ['--config', config] : []), '--project-name=' + project, '--branch=' + branch, '--commit-dirty=true'], {stdio: 'inherit'});
    if (deploy.error || deploy.status !== 0) throw Error('Redwolf Cloudflare upload failed');
  } finally {
    await fs.rm(temp, {recursive: true, force: true});
  }
  let verified = false;
  for (let attempt = 0; attempt < 12; attempt++) {
    async function configureDatabase() {
  const name = 'redwolf-catalog-views';
  const d1Token = process.env.CLOUDFLARE_D1_API_TOKEN;
  const endpoint = accountApi + '/d1/database';
  const found = await request(endpoint + '?name=' + name, 'GET', undefined, d1Token);
  if (!found.data.success) throw Error('Cannot list Redwolf D1 database (HTTP ' + found.status + '; requires D1 Read or Write)');
  let database = found.data.result.find(entry => entry.name === name);
  if (!database) {
    const created = await request(endpoint, 'POST', {name}, d1Token);
    if (!created.data.success) throw Error('Cannot create Redwolf D1 database (HTTP ' + created.status + '; requires D1 Write)');
    database = created.data.result;
  }
  const schema = await request(endpoint + '/' + database.uuid + '/query', 'POST', {
    sql: 'CREATE TABLE IF NOT EXISTS views (key TEXT PRIMARY KEY, count INTEGER NOT NULL)',
  }, d1Token);
  if (!schema.data.success || schema.data.result?.[0]?.success !== true) throw Error('Cannot initialize Redwolf D1 database (HTTP ' + schema.status + '; requires D1 Write)');
  return database.uuid;
}

if (await matchesPublishedSite()) { verified = true; break; }
    await new Promise(resolve => setTimeout(resolve, 5000));
  }
  if (!verified) throw Error('Redwolf Pages production address did not return the deployed HTML and stylesheet');
  console.log('Redwolf public site verified at ' + origin);
}
