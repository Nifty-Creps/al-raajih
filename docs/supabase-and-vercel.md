# Hosting: Supabase + Vercel (no Replit)

The whole app now runs from one Vercel project:

| Piece | Where |
| --- | --- |
| Web app (Expo web build of `mobile/`) | Vercel static files |
| API (`artifacts/api-server`, Express) | One Vercel Function serving `/api/*` |
| Database (Postgres) | Supabase |
| Sign-in (passwords, email confirmation, password resets) | Supabase Auth |
| Course files (resources, recordings) | Supabase Storage, private bucket `course-files` |
| Emails | Any SMTP account (Gmail app password, Resend, Brevo …) |

`scripts/vercel-build.mjs` builds both parts into `.vercel/output` (Vercel Build Output API).
The iOS/Android apps call `https://al-raajih.vercel.app` (`mobile/app.json` → `extra.apiUrl`).

## How sign-in works

- The app's screens and `/api/auth/*` routes are unchanged. The server talks to Supabase Auth:
  passwords are checked by Supabase, and confirmation / reset links carry Supabase one-time tokens.
- The server still issues its own session (httpOnly cookie on web, `X-Session-Token` bearer on mobile).
- Each Supabase user has the **same id** as its `auth_users` row, which keeps the name, role and course access.
- Our own emails are sent (not Supabase's), so Supabase's email settings/templates don't matter.
- Accounts made before the move keep working: on their first sign-in (or password reset) the server
  creates their Supabase account with the same id and password, then clears the old hash in `auth_users.password_hash`.

## One-time setup

Easiest: in Vercel → the al-raajih project → **Storage** → **Create Database** → **Supabase**, and connect it
to this project. That creates the Supabase project and adds `POSTGRES_URL`, `SUPABASE_URL` and
`SUPABASE_SECRET_KEY` for you. On its first request the API creates the tables
(`lib/db/supabase/setup.sql`, row-level security on every table) and the private `course-files` bucket.

Then add these yourself in Vercel → Settings → Environment Variables, and redeploy:

| Name | Value |
| --- | --- |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASS` | e.g. Gmail: `smtp.gmail.com` / `465` / the Gmail address / a Google **app password** |
| `EMAIL_FROM` | optional, e.g. `Al-Raajih Institute <you@gmail.com>` |
| `ADMIN_EMAILS`, `TEACHER_EMAILS` | comma-separated, same as on Replit |

Without the Vercel integration, set `DATABASE_URL` (Supabase → Connect → Transaction pooler URI, port 6543),
`SUPABASE_URL` and `SUPABASE_SECRET_KEY` (Project Settings → API Keys) by hand.

Optional: `SUPABASE_STORAGE_BUCKET` (default `course-files`), `DATABASE_POOL_MAX`, `DATABASE_SSL`
(`require` default, `verify`, `disable`), `AUTO_SETUP_DATABASE=false` to skip automatic table creation.

## Limits to know

- Supabase Free plan: uploads up to 50 MB per file. Recordings bigger than that need Supabase Pro
  (then raise the limit under Storage → Settings).
- Confirmation and reset links expire after one hour (Supabase Auth → "Email OTP expiration").

## Moving existing data from Replit

Data: `pg_dump --data-only --no-owner` from the Replit database, then `psql` into Supabase after `setup.sql`.
Old uploaded files are not copied automatically; re-upload them, or copy them into `course-files/uploads/<id>`.
