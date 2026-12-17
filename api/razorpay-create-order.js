import { getSupabaseServer } from './_mailer.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const amount = Number(req.body?.amount || 0);
    const email = String(req.body?.email || '').trim().toLowerCase();
    const paymentMethod = String(req.body?.paymentMethod || 'Razorpay');

    if (!amount || amount < 10) {
      return res.status(400).json({ error: 'Minimum deposit amount is ₹10.' });
    }
    if (!email) {
      return res.status(400).json({ error: 'User email is required.' });
    }

    const keyId = process.env.RAZORPAY_KEY_ID || process.env.VITE_RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keyId || !keySecret) {
      return res.status(500).json({
        error: 'Razorpay credentials (RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET) are not configured on the server.',
      });
    }

    const depositCode = `DEP-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 899)}`;
    const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString('base64');

    const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${authHeader}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: Math.round(amount * 100), // paise
        currency: 'INR',
        receipt: depositCode,
        notes: { email, paymentMethod },
      }),
    });

    const orderData = await rzpRes.json();
    if (!rzpRes.ok || !orderData?.id) {
      return res.status(500).json({
        error: orderData?.error?.description || 'Failed to create Razorpay order.',
      });
    }

    const supabase = getSupabaseServer();
    await supabase.from('deposits').insert({
      deposit_code: depositCode,
      user_email: email,
      amount,
      payment_method: paymentMethod,
      gateway_ref: orderData.id,
      status: 'pending',
    });

    return res.status(200).json({
      orderId: orderData.id,
      amount: orderData.amount,
      currency: orderData.currency,
      keyId,
      depositCode,
    });
  } catch (err) {
    return res.status(500).json({ error: err?.message || 'Unable to initiate Razorpay order.' });
  }
}
