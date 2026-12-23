import { useT } from '../context/AppContext';
import { ago, money } from './format';
import type { DemoDocument } from './types';

interface Props {
  docs: DemoDocument[];
  onOpen: (docId: string) => void;
  /** replaces the "number · amount" line, e.g. with why a document waits */
  line?: (d: DemoDocument) => string;
}

/** up to two capital letters from the first words of a name */
function initials(name: string): string {
  const letters = name
    .split(/[\s.,&-]+/)
    .filter((w) => /^[\p{L}\p{N}]/u.test(w))
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase());
  return letters.join('') || '·';
}

/** a document per row: supplier, "number · amount", stage and age. Used by a workflow, Asks you and Booked. */
export function DocumentList({ docs, onOpen, line }: Props) {
  const { t, lang } = useT();
  const now = Date.now();

  const stage = (d: DemoDocument) => {
    if (d.stage === 'asks_you') return <span className="ui-chip ui-chip--ink">{t('Asks you', 'Vraagt u')}</span>;
    if (d.stage === 'booked') return <span className="ui-chip">{t('Booked', 'Geboekt')}</span>;
    return <span className="ui-chip ui-chip--plain">{t('Rejected', 'Afgewezen')}</span>;
  };

  return (
    <ul className="ui-win__rows dm-rows">
      {docs.map((d) => {
        const supplier = d.reading.supplierName ?? d.fileName;
        const total = typeof d.reading.total === 'number' ? money(d.reading.total, lang, d.reading.currency) : '–';
        return (
          <li key={d.id}>
            <a
              className="ui-win__row dm-row dm-doc"
              href={`#/doc/${encodeURIComponent(d.id)}`}
              onClick={(e) => {
                e.preventDefault();
                onOpen(d.id);
              }}
            >
              <span className="dm-avatar" aria-hidden="true">
                {initials(supplier)}
              </span>
              <span className="dm-name">
                <b>{supplier}</b>
                <small>{line ? line(d) : `${d.reading.documentNumber ?? d.fileName} · ${total}`}</small>
              </span>
              {stage(d)}
              <span className="dm-age">{ago(d.receivedAt, now, lang)}</span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}
