import { verifyDeviceSession } from '../src/device-session.mjs';
import { createHash } from 'node:crypto';
import { createLoginVerifier } from '../src/verify-login.mjs';
import config from '../aleph.config.json' with { type: 'json' };
import { createClient } from '@supabase/supabase-js';
const target = 'f4dbe1fe-4909-4e3a-a526-8bea32838042';
const expected = '8e9ff9aadc19393aedf4f85dac32b81d2968faf4f0c65cb10c8aa3e4b9340d37';
let verify;
export default async function handler(req,res) {
  res.setHeader('Cache-Control','no-store');
  if(req.method !== 'POST') return res.status(405).json({error:'METHOD_NOT_ALLOWED'});
  try {
    const url=process.env.SUPABASE_URL,key=process.env.SUPABASE_SECRET_KEY;
    if(!url||!key) return res.status(503).json({error:'SERVER_NOT_CONFIGURED'});
    verify ??= createLoginVerifier({config,supabaseSecretKey:key});
    const identity=await verify(req.headers.authorization);
    if(!identity) return res.status(401).json({error:'UNAUTHORIZED'});
    if(identity.kind!=='student') return res.status(403).json({error:'FORBIDDEN'});
    if(req.body?.id!==target) return res.status(400).json({error:'INVALID_TARGET'});
    const db=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
    if (!await verifyDeviceSession(db,identity.userId,req.headers.cookie)) return res.status(403).json({error:'DEVICE_APPROVAL_REQUIRED'});
    const {data:b,error}=await db.from('aleph_restore_backup').select('id,owner_id,title,content,content_sha256,created_at').eq('id',target).eq('owner_id',identity.userId).maybeSingle();
    if(error) return res.status(502).json({error:'BACKUP_UNAVAILABLE'});
    if(!b) return res.status(403).json({error:'FORBIDDEN'});
    const digest=createHash('sha256').update(b.content,'utf8').digest('hex');
    if(digest!==expected||digest!==b.content_sha256) return res.status(409).json({error:'BACKUP_INTEGRITY'});
    const existing=await db.from('notes').select('id,owner_id,title,content').eq('id',target).eq('owner_id',identity.userId).maybeSingle();
    if(existing.error) return res.status(502).json({error:'RESTORE_FAILED'});
    if(existing.data && existing.data.title===b.title && existing.data.content===b.content) return res.status(409).json({error:'ALREADY_EXISTS'});
    const result=existing.data
      ? await db.from('notes').update({title:b.title,content:b.content}).eq('id',target).eq('owner_id',identity.userId).select('id,owner_id,content').single()
      : await db.from('notes').insert({id:b.id,owner_id:b.owner_id,title:b.title,content:b.content,created_at:b.created_at}).select('id,owner_id,content').single();
    if(result.error?.code==='23505') return res.status(409).json({error:'ALREADY_EXISTS'});
    if(result.error) return res.status(502).json({error:'RESTORE_FAILED'});
    if(result.data?.id!==b.id || result.data?.owner_id!==b.owner_id || typeof result.data?.content!=='string' || createHash('sha256').update(result.data.content,'utf8').digest('hex')!==digest) return res.status(409).json({error:'RESTORE_MISMATCH'});
    return res.status(existing.data?200:201).json({id:b.id,content_sha256:digest});
  } catch {return res.status(500).json({error:'SERVER_ERROR'});}
}
