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
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Valid email address is required.' });
    }

    const rawToken = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000).toISOString();

    const supabase = getSupabaseServer();
    const { error: insertErr } = await supabase.from('password_resets').insert({
      email,
      token_hash: sha256(rawToken),
      expires_at: expiresAt,
    });

    if (insertErr) {
      return res.status(500).json({ error: insertErr.message });
    }

    const proto = req.headers['x-forwarded-proto'] || 'https';
    const host = req.headers['x-forwarded-host'] || req.headers.host || 'ludo-game-changers.vercel.app';
    const resetUrl = `${proto}://${host}/?reset_token=${rawToken}&email=${encodeURIComponent(email)}#reset-password`;

    const transporter = createTransporter();
    await transporter.sendMail({
      from: `"Ludo Game Changers" <${process.env.SMTP_USER}>`,
      to: email,
      subject: 'Reset Your Ludo Game Changers Password',
      html: renderEmailTemplate({
        title: 'Password Reset Request',
        subtitle: 'Click the button below to set a new password',
        bodyHtml: `
          <p style="margin:0 0 12px;">Hello Champion,</p>
          <p style="margin:0 0 18px;">We received a request to reset the password for <strong>${email}</strong>.</p>
          <div style="text-align:center; margin:20px 0;">
            <a href="${resetUrl}" style="display:inline-block; background:#fbbf24; color:#0f172a; font-weight:800; font-size:15px; text-decoration:none; padding:12px 28px; border-radius:999px;">
              Reset Password
            </a>
          </div>
          <p style="margin:0; font-size:12px; color:#cbd5e1;">This link expires in <strong>30 minutes</strong> and can only be used once.</p>
        `,
      }),
    });

    return res.status(200).json({
      ok: true,
      message: `Password reset link sent to ${email}. Check your inbox.`,
    });
  } catch (err) {
    return res.status(500).json({ error: err?.message || 'Failed to send password reset email.' });
  }
}
