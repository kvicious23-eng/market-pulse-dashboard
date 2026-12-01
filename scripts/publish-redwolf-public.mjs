import fs from 'node:fs/promises';
import path from 'node:path';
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

const files = ['index.html', 'catalog.css', '_headers'];
const entries = await fs.readdir(directory, {withFileTypes: true});
if (entries.length !== files.length || entries.some(entry => !entry.isFile() || !files.includes(entry.name))) {
  throw Error('Redwolf upload contains unexpected files');
}
const assets = await Promise.all(files.slice(0, 2).map(async file =>
  [file === 'index.html' ? '' : file, await fs.readFile(path.join(directory, file), 'utf8')]));

const endpoint = 'https://api.cloudflare.com/client/v4/accounts/' + accountId + '/pages/projects';
async function request(url, method, body) {
  const response = await fetch(url, {
    method,
    headers: {Authorization: 'Bearer ' + token, 'Content-Type': 'application/json'},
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
    return matches.every(Boolean);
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
if (await matchesPublishedSite()) {
  console.log('Redwolf public site already matches ' + origin);
} else {
  const deploy = spawnSync('npx', ['--no-install', 'wrangler', 'pages', 'deploy', directory,
    '--project-name=' + project, '--branch=' + branch, '--commit-dirty=true'], {stdio: 'inherit'});
  if (deploy.error || deploy.status !== 0) throw Error('Redwolf Cloudflare upload failed');
  let verified = false;
  for (let attempt = 0; attempt < 12; attempt++) {
    if (await matchesPublishedSite()) { verified = true; break; }
    await new Promise(resolve => setTimeout(resolve, 5000));
  }
  if (!verified) throw Error('Redwolf Pages production address did not return the deployed HTML and stylesheet');
  console.log('Redwolf public site verified at ' + origin);
}
