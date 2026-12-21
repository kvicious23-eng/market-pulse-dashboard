import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {discoverPublicBrands} from './build-public-dashboard.mjs';

const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
const origin = 'https://kvicious23-eng.github.io/market-pulse-dashboard/';
const known = new Set(['deployment_failed','deployment_content_failed','deployment_cancelled','deployment_lost','deployment_queued','deployment_working','deployment_attempt_error','unknown_status','not_found','succeed']);

// Only a confirmed terminal service failure or the original pre-create failure
// with no deployment found can retry. Never retry a pending or unknown deployment.
export function retryDecision(outcome, pageUrl, http, status) {
  if (outcome !== 'failure') return false;
  if (http === 200) return status === 'deployment_failed';
  return http === 404 && !pageUrl;
}

export async function checkRetry({outcome,pageUrl,repository,sha,token}, fetcher=fetch, wait=pause) {
  if (outcome !== 'failure') return false;
  if (!/^[a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.-]+$/.test(repository||'') || !/^[0-9a-f]{40}$/i.test(sha||'') || !token) throw Error('Missing safe Pages status configuration');
  const url='https://api.github.com/repos/'+repository+'/pages/deployments/'+sha;
  let http=0,status='';
  // Confirm repeated 404 before treating a response-less create as absent.
  for(let i=0;i<3;i++){
    try {
      const r=await fetcher(url,{headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json'},redirect:'error',cache:'no-store',signal:AbortSignal.timeout(10000)});
      http=r.status; status='';
      if(http===200){const body=await r.json();status=known.has(body.status)?body.status:'unrecognized';}
    }catch{http=0;status='unavailable';}
    if(http!==404 || pageUrl) break;
    if(i<2) await wait(5000);
  }
  console.log('Pages retry decision: HTTP '+http+'; status='+ (status||'not_available')+'; URL received='+Boolean(pageUrl));
  return retryDecision(outcome,pageUrl,http,status);
}

const normalized = b => Buffer.from(b).toString('utf8').replace(/\r\n/g,'\n');
export async function verifyInternal(root,fetcher=fetch,wait=pause,{attempts=8,delayMs=5000}={}) {
  if(!Number.isInteger(attempts)||attempts<1||attempts>8||!Number.isInteger(delayMs)||delayMs<0||delayMs>5000) throw Error('Invalid verification retry budget');
  const brands=await discoverPublicBrands(pathToFileURL(path.join(root,'brand')+path.sep));
  const routes=[...brands.flatMap(b=>['brand/'+b+'/market-data.js','brand/'+b+'/index.html']), 'dist/price-history.js','dist/competitor-price-history.js','dist/app.js','dist/styles.css','dist/xlsx-export.js'];
  const expected=await Promise.all(routes.map(async p=>normalized(await fs.readFile(path.join(root,p)))));
  for(let i=0;i<attempts;i++){
    const results=await Promise.all(routes.map(async(p,j)=>{
      try {
        const url=new URL(p.split('/').map(encodeURIComponent).join('/'),origin);url.searchParams.set('verify',Date.now()+'-'+i);
        const res=await fetcher(url,{cache:'no-store',redirect:'manual',signal:AbortSignal.timeout(15000)});
        return res.status===200&&normalized(await res.arrayBuffer())===expected[j];
      }catch{return false;}
    }));
    const bad=routes.filter((_,j)=>!results[j]);
    console.log('Internal Pages verification '+(i+1)+'/'+attempts+': '+(routes.length-bad.length)+'/'+routes.length+' files matched'+(bad.length?'; mismatch/unavailable: '+bad.join(', '):''));
    if(!bad.length) return routes.length;
    if(i+1<attempts) await wait(delayMs);
  }
  throw Error('Actual internal Pages snapshot did not match validated checkout');
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
  if(process.argv[2]==='retry'){
    const allowed=await checkRetry({outcome:process.env.PAGES_OUTCOME,pageUrl:process.env.PAGES_URL,repository:process.env.GITHUB_REPOSITORY,sha:process.env.GITHUB_SHA,token:process.env.GH_TOKEN});
    await fs.appendFile(process.env.GITHUB_OUTPUT,'retry='+allowed+'\n');
  }else if(process.argv[2]==='verify') await verifyInternal(process.cwd());
  else throw Error('Expected retry or verify');
}
