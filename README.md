# Sarang Wani — portfolio

React + Vite + custom CSS + Supabase. The public page uses the actual resume content, not dummy credentials. No profile photo or resume PDF is bundled; upload a public-safe copy via admin. Public email is included; phone is blank until you opt in. LinkedIn and GitHub URLs are supplied profile links, not independently verified.

## Local preview
Use Node.js 22 LTS (22.12+). From this directory run `npm install`, then `npm run dev`. Open the URL printed by Vite. Without Supabase, only the public resume-based preview works.

## Enable admin
1. Create a project at https://supabase.com/dashboard .
2. Authentication > Users > Add user: create a confirmed email/password account. Use a strong password. Copy the user's UUID. Disable public signups in Auth settings.
3. Open `schema.sql`, replace `REPLACE_WITH_YOUR_ADMIN_USER_UUID` with that UUID, then run the complete script once in the project's SQL Editor. Do not rerun after success.
4. Copy `.env.example` to `.env`. In the project's Connect dialog, get Project URL and publishable key (legacy anon key also works). Never use the secret or service_role key. Fill both values. Restart Vite.
5. Visit `/admin`, sign in, edit content, preview, and publish. Uploaded files are immediately public by URL, even before publishing. Remove private information first; deleting a listing does not delete old storage files. Delete unused objects through the Supabase dashboard. Visitors see changes on reload.
6. Verify signed-out visitors can read but cannot update or upload. Try admin with a different user if testing permissions. RLS enforces owner-only writes; the UI alone is not a security boundary.

## Deployment
Push to a new GitHub repository (do not commit `.env`). Import into Vercel, choose Vite, add the two `VITE_` environment variables, build command `npm run build`, output `dist`. The included rewrite supports `/admin`. The app needs only the public Supabase URL and publishable key. Never add the database password or service-role key. Verify all links and public content after deployment. Update index.html metadata when changing identity/title.

## Scope
Single administrator, single JSON document, manual publish, public media storage, no custom server, no contact-message database. Contact uses email and links. This is a starter; no live Supabase project or production deployment is included. No concurrent editing protection; use one editor at a time. 
