import { useEffect, useState, type ReactNode } from 'react';
import '../styles/pages/legal.css';
import { useApp, useT } from '../context/AppContext';
import { SITE_INFO } from '../data/siteData';
import { Page } from '../site/Shell';
import { Closing, ARROW } from '../site/Closing';
import { usePageMeta } from '../site/usePageMeta';

/*
  /privacy, /terms and /cookies. One layout for the three: one document section (data-screen="free": a legal
  text is as long as it is, never cut to screens) that opens with the label, the title and the lead, then the
  contents list on the left, sticky on a wide screen. The legal wording is the old pages', unchanged.
*/

type Entry = { id: string; title: string; body: ReactNode; tone?: 'lit' };

function LegalDoc({ label, title, lead, entries, aside }: { label: string; title: string; lead: string; entries: Entry[]; aside?: ReactNode }) {
  const { t } = useT();
  return (
    <Page closing={<Closing />}>
      <section className="section legal-body" data-screen="free" aria-labelledby="legal-h">
        <div className="wrap">
          <div className="grid legal-head">
            <div className="span-8 stack-5">
              <p className="t-label legal-head__label">{label}</p>
              <h1 id="legal-h">{title}</h1>
              <p className="hero__lead">{lead}</p>
            </div>
          </div>
          <div className="grid">
            <nav className="span-3 legal-toc" aria-label={t('On this page', 'Op deze pagina')}>
              <p className="t-label">{t('On this page', 'Op deze pagina')}</p>
              <ol>
                {entries.map((e) => (
                  <li key={e.id}>
                    <a href={`#${e.id}`}>{e.title}</a>
                  </li>
                ))}
              </ol>
              {aside}
            </nav>
            <article className="span-8 start-5 legal-doc">
              {entries.map((e, i) => (
                <section key={e.id} id={e.id} className={`legal-doc__part${e.tone === 'lit' ? ' is-lit' : ''}`} aria-labelledby={`${e.id}-h`}>
                  <span className="legal-doc__num" aria-hidden="true">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <div className="legal-doc__text">
                    <h2 id={`${e.id}-h`}>{e.title}</h2>
                    {e.body}
                  </div>
                </section>
              ))}
            </article>
          </div>
        </div>
      </section>
    </Page>
  );
}

function OtherDocs({ current }: { current: 'privacy' | 'terms' | 'cookies' }) {
  const { t } = useT();
  const docs: Array<[string, string, string]> = [
    ['privacy', '/privacy', t('Privacy policy', 'Privacyverklaring')],
    ['terms', '/terms', t('Terms of service', 'Algemene voorwaarden')],
    ['cookies', '/cookies', t('Cookie policy', 'Cookiebeleid')],
    ['security', '/security', t('Security controls', 'Beveiliging')],
  ];
  return (
    <div className="legal-toc__more">
      <p className="t-label">{t('Related', 'Gerelateerd')}</p>
      <ul>
        {docs
          .filter(([id]) => id !== current)
          .map(([id, href, label]) => (
            <li key={id}>
              <a className="link" href={href}>
                {label} {ARROW}
              </a>
            </li>
          ))}
      </ul>
    </div>
  );
}

export function PrivacyPage() {
  const { lang, t } = useT();
  const isNl = lang === 'nl';
  usePageMeta(
    t('Privacy & Data Protection | Farvex AI', 'Privacy en Gegevensbescherming | Farvex AI'),
    t(
      'How Farvex AI handles personal data under the GDPR, the EU AI Act and the Dutch Telecommunications Act, and your rights.',
      'Hoe Farvex AI persoonsgegevens verwerkt onder de AVG, de Europese AI Act en de Telecommunicatiewet, en uw rechten.'
    ),
    '/privacy'
  );

  const entries: Entry[] = [
    {
      id: 'controller',
      title: isNl ? 'Wie de verwerkingsverantwoordelijke is (AVG art. 13 & 14)' : 'Who the data controller is (GDPR Art. 13 & 14)',
      body: (
        <dl className="legal-facts">
          <div>
            <dt>{isNl ? 'Rechtspersoon' : 'Legal entity'}</dt>
            <dd>Farvex AI</dd>
          </div>
          <div>
            <dt>KvK (Rotterdam)</dt>
            <dd className="mono">{SITE_INFO.kvk}</dd>
          </div>
          <div>
            <dt>BTW / VAT</dt>
            <dd className="mono">{SITE_INFO.btw}</dd>
          </div>
          <div>
            <dt>{isNl ? 'Vestiging' : 'Official seat'}</dt>
            <dd>{SITE_INFO.location[lang]}</dd>
          </div>
          <div className="legal-facts__wide">
            <dt>Data Protection Officer (DPO / FG)</dt>
            <dd>
              <a className="link" href={`mailto:${SITE_INFO.privacyEmail}`}>
                {SITE_INFO.privacyEmail}
              </a>
              {SITE_INFO.email !== SITE_INFO.privacyEmail && (
                <>
                  {' · '}
                  <a className="link" href={`mailto:${SITE_INFO.email}`}>
                    {SITE_INFO.email}
                  </a>
                </>
              )}
            </dd>
          </div>
        </dl>
      ),
    },
    {
      id: 'principles',
      title: isNl ? 'Hoe wij gegevens verwerken' : 'How we process data',
      body: (
        <p>
          {isNl
            ? 'Farvex AI verwerkt bedrijfsgegevens volgens de beginselen van doelbinding, dataminimalisatie en soevereine Europese dataopslag. Wij treden uitsluitend op als Verwerker (Data Processor) voor zakelijke klanten en als Verwerkingsverantwoordelijke (Data Controller) voor onze directe klantvragen en website-interacties.'
            : 'Farvex AI processes enterprise data under the principles of purpose limitation, data minimisation, and sovereign European data residency. We act strictly as a Data Processor (Verwerker) for enterprise clients and as a Data Controller (Verwerkingsverantwoordelijke) solely for direct customer inquiries and website interactions.'}
        </p>
      ),
    },
    {
      id: 'no-training',
      tone: 'lit',
      title: isNl ? 'Onze garantie: niet trainen op klantgegevens' : 'Our guarantee: no training on client data',
      body: (
        <>
          <p>
            {isNl
              ? 'Wij geven een juridisch bindende garantie dat klantgegevens, uitgelezen OCR-documenten, financiële grootboeken en API-payloads NOOIT worden gebruikt om publieke AI-modellen of AI-modellen van derden te trainen, te finetunen of te kalibreren. Alle neurale inferentie is vluchtig of opgeslagen binnen toegewijde soevereine client-VPC’s of on-premise hardware.'
              : 'We provide a legally binding guarantee that client data, parsed OCR documents, financial ledgers, and API payloads are NEVER used to train, fine-tune, or calibrate public or third-party AI models. All neural inference is ephemeral or strictly isolated inside dedicated sovereign client VPCs or on-premise hardware.'}
          </p>
          <a className="link" href="/security">
            {isNl ? 'Bekijk de technische maatregelen' : 'Inspect technical security controls'} {ARROW}
          </a>
        </>
      ),
    },
    {
      id: 'legal-basis',
      title: isNl ? 'Grondslagen voor verwerking (AVG art. 6)' : 'Lawful bases (GDPR Art. 6)',
      body: (
        <ul className="legal-list">
          <li>
            <b>Art. 6(1)(b)</b>
            <span>
              {isNl
                ? 'Uitvoering van overeenkomsten: bedrijfsnamen, zakelijke e-mails, facturatie en systeemtelemetrie voor oplevering.'
                : 'Contractual execution: enterprise names, work emails, billing details, and telemetry required to deploy pipelines.'}
            </span>
          </li>
          <li>
            <b>Art. 6(1)(f)</b>
            <span>
              {isNl
                ? 'Gerechtvaardigd belang: cyberveiligheid, DDoS-preventie, misbruikdetectie en uptime-SLA’s.'
                : 'Legitimate interests: maintaining cybersecurity, preventing DDoS/fraudulent API abuse, and meeting uptime SLAs.'}
            </span>
          </li>
          <li>
            <b>Art. 6(1)(a)</b>
            <span>
              {isNl
                ? 'Uitdrukkelijke toestemming: inplannen van consultaties en optionele prestatiemeting.'
                : 'Explicit consent: scheduling consultations and optional anonymous performance analytics.'}
            </span>
          </li>
        </ul>
      ),
    },
    {
      id: 'rights',
      title: isNl ? 'Uw wettelijke rechten (AVG art. 15–22)' : 'Your statutory rights (GDPR Articles 15–22)',
      body: (
        <p>
          {isNl
            ? 'U hebt recht op inzage, rectificatie, onmiddellijke wissing (“recht op vergetelheid”, art. 17), beperking van verwerking, overdraagbaarheid en bezwaar tegen geautomatiseerde besluitvorming. Verzoeken naar farvexai@gmail.com worden binnen 30 dagen kosteloos afgehandeld.'
            : 'You hold rights of access, rectification, erasure (“Right to be Forgotten”, Art. 17), restriction, data portability, and objection. Requests sent to farvexai@gmail.com are fulfilled free of charge within 30 days.'}
        </p>
      ),
    },
    {
      id: 'authority',
      title: isNl ? 'Toezichthouder' : 'Supervisory authority',
      body: (
        <p>
          {isNl ? 'Autoriteit Persoonsgegevens: ' : 'Dutch Data Protection Authority (Autoriteit Persoonsgegevens): '}
          <a className="link" href="https://autoriteitpersoonsgegevens.nl" target="_blank" rel="noopener noreferrer">
            autoriteitpersoonsgegevens.nl
          </a>
        </p>
      ),
    },
  ];

  return (
    <LegalDoc
      label="GDPR / AVG · EU AI Act"
      title={isNl ? 'Privacy en gegevensbescherming' : 'Privacy and data protection'}
      lead={
        isNl
          ? 'Farvex AI houdt zich aan de Europese Algemene verordening gegevensbescherming (AVG / GDPR), de Europese AI Act en de Nederlandse Telecommunicatiewet.'
          : 'Farvex AI complies with the European General Data Protection Regulation (GDPR / AVG), the European AI Act, and the Dutch Telecommunications Act.'
      }
      entries={entries}
      aside={<OtherDocs current="privacy" />}
    />
  );
}

export function TermsPage() {
  const { lang, t } = useT();
  const isNl = lang === 'nl';
  usePageMeta(
    t('Terms of Service | Farvex AI', 'Algemene Voorwaarden | Farvex AI'),
    t(
      'The commercial terms for proposals, MVP sprints and production deployments with Farvex AI.',
      'De voorwaarden voor voorstellen, MVP-sprints en productie-implementaties met Farvex AI.'
    ),
    '/terms'
  );

  const sections: Array<[string, string, string]> = isNl
    ? [
        ['applicability', 'Toepasselijkheid en reikwijdte', `Deze algemene voorwaarden gelden voor alle offertes, SLA’s en engineeringcontracten van Farvex AI (KvK ${SITE_INFO.kvk}). Afwijkingen gelden alleen indien schriftelijk bevestigd.`],
        ['delivery', 'Dienstverlening en pilot-MVP’s', 'Farvex AI levert productiewaardige AI-oplossingen in vaste fasen: Architecture Scoping, MVP Sprint (2 tot 4 weken) en Production Cluster Deployment. Prestatienormen worden per Statement of Work (SOW) vastgelegd.'],
        ['ip', 'Intellectuele-eigendomsrechten', 'De klant behoudt volledige eigendom van eigen gegevens, fine-tuned gewichten, maatwerkschema’s en bedrijfsprocessen. Farvex AI behoudt eigendom van zijn fundamentele orchestratiebibliotheken en runtime-engines.'],
        ['sla', 'Service Level Agreement (SLA)', 'Enterprise Production-niveaus omvatten een gegarandeerde beschikbaarheid van 99,9%, standaard API-responstijden onder 120 ms en 24/7 autonome circuit-breaker-failoverbewaking.'],
        ['law', 'Toepasselijk recht en geschillen', 'Op alle overeenkomsten is uitsluitend Nederlands recht van toepassing. Geschillen worden voorgelegd aan de bevoegde rechter van de Rechtbank Rotterdam.'],
      ]
    : [
        ['applicability', 'Applicability and scope', `These General Terms and Conditions apply to all proposals, SLAs, and engineering contracts with Farvex AI (KvK ${SITE_INFO.kvk}, Vlaardingen). Deviations require written confirmation.`],
        ['delivery', 'Delivery and pilot MVPs', 'Farvex AI delivers production AI deployments in structured phases: Architecture Scoping, MVP Sprint (2 to 4 weeks), and Production Cluster Deployment, governed by client SOWs.'],
        ['ip', 'Intellectual property rights', 'Clients retain full unrestricted ownership of proprietary data, fine-tuned weights, custom schemas, and bespoke business workflows. Farvex AI retains ownership of core orchestration libraries and runtime substrates.'],
        ['sla', 'SLA & availability commitment', 'Enterprise Production tiers include a guaranteed 99.9% uptime commitment, sub-120ms standard API response times, and 24/7 circuit-breaker failover monitoring.'],
        ['law', 'Governing law & jurisdiction', 'All agreements are governed exclusively by the laws of The Netherlands. Disputes fall exclusively under the District Court of Rotterdam (Rechtbank Rotterdam).'],
      ];

  return (
    <LegalDoc
      label={`${isNl ? 'Algemene voorwaarden' : 'Terms and conditions'} · KvK ${SITE_INFO.kvk}`}
      title={isNl ? 'Algemene voorwaarden' : 'Terms of service'}
      lead={
        isNl
          ? 'Voorwaarden voor commerciële voorstellen, MVP-implementaties en enterprise-productiecontracten met Farvex AI.'
          : 'Commercial terms governing proposals, MVP sprints, and production enterprise deployments with Farvex AI.'
      }
      entries={sections.map(([id, title, body]) => ({ id, title, body: <p>{body}</p> }))}
      aside={<OtherDocs current="terms" />}
    />
  );
}

export function CookiesPage() {
  const { telemetryEnabled, saveConsent } = useApp();
  const { lang, t } = useT();
  const isNl = lang === 'nl';
  const [checked, setChecked] = useState(telemetryEnabled);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  usePageMeta(
    t('Cookies & Local Storage | Farvex AI', 'Cookies & Lokale Opslag | Farvex AI'),
    t(
      'What Farvex stores in your browser, why it is there and how to change it.',
      'Wat Farvex in uw browser bewaart, waarom het daar staat en hoe u dit aanpast.'
    ),
    '/cookies'
  );

  useEffect(() => {
    setChecked(telemetryEnabled);
  }, [telemetryEnabled]);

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
    ['farvex_theme_v2', isNl ? 'Weergave van het beheerdashboard (donker of licht).' : 'Admin dashboard appearance (dark or light).', isNl ? 'Functioneel' : 'Functional'],
    ['farvex_lang', isNl ? 'Uw taalkeuze (EN of NL).' : 'Language choice (EN or NL).', isNl ? 'Functioneel' : 'Functional'],
    ['farvex_cookie_consent', isNl ? 'Uw keuze op de cookiemelding (all / essential).' : 'Cookie notice choice (all / essential).', isNl ? 'Toestemming' : 'Consent'],
    ['farvex_cookie_telemetry', isNl ? 'Toestemming voor anonieme prestatiemeting.' : 'Anonymous performance telemetry flag.', isNl ? 'Toestemming' : 'Consent'],
  ];

  const entries: Entry[] = [
    {
      id: 'choices',
      title: isNl ? 'Uw voorkeuren' : 'Your storage choices',
      body: (
        <>
          <p>
            {isNl
              ? 'Noodzakelijke opslag houdt taal en thema werkend. Telemetrie blijft uit totdat u deze aanzet.'
              : 'Essential storage preserves appearance and language. Telemetry stays off unless switched on.'}
          </p>
          <div className="legal-prefs">
            <div className="legal-prefs__row">
              <div>
                <h3>{isNl ? 'Strikt noodzakelijke opslag' : 'Strictly necessary storage'}</h3>
                <p className="muted mono">farvex_theme_v2, farvex_lang, farvex_cookie_consent</p>
              </div>
              <span className="legal-pill is-on">{isNl ? 'Altijd actief' : 'Always active'}</span>
            </div>
            <label className="legal-prefs__row is-toggle">
              <div>
                <h3>{isNl ? 'Anonieme prestatiemeting' : 'Anonymous performance measurement'}</h3>
                <p className="muted">{isNl ? 'Geaggregeerde laadtijden zonder IP-opslag.' : 'Aggregate page timing telemetry without IP tracking.'}</p>
              </div>
              <span className="legal-switch">
                <input type="checkbox" role="switch" checked={checked} onChange={(e) => setChecked(e.target.checked)} />
                <span className="legal-switch__track" aria-hidden="true" />
                <span className="legal-switch__word">{checked ? (isNl ? 'Aan' : 'On') : isNl ? 'Uit' : 'Off'}</span>
              </span>
            </label>
          </div>
          <div className="btn-row legal-prefs__save">
            <button type="button" className="btn btn--primary" onClick={handleSave}>
              {isNl ? 'Voorkeuren opslaan' : 'Save preferences'}
            </button>
            <p className="muted" aria-live="polite">
              {savedMsg}
            </p>
          </div>
        </>
      ),
    },
    {
      id: 'stored',
      title: isNl ? 'Wat er in uw browser staat' : 'What sits in your browser',
      body: (
        <div className="legal-table" role="table" aria-label={isNl ? 'Opgeslagen sleutels' : 'Stored keys'}>
          <div className="legal-table__row legal-table__head" role="row">
            <span role="columnheader">{isNl ? 'Sleutel' : 'Key'}</span>
            <span role="columnheader">{isNl ? 'Doel' : 'Purpose'}</span>
            <span role="columnheader">{isNl ? 'Categorie' : 'Category'}</span>
          </div>
          {rows.map(([k, desc, cat]) => (
            <div className="legal-table__row" role="row" key={k}>
              <span role="cell" className="mono">
                {k}
              </span>
              <span role="cell" className="muted">
                {desc}
              </span>
              <span role="cell">
                <span className="legal-pill">{cat}</span>
              </span>
            </div>
          ))}
        </div>
      ),
    },
  ];

  return (
    <LegalDoc
      label="Art. 11.7a Telecommunicatiewet"
      title={isNl ? 'Cookies en lokale opslag' : 'Cookies and local storage'}
      lead={
        isNl
          ? 'Wat Farvex lokaal in uw browser bewaart, waarom het daar staat en hoe u dit aanpast.'
          : 'Exactly what Farvex stores on your device, why it exists, and how to modify it.'
      }
      entries={entries}
      aside={<OtherDocs current="cookies" />}
    />
  );
}
