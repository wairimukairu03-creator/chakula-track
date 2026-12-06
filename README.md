# ChakulaTrack — Relief Food Distribution & Anti-Diversion Platform (SDG 2 & SDG 16)

ChakulaTrack is an end-to-end humanitarian supply chain and census platform designed for Arid and Semi-Arid Lands (ASALs) such as Turkana County, Kenya. It eliminates duplicate relief food claims ("quadruple-dipping"), tracks warehouse-to-ward food consignments to prevent transit theft, and provides county officials with accurate census-based budget forecasts.

## Live Deployed URLs

- **Frontend Web App (Vercel):** https://chakula-track.vercel.app
- **Backend REST API (Render):** https://chakula-track.onrender.com
- **GitHub Repository:** https://github.com/wairimukairu03-creator/chakula-track

## Demo Role Credentials

All demo accounts use the password **`Password123!`** (or click any role card on the login screen to auto-fill):

| Role                   | Email                      | Password       | Portal Capabilities                                                                                       |
| :--------------------- | :------------------------- | :------------- | :-------------------------------------------------------------------------------------------------------- |
| **County Official**    | `official@turkana.go.ke`   | `Password123!` | View county population metrics, ration coverage %, KES procurement budgets, and transit theft alerts.     |
| **Warehouse Manager**  | `warehouse@turkana.go.ke`  | `Password123!` | Log incoming 50kg commodity consignments, record unit costs, and dispatch trucks to Turkana wards.        |
| **Field Enumerator**   | `enumerator@turkana.go.ke` | `Password123!` | Register households offline via IndexedDB, auto-sync when online, and generate printable QR relief cards. |
| **Distribution Clerk** | `clerk@turkana.go.ke`      | `Password123!` | Scan/verify household QR tokens (with cycle-based duplicate lock) and confirm offloaded truck quantities. |

## Core Features & Advanced Feature Sprint

- **Offline-First Field Census & QR Verification (Advanced Feature):** Built with Dexie.js (IndexedDB) and automatic network-recovery sync hooks so enumerators in zero-connectivity areas can register households offline, prevent duplicate uploads via `clientOfflineId`, and issue unique QR relief tokens.
- **Cycle-Locked Anti-Duplicate Engine:** Enforces a composite unique database constraint (`@@unique([householdId, cycleName])`) that blocks individuals from collecting rations multiple times within the same relief cycle.
- **Two-Step Warehouse Dispatch Reconciliation:** Compares bags dispatched from central depots against bags confirmed by ward distribution clerks, automatically flagging `DISCREPANCY_FLAGGED` alerts when stock goes missing in transit.
- **Automated Ration & Budget Forecasting:** Computes exact 50kg bag allocations (`Math.ceil(headcount / 3)`) and projects total KES procurement budgets for county planning.
- **JWT Role-Based Access Control (RBAC):** Custom NestJS Guards and Decorators restrict endpoints strictly by operational role.

## Tech Stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, Dexie.js (IndexedDB), `qrcode.react`, Lucide Icons
- **Backend:** NestJS, TypeScript, Prisma 7 ORM (`@prisma/adapter-pg`), Passport-JWT, Bcrypt
- **Database:** PostgreSQL (Hosted on Supabase with Transaction & Session Pooling)
- **Testing:** Jest (Unit & End-to-End Integration Tests)
- **Deployment:** Vercel (Frontend) & Render (Backend API)

## Local Setup Instructions

### Prerequisites

- Node.js (v20+)
- PostgreSQL database (or Supabase project)

### 1. Clone the Repository

```bash
git clone https://github.com
cd chakula-track
```

### 2. Backend Setup (`api/`)

```bash
cd api
npm install
```

Create a `.env` file inside `api/` with:

```env
DATABASE_URL="postgresql://postgres.[REF]:[PASSWORD]@aws-0-[REGION]about:sanitized"
DIRECT_URL="postgresql://postgres.[REF]:[PASSWORD]@aws-0-[REGION]about:sanitized"
JWT_SECRET="your-secret-key"
PORT=3000
```

Run migrations, seed demo accounts, and start the server:

```bash
npx prisma migrate dev --name init
npx prisma generate
npx prisma db seed
npm run start:dev
```

### 3. Frontend Setup (`client/`)

```bash
cd ../client
npm install
echo "VITE_API_URL=http://localhost:3000" > .env
npm run dev
```

### 4. Running Automated Tests

```bash
cd ../api
npm run test      # Run unit tests (ration calculation, duplicate blocking, transit discrepancy flags)
npm run test:e2e  # Run end-to-end API authentication & route guard tests
```

## Screenshots

### Login & Role Switcher

![Login Page](docs/screenshots/login.png)

### County Official Oversight & Budget Dashboard

![County Dashboard](docs/screenshots/county-official.png)

### Offline Enumerator Registration & QR Card

![Enumerator Offline QR](docs/screenshots/field-enumerator.png)

### Distribution Clerk Duplicate Claim Lock

![Clerk Verification](docs/screenshots/distribution-clerk.png)
