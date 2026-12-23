import { useState } from 'react';
import { useT } from '../context/AppContext';
import type { LangCode } from '../context/AppContext';
import { actorName, auditText, dateShort, nothingMatches } from './format';
import type { AuditEvent, DemoState, Run } from './types';
import { routeHash } from './useHashRoute';

interface Props {
  state: DemoState;
  query: string;
  run: Run;
}

interface Verdict {
  ok: boolean;
  brokenAt: number | null;
  count: number;
}

const isVerdict = (v: unknown): v is Verdict => !!v && typeof v === 'object' && typeof (v as Verdict).ok === 'boolean' && typeof (v as Verdict).count === 'number';

/** HH:MM for today, the short date for another day */
function when(iso: string, lang: LangCode): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  if (d.toDateString() === new Date().toDateString()) {
    return new Intl.DateTimeFormat(lang === 'nl' ? 'nl-NL' : 'en-GB', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(d);
  }
  return dateShort(iso, lang);
}

/** every action of the workspace, newest first, each chained to the one before by its hash */
export function AuditView({ state, query, run }: Props) {
  const { t, lang } = useT();
  const { workspace } = state;
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [checking, setChecking] = useState(false);

  const verify = async () => {
    setChecking(true);
    try {
      const res = await run('verify-audit');
      if (isVerdict(res)) setVerdict(res);
    } finally {
      setChecking(false);
    }
  };

  // what an event points at: its document when it still exists, else its workflow
  const target = (e: AuditEvent): { href: string; label: string; extra: string } | null => {
    const doc = e.docId ? workspace.documents.find((d) => d.id === e.docId) : undefined;
    if (doc) return { href: routeHash({ view: 'document', id: doc.id }), label: doc.reading.documentNumber ?? doc.fileName, extra: doc.reading.supplierName ?? '' };
    const wf = e.workflowId ? workspace.workflows.find((w) => w.id === e.workflowId) : undefined;
    return wf ? { href: routeHash({ view: 'workflow', id: wf.id }), label: wf.name[lang], extra: '' } : null;
  };

  const needle = query.trim().toLowerCase();
  const rows = [...workspace.audit]
    .reverse()
    .map((e) => ({ e, text: auditText(e, t), link: target(e) }))
    .filter((r) => !needle || [actorName(r.e.actor, t), r.text, r.link?.label, r.link?.extra].some((v) => (v ?? '').toLowerCase().includes(needle)));

  // a result is about the log as it was; new events make it stale
  const shown = verdict && verdict.count === workspace.audit.length ? verdict : null;

  return (
    <>
      <div className="dm-toolbar">
        <h2 className="dm-toolbar__title">{t('Audit log', 'Auditlog')}</h2>
        <span className="dm-toolbar__meta">{workspace.audit.length === 1 ? t('1 line', '1 regel') : t(`${workspace.audit.length} lines`, `${workspace.audit.length} regels`)}</span>
        <button type="button" className="ui-btn ui-btn--sm dm-toolbar__go" onClick={verify} disabled={checking}>
          {t('Verify chain', 'Keten controleren')}
        </button>
      </div>
      <p className="dm-audit__note">
        {t('Every entry carries the hash of the one before it. Change one and the chain breaks.', 'Elke regel bevat de hash van de vorige. Wijzig er één en de keten breekt.')}
      </p>
      <div className="dm-audit__verdict" role="status" data-ok={shown ? String(shown.ok) : undefined}>
        {shown &&
          (shown.ok
            ? t(`Intact: ${shown.count} entries, every hash matches.`, `Ongeschonden: ${shown.count} regels, elke hash klopt.`)
            : t(`Broken at entry ${shown.brokenAt}.`, `Verbroken bij regel ${shown.brokenAt}.`))}
      </div>
      {rows.length === 0 ? (
        <p className="dm-empty">{nothingMatches(query, t)}</p>
      ) : (
        <>
          <div className="ui-win__cols dm-cols dm-auditrow dm-auditrow--head" aria-hidden="true">
            <span>{t('Time', 'Tijd')}</span>
            <span>{t('Who', 'Wie')}</span>
            <span>{t('What', 'Wat')}</span>
            <span className="dm-a-hash">Hash</span>
          </div>
          <ul className="ui-win__rows dm-rows">
            {rows.map(({ e, text, link }) => (
              <li key={e.seq}>
                <div className="ui-win__row dm-row dm-auditrow">
                  <time className="dm-a-time" dateTime={e.at} title={e.at}>
                    {when(e.at, lang)}
                  </time>
                  <span className="dm-a-actor">{actorName(e.actor, t)}</span>
                  <span className="dm-name">
                    <b>{text}</b>
                    <small>
                      <span className="dm-a-who">{`${actorName(e.actor, t)}${link ? ' · ' : ''}`}</span>
                      {link && (
                        <>
                          <a className="dm-a-link" href={link.href}>
                            {link.label}
                          </a>
                          {link.extra ? ` · ${link.extra}` : ''}
                        </>
                      )}
                    </small>
                  </span>
                  <code className="dm-a-hash dm-mono" title={e.hash}>
                    {e.hash.slice(0, 12)}
                  </code>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
