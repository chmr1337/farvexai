import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { NOINDEX, ORIGIN, PAGE_META, type MetaPath } from './src/site/meta';

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/**
 * Writes dist/<route>.html for every route in src/site/meta.ts: a copy of the built index.html with that
 * route's title, description, canonical and share tags. Vercel's cleanUrls serves dist/solutions.html at
 * /solutions straight from the file system, so every page loads (and previews) on its own address without
 * depending on the catch-all rewrite, which only catches unknown paths.
 */
function routePages(): Plugin {
  let outDir = '';
  return {
    name: 'farvex-route-pages',
    apply: 'build',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      const index = fs.readFileSync(path.join(outDir, 'index.html'), 'utf8');
      const swap = (html: string, pattern: RegExp, value: string, what: string, route: string) => {
        if (!pattern.test(html)) throw new Error(`[farvex-route-pages] ${route}: no ${what} tag in index.html`);
        return html.replace(pattern, (_m, open: string, close: string) => open + escapeHtml(value) + close);
      };
      const meta = (key: string) => new RegExp(`(<meta\\s+(?:name|property)="${key}"\\s+content=")[^"]*(")`);
      for (const route of Object.keys(PAGE_META) as MetaPath[]) {
        if (route === '/') continue;
        const { title, description } = PAGE_META[route].en;
        const url = ORIGIN + route;
        let html = index;
        html = swap(html, /(<title>)[^<]*(<\/title>)/, title, 'title', route);
        html = swap(html, meta('description'), description, 'description', route);
        html = swap(html, /(<link\s+rel="canonical"\s+href=")[^"]*(")/, url, 'canonical', route);
        html = swap(html, meta('og:url'), url, 'og:url', route);
        html = swap(html, meta('og:title'), title, 'og:title', route);
        html = swap(html, meta('og:description'), description, 'og:description', route);
        html = swap(html, meta('twitter:title'), title, 'twitter:title', route);
        html = swap(html, meta('twitter:description'), description, 'twitter:description', route);
        if (NOINDEX.includes(route)) {
          html = html.replace(/(<title>[^<]*<\/title>)/, '$1\n    <meta name="robots" content="noindex, nofollow" />');
        }
        fs.writeFileSync(path.join(outDir, `${route.slice(1)}.html`), html);
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), routePages()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: false,
  },
  server: {
    port: 3000,
  },
});
