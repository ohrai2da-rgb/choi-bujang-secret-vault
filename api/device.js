import { createClient } from '@supabase/supabase-js';
import { generateRegistrationOptions, verifyRegistrationResponse, generateAuthenticationOptions, verifyAuthenticationResponse } from '@simplewebauthn/server';
import { createLoginVerifier } from '../src/verify-login.mjs';
import { issueChallenge, consumeChallenge } from '../src/device-challenge.mjs';
import { issueDeviceSession } from '../src/device-session.mjs';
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
    const origin = process.env.VERCEL_ENV === 'preview' && process.env.VERCEL_URL
      ? new URL('https://' + process.env.VERCEL_URL).origin
      : new URL(config.publicAppUrl).origin;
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
        public_key:Buffer.from(credential.publicKey).toString('base64url'),status:'pending',sign_count:credential.counter
      }).select('id,status').single();
      if (error || !data) return res.status(409).json({error:'REGISTRATION_UNAVAILABLE'});
      return res.status(201).json(data);
    }
    if (action === 'status') {
      const {data,error} = await db.from('aleph_device_approvals')
        .select('id,status').eq('owner_id',identity.userId);
      if (error) return res.status(503).json({error:'STATUS_UNAVAILABLE'});
      return res.status(200).json({registrations:data});
    }
    if (action === 'authentication-options') {
      const {data,error} = await db.from('aleph_device_approvals')
        .select('credential_id').eq('owner_id',identity.userId).eq('status','approved');
      if (error) return res.status(503).json({error:'STATUS_UNAVAILABLE'});
      if (!data?.length) return res.status(403).json({error:'DEVICE_NOT_APPROVED'});
      const request = await issueChallenge(db,identity.userId,'authentication');
      const options = await generateAuthenticationOptions({rpID,
        challenge:Buffer.from(request.challenge,'base64url'),
        userVerification:'required',allowCredentials:data.map(d=>({id:d.credential_id}))});
      return res.status(200).json({challengeId:request.id,options});
    }
    if (action === 'authentication-verify') {
      const challenge = await consumeChallenge(db,identity.userId,'authentication',challengeId);
      if (!challenge || typeof response?.id !== 'string') return res.status(400).json({error:'INVALID_CHALLENGE'});
      const {data:device,error} = await db.from('aleph_device_approvals')
        .select('id,credential_id,public_key,sign_count').eq('owner_id',identity.userId)
        .eq('credential_id',response.id).eq('status','approved').maybeSingle();
      if (error) return res.status(503).json({error:'STATUS_UNAVAILABLE'});
      if (!device) return res.status(403).json({error:'DEVICE_NOT_APPROVED'});
      let result;
      try {
        result = await verifyAuthenticationResponse({response,expectedChallenge:challenge,
          expectedOrigin:origin,expectedRPID:rpID,requireUserVerification:true,
          credential:{id:device.credential_id,publicKey:Buffer.from(device.public_key,'base64url'),
            counter:Number(device.sign_count)}});
      } catch { return res.status(403).json({error:'AUTHENTICATION_REJECTED'}); }
      if (!result.verified) return res.status(403).json({error:'AUTHENTICATION_REJECTED'});
      const updated = await db.from('aleph_device_approvals')
        .update({sign_count:result.authenticationInfo.newCounter}).eq('id',device.id)
        .eq('owner_id',identity.userId).eq('status','approved').eq('sign_count',device.sign_count)
        .select('id').maybeSingle();
      if (updated.error || !updated.data) return res.status(403).json({error:'AUTHENTICATION_REJECTED'});
      const cookie = await issueDeviceSession(db,identity.userId,device.id);
      res.setHeader('Set-Cookie',cookie);
      return res.status(200).json({verified:true});
    }
    return res.status(400).json({error:'INVALID_ACTION'});
  } catch { return res.status(500).json({error:'SERVER_ERROR'}); }
}
