# Downshift

Downshift is a browser-first LLM cost planning app branded as **Meterline**. It estimates monthly inference spend, compares a current model with lower-cost alternatives, and models routing, caching, batching, and committed-capacity savings.

## Features

- Workload inputs for provider, model, task type, quality tier, request volume, input/output tokens, repeated prefixes, cache assumptions, and batchable traffic.
- Deterministic cost recommendations across six optimization stages.
- Provider and model coverage for OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, and Together AI.
- PostgreSQL-backed signup, login, session, and logout flows.
- Browser-local workload draft persistence.
- Source and model-tier documentation with explicit TODOs for unverified data.

## Run locally

Prerequisites:

- Node.js
- PostgreSQL

Backend:

```powershell
Copy-Item backend/.env.example backend/.env
npm install --prefix backend
npm run dev:api
```

Set `DATABASE_URL`, `JWT_SECRET`, `CLIENT_ORIGIN`, and `PORT` in `backend/.env`.

Frontend:

```powershell
npm install --prefix frontend
npm run dev
```

Open `http://localhost:5173`.

## Commands

```powershell
npm test
npm run typecheck
npm run lint
npm run build
npm run dev
npm run dev:api
```

## Key files

- `shared/cost-engine.js`: optimization and cost calculations.
- `shared/model-catalog.js`: provider models, task placements, and prices.
- `frontend/src/lib/estimates.js`: form validation and frontend plan aggregation.
- `backend/src/app.js`: Express routes.
- `backend/src/database.js`: PostgreSQL setup.
- `backend/src/auth.js`: authentication.

See `ARCHITECTURE.md`, `TESTS.md`, `PRICING_SOURCES.md`, `MODEL_TIERS.md`, and `UNIT_ECONOMICS.md`.
