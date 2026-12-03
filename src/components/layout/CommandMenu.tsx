import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  Cpu,
  FileCheck2,
  FolderKanban,
  Languages,
  Layers,
  Lock,
  Mail,
  Search,
  Shield,
  SunMoon,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface CommandItem {
  id: string;
  label: string;
  sublabel: string;
  category: string;
  icon: React.ReactNode;
  action: () => void;
}

export function CommandMenu() {
  const { cmdOpen, setCmdOpen, lang, setLang, toggleTheme, theme } = useApp();
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!cmdOpen) {
      setQuery('');
      return;
    }
    const timer = window.setTimeout(() => inputRef.current?.focus(), 20);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCmdOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKey);
    };
  }, [cmdOpen, setCmdOpen]);

  const items = useMemo<CommandItem[]>(() => {
    const go = (path: string) => {
      navigate(path);
      setCmdOpen(false);
    };

    const isNl = lang === 'nl';
    return [
      {
        id: 'home',
        label: isNl ? 'Overzicht & Live Bus' : 'Home & Execution Bus',
        sublabel: '/',
        category: isNl ? 'Navigatie' : 'Navigation',
        icon: <Cpu className="w-4 h-4" />,
        action: () => go('/'),
      },
      {
        id: 'solutions',
        label: isNl ? 'Zes Autonome Systemen' : 'Six Autonomous Systems',
        sublabel: '/solutions',
        category: isNl ? 'Navigatie' : 'Navigation',
        icon: <Layers className="w-4 h-4" />,
        action: () => go('/solutions'),
      },
      {
        id: 'architecture',
        label: isNl ? '5-Laags Runtime Architectuur' : '5-Layer Runtime Architecture',
        sublabel: '/architecture',
        category: isNl ? 'Navigatie' : 'Navigation',
        icon: <FolderKanban className="w-4 h-4" />,
        action: () => go('/architecture'),
      },
      {
        id: 'cases',
        label: isNl ? 'Productie Praktijkvoorbeelden' : 'Production Case Studies',
        sublabel: '/case-studies — EuroFreight & Nexus',
        category: isNl ? 'Navigatie' : 'Navigation',
        icon: <ArrowRight className="w-4 h-4" />,
        action: () => go('/case-studies'),
      },
      {
        id: 'security',
        label: isNl ? 'EU Soevereiniteit & Compliance' : 'EU Sovereignty & Compliance',
        sublabel: '/security — AVG, EU AI Act, DNB',
        category: isNl ? 'Navigatie' : 'Navigation',
        icon: <Shield className="w-4 h-4" />,
        action: () => go('/security'),
      },
      {
        id: 'checklist',
        label: isNl ? 'Checklist & Security Sandboxes' : 'Pre-Deployment Checklist & Sandboxes',
        sublabel: '/pre-deployment-checklist',
        category: isNl ? 'Gereedschap' : 'Engineering Tools',
        icon: <FileCheck2 className="w-4 h-4" />,
        action: () => go('/pre-deployment-checklist'),
      },
      {
        id: 'book',
        label: isNl ? 'Plan Technische Briefing' : 'Book Technical Briefing',
        sublabel: '/book',
        category: isNl ? 'Contact' : 'Contact',
        icon: <Calendar className="w-4 h-4" />,
        action: () => go('/book'),
      },
      {
        id: 'contact',
        label: isNl ? 'Direct Bericht aan Engineers' : 'Send Direct Engineering Uplink',
        sublabel: '/contact',
        category: isNl ? 'Contact' : 'Contact',
        icon: <Mail className="w-4 h-4" />,
        action: () => go('/contact'),
      },
      {
        id: 'dashboard',
        label: isNl ? 'Beheer Inbox (Afgeschermd)' : 'Admin Message Inbox (Gated)',
        sublabel: '/dashboard',
        category: isNl ? 'Gereedschap' : 'Engineering Tools',
        icon: <Lock className="w-4 h-4" />,
        action: () => go('/dashboard'),
      },
      {
        id: 'toggle-theme',
        label:
          theme === 'dark'
            ? isNl
              ? 'Schakel naar Lichte Weergave'
              : 'Switch to Light Appearance'
            : isNl
            ? 'Schakel naar Obsidian Donker'
            : 'Switch to Obsidian Dark',
        sublabel: `Current: ${theme}`,
        category: isNl ? 'Voorkeuren' : 'Preferences',
        icon: <SunMoon className="w-4 h-4" />,
        action: () => {
          toggleTheme();
          setCmdOpen(false);
        },
      },
      {
        id: 'toggle-lang',
        label: isNl ? 'Switch Language to English (EN)' : 'Wissel Taal naar Nederlands (NL)',
        sublabel: `Active: ${lang.toUpperCase()}`,
        category: isNl ? 'Voorkeuren' : 'Preferences',
        icon: <Languages className="w-4 h-4" />,
        action: () => {
          setLang(lang === 'en' ? 'nl' : 'en');
          setCmdOpen(false);
        },
      },
    ];
  }, [lang, navigate, setCmdOpen, setLang, theme, toggleTheme]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (i) =>
        i.label.toLowerCase().includes(q) ||
        i.sublabel.toLowerCase().includes(q) ||
        i.category.toLowerCase().includes(q)
    );
  }, [items, query]);

  if (!cmdOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-start justify-center pt-[12vh] px-4"
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) setCmdOpen(false);
      }}
    >
      <div className="w-full max-w-xl rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-2xl overflow-hidden">
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[var(--border-subtle)]">
          <Search className="w-4 h-4 text-[var(--emerald-text)] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={lang === 'nl' ? 'Zoek pagina, tool of voorkeur…' : 'Search routes, systems, or preferences…'}
            className="w-full bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setCmdOpen(false)}
            aria-label="Close command palette"
            className="p-1 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[380px] overflow-y-auto p-2 space-y-1">
          {filtered.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-[var(--text-muted)]">
              {lang === 'nl' ? 'Geen resultaten gevonden.' : 'No matching routes or actions.'}
            </p>
          ) : (
            filtered.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={item.action}
                className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-left hover:bg-[var(--emerald-wash)] group transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="h-8 w-8 rounded-lg bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] group-hover:border-[var(--border-strong)] flex items-center justify-center text-[var(--emerald-text)] shrink-0">
                    {item.icon}
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[var(--text-primary)] truncate">{item.label}</div>
                    <div className="font-mono text-[11px] text-[var(--text-muted)] truncate">{item.sublabel}</div>
                  </div>
                </div>
                <span className="font-mono text-[11px] uppercase tracking-wider px-2 py-0.5 rounded bg-[var(--bg-surface-2)] text-[var(--text-muted)] shrink-0">
                  {item.category}
                </span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
