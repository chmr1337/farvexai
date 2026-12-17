import type { ReactNode } from 'react';
import { useT } from '../context/AppContext';
import { Page } from '../site/Shell';
import { Closing, ARROW } from '../site/Closing';
import { Html, v } from '../site/Html';
import { usePageMeta } from '../site/usePageMeta';
import { archiveSearch, customsThread, invoiceChecks, invoiceDoc, ledgerNotify, morningFiles, threadsWindow } from '../site/frags';
import { cloudApps, euCloudNotify, onPremChecks } from '../site/frags-a';
import { replyNote } from '../site/frags-c';

export function HomePage() {
  const { t } = useT();
  usePageMeta(
    t('Farvex AI: the AI back office for logistics and finance', 'Farvex AI: de AI-backoffice voor logistiek en finance'),
    t(
      'Farvex agents read freight bills, invoices and customs papers, check every field and book them in Exact Online or SAP. Live in 2 to 4 weeks, hosted in the EU.',
      'Farvex-agents lezen vrachtbrieven, facturen en douanepapieren, controleren elk veld en boeken ze in Exact Online of SAP. Live in 2 tot 4 weken, gehost in de EU.'
    ),
    '/'
  );

  const formats = t(
    'Freight bills|Purchase invoices|Customs annexes|Bills of lading|Line-item tables|UBL invoices|Contracts|Manuals|Mail archives',
    'Vrachtbrieven|Inkoopfacturen|Douanebijlagen|Cognossementen|Regeltabellen|UBL-facturen|Contracten|Handboeken|Mailarchieven'
  ).split('|');

  const toolsDiagram = JSON.stringify({
    layout: 'hub',
    alt: t(
      'Farvex connects SAP S/4HANA, Salesforce, HubSpot, Slack, PostgreSQL, Kafka, AWS and Azure.',
      'Farvex koppelt SAP S/4HANA, Salesforce, HubSpot, Slack, PostgreSQL, Kafka, AWS en Azure.'
    ),
    center: { label: 'Farvex', icon: 'ui:bot' },
    spokes: [
      { label: 'SAP S/4HANA', icon: 'sap' },
      { label: 'Salesforce', icon: 'salesforce' },
      { label: 'Slack', icon: 'slack' },
      { label: 'PostgreSQL', icon: 'postgres' },
      { label: 'Kafka', icon: 'kafka' },
      { label: 'Azure', icon: 'azure' },
      { label: 'AWS', icon: 'aws' },
      { label: 'HubSpot', icon: 'hubspot' },
    ],
  });

  const proofDiagram = JSON.stringify({
    layout: 'sync',
    alt: t(
      'EuroFreight freight bills sync through Farvex into Exact Online in 118 ms median.',
      'Vrachtbrieven van EuroFreight synchroniseren via Farvex naar Exact Online in 118 ms mediaan.'
    ),
    left: {
      label: t('Freight PDF', 'Vracht-pdf'),
      icon: 'pdf',
      meta: 'EuroFreight',
      rows: [
        { label: t('Freight bills', 'Vrachtbrieven'), meta: t('12,000 / mo', '12.000 / mnd') },
        { label: t('Fields read', 'Velden gelezen'), meta: t('99.98%', '99,98%') },
        { label: t('Median time', 'Mediane tijd'), meta: '118 ms' },
      ],
    },
    link: { label: 'Farvex', icon: 'ui:bot' },
    right: {
      label: 'Exact Online',
      icon: 'ui:book-open-check',
      meta: t('Journal 70', 'Dagboek 70'),
      rows: [
        { label: t('Booked entries', 'Geboekte posten'), meta: t('12,000 / mo', '12.000 / mnd') },
        { label: t('Audit log', 'Auditlog'), meta: 'SHA-256' },
        { label: t('Time to live', 'Livegang'), meta: t('3 weeks', '3 weken') },
      ],
    },
  });

  const faqs: Array<[string, ReactNode]> = [
    [
      t('How soon does the first Farvex agent run live?', 'Hoe snel draait de eerste Farvex-agent live?'),
      t(
        'Two to four weeks from scoping to live traffic. Farvex runs beside your current process, so nothing stops during the switch.',
        'Twee tot vier weken van scoping tot live verkeer. Farvex draait naast uw huidige proces, dus er valt niets stil tijdens de overstap.'
      ),
    ],
    [
      t('Do we need our own machine-learning team?', 'Hebben we een eigen machine-learningteam nodig?'),
      t(
        'No. Farvex hosts, monitors and maintains every connector under an SLA, and retrains a model when its accuracy drifts.',
        'Nee. Farvex host, bewaakt en onderhoudt elke koppeling onder een SLA en hertraint een model zodra de nauwkeurigheid wegzakt.'
      ),
    ],
    [
      t('What happens when a Farvex agent is unsure?', 'Wat gebeurt er als een Farvex-agent twijfelt?'),
      t(
        'It stops. A low-confidence field or an amount over your limit goes to a person in the thread, and nothing is booked until they answer.',
        'Hij stopt. Een onzeker veld of een bedrag boven uw grens gaat naar een mens in de thread, en er wordt niets geboekt tot die antwoordt.'
      ),
    ],
    [
      t('Which ledgers does it book into?', 'In welke administraties boekt het?'),
      t(
        'Exact Online, AFAS and SAP S/4HANA, plus your own SQL or REST systems. Each write is a two-phase commit, so a failed step leaves no half entry.',
        'Exact Online, AFAS en SAP S/4HANA, plus uw eigen SQL- of REST-systemen. Elke schrijfactie is een two-phase commit, dus een mislukte stap laat geen halve boeking achter.'
      ),
    ],
    [
      t('Where are our documents stored?', 'Waar worden onze documenten opgeslagen?'),
      <>
        {t(
          'In EU regions only (the Netherlands, Germany or France) or on your own servers. Your data never trains third-party models. ',
          'Alleen in EU-regio’s (Nederland, Duitsland of Frankrijk) of op uw eigen servers. Uw data traint nooit modellen van derden. '
        )}
        <a className="link" href="/security">
          {t('Read the security page', 'Lees de beveiligingspagina')}
        </a>
      </>,
    ],
  ];

  return (
    <Page closing={<Closing />}>
      {/* ---------------------------------------------------------------- hero: split, the invoice being read on the lit ground */}
      <section className="hero hero--split" data-enter aria-labelledby="hero-h">
        <div className="wrap">
          <div className="hero-text grid hero__grid">
            <div className="hero__text span-5">
              <p className="hero__kicker">
                <span className="dot" aria-hidden="true"></span>
                {t('Live in 2 to 4 weeks, hosted in the EU', 'Live in 2 tot 4 weken, gehost in de EU')}
              </p>
              <h1 id="hero-h">{t('AI back office for logistics and finance', 'AI-backoffice voor logistiek en finance')}</h1>
              <p className="hero__lead">
                {t(
                  'Farvex reads freight bills, invoices and customs papers, checks every field and books them in Exact Online or SAP.',
                  'Farvex leest vrachtbrieven, facturen en douanepapieren, controleert elk veld en boekt ze in Exact Online of SAP.'
                )}
              </p>
              <div className="btn-row">
                <a className="btn btn--primary" href="/book">
                  {t('Book a briefing', 'Plan een briefing')}
                </a>
                <a className="btn btn--secondary" href="/solutions">
                  {t('See the agents', 'Bekijk de agents')}
                </a>
              </div>
            </div>
            <div
              className="hero__media hero__media--ui span-6 start-7"
              role="img"
              aria-label={t(
                'An invoice from Brabant Koeltransport being read: the purchase order is matched in SAP and the fuel surcharge is flagged against the contract.',
                'Een factuur van Brabant Koeltransport wordt gelezen: de inkooporder is gekoppeld in SAP en de brandstoftoeslag is gemarkeerd tegen het contract.'
              )}
              data-ui-pause-host
            >
              <div className="stage stage--fade-b">
                <Html className="at-rise to-edge" style={v({ '--w': '560px', '--ay': '48px' })} html={invoiceDoc(t)} data-ui-loop />
              </div>
              <div className="ly-float">
                <div className="ly-float__row">
                  <span className="ly-live">{t('Booked', 'Geboekt')}</span>
                  <span>09:41</span>
                </div>
                <div className="ly-float__title">{t('FX-9851 in Exact Online, journal 70', 'FX-9851 in Exact Online, dagboek 70')}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- formats: the marquee-row moment */}
      <section className="section" id="formats" aria-labelledby="formats-h">
        <div className="wrap formats">
          <div className="grid">
            <h2 id="formats-h" className="span-5">
              {t('Documents Farvex reads from your inbox', 'Documenten die Farvex uit uw inbox leest')}
            </h2>
            <p className="t-lead muted span-6 start-7">
              {t(
                'Farvex lifts multi-page freight bills, customs annexes and line-item tables into checked fields, without a training set from you.',
                'Farvex zet vrachtbrieven van meerdere pagina’s, douanebijlagen en regeltabellen om in gecontroleerde velden, zonder trainingsset van u.'
              )}
            </p>
          </div>
          <div className="formats__row" data-moment="marquee-row" data-moment-opts='{"speed": 30}'>
            <ul className="mo-mq__track">
              {formats.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          </div>
          <div className="grid formats__out">
            <div className="span-4 stack-2">
              <p className="t-label">{t('Fields', 'Velden')}</p>
              <p>{t('Supplier, IBAN, VAT number, order number, every line and the totals.', 'Leverancier, IBAN, btw-nummer, ordernummer, elke regel en de totalen.')}</p>
            </div>
            <div className="span-4 stack-2">
              <p className="t-label">{t('Checks', 'Controles')}</p>
              <p>{t('IBAN checksums, KvK and VAT lookups, and the open purchase order.', 'IBAN-checksums, KvK- en btw-controles en de open inkooporder.')}</p>
            </div>
            <div className="span-4 stack-2">
              <p className="t-label">{t('Bookings', 'Boekingen')}</p>
              <p>{t('One journal entry in Exact Online, AFAS or SAP S/4HANA, with its audit line.', 'Eén journaalpost in Exact Online, AFAS of SAP S/4HANA, met de auditregel erbij.')}</p>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- desk: app-frame, the threads beside the open thread */}
      <section className="section" id="desk" aria-labelledby="desk-h">
        <div className="wrap">
          <div className="grid">
            <h2 id="desk-h" className="span-5">
              {t('Document threads with Farvex agents', 'Documentthreads met Farvex-agents')}
            </h2>
            <div className="span-6 start-7 stack-4">
              <p className="muted">
                {t(
                  'The agent reads the document, matches the order and books it. When a rule says stop, it asks in the thread and books after your yes.',
                  'De agent leest het document, koppelt de order en boekt. Zegt een regel stop, dan vraagt hij het in de thread en boekt na uw ja.'
                )}
              </p>
              <a className="link" href="/solutions">
                {t('See all six agents', 'Bekijk alle zes agents')}
              </a>
            </div>
          </div>
          <div
            className="ui app fill"
            role="img"
            aria-label={t(
              'Farvex threads for EuroFreight: the customs ticket TK-802 waits for approval, the agent explains why and books it after the approval.',
              'Farvex-threads voor EuroFreight: douaneticket TK-802 wacht op goedkeuring, de agent legt uit waarom en boekt na het akkoord.'
            )}
            data-ui-pause-host
          >
            <Html className="app__pane app__pane--list" html={threadsWindow(t)} />
            <Html className="app__pane app__pane--open" html={customsThread(t)} data-ui-loop />
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- flow: the pinned-chapters moment, two screens */}
      <section className="section" id="flow" style={v({ '--h': 2 })} data-moment="pinned-chapters" aria-labelledby="flow-h">
        <div className="wrap mo-pc__grid">
          <div className="mo-pc__text">
            <h2 id="flow-h">{t('How a freight bill gets booked', 'Zo wordt een vrachtbrief geboekt')}</h2>
            <ol className="mo-pc__steps">
              <li className="mo-pc__step">
                <h3>{t('Farvex reads PDFs, scans and UBL files', 'Farvex leest pdf’s, scans en UBL-bestanden')}</h3>
                <p>
                  {t(
                    'The vision model lifts supplier, order number, line items and VAT from PDFs, scans or UBL files in 94 ms per page.',
                    'Het visiemodel haalt leverancier, ordernummer, regels en btw uit pdf’s, scans of UBL-bestanden in 94 ms per pagina.'
                  )}
                </p>
                <figure className="mo-pc__visual" aria-label={t('Six files read from one morning’s mail', 'Zes bestanden uit de mail van één ochtend gelezen')}>
                  <div className="stage">
                    <Html className="at-rise fit" style={v({ '--w': '540px', '--ay': '28px' })} html={morningFiles(t)} />
                  </div>
                </figure>
              </li>
              <li className="mo-pc__step">
                <h3>{t('Check IBAN, VAT and purchase orders', 'IBAN, btw en inkooporders controleren')}</h3>
                <p>
                  {t(
                    'IBAN checksums, KvK and VAT lookups and the open purchase order run before anything posts. Any amount over your limit stops for review.',
                    'IBAN-checksums, KvK- en btw-controles en de open inkooporder lopen vóór er geboekt wordt. Bedragen boven uw grens wachten op akkoord.'
                  )}
                </p>
                <figure className="mo-pc__visual" aria-label={t('Five checks on invoice BK-3381, one held', 'Vijf controles op factuur BK-3381, één vastgehouden')}>
                  <div className="stage">
                    <Html className="at-rise fit" style={v({ '--w': '440px', '--ay': '20px' })} html={invoiceChecks(t)} />
                  </div>
                </figure>
              </li>
              <li className="mo-pc__step">
                <h3>{t('Book into Exact Online, AFAS or SAP', 'Boeken in Exact Online, AFAS of SAP')}</h3>
                <p>
                  {t(
                    'A two-phase commit writes the entry only after every check passes, sealing who approved what in the SHA-256 audit log.',
                    'Een two-phase commit schrijft de boeking pas nadat elke controle slaagt en legt het akkoord vast in het SHA-256-auditlog.'
                  )}
                </p>
                <figure className="mo-pc__visual" aria-label={t('The booking in Exact Online and its sealed audit entry', 'De boeking in Exact Online en de verzegelde auditregel')}>
                  <div className="stage">
                    <Html className="at-rise fit" style={v({ '--w': '440px', '--ay': '24px' })} html={ledgerNotify(t)} />
                  </div>
                </figure>
              </li>
            </ol>
            <a className="link" href="/architecture#guardrails">
              {t('See the guardrails', 'Bekijk de guardrails')}
              {ARROW}
            </a>
          </div>
          <div className="mo-pc__visuals frame"></div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- proof: quote + sync diagram + figures */}
      <section className="section" id="proof" aria-labelledby="proof-h">
        <div className="wrap">
          <div className="section-head">
            <h2 id="proof-h">{t('EuroFreight Logistics: 12,000 freight bills a month', 'EuroFreight Logistics: 12.000 vrachtbrieven per maand')}</h2>
          </div>
          <div className="grid proof">
            <figure className="quote span-5">
              <blockquote>
                {t(
                  '“Farvex rebuilt our back office. Work that took eight full-time staff two days to clear is now posted to Exact Online before the ship has finished docking.”',
                  '“Farvex heeft onze backoffice opnieuw opgebouwd. Werk waar acht medewerkers twee dagen over deden, staat nu in Exact Online voordat het schip is aangemeerd.”'
                )}
              </blockquote>
              <div className="person">
                <span className="avatar" aria-hidden="true">
                  JB
                </span>
                <div>
                  <b>Jan-Willem de Boer</b>
                  <span>{t('VP of Operations, EuroFreight Logistics B.V.', 'VP Operations, EuroFreight Logistics B.V.')}</span>
                </div>
              </div>
            </figure>
            <div className="span-6 start-7 proof__visual">
              <div className="frame proof__frame">
                <div className="dg" data-diagram={proofDiagram} data-icon-base="/assets/icons/" data-dg-still></div>
              </div>
            </div>
          </div>
          <dl className="grid figures">
            <div className="span-3">
              <dt>{t('freight bills a month', 'vrachtbrieven per maand')}</dt>
              <dd>{t('12,000', '12.000')}</dd>
            </div>
            <div className="span-3">
              <dt>{t('fields read correctly', 'velden correct gelezen')}</dt>
              <dd>{t('99.98%', '99,98%')}</dd>
            </div>
            <div className="span-3">
              <dt>{t('from bill to Exact Online', 'van vrachtbrief tot Exact Online')}</dt>
              <dd>118 ms</dd>
            </div>
            <div className="span-3">
              <dt>{t('from kickoff to live', 'van start tot livegang')}</dt>
              <dd>{t('3 weeks', '3 weken')}</dd>
            </div>
          </dl>
        </div>
      </section>

      {/* ---------------------------------------------------------------- archive: split-text-left, the page's one effect frame */}
      <section className="section" id="archive" style={v({ '--hm': 2 })} aria-labelledby="archive-h">
        <div className="wrap">
          <div className="grid fill">
            <div className="span-5 split-col">
              <h2 id="archive-h">{t('Farvex archive search with page citations', 'Farvex-archiefonderzoek met bronpagina')}</h2>
              <p className="t-lead">
                {t(
                  'Ask about a contract, a manual or a mail thread in Dutch or English. The answer comes back in 612 ms with the exact paragraph.',
                  'Vraag naar een contract, een handboek of een mailwisseling, in het Nederlands of Engels. Het antwoord komt in 612 ms terug, met de exacte alinea.'
                )}
              </p>
              <ul className="facts">
                <li>{t('Runs inside your own network', 'Draait binnen uw eigen netwerk')}</li>
                <li>{t('Calls no external APIs', 'Roept geen externe API’s aan')}</li>
                <li>{t('Your data never trains third-party models', 'Uw data traint nooit modellen van derden')}</li>
              </ul>
              <a className="link split-col__end" href="/solutions#search">
                {t('How archive search works', 'Zo werkt archief doorzoeken')}
              </a>
            </div>
            <div
              className="frame frame--split frame--fill span-6 start-7"
              data-visual
              data-fx="gradient-mesh"
              data-fx-seed="18"
              role="img"
              aria-label={t(
                'A search for demurrage in the Maas Container Lines contract returns the clause, a mail thread and two pages, each with its page number.',
                'Een zoekopdracht naar demurrage in het contract met Maas Container Lines geeft het artikel, een mailwisseling en twee pagina’s, elk met paginanummer.'
              )}
            >
              <div className="stage stage--fade-b">
                <Html className="at-rise fit" style={v({ '--w': '440px', '--ay': '40px' })} html={archiveSearch(t)} data-ui-loop />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- hosting: three open cards with live UI panels */}
      <section className="section ground-surface" id="hosting" style={v({ '--hm': 2 })} aria-labelledby="hosting-h">
        <div className="wrap">
          <div className="grid">
            <h2 id="hosting-h" className="span-5">
              {t('Three places to run Farvex', 'Drie plekken om Farvex te draaien')}
            </h2>
            <p className="muted span-6 start-7">
              {t(
                'You choose where the compute runs. The audit log, circuit breakers and SLA telemetry behave identically in all three.',
                'U kiest waar de rekenkracht staat. Het auditlog, de circuit breakers en de SLA-telemetrie werken in alle drie hetzelfde.'
              )}
            </p>
          </div>
          <div className="grid hosting__places">
            <article className="card card--row card--open span-4">
              <h3>{t('Farvex EU cloud', 'Farvex EU-cloud')}</h3>
              <p>{t('A single-tenant VPC in NL, DE or FR, operated 24/7 by Farvex engineers.', 'Een eigen VPC in NL, DE of FR, 24/7 beheerd door Farvex-engineers.')}</p>
              <div className="panel">
                <div className="stage stage--fade-b">
                  <Html
                    className="at-rise fit"
                    style={v({ '--fit-max': '360px', '--ax': 'max(20px, 50% - 180px)', '--ay': '24px', '--ay-sm': '20px' })}
                    html={euCloudNotify(t)}
                    data-ui-loop
                  />
                </div>
              </div>
            </article>
            <article className="card card--row card--open span-4">
              <h3>{t('Farvex in your AWS, Azure or GCP cloud', 'Farvex in uw AWS-, Azure- of GCP-cloud')}</h3>
              <p>{t('Inside your AWS, Azure or GCP account. You keep the KMS keys, firewall and billing.', 'In uw AWS-, Azure- of GCP-account. U houdt KMS-sleutels, firewall en facturatie.')}</p>
              <div className="panel">
                <div className="stage stage--fade-b">
                  <Html className="at-corner" style={v({ '--ax': '20px', '--ay': '24px' })} html={cloudApps(t)} />
                </div>
              </div>
            </article>
            <article className="card card--row card--open span-4">
              <h3>{t('Farvex on your own on-premise servers', 'Farvex op uw eigen on-premise servers')}</h3>
              <p>{t('Signed, reproducible containers on your own hardware, air-gapped if needed.', 'Ondertekende, reproduceerbare containers op uw eigen hardware, ook air-gapped.')}</p>
              <div className="panel">
                <div className="stage stage--fade-b">
                  <Html
                    className="at-rise fit"
                    style={v({ '--fit-max': '340px', '--ax': 'max(20px, 50% - 170px)', '--ay': '24px', '--ay-sm': '20px' })}
                    html={onPremChecks(t)}
                  />
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- tools: hub diagram with real full-colour icons */}
      <section className="section" id="tools" style={v({ '--hm': 2 })} aria-labelledby="tools-h">
        <div className="wrap">
          <div className="grid fill">
            <div className="span-5 split-col">
              <h2 id="tools-h">{t('Books into Exact\u00a0Online, AFAS and SAP', 'Boekt in Exact\u00a0Online, AFAS en SAP')}</h2>
              <p className="t-lead">
                {t(
                  'Each connector is built for your schema: typed two-phase commit bridges, OAuth2 token rotation and direct SQL or REST.',
                  'Elke koppeling wordt op uw schema gebouwd: getypeerde two-phase commit-bruggen, OAuth2-tokenrotatie en directe SQL of REST.'
                )}
              </p>
              <ul className="facts">
                <li>{t('Ledgers: Exact Online, AFAS and SAP S/4HANA', 'Administraties: Exact Online, AFAS en SAP S/4HANA')}</li>
                <li>{t('Documents: PDF, scans, UBL XML and CSV', 'Documenten: pdf, scans, UBL-XML en csv')}</li>
                <li>{t('Queues and alerts: Kafka, PostgreSQL, Slack, PagerDuty', 'Wachtrijen en meldingen: Kafka, PostgreSQL, Slack, PagerDuty')}</li>
              </ul>
              <a className="link split-col__end" href="/architecture">
                {t('Inspect the architecture', 'Bekijk de architectuur')}
              </a>
            </div>
            <div className="frame frame--split frame--fill span-6 start-7 tools__frame">
              <div className="dg" data-diagram={toolsDiagram} data-icon-base="/assets/icons/"></div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- questions: faq, every answer open */}
      <section className="section" id="questions" style={v({ '--hm': 2 })} aria-labelledby="questions-h">
        <div className="wrap">
          <div className="grid">
            <div className="span-5 split-col">
              <h2 id="questions-h">{t('Farvex deployment questions', 'Vragen over Farvex-implementatie')}</h2>
              <p className="muted">{t('Anything else goes to an engineer, not a sales desk.', 'De rest gaat naar een engineer, niet naar een verkoopteam.')}</p>
              <a className="link" href="/contact">
                {t('Ask a question', 'Stel een vraag')}
                {ARROW}
              </a>
              <div className="frame faq__visual split-col__end" role="img" aria-label={t('An engineer reviews and replies to a workflow question within two hours.', 'Een engineer bekijkt en beantwoordt een workflowvraag binnen twee uur.')}>
                <Html className="ui ui-panel faq__note" html={replyNote(t)} />
              </div>
            </div>
            <div className="faq span-6 start-7">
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
