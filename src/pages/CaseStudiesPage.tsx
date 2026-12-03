import React, { useEffect } from 'react';
import { Check, Quote, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Badge, ButtonLink, MetricCounter, SectionHeader, SpotlightCard } from '../components/ui/Primitives';
import { CtaBanner } from '../components/features/CtaBanner';

export function CaseStudiesPage() {
  const { lang } = useApp();
  const isNl = lang === 'nl';

  useEffect(() => {
    document.title = isNl ? 'Productie Praktijkvoorbeelden | Farvex AI' : 'Production Case Studies | Farvex AI';
  }, [isNl]);

  return (
    <>
      <section className="relative overflow-hidden bg-obsidian-grid border-b border-[var(--border-subtle)] py-16 lg:py-24">
        <div className="pointer-events-none absolute inset-0" style={{ background: 'var(--glow-emerald)' }} aria-hidden="true" />
        <div className="relative max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 space-y-12">
          <div className="max-w-3xl space-y-4">
            <Badge tone="lime" dot>
              {isNl ? 'PRODUCTIEVERKEER GEMETEN' : 'VERIFIED PRODUCTION DEPLOYMENTS'}
            </Badge>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[var(--text-primary)] leading-[1.05]">
              {isNl ? 'Twee implementaties, gemeten in productie.' : 'Two enterprise deployments, measured end to end.'}
            </h1>
            <p className="text-lg text-[var(--text-secondary)] leading-relaxed">
              {isNl
                ? 'Vracht- en douaneverwerking in Rotterdam, btw-afstemming in Amsterdam — vóór en na uitrol.'
                : 'Freight and customs execution in Rotterdam; European VAT reconciliation across 400+ firms in Amsterdam.'}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href="#eurofreight"
                className="px-4 py-2 rounded-lg border border-[var(--border-medium)] bg-[var(--bg-surface)] text-sm font-semibold hover:border-[var(--border-strong)]"
              >
                01 · EuroFreight (Rotterdam)
              </a>
              <a
                href="#nexus"
                className="px-4 py-2 rounded-lg border border-[var(--border-medium)] bg-[var(--bg-surface)] text-sm font-semibold hover:border-[var(--border-strong)]"
              >
                02 · Nexus Corporate Finance (Amsterdam)
              </a>
            </div>
          </div>

          <dl className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            <div className="rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6">
              <dd className="font-display text-3xl sm:text-4xl font-extrabold text-[var(--emerald-text)]">
                <MetricCounter value={88} suffix="%" />
              </dd>
              <dt className="mt-2 text-xs sm:text-sm text-[var(--text-secondary)]">
                {isNl ? 'Minder tijd aan documenten' : 'Cut from document handling'}
              </dt>
            </div>
            <div className="rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6">
              <dd className="font-display text-3xl sm:text-4xl font-extrabold text-[var(--lime-text)] tnum">
                {isNl ? '€420.000' : '€420,000'}
              </dd>
              <dt className="mt-2 text-xs sm:text-sm text-[var(--text-secondary)]">
                {isNl ? 'Jaarlijks bespaarde loonkosten' : 'Annual labour cost recovered'}
              </dt>
            </div>
            <div className="rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6">
              <dd className="font-display text-3xl sm:text-4xl font-extrabold text-[var(--emerald-text)] tnum">
                {isNl ? '14.200' : '14,200'}
              </dd>
              <dt className="mt-2 text-xs sm:text-sm text-[var(--text-secondary)]">
                {isNl ? 'Teruggegeven uren per jaar' : 'Hours returned per year'}
              </dt>
            </div>
            <div className="rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6">
              <dd className="font-display text-3xl sm:text-4xl font-extrabold text-[var(--lime-text)]">
                <MetricCounter value={0} decimals={2} suffix="%" />
              </dd>
              <dt className="mt-2 text-xs sm:text-sm text-[var(--text-secondary)]">
                {isNl ? 'Opgelopen auditboetes' : 'Audit penalties incurred'}
              </dt>
            </div>
          </dl>
        </div>
      </section>

      {/* Case 1: EuroFreight */}
      <section className="py-20 border-b border-[var(--border-subtle)] scroll-mt-24" id="eurofreight">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 space-y-10">
          <SectionHeader
            tag="CASE 01 · ROTTERDAM LOGISTICS"
            title={
              isNl
                ? '12.000 vrachtbrieven per maand verwerkt zonder overtypen'
                : 'Customs & freight paperwork cleared and committed in 118 ms'
            }
            lead={
              isNl
                ? 'EuroFreight Logistics B.V. verwerkt 12.000 internationale vrachtbrieven per maand. Facturen wachtten tot 48 uur en het team draaide ~€35.000 per maand aan overwerk. Farvex valideert elke brief in 118 ms en boekt rechtstreeks in Exact Online.'
                : 'EuroFreight Logistics B.V. processes 12,000 international shipping bills monthly. Invoices used to queue up to 48 hours and cost ~€35,000/month in overtime. Farvex parses, verifies IBANs, and posts into Exact Online in 118 ms.'
            }
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 space-y-6">
              <SpotlightCard featured>
                <dl className="p-6 grid grid-cols-2 gap-6">
                  <div>
                    <dt className="font-mono text-xs text-[var(--text-muted)]">{isNl ? 'Mediaan' : 'Median speed'}</dt>
                    <dd className="font-display text-3xl font-extrabold text-[var(--emerald-text)] tnum">118 ms</dd>
                  </div>
                  <div>
                    <dt className="font-mono text-xs text-[var(--text-muted)]">{isNl ? 'Nauwkeurigheid' : 'Field accuracy'}</dt>
                    <dd className="font-display text-3xl font-extrabold text-[var(--lime-text)] tnum">99.98%</dd>
                  </div>
                  <div>
                    <dt className="font-mono text-xs text-[var(--text-muted)]">{isNl ? 'Maandvolume' : 'Bills / month'}</dt>
                    <dd className="font-display text-3xl font-extrabold text-[var(--text-primary)] tnum">
                      {isNl ? '12.000' : '12,000'}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono text-xs text-[var(--text-muted)]">{isNl ? 'Livegang' : 'Sprint to live'}</dt>
                    <dd className="font-display text-3xl font-extrabold text-[var(--text-primary)] tnum">
                      {isNl ? '3 wkn' : '3 wks'}
                    </dd>
                  </div>
                </dl>
              </SpotlightCard>

              <figure className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-4">
                <Quote className="w-6 h-6 text-[var(--emerald-text)]" />
                <blockquote className="text-base text-[var(--text-primary)] leading-relaxed">
                  {isNl
                    ? '“Farvex heeft onze backoffice opnieuw opgebouwd. Werk waar acht medewerkers twee dagen over deden, staat nu in Exact Online voordat het schip is aangemeerd.”'
                    : '“Farvex rebuilt our back office. Work that took eight full-time staff two days to clear is now posted to Exact Online before the ship has finished docking.”'}
                </blockquote>
                <figcaption className="text-sm">
                  <strong className="text-[var(--text-primary)] block">Jan-Willem de Boer</strong>
                  <span className="text-[var(--text-muted)]">VP of Operations, EuroFreight Logistics B.V.</span>
                </figcaption>
              </figure>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-4">
                <Badge tone="bad">{isNl ? 'VOOR FARVEX' : 'BEFORE FARVEX'}</Badge>
                <ul className="space-y-3 text-sm text-[var(--text-secondary)]">
                  {(isNl
                    ? [
                        'Acht medewerkers werkten twee dagen per batch.',
                        'Facturen bleven tot 48 uur ongeopend.',
                        'Circa €35.000/mnd aan overwerk om volume bij te benen.',
                        'Typefouten in btw- en IBAN-velden blokkeerden betalingen.',
                      ]
                    : [
                        'Eight full-time staff spent two days clearing every batch.',
                        'Invoices sat up to 48 hours before opening.',
                        'Roughly €35,000/month spent on overtime alone.',
                        'Mistyped VAT and IBAN values stalled payouts.',
                      ]
                  ).map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <X className="w-4 h-4 text-[var(--status-bad)] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface-2)] p-6 space-y-4 flex flex-col justify-between">
                <div className="space-y-4">
                  <Badge tone="emerald">{isNl ? 'NA FARVEX' : 'RUNNING ON FARVEX'}</Badge>
                  <ul className="space-y-3 text-sm text-[var(--text-primary)]">
                    {(isNl
                      ? [
                          'Elke vrachtbrief in 118 ms verwerkt, 24/7.',
                          'IBAN gecontroleerd tegen Nederlandse bankchecksum.',
                          'Directe boeking in Exact Online met volledig auditlog.',
                          'Medewerkers behandelen alleen echte uitzonderingen.',
                        ]
                      : [
                          'Every shipping bill parsed and validated in 118 ms, 24/7.',
                          'IBANs verified against the Dutch bank checksum before posting.',
                          'Cleared records commit directly to Exact Online with audit trail.',
                          'Staff focus solely on unresolved exceptions.',
                        ]
                    ).map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <Check className="w-4 h-4 text-[var(--emerald-text)] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <ButtonLink to="/book" variant="outline" size="sm" fullWidth>
                  {isNl ? 'Vraag een vergelijkbare scope' : 'Scope a similar pipeline'}
                </ButtonLink>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Case 2: Nexus Corporate Finance */}
      <section className="py-20 bg-[var(--bg-surface)] border-b border-[var(--border-subtle)] scroll-mt-24" id="nexus">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 space-y-10">
          <SectionHeader
            tag="CASE 02 · AMSTERDAM FINANCIAL SERVICES"
            title={
              isNl
                ? 'Btw-afstemming en IBAN-controles over 400+ klantbedrijven'
                : 'European VAT reconciliation & IBAN verification across 400+ client firms'
            }
            lead={
              isNl
                ? 'Nexus Corporate Finance stemt Europese btw af voor ruim 400 middelgrote bedrijven. Agents valideren transacties binnen <140 ms in een EU-omgeving en hielpen de DNB-audit vlekkeloos te doorstaan.'
                : 'Nexus Corporate Finance reconciles European VAT for 400+ mid-market firms. Autonomous agents verify ledgers and Rabobank IBAN checksums in under 140 ms inside EU-only hosting, passing Dutch Central Bank audits with zero penalties.'
            }
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {(isNl
                ? [
                    ['01 · Transacties komen binnen', 'Grootboekexports en bankafschriften arriveren via API per klantomgeving.'],
                    ['02 · Btw-regels lopen', 'Elke regel wordt getoetst aan Europese btw-tarieven en verleggingsregels.'],
                    ['03 · IBAN gecontroleerd', 'Tegenpartijen worden gecontroleerd via Rabobank-check en bankchecksum.'],
                    ['04 · Uitzonderingen gemeld', 'Alleen afwijkingen gaan naar een beoordelaar; de rest boekt automatisch.'],
                  ]
                : [
                    ['01 · Ledgers arrive', 'Accounting exports and bank statements stream via API from each client entity.'],
                    ['02 · VAT policy engine', 'Every line matches applicable EU VAT rates and reverse-charge directives.'],
                    ['03 · IBAN verification', 'Counterparty accounts validate against Rabobank checks prior to approval.'],
                    ['04 · Exception routing', 'Unreconciled edge cases route to reviewers; clean matches commit & log.'],
                  ]
              ).map(([title, body]) => (
                <SpotlightCard key={title}>
                  <div className="p-6 space-y-2">
                    <h3 className="font-display font-bold text-base text-[var(--emerald-text)]">{title}</h3>
                    <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{body}</p>
                  </div>
                </SpotlightCard>
              ))}
            </div>

            <div className="lg:col-span-5 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-void)] p-6 sm:p-8 flex flex-col justify-between space-y-6">
              <dl className="grid grid-cols-2 gap-5 pb-6 border-b border-[var(--border-subtle)]">
                <div>
                  <dt className="font-mono text-xs text-[var(--text-muted)]">{isNl ? 'Klantbedrijven' : 'Client firms'}</dt>
                  <dd className="font-display text-3xl font-extrabold text-[var(--emerald-text)] tnum">400+</dd>
                </div>
                <div>
                  <dt className="font-mono text-xs text-[var(--text-muted)]">{isNl ? 'EU-residentie' : 'EU-hosted'}</dt>
                  <dd className="font-display text-3xl font-extrabold text-[var(--lime-text)] tnum">100%</dd>
                </div>
                <div>
                  <dt className="font-mono text-xs text-[var(--text-muted)]">{isNl ? 'API-respons' : 'Mean latency'}</dt>
                  <dd className="font-display text-3xl font-extrabold text-[var(--text-primary)] tnum">&lt;140 ms</dd>
                </div>
                <div>
                  <dt className="font-mono text-xs text-[var(--text-muted)]">{isNl ? 'Auditboetes' : 'Penalties'}</dt>
                  <dd className="font-display text-3xl font-extrabold text-[var(--emerald-text)] tnum">0</dd>
                </div>
              </dl>

              <figure className="space-y-3">
                <blockquote className="text-sm sm:text-base text-[var(--text-primary)] leading-relaxed">
                  {isNl
                    ? '“De compliance-garanties, en het feit dat er niets de EU verlaat, hebben ons zonder problemen door de audit van De Nederlandsche Bank geholpen.”'
                    : '“The compliance guarantees, and the fact that nothing leaves the EU, are what carried us smoothly through the Dutch Central Bank audit.”'}
                </blockquote>
                <figcaption className="text-xs sm:text-sm">
                  <strong className="text-[var(--text-primary)] block">Marloes van der Meer</strong>
                  <span className="text-[var(--text-muted)]">Chief Risk Officer, Nexus Corporate Finance</span>
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </section>

      <CtaBanner
        title={isNl ? 'Wilt u vergelijkbare productiecijfers voor uw team?' : 'Want verified numbers like these for your operation?'}
        lead={
          isNl
            ? 'Plan 45 minuten met een systems engineer om uw volumes en systemen door te rekenen.'
            : 'Spend 45 minutes with a systems engineer mapping your volumes, error costs, and ERP targets.'
        }
        primaryLabel={isNl ? 'Plan Technische Briefing' : 'Request Engineering Briefing'}
        primaryTo="/book"
        secondaryLabel={isNl ? 'Bekijk alle zes systemen' : 'Explore the 6 systems'}
        secondaryTo="/solutions"
      />
    </>
  );
}
