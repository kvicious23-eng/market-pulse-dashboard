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
console.log('Documentation validation: UTF-8, required titles/content, conflicts, latest summary passed');