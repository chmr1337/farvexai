/*
  The kit's UI fragments (assets/ui/<name>/fragment.html), rewritten to Farvex's own documents, names and
  numbers. Each returns the fragment's HTML for the page's language; the kit's ui.js animates them.
  Icons are the real marks fetched by icons.mjs into public/assets/icons (data-icon names the id).
  The suppliers in these screens are sample rows inside the product's UI, not Farvex customers.
*/
export type T = (en: string, nl: string) => string;

export const icon = (id: string) => `<img data-icon="${id}" src="/assets/icons/${id}.svg" alt="" width="24" height="24" loading="lazy" decoding="async">`;

export const TICK = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4.5 8.2 2.3 2.3 4.7-5"/></svg>';
const SEARCH = '<svg class="ui-icon" viewBox="0 0 16 16"><circle cx="7" cy="7" r="4.5"/><path d="m10.5 10.5 3 3"/></svg>';
const DOC_ICON = '<svg class="ui-icon" viewBox="0 0 16 16"><path d="M4 2.5h5l3 3v8H4z"/><path d="M9 2.5v3h3"/></svg>';
const MAIL_ICON = '<svg class="ui-icon" viewBox="0 0 16 16"><path d="M2.5 4.5h11v8h-11z"/><path d="m2.5 5 5.5 4 5.5-4"/></svg>';
const CHECK_SVG =
  '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4.5 8.2 2.3 2.3 4.7-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
/** the client's own mark, small, in the ink, for a fragment's breadcrumb */
export const MARK =
  '<svg class="ui-brand" aria-hidden="true" viewBox="108 108 384 384" fill="currentColor"><rect x="133.6" y="108" width="70.4" height="384"/><rect x="133.6" y="108" width="152" height="62.4"/><rect x="133.6" y="269.28" width="136" height="62.4"/><rect x="264.8" y="282.88" width="136" height="35.2"/><polygon points="400.8,273.28 447.2,300.48 400.8,327.68"/></svg>';

/* ------------------------------------------------------------------ doc: a chilled-transport invoice being read (hero) */
export function invoiceDoc(t: T) {
  return `<div class="ui ui-doc" data-ui="doc">
  <article class="ui-doc__page">
    <div class="ui-doc__label">${t('Invoice BK-3381 · page 1 of 1', 'Factuur BK-3381 · pagina 1 van 1')}</div>
    <div class="ui-doc__title">Brabant Koeltransport B.V.</div>
    <div class="ui-doc__text">${t('Chilled transport Venlo to Rotterdam on 2 December 2026, 26 pallets at 2 °C. Purchase order', 'Gekoeld transport Venlo naar Rotterdam op 2 december 2026, 26 pallets op 2 °C. Inkooporder')} <mark class="ui-doc__mark is-on">4500-1207</mark>.</div>
    <div class="ui-doc__text">${t('Freight €1,520.00, temperature log €45.00 and fuel surcharge', 'Vracht € 1.520,00, temperatuurlog € 45,00 en brandstoftoeslag')} <mark class="ui-doc__mark" data-kind="${t('Check', 'Controle')}" data-msg="${t('The surcharge is 13.7% of the freight. The contract allows 9.5%.', 'De toeslag is 13,7% van de vracht. Het contract staat 9,5% toe.')}" data-where="${t('Contract BK-2026 · clause 4', 'Contract BK-2026 · artikel 4')}">${t('€208.40', '€ 208,40')}</mark>.</div>
    <div class="ui-doc__text">${t('Subtotal €1,773.40, VAT 21% €372.41, total €2,145.81. Payment within 30 days of the invoice date.', 'Subtotaal € 1.773,40, btw 21% € 372,41, totaal € 2.145,81. Betaling binnen 30 dagen na factuurdatum.')}</div>
    <div class="ui-doc__text">${t('Delivered on 3 December at 06:15 and signed for at the cold store. CMR 0101347 attached.', 'Afgeleverd op 3 december om 06:15 en getekend bij de koelcel. CMR 0101347 bijgevoegd.')}</div>
  </article>
  <aside class="ui-doc__note ui-panel is-on" aria-live="polite">
    <div class="ui-doc__kind"><span class="ui-doc__dot"></span><span data-doc-kind>${t('Matched', 'Gekoppeld')}</span></div>
    <div class="ui-doc__msg" data-doc-msg>${t('Purchase order 4500-1207 is open for €1,773.40.', 'Inkooporder 4500-1207 staat open voor € 1.773,40.')}</div>
    <div class="ui-doc__where" data-doc-where>SAP S/4HANA · ${t('purchase orders', 'inkooporders')}</div>
  </aside>
</div>`;
}

/* ------------------------------------------------------------------ window: every document in a thread with its agent (app-frame list) */
export function threadsWindow(t: T) {
  const rows: Array<[string, number, string, string, string, string, string]> = [
    // initials, tone, supplier, document, status class, status, age
    ['DR', 4, t('Customs Rotterdam', 'Douane Rotterdam'), t('Customs ticket TK-802 · €18,240.00', 'Douaneticket TK-802 · € 18.240,00'), 'is-you', t('Asks you', 'Vraagt u'), '2m'],
    ['BK', 2, 'Brabant Koeltransport', t('Invoice BK-3381 · €2,145.81', 'Factuur BK-3381 · € 2.145,81'), '', t('Checking', 'Controleert'), '4m'],
    ['MC', 5, 'Maas Container Lines', t('Bill of lading ML-55190 · €7,320.00', 'Cognossement ML-55190 · € 7.320,00'), '', t('Reading', 'Leest'), '6m'],
    ['RP', 3, 'Rotterdam Port Services', t('Terminal invoice 22-0433 · €1,960.00', 'Terminalfactuur 22-0433 · € 1.960,00'), 'is-done', t('Booked', 'Geboekt'), '9m'],
    ['VW', 1, 'Van der Wal Transport', t('Freight bill FX-9851 · €5,823.13', 'Vrachtbrief FX-9851 · € 5.823,13'), 'is-done', t('Booked', 'Geboekt'), '12m'],
    ['SF', 3, 'Schiedam Fuel', t('Fuel card statement 12/2026 · €3,402.17', 'Tankpasoverzicht 12/2026 · € 3.402,17'), 'is-done', t('Booked', 'Geboekt'), '20m'],
    ['GP', 1, 'Groningen Pallet Pool', t('Pallet invoice GP-917 · €486.40', 'Palletfactuur GP-917 · € 486,40'), 'is-done', t('Booked', 'Geboekt'), '27m'],
    ['DT', 2, 'Delft Tyre Service', t('Workshop invoice DT-2231 · €1,118.90', 'Werkplaatsfactuur DT-2231 · € 1.118,90'), 'is-done', t('Booked', 'Geboekt'), '35m'],
    ['VS', 4, 'Vlaardingen Storage', t('Warehouse rent, January · €9,750.00', 'Opslaghuur januari · € 9.750,00'), 'is-done', t('Booked', 'Geboekt'), '48m'],
    ['HF', 5, 'Hoek Ferry Line', t('Ferry tickets HF-7802 · €612.00', 'Veerkaartjes HF-7802 · € 612,00'), 'is-done', t('Booked', 'Geboekt'), '1h'],
  ];
  return `<div class="ui ui-panel ui-win" data-ui="window" data-open="${t('Reading', 'Leest')}" data-work="${t('Checking', 'Controleert')}" data-done="${t('Booked', 'Geboekt')}">
  <div class="ui-win__bar">
    <span class="ui-dots" aria-hidden="true"><i></i><i></i><i></i></span>
    <span class="ui-win__crumb">${MARK}EuroFreight <i>/</i> <b>${t('Threads', 'Threads')}</b></span>
    <span class="ui-spacer"></span>
    <span class="ui-win__search" aria-hidden="true">${SEARCH}<span class="ui-win__ph">${t('Search', 'Zoeken')}</span><span class="ui-kbd">/</span></span>
  </div>
  <div class="ui-win__body">
    <nav class="ui-win__side" aria-hidden="true">
      <span class="ui-win__nav is-on"><svg class="ui-icon" viewBox="0 0 16 16"><path d="M2.5 9h3l1 1.5h3l1-1.5h3"/><path d="M2.5 9 4 3.5h8L13.5 9v3.5h-11z"/></svg>${t('Threads', 'Threads')}<em>128</em></span>
      <span class="ui-win__nav"><svg class="ui-icon" viewBox="0 0 16 16"><circle cx="8" cy="6" r="2.5"/><path d="M3.5 13.5c.6-2.3 2.4-3.5 4.5-3.5s3.9 1.2 4.5 3.5"/></svg>${t('Asks you', 'Vraagt u')}<em>3</em></span>
      <span class="ui-win__nav"><svg class="ui-icon" viewBox="0 0 16 16"><path d="m3.5 8.4 2.8 2.8 6.2-6.4"/></svg>${t('Booked', 'Geboekt')}</span>
      <span class="ui-win__label">${t('Ledgers', 'Administraties')}</span>
      <span class="ui-win__nav"><span class="ui-win__hash">#</span>Exact</span>
      <span class="ui-win__nav"><span class="ui-win__hash">#</span>SAP</span>
    </nav>
    <div class="ui-win__main">
      <div class="ui-win__cols" aria-hidden="true"><span>${t('Supplier', 'Leverancier')}</span><span>Document</span><span>${t('Agent', 'Agent')}</span><span>${t('Age', 'Tijd')}</span></div>
      <ul class="ui-win__rows">
        ${rows
          .map(
            ([ini, tone, who, sub, cls, st, age]) =>
              `<li class="ui-win__row" data-row><span class="ui-avatar" data-tone="${tone}">${ini}</span><span class="ui-win__who">${who}</span><span class="ui-win__sub">${sub}</span><span class="ui-win__st${cls ? ' ' + cls : ''}" data-st>${st}</span><span class="ui-win__age">${age}</span></li>`
          )
          .join('\n        ')}
      </ul>
    </div>
  </div>
</div>`;
}

/* ------------------------------------------------------------------ chat: the open thread, the agent asking before it books */
export function customsThread(t: T) {
  return `<div class="ui ui-panel ui-chat" data-ui="chat">
  <div class="ui-head">
    <span class="ui-agent" aria-hidden="true"></span>
    <div class="ui-title">${t('TK-802 · Customs Rotterdam', 'TK-802 · Douane Rotterdam')}</div>
    <span class="ui-chat__online">${t('Waiting for you', 'Wacht op u')}</span>
    <span class="ui-spacer"></span>
  </div>
  <div class="ui-chat__body">
    <div class="ui-chat__day">${t('Today, 09:12', 'Vandaag, 09:12')}</div>
    <div class="ui-msg ui-msg--bot">
      <span class="ui-agent ui-msg__av" aria-hidden="true"></span>
      <span class="ui-msg__col"><span class="ui-chat__answer">${t('Duties and VAT on TK-802 come to <b>€18,240.00</b>. That is over your €10,000 limit, so I stopped before booking.', 'Invoerrechten en btw op TK-802 komen op <b>€ 18.240,00</b>. Dat is boven uw grens van € 10.000, dus ik ben gestopt vóór het boeken.')}</span></span>
    </div>
    <div class="ui-msg ui-msg--me" data-chat-q>
      <span class="ui-msg__text">${t('Do the CMR and the declaration match?', 'Kloppen de CMR en de aangifte met elkaar?')}</span>
    </div>
    <div class="ui-msg ui-msg--bot" data-chat-a>
      <span class="ui-agent ui-msg__av" aria-hidden="true"></span>
      <span class="ui-msg__col">
        <span class="ui-chat__answer">${t('Yes. Both list 26 pallets, 14,880 kg and container MSKU 418220-7. Ledger 1600 is ready once you approve.', 'Ja. Beide noemen 26 pallets, 14.880 kg en container MSKU 418220-7. Grootboek 1600 staat klaar na uw akkoord.')}</span>
        <span class="ui-chat__srcs">
          <span class="ui-chat__src">${DOC_ICON}TK-802.pdf</span>
          <span class="ui-chat__src">${DOC_ICON}CMR 0101347.pdf</span>
        </span>
      </span>
    </div>
    <div class="ui-msg ui-msg--me">
      <span class="ui-msg__text">${t('Approved for ledger 1600. Go ahead and book it.', 'Akkoord voor grootboek 1600. Boek het maar in.')}</span>
    </div>
    <div class="ui-msg ui-msg--bot">
      <span class="ui-agent ui-msg__av" aria-hidden="true"></span>
      <span class="ui-msg__col"><span class="ui-chat__answer">${t('Booked in Exact Online, journal 70. Audit entry 88412 holds your approval.', 'Geboekt in Exact Online, dagboek 70. Auditregel 88412 bevat uw akkoord.')}</span></span>
    </div>
  </div>
  <div class="ui-chat__input">
    <span class="ui-chat__ph">${t('Reply to the agent', 'Antwoord de agent')}</span>
    <span class="ui-chat__send" aria-hidden="true"><svg viewBox="0 0 16 16" width="14" height="14"><path d="M8 13V3.5M3.8 7.5 8 3.3l4.2 4.2" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
  </div>
</div>`;
}

/* ------------------------------------------------------------------ files: what one morning's mail brought in (step: read) */
export function morningFiles(t: T) {
  const file = (ic: string, name: string, kind: string) =>
    `<li class="ui-file is-done"><span class="ui-file__icon">${ic}</span><span class="ui-file__name">${name}</span><span class="ui-file__kind">${kind}</span><span class="ui-file__bar"><i></i></span><span class="ui-file__check">${CHECK_SVG}</span></li>`;
  const glyph =
    '<svg class="ui-file__glyph" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.25 2.75h8L18.75 7.25v14H6.25z"/><path d="M14 2.75v4.75h4.75M9 12.5h6.5M9 15.5h6.5M9 18.5h4"/></svg>';
  return `<div class="ui ui-files" data-ui="files" data-reading="${t('Reading {n} of {total}', '{n} van {total} gelezen')}">
  <div class="ui-files__status"><span class="ui-dot"></span><span data-files-status>${t('6 files read from morning mail', '6 bestanden uit ochtendmail gelezen')}</span></div>
  <ul class="ui-files__grid">
    ${file(icon('pdf'), 'BK-3381.pdf', t('Invoice', 'Factuur'))}
    ${file(icon('pdf'), 'CMR 0101347.pdf', 'CMR')}
    ${file(icon('pdf'), 'TK-802.pdf', t('Customs', 'Douane'))}
    ${file(icon('xml'), '22-0433.xml', t('UBL invoice', 'UBL-factuur'))}
    ${file(icon('pdf'), 'ML-55190.pdf', t('Bill of lading', 'Cognossement'))}
    ${file(glyph, t('Temperature log.csv', 'Temperatuurlog.csv'), 'CSV')}
  </ul>
</div>`;
}

/* ------------------------------------------------------------------ checklist: the checks on one invoice (step: check) */
export function invoiceChecks(t: T) {
  const items: Array<[string, boolean]> = [
    [t('IBAN checksum and bank account on file', 'IBAN-checksum en rekening bekend'), true],
    [t('KvK and VAT number found', 'KvK- en btw-nummer gevonden'), true],
    [t('Purchase order 4500-1207 matched', 'Inkooporder 4500-1207 gekoppeld'), true],
    [t('Total under the €10,000 limit', 'Totaal onder de grens van € 10.000'), true],
    [t('Fuel surcharge within the contract', 'Brandstoftoeslag binnen het contract'), false],
  ];
  const done = items.filter((i) => i[1]).length;
  return `<div class="ui ui-panel ui-checks" data-ui="checklist">
  <div class="ui-checks__head">
    <div class="ui-title">${t('Checks on BK-3381', 'Controles op BK-3381')}</div>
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

/* ------------------------------------------------------------------ notify: what lands in the ledger (step: book) */
export function ledgerNotify(t: T) {
  return `<div class="ui ui-notify" data-ui="notify">
  <ul class="ui-notify__list" data-notify-list>
    <li class="ui-note"><span class="ui-agent ui-note__av" aria-hidden="true"></span><span class="ui-note__text"><span class="ui-note__title">${t('Booked in Exact Online', 'Geboekt in Exact Online')}<time>${t('now', 'nu')}</time></span><span class="ui-note__body">${t('FX-9851, journal 70, €5,823.13', 'FX-9851, dagboek 70, € 5.823,13')}</span></span><span class="ui-btn ui-btn--sm ui-note__btn">${t('Open', 'Open')}</span></li>
    <li class="ui-note"><span class="ui-note__ico"><svg class="ui-icon" viewBox="0 0 16 16"><path d="M8 1.8 13 4v3.6c0 3-2.1 5.4-5 6.6-2.9-1.2-5-3.6-5-6.6V4z"/></svg></span><span class="ui-note__text"><span class="ui-note__title">${t('Audit entry 88413 sealed', 'Auditregel 88413 verzegeld')}<time>${t('now', 'nu')}</time></span><span class="ui-note__body">SHA-256 · ${t('who, what, which rule', 'wie, wat, welke regel')}</span></span></li>
    <li class="ui-note"><span class="ui-avatar ui-note__av" data-tone="3">SV</span><span class="ui-note__text"><span class="ui-note__title">${t('Sanne Visser approved TK-802', 'Sanne Visser keurde TK-802 goed')}<time>8m</time></span><span class="ui-note__body">${t('€18,240.00, over the €10,000 limit', '€ 18.240,00, boven de grens van € 10.000')}</span></span></li>
  </ul>
</div>`;
}

/* ------------------------------------------------------------------ search: the private archive, answered with the page (split frame) */
export function archiveSearch(t: T) {
  const row = (ic: string, title: string, meta: string, sel = false) =>
    `<li class="ui-search__row${sel ? ' is-sel' : ''}"><span class="ui-search__ico">${ic}</span><span class="ui-search__t">${title}</span><span class="ui-search__m">${meta}</span></li>`;
  return `<div class="ui ui-panel ui-search" data-ui="search">
  <div class="ui-search__field">
    <svg class="ui-icon" viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.5"/><path d="m10.5 10.5 3 3"/></svg>
    <span class="ui-search__q"><span data-search-q>${t('demurrage Maas', 'demurrage Maas')}</span><i class="ui-search__caret"></i></span>
    <kbd class="ui-search__kbd">Ctrl K</kbd>
  </div>
  <div class="ui-search__group">${t('Sources, with the page', 'Bronnen, met pagina')}</div>
  <ul class="ui-search__list" data-search-list>
    ${row(DOC_ICON, t('Contract <b>Maas</b> Lines, §7.2', 'Contract <b>Maas</b> Lines, §7.2'), t('p. 9', 'p. 9'), true)}
    ${row(MAIL_ICON, t('Re: <b>demurrage</b> ML-54977', 'Re: <b>demurrage</b> ML-54977'), t('Mail', 'Mail'))}
    ${row(DOC_ICON, t('Bill of lading ML-54977', 'Cognossement ML-54977'), t('p. 2', 'p. 2'))}
    ${row(DOC_ICON, t('Terminal tariff 2026', 'Terminaltarief 2026'), t('p. 14', 'p. 14'))}
  </ul>
  <div class="ui-search__foot"><span><kbd>&uarr;</kbd><kbd>&darr;</kbd> ${t('to move', 'verplaatsen')}</span><span><kbd>Enter</kbd> ${t('to open', 'openen')}</span></div>
</div>`;
}
