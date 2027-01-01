# Ecosystem ERP

**ecosystem-erp** is a modern, modular Enterprise Resource Planning (ERP) and Logistics platform built as a high-performance **Turborepo Monorepo**. It features microservices for backend business logic and authentication, and modern Next.js applications for user portals and logistics management, backed by PostgreSQL and Redis.

---

## 🏗️ Architecture & Monorepo Structure

```text
ecosystem-erp/
├── apps/                        # Frontend Applications
│   ├── shell-portal/            # Central Shell Portal (Next.js)
│   └── project-logistics/       # Project Logistics App (Next.js)
├── services/                    # Backend Microservices
│   ├── auth-service/            # Authentication & Authorization Service
│   └── logistics-api/           # Logistics Management API Service
├── packages/                    # Shared Packages & Libraries
│   ├── shared-types/            # Shared TypeScript types & interfaces
│   └── ui-kit/                  # Shared UI components & design system
├── gateway/                     # Reverse Proxy & API Gateway
│   └── nginx.conf               # Nginx configuration
├── docker-compose.local.yml     # Local infrastructure (PostgreSQL & Redis)
├── DEPLOYMENT.md                # Cloud/Hybrid deployment guide
└── pnpm-workspace.yaml          # Monorepo workspace configuration
```

---

## 🚀 Tech Stack

- **Monorepo Manager:** [Turborepo](https://turbo.build/) + [pnpm Workspaces](https://pnpm.io/)
- **Frontend:** [Next.js](https://nextjs.org/) (React, Tailwind CSS)
- **Backend Services:** Node.js / TypeScript
- **Database & Cache:** PostgreSQL, Redis
- **Gateway & Proxy:** Nginx, Docker / Docker Compose
- **Validation:** Zod

---

## 📋 Prerequisites

Make sure you have the following installed on your machine:
- **Node.js** (v18+ recommended)
- **pnpm** (v12.31.0+ or compatible)
- **Docker & Docker Compose** (for local PostgreSQL & Redis)

---

## ⚙️ Getting Started (Local Development)

### 1. Install Dependencies

Install all monorepo dependencies using pnpm:

```bash
pnpm install
```

### 2. Start Local Infrastructure

Spin up PostgreSQL and Redis locally using Docker Compose:

```bash
docker compose -f docker-compose.local.yml up -d
```

### 3. Configure Environment Variables

Set up environment variables for each service and app according to your local development setup (refer to individual app/service directories for `.env.example` templates).

### 4. Run Development Servers

Run all apps and services concurrently using Turborepo:

```bash
pnpm dev
```

---

## 🚢 Deployment

For details on deploying computing services to cloud free-tier platforms (Koyeb/Render/Vercel) while keeping databases local or self-hosted, please check **[DEPLOYMENT.md](./DEPLOYMENT.md)**.

---

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the terms of the LICENSE file included in the root directory.

