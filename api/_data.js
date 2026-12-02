// Shared Seed Data for Serverless Edge Functions
const seedData = {
  system: {
    name: "Aetheria Spatial Intelligence Platform",
    version: "3.2.0",
    environment: "production"
  },
  plans: [
    {
      id: "starter",
      name: "Starter",
      priceMonthly: 19,
      priceAnnual: 15,
      description: "Perfect for independent developers and creative hobbyists.",
      features: ["Up to 5 active spatial projects", "Standard 60 FPS animation pipeline", "Community Discord support", "10GB Cloud Storage"]
    },
    {
      id: "pro",
      name: "Professional",
      priceMonthly: 49,
      priceAnnual: 39,
      description: "Built for fast-moving studios delivering high-end client work.",
      features: ["Unlimited spatial projects", "120 FPS high-refresh rate shaders", "Real-time multi-collaborator sync", "Priority 24/7 SLA engineer assistance"]
    },
    {
      id: "enterprise",
      name: "Enterprise",
      priceMonthly: 199,
      priceAnnual: 159,
      description: "For large scale production, dedicated edge compute & SSO.",
      features: ["Custom dedicated edge deployments", "SAML SSO & Role-based governance", "Dedicated solution architect", "99.99% Uptime SLA guarantee"]
    }
  ],
  coupons: [
    { code: "AETHERIA50", discountPercent: 50, description: "50% Special Launch Discount" },
    { code: "SPATIAL20", discountPercent: 20, description: "20% Early Bird Studio Discount" },
    { code: "DEVFREE", discountPercent: 100, description: "100% Full Sandbox Grant" }
  ],
  transactions: [
    {
      id: "TXN-849201",
      customerName: "Elena Vance",
      customerEmail: "elena.vance@blackmesa.tech",
      plan: "Professional",
      billingCycle: "Annual",
      amount: 468.00,
      paymentMethod: "Credit Card",
      status: "Completed",
      timestamp: "2026-10-08T09:14:22Z",
      authCode: "AUTH_99214A"
    },
    {
      id: "TXN-849198",
      customerName: "Marcus Thorne",
      customerEmail: "marcus@neocortex.design",
      plan: "Starter",
      billingCycle: "Monthly",
      amount: 19.00,
      paymentMethod: "Apple Pay",
      status: "Completed",
      timestamp: "2026-10-07T18:42:10Z",
      authCode: "AUTH_77192C"
    }
  ],
  inquiries: [
    {
      id: "INQ-1049",
      name: "Sarah Jenkins",
      email: "sarah.j@quantum-vr.com",
      message: "Looking to integrate Aetheria spatial shaders into our mixed-reality automotive dashboard mockup.",
      timestamp: "2026-10-08T08:12:00Z",
      status: "Responded"
    }
  ],
  subscribers: [
    { email: "alex.dev@frontier-ui.com", subscribedAt: "2026-10-08T10:15:00Z" }
  ],
  stats: {
    totalRevenueUSD: 2912.00,
    activeSubscribersCount: 1285,
    activeWorkspaces: 349,
    shaderPipelineOpsPerSec: "1.42M",
    uptimePercentage: 99.98
  }
};

module.exports = { seedData };
