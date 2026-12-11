import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const hash=s=>createHash('sha256').update(s).digest('hex');
const version='c1fecb1fa10513ca86abcf6e2652a3e8818dbe15';
const old=JSON.parse(await readFile('artifacts/policy-backup.json','utf8'));
const paths=['src/decider.mjs','src/resource-policy.mjs','src/detect.mjs','aleph.config.json','supabase/001_notes.sql'];
assert.equal(old.schema,'policy-backup.v1');
assert.deepEqual(old.entries.map(e=>e.path),paths);
for(const e of old.entries){
 assert.equal(hash(e.content),e.sha256);
 const raw=execFileSync('git',['show',version+':'+e.path],{encoding:'utf8'}).replace(/\r\n/g,'\n');
 const expected=e.path==='aleph.config.json'?JSON.stringify({allowedRoutes:JSON.parse(raw).allowedRoutes},null,2):raw;
 assert.equal(e.content,expected,'Original version mismatch: '+e.path);
 console.log('PASS original version and hash',e.path);
}
const path='supabase/verified-policy.json';
const content=(await readFile(path,'utf8')).replace(/\r\n/g,'\n');
const policy=JSON.parse(content);
assert.equal(policy.rlsEnabled,true);
for(const role of ['anon','authenticated','service_role']) for(const cmd of ['SELECT','INSERT','UPDATE','DELETE']) assert.equal(policy.privileges[role][cmd],role==='service_role');
const entries=[...old.entries,{path,content,sha256:hash(content)}];
const manifest={schema:'policy-backup.v2',version,scope:entries.map(e=>e.path),dbPolicyEvidence:'previously observed SQL record; not a fresh live query',entries};
await mkdir('artifacts',{recursive:true});
await writeFile('artifacts/policy-backup-v2.json',JSON.stringify({...manifest,manifestSha256:hash(JSON.stringify(manifest))},null,2),{flag:'wx'});
console.log('PASS DB policy evidence included');
console.log('PASS new manifest written; original backup preserved');
