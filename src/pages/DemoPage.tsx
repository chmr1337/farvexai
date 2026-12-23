import { useCallback, useEffect, useRef, useState } from 'react';
// the demo keeps its layout rules to itself; they load with this page only
import '../styles/demo.css';
import { safeRead, safeWrite, useT } from '../context/AppContext';
import { useRouteMeta } from '../site/usePageMeta';
import { DemoApiError, demoAction, getWorkspace } from '../demo/api';
import type { DemoLogin } from '../demo/api';
import { AsksView } from '../demo/AsksView';
import { AuditView } from '../demo/AuditView';
import { BarBrand, DemoFrame } from '../demo/DemoFrame';
import { BookedView } from '../demo/BookedView';
import { DocumentView } from '../demo/DocumentView';
import { errorText } from '../demo/format';
import { SignIn } from '../demo/SignIn';
import { clearUploadPreviews } from '../demo/Upload';
import type { DemoState } from '../demo/types';
import { useHashRoute } from '../demo/useHashRoute';
import { WorkflowView } from '../demo/WorkflowView';
import { WorkflowsView } from '../demo/WorkflowsView';

const SESSION_KEY = 'farvex_demo_session';

interface Session {
  token: string;
  expiresAt: number;
  name: string;
}

const ENDED_KEY = 'farvex_demo_ended';

// the "session ended" line survives the reload a language switch causes
const readEnded = (): boolean => {
  try {
    return window.sessionStorage.getItem(ENDED_KEY) === '1';
  } catch {
    return false;
  }
};
const writeEnded = (on: boolean) => {
  try {
    if (on) window.sessionStorage.setItem(ENDED_KEY, '1');
    else window.sessionStorage.removeItem(ENDED_KEY);
  } catch {
    // storage blocked: the line only shows until the next reload
  }
};

// localStorage has no remove helper here: an empty value reads as no session
const clearSession = () => safeWrite(SESSION_KEY, '');

/** the stored session, or null; a stored one whose time has passed is cleared and counts as an ended session */
function readSession(): Session | null {
  const raw = safeRead(SESSION_KEY);
  if (!raw) return null;
  try {
    const s = JSON.parse(raw) as Partial<Session>;
    if (typeof s.token === 'string' && typeof s.expiresAt === 'number') {
      if (s.expiresAt > Date.now()) return { token: s.token, expiresAt: s.expiresAt, name: typeof s.name === 'string' ? s.name : '' };
      clearSession();
      writeEnded(true);
    }
  } catch {
    // an unreadable session is no session
  }
  return null;
}

const sleep = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));

export function DemoPage() {
  useRouteMeta('/demo');
  const { t } = useT();
  const [route, navigate] = useHashRoute();
  const [session, setSession] = useState<Session | null>(readSession);
  const [state, setState] = useState<DemoState | null>(null);
  const [ended, setEnded] = useState(readEnded);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [attempt, setAttempt] = useState(0);
  const tokenRef = useRef<string | null>(session?.token ?? null);
  tokenRef.current = session?.token ?? null;

  // the demo is private: keep it out of search results while it is open
  useEffect(() => {
    let robots = document.querySelector('meta[name="robots"]') as HTMLMetaElement | null;
    const created = !robots;
    if (!robots) {
      robots = document.createElement('meta');
      robots.name = 'robots';
      document.head.appendChild(robots);
    }
    const prev = robots.content;
    robots.content = 'noindex, nofollow, noarchive, nosnippet';
    return () => {
      if (created) robots?.remove();
      else if (robots) robots.content = prev;
    };
  }, []);

  const endSession = useCallback((showEnded: boolean) => {
    // Signing out deletes the workspace on the server (best effort: the page never waits for it)
    if (!showEnded && tokenRef.current) void demoAction(tokenRef.current, 'logout').catch(() => undefined);
    clearUploadPreviews();
    clearSession();
    setSession(null);
    setState(null);
    setNotice(null);
    setLoadError(null);
    writeEnded(showEnded);
    setEnded(showEnded);
  }, []);

  // a session from an earlier visit: fetch its workspace; an expired one goes back to sign-in
  const token = session?.token ?? null;
  useEffect(() => {
    if (!token || state) return;
    let live = true;
    setLoadError(null);
    getWorkspace(token)
      .then((res) => live && setState(res))
      .catch((err: unknown) => {
        if (!live) return;
        if (err instanceof DemoApiError && (err.status === 401 || err.status === 410)) endSession(true);
        else setLoadError(err instanceof DemoApiError && err.code !== 'error' ? errorText(err.code, t, err.message) : t('Could not load the demo.', 'De demo kon niet worden geladen.'));
      });
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, attempt]);

  const onSignedIn = (login: DemoLogin, name: string) => {
    const next = { token: login.token, expiresAt: login.expiresAt, name };
    safeWrite(SESSION_KEY, JSON.stringify(next));
    writeEnded(false);
    setEnded(false);
    setNotice(null);
    setQuery('');
    setState({ workspace: login.workspace, ai: login.ai, stats: login.stats });
    setSession(next);
  };

  /**
   * Sends one action and replaces the workspace. Resolves to the action's `result` (undefined when it has none),
   * or to null when it failed: the notice line says why. A busy workspace is tried once more after 600 ms.
   */
  const run = useCallback(
    async (action: string, payload: object = {}): Promise<unknown> => {
      const current = tokenRef.current;
      if (!current) return null;
      try {
        let res;
        try {
          res = await demoAction(current, action, payload);
        } catch (err) {
          if (!(err instanceof DemoApiError && err.code === 'busy')) throw err;
          await sleep(600);
          res = await demoAction(current, action, payload);
        }
        if (tokenRef.current !== current) return null; // signed out (or in again) while this was in flight
        setNotice(null);
        setState({ workspace: res.workspace, ai: res.ai, stats: res.stats });
        return res.result;
      } catch (err) {
        if (tokenRef.current !== current) return null;
        if (err instanceof DemoApiError && (err.status === 401 || err.status === 410)) {
          endSession(true);
          return null;
        }
        setNotice(err instanceof DemoApiError ? errorText(err.code, t, err.message) : errorText('', t));
        return null;
      }
    },
    [endSession, t]
  );

  if (!session) return <SignIn ended={ended} onSignedIn={onSignedIn} />;

  if (!state) {
    return (
      <div className="dm-page">
        <div className="ui ui-panel dm dm--auth">
          <header className="ui-win__bar dm-bar">
            <span className="ui-dots" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <BarBrand />
          </header>
          <div className="dm-auth">
            <div className="dm-auth__card" role="status">
              <p className="dm-auth__lead">{loadError ?? t('Opening your workspace…', 'Uw werkomgeving wordt geopend…')}</p>
              {loadError && (
                <div className="dm-auth__row">
                  <button type="button" className="ui-btn" onClick={() => setAttempt((n) => n + 1)}>
                    {t('Try again', 'Opnieuw proberen')}
                  </button>
                  <button type="button" className="ui-btn ui-btn--quiet" onClick={() => endSession(false)}>
                    {t('Sign out', 'Uitloggen')}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const view = (() => {
    if (route.view === 'workflows') return <WorkflowsView state={state} query={query} navigate={navigate} run={run} />;
    if (route.view === 'workflow') return <WorkflowView key={route.id} state={state} query={query} id={route.id} navigate={navigate} run={run} notify={setNotice} />;
    if (route.view === 'document') return <DocumentView key={route.id} state={state} id={route.id} run={run} />;
    if (route.view === 'asks') return <AsksView state={state} query={query} navigate={navigate} />;
    if (route.view === 'booked') return <BookedView state={state} query={query} ledger={route.ledger} navigate={navigate} run={run} />;
    return <AuditView state={state} query={query} run={run} />;
  })();

  return (
    <DemoFrame
      state={state}
      route={route}
      query={query}
      setQuery={setQuery}
      notice={notice}
      dismissNotice={() => setNotice(null)}
      onReset={async () => {
        if ((await run('reset')) === null) return;
        clearUploadPreviews();
        setQuery('');
        navigate({ view: 'workflows' });
      }}
      onSignOut={() => endSession(false)}
    >
      {view}
    </DemoFrame>
  );
}
