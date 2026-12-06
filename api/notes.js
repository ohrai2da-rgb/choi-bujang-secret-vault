import { createClient } from '@supabase/supabase-js';
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'METHOD_NOT_ALLOWED' });
  }
  try {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SECRET_KEY;
    if (!url || !key) return res.status(503).json({ error: 'SERVER_NOT_CONFIGURED' });
    const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data, error } = await db.from('notes').select('title,content').order('id');
    if (error) return res.status(502).json({ error: 'DATA_UNAVAILABLE' });
    return res.status(200).json({ notes: data });
  } catch {
    return res.status(500).json({ error: 'SERVER_ERROR' });
  }
}
