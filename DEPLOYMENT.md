# Deployment Guide & Troubleshooting Log

## Architecture Overview

- **Database:** Supabase Managed PostgreSQL
- **Backend API (`api/`):** Render Web Service (Node.js / NestJS)
- **Frontend Client (`client/`):** Vercel (React + Vite SPA)

---

## 1. Database Setup (Supabase PostgreSQL)

1. Created a new PostgreSQL project on Supabase.
2. Configured two connection strings to support both connection pooling at runtime and direct schema migrations:
   - **`DATABASE_URL` (Port `6543` — Transaction Pooler):** Appended `?pgbouncer=true` for runtime queries via `@prisma/adapter-pg`.
   - **`DIRECT_URL` (Port `5432` — Session Pooler):** Used in `prisma.config.ts` for Prisma CLI schema migrations (`prisma migrate deploy`).

---

## 2. Backend Deployment (`api/` on Render)

1. Connected the GitHub repository (`chakula-track`) to a new **Render Web Service**.
2. Configured service settings:
   - **Root Directory:** `api`
   - **Build Command:** `npm install && npx prisma generate && npx prisma migrate deploy && npm run build`
   - **Start Command:** `npm run start:prod`
3. Added Environment Variables in Render (`DATABASE_URL`, `DIRECT_URL`, `JWT_SECRET`, `PORT=3000`).

### Issues Resolved (`api/`)

- **Prisma 7 Driver Adapter & Config Split:** Prisma 7 moved datasource URLs out of `schema.prisma` into `prisma.config.ts` and requires a driver adapter at runtime. Resolved by configuring `DIRECT_URL` in `prisma.config.ts` for migrations and initializing `PrismaClient` with `@prisma/adapter-pg` + `pg` Pool using `DATABASE_URL` (`?pgbouncer=true`) in `PrismaService`.
- **Production Entrypoint Path (`Cannot find module '/opt/render/project/src/api/dist/main'`):** Because `prisma.config.ts` sits at the `api/` root alongside `src/`, TypeScript compiled `main.ts` to `dist/src/main.js` instead of `dist/main.js`. Resolved by updating `"start:prod"` in `api/package.json` to `"node dist/src/main"`.
- **Cross-Origin Requests (CORS):** Enabled `app.enableCors({ origin: '*' })` in `api/src/main.ts` so the Vercel frontend communicates cleanly with the Render API.

---

## 3. Frontend Deployment (`client/` on Vercel)

1. Imported the `chakula-track` repository into Vercel and selected **`client`** as the single project root directory (Vite preset).
2. Added Environment Variable `VITE_API_URL` pointing to the live Render backend URL.
3. Deployed to Vercel production.

### Issues Resolved (`client/`)

- **SPA Client-Side Routing 404s:** Direct navigation or browser refreshes on `/dashboard` caused static hosting 404 errors. Resolved by adding `client/vercel.json` with a catch-all rewrite rule pointing `/(.*)` to `/index.html`.
- **Strict TypeScript JSX & Module Imports:** Resolved `verbatimModuleSyntax` errors in `offlineDb.ts` using `import Dexie, { type Table } from 'dexie'` and escaped arrow entities (`&rarr;`) in JSX templates.
