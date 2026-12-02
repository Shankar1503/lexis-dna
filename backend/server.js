/**
 * AETHERIA - Node.js Express REST API & Static Server
 * Alternative backend runner for environments with Node.js installed.
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 5000;
const ROOT_DIR = path.resolve(__dirname, '..');
const DATA_FILE = path.join(__dirname, 'data.json');

function loadData() {
  if (fs.existsSync(DATA_FILE)) {
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  }
  return { plans: [], transactions: [], inquiries: [], subscribers: [], stats: {} };
}

function saveData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.webmanifest': 'application/manifest+json'
};

const server = http.createServer((req, res) => {
  // CORS Headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS, PUT, DELETE');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    return res.end();
  }

  const parsedUrl = new URL(req.url, `http://localhost:${PORT}`);
  const pathname = parsedUrl.pathname;

  // API Routes
  if (pathname.startsWith('/api/')) {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    const data = loadData();

    if (pathname === '/api/health' && req.method === 'GET') {
      return res.end(JSON.stringify({ status: 'online', server: 'Aetheria-Node-REST-API', port: PORT }));
    }

    if (pathname === '/api/plans' && req.method === 'GET') {
      return res.end(JSON.stringify({ success: true, plans: data.plans }));
    }

    if (pathname === '/api/stats' && req.method === 'GET') {
      return res.end(JSON.stringify({
        success: true,
        stats: data.stats,
        totalTransactions: data.transactions.length,
        totalInquiries: data.inquiries.length,
        totalSubscribers: data.subscribers.length
      }));
    }

    if (pathname === '/api/transactions' && req.method === 'GET') {
      return res.end(JSON.stringify({ success: true, count: data.transactions.length, transactions: data.transactions }));
    }

    if (pathname === '/api/checkout' && req.method === 'POST') {
      let body = '';
      req.on('data', chunk => body += chunk);
      req.on('end', () => {
        const payload = JSON.parse(body || '{}');
        const txnId = 'TXN-' + Math.floor(100000 + Math.random() * 900000);
        const authCode = 'AUTH_' + Math.random().toString(36).substring(2, 10).toUpperCase();

        const newTxn = {
          id: txnId,
          customerName: payload.customerName || 'Verified Customer',
          customerEmail: payload.customerEmail || 'customer@aetheria.studio',
          plan: payload.plan || 'Professional',
          billingCycle: payload.billingCycle || 'Monthly',
          amount: parseFloat(payload.amount) || 49,
          currency: 'USD',
          paymentMethod: payload.paymentMethod || 'Credit Card',
          cardLast4: payload.cardLast4 || null,
          cryptoTxHash: payload.cryptoTxHash || null,
          status: 'Completed',
          timestamp: new Date().toISOString(),
          authCode: authCode
        };

        data.transactions.unshift(newTxn);
        if (data.stats) {
          data.stats.totalRevenueUSD = (data.stats.totalRevenueUSD || 0) + newTxn.amount;
          data.stats.activeSubscribersCount = (data.stats.activeSubscribersCount || 0) + 1;
        }
        saveData(data);

        return res.end(JSON.stringify({ success: true, message: 'Payment authorized.', transaction: newTxn }));
      });
      return;
    }

    if (pathname === '/api/contact' && req.method === 'POST') {
      let body = '';
      req.on('data', chunk => body += chunk);
      req.on('end', () => {
        const payload = JSON.parse(body || '{}');
        const inq = {
          id: 'INQ-' + Math.floor(1000 + Math.random() * 9000),
          name: payload.name,
          email: payload.email,
          message: payload.message,
          timestamp: new Date().toISOString(),
          status: 'Pending'
        };
        data.inquiries.unshift(inq);
        saveData(data);
        return res.end(JSON.stringify({ success: true, inquiry: inq }));
      });
      return;
    }

    if (pathname === '/api/subscribe' && req.method === 'POST') {
      let body = '';
      req.on('data', chunk => body += chunk);
      req.on('end', () => {
        const payload = JSON.parse(body || '{}');
        const sub = { email: payload.email, subscribedAt: new Date().toISOString() };
        data.subscribers.unshift(sub);
        saveData(data);
        return res.end(JSON.stringify({ success: true, subscriber: sub }));
      });
      return;
    }

    if (pathname === '/api/coupons' && req.method === 'GET') {
      return res.end(JSON.stringify({ success: true, coupons: data.coupons }));
    }

    res.writeHead(404);
    return res.end(JSON.stringify({ error: 'Endpoint not found' }));
  }

  // Static File Fallback
  let relPath = pathname.replace(/^\//, '');
  if (!relPath) relPath = 'index.html';
  const filePath = path.join(ROOT_DIR, relPath);

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      return res.end('404 Not Found');
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(res);
  });
});

server.listen(PORT, () => {
  console.log(`[AETHERIA] Node Server running at http://localhost:${PORT}/`);
});
