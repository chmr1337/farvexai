import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useT } from '../context/AppContext';
import { DocumentList } from './DocumentList';
import { LEDGER_NAME, formatName, money, nothingMatches, routeLine } from './format';
import type { DemoState, Format, Ledger, Run, Workflow } from './types';
import type { Route } from './useHashRoute';
import { Upload } from './Upload';

interface Props {
  state: DemoState;
  query: string;
  id: string;
  navigate: (r: Route) => void;
  run: Run;
  notify: (message: string) => void;
}

interface Sample {
  key: string;
  workflowId: string;
  label: string;
  en: string;
  nl: string;
}

// the sample documents of api/_lib/demo/fixtures.js (role 'sample')
const SAMPLES: Sample[] = [
  { key: 'fx-9902', workflowId: 'wf-freight-bills', label: 'FX-9902', en: 'Clean freight bill, books itself', nl: 'Nette vrachtbrief, boekt zichzelf' },
  { key: 'bk-3381', workflowId: 'wf-freight-bills', label: 'BK-3381', en: 'Fuel surcharge over contract', nl: 'Brandstoftoeslag boven contract' },
  { key: 'fx-9851', workflowId: 'wf-freight-bills', label: 'FX-9851', en: 'A bill that was already booked', nl: 'Een factuur die al geboekt is' },
  { key: 'tk-815', workflowId: 'wf-customs', label: 'TK-815', en: 'Customs ticket over your limit', nl: 'Douaneticket boven uw grens' },
  { key: 'rps-22-0451', workflowId: 'wf-ubl-invoices', label: '22-0451', en: 'UBL invoice, read without AI', nl: 'UBL-factuur, gelezen zonder AI' },
];

const LEDGERS: Ledger[] = ['exact', 'sap', 'afas'];
const FORMATS: Format[] = ['pdf', 'scan', 'xml', 'csv'];

const FALLBACK: Record<string, [string, string]> = {
  no_client: ["Read from the saved copy: the AI key isn't set on this demo.", 'Gelezen uit de opgeslagen kopie: deze demo heeft geen AI-sleutel.'],
  no_reads: ["Read from the saved copy: this demo's live readings are used up.", 'Gelezen uit de opgeslagen kopie: de live-lezingen van deze demo zijn op.'],
  read_failed: ["Read from the saved copy: the live reading didn't work this time.", 'Gelezen uit de opgeslagen kopie: de live-lezing lukte deze keer niet.'],
};

/**
 * "5000", "5.000", "5,000", "€ 5.000", "7500.00" and "€ 5.000,00" are whole euros; a decimal part of one or two digits
 * is dropped, anything that is not an amount gives null
 */
const wholeEuros = (text: string): number | null => {
  let body = text.replace(/[€\s]/g, '').replace(/^EUR/i, '');
  body = body.replace(/[.,]\d{1,2}$/, '').replace(/[.,]/g, '');
  return /^\d+$/.test(body) ? Number(body) : null;
};

interface EditProps {
  label: string;
  value: string;
  shown?: string;
  inputMode?: 'numeric';
  maxLength?: number;
  onCommit: (value: string) => void;
}

/** a field edited in place: saves on blur or Enter, Esc puts the saved value back */
function EditText({ label, value, shown, inputMode, maxLength, onCommit }: EditProps) {
  const [draft, setDraft] = useState(value);
  const [focused, setFocused] = useState(false);
  const cancelled = useRef(false);
  useEffect(() => {
    if (!focused) setDraft(value);
  }, [value, focused]);

  return (
    <label className="field dm-set">
      {label}
      <input
        type="text"
        inputMode={inputMode}
        maxLength={maxLength}
        value={focused || shown === undefined ? draft : shown}
        onFocus={(e) => {
          cancelled.current = false;
          // show the plain number while editing, in the DOM before the browser selects or types into it
          const input = e.currentTarget;
          flushSync(() => {
            setDraft(value);
            setFocused(true);
          });
          input.select();
        }}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') e.currentTarget.blur();
          if (e.key === 'Escape') {
            cancelled.current = true;
            setDraft(value);
            e.currentTarget.blur();
          }
        }}
        onBlur={() => {
          setFocused(false);
          if (!cancelled.current && draft !== value) onCommit(draft);
          else setDraft(value);
        }}
      />
    </label>
  );
}

export function WorkflowView({ state, query, id, navigate, run, notify }: Props) {
  const { t, lang } = useT();
  const { workspace, ai } = state;
  const workflow = workspace.workflows.find((w) => w.id === id);
  const [busy, setBusy] = useState<string | null>(null);
  const [menu, setMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [pending, setPending] = useState<{ name?: string; approvalLimit?: number; ledger?: Ledger; format?: Format; status?: Workflow['status'] }>({});
  const [settingsError, setSettingsError] = useState<string | null>(null);
  const seq = useRef(0);

  useEffect(() => {
    if (!menu) return;
    const away = (e: MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setMenu(false);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setMenu(false);
      trigger.current?.focus();
    };
    document.addEventListener('mousedown', away);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('mousedown', away);
      document.removeEventListener('keydown', esc);
    };
  }, [menu]);

  if (!workflow) {
    return (
      <div className="dm-placeholder">
        <p>{t('That workflow does not exist.', 'Die workflow bestaat niet.')}</p>
        <a className="ui-btn ui-btn--ghost ui-btn--sm" href="#/workflows">
          {t('Back to Workflows', 'Terug naar Workflows')}
        </a>
      </div>
    );
  }

  /** a setting shows its new value at once and keeps it until the server answers; an older answer never overrides a newer change */
  const update = async (patch: typeof pending) => {
    const n = ++seq.current;
    setSettingsError(null);
    setPending((p) => ({ ...p, ...patch }));
    try {
      await run('workflow-update', { id: workflow.id, patch });
    } finally {
      if (seq.current === n) setPending({});
    }
  };
  const open = (docId: string) => navigate({ view: 'document', id: docId });
  const shown = {
    name: pending.name ?? workflow.name[lang],
    approvalLimit: pending.approvalLimit ?? workflow.approvalLimit,
    ledger: pending.ledger ?? workflow.ledger,
    format: pending.format ?? workflow.format,
    status: pending.status ?? workflow.status,
  };

  const sendSample = async (sample: Sample) => {
    if (busy) return;
    setMenu(false);
    setBusy(sample.label);
    try {
      const result = (await run('sample', { sampleId: sample.key })) as { docId?: string; fallback?: string } | null;
      if (result === null || typeof result?.docId !== 'string') return;
      open(result.docId);
      const why = result.fallback ? FALLBACK[result.fallback] : undefined;
      if (why) notify(t(why[0], why[1]));
    } finally {
      setBusy(null);
    }
  };

  const samples = [...SAMPLES.filter((s) => s.workflowId === workflow.id), ...SAMPLES.filter((s) => s.workflowId !== workflow.id)];
  const needle = query.trim().toLowerCase();
  const own = workspace.documents.filter((d) => d.workflowId === workflow.id);
  const docs = own.filter((d) => !needle || [d.reading.supplierName, d.reading.documentNumber, d.fileName].some((v) => (v ?? '').toLowerCase().includes(needle)));
  const statusName = { live: 'Live', scoping: 'Scoping', paused: t('Paused', 'Gepauzeerd') };

  return (
    <>
      <header className="dm-wfhead">
        <h1 className="dm-wfhead__name">{shown.name}</h1>
        <p className="dm-wfhead__route">{routeLine({ format: shown.format, ledger: shown.ledger }, t)}</p>
      </header>

      <div className="dm-settings">
        <EditText label={t('Name', 'Naam')} value={shown.name} maxLength={60} onCommit={(v) => v.trim() !== '' && void update({ name: v.trim() })} />
        <EditText
          label={t('Approval limit (EUR)', 'Goedkeuringsgrens (EUR)')}
          value={String(shown.approvalLimit)}
          shown={money(shown.approvalLimit, lang)}
          inputMode="numeric"
          onCommit={(v) => {
            const euros = wholeEuros(v);
            if (euros === null) setSettingsError(t('Enter an amount in euros, like 7500.', 'Vul een bedrag in euro in, zoals 7500.'));
            else void update({ approvalLimit: euros });
          }}
        />
        <label className="field dm-set">
          {t('Ledger', 'Administratie')}
          <select value={shown.ledger} onChange={(e) => void update({ ledger: e.target.value as Ledger })}>
            {LEDGERS.map((l) => (
              <option key={l} value={l}>
                {LEDGER_NAME[l]}
              </option>
            ))}
          </select>
        </label>
        <label className="field dm-set">
          {t('Format', 'Formaat')}
          <select value={shown.format} onChange={(e) => void update({ format: e.target.value as Format })}>
            {FORMATS.map((f) => (
              <option key={f} value={f}>
                {formatName(f, t)}
              </option>
            ))}
          </select>
        </label>
        <label className="field dm-set">
          Status
          <select value={shown.status} onChange={(e) => void update({ status: e.target.value as Workflow['status'] })}>
            {(['live', 'scoping', 'paused'] as const).map((st) => (
              <option key={st} value={st}>
                {statusName[st]}
              </option>
            ))}
          </select>
        </label>
        {settingsError && (
          <p className="dm-error dm-settings__error" role="alert">
            {settingsError}
          </p>
        )}
      </div>

      <div className="dm-actions">
        <Upload
          workflowId={workflow.id}
          ai={ai}
          run={run}
          busy={busy}
          setBusy={setBusy}
          onDone={open}
          lead={
            <div
              className="dm-menu"
              ref={menuRef}
              onBlur={(e) => {
                const to = e.relatedTarget as Node | null; // null: a click on a button in Safari; the outside-click handler covers that
                if (menu && to && !e.currentTarget.contains(to)) setMenu(false);
              }}
            >
              <button ref={trigger} type="button" className="ui-btn ui-btn--sm" aria-expanded={menu} disabled={busy !== null} onClick={() => setMenu((m) => !m)}>
                {t('Send in a sample', 'Voorbeeld insturen')}
              </button>
              {menu && (
                <ul className="dm-menu__list">
                  {samples.map((sample) => {
                    const dest = sample.workflowId === workflow.id ? undefined : workspace.workflows.find((w) => w.id === sample.workflowId);
                    return (
                      <li key={sample.key}>
                        <button type="button" className="dm-menu__item" data-sample={sample.key} onClick={() => void sendSample(sample)}>
                          <b>{t(sample.en, sample.nl)}</b>
                          <small>{dest ? `${sample.label} → ${dest.name[lang]}` : sample.label}</small>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          }
        />
      </div>

      <div className="ui-win__cols dm-cols dm-cols--docs" aria-hidden="true">
        <span>{t('Documents', 'Documenten')}</span>
      </div>
      {docs.length === 0 ? (
        <p className="dm-empty">
          {own.length === 0
            ? t('No documents yet. Send in a sample or upload one.', 'Nog geen documenten. Stuur een voorbeeld in of upload er een.')
            : nothingMatches(query, t)}
        </p>
      ) : (
        <DocumentList docs={docs} onOpen={open} />
      )}
    </>
  );
}
