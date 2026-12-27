import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {discoverPublicBrands} from './build-public-dashboard.mjs';

const fixed=[
 'index.html','acer/index.html',
 ...['app.js','styles.css','xlsx-export.js','price-history.js','competitor-price-history.js'].map(x=>'dist/'+x),
 ...['catalog.css','coupang-logo.svg','index.html','view-worker.js','views.js','young4ty-squad.webp'].map(x=>'redwolf/'+x),
 ...['MarketPulse_C_Drive_Installer.zip','MarketPulse_C_Drive_Installer_v2.zip','MarketPulse_C_Drive_Installer_v3.zip','MarketPulse_C_Drive_Installer_v4.zip','MarketPulse_Windows_Installer.zip'].map(x=>'downloads/'+x)
];
export async function internalPagesRoutes(root){
 const brands=await discoverPublicBrands(pathToFileURL(path.join(root,'brand')+path.sep));
 return [...fixed,...brands.flatMap(b=>['index.html','market-data.js','apple-touch-icon-v2.png'].map(f=>'brand/'+b+'/'+f))].sort();
}
export async function buildInternalPages(root,output){
 root=await fs.realpath(root);
 output=path.resolve(output);
 // Resolve the existing parent, not the new leaf. Windows runner TEMP may use
 // a short-name alias; junctions/symlinks can also alias the checkout.
 // Comparing a canonical root with a lexical destination is not containment.
 output=path.join(await fs.realpath(path.dirname(output)),path.basename(output));
 const relative=path.relative(root,output);
 if(!relative||(!relative.startsWith('..'+path.sep)&&relative!=='..'&&!path.isAbsolute(relative)))throw Error('Pages output must be outside repository');
 const routes=await internalPagesRoutes(root);
 for(const route of routes){
  const source=path.join(root,route);
  if(!(await fs.lstat(source)).isFile()||await fs.realpath(source)!==source)throw Error('Non-regular or redirected Pages input: '+route);
 }
 await fs.mkdir(output);
 for(const route of routes){
  const target=path.join(output,route);
  await fs.mkdir(path.dirname(target),{recursive:true});
  await fs.copyFile(path.join(root,route),target);
 }
 console.log('Internal Pages allowlist: '+routes.length+' files; repository and reports excluded');
 return routes;
}
const excludedProbe=['PROJECT_RULES.md','CURRENT_STATE.md','AGENTS.md','scripts/run-scheduled-upload.ps1','chrome-extension/manifest.json','reports/scheduled-upload.log'];
export async function verifyExcludedPages(fetcher=fetch,wait=ms=>new Promise(r=>setTimeout(r,ms)),attempts=8){
 if(!Number.isInteger(attempts)||attempts<1||attempts>8)throw Error('Invalid scope verification budget');
 for(let n=0;n<attempts;n++){
  const results=await Promise.all(excludedProbe.map(async route=>{
   try{
    const url=new URL(route,'https://kvicious23-eng.github.io/market-pulse-dashboard/');
    url.searchParams.set('scopeAudit',Date.now()+'-'+n);
    const response=await fetcher(url,{method:'HEAD',cache:'no-store',redirect:'manual',signal:AbortSignal.timeout(10000)});
    return response.status===404||response.status===410;
   }catch{return false;}
  }));
  if(results.every(Boolean)){console.log('Internal Pages excluded routes denied: '+results.length+'/'+results.length);return results.length;}
  console.log('Internal Pages exclusion verification: '+results.filter(Boolean).length+'/'+results.length);
  if(n+1<attempts)await wait(5000);
 }
 throw Error('Operational file exclusion not verified on actual Pages');
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 if(!process.argv[2])throw Error('Explicit new output directory required');
 if(process.argv[2]==='verify-excluded')await verifyExcludedPages();else await buildInternalPages(process.cwd(),process.argv[2]);
}
