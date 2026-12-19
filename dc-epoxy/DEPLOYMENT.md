# DC-EPOXY Deployment Guide (Next.js 14 App Router + Vercel + Supabase)

## 1. Environment Variables (Vercel Project Settings)

Add these exact variable names in **Vercel → Settings → Environment Variables**:

- `NEXT_PUBLIC_SUPABASE_URL` — your Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — your Supabase public `anon` key
- `RESEND_API_KEY` — Resend API key for instant enquiry email notifications
- `ADMIN_EMAIL` — notification destination (default: `info@dc-epoxy.com`)
- `NEXT_PUBLIC_META_PIXEL_ID` — Meta Pixel ID (`1073041902083577`)
- `META_CAPI_ACCESS_TOKEN` — Meta Conversions API access token (mark as **Secret** — server-only)
- `TURNSTILE_SECRET_KEY` *(optional)* — Cloudflare Turnstile secret for extra bot protection on `/api/enquiry`

> **Never** expose `SUPABASE_SERVICE_KEY` or `META_CAPI_ACCESS_TOKEN` with a `NEXT_PUBLIC_` prefix. Never commit `.env` or `.env.local` to GitHub.

## 2. Database & Security Setup (Supabase)

1. Run [`supabase/migrations/20261219_hardening_and_schema_sync.sql`](supabase/migrations/20261219_hardening_and_schema_sync.sql) in **Supabase → SQL Editor**.
   - Edit the `INSERT INTO public.admin_users` email list first to include your exact Supabase Auth login email(s).
2. In **Supabase → Authentication → Providers → Email**, disable **Allow new users to sign up** so strangers cannot register accounts.
3. Enable **MFA** on your admin user account in Supabase Auth if available.

## 3. Deploying Updates

Push via Git (never drag `.env` files into GitHub). Vercel builds from the `dc-epoxy/` root directory using `next build`.

## 4. Before / After Media

High-resolution architectural renders live in `public/images/`. To swap in real client job-site Before/After photos, upload matching pairs in **`/admin/before-after`**.
