import { useLayoutEffect } from 'react';

const ORIGIN = 'https://www.farvexai.com';

function setMeta(selector: string, attr: 'content' | 'href', value: string) {
  const el = document.head.querySelector(selector);
  if (el) el.setAttribute(attr, value);
}

/** the page's title, description, canonical and share tags (index.html carries the home page's) */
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
