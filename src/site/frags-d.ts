/*
  The kit's UI fragments for /glossary (assets/ui/<name>/fragment.html, rewritten to Farvex's own documents,
  names and numbers). Each returns the fragment's HTML for the page's language; the kit's ui.js animates them.
  One sample invoice runs through the page's screens: VW-2291 from Van der Wal Transport, 18 pallets at
  €64.00 against purchase order 4500-1412 and goods receipt GR-77310. The carrier, the people and the IDs
  are sample rows inside the product's UI (the same sample world as the other pages), not Farvex customers.
*/
import { MARK, type T } from './frags';

const SEARCH = '<svg class="ui-icon" viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.5"/><path d="m10.5 10.5 3 3"/></svg>';
const DOC_ICON = '<svg class="ui-icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5h5l3 3v8H4z"/><path d="M9 2.5v3h3"/></svg>';
const CHECK = '<svg viewBox="0 0 16 16"><path d="m4.5 8.2 2.3 2.3 4.7-5"/></svg>';
const CHECK_ICON = '<svg class="ui-icon" viewBox="0 0 16 16"><path d="m3.5 8.4 2.8 2.8 6.2-6.4"/></svg>';
const PERSON = '<svg class="ui-icon" viewBox="0 0 16 16"><circle cx="8" cy="6" r="2.5"/><path d="M3.5 13.5c.6-2.3 2.4-3.5 4.5-3.5s3.9 1.2 4.5 3.5"/></svg>';
const HOOK = '<svg class="ui-icon" viewBox="0 0 16 16"><path d="M5.5 10.5a2.5 2.5 0 1 1 1.6-4.4L9 3"/><path d="M10.5 5.5a2.5 2.5 0 1 1-.4 4.9H6"/><circle cx="10.5" cy="10.5" r="2.5"/></svg>';

/* ------------------------------------------------------------------ window: archive search answering a term from the client's own handbook (hero) */
export function glossaryWindow(t: T) {
  const asked = (q: string, time: string, sub: string, on = false) =>
    `<div class="fg-win__t${on ? ' is-on' : ''}"><span class="fg-win__ico">${SEARCH}</span><b>${q}</b><time>${time}</time><span>${sub}</span></div>`;
  return `<div class="fg-win__bar">
    <span class="ui-dots" aria-hidden="true"><i></i><i></i><i></i></span>
    <span class="fg-win__crumb">${MARK}Farvex <i>/</i> <b>${t('Archive search', 'Archief doorzoeken')}</b></span>
    <span class="ui-spacer"></span>
    <span class="fg-win__meta">${t('AP handbook 2026 · 64 pages', 'Crediteurenhandboek 2026 · 64 pagina’s')}</span>
  </div>
  <div class="fg-win__body">
    <div class="fg-win__list">
      <div class="fg-win__q">${SEARCH}<span>${t('Ask the archive', 'Vraag het archief')}</span></div>
      ${asked(t('Three-way match', 'Three-way match'), '09:41', t('AP handbook, p. 9', 'Crediteurenhandboek, p. 9'), true)}
      ${asked(t('Approval over €10,000', 'Akkoord boven € 10.000'), '09:12', t('Mandate list, p. 2', 'Mandaatlijst, p. 2'))}
      ${asked(t('Reverse charge, Belgium', 'Btw verlegd, België'), t('Mon', 'ma'), t('VAT memo 2026, p. 4', 'Btw-memo 2026, p. 4'))}
    </div>
    <div class="fg-win__convo" data-ly-steps="900">
      <div class="ui-msg ui-msg--me">${t('What counts as a three-way match for us?', 'Wat geldt bij ons als three-way match?')}</div>
      <div class="fg-win__tool" data-step>${DOC_ICON}<span>${t('Searching AP_HANDBOOK_2026.pdf, 64 pages', 'AP_HANDBOOK_2026.pdf doorzoeken, 64 pagina’s')}</span></div>
      <div class="ui-msg ui-msg--bot" data-step><span class="ui-agent ui-msg__av" aria-hidden="true"></span><span class="ui-msg__col"><span>${t(
        'An invoice passes when it agrees with the <b>purchase order</b> and the <b>goods receipt</b>, within 2% on price. Outside that, it waits for a reviewer.',
        'Een factuur gaat door als hij klopt met de <b>inkooporder</b> en de <b>ontvangstregistratie</b>, binnen 2% op de prijs. Daarbuiten wacht hij op een reviewer.'
      )}</span><span class="fg-win__src">${DOC_ICON}AP_HANDBOOK_2026.pdf · ${t('p. 9, section 4.2', 'p. 9, paragraaf 4.2')}</span></span></div>
      <div class="fg-win__acts" data-step><span class="ui-btn ui-btn--sm">${t('Open page 9', 'Open pagina 9')}</span><span class="ui-btn ui-btn--sm ui-btn--ghost">${t('Show held invoices', 'Toon vastgehouden facturen')}</span></div>
    </div>
  </div>`;
}

/* ------------------------------------------------------------------ code: the fields read from VW-2291, each with its confidence (chapter 1) */
export function confidenceCode(t: T) {
  const k = (s: string) => `<span class="k">"${s}"</span>`;
  const n = (s: string) => `<span class="n">${s}</span>`;
  const c = (s: string) => `<span class="fg-conf">${s}</span>`;
  // each line: the key and value as read on the left (on a narrow window the value wraps whole onto the
  // next line, never cut), the confidence in a column on the right
  const kv = (s: string) => `<span class="fg-kv">${s}</span>`;
  const v = (s: string) => `<span class="fg-v">${s}</span>`; // a value never breaks inside ("4500-" / "1412")
  const lines = [
    `<span class="ui-code__ln" data-n="1">{</span>`,
    `<span class="ui-code__ln" data-n="2" data-note="${t('Supplier found in your vendor list.', 'Leverancier gevonden in uw crediteurenlijst.')}">${kv(`  ${k('supplier')}: ${v('"Van der Wal B.V.",')}`)}${c('0.99')}</span>`,
    `<span class="ui-code__ln" data-n="3">${kv(`  ${k('invoice')}: ${v('"VW-2291",')}`)}${c('0.99')}</span>`,
    `<span class="ui-code__ln" data-n="4">${kv(`  ${k('purchase_order')}: ${v('"4500-1412",')}`)}${c('0.98')}</span>`,
    `<span class="ui-code__ln is-mark" data-n="5">${kv(`  ${k('pallets')}: ${n('18')},`)}${c('0.74')}</span>`,
    `<span class="ui-code__ln" data-n="6">${kv(`  ${k('price_each')}: ${n('64.00')},`)}${c('0.97')}</span>`,
    `<span class="ui-code__ln" data-n="7" data-note="${t('21% VAT checked against the subtotal of €1,152.00.', '21% btw gecontroleerd tegen het subtotaal van € 1.152,00.')}">${kv(`  ${k('vat_21')}: ${n('241.92')},`)}${c('0.99')}</span>`,
    `<span class="ui-code__ln" data-n="8" data-note="${t('Total matches 18 pallets at €64.00 plus VAT.', 'Totaal klopt: 18 pallets à € 64,00 plus btw.')}">${kv(`  ${k('total')}: ${n('1393.92')}`)}${c('0.99')}</span>`,
    `<span class="ui-code__ln" data-n="9">}</span>`,
  ];
  return `<div class="ui ui-panel ui-code" data-ui="code">
  <div class="ui-code__tabs">
    <span class="ui-code__tab is-on"><i class="ui-code__lang">{}</i>VW-2291.json</span>
    <span class="ui-code__tab"><i class="ui-code__lang">PDF</i>VW-2291.pdf</span>
    <span class="ui-spacer"></span>
    <span class="ui-chip ui-chip--plain ui-code__chip" data-code-chip>${t('1 for a person', '1 voor een mens')}</span>
  </div>
  <pre class="ui-code__pre"><code>${lines.join('\n')}</code></pre>
  <div class="ui-code__hint" data-code-hint><span class="ui-dot"></span><span data-code-text>${t('Handwritten: 0.74 is under your 0.90 threshold, so Sanne confirms it.', 'Handgeschreven: 0,74 ligt onder uw drempel van 0,90, dus Sanne bevestigt het.')}</span></div>
</div>`;
}

/* ------------------------------------------------------------------ checklist: the three-way match on VW-2291 (chapter 2) */
export function threeWayChecks(t: T) {
  const items: Array<[string, boolean]> = [
    [t('Ordered: 18 pallets on PO 4500-1412', 'Besteld: 18 pallets op order 4500-1412'), true],
    [t('Received: 18 pallets on GR-77310', 'Ontvangen: 18 pallets op GR-77310'), true],
    [t('Price €64.00, within 2% of the order', 'Prijs € 64,00, binnen 2% van de order'), false],
    [t('Pallet count confirmed by Sanne', 'Aantal pallets bevestigd door Sanne'), false],
  ];
  const done = items.filter((i) => i[1]).length;
  return `<div class="ui ui-panel ui-checks" data-ui="checklist">
  <div class="ui-checks__head">
    <div class="ui-title">${t('Three-way match · VW-2291', 'Three-way match · VW-2291')}</div>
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

/* ------------------------------------------------------------------ notify: VW-2291 booked through the API, the webhook after it (chapter 3);
   newest on top, so read upwards: Sanne confirms the pallets, then the match passes, then it is booked */
export function apiNotify(t: T) {
  return `<div class="ui ui-notify" data-ui="notify">
  <ul class="ui-notify__list" data-notify-list>
    <li class="ui-note"><span class="ui-agent ui-note__av" aria-hidden="true"></span><span class="ui-note__text"><span class="ui-note__title">${t('Posted in Exact Online', 'Geboekt in Exact Online')}<time>${t('now', 'nu')}</time></span><span class="ui-note__body">${t('VW-2291 · through the API · 112 ms', 'VW-2291 · via de API · 112 ms')}</span></span><span class="ui-btn ui-btn--sm ui-note__btn">${t('Open', 'Open')}</span></li>
    <li class="ui-note"><span class="ui-note__ico">${HOOK}</span><span class="ui-note__text"><span class="ui-note__title">${t('Webhook sent to the payment run', 'Webhook naar de betaalrun')}<time>${t('now', 'nu')}</time></span><span class="ui-note__body">${t('VW-2291 · due 17 January', 'VW-2291 · vervalt 17 januari')}</span></span></li>
    <li class="ui-note"><span class="ui-note__ico">${CHECK_ICON}</span><span class="ui-note__text"><span class="ui-note__title">${t('Three-way match passed', 'Three-way match geslaagd')}<time>2m</time></span><span class="ui-note__body">${t('PO 4500-1412 · GR-77310', 'Order 4500-1412 · GR-77310')}</span></span></li>
    <li class="ui-note"><span class="ui-note__ico">${PERSON}</span><span class="ui-note__text"><span class="ui-note__title">${t('Pallet count confirmed', 'Aantal pallets bevestigd')}<time>3m</time></span><span class="ui-note__body">${t('Sanne · 18 pallets, as read', 'Sanne · 18 pallets, zoals gelezen')}</span></span></li>
  </ul>
</div>`;
}
