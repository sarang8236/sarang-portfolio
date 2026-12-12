# Sarang Wani — Portfolio V4 (Professional Edition)

React + Vite + Supabase. Preserves the V3 personal-brand layout and the existing single-document JSONB database. No additional npm packages are required.

## Upgrade your existing project

1. Stop Vite with Ctrl+C. Commit or back up your local project. Export/copy the existing `portfolio.content` JSON from Supabase Table Editor as an additional backup.
2. Copy the new `src/` files (`main.jsx`, `Portfolio.jsx`, `Admin.jsx`, `data.js`, `style.css`), `index.html`, `vite.config.js`, and `vercel.json` to your existing project. Copy `public/profile.png`, `public/social-preview.png`, and `public/favicon.svg`. Keep `.env`, `.git`, `node_modules`, `package-lock.json`, your configured `schema.sql`, your existing custom files and any replacement resume. If you have not yet installed the V3 resume, copy the included `public/Sarang-Wani-Resume.pdf` (phone removed). Do NOT run schema.sql on your existing database.
3. Run `npm run dev` and open http://localhost:5173/admin. Sign in using your current account. Under Profile, choose **Apply V4 content updates**, confirm, then Preview draft and Publish changes. This sets the title to Software Developer, changes the tagline to MERN Stack · Full-Stack Web Development, clears the old photo URL so the new bundled PNG is used, adds the supplied Simplilearn credential once, and fills missing BluffCheck case-study fields. Other content stays intact. This is opt-in so a deployed site never silently overwrites database data. If using no database, the updated seed is already visible on the public page.
4. Review the AI-assisted retouch for likeness. If you want a different photo, upload a PNG in Profile. The default resume's actual revision date was not supplied; set it in Profile → Resume last updated using the real date, not the publish date. The actual date appears on the public page and recruiter view.
5. The Simplilearn image and verification URL were supplied by the user. They could not be retrieved in this environment. The card is deliberately titled “Simplilearn SkillUp certificate” until you fill in the actual course title, date and credential ID. The viewer attempts to load the original remote image; if blocked it offers the original document and verification links. You can upload the actual image via Admin → Certificates, or use the issuer's URL directly. No credential validity is asserted by the website.
6. Add genuine recommendation letters via Admin → Recommendations. The section appears only once published entries exist. Achievements are hidden if empty; the admin still supports them. Add verified project outcomes, category, problem, approach, architecture steps separated by arrows/newlines, or an uploaded architecture image. Do not invent outcomes or publish private documents. All uploaded files are public by URL.
7. `npm run build` on your laptop, then test the public page and admin publishing. Commit after verifying. Vercel can wait.

## Social preview / deployment later

Before deploying, set `VITE_SITE_URL=https://YOUR-FINAL-DOMAIN` in Vercel environment variables (or use Vercel's production URL if exposed). The Vite HTML transform inserts the canonical URL, absolute OG and Twitter image URLs, and dimensions at build time. The bundled social preview is a static PNG. Update `index.html` and `public/social-preview.png` if branding changes. The Vercel configuration adds noindex headers to `/admin`; admin security is still enforced by the existing Supabase RLS policies. Fonts use Google Fonts (Manrope, Inter, JetBrains Mono) with system fallbacks; no fonts are bundled.

## Fresh installation only

Use Node 22.12+ or another Vite 7-compatible release. `npm install`. Copy `.env.example` to `.env`, enter your Supabase URL and publishable key. In a new Supabase project only, create a confirmed admin user, disable public signups, replace the owner UUID placeholder in `schema.sql`, and run the SQL once. Never use secret/service-role keys in the browser. `npm run dev` starts Vite. Existing users must skip schema setup.

## Validation performed

Offline React/Webpack browser checks: dark and light layouts at 1440, 1200, 1050, 1024, 768, 650, 390, 360 and 320px; no horizontal page overflow and no public-page runtime errors. Recruiter dialog, mobile navigation, project search/category, certificate search/viewer fallback, hidden empty sections and portrait loading passed. Content-upgrade function tested for preservation and duplicate prevention. The actual Vite production build, external font rendering, certificate host access, live authentication/publishing and full accessibility audit were not verified. The mock admin browser test did not finish. Test these on your configured laptop.
