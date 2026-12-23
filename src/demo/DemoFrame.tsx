import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { useApp, useT } from '../context/AppContext';
import type { DemoState, Ledger } from './types';
import type { Route } from './useHashRoute';
import { routeHash } from './useHashRoute';

/** the client's own mark (MARK in src/site/frags.ts) as JSX */
export function Mark() {
  return (
    <svg className="ui-brand" aria-hidden="true" viewBox="108 108 384 384" fill="currentColor">
      <rect x="133.6" y="108" width="70.4" height="384" />
      <rect x="133.6" y="108" width="152" height="62.4" />
      <rect x="133.6" y="269.28" width="136" height="62.4" />
      <rect x="264.8" y="282.88" width="136" height="35.2" />
      <polygon points="400.8,273.28 447.2,300.48 400.8,327.68" />
    </svg>
  );
}

/** "Farvex / EuroFreight Logistics" and the Demo company label: on every screen, sign-in included */
export function BarBrand() {
  const { t } = useT();
  return (
    <>
      <span className="ui-win__crumb dm-brand">
        <Mark />
        <span className="dm-brand__name">
          <span className="dm-brand__farvex">Farvex <i>/</i> </span>EuroFreight Logistics
        </span>
      </span>
      <span className="ui-chip ui-chip--plain dm-label">{t('Demo company', 'Demo-bedrijf')}</span>
    </>
  );
}

export function LangSwitch() {
  const { lang, setLang } = useApp();
  const { t } = useT();
  return (
    <span className="dm-lang" role="group" aria-label={t('Language', 'Taal')}>
      {(['en', 'nl'] as const).map((l) => (
        <button key={l} type="button" className={`ui-btn ui-btn--quiet ui-btn--sm${lang === l ? ' is-on' : ''}`} aria-pressed={lang === l} onClick={() => lang !== l && setLang(l)}>
          {l.toUpperCase()}
        </button>
      ))}
    </span>
  );
}

const ICON = {
  workflows: <path d="M3 4.5h10M3 8h10M3 11.5h6" />,
  asks: (
    <>
      <circle cx="8" cy="6" r="2.5" />
      <path d="M3.5 13.5c.6-2.3 2.4-3.5 4.5-3.5s3.9 1.2 4.5 3.5" />
    </>
  ),
  booked: <path d="m3.5 8.4 2.8 2.8 6.2-6.4" />,
  audit: (
    <>
      <path d="M8 2 3 4v4c0 3 2.1 5 5 6 2.9-1 5-3 5-6V4z" />
      <path d="m6 8 1.5 1.5L10.5 6.5" />
    </>
  ),
};

function NavIcon({ id }: { id: keyof typeof ICON }) {
  return (
    <svg className="ui-icon" viewBox="0 0 16 16" aria-hidden="true">
      {ICON[id]}
    </svg>
  );
}

const LEDGER_NAME: Record<Ledger, string> = { exact: 'Exact', sap: 'SAP', afas: 'AFAS' };

interface FrameProps {
  state: DemoState;
  route: Route;
  query: string;
  setQuery: (q: string) => void;
  notice: string | null;
  dismissNotice: () => void;
  onReset: () => Promise<void>;
  onSignOut: () => void;
  children: ReactNode;
}

export function DemoFrame({ state, route, query, setQuery, notice, dismissNotice, onReset, onSignOut, children }: FrameProps) {
  const { t, lang } = useT();
  const { workspace, stats } = state;
  const searchRef = useRef<HTMLInputElement>(null);
  const [confirming, setConfirming] = useState(false);
  const [resetting, setResetting] = useState(false);

  // "/" focuses the search field, as the window on the website shows
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      const typing = el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable);
      if (e.key === '/' && !typing && !e.metaKey && !e.ctrlKey && !e.altKey && searchRef.current) {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Esc closes the question, and focus goes to its safe answer
  const cancelRef = useRef<HTMLButtonElement>(null);
  const resetRef = useRef<HTMLButtonElement>(null);
  const closeQuestion = () => {
    setConfirming(false);
    window.requestAnimationFrame(() => resetRef.current?.focus());
  };
  useEffect(() => {
    if (!confirming) return;
    cancelRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && closeQuestion();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [confirming]);

  const doReset = async () => {
    setConfirming(false);
    setResetting(true);
    try {
      await onReset();
    } finally {
      setResetting(false);
    }
  };

  const workflow = route.view === 'workflow' ? workspace.workflows.find((w) => w.id === route.id) : undefined;
  const doc = route.view === 'document' ? workspace.documents.find((d) => d.id === route.id) : undefined;
  let title = t('Workflows', 'Workflows');
  if (route.view === 'workflow') title = workflow ? workflow.name[lang] : t('Workflow', 'Workflow');
  else if (route.view === 'document') title = doc ? doc.fileName : t('Document', 'Document');
  else if (route.view === 'asks') title = t('Asks you', 'Vraagt u');
  else if (route.view === 'booked') title = route.ledger ? `${t('Booked', 'Geboekt')} · ${LEDGER_NAME[route.ledger]}` : t('Booked', 'Geboekt');
  else if (route.view === 'audit') title = t('Audit log', 'Auditlog');

  const nav = (target: Route, on: boolean, children: ReactNode) => (
    <a className={`ui-win__nav${on ? ' is-on' : ''}`} href={routeHash(target)} aria-current={on ? 'page' : undefined}>
      {children}
    </a>
  );
  const booked = route.view === 'booked';

  return (
    <div className="dm-page">
      <div className="ui ui-panel dm">
        <header className="ui-win__bar dm-bar">
          <span className="ui-dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <BarBrand />
          <span className="ui-win__crumb dm-view">
            <i>/</i> <b>{title}</b>
          </span>
          <span className="ui-spacer" />
          {route.view !== 'document' && (
            <label className="ui-win__search dm-search">
              <svg className="ui-icon" viewBox="0 0 16 16" aria-hidden="true">
                <circle cx="7" cy="7" r="4.5" />
                <path d="m10.5 10.5 3 3" />
              </svg>
              <input
                ref={searchRef}
                type="search"
                value={query}
                placeholder={t('Search', 'Zoeken')}
                aria-label={t('Search', 'Zoeken')}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    setQuery('');
                    e.currentTarget.blur();
                  }
                }}
              />
              <span className="ui-kbd" aria-hidden="true">/</span>
            </label>
          )}
          <LangSwitch />
          {confirming ? (
            <span className="dm-confirm" role="group" aria-label={t('Reset demo', 'Demo resetten')} aria-describedby="dm-reset-q">
              <span id="dm-reset-q">{t('Start this demo over? Your changes go.', 'Deze demo opnieuw beginnen? Uw wijzigingen verdwijnen.')}</span>
              <button type="button" className="ui-btn ui-btn--sm" onClick={doReset}>
                {t('Reset', 'Opnieuw beginnen')}
              </button>
              <button type="button" ref={cancelRef} className="ui-btn ui-btn--ghost ui-btn--sm" onClick={closeQuestion}>
                {t('Cancel', 'Annuleren')}
              </button>
            </span>
          ) : (
            <button type="button" ref={resetRef} className="ui-btn ui-btn--ghost ui-btn--sm" onClick={() => setConfirming(true)} disabled={resetting}>
              {t('Reset demo', 'Demo resetten')}
            </button>
          )}
          <button type="button" className="ui-btn ui-btn--quiet ui-btn--sm" onClick={onSignOut}>
            {t('Sign out', 'Uitloggen')}
          </button>
        </header>
        <div className="dm-body">
          <nav className="ui-win__side dm-side" aria-label={t('Demo sections', 'Onderdelen van de demo')}>
            {nav(
              { view: 'workflows' },
              route.view === 'workflows' || route.view === 'workflow',
              <>
                <NavIcon id="workflows" />
                {t('Workflows', 'Workflows')}
                <em>{workspace.workflows.length}</em>
              </>
            )}
            {nav(
              { view: 'asks' },
              route.view === 'asks',
              <>
                <NavIcon id="asks" />
                {t('Asks you', 'Vraagt u')}
                <em>{stats.waiting}</em>
              </>
            )}
            {nav(
              { view: 'booked' },
              booked && !route.ledger,
              <>
                <NavIcon id="booked" />
                {t('Booked', 'Geboekt')}
              </>
            )}
            <span className="ui-win__label">{t('Ledgers', 'Administraties')}</span>
            {(['exact', 'sap', 'afas'] as const).map((l) => (
              <span key={l} className="dm-side__item">
                {nav(
                  { view: 'booked', ledger: l },
                  booked && route.ledger === l,
                  <>
                    <span className="ui-win__hash">#</span>
                    {LEDGER_NAME[l]}
                  </>
                )}
              </span>
            ))}
            <span className="dm-side__gap" aria-hidden="true" />
            {nav(
              { view: 'audit' },
              route.view === 'audit',
              <>
                <NavIcon id="audit" />
                {t('Audit log', 'Auditlog')}
              </>
            )}
          </nav>
          <main className="ui-win__main dm-main">
            {notice && (
              <div className="dm-notice" role="status">
                <span>{notice}</span>
                <button type="button" className="ui-btn ui-btn--quiet ui-btn--sm" onClick={dismissNotice}>
                  {t('Dismiss', 'Sluiten')}
                </button>
              </div>
            )}
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
