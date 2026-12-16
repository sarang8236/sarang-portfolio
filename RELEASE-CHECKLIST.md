# Portfolio release checklist

## 1. Local setup (PowerShell)

Keep a backup of your original project and `.env` file. Extract the new ZIP. Copy the original `.env` into the extracted project (never commit it). If recreating the file, copy `.env.example` and enter your existing Supabase URL and publishable key. Never use a secret/service-role key in Vite. The supplied original used a publishable key; this is designed to be public and is not a privileged secret. Security depends on server-side RLS.

```powershell
npm ci
npm test
npm audit
npm run build
npm run dev
```

Node 22.12+ is required for the supplied Vite version. If npm audit reports vulnerabilities, review and test compatible updates; do not blindly run `npm audit fix --force`.

## 2. Manual validation (required)

- Check desktop and mobile layouts at 320, 390, 768, 1440 pixels, both themes, menu keyboard/Escape, resume download, project filters, recruiter view, certificate viewer and contact links.
- Check an invalid database connection falls back to the bundled seed (which may be older than your live content).
- Confirm all live links are HTTPS. Verify resume is up to date, contact details accurate, project repository/demo links present, and credentials/letters approved for public access.
- In `/admin`, confirm owner login, preview, publish, reload, logout, failed request recovery, and upload of legitimate images/PDFs. Test a non-owner test account cannot update the row or upload to storage. Confirm anonymous users cannot write. Check RLS and grants in Supabase against `schema.sql`; the SQL in the ZIP is a fresh-project template, not a live migration. Never run it against your existing project. Disable public signup if not needed; use a strong unique owner password and configure Supabase auth protections. Uploaded assets are public even before publishing; do not upload sensitive material. Signature checks are not malware scanning and can be bypassed by direct API clients.
- The source schema exposes the owner UUID on read; it is not an authentication secret. Consider a separate public view / owner authorization RPC later if you need to conceal it. Multi-tab editing is still last-write-wins; publish from one editor at a time.

## 3. GitHub and Vercel

Use your existing local repository, if any, to preserve Git history; copy the patched files into it without replacing its `.git` or `.env`. Check `git status` and `git diff --cached --stat` before committing. The supplied ZIP's Git history did not track `.env`; verify your actual repository independently. The new ZIP does not include Git metadata or `.env`.

Import the GitHub repository in Vercel with Vite framework, `npm run build`, output `dist`. Set `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_SITE_URL` (final HTTPS site URL). Redeploy after setting environment variables. Confirm CSP does not block requests, and `/admin` has noindex and no-store headers. Vercel CSP allows standard `*.supabase.co` domains and external HTTPS images; custom backend domains need explicit allowlisting. Verify the final domain's canonical and social preview tags and test LinkedIn Post Inspector. Add the live site to LinkedIn only once the build and browser checks pass.

## Validation evidence for this release

15/15 dependency-free tests passed using Node 22.16.0. TypeScript syntax/transpilation checks passed on the modified JS/JSX source and configuration files. The npm registry could not resolve in this environment (EAI_AGAIN), so dependency installation, full build, npm audit and browser tests are unverified. Live database settings were not inspected or changed. Dependency versions were not modified. No website has been deployed or pushed.
