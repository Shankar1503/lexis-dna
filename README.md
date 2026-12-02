# Aetheria — Modern Animated Website & Commercial Spatial Platform

A next-generation, highly animated, and production-ready web platform built with semantic HTML5, modern CSS3 (with CSS variables, glassmorphism, GPU-accelerated keyframes), modular vanilla JavaScript, a **native Windows REST API backend & database**, and a **multi-rail payment system**.

---

## 💡 What Is This Platform Useful For?

Aetheria is an all-in-one commercial platform engineered for multiple high-value digital business models:

### 1. High-Converting SaaS & AI Startup Platform
- **Purpose**: Showcase, demonstrate, and sell access to cloud software, AI tools, developer APIs, or spatial computing software.
- **Value**: Instead of static mockups, users can test dynamic features live (the interactive UI studio sandbox), choose subscription tiers (Starter, Professional, Enterprise), apply promotional coupons, and pay through global payment rails.

### 2. Digital UI Component & Web3 Theme Marketplace
- **Purpose**: Sell premium WebGL shaders, CSS glassmorphic design systems, and responsive templates directly to developers, web designers, and creative agencies worldwide.
- **Value**: Supports multi-currency purchases through standard credit cards, Apple/Google Pay, and Web3 crypto wallets (USDT, USDC, SOL, ETH).

### 3. Creative Digital Agency & Studio Showcase
- **Purpose**: High-ticket client conversion engine for web agencies pitching cutting-edge design capabilities.
- **Value**: Instantly establishes credibility with 120 FPS animations, 3D interactive physics, client testimonial slider, validated lead capture, and instant invoice generation.

### 4. Turnkey Monetization Engine
- **Purpose**: Monetize digital products and services immediately without relying on bulky third-party website builders.
- **Value**: Complete out-of-the-box infrastructure with order logging, transaction receipt generation, coupon validation, customer inquiries database, and newsletter CRM.

---

## 💳 Payment System & Checkout Rails

The checkout modal (`openCheckoutModal`) offers a comprehensive multi-rail payment experience:

1. **Credit / Debit Cards (Stripe-Grade Experience)**
   - Interactive 3D virtual card preview that mirrors typed input in real time.
   - Dynamic brand detection (Visa, Mastercard, American Express, Discover) based on BIN prefix.
   - Real-time number formatting, expiry masking, and CVC validation.

2. **Digital Wallets (Apple Pay & Google Pay)**
   - 1-click express checkout buttons with authentic brand styling.
   - Simulated biometric Touch ID / Face ID cryptographic verification.

3. **PayPal Express**
   - 1-click PayPal express authorization flow with buyer protection indicators.

4. **Web3 Crypto (Multi-Chain)**
   - Chain selector: **Ethereum (USDT)**, **Polygon (USDC)**, **Solana (SOL)**, **Arbitrum (ETH)**.
   - Live deposit QR code, copyable wallet address, network gas fee estimation, and Web3 wallet connect simulation.

5. **Instant UPI / Bank Wire**
   - UPI Virtual Payment Address (VPA) input (`user@bank`) with instant validation and QR scan simulation.

6. **Promotional Coupons & Invoicing**
   - Pre-configured discount codes:
     - `AETHERIA50`: 50% Off Launch Special
     - `SPATIAL20`: 20% Off Studio Discount
     - `DEVFREE`: 100% Off Sandbox Access
   - Instant downloadable itemized text/PDF tax invoice (`Aetheria_Receipt_[TxnID].txt`).

---

## 🗄️ Backend Architecture & Database

Aetheria features dual-engine backend data handling:

```
modern-animated-website/
├── backend/
│   ├── data.json         # Persistent JSON database (plans, transactions, inquiries, subscribers, stats)
│   ├── server.ps1        # Native Windows PowerShell REST API server (zero dependencies)
│   ├── server.js         # Node.js Express alternative REST API server
│   └── start-server.bat  # 1-click double-clickable Windows launcher
├── css/
│   ├── style.css         # Core layout, glassmorphism, responsive styles
│   ├── animations.css    # 3D tilt, floating badges, scroll reveal keyframes
│   └── payments.css      # Checkout modal, 3D virtual card, ledger console styles
├── js/
│   ├── backend-api.js    # Client-side API bridge with auto-fallback to persistent LocalStorage
│   ├── animations.js     # IntersectionObserver, cursor spotlight, 3D card physics
│   └── main.js           # Checkout modal, coupon engine, backend ledger modal, forms
└── index.html            # Main platform application
```

### REST API Endpoints:
- `GET  /api/health` — Server heartbeat & port status
- `GET  /api/plans` — Plan tier specifications and prices
- `GET  /api/stats` — Gross revenue, active workspaces, transaction counts
- `GET  /api/transactions` — Full transaction history
- `POST /api/checkout` — Process orders, generate auth codes, record to DB
- `POST /api/contact` — Record customer inquiries into database
- `POST /api/subscribe` — Add emails to newsletter registry
- `GET  /api/coupons` — Verify discount coupon codes

### Live Backend & Ledger Console:
Click the **"Backend & Ledger"** button in the navbar to open the interactive database monitor:
- View live revenue, transaction records, and download past receipts.
- View customer contact messages and newsletter subscribers.
- Run live REST API health checks and export the full database JSON.

---

## 🚀 How to Run

### Option 1: Native Windows REST Backend (Recommended)
1. Double-click [`backend/start-server.bat`](file:///C:/Users/sanja/.gemini/antigravity/scratch/modern-animated-website/backend/start-server.bat), OR run in PowerShell:
   ```powershell
   powershell -File .\backend\server.ps1 -Port 5000
   ```
2. Open [`http://localhost:5000/`](http://localhost:5000/) in Google Chrome or Microsoft Edge.

### Option 2: Standalone Static Mode (Zero Setup)
Simply double-click [`index.html`](file:///C:/Users/sanja/.gemini/antigravity/scratch/modern-animated-website/index.html) in your browser. All checkout flows, coupon calculations, transaction logs, and forms operate seamlessly using the built-in persistent client database engine!
