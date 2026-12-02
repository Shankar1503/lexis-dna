module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();

  try {
    const payload = req.body || {};
    const inqId = 'INQ-' + Math.floor(1000 + Math.random() * 9000);
    const inquiry = {
      id: inqId,
      name: payload.name,
      email: payload.email,
      message: payload.message,
      timestamp: new Date().toISOString(),
      status: 'Pending'
    };

    // If an external webhook is configured (e.g. Formspree/Zapier/Discord), forward it
    if (process.env.CONTACT_WEBHOOK_URL) {
      try {
        await fetch(process.env.CONTACT_WEBHOOK_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(inquiry)
        });
      } catch (e) {
        console.warn('Webhook forwarding failed:', e.message);
      }
    }

    return res.status(200).json({
      success: true,
      message: 'Inquiry logged successfully. Engineering team dispatched.',
      inquiry
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
};
