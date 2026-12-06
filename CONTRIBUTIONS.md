# Individual Contributions Log

**Developer:** Wairimu Kairu (`wairimukairu03-creator`) — Solo Developer  
**Project:** ChakulaTrack (Turkana Relief Food Distribution & Anti-Diversion Platform)  
**Development Timeline:** 6-Day Agile Sprint

## Sprint Breakdown & Pull Request History

- **Day 1 — System Architecture, Database Schema & Authentication (`feat/auth-and-schema`):**
  - Designed the normalized PostgreSQL database schema in Prisma 7 (`User`, `Household`, `InventoryBatch`, `Dispatch`, `Distribution`).
  - Configured Supabase connection pooling (`DATABASE_URL` + `DIRECT_URL`) with `@prisma/adapter-pg` and seeded 4 role-based demo accounts.
  - Implemented JWT authentication (`Passport-JWT`, `bcrypt`) and custom NestJS Role-Based Access Control (`@Roles()` decorator and `RolesGuard`).

- **Day 2 — Warehouse Inventory & Two-Step Dispatch Reconciliation API (`feat/relief-api-and-tests`):**
  - Built REST endpoints for logging commodity consignments (`InventoryBatch`) and creating ward-level truck dispatches (`Dispatch`).
  - Implemented two-step dispatch receipt verification that automatically flags `DISCREPANCY_FLAGGED` transit alerts when offloaded bags are fewer than dispatched bags.
  - Built county analytics and KES procurement budget forecasting endpoints.

- **Day 3 — Advanced Feature Sprint: Offline-First Field Sync & QR Verification (`feat/offline-qr-dashboards`):**
  - Implemented client-side IndexedDB persistence using `Dexie.js` and a custom `useOfflineSync` hook that automatically syncs queued household registrations when connectivity is restored.
  - Added idempotent batch sync ingestion (`clientOfflineId`) on the backend to prevent duplicate records during intermittent connectivity.
  - Integrated printable QR relief card generation (`qrcode.react`) and cycle-locked QR ration claiming (`@@unique([householdId, cycleName])`) to eliminate duplicate food collection.

- **Day 4 — Role-Specific Responsive Dashboards (`feat/offline-qr-dashboards`):**
  - Designed and built a split-screen login portal with instant demo role switching and four tailored Tailwind CSS dashboards for **County Officials**, **Warehouse Managers**, **Field Enumerators**, and **Distribution Clerks**.

- **Day 5 — Automated Unit & End-to-End Testing (`feat/relief-api-and-tests`):**
  - Authored Jest unit tests (`api/src/relief/relief.service.spec.ts`) verifying ration allocation math, duplicate claim blocking (`ConflictException`), and transit discrepancy detection.
  - Authored E2E integration tests (`api/test/relief.e2e-spec.ts`) validating JWT route protection (`401 Unauthorized`).

- **Day 6 — Production Deployment & Capstone Documentation (`docs/capstone-submission`):**
  - Deployed PostgreSQL on Supabase, NestJS API on Render, and React Vite PWA on Vercel.
  - Resolved Prisma 7 production build paths, CORS policies, and SPA routing rewrites, and authored `README.md`, `DEPLOYMENT.md`, and `CONTRIBUTIONS.md`.
