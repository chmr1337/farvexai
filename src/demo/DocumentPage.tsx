import { Fragment } from 'react';
import type { ReactNode } from 'react';
import { useT } from '../context/AppContext';
import { checkText } from './format';
import type { Check, DemoDocument, Reading } from './types';
import { uploadPreviews } from './Upload';

interface Mark {
  start: number;
  end: number;
  /** the sentence of the failed check this value belongs to; undefined for a plain read value */
  failed?: string;
}

interface Candidate {
  forms: string[];
  failed?: string;
  /** a text value: it must not touch digits or hyphens (a document number 2026 inside a date) */
  strict?: boolean;
}

// the read fields a failed check points at
const CHECK_FIELDS: Record<string, string[]> = {
  sums: ['subtotal', 'vatAmount', 'total'],
  vat_rate: ['vatRate', 'vatAmount'],
  iban: ['iban'],
  purchase_order: ['purchaseOrder', 'subtotal'],
  contract: ['fuelSurcharge'],
  limit: ['total'],
  duplicate: ['documentNumber'],
};

const NUMBER_FIELDS = ['freightAmount', 'fuelSurcharge', 'subtotal', 'vatAmount', 'total'] as const;
const TEXT_FIELDS = ['supplierName', 'documentNumber', 'purchaseOrder'] as const;

/** 1773.4 as the four ways a page writes it: 1,773.40  1773.40  1.773,40  1773,40 */
function numberForms(n: number): string[] {
  const plain = n.toFixed(2);
  const [whole, cents] = plain.split('.');
  const grouped = (sep: string) => whole.replace(/\B(?=(\d{3})+(?!\d))/g, sep);
  return [`${grouped(',')}.${cents}`, plain, `${grouped('.')},${cents}`, `${whole},${cents}`];
}

function ibanForms(iban: string): string[] {
  const bare = iban.replace(/\s+/g, '');
  return [iban, bare, bare.replace(/(.{4})/g, '$1 ').trim()];
}

/** the values of a reading worth marking, each with its forms; the ones tied to a failed check carry the check's sentence */
export function candidates(reading: Reading, checks: Check[], t: (en: string, nl: string) => string): Candidate[] {
  const failed: Record<string, string> = {};
  for (const c of checks) {
    if (c.ok || c.skipped) continue;
    const fields = c.id === 'confidence' ? String(c.params.fields ?? '').split(',').map((f) => f.trim()) : (CHECK_FIELDS[c.id] ?? []);
    for (const f of fields) if (f && !(f in failed)) failed[f] = checkText(c, t);
  }
  const out: Candidate[] = [];
  for (const f of NUMBER_FIELDS) {
    const v = reading[f];
    if (typeof v === 'number' && Number.isFinite(v) && v !== 0) out.push({ forms: numberForms(v), failed: failed[f] });
  }
  if (typeof reading.vatRate === 'number' && Number.isFinite(reading.vatRate) && reading.vatRate !== 0) {
    const r = reading.vatRate;
    const nl = String(r).replace('.', ',');
    out.push({ forms: [`${r}%`, `${r} %`, `${nl}%`, `${nl} %`], failed: failed.vatRate });
  }
  for (const f of TEXT_FIELDS) {
    const v = reading[f];
    if (typeof v === 'string' && v.trim()) out.push({ forms: [v.trim()], failed: failed[f], strict: true });
  }
  if (typeof reading.iban === 'string' && reading.iban.trim()) out.push({ forms: ibanForms(reading.iban.trim()), failed: failed.iban });
  return out;
}

const isWordChar = (ch: string | undefined) => ch !== undefined && /[\p{L}\p{N}]/u.test(ch);
const isDigit = (ch: string | undefined) => ch !== undefined && /\d/.test(ch);

/** a hit must not sit inside a longer word or number ("773.40" inside "1,773.40") */
function standsAlone(line: string, start: number, end: number, strict = false): boolean {
  const before = line[start - 1];
  const after = line[end];
  if (strict && (isDigit(before) || before === '-' || isDigit(after) || after === '-')) return false;
  if (isWordChar(before) && isWordChar(line[start])) return false;
  if (isWordChar(after) && isWordChar(line[end - 1])) return false;
  if ((before === '.' || before === ',') && isDigit(line[start - 2]) && isDigit(line[start])) return false;
  if ((after === '.' || after === ',') && isDigit(line[end + 1]) && isDigit(line[end - 1])) return false;
  return true;
}

/** exact substring search (no RegExp: the text is uploaded); failed marks win an overlap, then the longer one */
export function findMarks(line: string, cands: Candidate[]): Mark[] {
  const found: Mark[] = [];
  for (const c of cands) {
    for (const form of c.forms) {
      if (form.length < 3) continue;
      let at = line.indexOf(form);
      while (at !== -1) {
        if (standsAlone(line, at, at + form.length, c.strict)) found.push({ start: at, end: at + form.length, failed: c.failed });
        at = line.indexOf(form, at + 1);
      }
    }
  }
  found.sort((a, b) => Number(b.failed !== undefined) - Number(a.failed !== undefined) || b.end - b.start - (a.end - a.start) || a.start - b.start);
  const kept: Mark[] = [];
  for (const m of found) if (!kept.some((k) => m.start < k.end && k.start < m.end)) kept.push(m);
  return kept.sort((a, b) => a.start - b.start);
}

interface Props {
  doc: DemoDocument;
}

/** the document as the site's page: label, supplier, the text line by line with what the agent read marked */
export function DocumentPage({ doc }: Props) {
  const { t } = useT();
  const preview = uploadPreviews.get(doc.id);
  const cands = candidates(doc.reading, doc.checks, t);
  const pages = Math.max(1, doc.reading.pages || 1);
  const lines = doc.text.split('\n').filter((l) => l.trim() !== '');

  return (
    <div className="ui ui-doc dm-pagebox">
      <article className="ui-doc__page dm-pagebox__page">
        <div className="ui-doc__label">{t(`${doc.fileName} · page 1 of ${pages}`, `${doc.fileName} · pagina 1 van ${pages}`)}</div>
        <div className="ui-doc__title">{doc.reading.supplierName ?? doc.fileName}</div>
        {preview ? (
          <img className="dm-pagebox__img" src={preview} alt={t(`The uploaded document ${doc.fileName}`, `Het geüploade document ${doc.fileName}`)} />
        ) : lines.length === 0 ? (
          <div className="ui-doc__text dm-pagebox__none">{t('No text could be read from this document.', 'Uit dit document kon geen tekst worden gelezen.')}</div>
        ) : (
          lines.map((line, i) => {
            const marks = findMarks(line, cands);
            const parts: ReactNode[] = [];
            let at = 0;
            marks.forEach((m, k) => {
              if (m.start > at) parts.push(<Fragment key={`t${k}`}>{line.slice(at, m.start)}</Fragment>);
              parts.push(
                m.failed !== undefined ? (
                  <mark key={`m${k}`} className="ui-doc__mark is-on dm-mark--check" data-kind={t('Check', 'Controle')} title={m.failed}>
                    {line.slice(m.start, m.end)}
                  </mark>
                ) : (
                  <mark key={`m${k}`} className="ui-doc__mark is-seen">
                    {line.slice(m.start, m.end)}
                  </mark>
                )
              );
              at = m.end;
            });
            if (at < line.length) parts.push(<Fragment key="end">{line.slice(at)}</Fragment>);
            return (
              <div className="ui-doc__text dm-pagebox__line" key={i}>
                {parts}
              </div>
            );
          })
        )}
        {doc.source === 'sample' && (
          <a className="ui-btn ui-btn--ghost ui-btn--sm dm-pagebox__open" href={`/demo/samples/${encodeURIComponent(doc.fileName)}`} target="_blank" rel="noopener">
            {t('Open original', 'Origineel openen')}
          </a>
        )}
      </article>
    </div>
  );
}
