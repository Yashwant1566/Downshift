# Backend setup

The API connects to Supabase PostgreSQL using `DATABASE_URL` and creates the
`downshift_users` table on startup. It uses that table for email/password
accounts; passwords are stored as bcrypt hashes. Sessions are signed with
`JWT_SECRET` and sent in an HTTP-only cookie.

1. Copy `backend/.env.example` to `backend/.env`.
2. Set `DATABASE_URL` to the Supabase **pooler** connection string. URL-encode
   reserved characters in the username or password (for example, `@` as `%40`).
   Keep the connection string private and never commit `.env`.
3. Set `JWT_SECRET` to a unique random secret of at least 32 bytes.
4. From the repository root, run `npm install` and `npm --prefix backend install`.
   Start `npm run dev` and `npm run dev:api` in separate terminals.

The Vite development server proxies `/api` to `http://localhost:3000`. In
production, serve the API and frontend from the same site (or configure a
same-site reverse proxy) so the session cookie is sent securely. Set
`CLIENT_ORIGIN` to the exact frontend origin and use HTTPS; the API marks
session cookies `Secure` when `NODE_ENV=production`.

Account registration requires a valid email and a password between 12 and 72
UTF-8 bytes. Workload drafts remain in browser storage and are not uploaded.
