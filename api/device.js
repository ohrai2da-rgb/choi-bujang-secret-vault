import { createClient } from '@supabase/supabase-js';
import { generateRegistrationOptions, verifyRegistrationResponse } from '@simplewebauthn/server';
import { createLoginVerifier } from '../src/verify-login.mjs';
import { issueChallenge, consumeChallenge } from '../src/device-challenge.mjs';
import config from '../aleph.config.json' with { type: 'json' };

let verify;
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({error:'METHOD_NOT_ALLOWED'});
  if (req.headers['sec-fetch-site'] === 'cross-site') return res.status(403).json({error:'CROSS_SITE'});
  try {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SECRET_KEY;
    if (!url || !key) return res.status(503).json({error:'SERVER_NOT_CONFIGURED'});
    verify ??= createLoginVerifier({config, supabaseSecretKey:key});
    const identity = await verify(req.headers.authorization);
    if (!identity || identity.kind !== 'student') return res.status(401).json({error:'UNAUTHORIZED'});
    const db = createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
    const origin = new URL(config.publicAppUrl).origin;
    const rpID = new URL(origin).hostname;
    const { action, challengeId, response } = req.body || {};
    if (action === 'registration-options') {
      const request = await issueChallenge(db,identity.userId,'registration');
      const options = await generateRegistrationOptions({
        rpName:'BYTE BACK', rpID, userName:identity.userId,
        userID:new TextEncoder().encode(identity.userId),
        challenge:Buffer.from(request.challenge,'base64url'),
        attestationType:'none',
        authenticatorSelection:{userVerification:'required'}
      });
      return res.status(200).json({challengeId:request.id,options});
    }
    if (action === 'registration-verify') {
      const challenge = await consumeChallenge(db,identity.userId,'registration',challengeId);
      if (!challenge) return res.status(400).json({error:'INVALID_CHALLENGE'});
      let result;
      try {
        result = await verifyRegistrationResponse({response,expectedChallenge:challenge,
          expectedOrigin:origin,expectedRPID:rpID,requireUserVerification:true});
      } catch { return res.status(400).json({error:'REGISTRATION_REJECTED'}); }
      if (!result.verified || !result.registrationInfo) return res.status(400).json({error:'REGISTRATION_REJECTED'});
      const {credential} = result.registrationInfo;
      const {data,error} = await db.from('aleph_device_approvals').insert({
        owner_id:identity.userId,credential_id:credential.id,
        public_key:Buffer.from(credential.publicKey).toString('base64url'),status:'pending'
      }).select('id,status').single();
      if (error || !data) return res.status(409).json({error:'REGISTRATION_UNAVAILABLE'});
      return res.status(201).json(data);
    }
    return res.status(400).json({error:'INVALID_ACTION'});
  } catch { return res.status(500).json({error:'SERVER_ERROR'}); }
}
