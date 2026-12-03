import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Command, Menu, Moon, Sun, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { NAV_COPY } from '../../data/siteData';
import { BrandMark } from '../ui/BrandMark';
import { ButtonLink } from '../ui/Primitives';

export function Navbar() {
  const { theme, toggleTheme, lang, setLang, setCmdOpen } = useApp();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);

  const copy = NAV_COPY[lang];

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const y = window.scrollY;
        setScrolled(y > 10);
        const max = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        setProgress(max > 0 ? Math.min(Math.max(y / max, 0), 1) : 0);
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [mobileOpen]);

  const navItems = [
    { to: '/solutions', label: copy.solutions },
    { to: '/case-studies', label: copy.cases },
    { to: '/architecture', label: copy.arch },
    { to: '/security', label: copy.security },
    { to: '/contact', label: copy.contact },
  ];

  function isActive(path: string) {
    return location.pathname === path || location.pathname === `${path}.html`;
  }

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[var(--emerald)] focus:text-[var(--emerald-ink)] focus:font-semibold"
      >
        {copy.skip}
      </a>

      <div className="fixed top-0 left-0 right-0 h-[3px] z-50 pointer-events-none" aria-hidden="true">
        <div
          className="h-full bg-gradient-to-r from-[var(--emerald)] via-[var(--emerald-bright)] to-[var(--lime)] origin-left transition-transform duration-75"
          style={{ transform: `scaleX(${progress.toFixed(4)})` }}
        />
      </div>

      <header
        className={`sticky top-0 z-40 transition-all duration-200 border-b ${
          scrolled
            ? 'bg-[var(--bg-glass)] backdrop-blur-xl border-[var(--border-subtle)]'
            : 'bg-[var(--bg-void)]/80 backdrop-blur-md border-transparent'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 h-[72px] flex items-center justify-between gap-4">
          <Link to="/" className="shrink-0 focus-visible:rounded-lg">
            <BrandMark size={30} />
          </Link>

          <nav className="hidden lg:flex items-center gap-1" aria-label="Main">
            {navItems.map((item) => {
              const active = isActive(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  aria-current={active ? 'page' : undefined}
                  className={`relative px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                    active
                      ? 'text-[var(--emerald-text)] bg-[var(--emerald-wash)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-2)]'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              className="hidden xl:inline-flex items-center gap-2 px-3 h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--text-muted)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
              title="Command Menu (Ctrl+K / Cmd+K)"
            >
              <Command className="w-3.5 h-3.5 text-[var(--emerald-text)]" />
              <span>{copy.cmdTrigger}</span>
              <kbd className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-[var(--bg-surface-2)] border border-[var(--border-subtle)]">
                ⌘K
              </kbd>
            </button>

            <div
              className="inline-flex p-0.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
              role="group"
              aria-label="Language"
            >
              <button
                type="button"
                onClick={() => setLang('en')}
                aria-pressed={lang === 'en'}
                className={`px-2.5 h-8 rounded-md text-xs font-mono font-semibold transition-colors cursor-pointer ${
                  lang === 'en'
                    ? 'bg-[var(--emerald)] text-[var(--emerald-ink)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang('nl')}
                aria-pressed={lang === 'nl'}
                className={`px-2.5 h-8 rounded-md text-xs font-mono font-semibold transition-colors cursor-pointer ${
                  lang === 'nl'
                    ? 'bg-[var(--emerald)] text-[var(--emerald-ink)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                NL
              </button>
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              aria-pressed={theme === 'dark'}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-[var(--lime)]" /> : <Moon className="w-4 h-4" />}
            </button>

            <div className="hidden sm:block">
              <ButtonLink to="/book" variant="primary" size="sm">
                {copy.cta}
              </ButtonLink>
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-controls="mobileNavDrawer"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] cursor-pointer"
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {mobileOpen && (
        <div
          id="mobileNavDrawer"
          className="fixed inset-x-0 top-[72px] bottom-0 z-30 bg-[var(--bg-void)]/98 backdrop-blur-2xl p-6 flex flex-col justify-between overflow-y-auto lg:hidden border-t border-[var(--border-subtle)]"
        >
          <div className="space-y-1">
            {[...navItems, { to: '/pre-deployment-checklist', label: copy.checklist }].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center justify-between px-4 py-4 rounded-xl font-display text-xl font-bold border transition-colors ${
                  isActive(item.to)
                    ? 'bg-[var(--emerald-wash)] border-[var(--border-strong)] text-[var(--emerald-text)]'
                    : 'border-transparent text-[var(--text-primary)] hover:bg-[var(--bg-surface)]'
                }`}
              >
                <span>{item.label}</span>
                <span className="font-mono text-sm text-[var(--emerald-text)]">→</span>
              </Link>
            ))}
          </div>

          <div className="pt-6 space-y-3 border-t border-[var(--border-subtle)]">
            <ButtonLink to="/book" variant="primary" size="lg" fullWidth>
              {copy.cta}
            </ButtonLink>
          </div>
        </div>
      )}
    </>
  );
}
