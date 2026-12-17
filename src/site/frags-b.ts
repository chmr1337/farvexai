/*
  The kit's UI fragments for /case-studies, /security and /pre-deployment-checklist, rewritten to Farvex's
  own documents, names and numbers (assets/ui/<name>/fragment.html). Each returns the fragment's HTML for
  the page's language; the kit's ui.js animates them. The carriers, entities and people in these screens
  are sample rows inside the product's UI (the same sample world as the home page), not Farvex customers.
  Interactive parts of the kit's markup (switches, buttons) are spans here: the screens are pictures.
*/
import { MARK, TICK, type T } from './frags';

const SEARCH = '<svg class="ui-icon" viewBox="0 0 16 16"><circle cx="7" cy="7" r="4.5"/><path d="m10.5 10.5 3 3"/></svg>';
const INBOX = '<svg class="ui-icon" viewBox="0 0 16 16"><path d="M2.5 9h3l1 1.5h3l1-1.5h3"/><path d="M2.5 9 4 3.5h8L13.5 9v3.5h-11z"/></svg>';
const PERSON = '<svg class="ui-icon" viewBox="0 0 16 16"><circle cx="8" cy="6" r="2.5"/><path d="M3.5 13.5c.6-2.3 2.4-3.5 4.5-3.5s3.9 1.2 4.5 3.5"/></svg>';
const DONE = '<svg class="ui-icon" viewBox="0 0 16 16"><path d="m3.5 8.4 2.8 2.8 6.2-6.4"/></svg>';
const CLOCK = '<svg class="ui-icon" viewBox="0 0 16 16"><circle cx="8" cy="8" r="5.5"/><path d="M8 5v3l2 1.5"/></svg>';
const SHIELD = '<svg class="ui-icon" viewBox="0 0 16 16"><path d="M8 1.8 13 4v3.6c0 3-2.1 5.4-5 6.6-2.9-1.2-5-3.6-5-6.6V4z"/></svg>';
const SHIELD_OK =
  '<svg class="ui-icon ui-toggles__ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.8 13 4v3.6c0 3-2.1 5.4-5 6.6-2.9-1.2-5-3.6-5-6.6V4z"/><path d="m5.8 8 1.6 1.6 3-3.2"/></svg>';
const LEDGER = '<svg class="ui-icon" viewBox="0 0 16 16"><rect x="2" y="3.5" width="12" height="9" rx="1.5"/><path d="M2 6.5h12M4.5 10h2"/></svg>';
const OK_SVG =
  '<svg class="ui-cursor__ok" viewBox="0 0 16 16" aria-hidden="true"><path d="m4.5 8.2 2.3 2.3 4.7-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';

type Row = [avatar: string, who: string, sub: string, cls: string, status: string, age: string];

/** the window's breadcrumb, search box, side bar and rows, in the kit's markup */
function win(
  words: { open: string; work: string; done: string },
  crumb: [string, string],
  search: string,
  side: string,
  cols: [string, string, string, string],
  rows: Row[],
  hideAge = false
) {
  const age = hideAge ? ' ly-cut-hide' : '';
  return `<div class="ui ui-panel ui-win" data-ui="window" data-open="${words.open}" data-work="${words.work}" data-done="${words.done}">
  <div class="ui-win__bar">
    <span class="ui-dots" aria-hidden="true"><i></i><i></i><i></i></span>
    <span class="ui-win__crumb">${MARK}${crumb[0]} <i>/</i> <b>${crumb[1]}</b></span>
    <span class="ui-spacer"></span>
    <span class="ui-win__search" aria-hidden="true">${SEARCH}<span class="ui-win__ph">${search}</span><span class="ui-kbd">/</span></span>
  </div>
  <div class="ui-win__body">
    <nav class="ui-win__side" aria-hidden="true">
      ${side}
    </nav>
    <div class="ui-win__main">
      <div class="ui-win__cols" aria-hidden="true"><span>${cols[0]}</span><span>${cols[1]}</span><span>${cols[2]}</span><span class="ui-win__age${age}">${cols[3]}</span></div>
      <ul class="ui-win__rows">
        ${rows
          .map(
            ([av, who, sub, cls, st, a]) =>
              `<li class="ui-win__row" data-row>${av}<span class="ui-win__who">${who}</span><span class="ui-win__sub">${sub}</span><span class="ui-win__st${cls ? ' ' + cls : ''}" data-st>${st}</span><span class="ui-win__age${age}">${a}</span></li>`
          )
          .join('\n        ')}
      </ul>
    </div>
  </div>
</div>`;
}

const av = (initials: string, tone: number) => `<span class="ui-avatar" data-tone="${tone}">${initials}</span>`;
const agentAv = '<span class="ui-avatar ui-agent" aria-hidden="true"></span>';
const nav = (ic: string, label: string, em = '', on = false) =>
  `<span class="ui-win__nav${on ? ' is-on' : ''}">${ic}${label}${em ? `<em>${em}</em>` : ''}</span>`;
const hash = (label: string) => `<span class="ui-win__nav"><span class="ui-win__hash">#</span>${label}</span>`;
const sideLabel = (label: string) => `<span class="ui-win__label">${label}</span>`;

/* ================================================================== /case-studies */

/* ------------------------------------------------------------------ window: EuroFreight's shipping bills (hero) */
export function billsWindow(t: T) {
  const received = t('Received', 'Ontvangen');
  const posted = t('Posted', 'Geboekt');
  return win(
    { open: received, work: t('Checking', 'Controleert'), done: posted },
    ['EuroFreight', t('Shipping bills', 'Vrachtbrieven')],
    t('Search', 'Zoeken'),
    [
      nav(INBOX, t('Shipping bills', 'Vrachtbrieven'), '', true),
      nav(PERSON, t('For a person', 'Voor een mens'), '1'),
      nav(DONE, posted),
      sideLabel(t('Ledger', 'Administratie')),
      hash('Exact Online'),
    ].join('\n      '),
    [t('Carrier', 'Vervoerder'), t('Shipping bill', 'Vrachtbrief'), t('Agent', 'Agent'), t('Age', 'Tijd')],
    [
      [av('MC', 5), 'Maas Container Lines', t('ML-55190 · €7,320.00', 'ML-55190 · € 7.320,00'), '', received, t('now', 'nu')],
      [av('RP', 3), 'Rotterdam Port Services', t('22-0433 · €1,960.00', '22-0433 · € 1.960,00'), '', received, t('now', 'nu')],
      [av('BK', 2), 'Brabant Koeltransport', t('BK-3381 · €2,145.81', 'BK-3381 · € 2.145,81'), '', received, '1m'],
      [av('DR', 4), t('Customs Rotterdam', 'Douane Rotterdam'), t('TK-802 · over your limit', 'TK-802 · boven uw grens'), 'is-you', t('For a person', 'Voor een mens'), '2m'],
      [av('VW', 1), 'Van der Wal Transport', t('FX-9851 · €5,823.13', 'FX-9851 · € 5.823,13'), 'is-done', posted, '3m'],
      [av('SF', 3), 'Schiedam Fuel', t('12/2026 · €3,402.17', '12/2026 · € 3.402,17'), 'is-done', posted, '5m'],
      [av('GP', 1), 'Groningen Pallet Pool', t('GP-917 · €486.40', 'GP-917 · € 486,40'), 'is-done', posted, '8m'],
      [av('DT', 2), 'Delft Tyre Service', t('DT-2231 · €1,118.90', 'DT-2231 · € 1.118,90'), 'is-done', posted, '11m'],
      [av('VS', 4), 'Vlaardingen Storage', t('VS-0112 · €9,750.00', 'VS-0112 · € 9.750,00'), 'is-done', posted, '14m'],
      [av('HF', 5), 'Hoek Ferry Line', t('HF-7802 · €612.00', 'HF-7802 · € 612,00'), 'is-done', posted, '20m'],
    ]
  );
}

/* ------------------------------------------------------------------ notify: what lands at EuroFreight (results card) */
export function freightNotify(t: T) {
  return `<div class="ui ui-notify" data-ui="notify">
  <ul class="ui-notify__list" data-notify-list>
    <li class="ui-note"><span class="ui-agent ui-note__av" aria-hidden="true"></span><span class="ui-note__text"><span class="ui-note__title">${t('Posted to Exact Online', 'Geboekt in Exact Online')}<time>${t('now', 'nu')}</time></span><span class="ui-note__body">${t('FX-9851 · journal 70 · €5,823.13', 'FX-9851 · dagboek 70 · € 5.823,13')}</span></span><span class="ui-btn ui-btn--sm ui-note__btn">${t('Open', 'Open')}</span></li>
    <li class="ui-note"><span class="ui-note__ico">${DONE}</span><span class="ui-note__text"><span class="ui-note__title">${t('IBAN checksum valid', 'IBAN-checksum klopt')}<time>${t('now', 'nu')}</time></span><span class="ui-note__body">${t('Dutch bank check, before posting', 'Nederlandse bankcontrole, vóór het boeken')}</span></span></li>
    <li class="ui-note"><span class="ui-avatar ui-note__av" data-tone="3">SV</span><span class="ui-note__text"><span class="ui-note__title">${t('Sanne Visser took TK-802', 'Sanne Visser nam TK-802')}<time>6m</time></span><span class="ui-note__body">${t('Customs ticket over the €10,000 limit', 'Douaneticket boven de grens van € 10.000')}</span></span></li>
  </ul>
</div>`;
}

/* ------------------------------------------------------------------ checklist: one ledger line at Nexus (results card) */
export function ledgerChecks(t: T) {
  const items: Array<[string, boolean]> = [
    [t('EU VAT rate matched', 'EU-btw-tarief gekoppeld'), true],
    [t('Reverse charge applied', 'Btw verlegd'), true],
    [t('Rabobank IBAN checksum', 'Rabobank-IBAN-checksum'), false],
    [t('Clean match, ready to commit', 'Schone match, klaar om te boeken'), false],
  ];
  const done = items.filter((i) => i[1]).length;
  return `<div class="ui ui-panel ui-checks" data-ui="checklist">
  <div class="ui-checks__head">
    <div class="ui-title">${t('Checks on ledger line 4471', 'Controles op boekregel 4471')}</div>
    <span class="ui-spacer"></span>
    <div class="ui-meta" data-checks-count>${t(`${done} of ${items.length}`, `${done} van ${items.length}`)}</div>
  </div>
  <div class="ui-checks__bar"><i data-checks-bar style="--k:${done / items.length}"></i></div>
  <ul class="ui-checks__list">
    ${items
      .map(
        ([label, isDone]) =>
          `<li class="ui-check${isDone ? ' is-done' : ''}"><span class="ui-check__box">${TICK.replace(' aria-hidden="true"', '')}</span><span class="ui-check__label">${label}</span></li>`
      )
      .join('\n    ')}
  </ul>
</div>`;
}

/* ------------------------------------------------------------------ window: Nexus reconciling ledger lines per entity (chapter) */
export function reconWindow(t: T) {
  const queued = t('Queued', 'In wachtrij');
  const done = t('Committed', 'Geboekt');
  const entity = (code: string) => t(`Entity ${code}`, `Entiteit ${code}`);
  return win(
    { open: queued, work: t('Matching', 'Koppelt'), done },
    ['Nexus', t('VAT reconciliation', 'Btw-afstemming')],
    t('Search', 'Zoeken'),
    [
      nav(LEDGER, t('Ledger lines', 'Boekregels'), '', true),
      nav(PERSON, t('For review', 'Ter review'), '1'),
      nav(DONE, done),
      sideLabel(t('Entities', 'Entiteiten')),
      hash('NL'),
      hash('DE'),
      hash('FR'),
    ].join('\n      '),
    [t('Entity', 'Entiteit'), t('Ledger line', 'Boekregel'), t('Agent', 'Agent'), t('Age', 'Tijd')],
    [
      [av('NL', 1), entity('NL-0142'), t('4471 · €12,400.00 · 21%', '4471 · € 12.400,00 · 21%'), '', queued, t('now', 'nu')],
      [av('DE', 3), entity('DE-0388'), t('4472 · reverse charge', '4472 · btw verlegd'), '', queued, t('now', 'nu')],
      [av('BE', 4), entity('BE-0219'), t('4468 · rate differs', '4468 · tarief wijkt af'), 'is-you', t('For review', 'Ter review'), '1m'],
      [av('NL', 1), entity('NL-0077'), t('4466 · €3,180.00 · 9%', '4466 · € 3.180,00 · 9%'), 'is-done', done, '2m'],
      [av('FR', 5), entity('FR-0071'), t('4465 · intra-EU supply', '4465 · intracommunautair'), 'is-done', done, '3m'],
      [av('NL', 1), entity('NL-0214'), t('4463 · €880.00 · 21%', '4463 · € 880,00 · 21%'), 'is-done', done, '4m'],
      [av('DE', 3), entity('DE-0102'), t('4460 · €15,020.00 · 19%', '4460 · € 15.020,00 · 19%'), 'is-done', done, '6m'],
      [av('NL', 1), entity('NL-0331'), t('4458 · IBAN checked', '4458 · IBAN gecontroleerd'), 'is-done', done, '7m'],
      [av('FR', 5), entity('FR-0190'), t('4455 · €2,240.00 · 20%', '4455 · € 2.240,00 · 20%'), 'is-done', done, '9m'],
      [av('BE', 4), entity('BE-0044'), t('4451 · €610.00 · 21%', '4451 · € 610,00 · 21%'), 'is-done', done, '12m'],
    ]
  );
}

/* ------------------------------------------------------------------ cursor: a reviewer approves the held line (chapter action) */
export function exceptionCursor(t: T) {
  return `<div class="ui ui-panel ui-cursor" data-ui="cursor">
  <div class="ui-head">
    <span class="ui-agent" aria-hidden="true"></span>
    <div class="ui-title">${t('Held line, entity BE-0219', 'Vastgehouden regel, entiteit BE-0219')}</div>
    <span class="ui-spacer"></span>
    <span class="ui-chip ui-cursor__state" data-cur-state data-done="${t('Committed', 'Geboekt')}">${t('For review', 'Ter review')}</span>
  </div>
  <div class="ui-cursor__body">
    <div class="ui-cursor__text">${t('Line 4468 does not match the VAT rule for its entity, so I held it for a reviewer.', 'Regel 4468 klopt niet met de btw-regel van de entiteit, dus ik hield hem vast voor een reviewer.')}</div>
    <div class="ui-cursor__row">
      <span class="ui-cursor__ico" aria-hidden="true">${LEDGER}</span>
      <span class="ui-cursor__what"><span class="ui-cursor__name">${t('Book line 4468 at 6%', 'Boek regel 4468 tegen 6%')}</span><span class="ui-cursor__sub" data-cur-sub data-done="${t('Committed just now', 'Zojuist geboekt')}">${t('Waits for a reviewer', 'Wacht op een reviewer')}</span></span>
      <span class="ui-cursor__amt">${t('€1,240.00', '€ 1.240,00')}</span>
    </div>
  </div>
  <div class="ui-cursor__foot">
    <span class="ui-cursor__hint"><span class="ui-kbd">Ctrl</span><span class="ui-kbd">Enter</span></span>
    <span class="ui-spacer"></span>
    <span class="ui-btn ui-btn--ghost">${t('Send back', 'Terugsturen')}</span>
    <span class="ui-btn ui-cursor__go" data-cur-btn data-busy="${t('Committing', 'Boekt')}" data-done="${t('Committed', 'Geboekt')}"><span class="ui-spin ui-cursor__spin" aria-hidden="true"></span>${OK_SVG}<span data-cur-label>${t('Approve and commit', 'Goedkeuren en boeken')}</span></span>
  </div>
</div>`;
}

/* ================================================================== /security */

/* ------------------------------------------------------------------ toggles: what the invoice agent may do (hero)
   The kit flips rows 3, 1 and 4 in turn (index 2, 0, 3); rows 2 and 5 never move, so the safe freeze stays on. */
export function agentToggles(t: T) {
  const rows: Array<[string, string, boolean]> = [
    [t('Book entries under €10,000', 'Boeken onder € 10.000'), t('Over your limit, it asks a person', 'Boven uw grens vraagt hij een mens'), true],
    [t('Write to Exact Online and SAP', 'Schrijven naar Exact Online en SAP'), t('Two-phase commit, one audit line', 'Two-phase commit, één auditregel'), true],
    [t('Read the customs mailbox', 'De douanemailbox lezen'), t('Customs annexes and CMRs', 'Douanebijlagen en CMR’s'), false],
    [t('Answer from the archive', 'Antwoorden uit het archief'), t('With the page it came from', 'Met de pagina waar het vandaan komt'), true],
    [t('Freeze on an anomaly', 'Stoppen bij een afwijking'), t('Circuit breaker, then a person', 'Circuit breaker, daarna een mens'), true],
  ];
  const on = rows.filter((r) => r[2]).length;
  return `<div class="ui ui-panel ui-toggles" data-ui="toggles">
  <div class="ui-head">
    ${SHIELD_OK}
    <div class="ui-title">${t('What the invoice agent may do', 'Wat de factuuragent mag')}</div>
    <span class="ui-spacer"></span>
    <div class="ui-meta" data-tg-count>${t(`${on} of ${rows.length} on`, `${on} van ${rows.length} aan`)}</div>
  </div>
  <ul class="ui-toggles__list">
    ${rows
      .map(
        ([label, sub, isOn]) =>
          `<li class="ui-tg"><span class="ui-tg__text"><span class="ui-tg__label">${label}</span><span class="ui-tg__sub">${sub}</span></span><span class="ui-switch${isOn ? ' is-on' : ''}"><i></i></span></li>`
      )
      .join('\n    ')}
  </ul>
</div>`;
}

/* ------------------------------------------------------------------ window: the append-only audit log (controls) */
export function auditWindow(t: T) {
  const writing = t('Writing', 'Schrijft');
  const sealed = t('Sealed', 'Verzegeld');
  const agent = t('Invoice agent', 'Factuuragent');
  return win(
    { open: writing, work: t('Hashing', 'Hasht'), done: sealed },
    ['Farvex', t('Audit log', 'Auditlog')],
    t('Search', 'Zoeken'),
    [
      nav(SHIELD, t('All entries', 'Alle regels'), '', true),
      nav(PERSON, t('Approvals', 'Goedkeuringen'), '1'),
      nav(CLOCK, t('Freezes', 'Stops')),
      sideLabel(t('Chain', 'Keten')),
      hash('SHA-256'),
    ].join('\n      '),
    [t('Actor', 'Actor'), t('Entry', 'Regel'), t('Seal', 'Zegel'), t('Age', 'Tijd')],
    [
      [agentAv, agent, t('88417 · held BK-3381, surcharge', '88417 · BK-3381 vastgehouden, toeslag'), '', writing, t('now', 'nu')],
      [agentAv, agent, t('88416 · matched PO 4500-1207', '88416 · inkooporder 4500-1207 gekoppeld'), '', writing, t('now', 'nu')],
      [agentAv, agent, t('88415 · read BK-3381.pdf', '88415 · BK-3381.pdf gelezen'), '', writing, '1m'],
      [agentAv, agent, t('88414 · booked TK-802, journal 70', '88414 · TK-802 geboekt, dagboek 70'), 'is-done', sealed, '3m'],
      [agentAv, agent, t('88413 · booked FX-9851, journal 70', '88413 · FX-9851 geboekt, dagboek 70'), 'is-done', sealed, '4m'],
      [av('SV', 3), 'Sanne Visser', t('88412 · approved TK-802', '88412 · TK-802 goedgekeurd'), 'is-done', sealed, '8m'],
      [av('MJ', 5), 'Mila Jansen', t('88411 · opened the audit log', '88411 · auditlog geopend'), 'is-done', sealed, '12m'],
      [agentAv, agent, t('88410 · read TK-802.pdf', '88410 · TK-802.pdf gelezen'), 'is-done', sealed, '15m'],
      [agentAv, agent, t('88409 · IBAN checksum, FX-9851', '88409 · IBAN-checksum, FX-9851'), 'is-done', sealed, '18m'],
      [agentAv, agent, t('88408 · read FX-9851.pdf', '88408 · FX-9851.pdf gelezen'), 'is-done', sealed, '21m'],
    ]
  );
}

/* ------------------------------------------------------------------ notify: the circuit breaker's safe freeze (controls action) */
export function freezeNotify(t: T) {
  return `<div class="ui ui-notify" data-ui="notify">
  <ul class="ui-notify__list" data-notify-list>
    <li class="ui-note"><span class="ui-note__ico">${SHIELD}</span><span class="ui-note__text"><span class="ui-note__title">${t('Safe freeze on FX-9852', 'Veilige stop op FX-9852')}<time>${t('now', 'nu')}</time></span><span class="ui-note__body">${t('The IBAN differs from the supplier record', 'De IBAN wijkt af van de leverancierskaart')}</span></span><span class="ui-btn ui-btn--sm ui-note__btn">${t('Open', 'Open')}</span></li>
    <li class="ui-note"><span class="ui-agent ui-note__av" aria-hidden="true"></span><span class="ui-note__text"><span class="ui-note__title">${t('Entry 88413 sealed', 'Regel 88413 verzegeld')}<time>4m</time></span><span class="ui-note__body">SHA-256 · ${t('who, what, which rule', 'wie, wat, welke regel')}</span></span></li>
    <li class="ui-note"><span class="ui-avatar ui-note__av" data-tone="3">SV</span><span class="ui-note__text"><span class="ui-note__title">${t('Sanne Visser approved TK-802', 'Sanne Visser keurde TK-802 goed')}<time>8m</time></span><span class="ui-note__body">${t('€18,240.00, over the €10,000 limit', '€ 18.240,00, boven de grens van € 10.000')}</span></span></li>
  </ul>
</div>`;
}

/* ================================================================== /pre-deployment-checklist */

/* ------------------------------------------------------------------ window: a run of the five checks (collage main piece; no time column) */
export function checksWindow(t: T) {
  const queued = t('Queued', 'Wacht');
  const passed = t('Passed', 'Geslaagd');
  const names = [t('Authorization', 'Autorisatie'), t('Reset tokens', 'Hersteltokens'), t('Input validation', 'Invoervalidatie'), 'CORS', t('Rate limits', 'Snelheidslimieten')];
  const num = (n: number) => av(`0${n}`, n);
  return win(
    { open: queued, work: t('Running', 'Bezig'), done: passed },
    ['Farvex', t('Pre-deployment', 'Vóór livegang')],
    t('Search', 'Zoeken'),
    [
      nav(SHIELD, t('All checks', 'Alle controles'), '10', true),
      nav(DONE, passed, '8'),
      nav(CLOCK, t('Open', 'Open'), '2'),
      sideLabel(t('Routes', 'Routes')),
      hash('/api/resources'),
      hash('/auth/reset'),
      hash('/api/login'),
    ].join('\n      '),
    [t('Check', 'Controle'), t('Request and answer', 'Verzoek en antwoord'), t('Result', 'Resultaat'), t('Age', 'Tijd')],
    [
      [num(1), names[0], t('owner reads ord_101 · 200 OK', 'eigenaar leest ord_101 · 200 OK'), 'is-done', passed, ''],
      [num(1), names[0], t('User B reads ord_101 · 403', 'gebruiker B leest ord_101 · 403'), 'is-done', passed, ''],
      [num(2), names[1], t('redeemed after 20 min · refused', 'na 20 min verzilverd · geweigerd'), 'is-done', passed, ''],
      [num(2), names[1], t('redeemed twice · refused', 'twee keer verzilverd · geweigerd'), 'is-done', passed, ''],
      [num(3), names[2], t('admin&#x27; OR &#x27;1&#x27;=&#x27;1 · bound as $1', 'admin&#x27; OR &#x27;1&#x27;=&#x27;1 · gebonden als $1'), 'is-done', passed, ''],
      [num(3), names[2], t('&lt;script&gt; · escaped as text', '&lt;script&gt; · als tekst getoond'), 'is-done', passed, ''],
      [num(4), names[3], t('phishing-clone.example · blocked', 'phishing-clone.example · geblokkeerd'), 'is-done', passed, ''],
      [num(4), names[3], t('* with credentials · rejected', '* met credentials · afgewezen'), 'is-done', passed, ''],
      [num(5), names[4], t('requests 1 to 5 · 200 OK', 'verzoek 1 tot 5 · 200 OK'), '', queued, ''],
      [num(5), names[4], t('request 6 in 8 s · 429', 'verzoek 6 in 8 s · 429'), '', queued, ''],
    ],
    true
  );
}

/* ------------------------------------------------------------------ checklist: the release report (collage small card; layout.js steps) */
export function reportChecks(t: T) {
  const items: Array<[string, boolean]> = [
    ['Authorization (IDOR)', true],
    ['Password reset token expiry', true],
    ['Input validation (SQLi and XSS)', true],
    ['CORS origin allow-list', true],
    ['Rate limiting', false],
  ];
  const done = items.filter((i) => i[1]).length;
  return `<div class="ui ui-panel ui-checks" data-ui="checklist">
  <div class="ui-checks__head">
    <div class="ui-title">${t('Release report', 'Releaserapport')}</div>
    <span class="ui-spacer"></span>
    <div class="ui-meta" data-checks-count>${t(`${done} of ${items.length} verified`, `${done} van ${items.length} geverifieerd`)}</div>
  </div>
  <div class="ui-checks__bar"><i data-checks-bar style="--k:${done / items.length}"></i></div>
  <ul class="ui-checks__list">
    ${items
      .map(
        ([label, isDone]) =>
          `<li class="ui-check${isDone ? ' is-done' : ''}" data-step><span class="ui-check__box">${TICK.replace(' aria-hidden="true"', '')}</span><span class="ui-check__label">${label}</span></li>`
      )
      .join('\n    ')}
  </ul>
</div>`;
}
