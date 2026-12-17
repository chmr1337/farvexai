import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
// the admin inbox keeps its own Tailwind styles; they load with this page only
import '../styles/dashboard.css';
import { Link } from 'react-router-dom';
import {
  Archive,
  ArrowLeft,
  Check,
  Download,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  LogOut,
  Mail,
  Moon,
  RefreshCw,
  Search,
  ShieldCheck,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  AdminApiError,
  changePasscode,
  deleteLead,
  fetchInbox,
  logAdminEvent,
  login,
  updateLeadStatus,
  type AdminSession,
  type AuditEntry,
  type ClientAuditEvent,
  type LeadRecord,
  type LeadStatus,
} from '../utils/adminApi';
import { BrandMark } from '../components/ui/BrandMark';
import { Badge, Button } from '../components/ui/Primitives';

const SESSION_KEY = 'farvex_auth_session';
const LOCKOUT_KEY = 'farvex_lockout_until';

const INACTIVITY_TIMEOUT_MS = 15 * 60 * 1000;
const SYNC_INTERVAL_MS = 30 * 1000;

type Notice = { tone: 'ok' | 'bad'; text: string };

function sanitizeCsvCell(str: unknown): string {
  let val = typeof str === 'string' ? str : String(str || '');
  if (/^[=+\-@\t\r]/.test(val)) {
    val = "'" + val;
  }
  return '"' + val.replace(/"/g, '""') + '"';
}

function readSession(): AdminSession | null {
  try {
    const raw = window.sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AdminSession>;
    if (typeof parsed.token === 'string' && typeof parsed.expiresAt === 'number' && parsed.expiresAt > Date.now()) {
      return { token: parsed.token, expiresAt: parsed.expiresAt };
    }
    window.sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // ignore storage errors in restricted browsing contexts
  }
  return null;
}

function writeSession(session: AdminSession | null): void {
  try {
    if (session) window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    else window.sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // ignore
  }
}

function writeLockoutUntil(until: number | null): void {
  try {
    if (until) window.sessionStorage.setItem(LOCKOUT_KEY, String(until));
    else window.sessionStorage.removeItem(LOCKOUT_KEY);
  } catch {
    // ignore
  }
}

function isSessionExpired(err: unknown): boolean {
  return err instanceof AdminApiError && err.status === 401;
}

function errorText(err: unknown, fallback: string): string {
  return err instanceof Error && err.message ? err.message : fallback;
}

function formatCountdown(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return mins > 0 ? `${mins}m ${secs < 10 ? '0' : ''}${secs}s` : `${secs}s`;
}

export function DashboardPage() {
  const { theme, toggleTheme } = useApp();

  const [session, setSession] = useState<AdminSession | null>(() => readSession());
  const authed = session !== null;

  const [passcode, setPasscode] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [authNote, setAuthNote] = useState<{ tone: 'bad' | 'warn'; text: string } | null>(null);
  const [lockoutLeft, setLockoutLeft] = useState<number>(0);

  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [totalLeads, setTotalLeads] = useState(0);
  const [auditLogs, setAuditLogs] = useState<AuditEntry[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(null);

  const [filter, setFilter] = useState<'all' | 'unread' | 'contact' | 'booking' | 'archived' | 'audit'>('all');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'name'>('newest');
  const [bannerNote, setBannerNote] = useState<Notice | null>(null);
  const [sessionLabel, setSessionLabel] = useState('Locks in 15m 00s');

  const [activeLead, setActiveLead] = useState<LeadRecord | null>(null);
  const [passModalOpen, setPassModalOpen] = useState(false);
  const [currPass, setCurrPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confPass, setConfPass] = useState('');
  const [passModalErr, setPassModalErr] = useState<string | null>(null);
  const [savingPass, setSavingPass] = useState(false);

  const lastActiveRef = useRef<number>(Date.now());
  const sessionRef = useRef<AdminSession | null>(session);
  const knownIdsRef = useRef<Set<string> | null>(null);
  const syncInFlightRef = useRef(false);
  // Bumped before and after every local edit, so a sync that overlaps an edit is dropped instead of undoing it.
  const editSeqRef = useRef(0);
  const bannerTimerRef = useRef<number | undefined>(undefined);

  // Enforce noindex meta tag dynamically
  useEffect(() => {
    document.title = 'Admin Message Inbox | Farvex AI';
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
      if (created && robots) robots.remove();
      else if (robots) robots.content = prev;
    };
  }, []);

  // Lockout countdown poller
  useEffect(() => {
    function checkLockout() {
      const until = parseInt(window.sessionStorage.getItem(LOCKOUT_KEY) || '0', 10);
      const rem = Math.ceil((until - Date.now()) / 1000);
      setLockoutLeft(rem > 0 ? rem : 0);
    }
    checkLockout();
    const id = window.setInterval(checkLockout, 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => () => window.clearTimeout(bannerTimerRef.current), []);

  const applySession = useCallback((next: AdminSession | null) => {
    sessionRef.current = next;
    writeSession(next);
    setSession(next);
  }, []);

  const flash = useCallback((text: string, tone: Notice['tone'] = 'ok') => {
    setBannerNote({ tone, text });
    window.clearTimeout(bannerTimerRef.current);
    bannerTimerRef.current = window.setTimeout(() => setBannerNote(null), 5000);
  }, []);

  const endSession = useCallback(
    (reason: 'manual' | 'timeout' | 'expired') => {
      const current = sessionRef.current;
      if (current && reason !== 'expired') {
        logAdminEvent(current.token, reason === 'timeout' ? 'SESSION_TIMEOUT' : 'MANUAL_LOCK').catch(() => undefined);
      }
      applySession(null);
      knownIdsRef.current = null;
      setPasscode('');
      setActiveLead(null);
      setPassModalOpen(false);
      setCurrPass('');
      setNewPass('');
      setConfPass('');
      setPassModalErr(null);
      setLeads([]);
      setTotalLeads(0);
      setAuditLogs([]);
      setLoaded(false);
      setSyncError(null);
      setLastSyncedAt(null);
      if (reason === 'timeout') {
        setAuthNote({ tone: 'warn', text: 'Your session ended after 15 minutes without activity. Sign in again.' });
      } else if (reason === 'expired') {
        setAuthNote({ tone: 'warn', text: 'Your session expired or the passcode was changed on another device. Sign in again.' });
      } else {
        setAuthNote(null);
      }
    },
    [applySession]
  );

  const refresh = useCallback(async () => {
    const current = sessionRef.current;
    if (!current || syncInFlightRef.current) return;
    syncInFlightRef.current = true;
    const editSeq = editSeqRef.current;
    setSyncing(true);
    try {
      const snapshot = await fetchInbox(current.token);
      // Drop the result if the admin signed out, or edited a record while it was in flight.
      if (sessionRef.current !== current || editSeqRef.current !== editSeq) return;

      const known = knownIdsRef.current;
      if (known) {
        const fresh = snapshot.leads.filter((l) => !known.has(l.id));
        if (fresh.length === 1) flash(`New message from ${fresh[0].name}.`);
        else if (fresh.length > 1) flash(`${fresh.length} new messages received.`);
      }
      knownIdsRef.current = new Set(snapshot.leads.map((l) => l.id));

      setLeads(snapshot.leads);
      setTotalLeads(snapshot.total);
      setAuditLogs(snapshot.audit);
      setLastSyncedAt(new Date());
      setSyncError(null);
      setLoaded(true);
    } catch (err) {
      if (sessionRef.current !== current) return;
      if (isSessionExpired(err)) {
        endSession('expired');
        return;
      }
      setSyncError(errorText(err, 'Could not load messages.'));
    } finally {
      syncInFlightRef.current = false;
      setSyncing(false);
    }
  }, [endSession, flash]);

  // Inactivity watchdog
  useEffect(() => {
    if (!authed) return;
    const bump = () => {
      lastActiveRef.current = Date.now();
    };
    const events = ['mousemove', 'keydown', 'scroll', 'click', 'touchstart'];
    events.forEach((ev) => window.addEventListener(ev, bump, { passive: true }));

    const timer = window.setInterval(() => {
      const rem = INACTIVITY_TIMEOUT_MS - (Date.now() - lastActiveRef.current);
      if (rem <= 0) {
        endSession('timeout');
      } else {
        const mins = Math.floor(rem / 60000);
        const secs = Math.floor((rem % 60000) / 1000);
        setSessionLabel(`Locks in ${mins}m ${secs < 10 ? '0' : ''}${secs}s`);
      }
    }, 2000);

    return () => {
      events.forEach((ev) => window.removeEventListener(ev, bump));
      window.clearInterval(timer);
    };
  }, [authed, endSession]);

  // Keep every device in step: sync on sign-in, every 30s while the tab is visible, and on return to the tab.
  useEffect(() => {
    if (!authed) return;
    void refresh();
    const syncIfVisible = () => {
      if (document.visibilityState === 'visible') void refresh();
    };
    const timer = window.setInterval(syncIfVisible, SYNC_INTERVAL_MS);
    document.addEventListener('visibilitychange', syncIfVisible);
    window.addEventListener('focus', syncIfVisible);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', syncIfVisible);
      window.removeEventListener('focus', syncIfVisible);
    };
  }, [authed, refresh]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    if (lockoutLeft > 0 || signingIn) return;

    setSigningIn(true);
    try {
      const next = await login(passcode);
      writeLockoutUntil(null);
      lastActiveRef.current = Date.now();
      knownIdsRef.current = null;
      setAuthNote(null);
      setPasscode('');
      applySession(next);
    } catch (err) {
      if (err instanceof AdminApiError && err.status === 429) {
        const seconds = err.retryAfter && err.retryAfter > 0 ? err.retryAfter : 15 * 60;
        writeLockoutUntil(Date.now() + seconds * 1000);
        setLockoutLeft(seconds);
        setAuthNote({ tone: 'bad', text: `Too many failed attempts. Sign-in is locked for ${formatCountdown(seconds)}.` });
      } else if (err instanceof AdminApiError && err.code === 'invalid_passcode') {
        setAuthNote({
          tone: 'bad',
          text:
            typeof err.attemptsLeft === 'number'
              ? `Incorrect passcode. ${err.attemptsLeft} attempt(s) left before a 15-minute lockout.`
              : 'Incorrect passcode.',
        });
      } else {
        setAuthNote({ tone: 'bad', text: errorText(err, 'Sign-in failed. Try again.') });
      }
    } finally {
      setSigningIn(false);
    }
  }

  function closePassModal() {
    setPassModalOpen(false);
    setCurrPass('');
    setNewPass('');
    setConfPass('');
    setPassModalErr(null);
  }

  async function handleChangePasscode(e: React.FormEvent) {
    e.preventDefault();
    const current = sessionRef.current;
    if (!current || savingPass) return;
    if (newPass.length < 8) {
      setPassModalErr('New passcode must be at least 8 characters.');
      return;
    }
    if (newPass !== confPass) {
      setPassModalErr('New passcode and confirmation do not match.');
      return;
    }
    setSavingPass(true);
    setPassModalErr(null);
    try {
      applySession(await changePasscode(current.token, currPass, newPass));
      closePassModal();
      flash('Master passcode updated. Other devices have been signed out.');
      void refresh();
    } catch (err) {
      if (isSessionExpired(err)) {
        endSession('expired');
        return;
      }
      setPassModalErr(errorText(err, 'Could not update the passcode.'));
    } finally {
      setSavingPass(false);
    }
  }

  async function setLeadStatus(lead: LeadRecord, status: LeadStatus) {
    const current = sessionRef.current;
    if (!current || lead.status === status) return;
    editSeqRef.current += 1;
    setLeads((list) => list.map((l) => (l.id === lead.id ? { ...l, status } : l)));
    try {
      await updateLeadStatus(current.token, lead.id, status);
    } catch (err) {
      if (isSessionExpired(err)) {
        endSession('expired');
      } else if (err instanceof AdminApiError && err.status === 404) {
        setLeads((list) => list.filter((l) => l.id !== lead.id));
        setTotalLeads((n) => Math.max(0, n - 1));
        flash(`${lead.id} was already deleted on another device.`, 'bad');
      } else {
        setLeads((list) => list.map((l) => (l.id === lead.id ? { ...l, status: lead.status } : l)));
        flash(`Could not update ${lead.id}. ${errorText(err, '')}`.trim(), 'bad');
      }
    } finally {
      editSeqRef.current += 1;
    }
  }

  async function handleDelete(lead: LeadRecord) {
    const current = sessionRef.current;
    if (!current || !window.confirm('Delete this record permanently? It disappears on every device.')) return;

    let deleted = false;
    editSeqRef.current += 1;
    try {
      await deleteLead(current.token, lead.id);
      deleted = true;
    } catch (err) {
      if (isSessionExpired(err)) {
        endSession('expired');
        return;
      }
      if (err instanceof AdminApiError && err.status === 404) {
        deleted = true; // already removed on another device
      } else {
        flash(`Could not delete ${lead.id}. ${errorText(err, '')}`.trim(), 'bad');
      }
    } finally {
      editSeqRef.current += 1;
    }
    if (!deleted) return;

    setLeads((list) => list.filter((l) => l.id !== lead.id));
    setTotalLeads((n) => Math.max(0, n - 1));
    setActiveLead(null);
    flash(`Deleted ${lead.id}.`);
    void refresh();
  }

  function reportEvent(event: ClientAuditEvent, count?: number) {
    const current = sessionRef.current;
    if (!current) return;
    logAdminEvent(current.token, event, count)
      .then(() => refresh())
      .catch(() => undefined);
  }

  function downloadFile(content: string, mime: string, filename: string) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function exportCsv() {
    let csv = 'Reference,Type,Name,Email,Company,Scope,Timestamp,Status,Message\n';
    leads.forEach((l) => {
      csv += `${sanitizeCsvCell(l.id)},${sanitizeCsvCell(l.type)},${sanitizeCsvCell(l.name)},${sanitizeCsvCell(l.email)},${sanitizeCsvCell(l.company)},${sanitizeCsvCell(l.scope)},${sanitizeCsvCell(l.timestamp)},${sanitizeCsvCell(l.status)},${sanitizeCsvCell(l.message)}\n`;
    });
    downloadFile(csv, 'text/csv;charset=utf-8;', `farvex-inbound-leads-${new Date().toISOString().slice(0, 10)}.csv`);
    reportEvent('DATA_EXPORT_CSV', leads.length);
    flash(`Exported ${leads.length} records as CSV.`);
  }

  function exportJson() {
    downloadFile(JSON.stringify(leads, null, 2), 'application/json', `farvex-inbound-leads-${new Date().toISOString().slice(0, 10)}.json`);
    reportEvent('DATA_EXPORT_JSON', leads.length);
    flash(`Exported ${leads.length} records as JSON.`);
  }

  const filteredLeads = useMemo(() => {
    const q = search.trim().toLowerCase();
    return leads
      .filter((l) => {
        if (filter === 'unread') return l.status === 'unread';
        if (filter === 'contact') return l.type === 'contact';
        if (filter === 'booking') return l.type === 'booking';
        if (filter === 'archived') return l.status === 'archived';
        return l.status !== 'archived';
      })
      .filter((l) => {
        if (!q) return true;
        return (
          l.id.toLowerCase().includes(q) ||
          l.name.toLowerCase().includes(q) ||
          l.email.toLowerCase().includes(q) ||
          l.company.toLowerCase().includes(q) ||
          l.message.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (sortBy === 'name') return a.name.localeCompare(b.name, 'en');
        const da = new Date(a.timestamp).getTime() || 0;
        const db = new Date(b.timestamp).getTime() || 0;
        return sortBy === 'oldest' ? da - db : db - da;
      });
  }, [leads, filter, search, sortBy]);

  const filteredAudit = useMemo(() => {
    const q = search.trim().toLowerCase();
    return auditLogs
      .filter((a) => !q || a.id.toLowerCase().includes(q) || a.type.toLowerCase().includes(q) || a.details.toLowerCase().includes(q))
      .sort((a, b) => {
        const da = new Date(a.timestamp).getTime() || 0;
        const db = new Date(b.timestamp).getTime() || 0;
        return sortBy === 'oldest' ? da - db : db - da;
      });
  }, [auditLogs, search, sortBy]);

  if (!authed) {
    return (
      <div className="min-h-screen bg-obsidian-grid flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-7 sm:p-8 shadow-2xl space-y-6">
          <div className="flex items-center justify-between">
            <Link to="/">
              <BrandMark size={28} />
            </Link>
            <Badge tone="emerald">ADMIN GATE</Badge>
          </div>

          <div className="space-y-1.5">
            <h1 className="font-display text-2xl font-extrabold text-[var(--text-primary)]">Admin sign-in</h1>
            <p className="text-sm text-[var(--text-secondary)]">Enter the master passcode to unlock the shared message inbox.</p>
          </div>

          {lockoutLeft > 0 && (
            <div className="p-3.5 rounded-xl border border-[var(--status-bad)]/40 bg-[var(--status-bad-wash)] text-[var(--status-bad)] text-sm font-mono">
              Too many failed attempts. Retry in {formatCountdown(lockoutLeft)}.
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="passcodeInput" className="block text-xs font-semibold text-[var(--text-primary)]">
                Master passcode
              </label>
              <div className="flex gap-2">
                <input
                  id="passcodeInput"
                  type={showPass ? 'text' : 'password'}
                  required
                  disabled={lockoutLeft > 0}
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  autoComplete="current-password"
                  className="flex-1 h-12 px-3.5 rounded-xl border border-[var(--border-medium)] bg-[var(--bg-void)] text-sm text-[var(--text-primary)] focus:border-[var(--emerald)] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((p) => !p)}
                  aria-label={showPass ? 'Hide passcode' : 'Show passcode'}
                  className="w-12 h-12 rounded-xl border border-[var(--border-medium)] bg-[var(--bg-void)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-xs text-[var(--text-muted)]">Checked on the server. Five wrong attempts lock sign-in for 15 minutes.</p>
            </div>

            <Button type="submit" variant="primary" size="lg" fullWidth disabled={lockoutLeft > 0 || signingIn}>
              <Lock className="w-4 h-4" />
              {signingIn ? 'Signing in…' : 'Sign in'}
            </Button>

            {authNote && (
              <p
                role="status"
                className={`p-3 rounded-xl text-xs font-medium border ${
                  authNote.tone === 'warn'
                    ? 'border-[var(--status-warn)]/40 bg-[var(--status-warn-wash)] text-[var(--status-warn)]'
                    : 'border-[var(--status-bad)]/40 bg-[var(--status-bad-wash)] text-[var(--status-bad)]'
                }`}
              >
                {authNote.text}
              </p>
            )}
          </form>

          <div className="pt-4 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>Private · noindex</span>
            <Link to="/" className="text-[var(--emerald-text)] hover:underline">
              ← Return to site
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const unreadCount = leads.filter((l) => l.status === 'unread').length;
  const bookingsCount = leads.filter((l) => l.type === 'booking').length;
  const contactsCount = leads.filter((l) => l.type === 'contact').length;
  const archivedCount = leads.filter((l) => l.status === 'archived').length;

  const emptyLeadsText = loaded ? 'No records match this view.' : syncError ? 'Messages could not be loaded.' : 'Loading messages…';
  const emptyAuditText = loaded ? 'No audit events recorded yet.' : syncError ? 'Audit events could not be loaded.' : 'Loading audit events…';

  return (
    <div className="min-h-screen bg-[var(--bg-void)] text-[var(--text-primary)]">
      {/* Admin Top Header */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-glass)] backdrop-blur-xl">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 h-[68px] flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link to="/">
              <BrandMark size={26} />
            </Link>
            <Badge tone="emerald" dot>
              {sessionLabel}
            </Badge>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to site
            </Link>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="w-9 h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex items-center justify-center cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-[var(--lime)]" /> : <Moon className="w-4 h-4" />}
            </button>
            <Button size="sm" variant="secondary" onClick={() => endSession('manual')}>
              <LogOut className="w-3.5 h-3.5" />
              Sign out
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-10 space-y-8">
        {/* Title & Actions */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <h1 className="font-display text-3xl font-extrabold">Inbound Message Inbox</h1>
            <p className="text-sm text-[var(--text-secondary)] mt-1">
              Contact enquiries, briefing bookings, and security audit trail, synced across every device.
            </p>
            <p className="text-xs font-mono text-[var(--text-muted)] mt-2" aria-live="polite">
              {lastSyncedAt
                ? `Synced ${lastSyncedAt.toLocaleTimeString('en-GB')} · refreshes every 30s`
                : syncing
                  ? 'Loading messages…'
                  : 'Not synced yet'}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="secondary" onClick={() => void refresh()} disabled={syncing}>
              <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} /> Refresh
            </Button>
            <Button size="sm" variant="secondary" onClick={exportCsv}>
              <Download className="w-3.5 h-3.5" /> Export CSV
            </Button>
            <Button size="sm" variant="secondary" onClick={exportJson}>
              <Download className="w-3.5 h-3.5" /> Export JSON
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setPassModalOpen(true)}>
              <KeyRound className="w-3.5 h-3.5" /> Change passcode
            </Button>
          </div>
        </div>

        {bannerNote && (
          <div
            role="status"
            className={`px-4 py-2.5 rounded-xl border text-sm font-medium ${
              bannerNote.tone === 'bad'
                ? 'border-[var(--status-bad)]/40 bg-[var(--status-bad-wash)] text-[var(--status-bad)]'
                : 'border-[var(--border-strong)] bg-[var(--emerald-wash)] text-[var(--emerald-text)]'
            }`}
          >
            {bannerNote.text}
          </div>
        )}

        {syncError && (
          <div
            role="alert"
            className="px-4 py-2.5 rounded-xl border border-[var(--status-bad)]/40 bg-[var(--status-bad-wash)] text-sm font-medium text-[var(--status-bad)]"
          >
            {syncError}
          </div>
        )}

        {/* Stats strip */}
        <dl className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <dt className="text-xs font-mono text-[var(--text-muted)] uppercase">Records Held</dt>
            <dd className="mt-1 font-display text-3xl font-extrabold tnum">{totalLeads}</dd>
          </div>
          <div className="rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5">
            <dt className="text-xs font-mono text-[var(--emerald-text)] uppercase">Unread</dt>
            <dd className="mt-1 font-display text-3xl font-extrabold text-[var(--emerald-text)] tnum">{unreadCount}</dd>
          </div>
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <dt className="text-xs font-mono text-[var(--text-muted)] uppercase">Briefings</dt>
            <dd className="mt-1 font-display text-3xl font-extrabold tnum">{bookingsCount}</dd>
          </div>
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <dt className="text-xs font-mono text-[var(--text-muted)] uppercase">Audit Events</dt>
            <dd className="mt-1 font-display text-3xl font-extrabold tnum">{auditLogs.length}</dd>
          </div>
        </dl>

        {/* Controls */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-1.5 p-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
            {(
              [
                ['all', `Active (${leads.length - archivedCount})`],
                ['unread', `Unread (${unreadCount})`],
                ['contact', `Contact (${contactsCount})`],
                ['booking', `Briefings (${bookingsCount})`],
                ['archived', `Archived (${archivedCount})`],
                ['audit', `Audit log (${auditLogs.length})`],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setFilter(id)}
                className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  filter === id
                    ? 'bg-[var(--emerald)] text-[var(--emerald-ink)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            <div className="relative">
              <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-3" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, company, ref…"
                className="h-10 pl-9 pr-3 rounded-xl border border-[var(--border-medium)] bg-[var(--bg-surface)] text-sm text-[var(--text-primary)]"
              />
            </div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'newest' | 'oldest' | 'name')}
              className="h-10 px-3 rounded-xl border border-[var(--border-medium)] bg-[var(--bg-surface)] text-sm text-[var(--text-primary)]"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="name">Sender (A–Z)</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          {filter === 'audit' ? (
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-2)] text-xs font-mono uppercase text-[var(--text-muted)]">
                  <th className="py-3.5 px-4">Ref</th>
                  <th className="py-3.5 px-4">Severity</th>
                  <th className="py-3.5 px-4">Event</th>
                  <th className="py-3.5 px-4">Details</th>
                  <th className="py-3.5 px-4">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {filteredAudit.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-[var(--text-muted)]">
                      {emptyAuditText}
                    </td>
                  </tr>
                ) : (
                  filteredAudit.map((entry) => (
                    <tr key={entry.id}>
                      <td className="py-3 px-4 font-mono text-xs">{entry.id}</td>
                      <td className="py-3 px-4">
                        <Badge tone={entry.severity === 'SUCCESS' ? 'emerald' : entry.severity === 'WARNING' ? 'warn' : entry.severity === 'ALERT' ? 'bad' : 'neutral'}>
                          {entry.severity}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 font-mono text-xs">{entry.type}</td>
                      <td className="py-3 px-4 text-xs text-[var(--text-secondary)]">{entry.details}</td>
                      <td className="py-3 px-4 font-mono text-xs text-[var(--text-muted)] tnum">
                        {new Date(entry.timestamp).toLocaleString('en-GB')}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          ) : (
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-2)] text-xs font-mono uppercase text-[var(--text-muted)]">
                  <th className="py-3.5 px-4">Reference</th>
                  <th className="py-3.5 px-4">Type</th>
                  <th className="py-3.5 px-4">Sender</th>
                  <th className="py-3.5 px-4">Company &amp; Scope</th>
                  <th className="py-3.5 px-4">Received</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {filteredLeads.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-[var(--text-muted)]">
                      {emptyLeadsText}
                    </td>
                  </tr>
                ) : (
                  filteredLeads.map((item) => (
                    <tr key={item.id} className="hover:bg-[var(--bg-void)]/50">
                      <td className="py-3.5 px-4 font-mono text-xs">{item.id}</td>
                      <td className="py-3.5 px-4">
                        <Badge tone={item.type === 'booking' ? 'emerald' : 'neutral'}>
                          {item.type === 'booking' ? 'Briefing' : 'Contact'}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-[var(--text-primary)]">{item.name}</div>
                        <div className="text-xs text-[var(--text-muted)]">{item.email}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div>{item.company || 'Not given'}</div>
                        <div className="text-xs text-[var(--text-muted)]">{item.scope || 'General'}</div>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs text-[var(--text-muted)] tnum">
                        {new Date(item.timestamp).toLocaleString('en-GB', {
                          day: '2-digit',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge tone={item.status === 'unread' ? 'lime' : item.status === 'replied' ? 'emerald' : 'neutral'} dot={item.status === 'unread'}>
                          {item.status}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            if (item.status === 'unread') {
                              void setLeadStatus(item, 'read');
                              setActiveLead({ ...item, status: 'read' });
                            } else {
                              setActiveLead(item);
                            }
                          }}
                        >
                          Open
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>

        {filter !== 'audit' && totalLeads > leads.length && (
          <p className="text-xs text-[var(--text-muted)]">
            Showing the newest {leads.length} of {totalLeads} records.
          </p>
        )}
      </div>

      {/* Lead Detail Modal */}
      {activeLead && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setActiveLead(null);
          }}
        >
          <div className="w-full max-w-2xl rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 sm:p-8 shadow-2xl space-y-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <Badge tone={activeLead.type === 'booking' ? 'emerald' : 'neutral'}>{activeLead.id}</Badge>
                <h2 className="mt-2 font-display text-2xl font-bold">{activeLead.name}</h2>
                <p className="text-sm text-[var(--text-muted)]">{activeLead.email}</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveLead(null)}
                aria-label="Close detail"
                className="p-2 rounded-lg border border-[var(--border-subtle)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between py-2 border-b border-[var(--border-subtle)]">
                <span className="text-[var(--text-muted)]">Company &amp; Scope</span>
                <span className="font-medium text-right">{activeLead.company || 'N/A'} · {activeLead.scope}</span>
              </div>
              <div className="p-4 rounded-xl bg-[var(--bg-void)] border border-[var(--border-subtle)] whitespace-pre-wrap text-[var(--text-primary)]">
                {activeLead.message}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    void setLeadStatus(activeLead, activeLead.status === 'unread' ? 'read' : 'unread');
                    setActiveLead(null);
                  }}
                >
                  <Check className="w-3.5 h-3.5" />
                  {activeLead.status === 'unread' ? 'Mark read' : 'Mark unread'}
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    void setLeadStatus(activeLead, activeLead.status === 'archived' ? 'read' : 'archived');
                    setActiveLead(null);
                  }}
                >
                  <Archive className="w-3.5 h-3.5" />
                  {activeLead.status === 'archived' ? 'Unarchive' : 'Archive'}
                </Button>
                <Button size="sm" variant="danger" onClick={() => void handleDelete(activeLead)}>
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </Button>
              </div>
              <a
                href={`mailto:${encodeURIComponent(activeLead.email)}?subject=${encodeURIComponent(`Farvex AI: reply to ${activeLead.id}`)}`}
                className="inline-flex items-center gap-2 px-4 min-h-[38px] rounded-lg bg-[var(--emerald)] text-[var(--emerald-ink)] font-semibold text-sm"
              >
                <Mail className="w-3.5 h-3.5" />
                Reply
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Passcode Change Modal */}
      {passModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleChangePasscode}
            className="w-full max-w-md rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[var(--emerald-text)]" />
                Change master passcode
              </h2>
              <button type="button" onClick={closePassModal} aria-label="Close" className="p-1 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-[var(--text-muted)]">Applies to every device. Other signed-in devices are signed out.</p>

            <input
              type="password"
              required
              placeholder="Current passcode"
              value={currPass}
              onChange={(e) => setCurrPass(e.target.value)}
              autoComplete="current-password"
              className="w-full h-11 px-3.5 rounded-xl border border-[var(--border-medium)] bg-[var(--bg-void)] text-sm"
            />
            <input
              type="password"
              required
              minLength={8}
              placeholder="New passcode (min 8 chars)"
              value={newPass}
              onChange={(e) => setNewPass(e.target.value)}
              autoComplete="new-password"
              className="w-full h-11 px-3.5 rounded-xl border border-[var(--border-medium)] bg-[var(--bg-void)] text-sm"
            />
            <input
              type="password"
              required
              minLength={8}
              placeholder="Confirm new passcode"
              value={confPass}
              onChange={(e) => setConfPass(e.target.value)}
              autoComplete="new-password"
              className="w-full h-11 px-3.5 rounded-xl border border-[var(--border-medium)] bg-[var(--bg-void)] text-sm"
            />
            {passModalErr && <p className="text-xs text-[var(--status-bad)]">{passModalErr}</p>}
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" size="sm" variant="ghost" onClick={closePassModal}>
                Cancel
              </Button>
              <Button type="submit" size="sm" variant="primary" disabled={savingPass}>
                {savingPass ? 'Saving…' : 'Save passcode'}
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
