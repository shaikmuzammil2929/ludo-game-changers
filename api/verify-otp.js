import { getSupabaseServer, sha256 } from './_mailer.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const otp = String(req.body?.otp || '').trim();

    if (!email || !otp) {
      return res.status(400).json({ error: 'Email and OTP are required.' });
    }

    const supabase = getSupabaseServer();
    const { data: record, error } = await supabase
      .from('otp_verifications')
      .select('*')
      .eq('email', email)
      .eq('used', false)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error || !record) {
      return res.status(400).json({ error: 'No active OTP found. Please request a new one.' });
    }

    if (new Date(record.expires_at).getTime() < Date.now()) {
      return res.status(400).json({ error: 'OTP has expired. Please request a new one.' });
    }

    if (record.attempts >= 5) {
      return res.status(429).json({ error: 'Too many invalid attempts. Request a new OTP.' });
    }

    const expectedHash = sha256(`${email}:${otp}`);
    if (record.otp_hash !== expectedHash) {
      await supabase
        .from('otp_verifications')
        .update({ attempts: record.attempts + 1 })
        .eq('id', record.id);
      return res.status(400).json({ error: 'Invalid OTP code.' });
    }

    await supabase
      .from('otp_verifications')
      .update({ used: true })
      .eq('id', record.id);

    return res.status(200).json({ verified: true });
  } catch (err) {
    return res.status(500).json({ error: err?.message || 'OTP verification failed.' });
  }
}
