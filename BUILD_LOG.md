# Build log

## Prerequisites

- Node.js
- npm
- PostgreSQL

## Install

```powershell
npm install --prefix frontend
npm install --prefix backend
```

## Configure

Copy `backend/.env.example` to `backend/.env`, then set:

- `DATABASE_URL`
- `JWT_SECRET`
- `CLIENT_ORIGIN`
- `PORT`

## Validate

```powershell
npm test
npm run typecheck
npm run lint
npm run build
```

## Run

```powershell
npm run dev:api
npm run dev
```

The API default port is `3000`; the Vite default is `5173`.

## Build status

The repository includes scripts for tests, type checking, linting, and a production frontend build. Final submission validation should run all four commands and record any environment-specific failures, especially PostgreSQL-dependent test setup.
