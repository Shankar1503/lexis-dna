/**
 * Serverless Stripe Checkout Session Generator
 * If STRIPE_SECRET_KEY is configured in .env / Vercel Environment Variables,
 * this endpoint creates a live hosted Stripe Checkout URL.
 */

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const stripeKey = process.env.STRIPE_SECRET_KEY;
  const payload = req.body || {};
  const origin = req.headers.origin || process.env.APP_URL || 'https://aetheria.studio';

  if (!stripeKey) {
    // If Stripe key is not configured, inform the client to use built-in multi-rail checkout
    return res.status(200).json({
      liveStripeAvailable: false,
      message: 'Stripe secret key not configured in environment. Using built-in Aetheria multi-rail checkout.'
    });
  }

  try {
    const stripe = require('stripe')(stripeKey);
    const amountInCents = Math.round((parseFloat(payload.amount) || 49) * 100);

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: `Aetheria ${payload.plan || 'Professional'} Subscription`,
              description: `Spatial UI Engine — ${payload.billingCycle || 'Monthly'} Billing`
            },
            unit_amount: amountInCents
          },
          quantity: 1
        }
      ],
      mode: 'payment',
      customer_email: payload.customerEmail,
      success_url: `${origin}/?session_id={CHECKOUT_SESSION_ID}&status=success`,
      cancel_url: `${origin}/?status=cancelled`
    });

    return res.status(200).json({
      liveStripeAvailable: true,
      url: session.url,
      sessionId: session.id
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
};
