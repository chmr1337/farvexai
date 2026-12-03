import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SITE_INFO } from '../data/siteData';
import { Badge, Button, ButtonLink, SectionHeader } from '../components/ui/Primitives';

export function PrivacyPage() {
  const { lang } = useApp();
  const isNl = lang === 'nl';

  useEffect(() => {
    document.title = isNl ? 'Privacy en Gegevensbescherming | Farvex AI' : 'Privacy & Data Protection | Farvex AI';
  }, [isNl]);

  return (
    <section className="py-16 lg:py-24">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 space-y-12">
        <div className="max-w-3xl space-y-4">
          <Badge tone="emerald">GDPR / AVG · EU AI ACT</Badge>
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-[var(--text-primary)]">
            {isNl ? 'Privacy en gegevensbescherming' : 'Privacy and data protection'}
          </h1>
          <p className="text-lg text-[var(--text-secondary)]">
            {isNl
              ? 'Farvex AI houdt zich aan de Europese Algemene verordening gegevensbescherming (AVG / GDPR), de Europese AI Act en de Nederlandse Telecommunicatiewet.'
              : 'Farvex AI complies with the European General Data Protection Regulation (GDPR / AVG), the European AI Act, and the Dutch Telecommunications Act.'}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <aside className="lg:col-span-4">
            <nav className="sticky top-24 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-3">
              <p className="font-mono text-xs uppercase tracking-wider text-[var(--emerald-text)]">
                {isNl ? 'Op deze pagina' : 'On this page'}
              </p>
              <ol className="space-y-2 text-sm text-[var(--text-secondary)]">
                <li><a href="#controller" className="hover:text-[var(--emerald-text)]">{isNl ? '1. Verwerkingsverantwoordelijke' : '1. Data controller'}</a></li>
                <li><a href="#principles" className="hover:text-[var(--emerald-text)]">{isNl ? '2. Verwerkingsbeginselen' : '2. How we process data'}</a></li>
                <li><a href="#no-training" className="hover:text-[var(--emerald-text)]">{isNl ? '3. Garantie: niet trainen' : '3. Zero training guarantee'}</a></li>
                <li><a href="#legal-basis" className="hover:text-[var(--emerald-text)]">{isNl ? '4. Grondslagen (AVG art. 6)' : '4. Legal bases (GDPR Art. 6)'}</a></li>
                <li><a href="#rights" className="hover:text-[var(--emerald-text)]">{isNl ? '5. Wettelijke rechten (Art. 15–22)' : '5. Statutory rights (Art. 15–22)'}</a></li>
                <li><a href="#authority" className="hover:text-[var(--emerald-text)]">{isNl ? '6. Toezichthouder' : '6. Supervisory authority'}</a></li>
              </ol>
            </nav>
          </aside>

          <article className="lg:col-span-8 space-y-10 text-[var(--text-secondary)] leading-relaxed">
            <section id="controller" className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8 space-y-4">
              <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
                {isNl ? 'Wie de verwerkingsverantwoordelijke is (AVG art. 13 & 14)' : 'Who the data controller is (GDPR Art. 13 & 14)'}
              </h2>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm pt-2">
                <div><dt className="font-mono text-xs text-[var(--text-muted)]">{isNl ? 'Rechtspersoon' : 'Legal entity'}</dt><dd className="text-[var(--text-primary)] font-semibold">Farvex AI</dd></div>
                <div><dt className="font-mono text-xs text-[var(--text-muted)]">KvK (Rotterdam)</dt><dd className="text-[var(--text-primary)] font-mono">{SITE_INFO.kvk}</dd></div>
                <div><dt className="font-mono text-xs text-[var(--text-muted)]">BTW / VAT</dt><dd className="text-[var(--text-primary)] font-mono">{SITE_INFO.btw}</dd></div>
                <div><dt className="font-mono text-xs text-[var(--text-muted)]">{isNl ? 'Vestiging' : 'Official seat'}</dt><dd className="text-[var(--text-primary)]">{SITE_INFO.location[lang]}</dd></div>
                <div className="sm:col-span-2"><dt className="font-mono text-xs text-[var(--text-muted)]">Data Protection Officer (DPO / FG)</dt><dd className="space-x-4"><a href={`mailto:${SITE_INFO.privacyEmail}`} className="text-[var(--emerald-text)] hover:underline">{SITE_INFO.privacyEmail}</a><a href={`mailto:${SITE_INFO.email}`} className="text-[var(--emerald-text)] hover:underline">{SITE_INFO.email}</a></dd></div>
              </dl>
            </section>

            <section id="principles" className="space-y-3">
              <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
                {isNl ? 'Hoe wij gegevens verwerken' : 'How we process data'}
              </h2>
              <p>
                {isNl
                  ? 'Farvex AI verwerkt bedrijfsgegevens volgens de beginselen van doelbinding, dataminimalisatie en soevereine Europese dataopslag. Wij treden uitsluitend op als Verwerker (Data Processor) voor zakelijke klanten en als Verwerkingsverantwoordelijke (Data Controller) voor onze directe klantvragen en website-interacties.'
                  : 'Farvex AI processes enterprise data under the principles of purpose limitation, data minimisation, and sovereign European data residency. We act strictly as a Data Processor (Verwerker) for enterprise clients and as a Data Controller (Verwerkingsverantwoordelijke) solely for direct customer inquiries and website interactions.'}
              </p>
            </section>

            <section id="no-training" className="rounded-2xl border border-[var(--border-strong)] bg-[var(--emerald-wash)] p-6 sm:p-8 space-y-3">
              <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
                {isNl ? 'Onze garantie: niet trainen op klantgegevens' : 'Our guarantee: no training on client data'}
              </h2>
              <p className="text-[var(--text-primary)]">
                {isNl
                  ? 'Wij geven een juridisch bindende garantie dat klantgegevens, uitgelezen OCR-documenten, financiële grootboeken en API-payloads NOOIT worden gebruikt om publieke AI-modellen of AI-modellen van derden te trainen, te finetunen of te kalibreren. Alle neurale inferentie is vluchtig of opgeslagen binnen toegewijde soevereine client-VPC’s of on-premise hardware.'
                  : 'We provide a legally binding guarantee that client data, parsed OCR documents, financial ledgers, and API payloads are NEVER used to train, fine-tune, or calibrate public or third-party AI models. All neural inference is ephemeral or strictly isolated inside dedicated sovereign client VPCs or on-premise hardware.'}
              </p>
              <Link to="/security" className="inline-block text-sm font-semibold text-[var(--emerald-text)] hover:underline">
                {isNl ? 'Bekijk de technische maatregelen →' : 'Inspect technical security controls →'}
              </Link>
            </section>

            <section id="legal-basis" className="space-y-3">
              <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
                {isNl ? 'Grondslagen voor verwerking (AVG art. 6)' : 'Lawful bases (GDPR Art. 6)'}
              </h2>
              <ul className="list-disc pl-5 space-y-2">
                <li>
                  <strong className="text-[var(--text-primary)]">Art. 6(1)(b):</strong>{' '}
                  {isNl
                    ? 'Uitvoering van overeenkomsten: bedrijfsnamen, zakelijke e-mails, facturatie en systeemtelemetrie voor oplevering.'
                    : 'Contractual execution: enterprise names, work emails, billing details, and telemetry required to deploy pipelines.'}
                </li>
                <li>
                  <strong className="text-[var(--text-primary)]">Art. 6(1)(f):</strong>{' '}
                  {isNl
                    ? 'Gerechtvaardigd belang: cyberveiligheid, DDoS-preventie, misbruikdetectie en uptime-SLA’s.'
                    : 'Legitimate interests: maintaining cybersecurity, preventing DDoS/fraudulent API abuse, and meeting uptime SLAs.'}
                </li>
                <li>
                  <strong className="text-[var(--text-primary)]">Art. 6(1)(a):</strong>{' '}
                  {isNl
                    ? 'Uitdrukkelijke toestemming: inplannen van consultaties en optionele prestatiemeting.'
                    : 'Explicit consent: scheduling consultations and optional anonymous performance analytics.'}
                </li>
              </ul>
            </section>

            <section id="rights" className="space-y-3">
              <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
                {isNl ? 'Uw wettelijke rechten (AVG art. 15–22)' : 'Your statutory rights (GDPR Articles 15–22)'}
              </h2>
              <p>
                {isNl
                  ? 'U hebt recht op inzage, rectificatie, onmiddellijke wissing (“recht op vergetelheid”, art. 17), beperking van verwerking, overdraagbaarheid en bezwaar tegen geautomatiseerde besluitvorming. Verzoeken naar farvexai@gmail.com worden binnen 30 dagen kosteloos afgehandeld.'
                  : 'You hold rights of access, rectification, erasure (“Right to be Forgotten”, Art. 17), restriction, data portability, and objection. Requests sent to farvexai@gmail.com are fulfilled free of charge within 30 days.'}
              </p>
            </section>

            <section id="authority" className="space-y-3">
              <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
                {isNl ? 'Toezichthouder' : 'Supervisory authority'}
              </h2>
              <p>
                {isNl ? 'Autoriteit Persoonsgegevens: ' : 'Dutch Data Protection Authority (Autoriteit Persoonsgegevens): '}
                <a href="https://autoriteitpersoonsgegevens.nl" target="_blank" rel="noopener noreferrer" className="text-[var(--emerald-text)] hover:underline">
                  autoriteitpersoonsgegevens.nl
                </a>
              </p>
            </section>
          </article>
        </div>
      </div>
    </section>
  );
}

export function TermsPage() {
  const { lang } = useApp();
  const isNl = lang === 'nl';

  useEffect(() => {
    document.title = isNl ? 'Algemene Voorwaarden | Farvex AI' : 'Terms of Service | Farvex AI';
  }, [isNl]);

  const sections = isNl
    ? [
        ['1. Toepasselijkheid en reikwijdte', `Deze algemene voorwaarden gelden voor alle offertes, SLA’s en engineeringcontracten van Farvex AI (KvK ${SITE_INFO.kvk}). Afwijkingen gelden alleen indien schriftelijk bevestigd.`],
        ['2. Dienstverlening en pilot-MVP’s', 'Farvex AI levert productiewaardige AI-oplossingen in vaste fasen: Architecture Scoping, MVP Sprint (2 tot 4 weken) en Production Cluster Deployment. Prestatienormen worden per Statement of Work (SOW) vastgelegd.'],
        ['3. Intellectuele-eigendomsrechten', 'De klant behoudt volledige eigendom van eigen gegevens, fine-tuned gewichten, maatwerkschema’s en bedrijfsprocessen. Farvex AI behoudt eigendom van zijn fundamentele orchestratiebibliotheken en runtime-engines.'],
        ['4. Service Level Agreement (SLA)', 'Enterprise Production-niveaus omvatten een gegarandeerde beschikbaarheid van 99,9%, standaard API-responstijden onder 120 ms en 24/7 autonome circuit-breaker-failoverbewaking.'],
        ['5. Toepasselijk recht en geschillen', 'Op alle overeenkomsten is uitsluitend Nederlands recht van toepassing. Geschillen worden voorgelegd aan de bevoegde rechter van de Rechtbank Rotterdam.'],
      ]
    : [
        ['1. Applicability and scope', `These General Terms and Conditions apply to all proposals, SLAs, and engineering contracts with Farvex AI (KvK ${SITE_INFO.kvk}, Vlaardingen). Deviations require written confirmation.`],
        ['2. Delivery and pilot MVPs', 'Farvex AI delivers production AI deployments in structured phases: Architecture Scoping, MVP Sprint (2 to 4 weeks), and Production Cluster Deployment, governed by client SOWs.'],
        ['3. Intellectual property rights', 'Clients retain full unrestricted ownership of proprietary data, fine-tuned weights, custom schemas, and bespoke business workflows. Farvex AI retains ownership of core orchestration libraries and runtime substrates.'],
        ['4. SLA & availability commitment', 'Enterprise Production tiers include a guaranteed 99.9% uptime commitment, sub-120ms standard API response times, and 24/7 circuit-breaker failover monitoring.'],
        ['5. Governing law & jurisdiction', 'All agreements are governed exclusively by the laws of The Netherlands. Disputes fall exclusively under the District Court of Rotterdam (Rechtbank Rotterdam).'],
      ];

  return (
    <section className="py-16 lg:py-24">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 space-y-12 max-w-4xl">
        <div className="space-y-4">
          <Badge tone="emerald">ALGEMENE VOORWAARDEN · KVK {SITE_INFO.kvk}</Badge>
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-[var(--text-primary)]">
            {isNl ? 'Algemene voorwaarden' : 'Terms of service'}
          </h1>
          <p className="text-lg text-[var(--text-secondary)]">
            {isNl
              ? 'Voorwaarden voor commerciële voorstellen, MVP-implementaties en enterprise-productiecontracten met Farvex AI.'
              : 'Commercial terms governing proposals, MVP sprints, and production enterprise deployments with Farvex AI.'}
          </p>
        </div>

        <div className="space-y-6">
          {sections.map(([title, body]) => (
            <div key={title} className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8 space-y-2.5">
              <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">{title}</h2>
              <p className="text-[var(--text-secondary)] leading-relaxed">{body}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-3 pt-4">
          <ButtonLink to="/privacy" variant="outline" size="md">{isNl ? 'Privacyverklaring' : 'Privacy Policy'}</ButtonLink>
          <ButtonLink to="/cookies" variant="outline" size="md">{isNl ? 'Cookiebeleid' : 'Cookie Policy'}</ButtonLink>
          <ButtonLink to="/security" variant="outline" size="md">{isNl ? 'Beveiliging' : 'Security Controls'}</ButtonLink>
        </div>
      </div>
    </section>
  );
}

export function CookiesPage() {
  const { lang, telemetryEnabled, saveConsent } = useApp();
  const isNl = lang === 'nl';
  const [checked, setChecked] = useState(telemetryEnabled);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    setChecked(telemetryEnabled);
  }, [telemetryEnabled]);

  useEffect(() => {
    document.title = isNl ? 'Cookies & Lokale Opslag | Farvex AI' : 'Cookies & Local Storage | Farvex AI';
  }, [isNl]);

  function handleSave() {
    saveConsent(checked ? 'all' : 'essential');
    setSavedMsg(
      checked
        ? isNl
          ? 'Opgeslagen. Prestatiemeting staat aan.'
          : 'Saved. Anonymous performance measurement is enabled.'
        : isNl
        ? 'Opgeslagen. Alleen noodzakelijke opslag actief.'
        : 'Saved. Strictly essential storage only.'
    );
  }

  const rows = [
    ['farvex_theme_v2', isNl ? 'Uw themaweergave (dark of light).' : 'Appearance selection (dark or light).', isNl ? 'Functioneel' : 'Functional'],
    ['farvex_lang', isNl ? 'Uw taalkeuze (EN of NL).' : 'Language choice (EN or NL).', isNl ? 'Functioneel' : 'Functional'],
    ['farvex_cookie_consent', isNl ? 'Uw keuze op de cookiemelding (all / essential).' : 'Cookie notice choice (all / essential).', isNl ? 'Toestemming' : 'Consent'],
    ['farvex_cookie_telemetry', isNl ? 'Toestemming voor anonieme prestatiemeting.' : 'Anonymous performance telemetry flag.', isNl ? 'Toestemming' : 'Consent'],
  ];

  return (
    <section className="py-16 lg:py-24">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 space-y-12 max-w-4xl">
        <div className="space-y-4">
          <Badge tone="emerald">ART. 11.7A TELECOMMUNICATIEWET</Badge>
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-[var(--text-primary)]">
            {isNl ? 'Cookies en lokale opslag' : 'Cookies and local storage'}
          </h1>
          <p className="text-lg text-[var(--text-secondary)]">
            {isNl
              ? 'Wat Farvex lokaal in uw browser bewaart, waarom het daar staat en hoe u dit aanpast.'
              : 'Exactly what Farvex stores on your device, why it exists, and how to modify it.'}
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 sm:p-8 space-y-6">
          <SectionHeader
            title={isNl ? 'Uw voorkeuren' : 'Your storage choices'}
            lead={
              isNl
                ? 'Noodzakelijke opslag houdt taal en thema werkend. Telemetrie blijft uit totdat u deze aanzet.'
                : 'Essential storage preserves appearance and language. Telemetry stays off unless switched on.'
            }
            className="mb-2"
          />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-[var(--bg-void)] border border-[var(--border-subtle)]">
            <div>
              <h3 className="font-display font-bold text-base text-[var(--text-primary)]">
                {isNl ? 'Strikt noodzakelijke opslag' : 'Strictly necessary storage'}
              </h3>
              <p className="text-sm text-[var(--text-secondary)]">farvex_theme_v2, farvex_lang, farvex_cookie_consent</p>
            </div>
            <Badge tone="emerald">{isNl ? 'Altijd actief' : 'Always active'}</Badge>
          </div>

          <label className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-[var(--bg-void)] border border-[var(--border-subtle)] cursor-pointer">
            <div>
              <h3 className="font-display font-bold text-base text-[var(--text-primary)]">
                {isNl ? 'Anonieme prestatiemeting' : 'Anonymous performance measurement'}
              </h3>
              <p className="text-sm text-[var(--text-secondary)]">
                {isNl ? 'Geaggregeerde laadtijden zonder IP-opslag.' : 'Aggregate page timing telemetry without IP tracking.'}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={checked}
                onChange={(e) => setChecked(e.target.checked)}
                className="w-5 h-5 accent-[var(--emerald)] cursor-pointer"
              />
              <span className="font-mono text-xs text-[var(--emerald-text)]">{checked ? 'ON' : 'OFF'}</span>
            </div>
          </label>

          <div className="flex flex-wrap items-center gap-4">
            <Button onClick={handleSave} variant="primary" size="md">
              {isNl ? 'Voorkeuren opslaan' : 'Save preferences'}
            </Button>
            {savedMsg && (
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--status-ok)]">
                <CheckCircle2 className="w-4 h-4" />
                {savedMsg}
              </span>
            )}
          </div>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-2)]">
                <th className="py-3.5 px-5 font-mono text-xs uppercase text-[var(--text-muted)]">Key</th>
                <th className="py-3.5 px-5 font-mono text-xs uppercase text-[var(--text-muted)]">{isNl ? 'Doel' : 'Purpose'}</th>
                <th className="py-3.5 px-5 font-mono text-xs uppercase text-[var(--text-muted)]">{isNl ? 'Categorie' : 'Category'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {rows.map(([k, desc, cat]) => (
                <tr key={k}>
                  <td className="py-3.5 px-5 font-mono text-xs text-[var(--emerald-text)]">{k}</td>
                  <td className="py-3.5 px-5 text-[var(--text-secondary)]">{desc}</td>
                  <td className="py-3.5 px-5"><Badge tone="neutral">{cat}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
