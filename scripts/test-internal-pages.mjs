import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {buildInternalPages,internalPagesRoutes,verifyExcludedPages} from './build-internal-pages.mjs';
const temp=await fs.mkdtemp(path.join(os.tmpdir(),'mp-pages-scope-'));
try{
 const root=path.join(temp,'repo'),out=path.join(temp,'artifact');
 const put=async (p,value)=>{const dest=path.join(root,p);await fs.mkdir(path.dirname(dest),{recursive:true});await fs.writeFile(dest,value);};
 for(const brand of ['acer','future-brand']){
  for(const name of ['index.html','market-data.js','apple-touch-icon-v2.png'])await put('brand/'+brand+'/'+name,Buffer.from([1,2,3,4]));
 }
 const routes=await internalPagesRoutes(root);
 for(const route of routes)await put(route,Buffer.from([0,1,2,13,10,255]));
 const denied=['PROJECT_RULES.md','CURRENT_STATE.md','AGENTS.md','scripts/run-scheduled-upload.ps1','reports/scheduled-upload.log','chrome-extension/manifest.json','brand/acer/unintended.txt','dist/unintended.json','downloads/unapproved.zip','.git/config'];
 for(const route of denied)await put(route,'synthetic excluded');
 const canonicalRoot=await fs.realpath(root);
 console.log('Fixture root uses a path alias: '+(canonicalRoot!==path.resolve(root)));
 await assert.rejects(()=>buildInternalPages(root,path.join(root,'artifact')),/outside repository/);
 const alias=path.join(temp,'repo-alias');
 await fs.symlink(root,alias,process.platform==='win32'?'junction':'dir');
 await assert.rejects(()=>buildInternalPages(root,path.join(alias,'artifact')),/outside repository/);
 await assert.rejects(()=>fs.access(path.join(root,'artifact')),{code:'ENOENT'});
 assert.deepEqual(await buildInternalPages(root,out),routes);
 assert.ok(routes.some(p=>p==='brand/future-brand/market-data.js'));
 for(const route of routes)assert.deepEqual(await fs.readFile(path.join(out,route)),await fs.readFile(path.join(root,route)));
 for(const route of denied)await assert.rejects(()=>fs.access(path.join(out,route)),{code:'ENOENT'});
 await assert.rejects(()=>buildInternalPages(root,out),{code:'EEXIST'});
 await fs.rm(path.join(root,'dist/app.js'));
 await assert.rejects(()=>buildInternalPages(root,path.join(temp,'missing')), {code:'ENOENT'});
 assert.equal(await verifyExcludedPages(async()=>({status:404}),async()=>{},1),6);
 await assert.rejects(()=>verifyExcludedPages(async()=>({status:200}),async()=>{},1),/exclusion not verified/);
 console.log('Internal Pages scope, dynamic brands, exact bytes, denied operational paths, no overwrite and missing input passed');
}finally{await fs.rm(temp,{recursive:true,force:true});}
