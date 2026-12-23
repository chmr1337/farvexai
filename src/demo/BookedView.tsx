import { useRef } from 'react';
import { useT } from '../context/AppContext';
import type { LangCode } from '../context/AppContext';
import { sanitizeCsvCell } from '../utils/csv';
import { LEDGER_NAME, accountName, approvedByText, dateShort, entryLabel, money, nothingMatches } from './format';
import type { DemoState, Ledger, LedgerEntry, Run, Workspace } from './types';
import type { Route } from './useHashRoute';
import { routeHash } from './useHashRoute';

interface Props {
  state: DemoState;
  query: string;
  ledger?: Ledger;
  navigate: (r: Route) => void;
  run: Run;
}

type T = (en: string, nl: string) => string;

const HEADER_EN = ['Date', 'Supplier', 'Document', 'Account', 'Account name', 'Net', 'VAT', 'Total', 'Currency', 'Entry', 'Ledger', 'Approved by'];
const HEADER_NL = ['Datum', 'Leverancier', 'Document', 'Rekening', 'Rekeningnaam', 'Netto', 'Btw', 'Totaal', 'Valuta', 'Boeking', 'Administratie', 'Goedgekeurd door'];

// an amount is quoted as it is, so a negative one stays a number; every other cell goes through sanitizeCsvCell
const csvCell = (v: string) => (/^-?\d+\.\d{2}$/.test(v) ? `"${v}"` : sanitizeCsvCell(v));

/** header (in the reader's language) plus one row per entry; amounts are plain 2-decimal strings */
export function buildCsv(entries: LedgerEntry[], t: T): string {
  const rows = entries.map((e) => [
    e.date,
    e.supplier,
    e.documentNumber,
    e.account,
    accountName(e.account, t),
    e.net.toFixed(2),
    e.vat.toFixed(2),
    e.total.toFixed(2),
    e.currency,
    entryLabel(e.entryNumber),
    LEDGER_NAME[e.ledger],
    approvedByText(e.approvedBy, t),
  ]);
  return [t('en', 'nl') === 'nl' ? HEADER_NL : HEADER_EN, ...rows].map((r) => r.map(csvCell).join(',')).join('\n') + '\n';
}

/** the file starts with a byte order mark so Excel reads the accents as UTF-8 */
function download(name: string, csv: string) {
  const url = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}

/** today as YYYY-MM-DD on the visitor's clock */
function localDate(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

const sum = (list: number[]) => Math.round(list.reduce((a, b) => a + b, 0) * 100) / 100;

function matches(e: LedgerEntry, workspace: Workspace, needle: string, lang: LangCode): boolean {
  if (!needle) return true;
  const doc = workspace.documents.find((d) => d.id === e.docId);
  const workflow = workspace.workflows.find((w) => w.id === doc?.workflowId);
  return [e.supplier, e.documentNumber, workflow?.name[lang]].some((v) => (v ?? '').toLowerCase().includes(needle));
}

/** the ledger: one booked entry per row, newest first, with an export and the totals of what is shown */
export function BookedView({ state, query, ledger, navigate, run }: Props) {
  const { t, lang } = useT();
  const { workspace } = state;
  const exporting = useRef(false);
  const needle = query.trim().toLowerCase();
  const inLedger = workspace.ledger.filter((e) => !ledger || e.ledger === ledger);
  const rows = inLedger.filter((e) => matches(e, workspace, needle, lang));
  const currencies = new Set(rows.map((e) => e.currency));
  const currency = currencies.size === 1 ? [...currencies][0] : null;

  const heading = ledger ? t(`Booked in ${LEDGER_NAME[ledger]}`, `Geboekt in ${LEDGER_NAME[ledger]}`) : t('Booked in every ledger', 'Geboekt in alle administraties');

  const exportCsv = async () => {
    if (rows.length === 0 || exporting.current) return;
    exporting.current = true;
    try {
      download(`eurofreight-${ledger ?? 'all'}-${localDate()}.csv`, buildCsv(rows, t));
      await run('log-export', { count: rows.length });
    } finally {
      exporting.current = false;
    }
  };

  const amount = (n: number, c: string) => money(n, lang, c);
  const totalsLabel = currency
    ? t(
        `Total of the entries shown: net ${amount(sum(rows.map((e) => e.net)), currency)}, VAT ${amount(sum(rows.map((e) => e.vat)), currency)}, total ${amount(sum(rows.map((e) => e.total)), currency)}`,
        `Totaal van de getoonde boekingen: netto ${amount(sum(rows.map((e) => e.net)), currency)}, btw ${amount(sum(rows.map((e) => e.vat)), currency)}, totaal ${amount(sum(rows.map((e) => e.total)), currency)}`
      )
    : t('Mixed currencies', 'Gemengde valuta');

  return (
    <>
      <div className="dm-toolbar">
        <h2 className="dm-toolbar__title">{heading}</h2>
        <span className="dm-toolbar__meta">{rows.length === 1 ? t('1 entry', '1 boeking') : t(`${rows.length} entries`, `${rows.length} boekingen`)}</span>
        <button type="button" className="ui-btn ui-btn--sm dm-toolbar__go" onClick={exportCsv} disabled={rows.length === 0}>
          {t('Export CSV', 'CSV exporteren')}
        </button>
      </div>
      {rows.length === 0 ? (
        <p className="dm-empty">{inLedger.length === 0 ? t('Nothing is booked yet.', 'Er is nog niets geboekt.') : nothingMatches(query, t)}</p>
      ) : (
        <>
          <div className="ui-win__cols dm-cols dm-entry dm-entry--head" aria-hidden="true">
            <span className="dm-e-date">{t('Document date', 'Documentdatum')}</span>
            <span className="dm-e-name">{t('Supplier and document', 'Leverancier en document')}</span>
            <span className="dm-e-account">{t('Account', 'Rekening')}</span>
            <span className="dm-e-net dm-e-num">{t('Net', 'Netto')}</span>
            <span className="dm-e-vat dm-e-num">{t('VAT', 'Btw')}</span>
            <span className="dm-e-total dm-e-num">{t('Total', 'Totaal')}</span>
            <span className="dm-e-entry">{t('Entry', 'Boeking')}</span>
            <span className="dm-e-ledger">{t('Ledger', 'Administratie')}</span>
            <span className="dm-e-by">{t('Approved by', 'Goedgekeurd door')}</span>
          </div>
          <ul className="ui-win__rows dm-rows">
            {rows.map((e) => (
              <li key={e.id}>
                <a
                  className="ui-win__row dm-row dm-entry"
                  aria-label={t(
                    `${e.supplier}, ${e.documentNumber}, net ${amount(e.net, e.currency)}, VAT ${amount(e.vat, e.currency)}, total ${amount(e.total, e.currency)}, entry ${entryLabel(e.entryNumber)}, ${approvedByText(e.approvedBy, t)}`,
                    `${e.supplier}, ${e.documentNumber}, netto ${amount(e.net, e.currency)}, btw ${amount(e.vat, e.currency)}, totaal ${amount(e.total, e.currency)}, boeking ${entryLabel(e.entryNumber)}, ${approvedByText(e.approvedBy, t)}`
                  )}
                  href={routeHash({ view: 'document', id: e.docId })}
                  onClick={(ev) => {
                    ev.preventDefault();
                    navigate({ view: 'document', id: e.docId });
                  }}
                >
                  <span className="dm-e-date">{dateShort(e.date, lang)}</span>
                  <span className="dm-name dm-e-name">
                    <b>{e.supplier}</b>
                    <small>{e.documentNumber}</small>
                  </span>
                  <span className="dm-e-account">{`${e.account} ${accountName(e.account, t)}`}</span>
                  <span className="dm-e-net dm-e-num">{amount(e.net, e.currency)}</span>
                  <span className="dm-e-vat dm-e-num">{amount(e.vat, e.currency)}</span>
                  <span className="dm-e-total dm-e-num">{amount(e.total, e.currency)}</span>
                  <span className="dm-e-entry dm-mono">{entryLabel(e.entryNumber)}</span>
                  <span className="dm-e-ledger">{LEDGER_NAME[e.ledger]}</span>
                  <span className="dm-e-by" title={approvedByText(e.approvedBy, t)}>{approvedByText(e.approvedBy, t)}</span>
                </a>
              </li>
            ))}
          </ul>
          <div className="dm-entry dm-entry--totals" role="group" aria-label={totalsLabel}>
            <span className="dm-e-date" />
            <span className="dm-e-name">{currency ? t('Total of the entries shown', 'Totaal van de getoonde boekingen') : t('Mixed currencies', 'Gemengde valuta')}</span>
            <span className="dm-e-account" />
            <span className="dm-e-net dm-e-num">{currency ? amount(sum(rows.map((e) => e.net)), currency) : '–'}</span>
            <span className="dm-e-vat dm-e-num">{currency ? amount(sum(rows.map((e) => e.vat)), currency) : '–'}</span>
            <span className="dm-e-total dm-e-num">{currency ? amount(sum(rows.map((e) => e.total)), currency) : '–'}</span>
            <span className="dm-e-entry" />
            <span className="dm-e-ledger" />
            <span className="dm-e-by" />
          </div>
        </>
      )}
    </>
  );
}
