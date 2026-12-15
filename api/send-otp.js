import crypto from 'crypto';
import {
  createTransporter,
  getSupabaseServer,
  renderEmailTemplate,
  sha256,
} from './_mailer.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const purpose = req.body?.purpose === 'reset' ? 'reset' : 'signup';

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Valid email address is required.' });
    }

    const supabase = getSupabaseServer();

    // Rate limit: 30 seconds between OTP requests for the same email
    const { data: recent } = await supabase
      .from('otp_verifications')
      .select('created_at')
      .eq('email', email)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (recent?.created_at) {
      const elapsedSec = (Date.now() - new Date(recent.created_at).getTime()) / 1000;
      if (elapsedSec < 30) {
        return res.status(429).json({
          error: `Please wait ${Math.ceil(30 - elapsedSec)}s before requesting another OTP.`,
        });
      }
    }

    const otp = String(crypto.randomInt(100000, 999999));
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();

    const { error: insertErr } = await supabase.from('otp_verifications').insert({
      email,
      otp_hash: sha256(`${email}:${otp}`),
      purpose,
      expires_at: expiresAt,
    });

    if (insertErr) {
      return res.status(500).json({ error: insertErr.message });
    }

    const transporter = createTransporter();
    await transporter.sendMail({
      from: `"Ludo Game Changers" <${process.env.SMTP_USER}>`,
      to: email,
      subject: 'Your Ludo Game Changers Verification OTP',
      html: renderEmailTemplate({
        title: 'Email Verification OTP',
        subtitle: 'Use this one-time code to verify your account',
        bodyHtml: `
          <p style="margin:0 0 12px;">Hello Champion,</p>
          <p style="margin:0 0 16px;">Enter the following 6-digit OTP to complete your verification:</p>
          <div style="text-align:center; margin:18px 0;">
            <span style="display:inline-block; background:#fbbf24; color:#0f172a; font-size:28px; font-weight:900; letter-spacing:8px; padding:12px 24px; border-radius:12px;">
              ${otp}
            </span>
          </div>
          <p style="margin:0; font-size:12px; color:#cbd5e1;">This OTP expires in <strong>10 minutes</strong>. Do not share it with anyone.</p>
        `,
      }),
    });

    return res.status(200).json({ ok: true, message: `OTP sent to ${email}` });
  } catch (err) {
    return res.status(500).json({ error: err?.message || 'Failed to send OTP email.' });
  }
}
