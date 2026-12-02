# 🚀 Aetheria — Complete Production Deployment Guide

This repository is fully configured and ready for production deployment across all major cloud providers. Everything needed for hosting, serverless functions, security headers, SEO, and containerization is included.

---

## ⚡ Deployment Options At a Glance

| Host / Platform | Best For | Setup Time | Cost | Backend Support |
| :--- | :--- | :--- | :--- | :--- |
| **[Vercel](#1-deploy-to-vercel-recommended)** | **Recommended:** Instant deployment, automatic HTTPS, global edge CDN | ~1 min | Free Tier | Serverless Edge API (`/api/*`) |
| **[Netlify](#2-deploy-to-netlify)** | Drag-and-drop or Git continuous deployment | ~1 min | Free Tier | Static + Serverless Edge |
| **[Render / Railway](#3-deploy-to-render-or-railway)** | Full Node.js production service with persistent files | ~2 min | Free Tier / Low | Persistent Node REST Server |
| **[Docker / VPS](#4-deploy-with-docker-on-any-vps)** | Self-hosted control (AWS, DigitalOcean, Linode, Hetzner) | ~3 min | $4–$6/mo | Full Containerized Stack |
| **[GitHub Pages](#5-deploy-to-github-pages-free-static)** | Quick demo / portfolio showcasing | ~2 min | 100% Free | Resilient Client-Side DB |

---

## 1. Deploy to Vercel (Recommended)

Vercel provides the fastest deployment with pre-configured serverless functions in the `api/` directory and production caching rules in [`vercel.json`](file:///c:/Users/sanja/.gemini/antigravity/scratch/modern-animated-website/vercel.json).

### Steps:
1. **Initialize Git & Push to GitHub**:
   ```bash
   git init
   git add .
   git commit -m "Initial production commit"
   # Push to your GitHub / GitLab / Bitbucket repository:
   git remote add origin https://github.com/YOUR_USERNAME/aetheria-platform.git
   git branch -M main
   git push -u origin main
   ```
2. **Import to Vercel**:
   - Navigate to [vercel.com](https://vercel.com/) and sign in.
   - Click **"Add New..."** -> **"Project"**.
   - Select your `aetheria-platform` repository.
3. **Deploy**:
   - Framework Preset: **Other** (Root directory: `./`)
   - Click **"Deploy"**.
4. In under 30 seconds, your site will be live at `https://your-project.vercel.app` with an automatic SSL certificate.

### (Optional) Add Live Stripe Keys on Vercel:
In your Vercel Project Dashboard -> **Settings** -> **Environment Variables**:
- `STRIPE_SECRET_KEY`: `sk_live_...`
- `STRIPE_PUBLISHABLE_KEY`: `pk_live_...`
- `APP_URL`: `https://your-project.vercel.app`

---

## 2. Deploy to Netlify

Netlify is pre-configured via [`netlify.toml`](file:///c:/Users/sanja/.gemini/antigravity/scratch/modern-animated-website/netlify.toml).

### Option A: Drag & Drop (Zero Git needed)
1. Go to [app.netlify.com/drop](https://app.netlify.com/drop).
2. Drag and drop the `modern-animated-website` project folder directly into your browser window.
3. Your site is deployed live in seconds.

### Option B: Continuous Deployment via Git
1. Go to [Netlify Dashboard](https://app.netlify.com/) -> **"Add new site"** -> **"Import an existing project"**.
2. Select your GitHub repository.
3. Build command: leave blank or `npm run build`.
4. Publish directory: `.`
5. Click **"Deploy Site"**.

---

## 3. Deploy to Render or Railway

For users wanting a traditional long-running Node.js web server:

### Deploying to Render:
1. Create a free account at [render.com](https://render.com/).
2. Click **"New +"** -> **"Web Service"**.
3. Connect your repository.
4. Settings:
   - **Environment**: `Node`
   - **Build Command**: `npm run build`
   - **Start Command**: `npm start`
5. Click **"Create Web Service"**.

---

## 4. Deploy with Docker on Any VPS

You can deploy anywhere running Docker using the included [`Dockerfile`](file:///c:/Users/sanja/.gemini/antigravity/scratch/modern-animated-website/Dockerfile) and [`docker-compose.yml`](file:///c:/Users/sanja/.gemini/antigravity/scratch/modern-animated-website/docker-compose.yml):

```bash
# Clone repository onto your VPS
git clone https://github.com/YOUR_USERNAME/aetheria-platform.git
cd aetheria-platform

# Build and start container in the background
docker compose up -d
```
The application will listen on port `5000`. You can pair it with Nginx or Caddy for domain reverse-proxying.

---

## 5. Deploy to GitHub Pages (Free Static)

1. In your GitHub repository -> **Settings** -> **Pages**.
2. Under **Build and deployment** -> **Source**: select **Deploy from a branch**.
3. Select branch: `main` / folder: `/ (root)`.
4. Click **Save**.
5. Your platform will be accessible at `https://YOUR_USERNAME.github.io/aetheria-platform/`.
   *(All checkout, coupon calculation, inquiries, and transaction tracking will seamlessly operate using the resilient client-side persistent storage engine).*

---

## 📋 Post-Deployment Checklist

- [ ] **Custom Domain**: Connect your domain (e.g. `aetheria.studio`) via DNS `CNAME` or `A` records.
- [ ] **Search Engine Indexing**: Submit `https://your-domain.com/sitemap.xml` to [Google Search Console](https://search.google.com/search-console).
- [ ] **Contact Form Webhook**: Set `CONTACT_WEBHOOK_URL` in your host's environment settings (supports [Formspree](https://formspree.io/), Zapier, or Discord webhooks).
- [ ] **Test Checkout**: Verify coupons (`AETHERIA50`, `SPATIAL20`, `DEVFREE`) and test-pay using cards, Apple Pay, PayPal, or Crypto.
- [ ] **Open Backend Ledger**: Click **"Backend & Ledger"** in the top navigation bar to review stored transactions and customer inquiries.
