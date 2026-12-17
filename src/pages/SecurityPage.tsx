import '../styles/pages/security.css';
import { useT } from '../context/AppContext';
import { Page } from '../site/Shell';
import { Closing } from '../site/Closing';
import { Html, v } from '../site/Html';
import { usePageMeta } from '../site/usePageMeta';
import { MARK } from '../site/frags';
import { agentToggles, auditWindow, freezeNotify } from '../site/frags-b';

/*
  /security. Hero split (the invoice agent's permissions as switches); #controls (two screens, a chapter):
  the audit log with the circuit breaker's safe freeze over it, then the six controls; #hosting (the
  iris-opens moment on the inverse ground): the three places to run Farvex with their real marks;
  #frameworks (the page's specs table): six frameworks and their status, the old page's disclaimer and the
  vulnerability disclosure (#disclosure). Every control, status and address is the old page's.
*/
export function SecurityPage() {
  const { t } = useT();
  usePageMeta(
    t('Security: EU hosting, encryption and audit logs | Farvex AI', 'Beveiliging: EU-hosting, versleuteling en auditlogs | Farvex AI'),
    t(
      'Farvex security: EU data residency in NL, DE and FR, AES-256 at rest, TLS 1.3 in transit, single-tenant compute, append-only audit logs and your own servers as an option.',
      'Farvex-beveiliging: dataresidentie in NL, DE en FR, AES-256 in opslag, TLS 1.3 onderweg, single-tenant rekenkracht, append-only auditlogs en uw eigen servers als optie.'
    ),
    '/security'
  );

  const controls: Array<[string, string, string]> = [
    [t('Legally binding', 'Juridisch bindend'), t('Zero training on client data', 'Niet trainen op klantdata'), t('Never used to train or fine-tune outside models.', 'Nooit gebruikt om externe modellen te trainen of te verfijnen.')],
    [t('EU only', 'Alleen EU'), t('Strict EU data residency', 'Strikte EU-dataresidentie'), t('Compute only in NL, DE and FR, under GDPR and the Dutch AVG.', 'Rekenkracht alleen in NL, DE en FR, onder de AVG.')],
    [t('Encrypted', 'Versleuteld'), 'TLS 1.3 & AES-256', t('Forward secrecy in transit, keys you hold at rest.', 'Forward secrecy onderweg, sleutels in uw beheer in opslag.')],
    [t('Dedicated', 'Toegewijd'), t('Single-tenant isolation', 'Single-tenant isolatie'), t('Isolated compute and private subnets, never shared.', 'Geïsoleerde rekenkracht en private subnets, nooit gedeeld.')],
    [t('Tamper-evident', 'Onveranderbaar'), t('Append-only audit logs', 'Append-only auditlogs'), t('SHA-256 chained: every inference, access and ledger write.', 'SHA-256-gekoppeld: elke inferentie, toegang en boeking.')],
    [t('Safe freeze', 'Veilige stop'), t('Deterministic circuit breakers', 'Deterministische circuit breakers'), t('Hard limits; an anomaly triggers an instant safe freeze.', 'Harde grenzen; een afwijking zet de agent direct veilig stil.')],
  ];

  const places: Array<{ name: string; icons: string[]; facts: string[] }> = [
    {
      name: t('Farvex EU cloud', 'Farvex EU-cloud'),
      icons: [],
      facts: [
        t('A single-tenant VPC in NL, DE or FR', 'Een eigen VPC in NL, DE of FR'),
        t('Farvex runs the cluster, on call 24/7', 'Farvex beheert het cluster, 24/7 wachtdienst'),
        t('Managed by Farvex', 'Beheerd door Farvex'),
      ],
    },
    {
      name: t('Your cloud account', 'Uw cloudaccount'),
      icons: ['aws', 'azure', 'google-cloud'],
      facts: [
        t('Your AWS, Azure or GCP account', 'Uw AWS-, Azure- of GCP-account'),
        t('You keep the KMS keys, firewall and billing', 'U houdt KMS-sleutels, firewall en facturatie'),
        t('The same stack, in your account', 'Dezelfde stack, in uw account'),
      ],
    },
    {
      name: t('Your own servers', 'Uw eigen servers'),
      icons: ['kubernetes', 'docker'],
      facts: [
        t('Your own hardware', 'Uw eigen hardware'),
        t('Your team, air-gapped if needed', 'Uw team, desnoods zonder internet'),
        t('Signed, reproducible containers', 'Ondertekende, reproduceerbare containers'),
      ],
    },
  ];
  const iconName: Record<string, string> = { aws: 'AWS', azure: 'Azure', 'google-cloud': 'Google Cloud', kubernetes: 'Kubernetes', docker: 'Docker' };

  const meet = t('Built to meet', 'Gebouwd om te voldoen');
  const frameworks: Array<[string, string, string, boolean]> = [
    [t('GDPR / Dutch AVG', 'AVG / GDPR'), t('Personal data custody', 'Bewaring van persoonsgegevens'), t('In place', 'Ingeregeld'), true],
    ['EU AI Act', t('Risk class and audit of production AI', 'Risicoklasse en controle van AI in productie'), t('Risk-classified', 'Risicogeclassificeerd'), true],
    ['ISO 27001', t('Information security management', 'Informatiebeveiligingsbeheer'), meet, false],
    ['SOC 2 Type II', t('Security controls, over time', 'Beveiligingsmaatregelen, over tijd'), meet, false],
    [t('DNB (Dutch Central Bank)', 'DNB (De Nederlandsche Bank)'), t('Supervision of financial firms and suppliers', 'Toezicht op financiële instellingen en leveranciers'), meet, false],
    ['AFM', t('Dutch Authority for the Financial Markets', 'Autoriteit Financiële Markten'), meet, false],
  ];

  return (
    <Page closing={<Closing />}>
      {/* ---------------------------------------------------------------- hero: split, the agent's permissions as switches on the lit ground */}
      <section className="hero hero--split" id="sec-hero" data-enter aria-labelledby="hero-h">
        <div className="wrap">
          <div className="hero-text grid hero__grid">
            <div className="hero__text span-5">
              <p className="hero__kicker">
                <span className="dot" aria-hidden="true"></span>
                {t('EU regions NL, DE, FR', 'EU-regio’s NL, DE, FR')}
              </p>
              <h1 id="hero-h">{t('EU-hosted, single-tenant, on your own keys', 'In de EU, single-tenant, met uw eigen sleutels')}</h1>
              <p className="hero__lead">
                {t(
                  'Farvex runs in a dedicated VPC in NL, DE or FR, or on your own servers. Each agent acts only within the rules you set.',
                  'Farvex draait in een eigen VPC in NL, DE of FR, of op uw eigen servers. Elke agent handelt alleen binnen de regels die u instelt.'
                )}
              </p>
              <div className="btn-row">
                <a className="btn btn--primary" href="/book">
                  {t('Book a briefing', 'Plan een briefing')}
                </a>
                <a className="btn btn--secondary" href="#controls">
                  {t('Read the six controls', 'Lees de zes maatregelen')}
                </a>
              </div>
            </div>
            <div
              className="hero__media hero__media--ui span-6 start-7"
              role="img"
              aria-label={t(
                'The invoice agent’s permissions in Farvex: booking under €10,000, writing to Exact Online and SAP, archive answers and the freeze on an anomaly are on; reading the customs mailbox is off.',
                'De rechten van de factuuragent in Farvex: boeken onder € 10.000, schrijven naar Exact Online en SAP, antwoorden uit het archief en stoppen bij een afwijking staan aan; de douanemailbox lezen staat uit.'
              )}
              data-ui-pause-host
            >
              <div className="stage">
                <Html className="at-rise fit" style={v({ '--ax': '40px', '--ay': '72px', '--fit-max': '440px' })} html={agentToggles(t)} data-ui-loop />
              </div>
              <div className="ly-float">
                <div className="ly-float__row">
                  <span className="ly-live">{t('Sealed', 'Verzegeld')}</span>
                  <span>09:41</span>
                </div>
                <div className="ly-float__title">{t('Audit entry 88413, SHA-256 hash-chained', 'Auditregel 88413, SHA-256-hashketen')}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- controls: a chapter over two screens, the audit log, then the six */}
      <section className="section g2" id="controls" aria-labelledby="controls-h">
        <div className="wrap">
          <div className="group controls__chapter">
            <div className="grid">
              <h2 id="controls-h" className="span-5">
                {t('Six controls in every deployment', 'Zes maatregelen in elke implementatie')}
              </h2>
              <div className="span-6 start-7 stack-4">
                <p className="muted">
                  {t(
                    'The same six run wherever Farvex runs: in the Farvex EU cloud, in your cloud account or on your own servers. Every action lands in the audit log.',
                    'Dezelfde zes draaien overal waar Farvex draait: in de Farvex EU-cloud, in uw cloudaccount of op uw eigen servers. Elke actie komt in het auditlog.'
                  )}
                </p>
                <a className="link" href="#hosting">
                  {t('Compare the three places', 'Vergelijk de drie plekken')}
                </a>
              </div>
            </div>
            <div
              className="frame frame--hero controls__frame"
              role="img"
              aria-label={t(
                'The Farvex audit log: entries 88408 to 88417 sealed with SHA-256, and a safe freeze on FX-9852 because its IBAN differs from the supplier record.',
                'Het Farvex-auditlog: regels 88408 tot 88417 verzegeld met SHA-256, en een veilige stop op FX-9852 omdat de IBAN afwijkt van de leverancierskaart.'
              )}
              data-ui-pause-host
            >
              <div className="stage stage--fade-b" style={v({ '--pair': '900px' })}>
                <Html className="at-rise to-edge" style={v({ '--w': '720px', '--ay': '40px' })} html={auditWindow(t)} data-ui-loop />
                <Html className="at-over" style={v({ '--by': '32px' })} html={freezeNotify(t)} />
              </div>
            </div>
          </div>
          <div className="group controls__list">
            <ul className="grid controls__grid">
              {controls.map(([badge, title, line]) => (
                <li className="span-4" key={title}>
                  <p className="t-label controls__badge">{badge}</p>
                  <h3>{title}</h3>
                  <p className="muted">{line}</p>
                </li>
              ))}
            </ul>
            <a className="link controls__next" href="/pre-deployment-checklist">
              {t('Run the five pre-deployment checks', 'Draai de vijf controles vóór livegang')}
            </a>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- hosting: the iris-opens moment on the inverse ground, three places with their marks */}
      <section
        className="section ground-inverse"
        id="hosting"
        data-moment="iris-opens"
        data-moment-opts='{"from": "base"}'
        aria-labelledby="hosting-h"
      >
        <div className="wrap">
          <div className="grid">
            <h2 id="hosting-h" className="span-6">
              {t('Three places to run Farvex, one set of controls', 'Drie plekken voor Farvex, één set maatregelen')}
            </h2>
            <p className="t-lead muted span-5 start-8">
              {t(
                'You choose where the compute runs. Documents stay inside the EU in all three.',
                'U kiest waar de rekenkracht staat. Documenten blijven in alle drie binnen de EU.'
              )}
            </p>
          </div>
          <div className="grid hosting__places">
            {places.map((p) => (
              <article className="card span-4 hosting__place" key={p.name}>
                <div className="hosting__marks">
                  {p.icons.length === 0 ? (
                    <span className="ic-tile ic-tile--48 hosting__farvex" dangerouslySetInnerHTML={{ __html: MARK }} />
                  ) : (
                    p.icons.map((id) => (
                      <span className="ic-tile ic-tile--48" key={id}>
                        <img className="ic" src={`/assets/icons/${id}.svg`} alt={iconName[id]} width={28} height={28} loading="lazy" decoding="async" />
                      </span>
                    ))
                  )}
                </div>
                <h3>{p.name}</h3>
                <ul className="facts">
                  {p.facts.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- frameworks: the specs table, the disclaimer and the disclosure */}
      <section className="section" id="frameworks" aria-labelledby="frameworks-h">
        <div className="wrap">
          <div className="grid fill frameworks__grid">
            <div className="span-5 split-col">
              <h2 id="frameworks-h">{t('Compliance, framework by framework', 'Compliance, kader voor kader')}</h2>
              <p className="muted">
                {t(
                  '“Built to meet” denotes engineering controls designed specifically for those requirements rather than an independent certification claim. Audit evidence packs are supplied directly to your reviewers.',
                  '“Gebouwd om te voldoen” betekent dat technische maatregelen op dat kader zijn ontworpen; het is geen claim van externe certificering. Controledocumentatie wordt op verzoek overhandigd.'
                )}
              </p>
              <div className="split-col__end disclosure" id="disclosure">
                <p className="t-label">{t('Coordinated vulnerability disclosure', 'Een kwetsbaarheid melden')}</p>
                <p>
                  {t(
                    'Report findings to security@farvex.ai. Contact details and preferred languages are in security.txt.',
                    'Stuur bevindingen naar security@farvex.ai. Contactgegevens en voorkeurstalen staan in security.txt.'
                  )}
                </p>
                <div className="btn-row">
                  <a className="btn btn--secondary" href="mailto:security@farvex.ai">
                    {t('Email the security team', 'Mail het securityteam')}
                  </a>
                  <a className="link" href="/.well-known/security.txt">
                    {t('Read security.txt', 'Lees security.txt')}
                  </a>
                </div>
              </div>
            </div>
            <div className="span-6 start-7 fw" role="table" aria-label={t('Frameworks and status', 'Kaders en status')}>
              <div className="fw__row fw__head" role="row">
                <span role="columnheader">{t('Framework', 'Kader')}</span>
                <span role="columnheader">{t('Status', 'Status')}</span>
              </div>
              {frameworks.map(([name, scope, status, inPlace]) => (
                <div className="fw__row" role="row" key={name}>
                  <span className="fw__name" role="rowheader">
                    <b>{name}</b>
                    <span className="muted">{scope}</span>
                  </span>
                  <span role="cell">
                    <span className={`fw__status${inPlace ? ' is-in' : ''}`}>{status}</span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </Page>
  );
}
