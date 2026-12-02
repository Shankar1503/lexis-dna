module.exports = (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const payload = req.body || {};
  return res.status(200).json({
    success: true,
    message: 'Subscribed to Aetheria engineering briefings.',
    subscriber: { email: payload.email, subscribedAt: new Date().toISOString() }
  });
};
