import '../styles/pages/architecture.css';
import type { ReactNode } from 'react';
import { useT } from '../context/AppContext';
import { Page } from '../site/Shell';
import { Closing, ARROW } from '../site/Closing';
import { FarvexMark } from '../site/Brand';
import { Html, v } from '../site/Html';
import { usePageMeta } from '../site/usePageMeta';
import { cloudApps, euCloudNotify, guardrailToggles, layerPipeline, onPremChecks } from '../site/frags-a';

export function ArchitecturePage() {
  const { t } = useT();
  usePageMeta(
    t('Farvex AI architecture: five layers from PDF to ledger', 'Farvex AI-architectuur: vijf lagen van pdf tot grootboek'),
    t(
      'How Farvex moves a document through five layers, from the ingestion gateway to a two-phase ERP commit and a SHA-256 audit log, hosted in NL, DE or FR or on your own servers.',
      'Hoe Farvex een document door vijf lagen leidt, van de ingestion-gateway tot een two-phase ERP-commit en een SHA-256-auditlog, gehost in NL, DE of FR of op uw eigen servers.'
    ),
    '/architecture'
  );

  const h1 = t('Five layers from PDF to ledger', 'Vijf lagen van pdf tot grootboek');

  // number, name, runs on, time, if a check fails
  const layers: Array<[string, string, string, string, string]> = [
    [
      '01',
      t('Ingestion gateway', 'Ingestion-gateway'),
      t('Managed edge nodes in EU regions', 'Beheerde edge-nodes in EU-regio’s'),
      '6 ms',
      t('The file stays buffered and the sender gets a retry window.', 'Het bestand blijft gebufferd en de verzender krijgt een retry-venster.'),
    ],
    [
      '02',
      t('Vision and parsing', 'Visie en extractie'),
      'NVIDIA A100, INT8 TensorRT',
      '84 ms',
      t('A low-confidence field stops and goes to the review queue.', 'Een onzeker veld stopt en gaat naar de controlewachtrij.'),
    ],
    [
      '03',
      t('Rules and guardrails', 'Regels en grenzen'),
      t('Stateless workers, finite state machines', 'Stateless workers, finite state machines'),
      '12 ms',
      t('The circuit breaker stops it before anything changes in the ERP.', 'De circuit breaker stopt het vóór er iets verandert in de ERP.'),
    ],
    [
      '04',
      t('Two-phase ERP commit', 'Two-phase ERP-commit'),
      t('Direct API connectors and SQL bridges', 'Directe API-koppelingen en SQL-bruggen'),
      '210 ms',
      t('The commit rolls back cleanly and replays from the buffer.', 'De commit draait netjes terug en speelt opnieuw af uit de buffer.'),
    ],
    [
      '05',
      t('Telemetry and audit', 'Telemetrie en audit'),
      'OpenTelemetry, Prometheus, Grafana',
      t('continuous', 'doorlopend'),
      t('The on-call engineer is paged within the SLA.', 'De engineer van dienst wordt binnen de SLA opgeroepen.'),
    ],
  ];

  const faqs: Array<[string, ReactNode]> = [
    [
      t('Does Farvex replace our ERP or CRM?', 'Vervangt Farvex onze ERP of CRM?'),
      t(
        'No. It runs alongside them and writes back through typed two-phase commit bridges.',
        'Nee. Het draait ernaast en schrijft terug via getypeerde two-phase commit-bruggen.'
      ),
    ],
    [
      t('What happens when confidence drops?', 'Wat gebeurt er als de zekerheid daalt?'),
      t(
        'Layer 03 stops the document and sends the flagged fields to a person for review. Nothing is booked until they answer.',
        'Laag 03 stopt het document en stuurt de gemarkeerde velden naar een mens ter controle. Er wordt niets geboekt tot die antwoordt.'
      ),
    ],
    [
      t('Can our auditors see what happened?', 'Kunnen onze auditors zien wat er gebeurde?'),
      t(
        'Yes. Every call is hash-chained into an append-only SHA-256 log, with OpenTelemetry traces beside it.',
        'Ja. Elke aanroep wordt met hashes geketend in een SHA-256-log waar alleen aan toegevoegd kan worden, met OpenTelemetry-traces ernaast.'
      ),
    ],
    [
      t('How are updates shipped?', 'Hoe worden updates geleverd?'),
      t(
        'As signed containers, tested against your staging replay buffer before they reach production.',
        'Als ondertekende containers, getest tegen uw staging-replaybuffer voordat ze in productie komen.'
      ),
    ],
    [
      t('Where do our documents stay?', 'Waar blijven onze documenten?'),
      t(
        'In EU regions only (the Netherlands, Germany or France), in your own cloud account or on your own servers.',
        'Alleen in EU-regio’s (Nederland, Duitsland of Frankrijk), in uw eigen cloudaccount of op uw eigen servers.'
      ),
    ],
  ];

  return (
    <Page closing={<Closing />}>
      {/* ---------------------------------------------------------------- hero: centred, one document passing the five layers */}
      <section className="hero hero--centred" id="arc-hero" data-enter aria-labelledby="hero-h">
        <div className="wrap">
          <div className="hero-text">
            <div className="hero__c">
              <a className="pill" href="#hosting">
                <span>{t('Hosted in NL, DE or FR', 'Gehost in NL, DE of FR')}</span>
                <span className="muted">{t('See the three setups', 'Bekijk de drie opties')}</span>
              </a>
              <h1 id="hero-h" aria-label={h1}>
                <span className="arc-mark" aria-hidden="true">
                  <FarvexMark size={64} />
                </span>{' '}
                {h1}
              </h1>
              <p className="hero__lead">
                {t(
                  'Every document passes the same five layers in the same order. A failed check stops it before your ledger changes.',
                  'Elk document gaat in vaste volgorde door vijf lagen. Een mislukte controle stopt het vóór uw grootboek.'
                )}
              </p>
              <div className="btn-row">
                <a className="btn btn--primary" href="/book">
                  {t('Book a briefing', 'Plan een briefing')}
                </a>
                <a className="btn btn--secondary" href="/security">
                  {t('Read the security page', 'Lees de beveiligingspagina')}
                </a>
              </div>
            </div>
            <div
              className="hero__window"
              role="img"
              aria-label={t(
                'Bill of lading ML-55190 from Maas Container Lines passing the gateway (6 ms) and vision (84 ms), then the rules, the two-phase commit to SAP S/4HANA and the audit log.',
                'Cognossement ML-55190 van Maas Container Lines gaat door de gateway (6 ms) en visie (84 ms), daarna de regels, de two-phase commit naar SAP S/4HANA en het auditlog.'
              )}
              data-ui-pause-host
            >
              <Html className="ly-piece" aria-hidden="true" html={layerPipeline(t)} data-ui-loop />
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- layers: the five layers as a ruled stack, each with its time */}
      <section className="section" id="layers" aria-labelledby="layers-h">
        <div className="wrap">
          <div className="grid layers__head">
            <h2 id="layers-h" className="span-6">{t('Five layers, in a fixed order', 'Vijf lagen, in vaste volgorde')}</h2>
            <p className="muted span-4 start-9">{t('Each layer has one job and one safe way to fail.', 'Elke laag heeft één taak en één veilige manier om te falen.')}</p>
          </div>
          <ol className="layers">
            {layers.map(([num, name, runs, time, fail]) => (
              <li className="grid layer" key={num}>
                <div className="span-4 layer__name">
                  <span className="layer__num">{num}</span>
                  <h3>{name}</h3>
                </div>
                <div className="span-5 layer__body">
                  <p className="layer__runs">{runs}</p>
                  <p className="layer__fail">
                    <span className="sr-only">{t('If a check fails: ', 'Als een controle faalt: ')}</span>
                    {fail}
                  </p>
                </div>
                <p className="span-3 layer__time">{time}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------------------------------------------------------------- order: the letters-assemble statement */}
      <section className="section" id="order" data-statement data-moment="letters-assemble" aria-labelledby="order-h">
        <div className="wrap">
          <h2 id="order-h" className="mo-la__type">
            {t('Nothing skips a layer', 'Niets slaat een laag over')}
          </h2>
          <p className="mo-la__sub">
            {t(
              'A failed check stops the document where it stands. Nothing reaches your ledger until all five layers pass.',
              'Een mislukte controle stopt het document waar het staat. Er komt niets in uw grootboek tot alle vijf lagen akkoord zijn.'
            )}
          </p>
        </div>
      </section>

      {/* ---------------------------------------------------------------- guardrails: split-text-left, the rules as switches */}
      <section className="section" id="guardrails" aria-labelledby="guardrails-h">
        <div className="wrap">
          <div className="grid">
            <div className="span-5 split-col">
              <h2 id="guardrails-h">{t('Rules that freeze instead of guess', 'Regels die bevriezen in plaats van gokken')}</h2>
              <p className="t-lead">
                {t(
                  'Every rule runs as a finite state machine with a hard 3-second ceiling. A failed checksum freezes the document, and an amount above your ceiling waits for a person to sign off.',
                  'Elke regel draait als finite state machine met een harde grens van 3 seconden. Een mislukte checksum bevriest het document, en een bedrag boven uw grens wacht tot een mens aftekent.'
                )}
              </p>
              <ul className="facts">
                <li>{t('A hard 3-second ceiling per rule', 'Een harde grens van 3 seconden per regel')}</li>
                <li>{t('Transaction and authority ceilings you set', 'Transactie- en bevoegdheidsgrenzen die u instelt')}</li>
                <li>{t('Every transition logged, step by step', 'Elke overgang gelogd, stap voor stap')}</li>
              </ul>
              <a className="link" href="/solutions#guarded">
                {t('See the guarded agents', 'Bekijk de bewaakte agents')}
              </a>
            </div>
            <div
              className="frame frame--split span-6 start-7"
              role="img"
              aria-label={t(
                'EuroFreight’s guardrails as switches: freeze on a failed checksum, stop a rule after 3 seconds and book up to €10,000 are on; booking low-confidence fields is off.',
                'De grenzen van EuroFreight als schakelaars: bevriezen bij een mislukte checksum, een regel stoppen na 3 seconden en boeken tot € 10.000 staan aan; onzekere velden boeken staat uit.'
              )}
            >
              <div className="stage stage--fade-b">
                <Html className="at-rise to-edge" style={v({ '--w': '380px', '--ay': '56px', '--ay-sm': '24px' })} html={guardrailToggles(t)} data-ui-loop />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- hosting: three open cards, one per topology */}
      <section className="section" id="hosting" style={v({ '--hm': 2 })} aria-labelledby="hosting-h">
        <div className="wrap">
          <div className="section-head">
            <h2 id="hosting-h">{t('Farvex’s EU cloud, your cloud or your own servers', 'De EU-cloud van Farvex, uw cloud of uw eigen servers')}</h2>
            <p>
              {t(
                'The audit log, the circuit breakers and the SLA telemetry behave the same in all three.',
                'Het auditlog, de circuit breakers en de SLA-telemetrie werken in alle drie hetzelfde.'
              )}
            </p>
          </div>
          <div className="grid">
            <article className="card card--row card--open span-4">
              <h3>{t('Run it in the Farvex EU cloud', 'Draai het in de EU-cloud van Farvex')}</h3>
              <p>{t('A single-tenant VPC in NL, DE or FR, run by Farvex with 24/7 on-call.', 'Een eigen VPC in NL, DE of FR, beheerd door Farvex met 24/7 wachtdienst.')}</p>
              <div className="panel">
                <div className="stage stage--fade-b">
                  <Html
                    className="at-rise fit"
                    style={v({ '--fit-max': '380px', '--ax': 'max(24px, 50% - 190px)', '--ay': 'calc(100% - 180px)', '--ay-sm': 'calc(100% - 180px)' })}
                    html={euCloudNotify(t)}
                    data-ui-loop
                  />
                </div>
              </div>
            </article>
            <article className="card card--row card--open span-4">
              <h3>{t('Run it in your own cloud', 'Draai het in uw eigen cloud')}</h3>
              <p>{t('Inside your AWS, Azure or GCP account. You keep the KMS keys, firewall and billing.', 'In uw AWS-, Azure- of GCP-account. U houdt de KMS-sleutels, firewall en facturatie.')}</p>
              <div className="panel">
                <div className="stage stage--fade-b">
                  <Html className="at-corner" style={v({ '--ax': '24px', '--ay': '40px' })} html={cloudApps(t)} />
                </div>
              </div>
            </article>
            <article className="card card--row card--open span-4">
              <h3>{t('Run it on your own servers', 'Draai het op uw eigen servers')}</h3>
              <p>{t('Your own hardware, air-gapped if needed, from signed and reproducible containers.', 'Uw eigen hardware, desnoods zonder internet, uit ondertekende en reproduceerbare containers.')}</p>
              <div className="panel">
                <div className="stage stage--fade-b">
                  <Html
                    className="at-rise fit"
                    style={v({ '--fit-max': '340px', '--ax': 'max(24px, 50% - 170px)', '--ay': 'calc(100% - 180px)', '--ay-sm': 'calc(100% - 180px)' })}
                    html={onPremChecks(t)}
                  />
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- questions: faq, every answer open */}
      <section className="section" id="questions" aria-labelledby="questions-h">
        <div className="wrap">
          <div className="grid">
            <div className="span-4 stack-4">
              <h2 id="questions-h">{t('Questions', 'Vragen')}</h2>
              <p className="muted">{t('Ask an engineer about your own stack.', 'Vraag een engineer naar uw eigen stack.')}</p>
              <a className="link" href="/contact">
                {t('Ask a question', 'Stel een vraag')}
                {ARROW}
              </a>
            </div>
            <div className="faq span-7 start-6">
              {faqs.map(([q, a]) => (
                <div className="faq__item" key={String(q)}>
                  <h3>{q}</h3>
                  <p>{a}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </Page>
  );
}
