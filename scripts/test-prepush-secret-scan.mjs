import { mkdtempSync, mkdirSync, writeFileSync, copyFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import assert from 'node:assert/strict';
const source=resolve('scripts/prepush-secret-scan.mjs');
const root=mkdtempSync(join(tmpdir(),'mp-secret-guard-'));
const repo=join(root,'repo'),bare=join(root,'remote.git');
mkdirSync(repo);mkdirSync(join(repo,'scripts'));mkdirSync(join(repo,'.githooks'));
copyFileSync(source,join(repo,'scripts','prepush-secret-scan.mjs'));
writeFileSync(join(repo,'.githooks','pre-push'),'#!/bin/sh\nexec node scripts/prepush-secret-scan.mjs "$@"\n',{mode:0o755});
const cleanEnv={...process.env,MP_SECRET_SCAN_ALLOW:'',MP_SECRET_SCAN_REASON:''};
function git(args,expected=0,env=cleanEnv){
  const r=spawnSync('git',args,{cwd:repo,encoding:'utf8',env,windowsHide:true});
  assert.equal(r.status,expected,r.stdout+'\n'+r.stderr);return r;
}
function commit(value,name='sample.txt'){
  writeFileSync(join(repo,name),value);git(['add',name]);git(['commit','-m','fixture']);
}
try {
  git(['init','-b','main']);git(['init','--bare',bare]);git(['config','user.name','Fixture']);git(['config','user.email','fixture@example.invalid']);
  git(['config','core.hooksPath','.githooks']);git(['remote','add','origin',bare]);
  commit('ordinary public key metadata: ABCDEF');git(['push','-u','origin','main']);
  commit('gh'+'p_'+'A'.repeat(36));
  const rejected=git(['push'],1);assert.match(rejected.stderr,/github-token/);assert.ok(!rejected.stderr.includes('A'.repeat(36)));
  commit('secret removed');const intermediate=git(['push'],1);assert.match(intermediate.stderr,/github-token/);
  const id=JSON.parse(intermediate.stderr.split(/\r?\n/).find(x=>x.startsWith('{"type":"blocked"'))).id;
  git(['push'],1,{...cleanEnv,MP_SECRET_SCAN_ALLOW:'0'.repeat(64),MP_SECRET_SCAN_REASON:'Synthetic false positive'});
  git(['push'],0,{...cleanEnv,MP_SECRET_SCAN_ALLOW:id,MP_SECRET_SCAN_REASON:'Synthetic fixture only'});
  commit('synthetic config','.env.fixture');assert.match(git(['push'],1).stderr,/sensitive-file/);
  git(['reset','--hard','HEAD^']);
  commit('synthetic raw export','basic_operation_rocket_2026123020261231.csv');assert.match(git(['push'],1).stderr,/sensitive-file/);
  git(['reset','--hard','HEAD^']);
  commit('invalid rules','PROJECT_RULES.md');assert.match(git(['push'],1).stderr,/invalid PROJECT_RULES/);
  console.log('Secret guard: clean push, pattern rejection, intermediate commit, scoped exception, sensitive file and redaction passed');
} finally {rmSync(root,{recursive:true,force:true});}