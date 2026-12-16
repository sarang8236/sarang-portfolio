# Sarang Wani — Portfolio

React + Vite + Supabase. Public site at `/`, private editor at `/admin`.

The original visual refactor restyles the whole frontend after a reference template: dark-first, premium and editorial, with soft ambient orbs and grain, a cursor spotlight on desktop, glass cards, a skills marquee, scroll reveal, and serif-italic emphasis words inside headings. This security and reliability revision retains that design and content while updating the admin and deployment safeguards.

## Security and reliability revision

- Public site falls back to bundled content after a failed Supabase request (8-second request timeout); live edits are not overwritten.
- HTTPS-only external links and uploads, MIME signature checks, malformed content normalization, and a build-time guard against the wrong Supabase key type.
- Admin save/sign-in/sign-out error recovery, owner-filtered saves, and disabled conflicting controls during publishing/uploads.
- Vercel response security headers (CSP, anti-framing, nosniff, referrer and permissions policies); existing Google Fonts, HTTPS images and standard Supabase project domains are permitted. If using a custom Supabase domain, adjust `connect-src` in `vercel.json` before deploying.
- External pre-paint theme script to avoid requiring inline JavaScript in the CSP; minor keyboard navigation and scroll-reveal fixes.
- New dependency-free unit tests and GitHub Actions checks. The package versions and lockfile are intentionally unchanged: dependency audit/build could not run without registry access.
- Original Git metadata and `.env` are excluded from this release; use your existing local repository if preserving history. Do not publish the source archive's `.git` folder or environment file.

**Current validation:** 15 unit tests passed; seven JS/JSX source/config files passed TypeScript transpilation syntax checks. `npm ci` failed because npm registry DNS access is unavailable. Production build, browser rendering, dependency vulnerability scan, deployed headers, real Supabase auth/storage and live RLS are not verified. See `RELEASE-CHECKLIST.md` for the required pre-launch checks. The historical validation below is from the supplied README, not a claim about this revision.

## Run it

Requires Node 20.19+ or 22.12+ (Vite 7).

```bash
npm install
npm run dev        # http://localhost:5173  and  http://localhost:5173/admin
npm run build      # production build into dist/
npm run preview    # serve the production build locally
```

Copy your original local `.env` into this folder (or create it from `.env.example`). It is intentionally excluded from the ZIP and Git. It holds your Supabase URL and publishable key. Without it the public page renders the bundled seed data from `src/data.js` and `/admin` shows a "connect Supabase" screen.

## Previous visual refactor (historical)

| File | Change |
| --- | --- |
| `src/Portfolio.jsx` | Presentational rewrite. Same data contract, same `safeUrl` / `split` exports, same features. Adds scroll-reveal, ambient layers, spotlight, marquee, navbar scroll state and a focus-trapped mobile sheet. |
| `src/style.css` | One stylesheet for the public site **and** `/admin`, built on `[data-theme]` token blocks. |
| `index.html` | Google Fonts link, meta, and an inline pre-paint theme script. |
| `public/favicon.svg`, `public/social-preview.png` | Restyled to match. |
| `public/profile.png` | A transparent cutout (see Portrait). |
| `source-assets/` | Your original opaque `profile.png` and original social preview, kept out of `public/` so they are not deployed. |
| `README.md` | This file. |

In the previous visual refactor, untouched files were: `src/Admin.jsx`, `src/data.js`, `src/main.jsx`, `package.json`, `package-lock.json`, `vite.config.js`, `vercel.json`, `schema.sql`, `.env`, `.env.example`, `.gitignore`. No new dependencies.

All of your text is unchanged: names, bio, tagline, projects, experience, certificates, skills, links, section titles and button labels. Nothing was copied from the reference template except design (layout language, spacing, motion patterns); its text, names and images are not used.

## Design system

**Themes.** Tokens live in `:root, [data-theme="light"]` and `[data-theme="dark"]` at the top of `src/style.css`, with the same structure as the reference: `--bg`, `--bg-2`, `--surface`, `--surface-2`, `--surface-solid`, `--border`, `--border-strong`, `--text`, `--muted`, `--accent`, `--accent-2`, `--accent-soft`, `--on-accent`, `--shadow`, `--glow`, `--nav-bg`, `--orb-1`, `--orb-2`, `--img-filter`.

The theme toggle in the navbar saves the choice under `localStorage["sw-theme"]`. With nothing saved, the site follows the visitor's system preference. An inline script in `<head>` applies the theme before first paint, so there is no flash. `/admin` always uses the light root tokens.

**Accent.** The reference uses a warm orange accent with an Instrument Serif / Inter pairing. I kept its mood and structure but deliberately did not reuse those exact choices, so the site has its own identity instead of looking template- or machine-made. The accent here is a green (`#46d6a0` dark / `#08684a` light) and the type is Bricolage Grotesque (display), Instrument Sans (body) and Playfair Display italic (emphasis words, marquee, email link only; never body copy). To try the template's own orange, change `--accent`, `--accent-2`, `--accent-soft`, `--glow` and `--orb-1` in the two token blocks; nothing else needs to change. If you change an accent, re-check contrast, since it is used for small text.

**Type scale.** Fluid `clamp()` headings; serif italic only on the last word of each section heading (single-word headings are italic throughout), the marquee, and the large email link.

**Components.** Sticky navbar that gains a blurred translucent background and bottom border on scroll, with an active-section dot; rounded glass cards with 1px borders, large soft shadows and a hover lift; two-column hero with an availability pill (pulsing dot), organic-radius portrait card, floating glass badges and social icon buttons; auto-scrolling skills marquee with edge fades that pauses on hover; project cards with image zoom, gradient overlay and an arrow that fades in on hover; vertical timeline for experience, education and recommendations; two-column certificate cards; a large centred contact card with an oversized italic email whose underline animates on hover; minimal footer.

**Where your data lands.** The hero badges are your education, experience and current project (they link to those sections). The marquee repeats the skills from your Skills data. The About stat cards are the facts that were already in the About section. The first project is shown as a featured, full-width card.

**Effects and performance.** Orbs, grain and the spotlight are decorative and `aria-hidden`. The spotlight only runs on wide screens with a fine pointer and motion allowed. At 860px and below, and on touch devices, the spotlight and heavy blurs (orb blur, backdrop blur on cards, buttons and the navbar) are switched off and replaced with plainer surfaces. Hover-only affordances (the project arrow) are always visible on touch.

**Motion.** Easing is `cubic-bezier(.22, 1, .36, 1)` and nothing runs longer than 0.9s. Reveal, pulse, float and marquee animations are only defined for visitors who have not asked for reduced motion. With `prefers-reduced-motion: reduce`, content is simply shown, the marquee becomes a static wrapped list, and transitions and smooth scrolling are off.

**Breakpoints.** 1100 (navigation becomes a sheet), 1024 (hero and About go single-column; portrait centred, capped at 400px), 860 (grids and timeline rows stack; effects are lightened), 560 (badges become a plain row; buttons stack), 380 (brand name hides).

**Mobile menu.** A hamburger opens a sheet with `aria-expanded` / `aria-controls`, a dimmed backdrop, locked page scroll, focus moved to the first link, Tab trapped inside the header, Esc to close (focus returns to the toggle), and tap targets of at least 44px.

## Changing the look

All colours are in the two token blocks at the top of `src/style.css`; the three typefaces are `--font-display`, `--font-sans` and `--font-serif` just above them. To swap a font, change the variable and the Google Fonts `<link>` in `index.html`.

## Portrait

`public/profile.png` must be a transparent cutout: it fills an arched card with a tinted gradient behind it. The photo you originally supplied was an opaque studio shot on a dark blue backdrop, so I generated a cutout from it with an open background-removal model and checked the hair and shoulder edges. The original is in `source-assets/profile-original.png`. Please judge the result yourself; you can replace `public/profile.png` with your own transparent PNG at any time.

Fallback order: the **Profile photo** URL set in `/admin` (if it loads), then `/profile.png`, then your initials in the card. A broken-image icon is never shown.

## Admin

`/admin` is restyled by the same `style.css` using the root light tokens (pill buttons, rounded fields, glass publish bar). The current security revision also updates admin logic. "Preview draft" renders the public site inside the admin under a preview bar.

## Accessibility

Skip link; semantic landmarks with one `h1` and logical heading order; `aria-labelledby` on every section; visible `:focus-visible` rings; `aria-pressed` on filter buttons; the theme toggle's label states what it will do; icon-only buttons have `aria-label`s; native `<dialog>` for the quick view and certificate viewer (Esc, backdrop click, focus restore, scroll lock); image alt text preserved.

## Content upgrade (existing database)

1. Back up the current `portfolio.content` JSON from the Supabase Table Editor.
2. Run `npm run dev`, open `/admin`, sign in. Under Profile, **Apply V4 content updates** is still available (title, tagline, bundled photo, Simplilearn entry, missing BluffCheck case-study fields). It is opt-in so a deployed site never silently overwrites database content. Then Preview draft and Publish.
3. The default resume's real revision date was not supplied; set Profile → Resume last updated to the actual date, not the publish date.
4. The Simplilearn image and verification URL were supplied by you and could not be retrieved from my environment. The card is titled "Simplilearn SkillUp certificate" until you add the real title, date and credential ID. No credential validity is asserted by the site.
5. Add genuine recommendation letters in Admin → Recommendations; that section only appears once entries exist. Do not invent outcomes or publish private documents. Everything uploaded is public by URL.

## Fresh installation only

Skip this if you already have a database. `npm install`; copy `.env.example` to `.env` and add your Supabase URL and publishable key. In a new Supabase project only: create a confirmed admin user, disable public signups, replace the all-zero owner UUID placeholder in `schema.sql`, run it once. Never put secret / service-role keys in the browser. Do **not** run `schema.sql` on an existing database.

## Deployment

Set `VITE_SITE_URL=https://YOUR-FINAL-DOMAIN` in Vercel. The Vite HTML transform inserts the canonical URL and absolute OG / Twitter image URLs at build time. `public/social-preview.png` is a static 1200×630 image; regenerate it if branding changes. `vercel.json` adds `noindex` headers to `/admin`; admin security is enforced by Supabase RLS. Fonts load from Google Fonts with system fallbacks; none are bundled.

## Previous visual refactor validation (historical; not rerun for this revision)

Run against production builds in headless Chromium 158 (with a fine pointer), the same font families served locally in place of Google Fonts, and a **mock Supabase client** for the admin and content-rich runs:

- Zero horizontal scroll at 1920, 1440, 1240, 1101, 1100, 1024, 900, 860, 768, 640, 560, 480, 390, 380 and 320 px, in light and dark, with the seed data and with a stress set (nine nav sections, long unbroken strings, many tags, broken images, PDF credentials). Measured with `.site { overflow-x: clip }` switched off, so the result is not a cover-up. Admin tabs pass the same widths.
- 51 behaviour checks: theme default / persistence / no flash, navbar scroll state and active indicator, mobile sheet (ARIA, focus move, Tab trap over 48 key presses, Esc, backdrop, scroll lock, auto-close on resize), scroll reveal (including cards that mount after filtering), reduced motion, marquee, spotlight, small-screen effect shutdown, touch tap targets of at least 44px, dialogs, the three-tier portrait fallback, and restored original copy.
- Contrast audit of every rendered text run in both themes (gradient fills measured against both stops): lowest ratio 4.67:1 (light) and 5.09:1 (dark).
- `Admin.jsx`, `data.js`, `main.jsx` and all config files verified byte-identical to the originals.

**Not verified:** Safari and Firefox; real phones (touch behaviour was checked with Chromium's touch emulation); the real Google Fonts delivery; live Supabase sign-in, publishing and uploads; the real remote certificate images. Please click through `/admin` against your own project before deploying.
