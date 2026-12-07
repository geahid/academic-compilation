# Academic compilation

Next.js 14 (App Router), TypeScript, Tailwind, Supabase (database, auth, storage). Deploys to Vercel Hobby.

## Setup
1. Create a free Supabase project.
2. Authentication > Users > Add user: create your admin email and password. Turn off public sign-ups under Authentication > Providers > Email.
3. Open `supabase/schema.sql`, replace `you@example.com` with your admin email (every occurrence; use Find and Replace), and run it in the SQL Editor. It creates the table, row-level security and the `academic-files` storage bucket.
4. Copy `.env.example` to `.env.local` and fill in the project URL, anon key and `ADMIN_EMAIL`.
5. `npm install && npm run dev`, then open `/admin/login`.

## Deploy
1. `git init && git add . && git commit -m "Initial commit"`, create a GitHub repo, push.
2. Vercel > Add New Project > import the repo. Add the three environment variables from `.env.example`. Deploy.
3. Supabase Free caps storage at 1 GB and 50 MB per file; the upload form limits files to 25 MB.

## Security notes
Only the anon key is used. Writes are allowed by Row Level Security only for the admin email, and `/admin` is checked in middleware and again inside every server action. Files live in a public-read bucket, so a file link works for anyone who has it, including files from draft entries.
