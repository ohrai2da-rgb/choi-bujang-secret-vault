import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createHash } from 'node:crypto';
const backup = Object.freeze({id:'fixture-restore',owner:'fixture-b',content:'BYTE BACK 10단계 백업 및 복구 검증용 가상 자료입니다.'});
const hash = s => createHash('sha256').update(s).digest('hex');
const notes = new Map();
const server = createServer((req,res)=>{
  const finish = status => {res.writeHead(status,{'Content-Type':'application/json'});res.end(JSON.stringify({status}));};
  if(req.url !== '/restore') return finish(404);
  if(req.method !== 'POST') return finish(405);
  // Synthetic identities only, never production authentication.
  const subject = req.headers['x-fixture-subject'];
  if(!subject) return finish(401);
  if(subject !== backup.owner) return finish(403);
  if(notes.has(backup.id)) return finish(409);
  notes.set(backup.id,{...backup});
  return finish(201);
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
try {
 const url = 'http://127.0.0.1:'+server.address().port+'/restore';
 for(const [method,subject,status] of [['GET','fixture-b',405],['POST',null,401],['POST','fixture-a',403],['POST','fixture-b',201],['POST','fixture-b',409]]){
   const response=await fetch(url,{method,headers:subject?{'x-fixture-subject':subject}:{}});
   assert.equal(response.status,status);
   console.log('PASS',method,subject??'anonymous',status);
 }
 assert.equal(hash(notes.get(backup.id).content),hash(backup.content));
 console.log('PASS SHA256 match');
 console.log('Loopback synthetic HTTP only; not production authentication or database restoration.');
} finally {await new Promise(resolve=>server.close(resolve));}
