const { seedData } = require('./_data');

module.exports = (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();

  res.status(200).json({
    success: true,
    stats: seedData.stats,
    totalTransactions: seedData.transactions.length,
    totalInquiries: seedData.inquiries.length,
    totalSubscribers: seedData.subscribers.length
  });
};
