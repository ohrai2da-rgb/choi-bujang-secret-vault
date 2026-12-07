import { createClient } from '@supabase/supabase-js';

export default async function handler(req,res) {
  res.setHeader('Cache-Control','no-store');
  if(req.method!=='POST') return res.status(405).json({error:'METHOD_NOT_ALLOWED'});
  if(req.headers['sec-fetch-site']==='cross-site') return res.status(403).json({error:'FORBIDDEN'});
  if(!String(req.headers['content-type']||'').startsWith('application/json')) return res.status(415).json({error:'INVALID_CONTENT_TYPE'});
  const url=process.env.SUPABASE_URL,key=process.env.SUPABASE_PUBLISHABLE_KEY;
  if(!url||!key) return res.status(503).json({error:'SERVER_NOT_CONFIGURED'});
  const client=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
  try {
    const {action,email,password,refresh_token}=req.body||{};
    let result;
    if(action==='login' && typeof email==='string' && typeof password==='string' && email.length<=320 && password.length<=4096) {
      result=await client.auth.signInWithPassword({email,password});
    } else if(action==='refresh' && typeof refresh_token==='string' && refresh_token.length<=4096) {
      result=await client.auth.refreshSession({refresh_token});
    } else if(action==='logout') {
      const token=req.headers.authorization;
      if(typeof token!=='string'||!token.startsWith('Bearer ')) return res.status(401).json({error:'UNAUTHORIZED'});
      const {error}=await client.auth.admin.signOut(token.slice(7),'local');
      return error?res.status(401).json({error:'UNAUTHORIZED'}):res.status(200).json({ok:true});
    } else return res.status(400).json({error:'INVALID_REQUEST'});
    const session=result.data?.session;
    if(result.error||!session) return res.status(result.error?.status===429?429:401).json({error:'AUTH_FAILED'});
    return res.status(200).json({access_token:session.access_token,refresh_token:session.refresh_token,expires_at:session.expires_at});
  } catch {return res.status(500).json({error:'SERVER_ERROR'});}
}
