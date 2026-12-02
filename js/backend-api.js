/**
 * AETHERIA — Backend Data & API Service Bridge
 * Automatically connects to the local REST API server (http://localhost:5000)
 * and seamlessly synchronizes with persistent browser storage if running standalone.
 */

(function (window) {
  'use strict';

  const API_BASE_URL = 'http://localhost:5000/api';
  const STORAGE_KEY = 'aetheria_backend_db_v3';

  // Seed fallback data for standalone/client mode
  const DEFAULT_SEED_DATA = {
    plans: [
      {
        id: 'starter',
        name: 'Starter',
        priceMonthly: 19,
        priceAnnual: 15,
        description: 'Perfect for independent developers and creative hobbyists.',
        features: ['Up to 5 active spatial projects', 'Standard 60 FPS animation pipeline', 'Community Discord support', '10GB Cloud Storage']
      },
      {
        id: 'pro',
        name: 'Professional',
        priceMonthly: 49,
        priceAnnual: 39,
        description: 'Built for fast-moving studios delivering high-end client work.',
        features: ['Unlimited spatial projects', '120 FPS high-refresh rate shaders', 'Real-time multi-collaborator sync', 'Priority 24/7 SLA engineer assistance', 'Custom domain mapping']
      },
      {
        id: 'enterprise',
        name: 'Enterprise',
        priceMonthly: 199,
        priceAnnual: 159,
        description: 'For large scale production, dedicated edge compute & SSO.',
        features: ['Custom dedicated edge deployments', 'SAML SSO & Role-based governance', 'Dedicated solution architect', 'Unlimited compute hours', '99.99% Uptime SLA guarantee']
      }
    ],
    coupons: [
      { code: 'AETHERIA50', discountPercent: 50, description: '50% Special Launch Discount' },
      { code: 'SPATIAL20', discountPercent: 20, description: '20% Early Bird Studio Discount' },
      { code: 'DEVFREE', discountPercent: 100, description: '100% Full Sandbox Grant' }
    ],
    transactions: [
      {
        id: 'TXN-849201',
        customerName: 'Elena Vance',
        customerEmail: 'elena.vance@blackmesa.tech',
        plan: 'Professional',
        billingCycle: 'Annual',
        amount: 468.00,
        currency: 'USD',
        paymentMethod: 'Credit Card',
        cardLast4: '4242',
        status: 'Completed',
        timestamp: '2026-10-08T09:14:22Z',
        authCode: 'AUTH_99214A'
      },
      {
        id: 'TXN-849198',
        customerName: 'Marcus Thorne',
        customerEmail: 'marcus@neocortex.design',
        plan: 'Starter',
        billingCycle: 'Monthly',
        amount: 19.00,
        currency: 'USD',
        paymentMethod: 'Apple Pay',
        cardLast4: '8812',
        status: 'Completed',
        timestamp: '2026-10-07T18:42:10Z',
        authCode: 'AUTH_77192C'
      },
      {
        id: 'TXN-849185',
        customerName: 'Satoshi Studio DAO',
        customerEmail: 'treasury@satoshi-dao.eth',
        plan: 'Enterprise',
        billingCycle: 'Annual',
        amount: 1908.00,
        currency: 'USD',
        paymentMethod: 'Web3 Crypto (USDT)',
        cardLast4: null,
        cryptoTxHash: '0x3f7a19c4b8812e9...',
        status: 'Completed',
        timestamp: '2026-10-06T14:20:05Z',
        authCode: 'AUTH_W3_8820'
      },
      {
        id: 'TXN-849170',
        customerName: 'Dr. Aris Thorne',
        customerEmail: 'aris@synapse-ai.io',
        plan: 'Professional',
        billingCycle: 'Monthly',
        amount: 49.00,
        currency: 'USD',
        paymentMethod: 'PayPal',
        cardLast4: null,
        paypalOrderId: 'PAYPAL_994101',
        status: 'Completed',
        timestamp: '2026-10-05T11:08:33Z',
        authCode: 'AUTH_PP_6619'
      }
    ],
    inquiries: [
      {
        id: 'INQ-1049',
        name: 'Sarah Jenkins',
        email: 'sarah.j@quantum-vr.com',
        message: 'Looking to integrate Aetheria spatial shaders into our mixed-reality automotive dashboard mockup.',
        timestamp: '2026-10-08T08:12:00Z',
        status: 'Responded'
      },
      {
        id: 'INQ-1048',
        name: 'Kenji Sato',
        email: 'kenji@tokyo-design-lab.jp',
        message: 'Inquiring about custom enterprise shader pipeline and multi-region deployment SLA.',
        timestamp: '2026-10-07T16:30:00Z',
        status: 'Pending'
      }
    ],
    subscribers: [
      { email: 'alex.dev@frontier-ui.com', subscribedAt: '2026-10-08T10:15:00Z' },
      { email: 'clara.ux@vividmotion.design', subscribedAt: '2026-10-07T12:05:00Z' },
      { email: 'founder@hyperstack.ai', subscribedAt: '2026-10-06T19:40:00Z' }
    ],
    stats: {
      totalRevenueUSD: 2444.00,
      activeSubscribersCount: 1284,
      activeWorkspaces: 349,
      shaderPipelineOpsPerSec: '1.42M',
      uptimePercentage: 99.98
    }
  };

  class AetheriaAPIService {
    constructor() {
      this.isServerOnline = false;
      this.checkedServer = false;
      this.initLocalStore();
      this.pingServer();
    }

    initLocalStore() {
      try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (!stored) {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_SEED_DATA));
        }
      } catch (e) {
        console.warn('[Aetheria API] LocalStorage unavailable; running in memory.', e);
      }
    }

    getLocalData() {
      try {
        const stored = localStorage.getItem(STORAGE_KEY);
        return stored ? JSON.parse(stored) : JSON.parse(JSON.stringify(DEFAULT_SEED_DATA));
      } catch (e) {
        return JSON.parse(JSON.stringify(DEFAULT_SEED_DATA));
      }
    }

    saveLocalData(data) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      } catch (e) {
        console.error('[Aetheria API] Failed to write to local storage', e);
      }
    }

    async pingServer() {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 1200);
        const res = await fetch(`${API_BASE_URL}/health`, { signal: controller.signal, mode: 'cors' });
        clearTimeout(timeoutId);
        if (res.ok) {
          this.isServerOnline = true;
          this.checkedServer = true;
          window.dispatchEvent(new CustomEvent('aetheria:server-status', { detail: { online: true } }));
          return true;
        }
      } catch (err) {
        // Backend not running on localhost:5000, graceful fallback
      }
      this.isServerOnline = false;
      this.checkedServer = true;
      window.dispatchEvent(new CustomEvent('aetheria:server-status', { detail: { online: false } }));
      return false;
    }

    async getPlans() {
      if (this.isServerOnline) {
        try {
          const res = await fetch(`${API_BASE_URL}/plans`);
          if (res.ok) {
            const data = await res.json();
            return data.plans;
          }
        } catch (e) { /* fallback */ }
      }
      return this.getLocalData().plans;
    }

    async getStats() {
      if (this.isServerOnline) {
        try {
          const res = await fetch(`${API_BASE_URL}/stats`);
          if (res.ok) {
            const data = await res.json();
            return data;
          }
        } catch (e) { /* fallback */ }
      }
      const data = this.getLocalData();
      return {
        success: true,
        stats: data.stats,
        totalTransactions: data.transactions.length,
        totalInquiries: data.inquiries.length,
        totalSubscribers: data.subscribers.length
      };
    }

    async getTransactions() {
      if (this.isServerOnline) {
        try {
          const res = await fetch(`${API_BASE_URL}/transactions`);
          if (res.ok) {
            const data = await res.json();
            return data.transactions;
          }
        } catch (e) { /* fallback */ }
      }
      return this.getLocalData().transactions;
    }

    async getInquiries() {
      if (this.isServerOnline) {
        try {
          const res = await fetch(`${API_BASE_URL}/inquiries`);
          if (res.ok) {
            const data = await res.json();
            return data.inquiries;
          }
        } catch (e) { /* fallback */ }
      }
      return this.getLocalData().inquiries;
    }

    async validateCoupon(code) {
      if (!code) return { valid: false };
      const normalized = code.trim().toUpperCase();
      const data = this.getLocalData();
      const match = data.coupons.find(c => c.code === normalized);
      if (match) {
        return { valid: true, coupon: match };
      }
      return { valid: false, message: 'Invalid or expired coupon code' };
    }

    async processCheckout(orderData) {
      if (this.isServerOnline) {
        try {
          const res = await fetch(`${API_BASE_URL}/checkout`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(orderData)
          });
          if (res.ok) {
            const result = await res.json();
            // Sync locally as well
            this.recordLocalTransaction(result.transaction);
            return result;
          }
        } catch (e) {
          console.warn('[Aetheria API] REST Checkout failed, falling back to local DB', e);
        }
      }

      // Local / Offline Simulation
      const txnId = 'TXN-' + Math.floor(100000 + Math.random() * 900000);
      const authCode = 'AUTH_' + Math.random().toString(36).substring(2, 10).toUpperCase();

      const newTxn = {
        id: txnId,
        customerName: orderData.customerName || 'Verified Customer',
        customerEmail: orderData.customerEmail || 'customer@aetheria.studio',
        plan: orderData.plan || 'Professional',
        billingCycle: orderData.billingCycle || 'Monthly',
        amount: parseFloat(orderData.amount) || 49,
        currency: 'USD',
        paymentMethod: orderData.paymentMethod || 'Credit Card',
        cardLast4: orderData.cardLast4 || null,
        cryptoTxHash: orderData.cryptoTxHash || null,
        status: 'Completed',
        timestamp: new Date().toISOString(),
        authCode: authCode
      };

      this.recordLocalTransaction(newTxn);

      return {
        success: true,
        message: 'Payment authorized and securely settled.',
        transaction: newTxn,
        isLocalFallback: !this.isServerOnline
      };
    }

    recordLocalTransaction(txn) {
      const data = this.getLocalData();
      data.transactions.unshift(txn);
      if (data.stats) {
        data.stats.totalRevenueUSD = (data.stats.totalRevenueUSD || 0) + txn.amount;
        data.stats.activeSubscribersCount = (data.stats.activeSubscribersCount || 0) + 1;
      }
      this.saveLocalData(data);
    }

    async submitContact(inquiryData) {
      if (this.isServerOnline) {
        try {
          const res = await fetch(`${API_BASE_URL}/contact`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(inquiryData)
          });
          if (res.ok) {
            const result = await res.json();
            this.recordLocalInquiry(result.inquiry);
            return result;
          }
        } catch (e) { /* fallback */ }
      }

      const inqId = 'INQ-' + Math.floor(1000 + Math.random() * 9000);
      const newInq = {
        id: inqId,
        name: inquiryData.name,
        email: inquiryData.email,
        message: inquiryData.message,
        timestamp: new Date().toISOString(),
        status: 'Pending'
      };

      this.recordLocalInquiry(newInq);
      return { success: true, inquiry: newInq, isLocalFallback: !this.isServerOnline };
    }

    recordLocalInquiry(inq) {
      const data = this.getLocalData();
      data.inquiries.unshift(inq);
      this.saveLocalData(data);
    }

    async subscribeNewsletter(email) {
      if (this.isServerOnline) {
        try {
          const res = await fetch(`${API_BASE_URL}/subscribe`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email })
          });
          if (res.ok) {
            const result = await res.json();
            this.recordLocalSubscriber(result.subscriber);
            return result;
          }
        } catch (e) { /* fallback */ }
      }

      const newSub = { email, subscribedAt: new Date().toISOString() };
      this.recordLocalSubscriber(newSub);
      return { success: true, subscriber: newSub, isLocalFallback: !this.isServerOnline };
    }

    recordLocalSubscriber(sub) {
      const data = this.getLocalData();
      data.subscribers.unshift(sub);
      this.saveLocalData(data);
    }

    resetDatabase() {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_SEED_DATA));
      return DEFAULT_SEED_DATA;
    }
  }

  window.AetheriaAPI = new AetheriaAPIService();
})(window);
