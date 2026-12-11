import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
const hash = s => createHash('sha256').update(s,'utf8').digest('hex');
const backup = Object.freeze({id:'fixture-restore',owner:'fixture-b',title:'복구 시험용 가상 메모',content:'BYTE BACK 10단계 백업 및 복구 검증용 가상 자료입니다.'});
const originalHash = hash(backup.content);
const notes = new Map([['protected',Object.freeze({id:'protected',owner:'fixture-a',content:'protected fixture'})]]);
const before = JSON.stringify([...notes]);
function restore(subject) {
  if (!subject) return 401;
  if (subject !== backup.owner) return 403;
  if (notes.has(backup.id)) return 409;
  notes.set(backup.id,{...backup});
  return 201;
}
assert.equal(restore(null),401);
assert.equal(restore('fixture-a'),403);
assert.equal(JSON.stringify([...notes]),before);
assert.equal(restore('fixture-b'),201);
assert.equal(hash(notes.get(backup.id).content),originalHash);
assert.equal(restore('fixture-b'),409);
assert.equal(JSON.stringify([...notes].filter(([id])=>id!==backup.id)),before);
console.log('PASS anonymous denied; other owner denied; owner restored; duplicate denied; other fixture preserved');
console.log('Original SHA256:',originalHash);
console.log('Restored SHA256:',hash(notes.get(backup.id).content));
console.log('Local synthetic model only; no HTTP endpoint or live database recovery tested.');
