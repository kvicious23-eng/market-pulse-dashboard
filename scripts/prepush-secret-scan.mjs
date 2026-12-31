import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const git = (...args) => {
  const r = spawnSync('git', args, { maxBuffer: 64 * 1024 * 1024, windowsHide: true });
  if (r.error || r.status !== 0) throw Error('git operation failed: ' + args[0]);
  return r.stdout;
};
const zero = /^0+$/;
const sha = /^(?:[a-f0-9]{40}|[a-f0-9]{64})$/;
const sensitive = /(?:^|\/)(?:\.env[^/]*|(?:credential|secret|token)[^/]*\.(?:json|txt)|[^/]+\.(?:key|pem|pfx|p12)|[^/]*(?:supplier|재고|basic_operation_rocket_)[^/]*\.csv)$/i;
const rules = [
  ['private-key', /-----BEGIN (?:[A-Z0-9]+ )*PRIVATE KEY-----/],
  ['github-token', /\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,})\b/],
  ['aws-key-id', /\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/],
  ['slack-token', /\bxox[baprs]-[A-Za-z0-9-]{20,}\b/],
  ['literal-credential', /(?:password|passwd|client_secret|api[_-]?key|access[_-]?token|refresh[_-]?token|auth[_-]?token)\s*["']?\s*[:=]\s*["']([^"'\r\n]{12,})["']/i],
];
const placeholders = /^(?:\$|<|\{|example|placeholder|dummy|fake|test[-_]|your[-_]|replace[-_]|not[-_])/i;
const findings = new Map();
function report(commit,path,rule) {
  const id = createHash('sha256').update(JSON.stringify([commit,path,rule])).digest('hex');
  findings.set(id,{commit,path,rule});
}
function scan(commit,path) {
  if (sensitive.test(path)) {report(commit,path,'sensitive-file');return;}
  const b = git('show',commit+':'+path);
  if (path==='PROJECT_RULES.md') {
    const rulesText = new TextDecoder('utf-8',{fatal:true}).decode(b);
    if(rulesText.trim().length<50 || !/^#\s+/m.test(rulesText) || /^(?:<{7} |={7}$|>{7} )/m.test(rulesText)) throw Error('invalid PROJECT_RULES.md structure at '+commit);
  }
  if (b.includes(0)) return; // binary artifacts reviewed separately
  const text = b.toString('utf8');
  for (const [name,pattern] of rules) {
    const m = pattern.exec(text);
    if (m && !(name==='literal-credential' && placeholders.test(m[1]))) report(commit,path,name);
  }
}
try {
  const remote = process.argv[2];
  if (!remote || !/^[A-Za-z0-9_.\/-]+$/.test(remote)) throw Error('unsupported remote name');
  const commits = new Set();
  for (const line of readFileSync(0,'utf8').split(/\r?\n/).filter(Boolean)) {
    const fields=line.trim().split(/\s+/);
    if(fields.length!==4 || !sha.test(fields[1]) || !sha.test(fields[3])) throw Error('invalid push input');
    const [,local,,old]=fields;
    if(zero.test(local)) continue;
    // Inspect every outgoing commit, even a secret added then removed.
    const args=zero.test(old)?[local,'--not','--remotes='+remote]:[local,'^'+old];
    for(const c of git('rev-list',...args).toString().trim().split(/\s+/).filter(Boolean)) commits.add(c);
  }
  for(const c of commits) {
    const paths = new Set(git('diff-tree','-r','-m','--root','--no-commit-id','--name-only','-z','--diff-filter=ACMRT',c).toString().split('\0').filter(Boolean));
    for(const p of paths) scan(c,p);
  }
  const allow = process.env.MP_SECRET_SCAN_ALLOW || '';
  const reason = process.env.MP_SECRET_SCAN_REASON || '';
  let rejected=0;
  for(const [id,f] of findings) {
    // Never print values, only the exact commit/path/rule fingerprint.
    const approved=allow===id && reason.trim().length>=12;
    console.error(JSON.stringify({type:approved?'reviewed-exception':'blocked',...f,id}));
    if(!approved) rejected++;
  }
  console.log('Secret scan: '+commits.size+' outgoing commits; '+rejected+' blocked findings');
  process.exitCode=rejected?1:0;
} catch(e) {console.error('Secret scan unavailable: '+e.message);process.exitCode=1;}