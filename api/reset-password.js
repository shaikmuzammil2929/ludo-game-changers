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
    const token = String(req.body?.token || '').trim();
    const newPassword = String(req.body?.password || '');

    if (!token || newPassword.length < 6) {
      return res.status(400).json({ error: 'Valid token and password (min 6 chars) are required.' });
    }

    const supabase = getSupabaseServer();
    const tokenHash = sha256(token);

    const { data: record, error } = await supabase
      .from('password_resets')
      .select('*')
      .eq('token_hash', tokenHash)
      .maybeSingle();

    if (error || !record) {
      return res.status(400).json({ error: 'Invalid or unknown password reset link.' });
    }

    if (record.used) {
      return res.status(400).json({ error: 'This password reset link has already been used.' });
    }

    if (new Date(record.expires_at).getTime() < Date.now()) {
      return res.status(400).json({ error: 'This password reset link has expired.' });
    }

    // Update password in Supabase Auth if service role key is configured
    if (process.env.SUPABASE_SERVICE_ROLE_KEY) {
      const { data: listData } = await supabase.auth.admin.listUsers();
      const targetUser = listData?.users?.find(
        (u) => u.email?.toLowerCase() === record.email.toLowerCase()
      );
      if (targetUser) {
        const { error: updErr } = await supabase.auth.admin.updateUserById(targetUser.id, {
          password: newPassword,
        });
        if (updErr) {
          return res.status(500).json({ error: updErr.message });
        }
      }
    }

    await supabase
      .from('password_resets')
      .update({ used: true })
      .eq('id', record.id);

    const transporter = createTransporter();
    const sender = getSmtpUser();
    await transporter.sendMail({
      from: `"Ludo Game Changers" <${sender}>`,
      replyTo: sender,
      to: record.email,
      subject: 'Your Ludo Game Changers password was updated',
      text: `Hello,\n\nYour Ludo Game Changers password for ${record.email} has been updated.\n\nIf you did not make this change, please contact support immediately.\n\nLudo Game Changers`,
      html: renderEmailTemplate({
        title: 'Password Updated',
        subtitle: 'Security confirmation',
        bodyHtml: `
          <p style="margin:0 0 10px;">Your Ludo Game Changers password for <strong>${record.email}</strong> has been updated.</p>
          <p style="margin:0; font-size:13px; color:#64748b;">If you did not make this change, contact support immediately.</p>
        `,
      }),
    });

    return res.status(200).json({ ok: true, message: 'Password updated successfully.' });
  } catch (err) {
    return res.status(500).json({ error: err?.message || 'Failed to reset password.' });
  }
}
