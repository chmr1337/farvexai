import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { CookieNotice } from './CookieNotice';
import { CommandMenu } from './CommandMenu';

export function Layout({
  children,
  hideChrome = false,
}: {
  children: React.ReactNode;
  hideChrome?: boolean;
}) {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const id = hash.replace('#', '');
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, hash]);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-void)] text-[var(--text-primary)]">
      {!hideChrome && <Navbar />}
      <main id="main" className="flex-1">
        {children}
      </main>
      {!hideChrome && <Footer />}
      {!hideChrome && <CookieNotice />}
      <CommandMenu />
    </div>
  );
}
