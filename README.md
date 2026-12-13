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

## Seeded Staff Accounts (`/login`)

- **Manager:** `manager@sorellhouse.com` / `Manager123!`
- **Receptionist:** `reception@sorellhouse.com` / `Reception123!`
- **Admin:** `admin@sorellhouse.com` / `Admin123!`
