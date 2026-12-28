import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {buildInternalPages} from './build-internal-pages.mjs';
import {buildPublicDashboard,discoverPublicBrands,readPublicSources} from './build-public-dashboard.mjs';
import {buildRedwolfCatalog} from './build-redwolf-public.mjs';
import {parseDataAssignment} from './data-publication-gate.mjs';

const root=process.cwd();
const sha=buf=>createHash('sha256').update(buf).digest('hex');
const revision=execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim();
const temp=await fs.mkdtemp(path.join(os.tmpdir(),'mp-stage3-lineage-'));
const internal=path.join(temp,'internal'),external=path.join(temp,'external'),redwolf=path.join(temp,'redwolf'),redwolfOffline=path.join(temp,'redwolf-offline');
const expectedOrigin='https://kvicious23-eng.github.io/market-pulse-dashboard/';
const readArtifact=async (url,init)=>{
 const u=new URL(url);
 assert.equal(u.origin,new URL(expectedOrigin).origin);
 assert.ok(u.pathname.startsWith(new URL(expectedOrigin).pathname));
 const route=decodeURIComponent(u.pathname.slice(new URL(expectedOrigin).pathname.length));
 assert.ok(!route.split('/').some(x=>!x||x==='.'||x==='..'));
 const data=await fs.readFile(path.join(internal,...route.split('/')));
 return new Response(data,{status:200});
};
const parse=text=>parseDataAssignment(text,'MARKET_DATA');
const clean=s=>s.replace(/GitHub Pages/gi,'\uB0B4\uBD80 \uB300\uC2DC\uBCF4\uB4DC');
try{
 const routes=await buildInternalPages(root,internal);
 for(const route of routes){
   assert.deepEqual(await fs.readFile(path.join(internal,route)),await fs.readFile(path.join(root,route)),'internal artifact mismatch: '+route);
 }
 const brands=await discoverPublicBrands();
 const src=await readPublicSources(readArtifact,brands);
 for(const [route,data] of src){
  assert.equal(sha(data),sha(await fs.readFile(path.join(internal,route))),'source lineage: '+route);
 }
 const out=buildPublicDashboard(src);
 for(const [route,data] of out){
  const file=path.join(external,route);await fs.mkdir(path.dirname(file),{recursive:true});await fs.writeFile(file,data);
  assert.equal(sha(await fs.readFile(file)),sha(data),'external artifact mismatch: '+route);
 }
 const brandProof=[];
 for(const brand of brands){
  const route='brand/'+brand+'/market-data.js';
  const own=parse(src.get(route));
  const pub=parse(await fs.readFile(path.join(external,brand,'market-data.js'),'utf8'));
  const projection=structuredClone(own);
  for(const p of projection.products)delete p.redwolfPublic;
  projection.meta.monitoring=projection.meta.monitoring||{};
  assert.equal(typeof pub.meta.monitoring?.dashboardSync,'string');
  // Only the documented public dashboardSync label and text sanitization
  // may differ. All price, competitor, supplier, identity and lifecycle
  // fields must match, including archived empty brands.
  projection.meta.monitoring.dashboardSync=pub.meta.monitoring.dashboardSync;
  assert.deepEqual(pub,JSON.parse(clean(JSON.stringify(projection))),'public projection mismatch: '+brand);
  assert.deepEqual(await fs.readFile(path.join(external,brand,'apple-touch-icon-v2.png')),await fs.readFile(path.join(internal,'brand',brand,'apple-touch-icon-v2.png')));
  brandProof.push({brand,lifecycle:own.meta.lifecycleStatus||null,own:own.products.length,competitors:own.products.reduce((n,p)=>n+(p.competitorModels||[]).length,0),internalSHA:sha(src.get(route)),publicSHA:sha(await fs.readFile(path.join(external,brand,'market-data.js')))});
 }
 for(const name of ['price-history.js','competitor-price-history.js']){
  const input=await fs.readFile(path.join(internal,'dist',name),'utf8');
  assert.equal(await fs.readFile(path.join(external,'assets',name),'utf8'),clean(input));
 }
 const fetchBefore=globalThis.fetch;globalThis.fetch=readArtifact;
 try{await buildRedwolfCatalog(redwolf,{published:true,trackViews:true});}
 finally{globalThis.fetch=fetchBefore;}
 await buildRedwolfCatalog(redwolfOffline,{published:false,trackViews:true});
 const files=(await fs.readdir(redwolf)).sort();
 assert.deepEqual(files,(await fs.readdir(redwolfOffline)).sort());
 for(const file of files)assert.deepEqual(await fs.readFile(path.join(redwolf,file)),await fs.readFile(path.join(redwolfOffline,file)),'Redwolf lineage mismatch '+file);
 console.log(JSON.stringify({revision,internalFiles:routes.length,publicFiles:out.size,redwolfFiles:files.length,brandProof,redwolfIndexSHA:sha(await fs.readFile(path.join(redwolf,'index.html'))),network:'none; simulated immutable internal artifact',deployment:false}));
}finally{await fs.rm(temp,{recursive:true,force:true});}
