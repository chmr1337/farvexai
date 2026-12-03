import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { FOOTER_COPY, NAV_COPY, SITE_INFO } from '../../data/siteData';
import { BrandMark } from '../ui/BrandMark';

export function Footer() {
  const { lang } = useApp();
  const fc = FOOTER_COPY[lang];
  const nc = NAV_COPY[lang];
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 pt-16 pb-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-12 border-b border-[var(--border-subtle)]">
          <div className="space-y-2">
            <a
              href={`mailto:${SITE_INFO.email}`}
              className="group inline-flex items-center gap-2 font-display text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[var(--text-primary)] hover:text-[var(--emerald-text)] transition-colors break-all"
            >
              <span>{SITE_INFO.email}</span>
              <ArrowUpRight className="w-6 h-6 sm:w-8 sm:h-8 text-[var(--emerald-text)] opacity-60 group-hover:opacity-100 transition-opacity shrink-0" />
            </a>
            <div>
              <a
                href={`tel:${SITE_INFO.phoneHref}`}
                className="inline-flex items-center gap-2 font-display text-xl sm:text-3xl font-bold tracking-tight text-[var(--text-secondary)] hover:text-[var(--emerald-text)] transition-colors tnum"
              >
                {SITE_INFO.phone}
              </a>
            </div>
          </div>
          <p className="max-w-md text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">{fc.about}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 py-12">
          <div className="space-y-4">
            <Link to="/" aria-label="Farvex AI home">
              <BrandMark size={34} />
            </Link>
            <p className="text-sm text-[var(--text-muted)]">{SITE_INFO.location[lang]}</p>
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-[var(--emerald-wash)] border border-[var(--border-strong)] font-mono text-[11px] text-[var(--emerald-text)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--lime)]" />
              <span>EU SOVEREIGN</span>
            </div>
          </div>

          <div>
            <h2 className="font-mono text-xs uppercase tracking-wider text-[var(--text-muted)] mb-4">
              {fc.systemsTitle}
            </h2>
            <ul className="space-y-2.5 text-sm font-medium">
              <li>
                <Link to="/solutions#workflow" className="text-[var(--text-secondary)] hover:text-[var(--emerald-text)]">
                  {lang === 'nl' ? 'Agentic Workflow Mesh' : 'Agentic Workflow Mesh'}
                </Link>
              </li>
              <li>
                <Link to="/solutions#vision" className="text-[var(--text-secondary)] hover:text-[var(--emerald-text)]">
                  {lang === 'nl' ? 'Deterministische Vision OCR' : 'Deterministic Vision OCR'}
                </Link>
              </li>
              <li>
                <Link to="/solutions#agents" className="text-[var(--text-secondary)] hover:text-[var(--emerald-text)]">
                  {lang === 'nl' ? 'Bewaakte Autonome Agents' : 'Guarded Autonomous Agents'}
                </Link>
              </li>
              <li>
                <Link to="/solutions#predictive" className="text-[var(--text-secondary)] hover:text-[var(--emerald-text)]">
                  {lang === 'nl' ? 'Voorspellende Risico & Telemetrie' : 'Predictive Risk & Telemetry'}
                </Link>
              </li>
              <li>
                <Link to="/solutions#rag" className="text-[var(--text-secondary)] hover:text-[var(--emerald-text)]">
                  {lang === 'nl' ? 'Privé Soevereine RAG' : 'Private Sovereign RAG'}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="font-mono text-xs uppercase tracking-wider text-[var(--text-muted)] mb-4">
              {fc.companyTitle}
            </h2>
            <ul className="space-y-2.5 text-sm font-medium">
              <li>
                <Link to="/case-studies" className="text-[var(--text-secondary)] hover:text-[var(--emerald-text)]">
                  {nc.cases}
                </Link>
              </li>
              <li>
                <Link to="/architecture" className="text-[var(--text-secondary)] hover:text-[var(--emerald-text)]">
                  {nc.arch}
                </Link>
              </li>
              <li>
                <Link to="/security" className="text-[var(--text-secondary)] hover:text-[var(--emerald-text)]">
                  {nc.security}
                </Link>
              </li>
              <li>
                <Link
                  to="/pre-deployment-checklist"
                  className="text-[var(--text-secondary)] hover:text-[var(--emerald-text)]"
                >
                  {nc.checklist}
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-[var(--text-secondary)] hover:text-[var(--emerald-text)]">
                  {nc.contact}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="font-mono text-xs uppercase tracking-wider text-[var(--text-muted)] mb-4">
              {fc.entityTitle}
            </h2>
            <div className="space-y-2 text-sm font-mono text-[var(--text-secondary)]">
              <p>KvK {SITE_INFO.kvk}</p>
              <p>BTW {SITE_INFO.btw}</p>
              <p className="text-xs text-[var(--text-muted)] pt-1">security@farvex.ai</p>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-void)]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-4 flex flex-wrap items-center justify-between gap-4 text-xs text-[var(--text-muted)]">
          <span>
            © <span className="tnum">{year}</span> {SITE_INFO.fullName}. {fc.rights}
          </span>
          <div className="flex flex-wrap items-center gap-5 font-medium">
            <Link to="/privacy" className="hover:text-[var(--emerald-text)]">
              {fc.privacy}
            </Link>
            <Link to="/terms" className="hover:text-[var(--emerald-text)]">
              {fc.terms}
            </Link>
            <Link to="/cookies" className="hover:text-[var(--emerald-text)]">
              {fc.cookies}
            </Link>
            <Link to="/dashboard" className="hover:text-[var(--emerald-text)] font-mono">
              {fc.admin}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
