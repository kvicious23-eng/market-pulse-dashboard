import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { TextDecoder } from 'node:util';
const names=['AGENTS.md','PROJECT_RULES.md','CURRENT_STATE.md','CHANGELOG.md','QA_CHECKLIST.md','INCIDENT_HISTORY.md','PR.md','README.md'];
for(const name of names){
  const s=new TextDecoder('utf-8',{fatal:true}).decode(readFileSync(name));
  assert.ok(s.trim().length>=50,name+' empty or truncated');
  assert.ok(/^#\s+/m.test(s),name+' missing title');
  assert.ok(!/^(?:<{7} |={7}$|>{7} )/m.test(s),name+' conflict marker');
}
const state=readFileSync('CURRENT_STATE.md','utf8');
assert.match(state.split(String.fromCharCode(10)).find(line=>line.startsWith('## ')) || '',/^## Latest operating summary — \d{4}-\d{2}-\d{2} \d{2}:\d{2} KST/m);
// Duplicate operating-log guard (2026-12-31): dated section headings belong
// only in CURRENT_STATE.md. The same dated heading appearing in another
// root document means the operating log was copy-pasted again.
const datedHeadings=text=>text.split(/\r?\n/)
  .map(line=>line.trim())
  .filter(line=>/^## \d{4}-\d{2}-\d{2}\b/.test(line));
const stateHeadings=new Set(datedHeadings(state));
for(const name of ['PROJECT_RULES.md','QA_CHECKLIST.md','CHANGELOG.md','INCIDENT_HISTORY.md','PR.md']){
  for(const heading of datedHeadings(readFileSync(name,'utf8'))){
    assert.ok(!stateHeadings.has(heading),
      name+' duplicates operating-log heading "'+heading+'" from CURRENT_STATE.md; append operating records only to CURRENT_STATE.md');
  }
}
console.log('Documentation validation: UTF-8, required titles/content, conflicts, latest summary, duplicate operating-log headings passed');
