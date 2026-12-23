import { useEffect, useRef, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { useT } from '../context/AppContext';
import type { LangCode } from '../context/AppContext';
import { DocumentPage } from './DocumentPage';
import { LEDGER_NAME, ago, checkText, dateShort, heldText, money, num } from './format';
import type { DemoDocument, DemoState, Run } from './types';

interface Props {
  state: DemoState;
  id: string;
  run: Run;
}

type T = (en: string, nl: string) => string;

const MAX_QUESTION = 300;
const MAX_QUESTIONS = 10;
const MAX_REASON = 200;

type Kind = 'text' | 'date' | 'money' | 'percent' | 'pages';

// every field of a reading the agent shows and the engine lets you correct, with its plain label
const FIELDS: { key: string; kind: Kind; en: string; nl: string; inEn: string; inNl: string; always?: boolean }[] = [
  { key: 'supplierName', kind: 'text', en: 'Supplier', nl: 'Leverancier', inEn: 'supplier', inNl: 'leverancier', always: true },
  { key: 'supplierVat', kind: 'text', en: 'Supplier VAT number', nl: 'Btw-nummer leverancier', inEn: 'supplier VAT number', inNl: 'btw-nummer van de leverancier' },
  { key: 'documentNumber', kind: 'text', en: 'Document number', nl: 'Documentnummer', inEn: 'document number', inNl: 'documentnummer', always: true },
  { key: 'documentDate', kind: 'date', en: 'Document date', nl: 'Documentdatum', inEn: 'document date', inNl: 'documentdatum', always: true },
  { key: 'dueDate', kind: 'date', en: 'Due date', nl: 'Vervaldatum', inEn: 'due date', inNl: 'vervaldatum' },
  { key: 'purchaseOrder', kind: 'text', en: 'Purchase order', nl: 'Inkooporder', inEn: 'purchase order', inNl: 'inkooporder' },
  { key: 'iban', kind: 'text', en: 'IBAN', nl: 'IBAN', inEn: 'IBAN', inNl: 'IBAN' },
  { key: 'currency', kind: 'text', en: 'Currency', nl: 'Valuta', inEn: 'currency', inNl: 'valuta' },
  { key: 'freightAmount', kind: 'money', en: 'Freight', nl: 'Vracht', inEn: 'freight', inNl: 'vracht' },
  { key: 'fuelSurcharge', kind: 'money', en: 'Fuel surcharge', nl: 'Brandstoftoeslag', inEn: 'fuel surcharge', inNl: 'brandstoftoeslag' },
  { key: 'subtotal', kind: 'money', en: 'Subtotal', nl: 'Subtotaal', inEn: 'subtotal', inNl: 'subtotaal' },
  { key: 'vatRate', kind: 'percent', en: 'VAT rate', nl: 'Btw-tarief', inEn: 'VAT rate', inNl: 'btw-tarief' },
  { key: 'vatAmount', kind: 'money', en: 'VAT', nl: 'Btw', inEn: 'VAT', inNl: 'btw' },
  { key: 'total', kind: 'money', en: 'Total', nl: 'Totaal', inEn: 'total', inNl: 'totaal', always: true },
  { key: 'pages', kind: 'pages', en: 'Pages', nl: 'Pagina’s', inEn: 'page count', inNl: 'aantal pagina’s' },
];

/** the field's name inside a sentence (acronyms keep their capitals) */
const inSentence = (key: string, t: T) => {
  const f = FIELDS.find((x) => x.key === key);
  return f ? t(f.inEn, f.inNl) : key;
};

// what a skipped check would have looked at, for the one muted line
const CHECK_NAMES: Record<string, [string, string]> = {
  required: ['required fields', 'verplichte velden'],
  sums: ['amounts', 'bedragen'],
  vat_rate: ['VAT rate', 'btw-tarief'],
  iban: ['IBAN', 'IBAN'],
  duplicate: ['duplicates', 'dubbelen'],
  purchase_order: ['purchase order', 'inkooporder'],
  contract: ['contract', 'contract'],
  limit: ['approval limit', 'goedkeuringsgrens'],
  confidence: ['confidence', 'zekerheid'],
};

function showValue(kind: Kind, v: string | number | null | undefined, lang: LangCode, currency: string | null): string {
  if (v === null || v === undefined || v === '') return '–';
  if (typeof v === 'number') {
    if (kind === 'money') return money(v, lang, currency);
    if (kind === 'percent') return `${num(v, lang)}%`;
    return num(v, lang);
  }
  return String(v);
}

const valueOf = (doc: DemoDocument, key: string, lang: LangCode) => {
  const f = FIELDS.find((x) => x.key === key);
  return showValue(f?.kind ?? 'text', (doc.reading as unknown as Record<string, string | number | null>)[key], lang, doc.reading.currency);
};

function readingLine(doc: DemoDocument, t: T, lang: LangCode): string {
  // a seed document shows the time its reading took; only a sample sent in from the saved copy says "Saved reading"
  if (doc.readMode === 'saved' && doc.source !== 'seed') return t('Saved reading', 'Opgeslagen lezing');
  if (doc.readMode === 'ubl') return t('Read from XML, no AI', 'Gelezen uit XML, zonder AI');
  const pages = Math.max(1, doc.reading.pages || 1);
  const secs = new Intl.NumberFormat(lang === 'nl' ? 'de-DE' : 'en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(doc.readMs / 1000);
  return pages === 1
    ? t(`Read 1 page in ${secs} s`, `1 pagina gelezen in ${secs} s`)
    : t(`Read ${pages} pages in ${secs} s`, `${pages} pagina’s gelezen in ${secs} s`);
}

function correctionLine(c: DemoDocument['corrections'][number], doc: DemoDocument, t: T, lang: LangCode): string {
  const kind = FIELDS.find((f) => f.key === c.field)?.kind ?? 'text';
  const from = showValue(kind, c.from, lang, doc.reading.currency);
  const to = showValue(kind, c.to, lang, doc.reading.currency);
  const name = inSentence(c.field, t);
  return t(`${c.by} corrected ${name}: ${from} → ${to}`, `${c.by} corrigeerde ${name}: ${from} → ${to}`);
}

function Bot({ children }: { children: ReactNode }) {
  return (
    <div className="ui-msg ui-msg--bot">
      <span className="ui-agent ui-msg__av" aria-hidden="true" />
      <span className="ui-msg__col">{children}</span>
    </div>
  );
}

function FieldsTable({ doc }: { doc: DemoDocument }) {
  const { t, lang } = useT();
  const conf = doc.reading.confidence as unknown as Record<string, string>;
  const reading = doc.reading as unknown as Record<string, unknown>;
  const rows = FIELDS.filter((f) => f.always || (reading[f.key] !== null && reading[f.key] !== undefined && reading[f.key] !== ''));
  const levels: Record<string, string> = { high: t('high', 'hoog'), medium: t('medium', 'gemiddeld'), low: t('low', 'laag') };
  return (
    <table className="dm-fields">
      <tbody>
        {rows.map((f) => (
          <tr key={f.key}>
            <th scope="row">{t(f.en, f.nl)}</th>
            <td>{valueOf(doc, f.key, lang)}</td>
            <td className="dm-fields__conf">
              {conf[f.key] && (
                <span
                  className="dm-conf"
                  data-level={conf[f.key]}
                  role="img"
                  title={t(`Confidence: ${levels[conf[f.key]]}`, `Zekerheid: ${levels[conf[f.key]]}`)}
                  aria-label={t(`Confidence: ${levels[conf[f.key]]}`, `Zekerheid: ${levels[conf[f.key]]}`)}
                />
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Approve, Reject and Correct a field: only while the document waits for you */
function Actions({ doc, run }: { doc: DemoDocument; run: Run }) {
  const { t } = useT();
  // booking a document with a missing required field would book a blank entry
  const missingRequired = doc.checks.some((c) => c.id === 'required' && !c.ok);
  const [mode, setMode] = useState<'reject' | 'correct' | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const guard = useRef(false);
  const [reason, setReason] = useState('');
  const [field, setField] = useState(FIELDS[0].key);
  const [value, setValue] = useState('');

  // one request at a time: a double click never sends a second one
  const send = async (name: string, action: string, payload: object): Promise<boolean> => {
    if (guard.current) return false;
    guard.current = true;
    setBusy(name);
    try {
      return (await run(action, { docId: doc.id, ...payload })) !== null;
    } finally {
      guard.current = false;
      setBusy(null);
    }
  };

  const reject = async (e: FormEvent) => {
    e.preventDefault();
    if (reason.trim() && (await send('reject', 'reject', { reason: reason.trim() }))) setMode(null);
  };
  const correct = async (e: FormEvent) => {
    e.preventDefault();
    if (value.trim() && (await send('correct', 'correct', { field, value: value.trim() }))) {
      setValue('');
      setMode(null);
    }
  };

  const kind = FIELDS.find((f) => f.key === field)?.kind;
  const hint = kind === 'date' ? t('YYYY-MM-DD', 'JJJJ-MM-DD') : kind === 'money' || kind === 'percent' || kind === 'pages' ? t('A number', 'Een getal') : t('The right value', 'De juiste waarde');

  return (
    <div className="dm-docactions">
      <div className="dm-docactions__row">
        <button
          type="button"
          className="ui-btn"
          disabled={busy !== null || missingRequired}
          aria-describedby={missingRequired ? 'dm-approve-hint' : undefined}
          onClick={() => void send('approve', 'approve', {})}
        >
          {busy === 'approve' ? t('Booking…', 'Boeken…') : t('Approve and book', 'Goedkeuren en boeken')}
        </button>
        <button type="button" className="ui-btn ui-btn--ghost" aria-expanded={mode === 'reject'} disabled={busy !== null} onClick={() => setMode(mode === 'reject' ? null : 'reject')}>
          {t('Reject', 'Afwijzen')}
        </button>
        <button type="button" className="ui-btn ui-btn--ghost" aria-expanded={mode === 'correct'} disabled={busy !== null} onClick={() => setMode(mode === 'correct' ? null : 'correct')}>
          {t('Correct a field', 'Veld corrigeren')}
        </button>
      </div>
      {missingRequired && (
        <p className="dm-docactions__hint" id="dm-approve-hint">
          {t('Fill in the missing fields first (Correct a field).', 'Vul eerst de ontbrekende velden in (Veld corrigeren).')}
        </p>
      )}
      {mode === 'reject' && (
        <form className="dm-docform" onSubmit={(e) => void reject(e)}>
          <label className="field dm-set">
            {t('Why do you reject it?', 'Waarom wijst u het af?')}
            <input type="text" value={reason} maxLength={MAX_REASON} autoFocus onChange={(e) => setReason(e.target.value)} />
          </label>
          <div className="dm-docform__go">
            <button type="submit" className="ui-btn" disabled={busy !== null || reason.trim() === ''}>
              {t('Reject document', 'Document afwijzen')}
            </button>
            <button type="button" className="ui-btn ui-btn--quiet" onClick={() => setMode(null)}>
              {t('Cancel', 'Annuleren')}
            </button>
          </div>
        </form>
      )}
      {mode === 'correct' && (
        <form className="dm-docform dm-docform--two" onSubmit={(e) => void correct(e)}>
          <label className="field dm-set">
            {t('Field', 'Veld')}
            <select value={field} onChange={(e) => setField(e.target.value)}>
              {FIELDS.map((f) => (
                <option key={f.key} value={f.key}>
                  {t(f.en, f.nl)}
                </option>
              ))}
            </select>
          </label>
          <label className="field dm-set">
            {t('New value', 'Nieuwe waarde')}
            <input type="text" value={value} placeholder={hint} maxLength={200} autoFocus onChange={(e) => setValue(e.target.value)} />
          </label>
          <div className="dm-docform__go">
            <button type="submit" className="ui-btn" disabled={busy !== null || value.trim() === ''}>
              {t('Save correction', 'Correctie opslaan')}
            </button>
            <button type="button" className="ui-btn ui-btn--quiet" onClick={() => setMode(null)}>
              {t('Cancel', 'Annuleren')}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

/** the "Ask the agent" box: any stage, at most 300 characters and 10 questions a document */
function AskBox({ doc, ai, run }: { doc: DemoDocument; ai: DemoState['ai']; run: Run }) {
  const { t, lang } = useT();
  const [text, setText] = useState('');
  const [pending, setPending] = useState(false);
  const guard = useRef(false);

  let off: string | null = null;
  if (!ai.enabled) off = t('Asking needs the AI key.', 'Vragen vraagt een AI-sleutel.');
  else if (ai.readsLeft === 0) off = t('The live readings of this demo are used up, so the agent cannot answer more questions.', 'De live-lezingen van deze demo zijn op, dus de agent kan geen vragen meer beantwoorden.');
  else if (doc.questions.length >= MAX_QUESTIONS) off = t(`A document takes at most ${MAX_QUESTIONS} questions.`, `Een document krijgt hooguit ${MAX_QUESTIONS} vragen.`);

  const question = text.trim();
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (off || guard.current || question.length < 1 || question.length > MAX_QUESTION) return;
    guard.current = true;
    setPending(true);
    try {
      if ((await run('ask', { docId: doc.id, question, lang })) !== null) setText('');
    } finally {
      guard.current = false;
      setPending(false);
    }
  };

  return (
    <form className="dm-ask" onSubmit={(e) => void submit(e)}>
      <div className="ui-chat__input dm-ask__box">
        <input
          type="text"
          aria-label={t('Ask the agent', 'Vraag het de agent')}
          placeholder={t('Ask the agent about this document', 'Vraag de agent iets over dit document')}
          value={text}
          maxLength={MAX_QUESTION}
          disabled={off !== null || pending}
          onChange={(e) => setText(e.target.value)}
        />
        {text.length >= MAX_QUESTION - 60 && <span className="dm-ask__count">{`${text.length}/${MAX_QUESTION}`}</span>}
        <button type="submit" className="ui-chat__send dm-ask__send" disabled={off !== null || pending || question === ''} aria-label={t('Send', 'Versturen')}>
          <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
            <path d="M8 13V3.5M3.8 7.5 8 3.3l4.2 4.2" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
      {pending && <p className="dm-ask__note">{t('The agent is reading the document…', 'De agent leest het document…')}</p>}
      {off && <p className="dm-ask__note">{off}</p>}
    </form>
  );
}

export function DocumentView({ state, id, run }: Props) {
  const { t, lang } = useT();
  const { workspace, ai } = state;
  const doc = workspace.documents.find((d) => d.id === id);
  const lastQa = useRef<HTMLDivElement>(null);
  const asked = useRef(doc?.questions.length ?? 0);
  const questionCount = doc?.questions.length ?? 0;
  // a new answer scrolls into view (not on the first render)
  useEffect(() => {
    if (questionCount > asked.current) lastQa.current?.scrollIntoView({ block: 'nearest' });
    asked.current = questionCount;
  }, [questionCount]);

  if (!doc) {
    return (
      <div className="dm-placeholder">
        <p>{t("This document isn't in your workspace.", 'Dit document staat niet in uw werkomgeving.')}</p>
        <a className="ui-btn ui-btn--ghost ui-btn--sm" href="#/workflows">
          {t('Back to Workflows', 'Terug naar Workflows')}
        </a>
      </div>
    );
  }

  const workflow = workspace.workflows.find((w) => w.id === doc.workflowId);
  const entry = doc.entryId ? workspace.ledger.find((l) => l.id === doc.entryId) : undefined;
  const ledger = entry?.ledger ?? workflow?.ledger ?? 'exact';
  const heading = [doc.reading.documentNumber, doc.reading.supplierName].filter((x): x is string => !!x).join(' · ') || doc.fileName;
  const now = Date.now();
  const skipped = doc.checks.filter((c) => c.skipped);
  // a document that just arrived shows its checks one by one (the CSS turns this off for reduced motion)
  const fresh = now - Date.parse(doc.receivedAt) < 10000;

  const status =
    doc.stage === 'asks_you' ? t('Waiting for you', 'Wacht op u') : doc.stage === 'booked' ? t('Booked', 'Geboekt') : t('Rejected', 'Afgewezen');

  // corrections and questions in the order they happened
  const events = [
    ...doc.corrections.map((c) => ({ at: c.at, node: 'c' as const, c })),
    ...doc.questions.map((q) => ({ at: q.at, node: 'q' as const, q })),
  ].sort((a, b) => a.at.localeCompare(b.at));

  const outcome = (() => {
    if (doc.stage === 'booked') {
      const n = entry ? `, ${t('entry', 'boeking')} ${entry.entryNumber}` : '';
      const who = doc.approvedBy
        ? t(`Approved by ${doc.approvedBy}.`, `Goedgekeurd door ${doc.approvedBy}.`)
        : t('Booked by the rules: every check passed and it is under your limit.', 'Geboekt door de regels: alle controles zijn geslaagd en het blijft onder uw grens.');
      return t(`Booked in ${LEDGER_NAME[ledger]}, journal 70${n}. ${who}`, `Geboekt in ${LEDGER_NAME[ledger]}, dagboek 70${n}. ${who}`);
    }
    if (doc.stage === 'rejected') {
      const by = doc.rejectedBy ?? '';
      return t(`Rejected by ${by}. Nothing was booked.`, `Afgewezen door ${by}. Er is niets geboekt.`);
    }
    if (doc.heldReasons.length === 0) return t('Every check passes now. Approve to book it.', 'Alle controles slagen nu. Keur goed om te boeken.');
    return `${t('Waiting for you: ', 'Wacht op u: ')}${doc.heldReasons.map((r) => heldText(r, t)).join('; ')}.`;
  })();

  // the user's own decision, as a message before the agent's outcome (the rules book without one)
  const decision =
    doc.stage === 'booked' && doc.approvedBy
      ? t(`${doc.approvedBy} approved it for booking.`, `${doc.approvedBy} keurde het goed voor boeking.`)
      : doc.stage === 'rejected'
        ? doc.rejectReason
          ? t(`${doc.rejectedBy ?? ''} rejected it: ${doc.rejectReason}`, `${doc.rejectedBy ?? ''} keurde het af: ${doc.rejectReason}`)
          : t(`${doc.rejectedBy ?? ''} rejected it.`, `${doc.rejectedBy ?? ''} keurde het af.`)
        : null;

  const last = doc.questions[doc.questions.length - 1];

  return (
    <div className="dm-docview">
      <div className="dm-docview__back">
        <a className="ui-btn ui-btn--quiet ui-btn--sm" href={workflow ? `#/workflow/${encodeURIComponent(workflow.id)}` : '#/workflows'}>
          {`← ${workflow ? workflow.name[lang] : t('Workflows', 'Workflows')}`}
        </a>
      </div>
      <div className="dm-sr" role="status" aria-live="polite">
        {`${last ? `${last.answer} ` : ''}${outcome}`}
      </div>
      <div className="dm-docview__cols">
        <section className="dm-docview__page" aria-label={t('The document', 'Het document')}>
          <DocumentPage doc={doc} />
        </section>
        <section className="ui ui-panel ui-chat dm-thread" aria-label={t('The thread', 'De thread')}>
          <div className="ui-head">
            <span className="ui-agent" aria-hidden="true" />
            <div className="ui-title dm-thread__title">{heading}</div>
            <span className="ui-spacer" />
            <span className="ui-chat__online dm-thread__status" data-stage={doc.stage}>
              {status}
            </span>
          </div>
          <div className="ui-chat__body dm-thread__body">
            <div className="ui-chat__day">{dateShort(doc.receivedAt, lang)}</div>
            <Bot>
              <span className="ui-chat__answer dm-reading">{readingLine(doc, t, lang)}</span>
              <FieldsTable doc={doc} />
              <ul className="dm-checks">
                {doc.checks
                  .filter((c) => !c.skipped)
                  .map((c, i) => (
                    <li key={c.id} className={`dm-check${!c.ok ? ' is-failed' : ''}${fresh ? ' is-arriving' : ''}`} style={fresh ? { animationDelay: `${i * 70}ms` } : undefined}>
                      <span className="dm-check__tick" role="img" aria-label={c.ok ? t('Passed', 'Geslaagd') : t('Failed', 'Mislukt')}>
                        {c.ok ? '✓' : '✗'}
                      </span>
                      <span>{checkText(c, t)}</span>
                    </li>
                  ))}
                {skipped.length > 0 && (
                  <li className="dm-check is-skipped">
                    <span className="dm-check__tick" role="img" aria-label={t('Skipped', 'Overgeslagen')}>
                      –
                    </span>
                    <span>{`${t('Not checked here: ', 'Hier niet gecontroleerd: ')}${skipped.map((c) => (CHECK_NAMES[c.id] ? t(CHECK_NAMES[c.id][0], CHECK_NAMES[c.id][1]) : c.id)).join(', ')}.`}</span>
                  </li>
                )}
              </ul>
            </Bot>
            {events.map((e) =>
              e.node === 'c' ? (
                <div className="ui-msg ui-msg--me" key={`c-${e.at}-${e.c.field}`}>
                  <span className="ui-msg__text">{correctionLine(e.c, doc, t, lang)}</span>
                  <small className="dm-when">{ago(e.at, now, lang)}</small>
                </div>
              ) : (
                <div className="dm-qa" key={`q-${e.at}`} ref={e.q === last ? lastQa : undefined}>
                  <div className="ui-msg ui-msg--me">
                    <span className="ui-msg__text">{e.q.question}</span>
                    <small className="dm-when">{`${e.q.by} · ${ago(e.at, now, lang)}`}</small>
                  </div>
                  <Bot>
                    <span className="ui-chat__answer dm-answer">{e.q.answer}</span>
                  </Bot>
                </div>
              )
            )}
            {decision && (
              <div className="ui-msg ui-msg--me">
                <span className="ui-msg__text">{decision}</span>
              </div>
            )}
            <Bot>
              <span className="ui-chat__answer dm-outcome" data-stage={doc.stage}>
                {outcome}
              </span>
            </Bot>
            {doc.stage === 'asks_you' && <Actions key={doc.id} doc={doc} run={run} />}
          </div>
          <AskBox doc={doc} ai={ai} run={run} />
        </section>
      </div>
    </div>
  );
}
