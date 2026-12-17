import { useEffect, useRef, useState } from 'react';
import '../styles/pages/checklist.css';
import { useT } from '../context/AppContext';
import { Page } from '../site/Shell';
import { Closing } from '../site/Closing';
import { Html } from '../site/Html';
import { usePageMeta } from '../site/usePageMeta';
import { checksWindow, reportChecks } from '../site/frags-b';

/*
  /pre-deployment-checklist. Hero collage (a run of the five checks, the release report over its corner);
  #statement: the letters-assemble moment; then the five sandboxes, one screen each, two layouts in turn
  (#authorization, #input-validation and #rate-limiting split: the controls left, the console right;
  #reset-tokens and #cors stacked: the controls in a row over a wide console); #report: the status, the
  pillar links and the Markdown and JSON export. The sandboxes' logic, the storage key
  (farvex_predeploy_status), every check, line and export is the old page's, unchanged.
*/

const CHECKLIST_STORAGE_KEY = 'farvex_predeploy_status';

const PILLAR_KEYS = [
  { id: 'authorization', en: 'Authorization', nl: 'Autorisatie' },
  { id: 'reset-tokens', en: 'Reset tokens', nl: 'Hersteltokens' },
  { id: 'input-validation', en: 'Input validation', nl: 'Invoervalidatie' },
  { id: 'cors', en: 'CORS', nl: 'CORS' },
  { id: 'rate-limiting', en: 'Rate limits', nl: 'Snelheidslimieten' },
] as const;

const REPORT_NAMES = [
  'Authorization (IDOR)',
  'Password reset token expiry',
  'Input validation (SQLi and XSS)',
  'CORS origin allow-list',
  'Rate limiting',
];

type ConsoleLine = { text: string; tone?: 'normal' | 'ok' | 'warn' | 'bad' | 'accent' | 'dim'; bold?: boolean };

const RECORDS: Record<string, { label: string; owner: string }> = {
  ord_101_userA: { label: 'ord_101', owner: 'usr_userA_9918' },
  ord_102_userB: { label: 'ord_102', owner: 'usr_userB_4402' },
  inv_908_userB: { label: 'inv_908', owner: 'usr_userB_4402' },
};

const ALLOWED_ORIGINS = ['https://farvex.ai', 'https://www.farvex.ai'];

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
}

function randomToken(): string {
  const bytes = new Uint8Array(16);
  if (window.crypto && window.crypto.getRandomValues) {
    window.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  return (
    'rst_' +
    Array.from(bytes)
      .map((b) => ('0' + b.toString(16)).slice(-2))
      .join('')
  );
}

/** a sandbox's console: the bar (what it shows, the endpoint) and the output, read out as it changes */
function SandboxConsole({ barTitle, endpoint, lines, className = '' }: { barTitle: string; endpoint: string; lines: ConsoleLine[]; className?: string }) {
  return (
    <figure className={`sbx-console ${className}`.trim()}>
      <div className="sbx-console__bar">
        <span>{barTitle}</span>
        <span className="sbx-console__ep">{endpoint}</span>
      </div>
      <pre className="sbx-console__out" aria-live="polite">
        {lines.map((line, i) => (
          <div key={`${i}-${line.text}`} className={`tone-${line.tone || 'normal'}${line.bold ? ' is-bold' : ''}`}>
            {line.text || ' '}
          </div>
        ))}
      </pre>
    </figure>
  );
}

/** the check's own tick: a real checkbox with its visible word */
function Verified({ on, onToggle, label, className = '' }: { on: boolean; onToggle: () => void; label: string; className?: string }) {
  return (
    <label className={`sbx-verified${on ? ' is-on' : ''} ${className}`.trim()}>
      <input type="checkbox" checked={on} onChange={onToggle} />
      <span>{label}</span>
    </label>
  );
}

export function ChecklistPage() {
  const { lang, t } = useT();
  const isNl = lang === 'nl';
  usePageMeta(
    t('Pre-deployment checklist: five security checks | Farvex AI', 'Checklist vóór livegang: vijf beveiligingscontroles | Farvex AI'),
    t(
      'Five security checks before a release goes live: authorization, reset-token expiry, input validation, CORS and rate limiting, each with a sandbox you can run.',
      'Vijf beveiligingscontroles voordat een release live gaat: autorisatie, verlopen hersteltokens, invoervalidatie, CORS en snelheidslimieten, elk met een sandbox.'
    ),
    '/pre-deployment-checklist'
  );

  const [checked, setChecked] = useState<boolean[]>(() => {
    try {
      const raw = window.localStorage.getItem(CHECKLIST_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : null;
      if (Array.isArray(parsed) && parsed.length === 5) return parsed.map(Boolean);
    } catch {
      // ignore storage errors
    }
    return [false, false, false, false, false];
  });

  const [statusNote, setStatusNote] = useState<string | null>(null);

  // Sandbox 1: Authorization
  const [callerUuid, setCallerUuid] = useState('usr_userA_9918');
  const [targetRec, setTargetRec] = useState('ord_101_userA');
  const [enforceAuth, setEnforceAuth] = useState(true);
  const [authLines, setAuthLines] = useState<ConsoleLine[]>([
    { text: isNl ? 'Kies een gebruiker en record en verstuur het verzoek.' : 'Pick a user and record, then send the request.', tone: 'dim' },
  ]);

  // Sandbox 2: Reset Tokens
  const tokenRef = useRef<{ value: string; createdAt: number; expiresAt: number; used: boolean } | null>(null);
  const [tokenLines, setTokenLines] = useState<ConsoleLine[]>([
    { text: isNl ? 'Nog geen token. Start met stap 1.' : 'No token yet. Start with step one.', tone: 'dim' },
  ]);

  // Sandbox 3: Input Validation
  const [rawPayload, setRawPayload] = useState("admin' OR '1'='1' -- <script>alert(document.cookie)</script>");
  const [sanitizeLines, setSanitizeLines] = useState<ConsoleLine[]>([
    { text: isNl ? 'Voer een waarde in en draai de controles.' : 'Enter a payload and run the checks.', tone: 'dim' },
  ]);

  // Sandbox 4: CORS
  const [corsOrigin, setCorsOrigin] = useState('https://farvex.ai');
  const [corsLines, setCorsLines] = useState<ConsoleLine[]>([
    { text: isNl ? 'Kies een Origin om de preflight te testen.' : 'Pick an origin to verify the production CORS allow-list.', tone: 'dim' },
  ]);

  // Sandbox 5: Rate Limiting
  const RATE_MAX = 5;
  const [rateUsed, setRateUsed] = useState(0);
  const rateTimerRef = useRef<number | null>(null);
  const [rateLines, setRateLines] = useState<ConsoleLine[]>([
    { text: isNl ? 'Verstuur meer dan 5 verzoeken in 8 seconden.' : 'Send more than five requests inside the 8s window.', tone: 'dim' },
  ]);

  // Export preview
  const [exportPreview, setExportPreview] = useState<{ format: 'markdown' | 'json'; content: string; msg: string } | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(checked));
    } catch {
      // ignore
    }
  }, [checked]);

  useEffect(() => {
    return () => {
      if (rateTimerRef.current) window.clearTimeout(rateTimerRef.current);
    };
  }, []);

  const verifiedCount = checked.filter(Boolean).length;
  const pct = Math.round((verifiedCount / 5) * 100);

  function togglePillar(idx: number) {
    setChecked((prev) => prev.map((v, i) => (i === idx ? !v : v)));
    setStatusNote(null);
  }

  function runAuthSandbox() {
    const rec = RECORDS[targetRec];
    if (!rec) return;
    const base: ConsoleLine[] = [
      { text: `GET /api/resources/${rec.label}` },
      { text: `${isNl ? 'Ingelogde gebruiker' : 'Signed-in user'}: ${callerUuid}` },
      { text: `${isNl ? 'Eigenaar van record' : 'Record owner'}: ${rec.owner}` },
      { text: '' },
    ];
    if (!enforceAuth) {
      base.push({
        text: isNl ? 'Geen eigendomscontrole. Dit is de IDOR-kwetsbaarheid.' : 'No ownership check. This is the IDOR vulnerability.',
        tone: 'bad',
        bold: true,
      });
      base.push({
        text: isNl ? '200 OK: record geleverd aan onbevoegde aanroeper.' : '200 OK: record leaked to unauthorized caller.',
        tone: 'bad',
      });
    } else if (callerUuid === rec.owner) {
      base.push({ text: isNl ? 'Eigendomscontrole geslaagd.' : 'Ownership check passed.', tone: 'ok', bold: true });
      base.push({ text: '200 OK: authorized owner granted access.', tone: 'ok' });
    } else {
      base.push({ text: isNl ? 'Eigendomscontrole geweigerd.' : 'Ownership check failed.', tone: 'warn', bold: true });
      base.push({ text: '403 Forbidden: record never queried from store.', tone: 'ok' });
    }
    setAuthLines(base);
  }

  function issueToken(reissued: boolean) {
    const now = Date.now();
    const tok = { value: randomToken(), createdAt: now, expiresAt: now + 15 * 60 * 1000, used: false };
    tokenRef.current = tok;
    const lines: ConsoleLine[] = [];
    if (reissued) {
      lines.push({
        text: isNl ? 'Nieuw token uitgegeven. Alle eerdere tokens ongeldig.' : 'New token issued. Every prior token invalidated.',
        tone: 'warn',
        bold: true,
      });
    }
    lines.push({ text: `Token issued: ${tok.value}`, tone: 'ok', bold: true });
    lines.push({
      text: `Created ${new Date(tok.createdAt).toLocaleTimeString()}, expires ${new Date(tok.expiresAt).toLocaleTimeString()} (15m TTL, single-use).`,
    });
    setTokenLines(lines);
  }

  function advanceTokenClock() {
    const tok = tokenRef.current;
    if (!tok) {
      setTokenLines([{ text: isNl ? 'Geef eerst een token uit.' : 'Issue a token first.', tone: 'warn' }]);
      return;
    }
    tok.expiresAt -= 20 * 60 * 1000;
    const expired = Date.now() > tok.expiresAt;
    setTokenLines((prev) => [
      ...prev,
      { text: isNl ? 'Klok 20 minuten vooruit gezet.' : 'Clock moved forward 20 minutes.', tone: 'accent', bold: true },
      { text: expired ? (isNl ? 'Token is verlopen.' : 'Token has expired.') : 'Token still valid.', tone: expired ? 'bad' : 'ok' },
    ]);
  }

  function redeemToken() {
    const tok = tokenRef.current;
    if (!tok) {
      setTokenLines([{ text: isNl ? 'Geef eerst een token uit.' : 'Issue a token first.', tone: 'warn' }]);
      return;
    }
    if (tok.used) {
      setTokenLines((prev) => [
        ...prev,
        { text: isNl ? 'Geweigerd: dit token is al eenmalig gebruikt.' : 'Refused: token already redeemed (single-use enforced).', tone: 'bad', bold: true },
      ]);
    } else if (Date.now() > tok.expiresAt) {
      setTokenLines((prev) => [
        ...prev,
        { text: isNl ? 'Geweigerd: token verlopen buiten TTL.' : 'Refused: token expired past TTL.', tone: 'bad', bold: true },
      ]);
    } else {
      tok.used = true;
      setTokenLines((prev) => [
        ...prev,
        { text: isNl ? 'Geaccepteerd: wachtwoord gewijzigd en token vernietigd.' : 'Accepted: password updated and token destroyed.', tone: 'ok', bold: true },
      ]);
    }
  }

  function runSanitizeSandbox() {
    setSanitizeLines([
      { text: isNl ? 'Ruwe clientinvoer:' : 'Raw client input:', tone: 'accent', bold: true },
      { text: `  ${rawPayload}` },
      { text: '' },
      { text: isNl ? '1. Geparametriseerde query: SQLi geblokkeerd' : '1. Parameterised query: SQL injection blocked', tone: 'ok', bold: true },
      { text: '  SELECT * FROM accounts WHERE username = $1 AND role = $2;' },
      { text: `  $1 = ${JSON.stringify(rawPayload)}` },
      { text: '  $2 = "user"' },
      { text: '' },
      { text: isNl ? '2. HTML-escaping: XSS geblokkeerd' : '2. HTML escaping: XSS neutralised', tone: 'ok', bold: true },
      { text: `  ${escapeHtml(rawPayload)}` },
    ]);
  }

  function runCorsSandbox() {
    const lines: ConsoleLine[] = [{ text: `Origin: ${corsOrigin}` }, { text: '' }];
    if (ALLOWED_ORIGINS.includes(corsOrigin)) {
      lines.push({ text: isNl ? 'Toegestaan: staat op de productie-allowlist.' : 'Allowed: origin is on the production allow-list.', tone: 'ok', bold: true });
      lines.push({ text: `  Access-Control-Allow-Origin: ${corsOrigin}` });
      lines.push({ text: '  Access-Control-Allow-Credentials: true' });
    } else if (corsOrigin === '*') {
      lines.push({ text: isNl ? 'Afgewezen: wildcard (*) verboden met credentials.' : 'Rejected: wildcard (*) cannot pair with credentials.', tone: 'bad', bold: true });
    } else {
      lines.push({ text: isNl ? 'Geblokkeerd: niet op productie-allowlist.' : 'Blocked: origin absent from production allow-list.', tone: 'warn', bold: true });
      lines.push({ text: '  Access-Control-Allow-Origin: (not sent)' });
    }
    setCorsLines(lines);
  }

  function resetRateBucket() {
    if (rateTimerRef.current) {
      window.clearTimeout(rateTimerRef.current);
      rateTimerRef.current = null;
    }
    setRateUsed(0);
    setRateLines([{ text: isNl ? `Bucket geleegd: 0 van ${RATE_MAX} gebruikt.` : `Bucket cleared: 0 of ${RATE_MAX} requests used.`, tone: 'accent' }]);
  }

  function sendBurstRequest() {
    const next = rateUsed + 1;
    setRateUsed(next);
    if (!rateTimerRef.current) {
      rateTimerRef.current = window.setTimeout(() => {
        resetRateBucket();
      }, 8000);
    }
    setRateLines((prev) => {
      const cleaned = prev.length === 1 && prev[0].tone === 'dim' ? [] : prev;
      if (next <= RATE_MAX) {
        return [...cleaned, { text: `200 OK: request ${next} served (${RATE_MAX - next} remaining in window).`, tone: 'ok' }];
      }
      return [...cleaned, { text: `429 Too Many Requests: request ${next} throttled. Retry-After: 8s`, tone: 'bad', bold: true }];
    });
  }

  function buildMarkdown(): string {
    const out = [
      '# Farvex AI: pre-deployment checklist\n',
      `- Generated: ${new Date().toISOString()}`,
      `- Result: ${verifiedCount === 5 ? 'ready to deploy' : `not ready, ${5 - verifiedCount} check(s) open`}`,
      `- Verified: ${verifiedCount} of 5 (${pct}%)\n`,
      '## Checks\n',
      ...REPORT_NAMES.map((n, i) => `${i + 1}. [${checked[i] ? 'x' : ' '}] ${n}`),
      '\nSource: https://farvex.ai/pre-deployment-checklist\n',
    ];
    return out.join('\n');
  }

  function buildJson(): string {
    return JSON.stringify(
      {
        report: 'farvex-pre-deployment-checklist',
        generated: new Date().toISOString(),
        verified: verifiedCount,
        total: 5,
        ready: verifiedCount === 5,
        checks: REPORT_NAMES.map((n, i) => ({ id: `check_${i + 1}`, name: n, verified: !!checked[i] })),
      },
      null,
      2
    );
  }

  async function handleExport(format: 'markdown' | 'json') {
    const content = format === 'markdown' ? buildMarkdown() : buildJson();
    let msg = isNl ? 'Rapport hieronder gegenereerd.' : 'Report generated below.';
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(content);
        msg = isNl ? 'Gekopieerd naar klembord.' : 'Copied to clipboard.';
      } catch {
        // clipboard blocked
      }
    }
    setExportPreview({ format, content, msg });
  }

  const verified = t('Verified', 'Geverifieerd');
  const status =
    verifiedCount === 5
      ? isNl
        ? '5 van 5 geverifieerd: klaar voor livegang'
        : '5 of 5 verified: ready to deploy'
      : verifiedCount > 0
        ? isNl
          ? `${verifiedCount} van 5 geverifieerd`
          : `${verifiedCount} of 5 verified: in progress`
        : isNl
          ? '0 van 5 geverifieerd: niet gereed'
          : '0 of 5 verified: not ready';

  return (
    <Page closing={<Closing />}>
      {/* ---------------------------------------------------------------- hero: collage, a run of the five checks cut by its frame, the report over its corner */}
      <section className="hero hero--collage" id="cl-hero" data-enter aria-labelledby="hero-h">
        <div className="wrap">
          <div className="hero-text grid hero__grid">
            <div className="hero__text span-5">
              <h1 id="hero-h">{t('Five checks before a release goes live', 'Vijf controles voordat u live gaat')}</h1>
              <p className="hero__lead">
                {t(
                  'Authorization, reset tokens, input validation, CORS and rate limits, each with a sandbox to run. Your ticks stay in this browser.',
                  'Autorisatie, hersteltokens, invoervalidatie, CORS en snelheidslimieten, elk met een sandbox. Uw vinkjes blijven in deze browser.'
                )}
              </p>
              <div className="btn-row">
                <a className="btn btn--primary" href="/book">
                  {t('Book a briefing', 'Plan een briefing')}
                </a>
                <a className="btn btn--secondary" href="#authorization">
                  {t('Start the first check', 'Start de eerste controle')}
                </a>
              </div>
              <p className="hero__proof">{t('Export the result as Markdown or JSON.', 'Exporteer het resultaat als Markdown of JSON.')}</p>
            </div>
            <div
              className="hero__art span-6 start-7"
              role="img"
              aria-label={t(
                'A run of the five checks: eight tests passed, the rate-limit tests running, and the release report at four of five verified.',
                'Een run van de vijf controles: acht tests geslaagd, de tests op snelheidslimieten bezig en het releaserapport op vier van vijf geverifieerd.'
              )}
            >
              <Html className="ly-piece ly-piece--main" aria-hidden="true" html={checksWindow(t)} />
              <Html className="ly-piece ly-piece--note" aria-hidden="true" data-ly-steps="700" html={reportChecks(t)} />
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- statement: the letters-assemble moment */}
      <section className="section statement" id="statement" data-moment="letters-assemble" aria-labelledby="statement-h">
        <div className="wrap">
          <h2 id="statement-h" className="mo-la__type">
            {t('Send the attack yourself', 'Verstuur zelf de aanval')}
          </h2>
          <p className="mo-la__sub">
            {t(
              'Each sandbox sends the request an attacker would send, then shows what the defence does with it.',
              'Elke sandbox verstuurt het verzoek dat een aanvaller zou sturen en laat zien wat de verdediging ermee doet.'
            )}
          </p>
        </div>
      </section>

      {/* ---------------------------------------------------------------- 1. authorization: split, the controls left, the console right */}
      <section className="section" id="authorization" aria-labelledby="authorization-h">
        <div className="wrap">
          <div className="grid fill sbx sbx--split">
            <div className="span-5 split-col">
              <h2 id="authorization-h">{t('Users can only access records they own', 'Gebruikers bereiken alleen eigen records')}</h2>
              <p className="muted">
                {t(
                  'Check 1 of 5, authorization (IDOR). Pick a user and a record, then send the request with the ownership check on or off.',
                  'Controle 1 van 5, autorisatie (IDOR). Kies een gebruiker en een record en verstuur het verzoek met de eigendomscontrole aan of uit.'
                )}
              </p>
              <div className="sbx__controls">
                <div className="field">
                  <label htmlFor="simCaller">{t('Signed-in user', 'Ingelogde gebruiker')}</label>
                  <select id="simCaller" value={callerUuid} onChange={(e) => setCallerUuid(e.target.value)}>
                    <option value="usr_userA_9918">{t('User A', 'Gebruiker A')} (usr_userA_9918)</option>
                    <option value="usr_userB_4402">{t('User B', 'Gebruiker B')} (usr_userB_4402)</option>
                    <option value="usr_outsider_666">{t('Outsider', 'Buitenstaander')} (usr_outsider_666)</option>
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="simTarget">{t('Record', 'Record')}</label>
                  <select id="simTarget" value={targetRec} onChange={(e) => setTargetRec(e.target.value)}>
                    <option value="ord_101_userA">{t('Order 101 (owner: User A)', 'Order 101 (eigenaar: gebruiker A)')}</option>
                    <option value="ord_102_userB">{t('Order 102 (owner: User B)', 'Order 102 (eigenaar: gebruiker B)')}</option>
                    <option value="inv_908_userB">{t('Invoice 908 (owner: User B)', 'Factuur 908 (eigenaar: gebruiker B)')}</option>
                  </select>
                </div>
                <label className="sbx-check">
                  <input type="checkbox" checked={enforceAuth} onChange={(e) => setEnforceAuth(e.target.checked)} />
                  <span>{t('Enforce ownership check', 'Eigendomscontrole afdwingen')}</span>
                </label>
                <div className="btn-row">
                  <button type="button" className="btn btn--secondary" onClick={runAuthSandbox}>
                    {t('Send request', 'Verstuur verzoek')}
                  </button>
                </div>
              </div>
              <Verified className="split-col__end" on={checked[0]} onToggle={() => togglePillar(0)} label={verified} />
            </div>
            <SandboxConsole className="span-6 start-7" barTitle={t('Server response', 'Serverantwoord')} endpoint="GET /api/resources/:id" lines={authLines} />
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- 2. reset tokens: stacked, the steps in a row over a wide console */}
      <section className="section" id="reset-tokens" aria-labelledby="reset-tokens-h">
        <div className="wrap">
          <div className="grid">
            <h2 id="reset-tokens-h" className="span-5">
              {t('Reset tokens expire and work once', 'Hersteltokens verlopen en werken eenmalig')}
            </h2>
            <p className="muted span-6 start-7">
              {t(
                'Check 2 of 5. Issue a token that lives 15 minutes, move the clock 20 minutes on, then try to redeem it twice.',
                'Controle 2 van 5. Geef een token uit dat 15 minuten leeft, zet de klok 20 minuten vooruit en probeer het twee keer te verzilveren.'
              )}
            </p>
          </div>
          <div className="sbx__row">
            <div className="btn-row">
              <button type="button" className="btn btn--secondary" onClick={() => issueToken(false)}>
                {t('1. Issue token', '1. Geef token uit')}
              </button>
              <button type="button" className="btn btn--secondary" onClick={advanceTokenClock}>
                {t('2. Skip 20 minutes', '2. Sla 20 minuten over')}
              </button>
              <button type="button" className="btn btn--secondary" onClick={redeemToken}>
                {t('3. Redeem token', '3. Verzilver token')}
              </button>
              <button type="button" className="btn btn--secondary" onClick={() => issueToken(true)}>
                {t('4. Reissue token', '4. Geef nieuw token uit')}
              </button>
            </div>
            <Verified on={checked[1]} onToggle={() => togglePillar(1)} label={verified} />
          </div>
          <SandboxConsole className="fill" barTitle={t('Token store', 'Tokenopslag')} endpoint="POST /auth/reset" lines={tokenLines} />
        </div>
      </section>

      {/* ---------------------------------------------------------------- 3. input validation: split */}
      <section className="section" id="input-validation" aria-labelledby="input-validation-h">
        <div className="wrap">
          <div className="grid fill sbx sbx--split">
            <div className="span-5 split-col">
              <h2 id="input-validation-h">{t('Treat every client payload as untrusted', 'Behandel elke client-invoer als vijandig')}</h2>
              <p className="muted">
                {t(
                  'Check 3 of 5. Edit the payload and run it: the query binds it as a parameter and the page escapes it as text.',
                  'Controle 3 van 5. Pas de invoer aan en draai hem: de query bindt hem als parameter en de pagina toont hem als tekst.'
                )}
              </p>
              <div className="sbx__controls">
                <div className="field">
                  <label htmlFor="simPayload">{t('Test payload', 'Testinvoer')}</label>
                  <input id="simPayload" type="text" value={rawPayload} onChange={(e) => setRawPayload(e.target.value)} spellCheck={false} autoComplete="off" />
                </div>
                <div className="btn-row">
                  <button type="button" className="btn btn--secondary" onClick={runSanitizeSandbox}>
                    {t('Run the checks', 'Draai de controles')}
                  </button>
                </div>
              </div>
              <Verified className="split-col__end" on={checked[2]} onToggle={() => togglePillar(2)} label={verified} />
            </div>
            <SandboxConsole className="span-6 start-7" barTitle={t('Sanitization output', 'Validatieresultaat')} endpoint="POST /api/login" lines={sanitizeLines} />
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- 4. cors: stacked */}
      <section className="section" id="cors" aria-labelledby="cors-h">
        <div className="wrap">
          <div className="grid">
            <h2 id="cors-h" className="span-5">
              {t('Lock API responses to trusted origins', 'API-antwoorden alleen voor vertrouwde domeinen')}
            </h2>
            <p className="muted span-6 start-7">
              {t(
                'Check 4 of 5, the CORS allow-list. Pick an origin and send the preflight: only the production origins get credentials.',
                'Controle 4 van 5, de CORS-allowlist. Kies een origin en verstuur de preflight: alleen de productiedomeinen krijgen credentials.'
              )}
            </p>
          </div>
          <div className="sbx__row">
            <div className="sbx__inline">
              <div className="field">
                <label htmlFor="simCors">{t('Request origin', 'Origin van het verzoek')}</label>
                <select id="simCors" value={corsOrigin} onChange={(e) => setCorsOrigin(e.target.value)}>
                  <option value="https://farvex.ai">https://farvex.ai ({t('production', 'productie')})</option>
                  <option value="https://www.farvex.ai">https://www.farvex.ai ({t('subdomain', 'subdomein')})</option>
                  <option value="http://localhost:3000">http://localhost:3000 ({t('dev machine', 'ontwikkelmachine')})</option>
                  <option value="https://phishing-clone.example">https://phishing-clone.example ({t('untrusted', 'onbetrouwbaar')})</option>
                  <option value="*">* ({t('wildcard', 'wildcard')})</option>
                </select>
              </div>
              <button type="button" className="btn btn--secondary" onClick={runCorsSandbox}>
                {t('Test the CORS preflight', 'Test de CORS-preflight')}
              </button>
            </div>
            <Verified on={checked[3]} onToggle={() => togglePillar(3)} label={verified} />
          </div>
          <SandboxConsole className="fill" barTitle={t('Preflight result', 'Preflight-resultaat')} endpoint="OPTIONS /api/" lines={corsLines} />
        </div>
      </section>

      {/* ---------------------------------------------------------------- 5. rate limiting: split */}
      <section className="section" id="rate-limiting" aria-labelledby="rate-limiting-h">
        <div className="wrap">
          <div className="grid fill sbx sbx--split">
            <div className="span-5 split-col">
              <h2 id="rate-limiting-h">{t('Enforce a rate ceiling on every route', 'Begrens elke route met een plafond')}</h2>
              <p className="muted">
                {t(
                  'Check 5 of 5. Send more than five requests inside eight seconds and watch the gateway answer 429.',
                  'Controle 5 van 5. Verstuur meer dan vijf verzoeken binnen acht seconden en zie de gateway 429 antwoorden.'
                )}
              </p>
              <div className="sbx__controls">
                <div className="sbx-meter">
                  <p className="t-label">
                    {isNl
                      ? `Venster: ${Math.min(rateUsed, RATE_MAX)} van ${RATE_MAX} gebruikt`
                      : `Window: ${Math.min(rateUsed, RATE_MAX)} of ${RATE_MAX} requests used`}
                  </p>
                  <span className="sbx-meter__bar" aria-hidden="true">
                    <i style={{ width: `${(Math.min(rateUsed, RATE_MAX) / RATE_MAX) * 100}%` }} />
                  </span>
                </div>
                <div className="btn-row">
                  <button type="button" className="btn btn--secondary" onClick={sendBurstRequest}>
                    {t('Send request', 'Verstuur verzoek')}
                  </button>
                  <button type="button" className="btn btn--secondary" onClick={resetRateBucket}>
                    {t('Clear the bucket', 'Leeg het venster')}
                  </button>
                </div>
              </div>
              <Verified className="split-col__end" on={checked[4]} onToggle={() => togglePillar(4)} label={verified} />
            </div>
            <SandboxConsole className="span-6 start-7" barTitle={t('Gateway log', 'Gateway-log')} endpoint="5 req / 8s" lines={rateLines} />
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- report: the status, the pillar links and the export */}
      <section className="section" id="report" aria-labelledby="report-h">
        <div className="wrap">
          <div className="grid">
            <h2 id="report-h" className="span-5">
              {t('Export the release report', 'Exporteer het releaserapport')}
            </h2>
            <p className="muted span-6 start-7">
              {t(
                'Copy it as Markdown for a pull request or as JSON for a CI deployment gate. Saved in this browser under farvex_predeploy_status.',
                'Kopieer het als Markdown voor een pull request of als JSON voor een pipeline-stap. Opgeslagen in deze browser onder farvex_predeploy_status.'
              )}
            </p>
          </div>
          <div className="grid fill report__grid">
            <div className="span-5 report__status">
              <p className={`report__badge${verifiedCount === 5 ? ' is-ready' : verifiedCount > 0 ? ' is-part' : ''}`}>{status}</p>
              <div className="report__bar" role="progressbar" aria-valuemin={0} aria-valuemax={5} aria-valuenow={verifiedCount} aria-label={t('Checks verified', 'Geverifieerde controles')}>
                <i style={{ width: `${pct}%` }} />
              </div>
              <ol className="report__pillars">
                {PILLAR_KEYS.map((pk, idx) => (
                  <li key={pk.id}>
                    <a href={`#${pk.id}`} className={checked[idx] ? 'is-ok' : undefined}>
                      <span>
                        0{idx + 1} · {isNl ? pk.nl : pk.en}
                      </span>
                      <span>{checked[idx] ? 'OK' : t('Open', 'Open')}</span>
                    </a>
                  </li>
                ))}
              </ol>
              <p className="report__counts">
                <span>
                  <b>{verifiedCount}/5</b> {isNl ? 'afgetekend' : 'verified'}
                </span>
                <span>
                  <b>{pct}%</b> {isNl ? 'gereedheid' : 'readiness'}
                </span>
                <span>
                  <b>{5 - verifiedCount}</b> {isNl ? 'open' : 'remaining'}
                </span>
              </p>
              <div className="btn-row">
                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  onClick={() => {
                    setChecked([true, true, true, true, true]);
                    setStatusNote(isNl ? 'Alle vijf controles gemarkeerd.' : 'All five checks marked verified.');
                  }}
                >
                  {t('Mark all five verified', 'Vink alle vijf af')}
                </button>
                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  onClick={() => {
                    setChecked([false, false, false, false, false]);
                    setStatusNote(isNl ? 'Checklist gewist.' : 'Checklist cleared.');
                  }}
                >
                  {t('Clear all checks', 'Wis alle vinkjes')}
                </button>
              </div>
              <p className="report__note" aria-live="polite">
                {statusNote}
              </p>
            </div>
            <div className="span-6 start-7 report__export">
              <div className="btn-row">
                <button type="button" className="btn btn--secondary" onClick={() => handleExport('markdown')}>
                  {t('Copy the Markdown report', 'Kopieer het Markdown-rapport')}
                </button>
                <button type="button" className="btn btn--secondary" onClick={() => handleExport('json')}>
                  {t('Copy the JSON payload', 'Kopieer de JSON-payload')}
                </button>
              </div>
              <div className="sbx-console report__preview">
                <div className="sbx-console__bar">
                  <span>{exportPreview ? exportPreview.msg : t('Report preview', 'Voorbeeld van het rapport')}</span>
                  <span className="sbx-console__ep">{exportPreview ? (exportPreview.format === 'markdown' ? 'Markdown' : 'JSON') : 'CI / PR'}</span>
                </div>
                <pre className="sbx-console__out" aria-live="polite">
                  {exportPreview ? (
                    exportPreview.content
                  ) : (
                    <span className="tone-dim">{t('Copy a report and it appears here as well.', 'Kopieer een rapport en het verschijnt ook hier.')}</span>
                  )}
                </pre>
              </div>
            </div>
          </div>
        </div>
      </section>
    </Page>
  );
}
