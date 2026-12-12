import { defineConfig, loadEnv } from 'vite';

// Social crawlers read the built HTML, not the React runtime.
export default defineConfig(({mode}) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  const raw = env.VITE_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '');
  let origin = '';
  try { const url = new URL(raw); if (url.protocol === 'https:') origin = url.origin; } catch {}
  return {plugins: [{name:'portfolio-social-metadata', transformIndexHtml() {
    if (!origin) return [];
    return [
      {tag:'link',attrs:{rel:'canonical',href:`${origin}/`},injectTo:'head'},
      {tag:'meta',attrs:{property:'og:url',content:`${origin}/`},injectTo:'head'},
      {tag:'meta',attrs:{property:'og:image',content:`${origin}/social-preview.png`},injectTo:'head'},
      {tag:'meta',attrs:{property:'og:image:width',content:'1200'},injectTo:'head'},
      {tag:'meta',attrs:{property:'og:image:height',content:'630'},injectTo:'head'},
      {tag:'meta',attrs:{property:'og:image:alt',content:'Sarang Wani — Software Developer'},injectTo:'head'},
      {tag:'meta',attrs:{name:'twitter:image',content:`${origin}/social-preview.png`},injectTo:'head'}
    ];
  }}]};
});
