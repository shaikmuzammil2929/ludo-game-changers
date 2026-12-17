import crypto from 'crypto';
import nodemailer from 'nodemailer';
import { createClient } from '@supabase/supabase-js';

export function getSupabaseServer() {
  const url =
    process.env.VITE_SUPABASE_URL ||
    process.env.SUPABASE_URL ||
    'https://aqkarzpsrfzcfrjjdqpy.supabase.co';
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY ||
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFxa2FyenBzcmZ6Y2ZyampkcXB5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY4Njc0MTcsImV4cCI6MjExMjQ0MzQxN30.hqEzFWxvS_dN0LlgiFW8zXP-K3ngaWzqIG1qN70YPdU';
  return createClient(url, key);
}

export function sha256(value) {
  return crypto.createHash('sha256').update(String(value)).digest('hex');
}

export function getSmtpUser() {
  return (process.env.SMTP_USER || '').trim();
}

export function createTransporter() {
  const user = getSmtpUser();
  const pass = (process.env.SMTP_PASS || '').replace(/\s+/g, '');
  if (!user || !pass) {
    throw new Error('SMTP_USER and SMTP_PASS environment variables are not set in Vercel.');
  }

  const host = (process.env.SMTP_HOST || 'smtp.gmail.com').trim();
  const port = Number(process.env.SMTP_PORT || 465);

  if (host === 'smtp.gmail.com') {
    return nodemailer.createTransport({
      service: 'gmail',
      auth: { user, pass },
    });
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
    tls: { rejectUnauthorized: false },
  });
}

export function renderEmailTemplate({ title, subtitle, bodyHtml }) {
  return `
<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8" /></head>
<body style="margin:0; padding:24px 12px; background-color:#f8fafc; font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; color:#0f172a;">
  <div style="max-width:520px; margin:0 auto; background-color:#ffffff; border:1px solid #e2e8f0; border-radius:12px; padding:28px;">
    <div style="border-bottom:1px solid #e2e8f0; padding-bottom:14px; margin-bottom:20px;">
      <p style="margin:0; font-size:13px; font-weight:700; color:#4f46e5; letter-spacing:0.5px;">LUDO GAME CHANGERS</p>
      <h1 style="margin:6px 0 4px; font-size:20px; font-weight:700; color:#0f172a;">${title}</h1>
      <p style="margin:0; font-size:13px; color:#64748b;">${subtitle}</p>
    </div>
    <div style="font-size:14px; line-height:1.65; color:#334155;">
      ${bodyHtml}
    </div>
    <div style="border-top:1px solid #e2e8f0; margin-top:24px; padding-top:14px; font-size:12px; color:#94a3b8;">
      This is an automated account security message from Ludo Game Changers.
    </div>
  </div>
</body>
</html>
  `.trim();
}
