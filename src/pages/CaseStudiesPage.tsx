import '../styles/pages/case-studies.css';
import { useT } from '../context/AppContext';
import { Page } from '../site/Shell';
import { Closing } from '../site/Closing';
import { Html, v } from '../site/Html';
import { usePageMeta } from '../site/usePageMeta';
import { billsWindow, exceptionCursor, freightNotify, ledgerChecks, reconWindow } from '../site/frags-b';

/*
  /case-studies. Hero split (the EuroFreight bills on the lit ground); #results: the two customers as two
  open cards with their screens and the four figures of both deployments; #eurofreight (two screens): the
  before and after table, then the figures beside the quote; #nexus (two screens, the line-carries-colour
  moment on the surface ground): the chapter frame and the four steps, then the figures over the quote.
  Every figure and quote is the old page's.
*/
export function CaseStudiesPage() {
  const { t } = useT();
  usePageMeta(
    t('Case studies: EuroFreight and Nexus | Farvex AI', 'Praktijkvoorbeelden: EuroFreight en Nexus | Farvex AI'),
    t(
      'Two Farvex deployments measured end to end: 12,000 freight bills a month into Exact Online at EuroFreight, and VAT reconciliation for 400+ firms at Nexus.',
      'Twee Farvex-implementaties, gemeten van begin tot eind: 12.000 vrachtbrieven per maand in Exact Online bij EuroFreight en btw-afstemming voor 400+ bedrijven bij Nexus.'
    ),
    '/case-studies'
  );

  const overall: Array<[string, string]> = [
    ['88%', t('cut from document handling', 'minder tijd aan documenten')],
    [t('€420,000', '€ 420.000'), t('labour cost recovered a year', 'loonkosten per jaar bespaard')],
    [t('14,200', '14.200'), t('hours returned a year', 'uren per jaar teruggegeven')],
    [t('0.00%', '0,00%'), t('audit penalties incurred', 'opgelopen auditboetes')],
  ];

  const before = t('Before', 'Vóór');
  const after = t('With Farvex', 'Met Farvex');
  const efRows: Array<[string, string, string]> = [
    [t('Clearing a batch', 'Een batch verwerken'), t('Eight staff, two days', 'Acht medewerkers, twee dagen'), t('118 ms a bill, 24/7', '118 ms per vrachtbrief, 24/7')],
    [t('Waiting', 'Wachttijd'), t('Up to 48 hours unopened', 'Tot 48 uur ongeopend'), t('Posted to Exact Online with an audit trail', 'Direct in Exact Online, met auditlog')],
    [t('Overtime', 'Overwerk'), t('About €35,000 a month', 'Circa € 35.000 per maand'), t('Staff handle only the exceptions', 'Medewerkers doen alleen de uitzonderingen')],
    [t('Bank details', 'Bankgegevens'), t('Mistyped VAT and IBANs stalled payouts', 'Typefouten in btw en IBAN blokkeerden betalingen'), t('IBANs checked against the Dutch bank checksum', 'IBAN gecontroleerd tegen de Nederlandse bankchecksum')],
  ];
  const efFigures: Array<[string, string]> = [
    ['118 ms', t('median, bill to Exact Online', 'mediaan, vrachtbrief tot Exact Online')],
    [t('99.98%', '99,98%'), t('fields read correctly', 'velden correct gelezen')],
    [t('12,000', '12.000'), t('shipping bills a month', 'vrachtbrieven per maand')],
    [t('3 weeks', '3 weken'), t('from kickoff to live', 'van start tot livegang')],
  ];

  const nexusSteps: Array<[string, string]> = [
    [t('Ledgers arrive', 'Transacties komen binnen'), t('Exports and bank statements stream in by API from each entity.', 'Exports en bankafschriften komen per entiteit via de API binnen.')],
    [t('VAT rules apply', 'Btw-regels lopen'), t('Every line meets its EU rate and reverse-charge rule.', 'Elke regel krijgt het juiste EU-tarief en de verleggingsregel.')],
    [t('IBANs verified', 'IBAN gecontroleerd'), t('Counterparties pass the Rabobank check before approval.', 'Tegenpartijen doorstaan de Rabobank-controle vóór akkoord.')],
    [t('Exceptions routed', 'Uitzonderingen gemeld'), t('Edge cases go to a reviewer; clean matches commit and log.', 'Randgevallen gaan naar een reviewer; schone matches worden geboekt.')],
  ];
  const nexusStats: Array<[string, string]> = [
    ['400+', t('client firms', 'klantbedrijven')],
    ['100%', t('EU-hosted', 'gehost in de EU')],
    ['<140 ms', t('mean latency', 'gemiddelde latentie')],
    ['0', t('penalties in the DNB audit', 'boetes bij de DNB-audit')],
  ];

  return (
    <Page closing={<Closing />}>
      {/* ---------------------------------------------------------------- hero: split, EuroFreight's bills on the lit ground */}
      <section className="hero hero--split" id="cs-hero" data-enter aria-labelledby="hero-h">
        <div className="wrap">
          <div className="hero-text grid hero__grid">
            <div className="hero__text span-5">
              <p className="hero__kicker">
                <span className="dot" aria-hidden="true"></span>
                {t('Rotterdam and Amsterdam, in production', 'Rotterdam en Amsterdam, in productie')}
              </p>
              <h1 id="hero-h">{t('Two deployments, measured end to end', 'Twee implementaties, gemeten in productie')}</h1>
              <p className="hero__lead">
                {t(
                  'Freight and customs at EuroFreight in Rotterdam, VAT for 400+ firms at Nexus in Amsterdam, before and after.',
                  'Vracht en douane bij EuroFreight in Rotterdam, btw voor 400+ bedrijven bij Nexus in Amsterdam, vóór en na.'
                )}
              </p>
              <div className="btn-row">
                <a className="btn btn--primary" href="/book">
                  {t('Book a briefing', 'Plan een briefing')}
                </a>
                <a className="btn btn--secondary" href="#eurofreight">
                  {t('Read the EuroFreight case', 'Lees de EuroFreight-case')}
                </a>
              </div>
            </div>
            <div
              className="hero__media hero__media--ui span-6 start-7"
              role="img"
              aria-label={t(
                'EuroFreight’s shipping bills in Farvex: three just received, a customs ticket over the limit waiting for a person, the rest posted to Exact Online.',
                'De vrachtbrieven van EuroFreight in Farvex: drie net ontvangen, een douaneticket boven de grens dat op een mens wacht, de rest geboekt in Exact Online.'
              )}
              data-ui-pause-host
            >
              <div className="stage stage--fade-b">
                <Html className="at-rise fit to-edge" style={v({ '--ax': '32px', '--ay': '56px', '--fit-max': '600px' })} html={billsWindow(t)} data-ui-loop />
              </div>
              <div className="ly-float">
                <div className="ly-float__row">
                  <span className="ly-live">{t('Posted', 'Geboekt')}</span>
                  <span>118 ms</span>
                </div>
                <div className="ly-float__title">{t('Median from bill to Exact Online', 'Mediaan van vrachtbrief tot Exact Online')}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- results: customer-proof-row, two customers and the figures of both */}
      <section className="section" id="results" aria-labelledby="results-h">
        <div className="wrap">
          <div className="grid results__top">
            <h2 id="results-h" className="span-5">
              {t('What the two deployments changed', 'Wat de twee implementaties veranderden')}
            </h2>
            <div className="span-6 start-7">
              <p className="t-label muted">{t('Both deployments together', 'Beide implementaties samen')}</p>
              <dl className="results__figures">
                {overall.map(([value, label]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
          <div className="grid results__cards">
            <article className="card card--open span-6">
              <p className="t-label muted">EuroFreight Logistics B.V.</p>
              <h3>{t('Shipping bills into Exact Online', 'Vrachtbrieven in Exact Online')}</h3>
              <p>{t('12,000 a month, read, IBAN-checked and posted in 118 ms.', '12.000 per maand, gelezen, IBAN-gecontroleerd en geboekt in 118 ms.')}</p>
              <a className="link" href="#eurofreight">
                {t('Read the EuroFreight case', 'Lees de EuroFreight-case')}
              </a>
              <div
                className="panel"
                role="img"
                aria-label={t(
                  'Notifications at EuroFreight: a bill posted to Exact Online, an IBAN checksum passed and a customs ticket taken by a person.',
                  'Meldingen bij EuroFreight: een vrachtbrief geboekt in Exact Online, een IBAN-checksum geslaagd en een douaneticket opgepakt door een mens.'
                )}
                data-ui-pause-host
              >
                <div className="stage stage--fade-b">
                  <Html
                    className="at-rise fit"
                    style={v({ '--fit-max': '380px', '--ax': '32px', '--ay': 'calc(100% - 180px)', '--ay-sm': 'calc(100% - 180px)' })}
                    html={freightNotify(t)}
                    data-ui-loop
                  />
                </div>
              </div>
            </article>
            <article className="card card--open span-6">
              <p className="t-label muted">Nexus Corporate Finance</p>
              <h3>{t('VAT reconciled for 400+ firms', 'Btw afgestemd voor 400+ bedrijven')}</h3>
              <p>{t('Ledgers and Rabobank IBANs checked in under 140 ms, inside the EU.', 'Grootboeken en Rabobank-IBAN’s gecontroleerd in minder dan 140 ms, binnen de EU.')}</p>
              <a className="link" href="#nexus">
                {t('Read the Nexus case', 'Lees de Nexus-case')}
              </a>
              <div
                className="panel"
                role="img"
                aria-label={t(
                  'Checks on one ledger line at Nexus: the EU VAT rate and the reverse charge done, the Rabobank IBAN checksum and the commit still open.',
                  'Controles op één boekregel bij Nexus: het EU-btw-tarief en de verlegging gedaan, de Rabobank-IBAN-checksum en de boeking nog open.'
                )}
              >
                <div className="stage stage--fade-b">
                  <Html className="at-rise fit" style={v({ '--fit-max': '340px', '--ax': '32px', '--ay': '40px' })} html={ledgerChecks(t)} />
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- eurofreight: two screens, the table, then the figures beside the quote */}
      <section className="section g2" id="eurofreight" aria-labelledby="ef-h">
        <div className="wrap">
          <div className="group ef__top">
            <div className="grid">
              <h2 id="ef-h" className="span-5">
                {t('EuroFreight Logistics: 12,000 shipping bills a month', 'EuroFreight Logistics: 12.000 vrachtbrieven per maand')}
              </h2>
              <p className="t-lead muted span-6 start-7">
                {t(
                  'A Rotterdam carrier with 12,000 international shipping bills a month, all posted into Exact Online. Three weeks from kickoff to live.',
                  'Een Rotterdamse vervoerder met 12.000 internationale vrachtbrieven per maand, allemaal geboekt in Exact Online. Drie weken van start tot livegang.'
                )}
              </p>
            </div>
            <div className="ct ef__table" role="table" aria-label={t('EuroFreight before and with Farvex', 'EuroFreight vóór en met Farvex')}>
              <div className="grid ct__row ct__head" role="row">
                <span className="span-4" role="columnheader">
                  <span className="sr-only">{t('What changed', 'Wat er veranderde')}</span>
                </span>
                <span className="span-4" role="columnheader">
                  {before}
                </span>
                <span className="span-4" role="columnheader">
                  {after}
                </span>
              </div>
              {efRows.map(([label, was, now]) => (
                <div className="grid ct__row" role="row" key={label}>
                  <span className="span-4 ct__label" role="rowheader">
                    {label}
                  </span>
                  <span className="span-4 ef__was" role="cell" data-col={before}>
                    {was}
                  </span>
                  <span className="span-4 ef__now" role="cell" data-col={after}>
                    {now}
                  </span>
                </div>
              ))}
            </div>
          </div>
          <div className="group ef__voice">
            <div className="grid">
              <dl className="span-4 ef__figures">
                {efFigures.map(([value, label]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
              <figure className="quote span-7 start-6">
                <blockquote>
                  {t(
                    '“Farvex rebuilt our back office. Work that took eight full-time staff two days to clear is now posted to Exact Online before the ship has finished docking.”',
                    '“Farvex heeft onze backoffice opnieuw opgebouwd. Werk waar acht medewerkers twee dagen over deden, staat nu in Exact Online voordat het schip is aangemeerd.”'
                  )}
                </blockquote>
                {/* client slot: a 40px portrait of Jan-Willem de Boer (or EuroFreight's logo) replaces the initials */}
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
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- nexus: two screens on the surface ground, the line-carries-colour moment */}
      <section
        className="section g2 ground-surface"
        id="nexus"
        data-moment="line-carries-colour"
        data-moment-opts='{"from": "base"}'
        aria-labelledby="nexus-h"
      >
        <div className="wrap">
          <div className="group nexus__chapter">
            <div className="grid">
              <h2 id="nexus-h" className="span-5">
                {t('Nexus Corporate Finance: VAT for 400+ firms', 'Nexus Corporate Finance: btw voor 400+ bedrijven')}
              </h2>
              <div className="span-6 start-7 stack-4">
                <p className="muted">
                  {t(
                    'The Amsterdam firm reconciles European VAT for 400+ mid-market companies. Agents check each ledger and every Rabobank IBAN in under 140 ms, inside EU-only hosting.',
                    'Het Amsterdamse bedrijf stemt de Europese btw af voor 400+ middelgrote bedrijven. Agents controleren elk grootboek en elke Rabobank-IBAN in minder dan 140 ms, binnen hosting in de EU.'
                  )}
                </p>
                <a className="link" href="/security#hosting">
                  {t('See where Farvex runs', 'Bekijk waar Farvex draait')}
                </a>
              </div>
            </div>
            <div
              className="frame frame--hero nexus__frame"
              role="img"
              aria-label={t(
                'Nexus ledger lines per entity in Farvex: two queued, one held for a reviewer, the rest committed; the reviewer approves the held line.',
                'Boekregels per entiteit bij Nexus in Farvex: twee in de wachtrij, één vastgehouden voor een reviewer, de rest geboekt; de reviewer keurt de regel goed.'
              )}
              data-ui-pause-host
            >
              <div className="stage stage--fade-b" style={v({ '--pair': '900px' })}>
                <Html className="at-rise to-edge" style={v({ '--w': '720px', '--ay': '40px' })} html={reconWindow(t)} />
                <Html className="at-over" style={v({ '--by': '32px' })} html={exceptionCursor(t)} data-ui-loop />
              </div>
            </div>
            <ol className="grid nexus__steps">
              {nexusSteps.map(([name, line]) => (
                <li className="span-3" key={name}>
                  <p className="t-card">{name}</p>
                  <p className="muted">{line}</p>
                </li>
              ))}
            </ol>
          </div>
          <div className="group nexus__voice">
            <dl className="grid nexus__stats">
              {nexusStats.map(([value, label]) => (
                <div className="span-3" key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            <figure className="quote nexus__quote">
              <blockquote>
                {t(
                  '“The compliance guarantees, and the fact that nothing leaves the EU, are what carried us smoothly through the Dutch Central Bank audit.”',
                  '“De compliance-garanties, en het feit dat er niets de EU verlaat, hebben ons zonder problemen door de audit van De Nederlandsche Bank geholpen.”'
                )}
              </blockquote>
              {/* client slot: a 40px portrait of Marloes van der Meer (or Nexus's logo) replaces the initials */}
              <div className="person">
                <span className="avatar" aria-hidden="true">
                  MM
                </span>
                <div>
                  <b>Marloes van der Meer</b>
                  <span>{t('Chief Risk Officer, Nexus Corporate Finance', 'Chief Risk Officer, Nexus Corporate Finance')}</span>
                </div>
              </div>
            </figure>
          </div>
        </div>
      </section>
    </Page>
  );
}
