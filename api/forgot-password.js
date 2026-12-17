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
    const sender = getSmtpUser();
    await transporter.sendMail({
      from: `"Ludo Game Changers" <${sender}>`,
      replyTo: sender,
      to: email,
      subject: 'Password reset link for Ludo Game Changers',
      text: `Hello,\n\nWe received a request to reset the password for ${email}.\n\nOpen this link to set a new password (expires in 30 minutes):\n${resetUrl}\n\nIf you did not request this, you can safely ignore this email.\n\nLudo Game Changers`,
      html: renderEmailTemplate({
        title: 'Reset Your Password',
        subtitle: 'Account security request',
        bodyHtml: `
          <p style="margin:0 0 12px;">Hello,</p>
          <p style="margin:0 0 16px;">We received a request to reset the password for <strong>${email}</strong>.</p>
          <p style="margin:18px 0;">
            <a href="${resetUrl}" style="display:inline-block; background-color:#4f46e5; color:#ffffff; font-weight:600; font-size:14px; text-decoration:none; padding:11px 22px; border-radius:8px;">
              Reset Password
            </a>
          </p>
          <p style="margin:0 0 8px; font-size:12px; color:#64748b;">Or copy and paste this link in your browser:</p>
          <p style="margin:0 0 12px; font-size:12px; color:#4f46e5; word-break:break-all;">${resetUrl}</p>
          <p style="margin:0; font-size:12px; color:#64748b;">This link expires in 30 minutes and can only be used once.</p>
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
