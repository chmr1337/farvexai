import { PAGE_META, type MetaPath } from './meta';

/** every public route (the keys of the meta table); the .html spellings and unknown paths are cleaned up before the first render */
export const ROUTES = Object.keys(PAGE_META) as MetaPath[];

/**
 * Turns /solutions.html, /solutions/ and /index.html into their clean paths, and an unknown path into /.
 * Runs once before React renders, so the router and the kit's scripts both see the final URL.
 */
export function cleanLocation(): void {
  const { pathname, search, hash } = window.location;
  let path = pathname.replace(/\/index\.html$/, '/').replace(/\.html$/, '');
  if (path.length > 1) path = path.replace(/\/+$/, '');
  if (!path) path = '/';
  if (!(ROUTES as readonly string[]).includes(path)) path = '/';

  // ?lang=nl or ?lang=en from the language link: store it and drop it from the address
  const params = new URLSearchParams(search);
  const lang = params.get('lang');
  if (lang === 'en' || lang === 'nl') {
    try {
      window.localStorage.setItem('farvex_lang', lang);
    } catch {
      // storage blocked: the page stays in the language it has
    }
    params.delete('lang');
    document.documentElement.setAttribute('lang', lang);
    document.documentElement.setAttribute('data-lang', lang);
  }
  const query = params.toString();
  const next = path + (query ? `?${query}` : '') + hash;
  // a folder copy of the page (/solutions/) keeps its address, so a static server that serves folders
  // still finds it on a reload; only the spellings React Router cannot read are rewritten
  if (next !== pathname + search + hash && !(pathname === path + '/' && !lang)) {
    window.history.replaceState(null, '', next);
  }
}
