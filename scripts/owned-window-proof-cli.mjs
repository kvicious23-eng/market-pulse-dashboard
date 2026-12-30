import {issueOwnedWindowProof} from './owned-window-release-proof.mjs';
import {readFileSync} from 'node:fs';
try {const data=JSON.parse(readFileSync(0,'utf8'));const proof=issueOwnedWindowProof(data);if(proof)process.stdout.write(JSON.stringify(proof));}
catch{process.exitCode=1;}
