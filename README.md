# Sorell House — Boutique Hotel Platform

Architectural boutique hotel website & role-based internal operations dashboard (Manager, Receptionist, Admin) built with Next.js 16, PostgreSQL, Prisma 7, GSAP + ScrollTrigger, Lenis, Motion, and server-side MD5 authentication.

## Setup After Cloning

1. **Install dependencies**

```bash
npm install
```

2. **Configure environment variables**

`.env` is not committed to Git. Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

3. **Start PostgreSQL and set `DATABASE_URL` in `.env`**

- **Option A — Built-in local Prisma Postgres (no separate Postgres install needed):**
  Run in a separate terminal:
  ```bash
  npx prisma dev
  ```
  Copy the `postgres://...` URL printed by `prisma dev` into `DATABASE_URL` in `.env`.

- **Option B — Local PostgreSQL / Laragon / Cloud Postgres (Neon, Supabase, etc.):**
  Set `DATABASE_URL` in `.env` to your PostgreSQL connection string.

4. **Generate Prisma Client, push schema, and seed data**

```bash
npx prisma generate
npx prisma db push
npx tsx prisma/seed.ts
```

5. **Run the development server**

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Split Deployment (Vercel + Railway)

The Next.js app provides both the website and its `/api` endpoints. Deploy this
repository to Railway as the API/backend service, and deploy the same repository
to Vercel for the website. Vercel proxies `/api/*` requests to Railway.

1. Create a Railway PostgreSQL service and deploy this repository as a separate
   Railway service from the repository root.
2. Set `DATABASE_URL` on the Railway app service to the Railway PostgreSQL
   connection string. Set `AUTH_SECRET` to a random value of at least 32
   characters.
3. Generate a public domain for the Railway app service. Its health check is
   available at `/api/health`.
4. On Vercel, set `BACKEND_API_URL` to the Railway app's public URL and set
   `AUTH_SECRET` to the exact same value used on Railway. The Vercel app does
   not need `DATABASE_URL`.
5. Apply the Prisma schema to the Railway database with `npx prisma db push`.
   To load demo rooms and staff accounts into a new database, run
   `npx tsx prisma/seed.ts` once. Seeding resets the three demo staff passwords.

Do not commit production `DATABASE_URL` or `AUTH_SECRET` values.

## Seeded Staff Accounts (`/login`)

- **Manager:** `manager@sorellhouse.com` / `Manager123!`
- **Receptionist:** `reception@sorellhouse.com` / `Reception123!`
- **Admin:** `admin@sorellhouse.com` / `Admin123!`
