import crypto from 'crypto';
import {
  createTransporter,
  getSmtpUser,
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
    const sender = getSmtpUser();
    await transporter.sendMail({
      from: `"Ludo Game Changers" <${sender}>`,
      replyTo: sender,
      to: email,
      subject: `${otp} is your Ludo Game Changers verification code`,
      text: `Hello,\n\nYour Ludo Game Changers verification code is: ${otp}\n\nThis code expires in 10 minutes. If you did not request this, you can safely ignore this email.\n\nLudo Game Changers`,
      html: renderEmailTemplate({
        title: 'Verify Your Email Address',
        subtitle: 'One-time verification code',
        bodyHtml: `
          <p style="margin:0 0 12px;">Hello,</p>
          <p style="margin:0 0 16px;">Use the verification code below to complete your sign-up:</p>
          <div style="background-color:#f1f5f9; border:1px solid #cbd5e1; border-radius:8px; padding:14px 20px; text-align:center; margin:16px 0;">
            <span style="font-size:26px; font-weight:700; letter-spacing:6px; color:#0f172a;">${otp}</span>
          </div>
          <p style="margin:0; font-size:13px; color:#64748b;">This code expires in 10 minutes. Please do not share it with anyone.</p>
        `,
      }),
    });

    return res.status(200).json({ ok: true, message: `OTP sent to ${email}` });
  } catch (err) {
    return res.status(500).json({ error: err?.message || 'Failed to send OTP email.' });
  }
}
