import {issueOwnedWindowProof} from './owned-window-release-proof.mjs';
// Use stream-based stdin, not Windows fd 0 synchronous reads. Never log the
// queue snapshots or proof input. Accept only one bounded JSON document.
try{
  process.stdin.setEncoding('utf8');
  let wire='';
  for await(const chunk of process.stdin){wire+=chunk;if(wire.length>2_000_000)throw Error('proof-input-too-large');}
  const data=JSON.parse(wire.replace(/^\uFEFF/,'').trim());
  if(data?.lease?.kind!=='supplier')throw Error('proof-scope-invalid');
  const proof=issueOwnedWindowProof(data);
  if(proof)process.stdout.write(JSON.stringify(proof));
}catch{process.exitCode=1;}
