# Gosseye account setup

The website's account page uses Supabase Auth email one-time links. It creates a shared identity only; it does not upload, sync, or otherwise access local app data. The desktop applications are not connected to this flow yet.

## Configure Supabase

1. Create a Supabase project and enable email authentication.
2. With the Vercel Supabase Marketplace connection named `STORAGE`, the integration provides `NEXT_PUBLIC_STORAGE_SUPABASE_URL` and `NEXT_PUBLIC_STORAGE_SUPABASE_PUBLISHABLE_KEY`; the Vite config explicitly exposes these public values to the browser build. Unprefixed `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_URL`, and the legacy `VITE_SUPABASE_ANON_KEY` are also supported. For local builds, use one supported URL name and one supported publishable-key name in an ignored `.env` file under `orthese/`.
3. In Supabase Auth URL configuration, allow the production callback `https://gosseye.dev/orthese/auth/callback/`. The old `/gosseye/auth/callback/` and `/portfolio/orthese/auth/callback/` routes redirect to the new path for compatibility; keep them allowlisted until previously issued email links expire. Also allow both local Vite callbacks: `http://127.0.0.1:5173/auth/callback/` and `http://localhost:5173/auth/callback/`.
4. Set the Supabase Site URL to the deployed website origin. Test email delivery, email confirmation, and the callback on the deployed site before announcing account availability.

The publishable/anon key is intended for browser clients and will be included in the built website. Never put a Supabase service-role key in the website or any app. Do not add user data tables until their ownership, row-level security policies, export/deletion behavior, and retention rules are defined.