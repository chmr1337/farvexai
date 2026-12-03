import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, RotateCcw, ShieldAlert, Terminal } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Badge, Button, SectionHeader, SpotlightCard } from '../components/ui/Primitives';
import { CtaBanner } from '../components/features/CtaBanner';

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

function SandboxConsole({
  barTitle,
  endpoint,
  lines,
}: {
  barTitle: string;
  endpoint: string;
  lines: ConsoleLine[];
}) {
  const toneColor: Record<NonNullable<ConsoleLine['tone']>, string> = {
    normal: 'text-[#d7ebe1]',
    ok: 'text-[#34d399]',
    warn: 'text-[#fbbf24]',
    bad: 'text-[#fb7185]',
    accent: 'text-[#bef264]',
    dim: 'text-[#8ba196]',
  };

  return (
    <div className="rounded-xl border border-[var(--border-medium)] bg-[#060a09] overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/10 bg-[#0b120f] text-xs font-mono">
        <span className="text-[#9cb3a8]">{barTitle}</span>
        <span className="text-[#34d399]">{endpoint}</span>
      </div>
      <pre
        aria-live="polite"
        className="p-4 font-mono text-xs leading-relaxed overflow-x-auto min-h-[156px] max-h-[240px] whitespace-pre-wrap"
      >
        {lines.map((line, i) => (
          <div
            key={`${i}-${line.text}`}
            className={`${toneColor[line.tone || 'normal']} ${line.bold ? 'font-bold' : ''}`}
          >
            {line.text || '\u00A0'}
          </div>
        ))}
      </pre>
    </div>
  );
}

export function ChecklistPage() {
  const { lang } = useApp();
  const isNl = lang === 'nl';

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
    document.title = isNl ? 'Checklist voor Livegang | Farvex AI' : 'Pre-Deployment Security Checklist | Farvex AI';
  }, [isNl]);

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

  return (
    <>
      <section className="relative overflow-hidden bg-obsidian-grid border-b border-[var(--border-subtle)] py-16 lg:py-20">
        <div className="pointer-events-none absolute inset-0" style={{ background: 'var(--glow-emerald)' }} aria-hidden="true" />
        <div className="relative max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 space-y-10">
          <div className="max-w-3xl space-y-4">
            <Badge tone="emerald" dot>
              {isNl ? 'INTERACTIEVE SECURITY-SANDBOXES' : 'LIVE SECURITY VERIFICATION'}
            </Badge>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[var(--text-primary)] leading-[1.05]">
              {isNl ? 'Vijf controles voordat u live gaat.' : 'Five verification gates before production.'}
            </h1>
            <p className="text-lg text-[var(--text-secondary)] leading-relaxed">
              {isNl
                ? 'Elke pijler bevat een live sandbox: test de kwetsbaarheid naast de oplossing. Vinkjes blijven lokaal in uw browser.'
                : 'Each pillar includes a live interactive sandbox: contrast the exploit against the defense. Verification state stays strictly local in your browser.'}
            </p>
          </div>

          {/* Release Readiness Scorecard */}
          <div className="rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 sm:p-8 shadow-[var(--shadow-card)] space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
                  {isNl ? 'Status van deze release' : 'Release readiness status'}
                </h2>
                <p className="text-sm text-[var(--text-muted)]">
                  {isNl ? 'Opgeslagen onder farvex_predeploy_status' : 'Persisted locally under farvex_predeploy_status'}
                </p>
              </div>
              <Badge tone={verifiedCount === 5 ? 'emerald' : verifiedCount > 0 ? 'warn' : 'bad'}>
                {verifiedCount === 5
                  ? isNl
                    ? '5 van 5 geverifieerd: klaar voor livegang'
                    : '5 of 5 verified: ready to deploy'
                  : verifiedCount > 0
                  ? isNl
                    ? `${verifiedCount} van 5 geverifieerd`
                    : `${verifiedCount} of 5 verified: in progress`
                  : isNl
                  ? '0 van 5 geverifieerd: niet gereed'
                  : '0 of 5 verified: not ready'}
              </Badge>
            </div>

            <div
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={5}
              aria-valuenow={verifiedCount}
              className="h-3 w-full rounded-full bg-[var(--bg-void)] border border-[var(--border-subtle)] overflow-hidden"
            >
              <div
                className="h-full bg-gradient-to-r from-[var(--emerald)] to-[var(--lime)] transition-all duration-300"
                style={{ width: `${pct}%` }}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {PILLAR_KEYS.map((pk, idx) => (
                <a
                  key={pk.id}
                  href={`#${pk.id}`}
                  className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-xs font-mono transition-colors ${
                    checked[idx]
                      ? 'bg-[var(--emerald-wash)] border-[var(--border-strong)] text-[var(--emerald-text)]'
                      : 'bg-[var(--bg-void)] border-[var(--border-subtle)] text-[var(--text-muted)] hover:border-[var(--border-medium)]'
                  }`}
                >
                  <span>0{idx + 1} · {isNl ? pk.nl : pk.en}</span>
                  <span>{checked[idx] ? 'OK' : '—'}</span>
                </a>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[var(--border-subtle)]">
              <div className="flex flex-wrap gap-6 text-sm font-mono">
                <span>
                  <strong className="text-[var(--emerald-text)] tnum">{verifiedCount}/5</strong>{' '}
                  <span className="text-[var(--text-muted)]">{isNl ? 'afgetekend' : 'verified'}</span>
                </span>
                <span>
                  <strong className="text-[var(--lime-text)] tnum">{pct}%</strong>{' '}
                  <span className="text-[var(--text-muted)]">{isNl ? 'gereedheid' : 'readiness'}</span>
                </span>
                <span>
                  <strong className="text-[var(--text-primary)] tnum">{5 - verifiedCount}</strong>{' '}
                  <span className="text-[var(--text-muted)]">{isNl ? 'open' : 'remaining'}</span>
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    setChecked([true, true, true, true, true]);
                    setStatusNote(isNl ? 'Alle vijf controles gemarkeerd.' : 'All five checks marked verified.');
                  }}
                >
                  <Check className="w-3.5 h-3.5" />
                  {isNl ? 'Alles afvinken' : 'Verify all 5'}
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setChecked([false, false, false, false, false]);
                    setStatusNote(isNl ? 'Checklist gewist.' : 'Checklist cleared.');
                  }}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  {isNl ? 'Wissen' : 'Reset'}
                </Button>
              </div>
            </div>
            {statusNote && <p className="text-xs font-mono text-[var(--emerald-text)]">{statusNote}</p>}
          </div>
        </div>
      </section>

      {/* The 5 Pillar Sandboxes */}
      <section className="py-12">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 space-y-12">
          {/* Pillar 1 */}
          <SpotlightCard featured={checked[0]}>
            <article id="authorization" className="p-6 sm:p-8 space-y-6 scroll-mt-24">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <Badge tone={checked[0] ? 'lime' : 'neutral'}>01 · AUTHORIZATION / IDOR</Badge>
                  <h2 className="mt-2 font-display text-2xl font-bold text-[var(--text-primary)]">
                    {isNl ? 'Gebruikers bereiken alleen eigen records' : 'Users can only access records they own'}
                  </h2>
                </div>
                <label className="inline-flex items-center gap-2.5 px-4 py-2 rounded-xl border border-[var(--border-medium)] bg-[var(--bg-void)] cursor-pointer select-none">
                  <input type="checkbox" checked={checked[0]} onChange={() => togglePillar(0)} className="w-4 h-4 accent-[var(--emerald)]" />
                  <span className="text-sm font-semibold">{isNl ? 'Geverifieerd' : 'Verified'}</span>
                </label>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-5 space-y-4">
                  <div className="space-y-1.5">
                    <label htmlFor="simCaller" className="text-xs font-semibold">{isNl ? 'Ingelogde gebruiker' : 'Signed-in caller'}</label>
                    <select id="simCaller" value={callerUuid} onChange={(e) => setCallerUuid(e.target.value)} className="w-full h-11 px-3 rounded-xl border border-[var(--border-medium)] bg-[var(--bg-void)] text-sm">
                      <option value="usr_userA_9918">User A (usr_userA_9918)</option>
                      <option value="usr_userB_4402">User B (usr_userB_4402)</option>
                      <option value="usr_outsider_666">Outsider (usr_outsider_666)</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="simTarget" className="text-xs font-semibold">{isNl ? 'Opgevraagd record' : 'Target resource'}</label>
                    <select id="simTarget" value={targetRec} onChange={(e) => setTargetRec(e.target.value)} className="w-full h-11 px-3 rounded-xl border border-[var(--border-medium)] bg-[var(--bg-void)] text-sm">
                      <option value="ord_101_userA">Order 101 (Owner: User A)</option>
                      <option value="ord_102_userB">Order 102 (Owner: User B)</option>
                      <option value="inv_908_userB">Invoice 908 (Owner: User B)</option>
                    </select>
                  </div>
                  <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input type="checkbox" checked={enforceAuth} onChange={(e) => setEnforceAuth(e.target.checked)} className="w-4 h-4 accent-[var(--emerald)]" />
                    <span>{isNl ? 'Eigendomscontrole afdwingen' : 'Enforce ownership check'}</span>
                  </label>
                  <Button size="sm" variant="primary" onClick={runAuthSandbox}>
                    {isNl ? 'Verstuur verzoek' : 'Send request'}
                  </Button>
                </div>
                <div className="lg:col-span-7">
                  <SandboxConsole barTitle={isNl ? 'Serverantwoord' : 'Server Response'} endpoint="GET /api/resources/:id" lines={authLines} />
                </div>
              </div>
            </article>
          </SpotlightCard>

          {/* Pillar 2 */}
          <SpotlightCard featured={checked[1]}>
            <article id="reset-tokens" className="p-6 sm:p-8 space-y-6 scroll-mt-24">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <Badge tone={checked[1] ? 'lime' : 'neutral'}>02 · RESET TOKENS</Badge>
                  <h2 className="mt-2 font-display text-2xl font-bold text-[var(--text-primary)]">
                    {isNl ? 'Herstellinks verlopen en werken eenmalig' : 'Reset tokens expire and work once'}
                  </h2>
                </div>
                <label className="inline-flex items-center gap-2.5 px-4 py-2 rounded-xl border border-[var(--border-medium)] bg-[var(--bg-void)] cursor-pointer select-none">
                  <input type="checkbox" checked={checked[1]} onChange={() => togglePillar(1)} className="w-4 h-4 accent-[var(--emerald)]" />
                  <span className="text-sm font-semibold">{isNl ? 'Geverifieerd' : 'Verified'}</span>
                </label>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-5 flex flex-wrap gap-2.5">
                  <Button size="sm" variant="primary" onClick={() => issueToken(false)}>
                    {isNl ? '1. Geef token uit' : '1. Issue token'}
                  </Button>
                  <Button size="sm" variant="secondary" onClick={advanceTokenClock}>
                    {isNl ? '2. +20 min overslaan' : '2. Advance +20m'}
                  </Button>
                  <Button size="sm" variant="outline" onClick={redeemToken}>
                    {isNl ? '3. Verzilver token' : '3. Redeem token'}
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => issueToken(true)}>
                    {isNl ? '4. Nieuw token (roteer)' : '4. Reissue token'}
                  </Button>
                </div>
                <div className="lg:col-span-7">
                  <SandboxConsole barTitle={isNl ? 'Tokenopslag' : 'Token Store'} endpoint="POST /auth/reset" lines={tokenLines} />
                </div>
              </div>
            </article>
          </SpotlightCard>

          {/* Pillar 3 */}
          <SpotlightCard featured={checked[2]}>
            <article id="input-validation" className="p-6 sm:p-8 space-y-6 scroll-mt-24">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <Badge tone={checked[2] ? 'lime' : 'neutral'}>03 · INPUT VALIDATION</Badge>
                  <h2 className="mt-2 font-display text-2xl font-bold text-[var(--text-primary)]">
                    {isNl ? 'Behandel elke client-invoer als vijandig' : 'Treat all client payloads as untrusted'}
                  </h2>
                </div>
                <label className="inline-flex items-center gap-2.5 px-4 py-2 rounded-xl border border-[var(--border-medium)] bg-[var(--bg-void)] cursor-pointer select-none">
                  <input type="checkbox" checked={checked[2]} onChange={() => togglePillar(2)} className="w-4 h-4 accent-[var(--emerald)]" />
                  <span className="text-sm font-semibold">{isNl ? 'Geverifieerd' : 'Verified'}</span>
                </label>
              </div>

              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="text"
                    value={rawPayload}
                    onChange={(e) => setRawPayload(e.target.value)}
                    aria-label="Test payload"
                    className="flex-1 h-11 px-3.5 rounded-xl border border-[var(--border-medium)] bg-[var(--bg-void)] font-mono text-xs text-[var(--text-primary)]"
                  />
                  <Button size="md" variant="primary" onClick={runSanitizeSandbox}>
                    {isNl ? 'Test validatie' : 'Run checks'}
                  </Button>
                </div>
                <SandboxConsole barTitle={isNl ? 'Validatieresultaat' : 'Sanitization Output'} endpoint="POST /api/login" lines={sanitizeLines} />
              </div>
            </article>
          </SpotlightCard>

          {/* Pillar 4 */}
          <SpotlightCard featured={checked[3]}>
            <article id="cors" className="p-6 sm:p-8 space-y-6 scroll-mt-24">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <Badge tone={checked[3] ? 'lime' : 'neutral'}>04 · CORS ALLOW-LIST</Badge>
                  <h2 className="mt-2 font-display text-2xl font-bold text-[var(--text-primary)]">
                    {isNl ? 'API accepteert alleen eigen domeinen' : 'Lock API responses to trusted origins only'}
                  </h2>
                </div>
                <label className="inline-flex items-center gap-2.5 px-4 py-2 rounded-xl border border-[var(--border-medium)] bg-[var(--bg-void)] cursor-pointer select-none">
                  <input type="checkbox" checked={checked[3]} onChange={() => togglePillar(3)} className="w-4 h-4 accent-[var(--emerald)]" />
                  <span className="text-sm font-semibold">{isNl ? 'Geverifieerd' : 'Verified'}</span>
                </label>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-5 space-y-4">
                  <div className="space-y-1.5">
                    <label htmlFor="simCors" className="text-xs font-semibold">Origin Header</label>
                    <select id="simCors" value={corsOrigin} onChange={(e) => setCorsOrigin(e.target.value)} className="w-full h-11 px-3 rounded-xl border border-[var(--border-medium)] bg-[var(--bg-void)] text-sm">
                      <option value="https://farvex.ai">https://farvex.ai (production)</option>
                      <option value="https://www.farvex.ai">https://www.farvex.ai (subdomain)</option>
                      <option value="http://localhost:3000">http://localhost:3000 (dev machine)</option>
                      <option value="https://phishing-clone.example">https://phishing-clone.example (untrusted)</option>
                      <option value="*">* (wildcard)</option>
                    </select>
                  </div>
                  <Button size="sm" variant="primary" onClick={runCorsSandbox}>
                    {isNl ? 'Controleer preflight' : 'Test CORS preflight'}
                  </Button>
                </div>
                <div className="lg:col-span-7">
                  <SandboxConsole barTitle={isNl ? 'Preflight-resultaat' : 'Preflight Result'} endpoint="OPTIONS /api/" lines={corsLines} />
                </div>
              </div>
            </article>
          </SpotlightCard>

          {/* Pillar 5 */}
          <SpotlightCard featured={checked[4]}>
            <article id="rate-limiting" className="p-6 sm:p-8 space-y-6 scroll-mt-24">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <Badge tone={checked[4] ? 'lime' : 'neutral'}>05 · RATE LIMITING</Badge>
                  <h2 className="mt-2 font-display text-2xl font-bold text-[var(--text-primary)]">
                    {isNl ? 'Begrens gevoelige routes met 429 ceilings' : 'Enforce per-route rate ceilings'}
                  </h2>
                </div>
                <label className="inline-flex items-center gap-2.5 px-4 py-2 rounded-xl border border-[var(--border-medium)] bg-[var(--bg-void)] cursor-pointer select-none">
                  <input type="checkbox" checked={checked[4]} onChange={() => togglePillar(4)} className="w-4 h-4 accent-[var(--emerald)]" />
                  <span className="text-sm font-semibold">{isNl ? 'Geverifieerd' : 'Verified'}</span>
                </label>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-5 space-y-4">
                  <div className="p-4 rounded-xl bg-[var(--bg-void)] border border-[var(--border-subtle)] font-mono text-sm tnum">
                    {isNl ? `Venster: ${Math.min(rateUsed, RATE_MAX)} van ${RATE_MAX} gebruikt` : `Window: ${Math.min(rateUsed, RATE_MAX)} of ${RATE_MAX} requests used`}
                  </div>
                  <div className="flex flex-wrap gap-2.5">
                    <Button size="sm" variant="primary" onClick={sendBurstRequest}>
                      {isNl ? 'Verstuur verzoek' : 'Send request'}
                    </Button>
                    <Button size="sm" variant="ghost" onClick={resetRateBucket}>
                      {isNl ? 'Leeg venster' : 'Clear bucket'}
                    </Button>
                  </div>
                </div>
                <div className="lg:col-span-7">
                  <SandboxConsole barTitle={isNl ? 'Gateway-log' : 'Gateway Log'} endpoint="5 req / 8s" lines={rateLines} />
                </div>
              </div>
            </article>
          </SpotlightCard>

          {/* Export Sign-off */}
          <div className="rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface-2)] p-6 sm:p-8 space-y-6">
            <SectionHeader
              tag="CI / PR REPORT"
              title={isNl ? 'Exporteer checklistresultaat' : 'Export verification report'}
              lead={
                isNl
                  ? 'Kopieer direct als Markdown voor een pull request of als JSON voor een pipeline-stap.'
                  : 'Copy directly as Markdown for pull requests or structured JSON for CI deployment gates.'
              }
              className="mb-0"
            />
            <div className="flex flex-wrap gap-3">
              <Button size="md" variant="primary" onClick={() => handleExport('markdown')}>
                <Copy className="w-4 h-4" />
                {isNl ? 'Kopieer Markdown' : 'Copy Markdown report'}
              </Button>
              <Button size="md" variant="outline" onClick={() => handleExport('json')}>
                <Terminal className="w-4 h-4" />
                {isNl ? 'Kopieer JSON' : 'Copy JSON payload'}
              </Button>
            </div>
            {exportPreview && (
              <div className="space-y-2">
                <p className="text-xs font-mono text-[var(--emerald-text)]">{exportPreview.msg}</p>
                <pre className="p-4 rounded-xl bg-[#060a09] text-[#d7ebe1] border border-white/10 font-mono text-xs overflow-x-auto">
                  {exportPreview.content}
                </pre>
              </div>
            )}
          </div>
        </div>
      </section>

      <CtaBanner
        title={isNl ? 'Wilt u dat wij uw stack tegen deze vijf gates testen?' : 'Want Farvex engineers to audit your stack?'}
        lead={
          isNl
            ? 'We doorlopen deze vijf controles en volledige API-beveiliging tijdens een technische sessie.'
            : 'We audit these five controls plus full API boundary safety in one 45-minute technical walkthrough.'
        }
        primaryLabel={isNl ? 'Plan Briefing' : 'Request Briefing'}
        primaryTo="/book"
        secondaryLabel={isNl ? 'Lees Beveiliging' : 'Security Posture'}
        secondaryTo="/security"
      />
    </>
  );
}
