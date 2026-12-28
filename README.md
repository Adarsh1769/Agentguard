# AgentGuard — Enterprise AI Agent Governance & Lifecycle Control Plane

A flagship full-stack **MEAN** application (MongoDB, Express.js, Angular 19, Node.js, TypeScript, Tailwind CSS) for governing autonomous AI agents across their complete lifecycle: registration, orphan detection, stage promotions, runtime policy simulation, human-in-the-loop approvals, and append-only compliance auditing.

---

## Monorepo Structure

```text
AgentGaurd-MEAN/
├── backend/              # Express 5 + TypeScript + Mongoose + Zod + JWT + @google/genai
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── config/       # Env & MongoDB connection
│       ├── controllers/  # Auth, Agents, Simulator, Approvals, Policies, Analytics, Audit
│       ├── middleware/   # JWT auth, RBAC, Zod validation, error handling
│       ├── models/       # User, Agent, Policy, ApprovalRequest, AuditLog (append-only)
│       ├── routes/       # Express REST routes
│       ├── services/     # Gemini AI risk summary (with fallback) & audit logger
│       ├── utils/        # API key generator & lifecycle state machine helpers
│       ├── validators/   # Zod request schemas
│       └── seed.ts       # Realistic enterprise seed data
└── frontend/             # Angular 19 (Standalone + Signals) + Tailwind CSS + Lucide Icons
    ├── package.json
    └── src/app/
        ├── core/         # Models, AuthService, ApiService, ToastService, Guards, Interceptor, Motion
        ├── layout/       # Liquid Glass Sidebar Shell with sliding active pill
        ├── shared/       # Toast notification container
        └── features/
            ├── login/          # Frosted glass auth with 1-click Demo Role buttons
            ├── dashboard/      # MongoDB aggregation KPIs, distribution bars & recent feed
            ├── agents/         # Searchable/filterable directory, modal form, orphan & key UI
            ├── pipeline/       # 4-stage interactive stepper with glowing progress beams
            ├── simulator/      # Split-screen policy sandbox + Gemini AI compliance verdict
            ├── approvals/      # Manager approval queue with AI summary & comment gate
            └── audit-policies/ # Paginated immutable ledger + Admin policy controls
```

---

## Local Setup & Run Commands

### 1. Start MongoDB
Ensure MongoDB is running locally on `mongodb://127.0.0.1:27017` (or set a MongoDB Atlas URI in `backend/.env`).

```bash
# Example (macOS Homebrew / Linux systemd / Windows service)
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

Use the **1-Click Demo Role** buttons on the Login screen for fast switching during demos.

---

## Environment Variables (`backend/.env.example`)

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `5000` | Express API port |
| `CORS_ORIGIN` | `http://localhost:4200` | Allowed frontend origin(s) |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/agentguard` | MongoDB connection string |
| `JWT_SECRET` | — | Secret used to sign JWT tokens |
| `JWT_EXPIRES_IN` | `12h` | JWT expiry duration |
| `GEMINI_API_KEY` | *(optional)* | Gemini API key for `@google/genai` compliance summaries |
| `GEMINI_MODEL` | `gemini-4-hydrogen` | Gemini model used for risk summaries |
