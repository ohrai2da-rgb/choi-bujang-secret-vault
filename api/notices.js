import { createClient } from '@supabase/supabase-js';
import { verifyDeviceSession } from '../src/device-session.mjs';
import { createLoginVerifier } from '../src/verify-login.mjs';
import config from '../aleph.config.json' with { type: 'json' };
import { RESOURCE_IDS } from '../src/resource-policy.mjs';
let verify;
export default async function handler(req,res) {
  res.setHeader('Cache-Control','no-store');
  try {
    const key = process.env.SUPABASE_SECRET_KEY;
    const url = process.env.SUPABASE_URL;
    if (!key || !url) return res.status(503).json({error:'SERVER_NOT_CONFIGURED'});
    verify ??= createLoginVerifier({config,supabaseSecretKey:key});
    const identity = await verify(req.headers.authorization);
    if (!identity) return res.status(401).json({error:'UNAUTHORIZED'});
    const db=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
    if (!await verifyDeviceSession(db,identity.userId,req.headers.cookie)) return res.status(403).json({error:'DEVICE_APPROVAL_REQUIRED'});
    if (req.method !== 'GET') return res.status(403).json({error:'FORBIDDEN'});
    return res.status(200).json([{id:'training-notice',resourceId:RESOURCE_IDS.INSTRUCTOR_NOTICE,title:'실습 공지',body:'가상 자료실의 읽기 전용 실습 공지입니다.'}]);
  } catch { return res.status(500).json({error:'SERVER_ERROR'}); }
}
