import React, { useEffect } from 'react';
import { Lock, Server, ShieldAlert, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Badge, ButtonLink, SectionHeader, SpotlightCard } from '../components/ui/Primitives';
import { CtaBanner } from '../components/features/CtaBanner';

export function SecurityPage() {
  const { lang } = useApp();
  const isNl = lang === 'nl';

  useEffect(() => {
    document.title = isNl ? 'Beveiliging & EU Soevereiniteit | Farvex AI' : 'Security & EU Sovereignty | Farvex AI';
  }, [isNl]);

  const controls = isNl
    ? [
        ['Niet trainen op klantdata', 'Documenten, OCR-tekst en ERP-boekingen worden nooit gebruikt om foundation-modellen van derden te trainen.', 'Juridisch bindend'],
        ['EU-dataresidentie', 'Rekenkracht draait in Europese datacenters (NL, DE, FR) onder EU-datarecht en AVG/GDPR.', 'Alleen EU'],
        ['TLS 1.3 & AES-256', 'Verkeer beschermd met TLS 1.3 en Perfect Forward Secrecy; opslag versleuteld met AES-256 in HSM.', 'Versleuteld'],
        ['Single-tenant isolatie', 'Fysiek gescheiden compute-nodes en privé-IP-reeksen voor enterprise-implementaties.', 'Single-tenant'],
        ['Append-only auditlogs', 'Onveranderlijke cryptografische logs registreren elke inferentie, toegang en ERP-sync.', 'Tamper-proof'],
        ['Deterministische circuit breakers', 'Elke afwijking of drempeloverschrijding pauzeert het proces onmiddellijk.', 'Veilige stop'],
      ]
    : [
        ['Zero training on client data', 'Documents, OCR extractions, and ERP entries are never used to train or fine-tune external models.', 'Legally binding'],
        ['Strict EU data residency', 'Compute executes exclusively in European data centers (NL, DE, FR) governed by GDPR / Dutch AVG.', 'EU only'],
        ['TLS 1.3 & AES-256 HSM', 'In-transit traffic uses TLS 1.3 with Perfect Forward Secrecy; storage uses AES-256 with customer-held keys.', 'Encrypted'],
        ['Single-tenant isolation', 'Physically isolated compute instances, private subnets, and zero multi-tenant data mixing.', 'Dedicated'],
        ['Append-only audit logs', 'Immutable SHA-256 hash-chained records log every inference, access event, and ledger write.', 'Tamper-evident'],
        ['Deterministic circuit breakers', 'Autonomous agents operate inside hard boundaries; anomalies trigger instant safe freeze.', 'Safe freeze'],
      ];

  const frameworks = [
    {
      name: 'GDPR / Dutch AVG',
      descEn: 'European and Dutch legal framework governing personal data custody.',
      descNl: 'Europese en Nederlandse regels voor verwerking van persoonsgegevens.',
      statusEn: 'In place',
      statusNl: 'Ingeregeld',
      tone: 'emerald' as const,
    },
    {
      name: 'EU AI Act',
      descEn: 'Risk classification and auditability of production AI systems.',
      descNl: 'Risicoclassificatie en controleerbaarheid van AI-systemen in productie.',
      statusEn: 'Risk-classified',
      statusNl: 'Risicogeclassificeerd',
      tone: 'lime' as const,
    },
    {
      name: 'ISO 27001',
      descEn: 'International standard for information security management systems.',
      descNl: 'Internationale norm voor informatiebeveiligingsbeheer.',
      statusEn: 'Built to meet',
      statusNl: 'Gebouwd om te voldoen',
      tone: 'neutral' as const,
    },
    {
      name: 'SOC 2 Type II',
      descEn: 'Operational audit of security controls sustained over time.',
      descNl: 'Operationele controle op werking van beveiligingsmaatregelen.',
      statusEn: 'Built to meet',
      statusNl: 'Gebouwd om te voldoen',
      tone: 'neutral' as const,
    },
    {
      name: 'DNB (Dutch Central Bank)',
      descEn: 'Prudential supervision of Dutch financial institutions and suppliers.',
      descNl: 'Toezicht op Nederlandse financiële instellingen en leveranciers.',
      statusEn: 'Built to meet',
      statusNl: 'Gebouwd om te voldoen',
      tone: 'neutral' as const,
    },
    {
      name: 'AFM',
      descEn: 'Dutch Authority for the Financial Markets governance requirements.',
      descNl: 'Autoriteit Financiële Markten vereisten voor databeheer.',
      statusEn: 'Built to meet',
      statusNl: 'Gebouwd om te voldoen',
      tone: 'neutral' as const,
    },
  ];

  return (
    <>
      <section className="relative overflow-hidden bg-obsidian-grid border-b border-[var(--border-subtle)] py-16 lg:py-24">
        <div className="pointer-events-none absolute inset-0" style={{ background: 'var(--glow-emerald)' }} aria-hidden="true" />
        <div className="relative max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 space-y-8">
          <div className="max-w-3xl space-y-4">
            <Badge tone="emerald" dot>
              {isNl ? 'SOEVEREINE DATA-CUSTODY' : 'SOVEREIGN SECURITY POSTURE'}
            </Badge>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[var(--text-primary)] leading-[1.05]">
              {isNl ? 'Beveiliging en wie bij uw gegevens kan.' : 'Security, sovereignty, and zero third-party model egress.'}
            </h1>
            <p className="text-lg text-[var(--text-secondary)] leading-relaxed">
              {isNl
                ? 'Waar uw gegevens staan, hoe ze worden versleuteld en wat we er contractueel nooit mee doen.'
                : 'Where your workloads live, how every payload is verified, and the architectural controls behind our compliance posture.'}
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {(isNl
              ? ['EU-hosting', 'AES-256 in rust', 'TLS 1.3 onderweg', 'On-premise mogelijk']
              : ['EU Hosting', 'AES-256 at Rest', 'TLS 1.3 in Transit', 'Air-Gapped On-Prem']
            ).map((chip) => (
              <span
                key={chip}
                className="font-mono text-xs px-3.5 py-1.5 rounded-full bg-[var(--bg-surface)] border border-[var(--border-strong)] text-[var(--emerald-text)]"
              >
                {chip}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Two Deployment Places */}
      <section className="py-20 border-b border-[var(--border-subtle)]" id="sovereignty">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 space-y-8">
          <SectionHeader
            tag={isNl ? 'HOSTING & BEHEER' : 'SOVEREIGN EXECUTION'}
            title={isNl ? 'Twee plekken waar uw stack kan draaien' : 'Two sovereign places your runtime can live'}
            lead={
              isNl
                ? 'U bepaalt de infrastructuur voordat we bouwen; de zes technische controles gelden in beide opties.'
                : 'Choose managed EU isolation or full internal custody without sacrificing a single technical guardrail.'
            }
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <SpotlightCard featured>
              <div className="p-7 sm:p-8 space-y-4">
                <div className="flex items-center justify-between">
                  <ShieldCheck className="w-6 h-6 text-[var(--emerald-text)]" />
                  <Badge tone="emerald">{isNl ? 'Beheerd door Farvex' : 'Operated by Farvex'}</Badge>
                </div>
                <h3 className="font-display text-2xl font-bold text-[var(--text-primary)]">
                  {isNl ? 'Single-tenant VPC in de EU' : 'Single-tenant EU VPC'}
                </h3>
                <p className="text-[var(--text-secondary)] leading-relaxed">
                  {isNl
                    ? 'Wij beheren en bewaken de omgeving in een eigen Europese VPC. Niets wordt gedeeld met andere klanten.'
                    : 'Dedicated isolated European VPC operated under 24/7 monitoring. Zero shared tenancy and strict regional pinning.'}
                </p>
              </div>
            </SpotlightCard>

            <SpotlightCard>
              <div className="p-7 sm:p-8 space-y-4">
                <div className="flex items-center justify-between">
                  <Server className="w-6 h-6 text-[var(--lime-text)]" />
                  <Badge tone="lime">{isNl ? 'Beheerd door u' : 'Operated by you'}</Badge>
                </div>
                <h3 className="font-display text-2xl font-bold text-[var(--text-primary)]">
                  {isNl ? 'On-premise op uw servers' : 'On-premise internal cluster'}
                </h3>
                <p className="text-[var(--text-secondary)] leading-relaxed">
                  {isNl
                    ? 'De volledige stack draait op uw interne servers, desgewenst air-gapped. U behoudt sleutels, logs en hardware.'
                    : 'Full runtime executes on internal servers, air-gapped if required. You retain cryptographic keys, audit logs, and hardware.'}
                </p>
              </div>
            </SpotlightCard>
          </div>
        </div>
      </section>

      {/* Six Mandatory Controls */}
      <section className="py-20 bg-[var(--bg-surface)] border-b border-[var(--border-subtle)]" id="controls">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
          <SectionHeader
            tag={isNl ? 'VERPLICHTE MAATREGELEN' : 'HARD CONTROLS'}
            title={isNl ? 'Zes garanties op elke implementatie' : 'Six architectural controls enforced everywhere'}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {controls.map(([title, desc, badge]) => (
              <SpotlightCard key={title}>
                <div className="p-6 h-full flex flex-col justify-between gap-4">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <Lock className="w-4 h-4 text-[var(--emerald-text)] shrink-0" />
                      <Badge tone="emerald">{badge}</Badge>
                    </div>
                    <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">{title}</h3>
                    <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{desc}</p>
                  </div>
                </div>
              </SpotlightCard>
            ))}
          </div>
        </div>
      </section>

      {/* Compliance Framework Table */}
      <section className="py-20 border-b border-[var(--border-subtle)]" id="compliance">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 space-y-6">
          <SectionHeader
            tag={isNl ? 'COMPLIANCE KADER' : 'REGULATORY ALIGNMENT'}
            title={isNl ? 'De kaders waartegen we bouwen' : 'Frameworks we engineer against'}
            lead={
              isNl
                ? 'De statuskolom geeft nauwkeurig aan wat reeds is ingericht versus waar het ontwerp aan voldoet.'
                : 'Exact status of regulatory alignment across every deployment tier.'
            }
          />

          <div className="overflow-x-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-2)]">
                  <th className="py-4 px-5 font-mono text-xs uppercase text-[var(--text-muted)]">
                    {isNl ? 'Kader' : 'Framework'}
                  </th>
                  <th className="py-4 px-5 font-mono text-xs uppercase text-[var(--text-muted)]">
                    {isNl ? 'Reikwijdte' : 'Coverage'}
                  </th>
                  <th className="py-4 px-5 font-mono text-xs uppercase text-[var(--text-muted)]">
                    {isNl ? 'Status' : 'Status'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {frameworks.map((f) => (
                  <tr key={f.name} className="hover:bg-[var(--bg-void)]/60 transition-colors">
                    <th scope="row" className="py-4 px-5 font-display font-bold text-[var(--text-primary)]">
                      {f.name}
                    </th>
                    <td className="py-4 px-5 text-[var(--text-secondary)]">{isNl ? f.descNl : f.descEn}</td>
                    <td className="py-4 px-5">
                      <Badge tone={f.tone}>{isNl ? f.statusNl : f.statusEn}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-xs sm:text-sm text-[var(--text-secondary)]">
            {isNl
              ? '“Gebouwd om te voldoen” betekent dat technische maatregelen op dat kader zijn ontworpen; het is geen claim van externe certificering. Controledocumentatie wordt op verzoek overhandigd.'
              : '“Built to meet” denotes engineering controls designed specifically for those requirements rather than an independent certification claim. Audit evidence packs are supplied directly to your reviewers.'}
          </p>
        </div>
      </section>

      {/* Vulnerability Disclosure */}
      <section className="py-16 bg-[var(--bg-surface)] border-b border-[var(--border-subtle)]" id="disclosure">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 font-mono text-xs text-[var(--emerald-text)]">
              <ShieldAlert className="w-4 h-4" />
              <span>RFC 9116 · /.well-known/security.txt</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)]">
              {isNl ? 'Een kwetsbaarheid melden' : 'Coordinated vulnerability disclosure'}
            </h2>
            <p className="text-[var(--text-secondary)]">
              {isNl
                ? 'Stuur bevindingen rechtstreeks naar security@farvex.ai. Contactgegevens en voorkeurstalen staan gepubliceerd in security.txt.'
                : 'Report security findings directly to security@farvex.ai. PGP/contact details and preferred languages are published in security.txt.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <ButtonLink to="mailto:security@farvex.ai" variant="primary" size="md">
              security@farvex.ai
            </ButtonLink>
            <a
              href="/.well-known/security.txt"
              className="inline-flex items-center justify-center px-4 min-h-[44px] rounded-xl border border-[var(--border-medium)] text-sm font-mono font-semibold text-[var(--text-primary)] hover:border-[var(--border-strong)]"
            >
              /.well-known/security.txt
            </a>
          </div>
        </div>
      </section>

      <CtaBanner
        title={isNl ? 'Deel dit overzicht met uw security- en riskteam.' : 'Review these controls directly with your security team.'}
        lead={
          isNl
            ? 'In één sessie lopen we architectuur, datastromen en uw securityvragenlijst schriftelijk door.'
            : 'Walk through VPC isolation, data residency, and your compliance questionnaire directly with our engineers.'
        }
        primaryLabel={isNl ? 'Vraag security-briefing aan' : 'Request Security Briefing'}
        primaryTo="/book"
        secondaryLabel={isNl ? 'Live Launch Checklist' : 'Open Launch Checklist'}
        secondaryTo="/pre-deployment-checklist"
      />
    </>
  );
}
