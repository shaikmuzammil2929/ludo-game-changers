import crypto from 'crypto';
import { getSupabaseServer } from './_mailer.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      email,
    } = req.body || {};

    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !cleanEmail) {
      return res.status(400).json({ error: 'Missing Razorpay payment verification fields.' });
    }

    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keySecret) {
      return res.status(500).json({ error: 'RAZORPAY_KEY_SECRET is not configured on the server.' });
    }

    // Verify HMAC-SHA256 signature
    const expectedSignature = crypto
      .createHmac('sha256', keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({ error: 'Invalid payment signature. Verification failed.' });
    }

    const supabase = getSupabaseServer();

    // Prevent duplicate payment credits
    const { data: depositRow, error: depErr } = await supabase
      .from('deposits')
      .select('*')
      .eq('gateway_ref', razorpay_order_id)
      .maybeSingle();

    if (depErr || !depositRow) {
      return res.status(404).json({ error: 'Deposit order record not found.' });
    }

    if (depositRow.status === 'completed') {
      return res.status(200).json({
        ok: true,
        alreadyCredited: true,
        amount: Number(depositRow.amount),
      });
    }

    const amount = Number(depositRow.amount);

    // Mark deposit completed
    await supabase
      .from('deposits')
      .update({
        status: 'completed',
        gateway_ref: razorpay_payment_id,
      })
      .eq('id', depositRow.id);

    // Credit user's wallet & total_deposits
    const { data: profile } = await supabase
      .from('profiles')
      .select('wallet_balance, total_deposits')
      .eq('email', cleanEmail)
      .maybeSingle();

    if (profile) {
      await supabase
        .from('profiles')
        .update({
          wallet_balance: Number(profile.wallet_balance || 0) + amount,
          total_deposits: Number(profile.total_deposits || 0) + amount,
        })
        .eq('email', cleanEmail);
    }

    // Insert credit transaction
    const txnCode = `TXN-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 899)}`;
    await supabase.from('transactions').insert({
      txn_code: txnCode,
      user_email: cleanEmail,
      title: `Razorpay Deposit (${razorpay_payment_id})`,
      category: 'deposit',
      amount,
      type: 'credit',
      status: 'Completed',
    });

    return res.status(200).json({
      ok: true,
      amount,
      paymentId: razorpay_payment_id,
    });
  } catch (err) {
    return res.status(500).json({ error: err?.message || 'Payment verification failed.' });
  }
}
