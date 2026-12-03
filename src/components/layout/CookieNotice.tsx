import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { COOKIE_BANNER_COPY } from '../../data/siteData';
import { Button } from '../ui/Primitives';

export function CookieNotice() {
  const { lang, showConsentBanner, saveConsent } = useApp();
  const copy = COOKIE_BANNER_COPY[lang];

  if (!showConsentBanner) return null;

  return (
    <div
      role="dialog"
      aria-labelledby="cookieConsentTitle"
      aria-describedby="cookieConsentDesc"
      className="fixed bottom-4 left-4 right-4 sm:right-auto sm:w-[420px] z-50 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-glass)] backdrop-blur-xl p-5 shadow-[var(--shadow-card)]"
    >
      <div className="flex items-start gap-3">
        <div className="h-9 w-9 rounded-xl bg-[var(--emerald-wash)] border border-[var(--border-strong)] flex items-center justify-center shrink-0 text-[var(--emerald-text)]">
          <ShieldCheck className="w-4 h-4" />
        </div>
        <div className="space-y-3">
          <div>
            <p id="cookieConsentTitle" className="font-display font-bold text-sm text-[var(--text-primary)]">
              {copy.title}
            </p>
            <p id="cookieConsentDesc" className="mt-1 text-xs text-[var(--text-secondary)] leading-relaxed">
              {copy.text}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" variant="primary" onClick={() => saveConsent('all')}>
              {copy.accept}
            </Button>
            <Button size="sm" variant="secondary" onClick={() => saveConsent('essential')}>
              {copy.essential}
            </Button>
            <Link
              to="/cookies"
              className="px-2 py-1 text-xs font-medium text-[var(--emerald-text)] hover:underline underline-offset-4"
            >
              {copy.details}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
