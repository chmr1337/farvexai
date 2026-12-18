import { useLayoutEffect } from 'react';
import { useT } from '../context/AppContext';
import { ORIGIN, PAGE_META, type MetaPath } from './meta';

function setMeta(selector: string, attr: 'content' | 'href', value: string) {
  const el = document.head.querySelector(selector);
  if (el) el.setAttribute(attr, value);
}

/** the page's title, description, canonical and share tags (the static copy of each route already carries its English ones) */
export function usePageMeta(title: string, description: string, path: string) {
  useLayoutEffect(() => {
    document.title = title;
    const url = ORIGIN + (path === '/' ? '/' : path);
    setMeta('meta[name="description"]', 'content', description);
    setMeta('link[rel="canonical"]', 'href', url);
    setMeta('meta[property="og:url"]', 'content', url);
    setMeta('meta[property="og:title"]', 'content', title);
    setMeta('meta[property="og:description"]', 'content', description);
    setMeta('meta[name="twitter:title"]', 'content', title);
    setMeta('meta[name="twitter:description"]', 'content', description);
  }, [title, description, path]);
}

/** a route's tags from the one table in meta.ts, in the reader's language */
export function useRouteMeta(path: MetaPath) {
  const { lang } = useT();
  const meta = PAGE_META[path][lang === 'nl' ? 'nl' : 'en'];
  usePageMeta(meta.title, meta.description, path);
}
