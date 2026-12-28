# AgentGuard — Enterprise AI Agent Governance & Lifecycle Control Plane

[![Live App (Vercel)](https://img.shields.io/badge/Live%20App-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://agentguard-531g9p4bx-adarsh-e82c.vercel.app/dashboard)
[![Backend API (Render)](https://img.shields.io/badge/Backend%20API-Render-46E3B7?style=for-the-badge&logo=render&logoColor=black)](https://agentguard-zo9h.onrender.com)
[![MEAN Stack](https://img.shields.io/badge/Stack-MEAN%20%7C%20TypeScript-6366F1?style=for-the-badge)](https://github.com/Adarsh1769/Agentguard)

A flagship full-stack **MEAN** application for governing autonomous AI agents across their complete lifecycle — from registration and orphan detection through strict stage promotions, runtime policy simulation, human-in-the-loop approvals, and append-only compliance auditing.

---

## Live Demo

- **Live App (Vercel):** https://agentguard-531g9p4bx-adarsh-e82c.vercel.app/dashboard
- **Backend API (Render):** https://agentguard-zo9h.onrender.com *(Health check: `/api/health`)*

> **Note:** The free Render backend instance may take **~30–50 seconds** to wake up on the first request after inactivity. Once loaded, use the **1-Click Demo Role** buttons (**Admin**, **Approver**, **Owner**) on the Sign In page for instant access.

---

## Screenshots / Interface Preview

### Overview Dashboard
![AgentGuard Overview Dashboard](docs/screenshots/dashboard.jpg)
**Overview Dashboard:** Executive telemetry aggregating total agents, orphan detection, blocked actions, pending approvals, lifecycle distribution, and risk tier exposure.

### Agent Directory
![AgentGuard Agent Directory](docs/screenshots/directory.jpg)
**Agent Directory:** Full inventory with ownership accountability, risk tiers, evaluation scores, and masked API key management.

### Action Simulator
![AgentGuard Action Simulator](docs/screenshots/simulator.jpg)
**Action Simulator:** Real-time runtime guardrail testing with deterministic rule verdicts and AI compliance summaries.

### Audit Trail & Policies
![AgentGuard Audit Trail & Policies](docs/screenshots/audit-trail.jpg)
**Audit Trail & Policies:** Append-only governance ledger with decision/event filtering and global runtime policy controls.

---

## Tech Stack & Architecture

| Layer | Technology |
|-------|------------|
| **Database** | **MongoDB Atlas** (Mongoose ODM, aggregation pipelines, append-only `AuditLog`) |
| **Backend API** | **Node.js**, **Express.js** (v5), TypeScript (`nodenext`), Zod validation, JWT Auth, `bcryptjs` |
| **AI Compliance Engine** | `@google/genai` (Gemini API risk summaries with deterministic fallback) |
| **Frontend** | **Angular** 19 (Standalone Components, Signals, `@if`/`@for`, Reactive Forms, Guards, Interceptors), Tailwind CSS, `@angular/animations`, `lucide-angular` |
| **Backend Hosting** | **Render** (`https://agentguard-zo9h.onrender.com`) |
| **Frontend Hosting** | **Vercel** (`https://agentguard-531g9p4bx-adarsh-e82c.vercel.app`) |

### Monorepo Structure

```text
AgentGaurd-MEAN/
├── backend/              # Express 5 + TypeScript + Mongoose + Zod + JWT + @google/genai
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── config/       # Env & MongoDB Atlas connection
│       ├── controllers/  # Auth, Agents, Simulator, Approvals, Policies, Analytics, Audit
│       ├── middleware/   # JWT auth, RBAC, Zod validation, error handling
│       ├── models/       # User, Agent, Policy, ApprovalRequest, AuditLog (append-only)
│       ├── routes/       # Express REST routes
│       ├── services/     # Gemini AI risk summary (with fallback) & audit logger
│       ├── utils/        # API key generator & lifecycle state machine helpers
│       ├── validators/   # Zod request schemas
│       └── seed.ts       # Realistic enterprise seed data
├── frontend/             # Angular 19 (Standalone + Signals) + Tailwind CSS + Lucide Icons
│   ├── package.json
│   ├── vercel.json
│   └── src/app/
│       ├── core/         # Models, AuthService, ApiService, ToastService, Guards, Interceptor, Motion
│       ├── layout/       # Liquid Glass Sidebar Shell with sliding active pill
│       ├── shared/       # Toast notification container
│       └── features/
│           ├── login/          # Frosted glass auth with 1-click Demo Role buttons
│           ├── dashboard/      # MongoDB aggregation KPIs, distribution bars & recent feed
│           ├── agents/         # Searchable/filterable directory, modal form, orphan & key UI
│           ├── pipeline/       # 4-stage interactive stepper with glowing progress beams
│           ├── simulator/      # Split-screen policy sandbox + Gemini AI compliance verdict
│           ├── approvals/      # Manager approval queue with AI summary & comment gate
│           └── audit-policies/ # Paginated immutable ledger + Admin policy controls
└── docs/
    └── screenshots/      # UI preview screenshots
```

---

## Local Setup & Run Commands

### 1. Start MongoDB
Ensure MongoDB is running locally on `mongodb://127.0.0.1:27017` (or set a MongoDB Atlas URI in `backend/.env`).

```bash
# Example (Windows service)
net start MongoDB
```

### 2. Configure & Seed the Backend
```bash
cd backend
cp .env.example .env
# Optional: Add your GEMINI_API_KEY inside .env (uses deterministic fallback if omitted)

npm install
npm run seed
npm run dev
```
The API server starts at `http://localhost:5000` (health check: `GET /api/health`).

### 3. Start the Angular Frontend
Open a second terminal:
```bash
cd frontend
npm install
npm start
```
Open `http://localhost:4200` in your browser.

---

## Demo Accounts (Seeded by `npm run seed`)

| Role | Email | Password | Capabilities |
|------|-------|----------|--------------|
| **Admin** | `admin@agentguard.ai` | `Admin@123` | Full control plane, promote to Live, approve requests, edit Global Policy |
| **Approver** | `approver@agentguard.ai` | `Approver@123` | Promote eligible agents to Live, approve/reject queued requests |
| **Owner** | `owner@agentguard.ai` | `Owner@123` | Register/edit agents, run simulator, submit Live promotion requests |

Use the **1-Click Demo Role** buttons on the Sign In page for fast switching during demos.

---

## Environment Variables (`backend/.env.example`)

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `5000` | Express API port |
| `CORS_ORIGIN` | `http://localhost:4200` | Optional origin reference (backend allows all origins + `OPTIONS` preflight for demo) |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/agentguard` | MongoDB / MongoDB Atlas connection string |
| `JWT_SECRET` | — | Secret used to sign JWT tokens |
| `JWT_EXPIRES_IN` | `12h` | JWT expiry duration |
| `GEMINI_API_KEY` | *(optional)* | Gemini API key for `@google/genai` compliance summaries |
| `GEMINI_MODEL` | `gemini-4-hydrogen` | Gemini model used for risk summaries |
