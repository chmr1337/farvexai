// Number, date and sentence formatting for the demo, in English and Dutch.
import type { LangCode } from '../context/AppContext';
import type { AuditEvent, Check, LedgerEntry, Ledger, Workflow } from './types';

type T = (en: string, nl: string) => string;

const locale = (lang: LangCode) => (lang === 'nl' ? 'nl-NL' : 'en-GB');

/** EN €2,145.81, NL € 2.145,81; another currency code keeps its own symbol, an invalid one is shown as euros */
export function money(n: number, lang: LangCode, currency: string | null = 'EUR'): string {
  const code = currency && /^[A-Za-z]{3}$/.test(currency) ? currency.toUpperCase() : 'EUR';
  if (code !== 'EUR') {
    try {
      return new Intl.NumberFormat(lang === 'nl' ? 'nl-NL' : 'en-GB', { style: 'currency', currency: code }).format(n);
    } catch {
      // not a currency code: format as euros below
    }
  }
  const body = new Intl.NumberFormat(lang === 'nl' ? 'de-DE' : 'en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);
  return lang === 'nl' ? `€ ${body}` : `€${body}`;
}

export const LEDGER_NAME: Record<Ledger, string> = { exact: 'Exact Online', sap: 'SAP S/4HANA', afas: 'AFAS' };

/** the source format as a visitor names it: PDF, Scans, XML, CSV */
export const formatName = (format: Workflow['format'], t: T) => (format === 'scan' ? t('Scans', 'Scans') : format.toUpperCase());

/** "PDF into Exact Online": what a workflow reads and where it books */
export function routeLine(w: Pick<Workflow, 'format' | 'ledger'>, t: T): string {
  const into = LEDGER_NAME[w.ledger];
  if (w.format === 'scan') return t(`Scans into ${into}`, `Scans naar ${into}`);
  if (w.format === 'xml') return t(`XML into ${into}`, `XML naar ${into}`);
  if (w.format === 'csv') return t(`CSV into ${into}`, `CSV naar ${into}`);
  return t(`PDF into ${into}`, `Pdf naar ${into}`);
}

/** EN 1,200, NL 1.200 */
export function count(n: number, lang: LangCode): string {
  return new Intl.NumberFormat(lang === 'nl' ? 'de-DE' : 'en-US', { maximumFractionDigits: 0 }).format(n);
}

/** a percentage or a plain number with at most one decimal: EN 13.7, NL 13,7 */
export function num(n: number, lang: LangCode): string {
  return new Intl.NumberFormat(lang === 'nl' ? 'de-DE' : 'en-US', { maximumFractionDigits: 1 }).format(n);
}

/** 19 Dec (EN) / 19 dec (NL) from YYYY-MM-DD or an ISO timestamp */
export function dateShort(iso: string, lang: LangCode): string {
  const d = new Date(iso.length <= 10 ? `${iso}T12:00:00Z` : iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat(locale(lang), { day: 'numeric', month: 'short', timeZone: iso.length <= 10 ? 'UTC' : undefined })
    .format(d)
    .replace(/\.$/, '');
}

/** just now, 2m, 1h, 3d: how long before `now` the time was */
export function ago(iso: string, now: number | string | Date, lang: LangCode): string {
  const seconds = Math.max(0, (new Date(now).getTime() - new Date(iso).getTime()) / 1000);
  const minutes = Math.floor(seconds / 60);
  if (minutes < 1) return lang === 'nl' ? 'zojuist' : 'just now';
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h`;
  return `${Math.floor(hours / 24)}d`;
}

const FIELD_NAMES: Record<string, [string, string]> = {
  supplierName: ['supplier name', 'leveranciersnaam'],
  documentNumber: ['document number', 'documentnummer'],
  documentDate: ['document date', 'documentdatum'],
  total: ['total', 'totaal'],
};

function fieldList(list: unknown, t: T): string {
  return String(list ?? '')
    .split(',')
    .map((f) => f.trim())
    .filter(Boolean)
    .map((f) => (FIELD_NAMES[f] ? t(FIELD_NAMES[f][0], FIELD_NAMES[f][1]) : f))
    .join(', ');
}

/** the visible entry number (70-1206) for an entry id from the server (entry-1206); anything else is shown as it is */
function entryRef(id: unknown): string {
  const n = /^entry-(\d+)$/.exec(String(id ?? ''))?.[1];
  return n ? entryLabel(Number(n)) : String(id ?? '');
}

/** one sentence per check, for a passed and for a failed check, in the reader's language */
export function checkText(check: Check, t: T): string {
  const lang: LangCode = t('en', 'nl') === 'nl' ? 'nl' : 'en';
  const p = check.params;
  const n = (k: string) => Number(p[k]);
  if (check.skipped) return t('Nothing to check on this document.', 'Op dit document valt niets te controleren.');
  switch (check.id) {
    case 'required':
      return check.ok
        ? t('Supplier, number, date and total are all present.', 'Leverancier, nummer, datum en totaal zijn aanwezig.')
        : t(`Missing: ${fieldList(p.missing, t)}.`, `Ontbreekt: ${fieldList(p.missing, t)}.`);
    case 'sums':
      return check.ok
        ? t('Subtotal plus VAT equals the total.', 'Subtotaal plus btw is gelijk aan het totaal.')
        : t(
            `${money(n('subtotal'), lang)} plus ${money(n('vat'), lang)} VAT is not ${money(n('total'), lang)}.`,
            `${money(n('subtotal'), lang)} plus ${money(n('vat'), lang)} btw is niet ${money(n('total'), lang)}.`
          );
    case 'vat_rate':
      return check.ok
        ? t(`VAT rate ${num(n('rate'), lang)}% is a Dutch rate.`, `Btw-tarief ${num(n('rate'), lang)}% is een Nederlands tarief.`)
        : t(`VAT rate ${num(n('rate'), lang)}% is not a Dutch rate (0, 9 or 21).`, `Btw-tarief ${num(n('rate'), lang)}% is geen Nederlands tarief (0, 9 of 21).`);
    case 'iban':
      return check.ok
        ? t('The IBAN is valid.', 'Het IBAN is geldig.')
        : t(`The IBAN ${p.iban} is not valid.`, `Het IBAN ${p.iban} is niet geldig.`);
    case 'duplicate':
      return check.ok
        ? t('This invoice has not been booked before.', 'Deze factuur is niet eerder geboekt.')
        : t(
            `Already booked as entry ${entryRef(p.entryId)}: same supplier and number.`,
            `Al geboekt als boeking ${entryRef(p.entryId)}: dezelfde leverancier en hetzelfde nummer.`
          );
    case 'purchase_order':
      if (check.ok) return t(`Matches open purchase order ${p.po}.`, `Komt overeen met openstaande inkooporder ${p.po}.`);
      if (p.expected === undefined) return t(`Purchase order ${p.po} is not open.`, `Inkooporder ${p.po} staat niet open.`);
      return typeof p.actual === 'number'
        ? t(
            `Purchase order ${p.po} is ${money(n('expected'), lang)}; this document has ${money(n('actual'), lang)}.`,
            `Inkooporder ${p.po} is ${money(n('expected'), lang)}; dit document heeft ${money(n('actual'), lang)}.`
          )
        : t(
            `Purchase order ${p.po} is ${money(n('expected'), lang)}; the subtotal could not be read.`,
            `Inkooporder ${p.po} is ${money(n('expected'), lang)}; het subtotaal kon niet worden gelezen.`
          );
    case 'contract':
      return check.ok
        ? t(
            `Fuel surcharge is ${num(n('pct'), lang)}% of the freight, within the contract's ${num(n('cap'), lang)}%.`,
            `De brandstoftoeslag is ${num(n('pct'), lang)}% van de vracht, binnen de ${num(n('cap'), lang)}% van het contract.`
          )
        : t(
            `Fuel surcharge is ${num(n('pct'), lang)}% of the freight. The contract allows ${num(n('cap'), lang)}%.`,
            `De brandstoftoeslag is ${num(n('pct'), lang)}% van de vracht. Het contract staat ${num(n('cap'), lang)}% toe.`
          );
    case 'limit':
      return check.ok
        ? t(`Within the approval limit of ${money(n('limit'), lang)}.`, `Binnen de goedkeuringsgrens van ${money(n('limit'), lang)}.`)
        : t(
            `${money(n('total'), lang)} is over the approval limit of ${money(n('limit'), lang)}.`,
            `${money(n('total'), lang)} is boven de goedkeuringsgrens van ${money(n('limit'), lang)}.`
          );
    case 'confidence':
      return check.ok
        ? t('The agent was confident about every key field.', 'De agent was zeker van elk belangrijk veld.')
        : t(`The agent was not sure about: ${fieldList(p.fields, t)}.`, `De agent was niet zeker van: ${fieldList(p.fields, t)}.`);
    default:
      return String(check.id);
  }
}

/** why a document waits: a failed check's id, or 'workflow_not_live' */
export function heldText(reason: string, t: T): string {
  switch (reason) {
    case 'required':
      return t('A required field is missing', 'Een verplicht veld ontbreekt');
    case 'sums':
      return t('The amounts do not add up', 'De bedragen kloppen niet');
    case 'vat_rate':
      return t('Unusual VAT rate', 'Ongebruikelijk btw-tarief');
    case 'iban':
      return t('The IBAN is not valid', 'Het IBAN is niet geldig');
    case 'duplicate':
      return t('Possible duplicate', 'Mogelijk dubbel');
    case 'purchase_order':
      return t('Does not match the purchase order', 'Komt niet overeen met de inkooporder');
    case 'contract':
      return t('Over the contract terms', 'Boven de contractvoorwaarden');
    case 'limit':
      return t('Over the approval limit', 'Boven de goedkeuringsgrens');
    case 'confidence':
      return t('The agent is not sure', 'De agent is er niet zeker van');
    case 'workflow_not_live':
      return t('The workflow is not live yet', 'De workflow is nog niet live');
    default:
      return reason;
  }
}

/** what a visitor reads when an action failed: the server's English message is only the fallback for a code not listed here */
export function errorText(code: string, t: T, serverMessage = ''): string {
  switch (code) {
    case 'not_waiting':
      return t('That document is no longer waiting for you.', 'Dat document wacht niet meer op u.');
    case 'bad_value':
      return t('That value is not valid for this field.', 'Die waarde is niet geldig voor dit veld.');
    case 'bad_field':
      return t('That field cannot be changed.', 'Dat veld kan niet worden gewijzigd.');
    case 'too_many_questions':
      return t('A document takes at most 10 questions.', 'Een document krijgt hooguit 10 vragen.');
    case 'reads_exhausted':
      return t('No live readings are left right now. Try a sample document instead.', 'Er zijn nu geen live-lezingen meer. Probeer een voorbeelddocument.');
    case 'reading_failed':
      return t('The agent could not read that document. Try again in a moment.', 'De agent kon dat document niet lezen. Probeer het zo opnieuw.');
    case 'bad_file':
      return t('That file could not be read.', 'Dat bestand kon niet worden gelezen.');
    case 'wrong_type':
      return t('That file is not the type its name says. Upload a real PDF, JPEG, PNG, WebP or UBL XML file.', 'Dat bestand is niet van het type dat de naam zegt. Upload een echt pdf-, jpeg-, png-, webp- of UBL-xml-bestand.');
    case 'too_long_to_read':
      return t('This document is too long for the demo. Try one of a few pages.', "Dit document is te lang voor de demo. Probeer er een van een paar pagina's.");
    case 'file_too_large':
      return t('That file is larger than 3 MB.', 'Dat bestand is groter dan 3 MB.');
    case 'xml_too_large':
      return t('That XML file is larger than 512 KB.', 'Dat xml-bestand is groter dan 512 KB.');
    case 'unsupported_type':
      return t('Upload a PDF, JPEG, PNG, WebP or UBL XML file.', 'Upload een pdf-, jpeg-, png-, webp- of UBL-xml-bestand.');
    case 'workspace_full':
      return t('This workspace is full. Reset the demo to start again.', 'Deze werkomgeving is vol. Reset de demo om opnieuw te beginnen.');
    case 'too_many_workflows':
      return t('A workspace holds at most 20 workflows.', 'Een werkomgeving bevat hooguit 20 workflows.');
    case 'too_many_corrections':
      return t('A document takes at most 20 corrections.', 'Een document krijgt hooguit 20 correcties.');
    case 'too_many_exports':
      return t('Your file was downloaded. This demo logs no more exports for this workspace.', 'Uw bestand is gedownload. Deze demo legt geen exports meer vast voor deze werkomgeving.');
    case 'missing_required':
      return t('Fill in the missing fields first (Correct a field).', 'Vul eerst de ontbrekende velden in (Veld corrigeren).');
    case 'signins_exhausted':
      return t('The demo has had a lot of visitors today. Try again later, or contact us.', 'De demo had vandaag veel bezoekers. Probeer het later opnieuw of neem contact met ons op.');
    case 'demo_not_configured':
    case 'storage_not_configured':
      return t("The demo isn't available right now. Please try again later.", 'De demo is nu niet beschikbaar. Probeer het later opnieuw.');
    case 'unknown_workflow':
      return t('That workflow does not exist.', 'Die workflow bestaat niet.');
    case 'busy':
      return t('The workspace is busy. Try again in a moment.', 'De werkomgeving is bezig. Probeer het zo opnieuw.');
    case 'bad_input':
      return t('Check the request and try again.', 'Controleer uw invoer en probeer het opnieuw.');
    case 'unknown_document':
      return t('That document no longer exists in this workspace.', 'Dat document bestaat niet meer in deze werkomgeving.');
    case 'storage_error':
      return t('The demo could not save that right now. Try again in a moment.', 'De demo kon dat nu niet opslaan. Probeer het zo opnieuw.');
    case 'internal_error':
      return t('Something went wrong on our side. Try again in a moment.', 'Er ging iets mis aan onze kant. Probeer het zo opnieuw.');
    case 'network':
      return serverMessage || t('Could not reach the demo. Check your connection and try again.', 'De demo is niet bereikbaar. Controleer uw verbinding en probeer het opnieuw.');
    default:
      return serverMessage || t('Something went wrong. Try again.', 'Er ging iets mis. Probeer het opnieuw.');
  }
}

const ACCOUNT_NAMES: Record<LedgerEntry['account'], [string, string]> = {
  '4000': ['Purchases', 'Inkopen'],
  '4010': ['Freight costs', 'Vrachtkosten'],
  '1600': ['Customs duties payable', 'Af te dragen douanerechten'],
  '4210': ['Fuel', 'Brandstof'],
  '4999': ['Other costs', 'Overige kosten'],
};

/** "4010 Freight costs": the account number with its name (copied from api/_lib/demo/ledger.js) */
export function accountName(account: string, t: T): string {
  const names = ACCOUNT_NAMES[account as LedgerEntry['account']];
  return names ? t(names[0], names[1]) : account;
}

/** journal 70, entry number: 70-1201 */
export const entryLabel = (n: number) => `70-${n}`;

const AUDIT_FIELDS: Record<string, [string, string]> = {
  supplierName: ['supplier', 'leverancier'],
  supplierVat: ['supplier VAT number', 'btw-nummer leverancier'],
  documentNumber: ['document number', 'documentnummer'],
  documentDate: ['document date', 'documentdatum'],
  dueDate: ['due date', 'vervaldatum'],
  purchaseOrder: ['purchase order', 'inkooporder'],
  iban: ['IBAN', 'IBAN'],
  currency: ['currency', 'valuta'],
  freightAmount: ['freight', 'vracht'],
  fuelSurcharge: ['fuel surcharge', 'brandstoftoeslag'],
  subtotal: ['subtotal', 'subtotaal'],
  vatRate: ['VAT rate', 'btw-tarief'],
  vatAmount: ['VAT', 'btw'],
  total: ['total', 'totaal'],
  pages: ['page count', 'aantal pagina’s'],
};

const WORKFLOW_KEYS: Record<string, [string, string]> = {
  name: ['name', 'naam'],
  approvalLimit: ['approval limit', 'goedkeuringsgrens'],
  status: ['status', 'status'],
  ledger: ['ledger', 'administratie'],
  format: ['format', 'formaat'],
};

const plain = (v: unknown) => (v === null || v === undefined || v === '' ? '–' : String(v));
const list = (v: unknown): string[] => (Array.isArray(v) ? v.map(String) : []);

/** one audit event as a sentence in the reader's language; an action id this file does not know is shown as it is */
export function auditText(e: AuditEvent, t: T): string {
  const d = e.details ?? {};
  switch (e.action) {
    case 'workspace_created':
      return t('Opened this workspace', 'Werkomgeving geopend');
    case 'signed_in':
      return t('Signed in', 'Ingelogd');
    case 'document_received':
      return d.fileName ? t(`Received ${d.fileName}`, `${d.fileName} ontvangen`) : t('Received a document', 'Document ontvangen');
    case 'document_read':
      return t('Read the document', 'Het document gelezen');
    case 'checks_run': {
      const failed = list(d.failed).length;
      if (failed === 0) return t('Ran the checks: all passed', 'Controles uitgevoerd: alles in orde');
      return t(`Ran the checks: ${failed} failed`, `Controles uitgevoerd: ${failed} mislukt`);
    }
    case 'held': {
      const reasons = list(d.reasons).map((r) => heldText(r, t));
      return reasons.length ? t(`Held for approval: ${reasons.join('; ')}`, `Vastgehouden voor goedkeuring: ${reasons.join('; ')}`) : t('Held for approval', 'Vastgehouden voor goedkeuring');
    }
    case 'booked': {
      const n = /^entry-(\d+)$/.exec(String(d.entryId ?? ''))?.[1];
      return n ? t(`Booked as entry ${entryLabel(Number(n))}`, `Geboekt als boeking ${entryLabel(Number(n))}`) : t('Booked', 'Geboekt');
    }
    case 'approved':
      return t('Approved for booking', 'Goedgekeurd voor boeking');
    case 'rejected':
      return d.reason ? t(`Rejected: ${d.reason}`, `Afgewezen: ${d.reason}`) : t('Rejected', 'Afgewezen');
    case 'corrected': {
      const f = AUDIT_FIELDS[String(d.field)];
      const name = f ? t(f[0], f[1]) : String(d.field ?? '');
      return t(`Corrected ${name}: ${plain(d.from)} → ${plain(d.to)}`, `${name} gecorrigeerd: ${plain(d.from)} → ${plain(d.to)}`);
    }
    case 'question_answered':
      return t('Answered a question about the document', 'Een vraag over het document beantwoord');
    case 'workflow_created':
      return d.name ? t(`Created the workflow ${d.name}`, `Workflow ${d.name} aangemaakt`) : t('Created a workflow', 'Workflow aangemaakt');
    case 'workflow_updated': {
      const keys = list(d.changed).map((k) => (WORKFLOW_KEYS[k] ? t(WORKFLOW_KEYS[k][0], WORKFLOW_KEYS[k][1]) : k));
      return keys.length ? t(`Changed the workflow: ${keys.join(', ')}`, `Workflow gewijzigd: ${keys.join(', ')}`) : t('Changed a workflow', 'Workflow gewijzigd');
    }
    case 'exported':
      return typeof d.count === 'number' ? t(`Exported ${d.count} booked entries as CSV`, `${d.count} boekingen geëxporteerd als CSV`) : t('Exported the booked entries as CSV', 'De boekingen geëxporteerd als CSV');
    case 'reset':
      return t('Started the demo over', 'De demo opnieuw begonnen');
    default:
      return e.action;
  }
}

/** the line shown when a search finds nothing */
export const nothingMatches = (query: string, t: T) => t(`Nothing matches “${query.trim()}”.`, `Niets gevonden voor “${query.trim()}”.`);

/** the actor as shown: the automatic booker "Rules" reads "Regels" in Dutch; the agent and people keep their names */
export const actorName = (actor: string, t: T) => (actor === 'Rules' ? t('Rules', 'Regels') : actor);

/** who approved a booking: a person, or null when the rules booked it because every check passed and it was under the limit */
export const approvedByText = (approvedBy: string | null, t: T) => approvedBy ?? t('Rules, under limit', 'Regels, onder de grens');
