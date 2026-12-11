import { verifyDeviceSession } from '../src/device-session.mjs';
import { createLoginVerifier } from '../src/verify-login.mjs';
import config from '../aleph.config.json' with { type: 'json' };
import { createClient } from '@supabase/supabase-js';
let verify;
export default async function handler(req,res) {
  res.setHeader('Cache-Control','no-store');
  try {
    const url=process.env.SUPABASE_URL,key=process.env.SUPABASE_SECRET_KEY;
    if(!url||!key) return res.status(503).json({error:'SERVER_NOT_CONFIGURED'});
    verify ??= createLoginVerifier({config,supabaseSecretKey:key});
    const identity=await verify(req.headers.authorization);
    if(!identity) return res.status(401).json({error:'UNAUTHORIZED'});
    const db=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
    if (!await verifyDeviceSession(db,identity.userId,req.headers.cookie)) return res.status(403).json({error:'DEVICE_APPROVAL_REQUIRED'});
    const id=req.query?.id;
    if(id!==undefined && (typeof id!=='string'||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id))) return res.status(400).json({error:'INVALID_ID'});
    const table=db.from('notes');
    const fields='id,title,content';
    const format=n=>({id:n.id,title:n.title,body:n.content});
    let result;
    if(req.method==='GET'){
      const q=table.select(fields).eq('owner_id',identity.userId);
      result=id?await q.eq('id',id).maybeSingle():await q.order('created_at');
    } else if(req.method==='POST'||req.method==='PUT'){
      if((req.method==='PUT')!==Boolean(id)) return res.status(400).json({error:'INVALID_ROUTE'});
      const {title,body,id:requestedId,owner_id,ownerId}=req.body||{};
      if(req.method==='PUT' && (owner_id!==undefined || ownerId!==undefined)) return res.status(400).json({error:'OWNER_CHANGE_FORBIDDEN'});
      if(req.method==='POST' && requestedId!==undefined && (typeof requestedId!=='string'||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(requestedId))) return res.status(400).json({error:'INVALID_ID'});
      if(typeof title!=='string'||!title.trim()||title.length>200||typeof body!=='string'||body.length>10000) return res.status(400).json({error:'INVALID_NOTE'});
      result=req.method==='POST'?await table.insert({...(requestedId===undefined?{}:{id:requestedId}),title,content:body,owner_id:identity.userId}).select(fields).single():await table.update({title,content:body}).eq('owner_id',identity.userId).eq('id',id).select(fields).maybeSingle();
    } else if(req.method==='DELETE'&&id){
      result=await table.delete().eq('owner_id',identity.userId).eq('id',id).select('id').maybeSingle();
    } else return res.status(405).json({error:'METHOD_NOT_ALLOWED'});
    if(result.error) return res.status(502).json({error:'DATA_UNAVAILABLE'});
    if(!result.data) return res.status(404).json({error:'NOT_FOUND'});
    if(req.method==='DELETE') return res.status(200).json({id:result.data.id});
    return res.status(req.method==='POST'?201:200).json(Array.isArray(result.data)?result.data.map(format):format(result.data));
  } catch {return res.status(500).json({error:'SERVER_ERROR'});}
}
