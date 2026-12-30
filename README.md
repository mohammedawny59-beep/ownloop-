# Ownloop

Free US marketplace MVP connecting people who want to sell an online business, buy an online business, or find a business partner/investor. Introductions only: no payments, commissions, guarantees, investment solicitation, or securities brokerage.

## Run locally
```bash
npm install
cp .env.example .env.local
npm run dev
```
Without `DATABASE_URL`, submissions fall back to `data/submissions.json` for local development only. **Production requires `DATABASE_URL`** (free Neon or Vercel Postgres) because Vercel's filesystem is ephemeral.

## Environment variables
- `DATABASE_URL` — Neon/Vercel Postgres connection string (production persistence).
- `ADMIN_PASSWORD` — password for `/admin` (set a strong value; never commit it).
- `NEXT_PUBLIC_SITE_URL` — public URL, e.g. `https://ownloop.vercel.app`.

## Deploy on Vercel (free)
1. Push this repo to GitHub.
2. In Vercel, Import Project → select the repo (framework: Next.js, defaults are fine).
3. Add a free Neon/Vercel Postgres database and set `DATABASE_URL`.
4. Set `ADMIN_PASSWORD` and `NEXT_PUBLIC_SITE_URL` in Project Settings → Environment Variables.
5. Deploy. The `submissions` table is created automatically on first use.
6. Later, add a custom domain in Project Settings → Domains and update `NEXT_PUBLIC_SITE_URL`.

## Privacy
Submissions and email addresses are private, stored server-side, and only visible in the password-protected `/admin` dashboard.
