# Architecture

## Overview

Downshift is a React/Vite frontend with an Express/PostgreSQL backend. The cost engine is shared JavaScript so browser estimates use the same calculations as backend tests.

```text
React UI -> frontend estimates adapter -> shared cost engine
                                      -> shared model catalog

React UI -> /api/auth/* -> Express auth handlers -> PostgreSQL
```

## Frontend

- `App.jsx` owns authentication state, routing, workload drafts, and result-page navigation.
- `Landing.jsx` shows the hero and a sample cost stack.
- `Editor.jsx` collects workload assumptions.
- `CostResults.jsx` renders model recommendations and stage totals.
- `workloadStorage.js` persists drafts in browser storage.
- `estimates.js` validates inputs and converts them into optimization plans.

## Shared package

- `model-catalog.js` stores model tiers, active/TODO status, prices, cache fields, batch fields, and source URLs.
- `cost-engine.js` performs deterministic calculations:
  1. Current cost.
  2. Same-provider model downgrade.
  3. 50/50 routing to a qualifying small model.
  4. Cache reads, writes, and storage.
  5. Batch pricing over the batchable share.
  6. Committed-capacity discount.

The engine rejects invalid or unsupported values rather than silently producing a misleading estimate.

## Backend

- `server.js` loads environment variables, initializes PostgreSQL, and starts Express.
- `app.js` exposes health and authentication routes and CORS configuration.
- `database.js` creates the `downshift_users` table and owns the connection pool.
- `auth.js` handles signup, login, current-session lookup, and logout using bcrypt password hashes and signed cookies/tokens.

## Data and privacy

Workload drafts remain in browser storage. Account identity is stored in PostgreSQL. The product does not send workload calculations to the API.

## Deployment shape

The frontend is a Vite application and the backend is a Node/Express service. PostgreSQL must provide `gen_random_uuid()` support. Production deployments need HTTPS, a secure random `JWT_SECRET`, restricted CORS, and durable PostgreSQL credentials.
