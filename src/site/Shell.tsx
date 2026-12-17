import React from 'react';
import { Nav } from './Nav';

/** the page shell the kit expects: header.nav, main, then the page's own footer.closing (rendered by each page) */
export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Nav />
      {children}
    </>
  );
}

/** main#main: the skip link's target; each page passes its sections and its closing */
export function Page({ children, closing }: { children: React.ReactNode; closing: React.ReactNode }) {
  return (
    <>
      <main id="main">{children}</main>
      {closing}
    </>
  );
}
