/*
  Fork A's kit UI fragments for /solutions and /architecture (assets/ui/<name>/fragment.html, rewritten to
  Farvex's own documents, names and numbers). Each returns the fragment's HTML for the page's language; the
  kit's ui.js animates them. The suppliers and IDs in these screens are sample rows inside the product's UI,
  taken from the old pages and the home page's screens, not Farvex customers.
*/
import { icon, MARK, TICK, type T } from './frags';

const SEARCH = '<svg class="ui-icon" viewBox="0 0 16 16"><circle cx="7" cy="7" r="4.5"/><path d="m10.5 10.5 3 3"/></svg>';
const DOC_ICON = '<svg class="ui-icon" viewBox="0 0 16 16"><path d="M4 2.5h5l3 3v8H4z"/><path d="M9 2.5v3h3"/></svg>';
const MAIL_ICON = '<svg class="ui-icon" viewBox="0 0 16 16"><path d="M2.5 4.5h11v8h-11z"/><path d="m2.5 5 5.5 4 5.5-4"/></svg>';
const SHIELD = '<svg class="ui-icon" viewBox="0 0 16 16"><path d="M8 1.8 13 4v3.6c0 3-2.1 5.4-5 6.6-2.9-1.2-5-3.6-5-6.6V4z"/></svg>';
const SHIELD_OK =
  '<svg class="ui-icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.8 13 4v3.6c0 3-2.1 5.4-5 6.6-2.9-1.2-5-3.6-5-6.6V4z"/><path d="m5.8 8 1.6 1.6 3-3.2"/></svg>';
const CHECK_ICON = '<svg class="ui-icon" viewBox="0 0 16 16"><path d="m3.5 8.4 2.8 2.8 6.2-6.4"/></svg>';
const BELL = '<svg class="ui-icon" viewBox="0 0 16 16"><path d="M4 11.5V7a4 4 0 0 1 8 0v4.5l1 1H3z"/><path d="M6.5 14h3"/></svg>';
const INBOX = '<svg class="ui-icon" viewBox="0 0 16 16"><path d="M2.5 9h3l1 1.5h3l1-1.5h3"/><path d="M2.5 9 4 3.5h8L13.5 9v3.5h-11z"/></svg>';
const PERSON = '<svg class="ui-icon" viewBox="0 0 16 16"><circle cx="8" cy="6" r="2.5"/><path d="M3.5 13.5c.6-2.3 2.4-3.5 4.5-3.5s3.9 1.2 4.5 3.5"/></svg>';
const SEND =
  '<span class="ui-chat__send" aria-hidden="true"><svg viewBox="0 0 16 16" width="14" height="14"><path d="M8 13V3.5M3.8 7.5 8 3.3l4.2 4.2" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></span>';
const BRANCH =
  '<svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="5" cy="3.5" r="1.5"/><circle cx="5" cy="12.5" r="1.5"/><circle cx="11" cy="5.5" r="1.5"/><path d="M5 5v6M11 7c0 2.6-6 1.8-6 4"/></svg>';
const TERM_TICK = '<svg class="ui-term__tick" viewBox="0 0 16 16" aria-hidden="true"><path d="m3.5 8.4 2.8 2.8 6.2-6.4"/></svg>';
const PIPE_TICK = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4.5 8.2 2.3 2.3 4.7-5"/></svg>';
const CHEVRON = '<svg class="ui-icon" viewBox="0 0 16 16" aria-hidden="true"><path d="m4.5 6.5 3.5 3.5 3.5-3.5"/></svg>';

/* ================================================================== /solutions */

/* ------------------------------------------------------------------ window: the six agents at work (hero collage) */
export function agentsWindow(t: T) {
  const queued = t('Queued', 'In de rij');
  const done = t('Done', 'Klaar');
  const reading = t('Reading', 'Lezen');
  const workflows = t('Workflows', 'Workflows');
  const guarded = t('Guarded', 'Bewaakt');
  const risk = t('Risk', 'Risico');
  const search = t('Search', 'Zoeken');
  const monitoring = t('Monitoring', 'Monitoring');
  const rows: Array<[string, string, string, string]> = [
    // agent, what it is working on, status class, status
    [guarded, t('Customs ticket TK-802 · €18,240.00', 'Douaneticket TK-802 · € 18.240,00'), 'is-you', t('Asks you', 'Vraagt u')],
    [reading, t('Bill of lading ML-55190 · €7,320.00', 'Cognossement ML-55190 · € 7.320,00'), '', queued],
    [workflows, t('Terminal invoice 22-0433 to AFAS', 'Terminalfactuur 22-0433 naar AFAS'), '', queued],
    [risk, t('Payment TX-49102-EUR · score 0.03', 'Betaling TX-49102-EUR · score 0,03'), 'is-done', done],
    [search, t('Notice period, Maasvlakte contract', 'Opzegtermijn, Maasvlakte-contract'), 'is-done', done],
    [monitoring, t('Drift check · vision model', 'Driftcontrole · visiemodel'), 'is-done', done],
    [reading, t('Freight bill FX-9851 · €5,823.13', 'Vrachtbrief FX-9851 · € 5.823,13'), 'is-done', done],
    [workflows, t('FX-9851 to Exact Online, journal 70', 'FX-9851 naar Exact Online, dagboek 70'), 'is-done', done],
    [guarded, t('PO #8812 · revised ETA sent', 'PO #8812 · nieuwe ETA verstuurd'), 'is-done', done],
    [reading, t('Fuel card statement 12/2026', 'Tankpasoverzicht 12/2026'), 'is-done', done],
    [search, t('Demurrage, Maas Container Lines §7.2', 'Demurrage, Maas Container Lines §7.2'), 'is-done', done],
    [workflows, t('Pallet invoice GP-917 to Exact Online', 'Palletfactuur GP-917 naar Exact Online'), 'is-done', done],
  ];
  const agents = [reading, workflows, guarded, risk, search, monitoring];
  return `<div class="ui ui-panel ui-win ui-win--compact" data-ui="window" data-open="${queued}" data-work="${t('Working', 'Bezig')}" data-done="${done}">
  <div class="ui-win__bar">
    <span class="ui-dots" aria-hidden="true"><i></i><i></i><i></i></span>
    <span class="ui-win__crumb">${MARK}EuroFreight <i>/</i> <b>${t('Agents', 'Agents')}</b></span>
    <span class="ui-spacer"></span>
    <span class="ui-win__search" aria-hidden="true">${SEARCH}<span class="ui-win__ph">${t('Search', 'Zoeken')}</span><span class="ui-kbd">/</span></span>
  </div>
  <div class="ui-win__body">
    <nav class="ui-win__side" aria-hidden="true">
      <span class="ui-win__nav is-on">${INBOX}${t('All work', 'Al het werk')}<em>128</em></span>
      <span class="ui-win__nav">${PERSON}${t('Asks you', 'Vraagt u')}<em>1</em></span>
      <span class="ui-win__label">${t('Agents', 'Agents')}</span>
      ${agents.map((a) => `<span class="ui-win__nav"><span class="ui-win__hash">#</span>${a}</span>`).join('\n      ')}
    </nav>
    <div class="ui-win__main">
      <ul class="ui-win__rows">
        ${rows
          .map(
            ([who, sub, cls, st]) =>
              `<li class="ui-win__row" data-row><span class="ui-avatar ui-agent" aria-hidden="true"></span><span class="ui-win__who">${who}</span><span class="ui-win__sub">${sub}</span><span class="ui-win__st${cls ? ' ' + cls : ''}" data-st>${st}</span></li>`
          )
          .join('\n        ')}
      </ul>
    </div>
  </div>
</div>`;
}

/* ------------------------------------------------------------------ code: what the vision model hands back (reading) */
export function parserCode(t: T) {
  const k = (s: string) => `<span class="k">"${s}"</span>`;
  const n = (s: string) => `<span class="n">${s}</span>`;
  const lines = [
    `<span class="ui-code__ln" data-n="1">{</span>`,
    `<span class="ui-code__ln" data-n="2">  ${k('type')}: "DUTCH_BTW_INVOICE",</span>`,
    `<span class="ui-code__ln" data-n="3">  ${k('confidence')}: ${n('0.9998')},</span>`,
    `<span class="ui-code__ln" data-n="4">  ${k('supplier')}: "Rotterdam Freight Terminals B.V.",</span>`,
    `<span class="ui-code__ln is-mark" data-n="5">  ${k('kvk')}: "24189201",</span>`,
    `<span class="ui-code__ln" data-n="6">  ${k('subtotal')}: ${n('18450.00')},</span>`,
    `<span class="ui-code__ln" data-n="7" data-note="${t('21% VAT checked against the subtotal of €18,450.00.', '21% btw gecontroleerd tegen het subtotaal van € 18.450,00.')}">  ${k('vat_21')}: ${n('3874.50')},</span>`,
    `<span class="ui-code__ln" data-n="8">  ${k('total')}: ${n('22324.50')},</span>`,
    `<span class="ui-code__ln" data-n="9" data-note="${t('IBAN checksum passed.', 'IBAN-checksum geslaagd.')}">  ${k('iban')}: "NL91ABNA0412894120",</span>`,
    `<span class="ui-code__ln" data-n="10">  ${k('validation')}: "ALL_CHECKSUMS_PASSED"</span>`,
    `<span class="ui-code__ln" data-n="11">}</span>`,
  ];
  return `<div class="ui ui-panel ui-code" data-ui="code">
  <div class="ui-code__tabs">
    <span class="ui-code__tab is-on"><i class="ui-code__lang">{}</i>${t('invoice.json', 'factuur.json')}</span>
    <span class="ui-code__tab"><i class="ui-code__lang">PDF</i>${t('invoice.pdf', 'factuur.pdf')}</span>
    <span class="ui-spacer"></span>
    <span class="ui-chip ui-chip--plain ui-code__chip" data-code-chip>${t('3 checks', '3 controles')}</span>
  </div>
  <pre class="ui-code__pre"><code>${lines.join('\n')}</code></pre>
  <div class="ui-code__hint" data-code-hint><span class="ui-dot"></span><span data-code-text>${t('KvK 24189201 found: Rotterdam Freight Terminals B.V.', 'KvK 24189201 gevonden: Rotterdam Freight Terminals B.V.')}</span></div>
</div>`;
}

/* ------------------------------------------------------------------ notify: one event through mail, KvK and Exact Online (workflows) */
export function workflowNotify(t: T) {
  return `<div class="ui ui-notify" data-ui="notify">
  <ul class="ui-notify__list" data-notify-list>
    <li class="ui-note"><span class="ui-agent ui-note__av" aria-hidden="true"></span><span class="ui-note__text"><span class="ui-note__title">${t('Posted in Exact Online', 'Geboekt in Exact Online')}<time>${t('now', 'nu')}</time></span><span class="ui-note__body">${t('EVT-9041 · ledger 7100 · 112 ms', 'EVT-9041 · grootboek 7100 · 112 ms')}</span></span><span class="ui-btn ui-btn--sm ui-note__btn">${t('Open', 'Open')}</span></li>
    <li class="ui-note"><span class="ui-note__ico">${CHECK_ICON}</span><span class="ui-note__text"><span class="ui-note__title">${t('VAT ID checked at KvK', 'Btw-nummer gecheckt bij KvK')}<time>${t('now', 'nu')}</time></span><span class="ui-note__body">NL88231920B01</span></span></li>
    <li class="ui-note"><span class="ui-note__ico">${MAIL_ICON}</span><span class="ui-note__text"><span class="ui-note__title">${t('Read from the inbox', 'Gelezen uit de inbox')}<time>1m</time></span><span class="ui-note__body">${t('EVT-9041 · one PDF attached', 'EVT-9041 · één pdf als bijlage')}</span></span></li>
  </ul>
</div>`;
}

/* ------------------------------------------------------------------ slider: the ceilings a guarded agent works inside (guarded) */
export function ceilingSlider(t: T) {
  return `<div class="ui ui-panel ui-slider" data-ui="slider">
  <div class="ui-slider__head">
    <span class="ui-slider__ico" aria-hidden="true">${SHIELD}</span>
    <span class="ui-slider__name"><span class="ui-title">${t('Approval rules', 'Akkoordregels')}</span><span class="ui-meta">${t('Dispatch agent', 'Dispatch-agent')}</span></span>
    <span class="ui-spacer"></span>
    <span class="ui-slider__reset">${t('Reset', 'Herstel')}</span>
  </div>
  <div class="ui-slider__row">
    <div class="ui-slider__top"><span>${t('Books on its own up to', 'Boekt zelf tot')}</span><output data-slider-val>${t('€10,000', '€ 10.000')}</output></div>
    <div class="ui-slider__track" data-slider-track style="--v:0.4"><i class="ui-slider__fill"></i><i class="ui-slider__thumb"></i></div>
  </div>
  <div class="ui-slider__row">
    <div class="ui-slider__top"><span>${t('Stops a step after', 'Stopt een stap na')}</span><output>3 s</output></div>
    <div class="ui-slider__track" style="--v:0.3"><i class="ui-slider__fill"></i><i class="ui-slider__thumb"></i></div>
  </div>
  <div class="ui-slider__seg" role="group" aria-label="${t('Above the ceiling', 'Boven de grens')}">
    <span class="is-on">${t('Ask first', 'Eerst vragen')}</span><span>${t('Hold', 'Wachten')}</span><span>${t('Refuse', 'Weigeren')}</span>
  </div>
</div>`;
}

/* ------------------------------------------------------------------ stat: one payment's fraud-risk score among the last 14 (risk) */
function bars(data: number[], prev: number[]) {
  const max = Math.max(...data, ...prev) * 1.08;
  const step = 408 / data.length;
  return data
    .map((d, i) => {
      const h = (d / max) * 120;
      return `<rect rx="3" x="${(i * step).toFixed(2)}" y="${(120 - h).toFixed(2)}" width="${(step - 8).toFixed(2)}" height="${h.toFixed(2)}"/>`;
    })
    .join('');
}
export function riskStat(t: T) {
  const data = [4, 7, 3, 12, 5, 4, 9, 6, 3, 5, 8, 4, 6, 3];
  const prev = [6, 9, 5, 14, 7, 6, 11, 8, 5, 7, 10, 6, 8, 5];
  return `<div class="ui ui-panel ui-stat" data-ui="stat" data-values="${data.join(',')}" data-prev="${prev.join(',')}" data-ui-opts='{"fill":true}'>
  <div class="ui-stat__head">
    <div class="ui-stat__top">
      <span class="ui-stat__label">${t('Fraud-risk score', 'Frauderisicoscore')}</span>
      <span class="ui-stat__range">${t('Last 14 payments', 'Laatste 14 betalingen')}${CHEVRON}</span>
    </div>
    <div class="ui-stat__line">
      <span class="ui-stat__num" data-stat-num>${t('0.03', '0,03')}</span>
      <span class="ui-chip ui-chip--plain ui-stat__delta">${t('Very low', 'Zeer laag')}</span>
      <span class="ui-stat__sub">${t('TX-49102-EUR, approved automatically', 'TX-49102-EUR, automatisch goedgekeurd')}</span>
    </div>
  </div>
  <div class="ui-stat__chart">
    <svg class="ui-stat__svg" viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden="true">
      <path class="ui-stat__grid" d="M0 30.5H400M0 60.5H400M0 90.5H400"/>
      <path class="ui-stat__cover" fill-rule="evenodd" d=""/>
      <g class="ui-stat__bars">${bars(data, prev)}</g>
    </svg>
    <div class="ui-stat__axis" aria-hidden="true"><span>09:12</span><span>10:40</span><span>${t('Now', 'Nu')}</span></div>
  </div>
</div>`;
}

/* ------------------------------------------------------------------ chat: a contract question answered with its clauses (search) */
export function archiveChat(t: T) {
  return `<div class="ui ui-panel ui-chat" data-ui="chat">
  <div class="ui-head">
    <span class="ui-agent" aria-hidden="true"></span>
    <div class="ui-title">${t('Archive · EuroFreight', 'Archief · EuroFreight')}</div>
    <span class="ui-chat__online">${t('In your network', 'In uw netwerk')}</span>
    <span class="ui-spacer"></span>
  </div>
  <div class="ui-chat__body">
    <div class="ui-chat__day">${t('Today, 10:04', 'Vandaag, 10:04')}</div>
    <div class="ui-msg ui-msg--me" data-chat-q>
      <span class="ui-msg__text">${t('What is the notice period in the Maasvlakte contract?', 'Wat is de opzegtermijn in het Maasvlakte-contract?')}</span>
    </div>
    <div class="ui-msg ui-msg--bot" data-chat-a>
      <span class="ui-agent ui-msg__av" aria-hidden="true"></span>
      <span class="ui-msg__col">
        <span class="ui-chat__typing" aria-hidden="true"><i></i><i></i><i></i></span>
        <span class="ui-chat__answer">${t('The notice period is in <b>clause 12.3</b> of the 2024 contract. The Q1 2025 addendum also covers it, in clause 4.1.', 'De opzegtermijn staat in <b>artikel 12.3</b> van het contract uit 2024. Het addendum van Q1 2025 noemt hem ook, in artikel 4.1.')}</span>
        <span class="ui-chat__srcs">
          <span class="ui-chat__src">${DOC_ICON}CONTRACT_MAASVLAKTE_2024.pdf · p. 14</span>
          <span class="ui-chat__src">${DOC_ICON}ADDENDUM_2025_Q1.pdf · p. 2</span>
        </span>
      </span>
    </div>
  </div>
  <div class="ui-chat__input">
    <span class="ui-chat__ph">${t('Ask the archive', 'Vraag het archief')}</span>
    ${SEND}
  </div>
</div>`;
}

/* ------------------------------------------------------------------ terminal-run: the on-call drift check (monitoring) */
export function driftTerminal(t: T) {
  const within = t('within threshold', 'binnen drempel');
  const step = (path: string, time: string) =>
    `<div class="ui-term__ln ui-term__log" data-term-out data-term-step>${TERM_TICK}<span class="ui-term__path">${path}</span><span class="ui-term__n">${within}</span><span class="ui-term__t">${time}</span></div>`;
  const prompt = '<span class="ui-term__cwd">~/<span class="ui-term__up">eurofreight/</span>agents</span><span class="ui-term__sig">$</span>';
  return `<div class="ui ui-panel ui-term" data-ui="terminal-run">
  <div class="ui-term__head">
    <span class="ui-dots" aria-hidden="true"><i></i><i></i><i></i></span>
    <span class="ui-term__title">eurofreight/agents</span>
    <span class="ui-meta">zsh</span>
    <span class="ui-spacer"></span>
    <span class="ui-chip ui-chip--plain ui-term__branch">${BRANCH}prod</span>
  </div>
  <div class="ui-term__screen" data-term-screen>
    <div class="ui-term__track" data-term-track>
      <div class="ui-term__ln ui-term__cmd">${prompt}<span class="ui-term__typed" data-term-cmd>farvex drift --check</span></div>
      <div class="ui-term__ln ui-term__meter" data-term-out data-term-meter><span class="ui-term__bar" style="--p:1"><i></i></span><span class="ui-term__count" data-term-count>${t('4 of 4 models', '4 van 4 modellen')}</span></div>
      ${step('reading/vision', '0.41s')}
      ${step('workflows/mesh', '0.18s')}
      ${step('risk/scoring', '0.22s')}
      ${step('search/archive', '0.35s')}
      <div class="ui-term__ln ui-term__gap" data-term-out aria-hidden="true"></div>
      <div class="ui-term__ln ui-term__sum" data-term-out><span class="ui-term__key">${t('Models', 'Modellen')}</span><span class="ui-term__val">${t('4 within threshold', '4 binnen drempel')}</span><span class="ui-term__dim">(4)</span></div>
      <div class="ui-term__ln ui-term__sum" data-term-out><span class="ui-term__key">p99</span><span class="ui-term__val">114 ms</span><span class="ui-term__dim">end to end</span></div>
      <div class="ui-term__ln ui-term__done" data-term-out data-term-done><span class="ui-term__ok"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4.5 8.3 2.4 2.4 4.6-5"/></svg></span><b>${t('Done', 'Klaar')}</b><span class="ui-term__dim">${t('in 1.16s', 'in 1,16s')}</span></div>
      <div class="ui-term__ln ui-term__cmd" data-term-next>${prompt}<span class="ui-term__typed"></span><i class="ui-term__caret" aria-hidden="true"></i></div>
    </div>
  </div>
</div>`;
}

/* ================================================================== /architecture */

/* ------------------------------------------------------------------ pipeline-board: one document through the five layers (hero window) */
export function layerPipeline(t: T) {
  const tool = (src: string) => `<span class="ui-pipe__tool" aria-hidden="true"><img src="${src}" alt="" width="24" height="24" loading="lazy" decoding="async"></span>`;
  const step = (id: string, cls: string, src: string, name: string, cmd: string, time: string, final?: string, k?: string) =>
    `<li class="ui-pipe__step${cls ? ' ' + cls : ''}" data-step="${id}"${k ? ` style="--k:${k}"` : ''}><span class="ui-pipe__ico">${PIPE_TICK}</span><span class="ui-pipe__name">${tool(src)}<span class="ui-pipe__nm">${name}</span></span><code class="ui-pipe__cmd">${cmd}</code><span class="ui-pipe__time"${final ? ` data-time="${final}"` : ''}>${time}</span><span class="ui-pipe__bar"><i></i></span></li>`;
  const line = (id: string, text: string, on = false) => `<span class="ui-pipe__line${on ? ' is-on' : ''}" data-step="${id}">${text}</span>`;
  const queued = t('Queued', 'In de rij');
  return `<div class="ui ui-panel ui-pipe" data-ui="pipeline-board">
  <div class="ui-pipe__head">
    <svg class="ui-icon ui-pipe__branch" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5h5l3 3v8H4z"/><path d="M9 2.5v3h3"/></svg>
    <span class="ui-pipe__repo">EuroFreight</span><i class="ui-pipe__slash">/</i><code class="ui-pipe__ref">ML-55190.pdf</code>
    <span class="ui-pipe__run">${t('Bill of lading', 'Cognossement')}</span>
    <span class="ui-spacer"></span>
    <span class="ui-chip ui-chip--ink ui-chip--live ui-pipe__chip" data-pipe-chip data-done="${t('Booked', 'Geboekt')}">${t('Running', 'Bezig')}</span>
  </div>
  <div class="ui-pipe__commit">
    <span class="ui-avatar" data-tone="5">MC</span>
    <span class="ui-pipe__msg">${t('Maas Container Lines · €7,320.00', 'Maas Container Lines · € 7.320,00')}</span>
    <code class="ui-pipe__sha">SAP S/4HANA</code>
    <button class="ui-btn ui-btn--ghost ui-btn--sm ui-pipe__btn" type="button" tabindex="-1" data-pipe-btn data-done="${t('Open', 'Open')}">${t('Hold', 'Pauzeer')}</button>
  </div>
  <ol class="ui-pipe__steps">
    ${step('gateway', 'is-done', '/assets/icons/kafka.svg', t('Gateway', 'Gateway'), t('TLS 1.3 · signature checked', 'TLS 1.3 · handtekening gecheckt'), '6 ms')}
    ${step('vision', 'is-done', '/assets/icons/nvidia.svg', t('Vision', 'Visie'), 'A100 · INT8 TensorRT', '84 ms')}
    ${step('rules', 'is-run', '/farvex-logo-kit/svg/farvex-mark-light.svg', t('Rules', 'Regels'), t('IBAN · KvK · €10,000 limit', 'IBAN · KvK · grens € 10.000'), t('Checking', 'Controleert'), '12 ms', '0.6')}
    ${step('commit', '', '/assets/icons/sap.svg', t('Commit', 'Commit'), t('Two-phase · SAP S/4HANA', 'Two-phase · SAP S/4HANA'), queued, '210 ms')}
    ${step('audit', '', '/assets/icons/grafana.svg', t('Audit', 'Audit'), t('SHA-256 · Grafana', 'SHA-256 · Grafana'), queued, t('continuous', 'doorlopend'))}
  </ol>
  <div class="ui-pipe__log" aria-hidden="true">
    ${line('gateway', `<b>$</b>receive ML-55190.pdf`)}
    ${line('gateway', t('signature verified, TLS 1.3', 'handtekening geverifieerd, TLS 1.3'))}
    ${line('gateway', t('on the Kafka bus: docs.in', 'op de Kafka-bus: docs.in'))}
    ${line('vision', `<b>$</b>parse ML-55190.pdf`)}
    ${line('vision', t('carrier: Maas Container Lines', 'vervoerder: Maas Container Lines'))}
    ${line('vision', t('freight: €7,320.00', 'vracht: € 7.320,00'))}
    ${line('rules', `<b>$</b>check ML-55190`, true)}
    ${line('rules', t('IBAN checksum passed, KvK found', 'IBAN-checksum geslaagd, KvK gevonden'), true)}
    ${line('rules', t('under the €10,000 limit', 'onder de grens van € 10.000'), true)}
    ${line('commit', `<b>$</b>commit --two-phase sap-s4hana`)}
    ${line('commit', t('prepare ok, commit ok', 'prepare ok, commit ok'))}
    ${line('commit', t('one entry written, nothing half', 'één boeking geschreven, niets half'))}
    ${line('audit', `<b>$</b>audit append 88414`)}
    ${line('audit', t('SHA-256, chained to entry 88413', 'SHA-256, gekoppeld aan regel 88413'))}
    ${line('audit', t('trace sent to Grafana', 'trace naar Grafana gestuurd'))}
  </div>
</div>`;
}

/* ------------------------------------------------------------------ toggles: the guardrails, as switches (guardrails) */
export function guardrailToggles(t: T) {
  const row = (label: string, sub: string, on: boolean) =>
    `<li class="ui-tg"><span class="ui-tg__text"><span class="ui-tg__label">${label}</span><span class="ui-tg__sub">${sub}</span></span><button class="ui-switch${on ? ' is-on' : ''}" type="button" role="switch" tabindex="-1" aria-checked="${on}" aria-label="${label}"><i></i></button></li>`;
  return `<div class="ui ui-panel ui-toggles" data-ui="toggles">
  <div class="ui-head">
    ${SHIELD_OK.replace('class="ui-icon"', 'class="ui-icon ui-toggles__ico"')}
    <div class="ui-title">${t('Guardrails · EuroFreight', 'Grenzen · EuroFreight')}</div>
    <span class="ui-spacer"></span>
    <div class="ui-meta" data-tg-count>${t('3 of 4 on', '3 van 4 aan')}</div>
  </div>
  <ul class="ui-toggles__list">
    ${row(t('Freeze on a failed checksum', 'Bevries bij een mislukte checksum'), t('IBAN, VAT and totals', 'IBAN, btw en totalen'), true)}
    ${row(t('Stop a rule after 3 seconds', 'Stop een regel na 3 seconden'), t('Then the circuit breaker opens', 'Daarna opent de circuit breaker'), true)}
    ${row(t('Book up to €10,000', 'Boek tot € 10.000'), t('Above that, a person signs off', 'Daarboven tekent een mens af'), true)}
    ${row(t('Book low-confidence fields', 'Boek onzekere velden'), t('They go to the review queue', 'Ze gaan naar de controlewachtrij'), false)}
  </ul>
</div>`;
}

/* ------------------------------------------------------------------ notify: the managed EU cloud at work (hosting) */
export function euCloudNotify(t: T) {
  return `<div class="ui ui-notify" data-ui="notify">
  <ul class="ui-notify__list" data-notify-list>
    <li class="ui-note"><span class="ui-agent ui-note__av" aria-hidden="true"></span><span class="ui-note__text"><span class="ui-note__title">${t('Running in region NL', 'Draait in regio NL')}<time>${t('now', 'nu')}</time></span><span class="ui-note__body">${t('Single-tenant VPC, run by Farvex', 'Eigen VPC, beheerd door Farvex')}</span></span><span class="ui-btn ui-btn--sm ui-note__btn">${t('Open', 'Open')}</span></li>
    <li class="ui-note"><span class="ui-note__ico">${SHIELD}</span><span class="ui-note__text"><span class="ui-note__title">${t('Audit entry 88414 sealed', 'Auditregel 88414 verzegeld')}<time>${t('now', 'nu')}</time></span><span class="ui-note__body">${t('SHA-256, append-only', 'SHA-256, alleen toevoegen')}</span></span></li>
    <li class="ui-note"><span class="ui-note__ico">${BELL}</span><span class="ui-note__text"><span class="ui-note__title">${t('Engineer on call', 'Engineer van dienst')}<time>24/7</time></span><span class="ui-note__body">${t('Paged within the SLA', 'Opgeroepen binnen de SLA')}</span></span></li>
  </ul>
</div>`;
}

/* ------------------------------------------------------------------ integrations: your own cloud account (hosting) */
export function cloudApps(t: T) {
  const app = (id: string, name: string, sub: string, state: '' | 'on' | 'target') =>
    `<li class="ui-app${state === 'on' ? ' is-on' : ''}"${state === 'target' ? ' data-apps-target' : ''}><span class="ui-logo ui-logo--sm">${icon(id)}</span><span class="ui-app__text"><span class="ui-app__name">${name}</span><span class="ui-app__sub">${sub}</span></span><span class="ui-app__state"><span class="ui-chip ui-app__on">${t('Connected', 'Gekoppeld')}</span><button class="ui-btn ui-btn--ghost ui-btn--sm ui-app__connect" type="button" tabindex="-1"><span class="ui-spin ui-app__spin" aria-hidden="true"></span><span>${t('Connect', 'Koppel')}</span></button></span></li>`;
  return `<div class="ui ui-panel ui-apps" data-ui="integrations">
  <div class="ui-head">
    <div class="ui-title">${t('Your cloud account', 'Uw cloudaccount')}</div>
    <span class="ui-spacer"></span>
    <div class="ui-meta" data-apps-count>${t('1 connected', '1 gekoppeld')}</div>
  </div>
  <ul class="ui-apps__list">
    ${app('aws', 'AWS', t('KMS keys stay in your account', 'KMS-sleutels blijven in uw account'), 'on')}
    ${app('azure', 'Azure', t('Your firewall, your billing', 'Uw firewall, uw facturatie'), 'target')}
    ${app('google-cloud', 'Google Cloud', t('Runs in your own project', 'Draait in uw eigen project'), '')}
  </ul>
</div>`;
}

/* ------------------------------------------------------------------ checklist: an offline install on your own servers (hosting) */
export function onPremChecks(t: T) {
  const items: Array<[string, boolean]> = [
    [t('Containers signed', 'Containers ondertekend'), true],
    [t('Build reproduced from source', 'Build gereproduceerd uit de bron'), true],
    [t('Runs without internet', 'Draait zonder internet'), true],
    [t('Audit log on your own disks', 'Auditlog op uw eigen schijven'), false],
  ];
  const done = items.filter((i) => i[1]).length;
  return `<div class="ui ui-panel ui-checks" data-ui="checklist">
  <div class="ui-checks__head">
    <div class="ui-title">${t('Install on your servers', 'Installatie op uw servers')}</div>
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
