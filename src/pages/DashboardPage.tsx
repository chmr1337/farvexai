import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
  Plus,
  Search,
  ShieldCheck,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LEADS_STORAGE_KEY, type LeadRecord } from '../utils/leadSubmit';
import { BrandMark } from '../components/ui/BrandMark';
import { Badge, Button } from '../components/ui/Primitives';

const AUDIT_KEY = 'farvex_security_audit_v1';
const CUSTOM_HASH_KEY = 'farvex_custom_auth_hash_v1';
const SESSION_KEY = 'farvex_auth_session';
const FAIL_COUNT_KEY = 'farvex_fail_count';
const LOCKOUT_KEY = 'farvex_lockout_until';

const AUTH_SALT = 'FX_SALT_2026_SOVEREIGN_NODE';
const DEFAULT_MASTER_HASH = 'c37b50237fca1e5b9690f25dff21466dbdcda746ab96ba896a234cc860cb131d';
const INACTIVITY_TIMEOUT_MS = 15 * 60 * 1000;

interface AuditEntry {
  id: string;
  timestamp: string;
  type: string;
  details: string;
  severity: 'INFO' | 'SUCCESS' | 'WARNING' | 'ALERT';
  agent: string;
}

const DEFAULT_SEEDS: LeadRecord[] = [
  {
    id: 'FX-BOOK-8821',
    type: 'booking',
    name: 'Boudewijn de Vries',
    email: 'b.devries@portrotterdam.nl',
    company: 'Havenbedrijf Rotterdam N.V.',
    scope: 'Document parsing and invoice clearance',
    message:
      'Processing 45,000 customs declaration PDFs monthly. High error rate with manual entry. Need deterministic Exact Online posting with Rabobank IBAN verification.',
    timestamp: '2026-08-26T22:45:00.000Z',
    status: 'unread',
  },
  {
    id: 'FX-MSG-7714',
    type: 'contact',
    name: 'Dr. Clara Zimmerman',
    email: 'clara.zimmerman@synth-logistics.de',
    company: 'Synthetix Industrial AG',
    scope: 'Multi-agent workflow orchestration',
    message: 'Evaluating a multi-agent setup for supply chain anomaly resolution across 12 European distribution hubs.',
    timestamp: '2026-08-26T21:10:00.000Z',
    status: 'replied',
  },
];

async function computeSha256(str: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(AUTH_SALT + str);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function sanitizeCsvCell(str: unknown): string {
  let val = typeof str === 'string' ? str : String(str || '');
  if (/^[=+\-@\t\r]/.test(val)) {
    val = "'" + val;
  }
  return '"' + val.replace(/"/g, '""') + '"';
}

function readLeads(): LeadRecord[] {
  try {
    const raw = window.localStorage.getItem(LEADS_STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(LEADS_STORAGE_KEY, JSON.stringify(DEFAULT_SEEDS));
      return DEFAULT_SEEDS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : DEFAULT_SEEDS;
  } catch {
    return DEFAULT_SEEDS;
  }
}

function readAuditLogs(): AuditEntry[] {
  try {
    const raw = window.localStorage.getItem(AUDIT_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function appendAudit(type: string, details: string, severity: AuditEntry['severity'] = 'INFO'): AuditEntry[] {
  const logs = readAuditLogs();
  const entry: AuditEntry = {
    id: 'SEC-' + Math.random().toString(36).substring(2, 7).toUpperCase(),
    timestamp: new Date().toISOString(),
    type,
    details,
    severity,
    agent: navigator.userAgent.slice(0, 80),
  };
  const updated = [entry, ...logs].slice(0, 200);
  try {
    window.localStorage.setItem(AUDIT_KEY, JSON.stringify(updated));
  } catch {
    // ignore
  }
  return updated;
}

export function DashboardPage() {
  const { theme, toggleTheme } = useApp();

  const [authed, setAuthed] = useState<boolean>(() => {
    try {
      return Boolean(window.sessionStorage.getItem(SESSION_KEY));
    } catch {
      return false;
    }
  });

  const [passcode, setPasscode] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [authNote, setAuthNote] = useState<{ tone: 'bad' | 'warn'; text: string } | null>(null);
  const [lockoutLeft, setLockoutLeft] = useState<number>(0);

  const [leads, setLeads] = useState<LeadRecord[]>(() => readLeads());
  const [auditLogs, setAuditLogs] = useState<AuditEntry[]>(() => readAuditLogs());
  const [filter, setFilter] = useState<'all' | 'unread' | 'contact' | 'booking' | 'archived' | 'audit'>('all');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'name'>('newest');
  const [bannerNote, setBannerNote] = useState<string | null>(null);
  const [sessionLabel, setSessionLabel] = useState('Locks in 15m 00s');

  const [activeLead, setActiveLead] = useState<LeadRecord | null>(null);
  const [passModalOpen, setPassModalOpen] = useState(false);
  const [currPass, setCurrPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confPass, setConfPass] = useState('');
  const [passModalErr, setPassModalErr] = useState<string | null>(null);

  const lastActiveRef = useRef<number>(Date.now());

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

  const logout = useCallback((isTimeout: boolean) => {
    window.sessionStorage.removeItem(SESSION_KEY);
    setAuthed(false);
    setPasscode('');
    setActiveLead(null);
    setPassModalOpen(false);
    if (isTimeout) {
      setAuditLogs(appendAudit('SESSION_TIMEOUT', 'Admin session terminated due to 15m inactivity.', 'WARNING'));
      setAuthNote({ tone: 'warn', text: 'Your session ended after 15 minutes without activity. Sign in again.' });
    } else {
      setAuditLogs(appendAudit('MANUAL_LOCK', 'Admin manually locked the session.', 'INFO'));
      setAuthNote(null);
    }
  }, []);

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
        logout(true);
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
  }, [authed, logout]);

  function flash(msg: string) {
    setBannerNote(msg);
    window.setTimeout(() => setBannerNote(null), 5000);
  }

  function persistLeads(next: LeadRecord[]) {
    setLeads(next);
    try {
      window.localStorage.setItem(LEADS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    if (lockoutLeft > 0) return;

    const hash = await computeSha256(passcode);
    const activeHash = window.localStorage.getItem(CUSTOM_HASH_KEY) || DEFAULT_MASTER_HASH;

    if (hash === activeHash) {
      window.sessionStorage.removeItem(FAIL_COUNT_KEY);
      window.sessionStorage.setItem(
        SESSION_KEY,
        JSON.stringify({ token: 'FX-SESS-' + Math.random().toString(36).substring(2, 12), authenticatedAt: Date.now() })
      );
      lastActiveRef.current = Date.now();
      setAuditLogs(appendAudit('AUTH_SUCCESS', 'Master passcode authenticated successfully.', 'SUCCESS'));
      setAuthNote(null);
      setPasscode('');
      setAuthed(true);
      setLeads(readLeads());
    } else {
      const fails = parseInt(window.sessionStorage.getItem(FAIL_COUNT_KEY) || '0', 10) + 1;
      window.sessionStorage.setItem(FAIL_COUNT_KEY, String(fails));
      setAuditLogs(appendAudit('AUTH_FAILED', `Invalid authentication attempt (Attempt #${fails}).`, 'WARNING'));
      if (fails >= 4) {
        window.sessionStorage.setItem(LOCKOUT_KEY, String(Date.now() + 60000));
        window.sessionStorage.setItem(FAIL_COUNT_KEY, '0');
        setLockoutLeft(60);
        setAuditLogs(appendAudit('GATE_LOCKOUT', 'Brute-force protection activated: 60s cooldown initiated.', 'ALERT'));
        setAuthNote({ tone: 'bad', text: 'Too many failed attempts. Sign-in is locked for 60 seconds.' });
      } else {
        setAuthNote({
          tone: 'bad',
          text: `Incorrect passcode. ${4 - fails} attempt(s) left before a 60-second lockout.`,
        });
      }
    }
  }

  async function handleChangePasscode(e: React.FormEvent) {
    e.preventDefault();
    const currHash = await computeSha256(currPass);
    const activeHash = window.localStorage.getItem(CUSTOM_HASH_KEY) || DEFAULT_MASTER_HASH;
    if (currHash !== activeHash) {
      setPassModalErr('Current passcode is incorrect.');
      return;
    }
    if (newPass.length < 8) {
      setPassModalErr('New passcode must be at least 8 characters.');
      return;
    }
    if (newPass !== confPass) {
      setPassModalErr('New passcode and confirmation do not match.');
      return;
    }
    const nextHash = await computeSha256(newPass);
    window.localStorage.setItem(CUSTOM_HASH_KEY, nextHash);
    setAuditLogs(appendAudit('PASSCODE_CHANGED', 'Master passcode updated.', 'SUCCESS'));
    setPassModalOpen(false);
    setCurrPass('');
    setNewPass('');
    setConfPass('');
    setPassModalErr(null);
    flash('Master passcode updated.');
  }

  function addSampleLead() {
    const names = ['Henk van Dijk', 'Sophie Meijer', 'Alexander Holm', 'Lukas Bauer', 'Jan-Willem Koster'];
    const companies = ['Rotterdam Port Logistics', 'Heineken Supply Chain', 'ASML Global Operations', 'ING Wholesale Banking', 'Vattenfall Europe'];
    const scopes = ['Document parsing and invoice clearance', 'ERP workflow orchestration (Exact Online / SAP)', 'Multi-agent workflow orchestration'];
    const name = names[Math.floor(Math.random() * names.length)];
    const company = companies[Math.floor(Math.random() * companies.length)];
    const isBooking = Math.random() > 0.5;
    const record: LeadRecord = {
      id: `FX-${isBooking ? 'BOOK' : 'MSG'}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
      type: isBooking ? 'booking' : 'contact',
      name,
      email: `${name.toLowerCase().replace(/ /g, '.')}@${company.toLowerCase().replace(/[^a-z]/g, '')}.com`,
      company,
      scope: scopes[Math.floor(Math.random() * scopes.length)],
      message: 'Sample record for verifying inbox filtering, sanitization, and export defenses.',
      timestamp: new Date().toISOString(),
      status: 'unread',
    };
    persistLeads([record, ...leads]);
    setAuditLogs(appendAudit('SAMPLE_SIMULATION', `Sample record ${record.id} created.`, 'INFO'));
    flash(`Added sample record ${record.id}.`);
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
    setAuditLogs(appendAudit('DATA_EXPORT_CSV', `Exported ${leads.length} records to CSV with DDE defense.`, 'INFO'));
    flash(`Exported ${leads.length} records as CSV.`);
  }

  function exportJson() {
    downloadFile(JSON.stringify(leads, null, 2), 'application/json', `farvex-inbound-leads-${new Date().toISOString().slice(0, 10)}.json`);
    setAuditLogs(appendAudit('DATA_EXPORT_JSON', `Exported ${leads.length} records to JSON.`, 'INFO'));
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
            <p className="text-sm text-[var(--text-secondary)]">Enter the master passcode to unlock the local message inbox.</p>
          </div>

          {lockoutLeft > 0 && (
            <div className="p-3.5 rounded-xl border border-[var(--status-bad)]/40 bg-[var(--status-bad-wash)] text-[var(--status-bad)] text-sm font-mono">
              Locked after 4 failed attempts. Retry in {lockoutLeft}s.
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
              <p className="text-xs text-[var(--text-muted)]">Verified locally against salted Web Crypto SHA-256.</p>
            </div>

            <Button type="submit" variant="primary" size="lg" fullWidth disabled={lockoutLeft > 0}>
              <Lock className="w-4 h-4" />
              Sign in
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
            <Button size="sm" variant="secondary" onClick={() => logout(false)}>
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
              Contact enquiries, briefing bookings, and security audit trail stored locally in this browser.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="secondary" onClick={addSampleLead}>
              <Plus className="w-3.5 h-3.5" /> Add sample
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
          <div className="px-4 py-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--emerald-wash)] text-sm font-medium text-[var(--emerald-text)]">
            {bannerNote}
          </div>
        )}

        {/* Stats strip */}
        <dl className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <dt className="text-xs font-mono text-[var(--text-muted)] uppercase">Records Held</dt>
            <dd className="mt-1 font-display text-3xl font-extrabold tnum">{leads.length}</dd>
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
                      No audit events recorded yet.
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
                      No records match this view.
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
                              const next = leads.map((l) => (l.id === item.id ? { ...l, status: 'read' as const } : l));
                              persistLeads(next);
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
                    const nextStatus = activeLead.status === 'unread' ? ('read' as const) : ('unread' as const);
                    persistLeads(leads.map((l) => (l.id === activeLead.id ? { ...l, status: nextStatus } : l)));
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
                    const nextStatus = activeLead.status === 'archived' ? ('read' as const) : ('archived' as const);
                    persistLeads(leads.map((l) => (l.id === activeLead.id ? { ...l, status: nextStatus } : l)));
                    setActiveLead(null);
                  }}
                >
                  <Archive className="w-3.5 h-3.5" />
                  {activeLead.status === 'archived' ? 'Unarchive' : 'Archive'}
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => {
                    if (window.confirm('Delete this record permanently?')) {
                      const removedId = activeLead.id;
                      persistLeads(leads.filter((l) => l.id !== removedId));
                      setAuditLogs(appendAudit('RECORD_DELETED', `Record ${removedId} deleted permanently.`, 'INFO'));
                      setActiveLead(null);
                      flash(`Deleted ${removedId}.`);
                    }
                  }}
                >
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
              <button type="button" onClick={() => setPassModalOpen(false)} className="p-1 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <input
              type="password"
              required
              placeholder="Current passcode"
              value={currPass}
              onChange={(e) => setCurrPass(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl border border-[var(--border-medium)] bg-[var(--bg-void)] text-sm"
            />
            <input
              type="password"
              required
              minLength={8}
              placeholder="New passcode (min 8 chars)"
              value={newPass}
              onChange={(e) => setNewPass(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl border border-[var(--border-medium)] bg-[var(--bg-void)] text-sm"
            />
            <input
              type="password"
              required
              minLength={8}
              placeholder="Confirm new passcode"
              value={confPass}
              onChange={(e) => setConfPass(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl border border-[var(--border-medium)] bg-[var(--bg-void)] text-sm"
            />
            {passModalErr && <p className="text-xs text-[var(--status-bad)]">{passModalErr}</p>}
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" size="sm" variant="ghost" onClick={() => setPassModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" size="sm" variant="primary">
                Save passcode
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
