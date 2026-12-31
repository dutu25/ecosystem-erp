# Hybrid Deployment Guide: Cloud Compute + Local Database

This guide outlines how to deploy your monorepo (`ecosystem-erp`) computing services (Frontends & Backends) to **Free Tier Cloud Platforms** (Vercel, Koyeb/Render) while keeping heavy **Database (PostgreSQL) and Redis running locally on your MacBook** to save MacBook CPU/RAM and handle large local datasets without cloud costs.

---

## 🏗️ Architecture Overview

```text
 [ MacBook (Local - Data & Cache) ]
   ├── PostgreSQL (Port 5432) ──┐
   ├── Redis      (Port 6379) ──┼──> [ Cloudflare Tunnel / Ngrok ] 
   └────────────────────────────┘                 │
                                                  ▼ (Secure TCP Tunnel)
 [ Cloud Free Tier (Compute) ]                    │
   ├── Auth Service (Koyeb / Render) ─────────────┘
   ├── Logistics API (Koyeb / Render) ────────────┘
   ├── Shell Portal (Vercel) ─────────────────────> Calls APIs on Cloud
   └── Project Logistics (Vercel) ────────────────> Calls APIs on Cloud
```

---

## Step 1: Run Database & Redis Locally on MacBook

Start your local database and cache services using Docker Compose:

```bash
docker compose -f docker-compose.local.yml up -d postgres redis
```

---

## Step 2: Expose Local DB to Cloud via Secure Tunnel

Since your backend services will run on cloud platforms (Koyeb/Render), they need a secure way to connect to your local PostgreSQL (`5432`) and Redis (`6379`).

### Option A: Using Cloudflare Tunnel (`cloudflared`) - Recommended
1. Install Cloudflare Tunnel:
   ```bash
   brew install cloudflare/cloudflare/cloudflared
   ```
2. Authenticate and create a TCP tunnel to localhost:5432 (PostgreSQL) and localhost:6379 (Redis).

### Option B: Using Ngrok (Quick & Easy)
1. Install Ngrok:
   ```bash
   brew install ngrok/core/ngrok
   ```
2. Expose PostgreSQL:
   ```bash
   ngrok tcp 5432
   ```
   *Ngrok will give you an address like `tcp://0.tcp.ngrok.io:12345`.*
3. Expose Redis (in another terminal):
   ```bash
   ngrok tcp 6379
   ```

---

## Step 3: Deploy Backend Services (Cloud Compute)

Because this is a **Turborepo Monorepo**, the build context **must be the repository root (`.`)**, so that shared packages (`packages/ui-kit`, `packages/shared-types`) are available during build time.

### Platform: Koyeb or Render (Free Tier Docker Support)

#### 1. Auth Service (`services/auth-service`)
* **Repository:** `your-github-username/ecosystem-erp`
* **Dockerfile Path:** `services/auth-service/Dockerfile`
* **Build Context / Root Directory:** `.` (Repository Root)
* **Port:** `3001`
* **Environment Variables:**
  ```env
  PORT=3001
  DATABASE_URL=postgres://admin:password123@0.tcp.ngrok.io:PORT/ecosystem_dev
  REDIS_URL=redis://0.tcp.ngrok.io:PORT
  COOKIE_DOMAIN=your-cloud-backend-domain.com
  ```

#### 2. Logistics API (`services/logistics-api`)
* **Repository:** `your-github-username/ecosystem-erp`
* **Dockerfile Path:** `services/logistics-api/Dockerfile`
* **Build Context / Root Directory:** `.` (Repository Root)
* **Port:** `3003`
* **Environment Variables:**
  ```env
  PORT=3003
  DATABASE_URL=postgres://admin:password123@0.tcp.ngrok.io:PORT/ecosystem_dev
  ```

---

## Step 4: Deploy Frontends to Vercel (Next.js Optimized)

Deploy your Next.js frontend applications to Vercel for fast, serverless hosting.

1. Import your GitHub repository (`ecosystem-erp`) into Vercel.
2. Create **two separate Vercel projects** pointing to the same repository:

### Project 1: Shell Portal
* **Root Directory:** `apps/shell-portal`
* **Environment Variables:**
  ```env
  NODE_ENV=production
  NEXT_PUBLIC_AUTH_URL=https://your-auth-service.koyeb.app
  NEXT_PUBLIC_API_URL=https://your-logistics-api.koyeb.app
  ```

### Project 2: Project Logistics
* **Root Directory:** `apps/project-logistics`
* **Environment Variables:**
  ```env
  NODE_ENV=production
  NEXT_PUBLIC_AUTH_URL=https://your-auth-service.koyeb.app
  NEXT_PUBLIC_API_URL=https://your-logistics-api.koyeb.app
  ```

---

## 🚀 Future Scalability

When your data grows and you want to move everything off your MacBook:
1. Provision a VPS (e.g., DigitalOcean, Hetzner, or Oracle Cloud Free Tier).
2. Install Coolify or Docker on the VPS.
3. Migrate PostgreSQL & Redis from your MacBook to the VPS.
4. Update the `DATABASE_URL` and `REDIS_URL` environment variables on Koyeb/Render to point to your VPS IP/Domain. **Zero code changes required!**
