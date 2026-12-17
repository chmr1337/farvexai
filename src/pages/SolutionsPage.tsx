import '../styles/pages/solutions.css';
import { useT } from '../context/AppContext';
import { Page } from '../site/Shell';
import { Closing } from '../site/Closing';
import { Html, v } from '../site/Html';
import { usePageMeta } from '../site/usePageMeta';
import { agentsWindow, archiveChat, ceilingSlider, driftTerminal, parserCode, riskStat, workflowNotify } from '../site/frags-a';

export function SolutionsPage() {
  const { t } = useT();
  usePageMeta(
    t('Farvex AI: six agents for logistics and finance paperwork', 'Farvex AI: zes agents voor papierwerk in logistiek en finance'),
    t(
      'Six agents that read freight bills, run workflows in Exact Online, SAP and AFAS, stop at your limits, score payments and search your archive.',
      'Zes agents die vrachtbrieven lezen, workflows draaien in Exact Online, SAP en AFAS, stoppen bij uw grenzen, betalingen scoren en uw archief doorzoeken.'
    ),
    '/solutions'
  );

  const figures: Array<[string, string]> = [
    ['94 ms', t('median time to read a page', 'mediane tijd om een pagina te lezen')],
    ['<50 ms', t('to score a payment for fraud risk', 'om een betaling op frauderisico te scoren')],
    ['612 ms', t('for an answer with its source paragraph', 'voor een antwoord met de bronalinea')],
    [t('99.98%', '99,98%'), t('of fields read correctly', 'van de velden correct gelezen')],
  ];

  return (
    <Page closing={<Closing />}>
      {/* ---------------------------------------------------------------- hero: collage, the agents window cut by the lit frame, one result card */}
      <section className="hero hero--collage" id="sol-hero" data-enter aria-labelledby="hero-h">
        <div className="wrap">
          <div className="hero-text grid hero__grid">
            <div className="hero__text span-5">
              <h1 id="hero-h">{t('Six agents for the paperwork behind a shipment', 'Zes agents voor het papierwerk van een zending')}</h1>
              <p className="hero__lead">
                {t(
                  'Farvex reads documents, runs workflows across your systems, holds anything over your limits, scores payments and answers from your archive.',
                  'Farvex leest documenten, draait workflows tussen uw systemen, houdt alles boven uw grenzen vast, scoort betalingen en antwoordt uit uw archief.'
                )}
              </p>
              <div className="btn-row">
                <a className="btn btn--primary" href="/book">
                  {t('Book a briefing', 'Plan een briefing')}
                </a>
                <a className="btn btn--secondary" href="/architecture">
                  {t('See the architecture', 'Bekijk de architectuur')}
                </a>
              </div>
              <p className="hero__proof">{t('Works with Exact Online, AFAS, SAP S/4HANA and Salesforce.', 'Werkt met Exact Online, AFAS, SAP S/4HANA en Salesforce.')}</p>
            </div>
            <div
              className="hero__art span-6 start-7"
              role="img"
              aria-label={t(
                'The Farvex agents window for EuroFreight: a customs ticket waits for approval while bills are read and posted, and a card shows how a delivery mismatch on PO #8812 was solved in 1.2 seconds.',
                'Het Farvex-agentvenster voor EuroFreight: een douaneticket wacht op akkoord terwijl facturen gelezen en geboekt worden, en een kaart toont hoe een leververschil op PO #8812 in 1,2 seconde is opgelost.'
              )}
            >
              <Html className="ly-piece ly-piece--main" aria-hidden="true" html={agentsWindow(t)} />
              <div className="ly-piece ly-piece--note ui ui-panel sol-note" aria-hidden="true" data-ly-steps="700">
                <div className="sol-note__row">
                  <b>{t('PO #8812 · delivery check', 'PO #8812 · leveringscontrole')}</b>
                  <span className="ui-chip ui-chip--accent" data-step data-step-at="4">
                    {t('Sent', 'Verstuurd')}
                  </span>
                </div>
                <div className="sol-note__line" data-step>
                  <i className="is-warn">!</i>
                  <span>{t('The delivery does not match the order', 'De levering klopt niet met de order')}</span>
                </div>
                <div className="sol-note__line" data-step>
                  <i>✓</i>
                  <span>{t('Supplier SQL: the carrier is delayed at Rotterdam Port', 'Leveranciers-SQL: de vervoerder staat vertraagd in de Rotterdamse haven')}</span>
                </div>
                <div className="sol-note__line" data-step>
                  <i>✓</i>
                  <span>
                    {t('Client told the revised ETA in ', 'Klant de nieuwe ETA gestuurd in ')}
                    <b>{t('1.2 s', '1,2 s')}</b>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- reading: split-text-left, the parser's output */}
      <section className="section" id="reading" aria-labelledby="reading-h">
        <div className="wrap">
          <div className="grid">
            <div className="span-5 split-col">
              <h2 id="reading-h">{t('Turns freight bills into checked fields', 'Maakt van vrachtbrieven gecontroleerde velden')}</h2>
              <p className="t-lead">
                {t(
                  'The vision model reads PDFs, multi-page TIFFs, scans and phone photos, tables and handwriting included. It needs no training set from you and checks the EU VAT rate before anything is posted.',
                  'Het visiemodel leest pdf’s, TIFF’s van meerdere pagina’s, scans en telefoonfoto’s, inclusief tabellen en handschrift. Het heeft geen trainingsset van u nodig en controleert het Europese btw-tarief vóór er iets geboekt wordt.'
                )}
              </p>
              <ul className="facts">
                <li>{t('Median time: 94 ms a page', 'Mediane tijd: 94 ms per pagina')}</li>
                <li>{t('99.98% of fields read correctly', '99,98% van de velden correct gelezen')}</li>
                <li>{t('Dutch, English, German, French, Spanish and Mandarin', 'Nederlands, Engels, Duits, Frans, Spaans en Mandarijn')}</li>
              </ul>
              <a className="link" href="/architecture#layers">
                {t('See the five layers', 'Bekijk de vijf lagen')}
              </a>
            </div>
            <div
              className="frame frame--split span-6 start-7"
              role="img"
              aria-label={t(
                'The parser’s output for an invoice from Rotterdam Freight Terminals: supplier, KvK number, subtotal, 21% VAT, total and IBAN, every checksum passed.',
                'De uitvoer van de parser voor een factuur van Rotterdam Freight Terminals: leverancier, KvK-nummer, subtotaal, 21% btw, totaal en IBAN, elke checksum geslaagd.'
              )}
            >
              <div className="stage stage--fade-br">
                <Html className="at-rise to-edge" style={v({ '--w': '440px', '--ay': '56px' })} html={parserCode(t)} data-ui-loop />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- agents: features-2x2 over two screens, one card per agent */}
      <section className="section g2" id="agents" aria-labelledby="agents-h">
        <div className="wrap">
          <div className="group">
            <div className="section-head">
              <h2 id="agents-h">
                {t('Four more agents. ', 'Nog vier agents. ')}
                <span className="muted">{t('Each with one job and its own limits.', 'Elk met één taak en eigen grenzen.')}</span>
              </h2>
            </div>
            <div className="grid">
              <article className="card card--row card--open span-6" id="workflows">
                <h3>{t('Runs workflows across your systems', 'Draait workflows tussen uw systemen')}</h3>
                <p>
                  {t(
                    'Mail, Exact Online, SAP, AFAS and SQL in one flow behind circuit breakers. A renamed field never drops a record.',
                    'Mail, Exact Online, SAP, AFAS en SQL in één flow achter circuit breakers. Een hernoemd veld laat nooit een record vallen.'
                  )}
                </p>
                <div className="panel">
                  <div className="stage stage--fade-b">
                    <Html
                      className="at-rise fit"
                      style={v({ '--fit-max': '380px', '--ax': 'max(24px, 50% - 190px)', '--ay': 'calc(100% - 180px)', '--ay-sm': 'calc(100% - 180px)' })}
                      html={workflowNotify(t)}
                      data-ui-loop
                    />
                  </div>
                </div>
              </article>
              <article className="card card--row card--open span-6" id="guarded">
                <h3>{t('Stops at the ceilings you set', 'Stopt bij de grenzen die u instelt')}</h3>
                <p>
                  {t(
                    'Each agent runs as a finite state machine. Above your approval ceiling it pauses and asks a person to sign off.',
                    'Elke agent draait als finite state machine. Boven uw akkoordgrens pauzeert hij en vraagt hij een mens om af te tekenen.'
                  )}
                </p>
                <div className="panel">
                  <div className="stage stage--fade-b">
                    <Html
                      className="at-rise fit"
                      style={v({ '--fit-max': '288px', '--ax': 'max(24px, 50% - 144px)', '--ay': '40px', '--ay-sm': '24px' })}
                      html={ceilingSlider(t)}
                    />
                  </div>
                </div>
              </article>
            </div>
          </div>
          <div className="grid">
            <article className="card card--row card--open span-6" id="risk">
              <h3>{t('Scores every payment for risk', 'Scoort elke betaling op risico')}</h3>
              <p>
                {t(
                  'A fraud-risk score in under 50 ms per transaction, sent to PagerDuty, Slack or SMS by severity.',
                  'Een frauderisicoscore in minder dan 50 ms per transactie, naar PagerDuty, Slack of sms op ernst.'
                )}
              </p>
              <div className="panel">
                <div className="stage stage--fade-b">
                  <Html
                    className="at-rise fit to-edge"
                    style={v({ '--fit-max': '420px', '--ax': 'max(24px, 50% - 210px)', '--ay': '56px', '--ay-sm': '32px' })}
                    html={riskStat(t)}
                  />
                </div>
              </div>
            </article>
            <article className="card card--row card--open span-6" id="search">
              <h3>{t('Searches contracts and mail archives', 'Doorzoekt contracten en mailarchieven')}</h3>
              <p>
                {t(
                  'Ask in Dutch or English. The answer comes back in 612 ms with the paragraph it came from.',
                  'Vraag het in het Nederlands of Engels. Het antwoord komt in 612 ms terug, met de alinea waar het vandaan komt.'
                )}
              </p>
              <div className="panel">
                <div className="stage stage--fade-b">
                  <Html
                    className="at-rise fit to-edge"
                    style={v({ '--fit-max': '400px', '--ax': 'max(24px, 50% - 200px)', '--ay': '56px', '--ay-sm': '32px' })}
                    html={archiveChat(t)}
                  />
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- speed: a statement, its figures rolling once (counter-rolls) */}
      <section className="section" id="speed" data-statement aria-labelledby="speed-h">
        <div className="wrap">
          <div className="grid speed__head">
            <h2 id="speed-h" className="span-6">
              {t('Timed end to end on live traffic', 'End to end gemeten op live verkeer')}
            </h2>
            <p className="t-lead muted span-5 start-8">
              {t(
                'Measured on production documents and questions, from the moment they arrive to the written result.',
                'Gemeten op productiedocumenten en -vragen, van het moment van binnenkomst tot het geschreven resultaat.'
              )}
            </p>
          </div>
          <div className="grid speed__figures" data-moment="counter-rolls">
            {figures.map(([fig, cap]) => (
              <div className="span-3" key={cap}>
                <p className="t-stat">{fig}</p>
                <p>{cap}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- monitoring: split-text-left, the on-call drift check */}
      <section className="section" id="monitoring" aria-labelledby="monitoring-h">
        <div className="wrap">
          <div className="grid">
            <div className="span-5 split-col">
              <h2 id="monitoring-h">{t('Watched day and night, with an engineer on call', 'Dag en nacht bewaakt, met een engineer van dienst')}</h2>
              <p className="t-lead">
                {t(
                  'Throughput, p99 latency and drift stream to OpenTelemetry, Prometheus and Grafana. A model that drifts past the agreed threshold is recalibrated; when a node fails, its jobs fail over and replay from the buffer.',
                  'Doorvoer, p99-latentie en drift lopen naar OpenTelemetry, Prometheus en Grafana. Een model dat voorbij de afgesproken drempel drijft, wordt opnieuw gekalibreerd; valt een node uit, dan nemen andere het over en spelen de taken opnieuw af uit de buffer.'
                )}
              </p>
              <ul className="facts">
                <li>{t('114 ms p99, end to end', '114 ms p99, end to end')}</li>
                <li>{t('On call 24/7 under an SLA', '24/7 wachtdienst onder een SLA')}</li>
                <li>{t('Every action in a SHA-256 audit log', 'Elke actie in een SHA-256-auditlog')}</li>
              </ul>
              <a className="link" href="/security">
                {t('Read the security page', 'Lees de beveiligingspagina')}
              </a>
            </div>
            <div
              className="frame frame--split span-6 start-7"
              role="img"
              aria-label={t(
                'A drift check on EuroFreight’s four models: each within its threshold, p99 at 114 ms end to end.',
                'Een driftcontrole op de vier modellen van EuroFreight: elk binnen de drempel, p99 op 114 ms end to end.'
              )}
            >
              <div className="stage stage--fade-b">
                <Html className="at-rise fit" style={v({ '--w': '480px', '--fit-max': '480px', '--ay': '40px', '--ay-sm': '24px' })} html={driftTerminal(t)} data-ui-loop />
              </div>
            </div>
          </div>
        </div>
      </section>
    </Page>
  );
}
