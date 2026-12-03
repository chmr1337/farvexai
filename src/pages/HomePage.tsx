import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Bot,
  Check,
  DatabaseZap,
  FileSearch,
  Lock,
  ScanText,
  ShieldCheck,
  Workflow,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { HOME_COPY } from '../data/siteData';
import {
  Accordion,
  Badge,
  ButtonLink,
  MetricCounter,
  SectionHeader,
  SpotlightCard,
} from '../components/ui/Primitives';
import { AgentOrchestrationCanvas } from '../components/features/AgentOrchestrationCanvas';
import { DocumentIntelligenceLab } from '../components/features/DocumentIntelligenceLab';
import { ImpactCalculator } from '../components/features/ImpactCalculator';
import { CtaBanner } from '../components/features/CtaBanner';

const BENTO_ICONS = [
  <Workflow className="w-5 h-5" key="wf" />,
  <ScanText className="w-5 h-5" key="ocr" />,
  <Bot className="w-5 h-5" key="bot" />,
  <Activity className="w-5 h-5" key="act" />,
  <FileSearch className="w-5 h-5" key="rag" />,
  <ShieldCheck className="w-5 h-5" key="mlops" />,
];

export function HomePage() {
  const { lang } = useApp();
  const c = HOME_COPY[lang];

  useEffect(() => {
    document.title =
      lang === 'nl'
        ? 'Farvex AI — Autonome Enterprise AI & Agentic Operations'
        : 'Farvex AI — Autonomous Enterprise AI & Agentic Operations';
  }, [lang]);

  return (
    <>
      {/* ==================== HERO: SPLIT OBSIDIAN RUNTIME ==================== */}
      <section className="relative overflow-hidden bg-obsidian-grid border-b border-[var(--border-subtle)]">
        <div
          className="pointer-events-none absolute inset-0"
          style={{ background: 'var(--glow-emerald)' }}
          aria-hidden="true"
        />

        <div className="relative max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 pt-14 pb-20 lg:pt-24 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-7">
              <Badge tone="emerald" dot>
                {c.heroTag}
              </Badge>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl xl:text-[4rem] font-extrabold tracking-tight leading-[1.04] text-[var(--text-primary)]">
                {c.heroTitle}{' '}
                <span className="bg-gradient-to-r from-[var(--emerald-bright)] via-[var(--emerald-text)] to-[var(--lime)] bg-clip-text text-transparent">
                  {c.heroAccent}
                </span>
              </h1>

              <p className="text-base sm:text-xl text-[var(--text-secondary)] leading-relaxed max-w-2xl">
                {c.heroLead}
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <ButtonLink to="/book" variant="primary" size="lg">
                  <span>{c.heroPrimaryBtn}</span>
                  <ArrowRight className="w-4 h-4" />
                </ButtonLink>
                <ButtonLink to="/solutions" variant="outline" size="lg">
                  {c.heroSecondaryBtn}
                </ButtonLink>
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-3 text-xs sm:text-sm font-mono text-[var(--text-muted)]">
                <span className="inline-flex items-center gap-2">
                  <DatabaseZap className="w-4 h-4 text-[var(--emerald-text)]" />
                  {c.heroMeta1}
                </span>
                <span className="inline-flex items-center gap-2">
                  <Lock className="w-4 h-4 text-[var(--lime-text)]" />
                  {c.heroMeta2}
                </span>
              </div>
            </div>

            {/* Live Autonomous Execution Bus Panel */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-[var(--border-strong)] bg-[#060a09] text-[#e7f4ee] p-5 sm:p-6 shadow-[var(--shadow-card)] space-y-4">
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/10">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#a3e635] animate-pulse" />
                    <span className="font-display font-bold text-sm text-white">{c.heroFeedTitle}</span>
                  </div>
                  <span className="font-mono text-[11px] px-2 py-0.5 rounded-full bg-[#10b981]/15 border border-[#10b981]/40 text-[#34d399]">
                    {c.heroFeedLive}
                  </span>
                </div>

                <ol className="space-y-3">
                  {c.heroFeed.map((row) => (
                    <li
                      key={row.id}
                      className="rounded-xl border border-white/10 bg-[#0b120f] p-4 space-y-2.5 hover:border-[#10b981]/50 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] uppercase tracking-wider text-[#34d399]">
                          {row.sourceType}
                        </span>
                        <div className="flex items-center gap-2 font-mono text-[11px]">
                          <span className="text-[#bef264] tnum">{row.latency}</span>
                          <span className="px-1.5 py-0.5 rounded bg-white/5 text-[#8ba196]">{row.checksum}</span>
                        </div>
                      </div>

                      <div className="font-semibold text-sm text-white">{row.sourceTitle}</div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10 text-xs">
                        <span className="text-[#b6c7be]">
                          <span className="text-[#34d399]">→</span> {row.agentAction}
                        </span>
                        <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-[#10b981]/15 text-[#34d399]">
                          {row.targetSystem}
                        </span>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>

          {/* Operating Telemetry Strip */}
          <dl className="mt-16 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {c.stats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/85 backdrop-blur p-5 sm:p-6"
              >
                <dd className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--emerald-text)]">
                  <MetricCounter value={stat.value} decimals={stat.decimals} suffix={stat.suffix} />
                </dd>
                <dt className="mt-2 text-xs sm:text-sm font-medium text-[var(--text-secondary)]">{stat.label}</dt>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ==================== BENTO CAPABILITIES STACK ==================== */}
      <section className="py-20 lg:py-24" id="capabilities">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
          <SectionHeader tag={c.bentoTag} title={c.bentoTitle} lead={c.bentoLead} />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {c.bentoCards.map((card, index) => (
              <SpotlightCard key={card.id} featured={index === 0 || index === 2}>
                <Link to={card.href} className="p-6 sm:p-7 h-full flex flex-col justify-between gap-6 block">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="h-10 w-10 rounded-xl bg-[var(--emerald-wash)] border border-[var(--border-strong)] flex items-center justify-center text-[var(--emerald-text)]">
                        {BENTO_ICONS[index]}
                      </span>
                      <span className="font-mono text-xs text-[var(--text-muted)]">/{card.num}</span>
                    </div>

                    <div className="space-y-2">
                      <h3 className="font-display text-xl font-bold text-[var(--text-primary)] group-hover:text-[var(--emerald-text)] transition-colors">
                        {card.title}
                      </h3>
                      <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{card.desc}</p>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[var(--border-subtle)] space-y-3">
                    <div className="font-mono text-xs font-semibold text-[var(--lime-text)]">{card.metric}</div>
                    <div className="flex flex-wrap gap-1.5">
                      {card.tags.map((tag) => (
                        <span
                          key={tag}
                          className="font-mono text-[11px] px-2.5 py-1 rounded-md bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] text-[var(--text-secondary)]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </Link>
              </SpotlightCard>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== COMPARISON: FRAGILE VS AUTONOMOUS ==================== */}
      <section className="py-20 bg-[var(--bg-surface)] border-y border-[var(--border-subtle)]" id="status-quo">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
          <SectionHeader tag={c.compareTag} title={c.compareTitle} lead={c.compareLead} />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-void)] p-6 sm:p-8 space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-xl font-bold text-[var(--text-primary)]">{c.legacyTitle}</h3>
                <Badge tone="bad">MANUAL / BRITTLE</Badge>
              </div>
              <ul className="space-y-4">
                {c.legacyItems.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm sm:text-base text-[var(--text-secondary)]">
                    <span className="mt-0.5 h-5 w-5 rounded-md bg-[var(--status-bad-wash)] text-[var(--status-bad)] flex items-center justify-center shrink-0">
                      <X className="w-3.5 h-3.5" />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface-2)] p-6 sm:p-8 space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-xl font-bold text-[var(--text-primary)]">{c.farvexTitle}</h3>
                <Badge tone="lime">VERIFIED RUNTIME</Badge>
              </div>
              <ul className="space-y-4">
                {c.farvexItems.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm sm:text-base text-[var(--text-primary)]">
                    <span className="mt-0.5 h-5 w-5 rounded-md bg-[var(--emerald-wash)] text-[var(--emerald-text)] flex items-center justify-center shrink-0">
                      <Check className="w-3.5 h-3.5" />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== INTERACTIVE ORCHESTRATION WORKBENCH ==================== */}
      <section className="py-20 lg:py-24" id="pipeline">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
          <SectionHeader tag={c.workbenchTag} title={c.workbenchTitle} lead={c.workbenchLead} />
          <AgentOrchestrationCanvas />
        </div>
      </section>

      {/* ==================== DOCUMENT INTELLIGENCE LAB ==================== */}
      <section className="py-20 bg-[var(--bg-surface)] border-y border-[var(--border-subtle)]" id="extraction">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
          <SectionHeader tag={c.extractionTag} title={c.extractionTitle} lead={c.extractionLead} />
          <DocumentIntelligenceLab />
        </div>
      </section>

      {/* ==================== ROI / CAPACITY SIMULATOR ==================== */}
      <section className="py-20 lg:py-24" id="savings">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
          <SectionHeader tag={c.roiTag} title={c.roiTitle} lead={c.roiLead} />
          <ImpactCalculator />
        </div>
      </section>

      {/* ==================== FAQ ==================== */}
      <section className="py-20 bg-[var(--bg-surface)] border-t border-[var(--border-subtle)]" id="faq">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-4">
              <SectionHeader tag={c.faqTag} title={c.faqTitle} className="mb-0" />
            </div>
            <div className="lg:col-span-8">
              <Accordion items={c.faqs} />
            </div>
          </div>
        </div>
      </section>

      {/* ==================== CLOSE CTA ==================== */}
      <CtaBanner
        title={c.ctaTitle}
        lead={c.ctaLead}
        primaryLabel={c.ctaPrimary}
        primaryTo="/book"
        secondaryLabel={c.ctaSecondary}
        secondaryTo="/case-studies"
      />
    </>
  );
}
