/*
  Fork C's UI fragments for /contact and /book: the kit's assets/ui/<name>/fragment.html (window, chat,
  integrations, stat, checklist), rewritten to Farvex's own words and numbers. Same rules as frags.ts: each
  returns the fragment's HTML for the page's language, the suppliers and figures inside the screens are
  sample rows of the product's UI (not Farvex customers or claims), and icons are the real marks in
  public/assets/icons.
*/
import { icon, TICK, MARK, type T } from './frags';

const SEARCH = '<svg class="ui-icon" viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.5"/><path d="m10.5 10.5 3 3"/></svg>';
const DOC_ICON = '<svg class="ui-icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5h5l3 3v8H4z"/><path d="M9 2.5v3h3"/></svg>';
const GLYPH =
  '<svg class="fc-win__glyph" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.25 2.75h8L18.75 7.25v14H6.25z"/><path d="M14 2.75v4.75h4.75M9 12.5h6.5M9 15.5h6.5M9 18.5h4"/></svg>';
const CHECK = '<svg viewBox="0 0 16 16"><path d="m4.5 8.2 2.3 2.3 4.7-5"/></svg>';

/* ------------------------------------------------------------------ window: the workflows Farvex runs (contact hero, the main piece)
   No row carries data-row, so the window holds this picture: the hero's one loop is the small card. */
export function workflowsWindow(t: T) {
  const rows: Array<[string, string, string, string, string, string]> = [
    // icon, workflow, route, a month, chip variant, status
    [icon('pdf'), t('Supplier invoices', 'Leveranciersfacturen'), t('PDF into Exact Online', 'Pdf naar Exact Online'), '900', '', 'Live'],
    [icon('pdf'), t('Freight bills', 'Vrachtbrieven'), t('Scans into SAP S/4HANA', 'Scans naar SAP S/4HANA'), t('1,200', '1.200'), '', 'Live'],
    [icon('xml'), t('UBL invoices', 'UBL-facturen'), t('XML into AFAS', 'XML naar AFAS'), '640', '', 'Live'],
    [icon('pdf'), t('Customs annexes', 'Douanebijlagen'), t('PDF into SAP S/4HANA', 'Pdf naar SAP S/4HANA'), '310', ' ui-chip--ink', t('Asks you', 'Vraagt u')],
    [GLYPH, t('Fuel card statements', 'Tankpasoverzichten'), t('CSV into Exact Online', 'CSV naar Exact Online'), '–', ' ui-chip--accent', 'Scoping'],
  ];
  return `<div class="ui ui-panel ui-win fc-win" data-ui="window">
  <div class="ui-win__bar">
    <span class="ui-dots" aria-hidden="true"><i></i><i></i><i></i></span>
    <span class="ui-win__crumb">${MARK}Farvex <i>/</i> <b>Workflows</b></span>
    <span class="ui-spacer"></span>
    <span class="ui-win__search" aria-hidden="true">${SEARCH}<span class="ui-win__ph">${t('Search', 'Zoeken')}</span><span class="ui-kbd">/</span></span>
  </div>
  <div class="ui-win__body">
    <nav class="ui-win__side" aria-hidden="true">
      <span class="ui-win__nav is-on"><svg class="ui-icon" viewBox="0 0 16 16"><path d="M3 4.5h10M3 8h10M3 11.5h6"/></svg>Workflows<em>5</em></span>
      <span class="ui-win__nav"><svg class="ui-icon" viewBox="0 0 16 16"><circle cx="8" cy="6" r="2.5"/><path d="M3.5 13.5c.6-2.3 2.4-3.5 4.5-3.5s3.9 1.2 4.5 3.5"/></svg>${t('Asks you', 'Vraagt u')}<em>1</em></span>
      <span class="ui-win__nav"><svg class="ui-icon" viewBox="0 0 16 16"><path d="m3.5 8.4 2.8 2.8 6.2-6.4"/></svg>${t('Booked', 'Geboekt')}</span>
      <span class="ui-win__label">${t('Ledgers', 'Administraties')}</span>
      <span class="ui-win__nav"><span class="ui-win__hash">#</span>Exact</span>
      <span class="ui-win__nav"><span class="ui-win__hash">#</span>SAP</span>
      <span class="ui-win__nav"><span class="ui-win__hash">#</span>AFAS</span>
    </nav>
    <div class="ui-win__main">
      <div class="ui-win__cols fc-win__cols" aria-hidden="true"><span>Workflow</span><span class="fc-win__qty">${t('A month', 'Per maand')}</span><span>Status</span></div>
      <ul class="ui-win__rows">
        ${rows
          .map(
            ([ic, name, route, qty, chip, st]) =>
              `<li class="ui-win__row fc-win__row"><span class="fc-win__ic">${ic}</span><span class="fc-win__t"><b>${name}</b><small>${route}</small></span><span class="fc-win__qty">${qty}</span><span class="ui-chip${chip}">${st}</span></li>`
          )
          .join('\n        ')}
      </ul>
    </div>
  </div>
</div>`;
}

/* ------------------------------------------------------------------ the small card over the window (contact hero): the message about the
   new workflow, answered. Its three lines and the chip are the hero's loop (layout.js [data-ly-steps]). */
export function replyNote(t: T) {
  const line = (html: string) => `<div class="fc-note__line" data-step><i>${TICK}</i><span>${html}</span></div>`;
  return `<div class="fc-note__head"><span class="fc-note__title">${t('Fuel card statements', 'Tankpasoverzichten')}</span><span class="ui-chip ui-chip--ink" data-step data-step-at="4">${t('Replied', 'Beantwoord')}</span></div>
  ${line(t('Sent from the form at <b>09:12</b>', 'Verstuurd via het formulier om <b>09:12</b>'))}
  ${line(t('Read by an engineer at <b>09:31</b>', 'Gelezen door een engineer om <b>09:31</b>'))}
  ${line(t('Feasibility reply at <b>10:47</b>', 'Antwoord over de haalbaarheid om <b>10:47</b>'))}`;
}

/* ------------------------------------------------------------------ the window in the book hero: an agent reads a phone photo of a delivery
   note. data-ui="chat" only loads the chat styles: there is no .ui-chat__answer, so the fragment's own loop
   stays off and the exchange's steps (layout.js [data-ly-steps]) are the hero's one loop. */
export function briefingWindow(t: T) {
  const thread = (ini: string, tone: number, who: string, time: string, sub: string, on = false) =>
    `<div class="fb-win__t${on ? ' is-on' : ''}"><span class="ui-avatar" data-tone="${tone}">${ini}</span><b>${who}</b><time>${time}</time><span>${sub}</span></div>`;
  return `<div class="fb-win__bar">
    <span class="ui-dots" aria-hidden="true"><i></i><i></i><i></i></span>
    <span class="fb-win__crumb">${MARK}Farvex <i>/</i> <b>IMG_4471.jpg</b></span>
    <span class="ui-spacer"></span>
    <span class="fb-win__meta">Van der Wal Transport · Exact Online</span>
  </div>
  <div class="fb-win__body">
    <div class="fb-win__list">
      <div class="fb-win__q">${SEARCH}<span>${t('Search', 'Zoeken')}</span></div>
      ${thread('VW', 1, 'Van der Wal Transport', '09:41', t('Delivery note, phone photo', 'Afleverbon, foto'), true)}
      ${thread('BK', 2, 'Brabant Koeltransport', '09:12', t('Invoice BK-3381, booked', 'Factuur BK-3381, geboekt'))}
      ${thread('MC', 5, 'Maas Container Lines', '08:57', t('Bill of lading ML-55190', 'Cognossement ML-55190'))}
    </div>
    <div class="fb-win__convo" data-ly-steps="900">
      <div class="ui-msg ui-msg--me">${t('Can you read this delivery note? It is a phone photo.', 'Kun je deze afleverbon lezen? Het is een foto.')}</div>
      <div class="fb-win__tool" data-step>${DOC_ICON}<span>${t('Reading IMG_4471.jpg, 1 page', 'IMG_4471.jpg lezen, 1 pagina')}</span></div>
      <div class="ui-msg ui-msg--bot" data-step><span class="ui-agent ui-msg__av" aria-hidden="true"></span><span class="ui-msg__col"><span>${t(
        'Yes. Order <b>4500-1388</b> and all 11 lines are read, and the total matches the order. Line 7 has a handwritten correction, so it waits for you.',
        'Ja. Order <b>4500-1388</b> en alle 11 regels zijn gelezen, en het totaal klopt met de order. Regel 7 heeft een handgeschreven correctie en wacht op u.'
      )}</span></span></div>
      <div class="fb-win__acts" data-step><span class="ui-btn ui-btn--sm">${t('Book in Exact Online', 'Boek in Exact Online')}</span><span class="ui-btn ui-btn--sm ui-btn--ghost">${t('Check line 7', 'Controleer regel 7')}</span></div>
    </div>
  </div>`;
}

/* ------------------------------------------------------------------ integrations: the systems of one process (book, step 1; the group's loop) */
export function processApps(t: T) {
  const app = (id: string, name: string, sub: string, on: boolean, target = false) =>
    `<li class="ui-app${on ? ' is-on' : ''}"${target ? ' data-apps-target' : ''}>
      <span class="ui-logo ui-logo--sm">${icon(id)}</span>
      <span class="ui-app__text"><span class="ui-app__name">${name}</span><span class="ui-app__sub">${sub}</span></span>
      <span class="ui-app__state"><span class="ui-chip ui-app__on">${t('Connected', 'Gekoppeld')}</span><button class="ui-btn ui-btn--ghost ui-btn--sm ui-app__connect" type="button" tabindex="-1"><span class="ui-spin ui-app__spin" aria-hidden="true"></span><span>${t('Connect', 'Koppel')}</span></button></span>
    </li>`;
  return `<div class="ui ui-panel ui-apps" data-ui="integrations">
  <div class="ui-head">
    <div class="ui-title">${t('Supplier invoices', 'Leveranciersfacturen')}</div>
    <span class="ui-spacer"></span>
    <div class="ui-meta" data-apps-count>${t('3 connected', '3 gekoppeld')}</div>
  </div>
  <ul class="ui-apps__list">
    ${app('pdf', t('Invoice inbox', 'Factuurinbox'), t('PDFs and scans arrive here', 'Hier komen pdf’s en scans binnen'), true)}
    ${app('sap', 'SAP S/4HANA', t('Purchase orders and the ledger', 'Inkooporders en het grootboek'), true)}
    ${app('salesforce', 'Salesforce', t('Customer records', 'Klantgegevens'), false, true)}
    ${app('postgres', 'PostgreSQL', t('Your own SQL tables', 'Uw eigen SQL-tabellen'), true)}
  </ul>
</div>`;
}

/* ------------------------------------------------------------------ stat: the monthly volume the cost is worked out from (book, step 2) */
export function volumeStat(t: T) {
  return `<div class="ui ui-panel ui-stat" data-ui="stat" data-from="400" data-to="400" data-values="18,22,19,24,21,17,23,20,25,19,22,18,21,24" data-prev="15,18,16,20,17,14,19,16,20,15,18,15,17,19">
  <div class="ui-stat__head">
    <div class="ui-stat__top">
      <span class="ui-stat__label">${t('Invoices keyed by hand', 'Facturen met de hand ingevoerd')}</span>
      <span class="ui-stat__range">${t('This month', 'Deze maand')}<svg class="ui-icon" viewBox="0 0 16 16" aria-hidden="true"><path d="m4.5 6.5 3.5 3.5 3.5-3.5"/></svg></span>
    </div>
    <div class="ui-stat__line">
      <span class="ui-stat__num" data-stat-num>400</span>
      <span class="ui-chip ui-chip--plain ui-stat__delta">${t('20 a day', '20 per dag')}</span>
      <span class="ui-stat__sub">${t('into Exact Online', 'in Exact Online')}</span>
    </div>
  </div>
  <div class="ui-stat__chart">
    <svg class="ui-stat__svg" viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden="true">
      <path class="ui-stat__grid" d="M0 30.5H400M0 60.5H400M0 90.5H400"/>
      <path class="ui-stat__cover" fill-rule="evenodd" d=""/>
      <g class="ui-stat__bars"></g>
    </svg>
    <div class="ui-stat__axis" aria-hidden="true"><span>${t('1 Mar', '1 mrt')}</span><span>${t('8 Mar', '8 mrt')}</span><span>${t('Today', 'Vandaag')}</span></div>
  </div>
</div>`;
}

/* ------------------------------------------------------------------ checklist: what the one-page scope holds (book, step 3) */
export function scopeChecks(t: T) {
  const items: Array<[string, boolean]> = [
    [t('Connectors: inbox, SAP, Salesforce', 'Koppelingen: inbox, SAP, Salesforce'), true],
    [t('Approval rules for large amounts', 'Goedkeuring bij grote bedragen'), true],
    [t('Build schedule, week by week', 'Bouwplanning, week voor week'), true],
    [t('Fixed price, before any code', 'Vaste prijs, vóór er code is'), true],
    [t('Live in 2 to 4 weeks', 'Live in 2 tot 4 weken'), false],
  ];
  const done = items.filter((i) => i[1]).length;
  return `<div class="ui ui-panel ui-checks" data-ui="checklist">
  <div class="ui-checks__head">
    <div class="ui-title">${t('Scope · supplier invoices', 'Scope · leveranciersfacturen')}</div>
    <span class="ui-spacer"></span>
    <div class="ui-meta" data-checks-count>${t(`${done} of ${items.length}`, `${done} van ${items.length}`)}</div>
  </div>
  <div class="ui-checks__bar"><i data-checks-bar style="--k:${done / items.length}"></i></div>
  <ul class="ui-checks__list">
    ${items
      .map(([label, isDone]) => `<li class="ui-check${isDone ? ' is-done' : ''}"><span class="ui-check__box">${CHECK}</span><span class="ui-check__label">${label}</span></li>`)
      .join('\n    ')}
  </ul>
</div>`;
}
