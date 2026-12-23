import { useState } from 'react';
import type { FormEvent } from 'react';
import { useT } from '../context/AppContext';
import { LEDGER_NAME, count, nothingMatches, routeLine } from './format';
import type { DemoState, Format, Ledger, Run, Workflow } from './types';
import type { Route } from './useHashRoute';
import { routeHash } from './useHashRoute';

interface Props {
  state: DemoState;
  query: string;
  navigate: (r: Route) => void;
  run: Run;
}

const FORMATS: Format[] = ['pdf', 'scan', 'xml', 'csv'];
const LEDGERS: Ledger[] = ['exact', 'sap', 'afas'];

/** the format's icon: the PDF and XML marks of the site, the document glyph for a spreadsheet */
function FormatIcon({ format }: { format: Format }) {
  if (format === 'csv') {
    return (
      <svg className="dm-ic__glyph" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M6.25 2.75h8L18.75 7.25v14H6.25z" />
        <path d="M14 2.75v4.75h4.75M9 12.5h6.5M9 15.5h6.5M9 18.5h4" />
      </svg>
    );
  }
  return <img src={format === 'xml' ? '/assets/icons/xml.svg' : '/assets/icons/pdf.svg'} alt="" width="20" height="20" />;
}

export function WorkflowsView({ state, query, navigate, run }: Props) {
  const { t, lang } = useT();
  const { workspace, stats } = state;
  const [adding, setAdding] = useState(false);
  const [busy, setBusy] = useState(false);
  const [name, setName] = useState('');
  const [format, setFormat] = useState<Format>('pdf');
  const [ledger, setLedger] = useState<Ledger>('exact');
  const [limit, setLimit] = useState('10000');

  const waiting = new Set(workspace.documents.filter((d) => d.stage === 'asks_you').map((d) => d.workflowId));
  const needle = query.trim().toLowerCase();
  const rows = workspace.workflows.filter((w) => !needle || `${w.name[lang]} ${routeLine(w, t)}`.toLowerCase().includes(needle));

  const status = (w: Workflow) => {
    if (waiting.has(w.id)) return <span className="ui-chip ui-chip--ink">{t('Asks you', 'Vraagt u')}</span>;
    if (w.status === 'scoping') return <span className="ui-chip ui-chip--accent">Scoping</span>;
    if (w.status === 'paused') return <span className="ui-chip">{t('Paused', 'Gepauzeerd')}</span>;
    return <span className="ui-chip">Live</span>;
  };

  const create = async (e: FormEvent) => {
    e.preventDefault();
    if (busy || name.trim() === '') return;
    setBusy(true);
    try {
      const ok = await run('workflow-create', { name: name.trim(), format, ledger, approvalLimit: Number(limit) });
      if (ok !== null) {
        setAdding(false);
        setName('');
        setFormat('pdf');
        setLedger('exact');
        setLimit('10000');
      }
    } finally {
      setBusy(false);
    }
  };

  const formatName: Record<Format, string> = { pdf: 'PDF', scan: t('Scans', 'Scans'), xml: 'XML', csv: 'CSV' };

  return (
    <>
      <div className="dm-toolbar">
        <span className="dm-toolbar__meta">{t(`${workspace.workflows.length} workflows`, `${workspace.workflows.length} workflows`)}</span>
        {!adding && (
          <button type="button" className="ui-btn ui-btn--sm" onClick={() => setAdding(true)}>
            {t('New workflow', 'Nieuwe workflow')}
          </button>
        )}
      </div>
      {adding && (
        <form className="dm-newform" onSubmit={create}>
          <label className="field dm-newform__name">
            {t('Name', 'Naam')}
            <input type="text" value={name} maxLength={60} required autoFocus onChange={(e) => setName(e.target.value)} />
          </label>
          <label className="field">
            {t('Format', 'Formaat')}
            <select value={format} onChange={(e) => setFormat(e.target.value as Format)}>
              {FORMATS.map((f) => (
                <option key={f} value={f}>
                  {formatName[f]}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            {t('Ledger', 'Administratie')}
            <select value={ledger} onChange={(e) => setLedger(e.target.value as Ledger)}>
              {LEDGERS.map((l) => (
                <option key={l} value={l}>
                  {LEDGER_NAME[l]}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            {t('Approval limit (EUR)', 'Goedkeuringsgrens (EUR)')}
            <input type="number" min={0} step={100} value={limit} required onChange={(e) => setLimit(e.target.value)} />
          </label>
          <div className="dm-newform__go">
            <button type="submit" className="ui-btn" disabled={busy || name.trim() === ''}>
              {busy ? t('Adding…', 'Toevoegen…') : t('Add workflow', 'Workflow toevoegen')}
            </button>
            <button type="button" className="ui-btn ui-btn--quiet" onClick={() => setAdding(false)} disabled={busy}>
              {t('Cancel', 'Annuleren')}
            </button>
          </div>
        </form>
      )}
      <div className="ui-win__cols dm-cols" aria-hidden="true">
        <span>Workflow</span>
        <span className="dm-qty">{t('A month', 'Per maand')}</span>
        <span>Status</span>
      </div>
      {rows.length === 0 ? (
        <p className="dm-empty">{nothingMatches(query, t)}</p>
      ) : (
        <ul className="ui-win__rows dm-rows">
          {rows.map((w) => {
            const monthly = stats.monthly[w.id];
            return (
              <li key={w.id}>
                <a className="ui-win__row dm-row" href={routeHash({ view: 'workflow', id: w.id })} onClick={(e) => { e.preventDefault(); navigate({ view: 'workflow', id: w.id }); }}>
                  <span className="dm-ic">
                    <FormatIcon format={w.format} />
                  </span>
                  <span className="dm-name">
                    <b>{w.name[lang]}</b>
                    <small>{routeLine(w, t)}</small>
                  </span>
                  <span className="dm-qty">{monthly === null || monthly === undefined ? '–' : count(monthly, lang)}</span>
                  {status(w)}
                </a>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
