import { readFile, writeFile, mkdir, mkdtemp, rm } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import assert from 'node:assert/strict';
const hash = value => createHash('sha256').update(value).digest('hex');
const backup = JSON.parse(await readFile('artifacts/policy-backup.json','utf8'));
const paths = ['src/decider.mjs','src/resource-policy.mjs','src/detect.mjs','aleph.config.json','supabase/001_notes.sql'];
assert.equal(backup.schema,'policy-backup.v1');
assert.deepEqual(backup.entries.map(e=>e.path),paths);
for (const e of backup.entries) assert.equal(hash(e.content),e.sha256,'Backup integrity failure');
const db = await readFile('supabase/verified-policy.json','utf8');
const policy = JSON.parse(db);
assert.equal(policy.rlsEnabled,true);
for (const role of ['anon','authenticated','service_role']) {
  for (const cmd of ['SELECT','INSERT','UPDATE','DELETE']) assert.equal(policy.privileges[role][cmd],role==='service_role');
}
const dir = await mkdtemp(join(tmpdir(),'aleph-policy-'));
try {
  for (const e of backup.entries) {
    const dest = join(dir,e.path);
    await mkdir(dirname(dest),{recursive:true});
    await writeFile(dest,'synthetic damaged placeholder');
    await writeFile(dest,e.content);
    assert.equal(hash(await readFile(dest)),e.sha256);
    console.log('PASS restored',e.path);
  }
  await writeFile(join(dir,'supabase/verified-policy.json'),db);
  assert.equal(hash(await readFile(join(dir,'supabase/verified-policy.json'))),hash(db));
  console.log('PASS DB policy record copy');
  console.log('Local isolated file recovery only; no live database or engine changes.');
} finally { await rm(dir,{recursive:true,force:true}); }
