import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
const root = process.cwd();
const files = ['src/decider.mjs','src/resource-policy.mjs','src/detect.mjs','aleph.config.json','supabase/001_notes.sql'];
const entries = [];
for (const path of files) {
  const raw = await readFile(resolve(root,path),'utf8');
  const content = path === 'aleph.config.json' ? JSON.stringify({allowedRoutes:JSON.parse(raw).allowedRoutes},null,2) : raw.replace(/\r\n/g,'\n');
  entries.push({path,content,sha256:createHash('sha256').update(content).digest('hex')});
}
await mkdir('artifacts',{recursive:true});
await writeFile('artifacts/policy-backup.json',JSON.stringify({schema:'policy-backup.v1',source:'repository',dbPolicyVerified:false,entries},null,2),{flag:'wx'});
for (const {path,sha256} of entries) console.log(path,sha256);
console.log('Repository snapshot only; live DB policy verification pending.');
