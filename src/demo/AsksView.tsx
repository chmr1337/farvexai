import { useT } from '../context/AppContext';
import { DocumentList } from './DocumentList';
import { heldText, nothingMatches } from './format';
import type { DemoState } from './types';
import type { Route } from './useHashRoute';

interface Props {
  state: DemoState;
  query: string;
  navigate: (r: Route) => void;
}

/** the documents that wait for a person, the one waiting longest first */
export function AsksView({ state, query, navigate }: Props) {
  const { t, lang } = useT();
  const { workspace } = state;
  const needle = query.trim().toLowerCase();
  const workflowName = (id: string) => workspace.workflows.find((w) => w.id === id)?.name[lang] ?? '';

  const waiting = workspace.documents.filter((d) => d.stage === 'asks_you').sort((a, b) => a.receivedAt.localeCompare(b.receivedAt));
  const docs = waiting.filter(
    (d) => !needle || [d.reading.supplierName, d.reading.documentNumber, d.fileName, workflowName(d.workflowId)].some((v) => (v ?? '').toLowerCase().includes(needle))
  );

  // a document whose every check passes after a correction has no reason left to show
  const line = (d: (typeof docs)[number]) => {
    const why = d.heldReasons.length ? heldText(d.heldReasons[0], t) : t('Ready to approve', 'Klaar om goed te keuren');
    return `${why} · ${d.reading.documentNumber ?? d.fileName}`;
  };

  return (
    <>
      <div className="dm-toolbar">
        <h2 className="dm-toolbar__title">{t('Asks you', 'Vraagt u')}</h2>
        <span className="dm-toolbar__meta">{t(`${waiting.length} waiting`, `${waiting.length} wachtend`)}</span>
      </div>
      {docs.length === 0 ? (
        <p className="dm-empty">{waiting.length === 0 ? t('Nothing waits for you.', 'Er wacht niets op u.') : nothingMatches(query, t)}</p>
      ) : (
        <DocumentList docs={docs} line={line} onOpen={(id) => navigate({ view: 'document', id })} />
      )}
    </>
  );
}
