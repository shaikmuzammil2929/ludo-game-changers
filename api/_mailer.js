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

export function createTransporter() {
  const user = (process.env.SMTP_USER || '').trim();
  const pass = (process.env.SMTP_PASS || '').replace(/\s+/g, '');
  if (!user || !pass) {
    throw new Error('SMTP_USER and SMTP_PASS environment variables are not set in Vercel.');
  }

  const port = Number(process.env.SMTP_PORT || 465);
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port,
    secure: port === 465,
    auth: { user, pass },
    tls: { rejectUnauthorized: false },
  });
}

export function renderEmailTemplate({ title, subtitle, bodyHtml }) {
  return `
    <div style="font-family: 'Segoe UI', Arial, sans-serif; background:#070b2b; padding:32px 16px; color:#ffffff;">
      <div style="max-width:480px; margin:0 auto; background:linear-gradient(180deg,#15125c 0%,#0b0938 100%); border:1.5px solid #fbbf24; border-radius:20px; padding:28px; box-shadow:0 12px 35px rgba(0,0,0,0.5);">
        <div style="text-align:center; margin-bottom:20px;">
          <div style="display:inline-block; background:#dc2626; border:2px solid #fde047; border-radius:999px; padding:6px 18px; font-weight:800; font-size:13px; letter-spacing:1.5px; color:#ffffff;">
            LUDO GAME CHANGERS
          </div>
          <h1 style="margin:14px 0 4px; font-size:22px; color:#fbbf24;">${title}</h1>
          <p style="margin:0; font-size:13px; color:#c7d2fe;">${subtitle}</p>
        </div>
        <div style="background:rgba(15,14,79,0.75); border:1px solid rgba(167,139,250,0.35); border-radius:14px; padding:20px; font-size:14px; line-height:1.6; color:#e0e7ff;">
          ${bodyHtml}
        </div>
        <p style="text-align:center; margin:18px 0 0; font-size:11px; color:#94a3b8;">
          Play • Connect • Win Together — Ludo Game Changers
        </p>
      </div>
    </div>
  `;
}
