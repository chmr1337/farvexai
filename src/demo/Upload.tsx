import { useEffect, useRef, useState } from 'react';
import type { DragEvent, ReactNode } from 'react';
import { useT } from '../context/AppContext';
import type { DemoStatus, Run } from './types';

/** docId -> object URL of an uploaded photo, so the document view can show it this session */
export const uploadPreviews = new Map<string, string>();

/** forget the photos of this session (reset, sign-out): their object URLs are released */
export function clearUploadPreviews() {
  uploadPreviews.forEach((url) => URL.revokeObjectURL(url));
  uploadPreviews.clear();
}

const MAX_BYTES = 3 * 1024 * 1024;
const MAX_XML_BYTES = 512 * 1024;
const BY_EXTENSION: Record<string, string> = {
  pdf: 'application/pdf',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  xml: 'application/xml',
};
const MEDIA_TYPES = new Set(['application/pdf', 'image/jpeg', 'image/png', 'image/webp', 'application/xml', 'text/xml']);

interface Props {
  workflowId: string;
  ai: DemoStatus['ai'];
  run: Run;
  /** what is being read right now (a sample or a file), or null; the parent disables its controls while set */
  busy: string | null;
  setBusy: (label: string | null) => void;
  onDone: (docId: string) => void;
  /** controls placed before the upload button, in the same strip */
  lead?: ReactNode;
}

/** the media type to send, or why the file is refused (same wording as the server) */
function classify(file: File, t: (en: string, nl: string) => string): { mediaType: string } | { error: string } {
  if (file.size > MAX_BYTES) return { error: t('That file is larger than 3 MB.', 'Dat bestand is groter dan 3 MB.') };
  const ext = file.name.includes('.') ? file.name.split('.').pop()!.toLowerCase() : '';
  const mime = file.type.split(';')[0].trim().toLowerCase();
  if (mime === 'text/csv' || ext === 'csv') return { error: t('CSV reading is still being scoped.', 'CSV-lezen wordt nog uitgewerkt.') };
  const mediaType = mime || BY_EXTENSION[ext] || '';
  if (!MEDIA_TYPES.has(mediaType)) return { error: t('Upload a PDF, JPEG, PNG, WebP or UBL XML file.', 'Upload een pdf-, JPEG-, PNG-, WebP- of UBL XML-bestand.') };
  if (/xml/.test(mediaType) && file.size > MAX_XML_BYTES) return { error: t('That XML file is larger than 512 KB.', 'Dat xml-bestand is groter dan 512 KB.') };
  return { mediaType };
}

/** the file as base64, without the data: prefix */
function readBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const url = String(reader.result ?? '');
      resolve(url.slice(url.indexOf(',') + 1));
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

export function Upload({ workflowId, ai, run, busy, setBusy, onDone, lead }: Props) {
  const { t } = useT();
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [over, setOver] = useState(false);
  const depth = useRef(0);
  const canRead = ai.enabled && ai.readsLeft > 0;
  const noRead = ai.enabled
    ? t("This demo's live readings are used up. Samples and XML still work.", 'De live-lezingen van deze demo zijn op. Voorbeelden en XML werken nog.')
    : t('Uploads need the AI key. Samples still work.', 'Uploaden vraagt een AI-sleutel. Voorbeelden werken wel.');

  // a file dropped beside the zone must not make the browser leave the page
  useEffect(() => {
    const stop = (e: Event) => e.preventDefault();
    window.addEventListener('dragover', stop);
    window.addEventListener('drop', stop);
    return () => {
      window.removeEventListener('dragover', stop);
      window.removeEventListener('drop', stop);
    };
  }, []);

  const send = async (file: File) => {
    if (busy) return;
    setError(null);
    const checked = classify(file, t);
    if ('error' in checked) return setError(checked.error);
    if (!canRead && !/xml/.test(checked.mediaType)) return setError(noRead);
    setBusy(file.name);
    try {
      let data: string;
      try {
        data = await readBase64(file);
      } catch {
        return setError(t('That file could not be read.', 'Dat bestand kon niet worden gelezen.'));
      }
      const result = (await run('upload', { workflowId, fileName: file.name, mediaType: checked.mediaType, data })) as { docId?: string } | null;
      if (result === null || typeof result?.docId !== 'string') return;
      if (checked.mediaType.startsWith('image/')) uploadPreviews.set(result.docId, URL.createObjectURL(file));
      onDone(result.docId);
    } finally {
      setBusy(null);
    }
  };

  const pick = (files: FileList | null) => {
    const file = files?.[0];
    if (file) void send(file);
    if (input.current) input.current.value = '';
  };

  const drop = (e: DragEvent) => {
    e.preventDefault();
    depth.current = 0;
    setOver(false);
    pick(e.dataTransfer.files);
  };

  return (
    <div
      className={`dm-drop${over ? ' is-over' : ''}`}
      onDragEnter={() => {
        depth.current += 1;
        if (!busy) setOver(true);
      }}
      onDragOver={(e) => e.preventDefault()}
      onDragLeave={() => {
        depth.current = Math.max(0, depth.current - 1);
        if (depth.current === 0) setOver(false);
      }}
      onDrop={drop}
    >
      <div className="dm-drop__row">
        <input
          ref={input}
          type="file"
          hidden
          accept={canRead ? '.pdf,.jpg,.jpeg,.png,.webp,.xml,application/pdf,image/jpeg,image/png,image/webp,application/xml,text/xml' : '.xml,application/xml,text/xml'}
          onChange={(e) => pick(e.target.files)}
        />
        {lead}
        <button type="button" className="ui-btn ui-btn--sm" disabled={busy !== null} onClick={() => input.current?.click()}>
          {t('Upload document', 'Document uploaden')}
        </button>
        <span className="dm-drop__hint" role="status">
          {busy
            ? `${t('Reading…', 'Lezen…')} ${busy}`
            : canRead
              ? t('or drop a file here', 'of sleep een bestand hierheen')
              : noRead}
        </span>
        {ai.enabled && (
          <span className="dm-drop__left">
            {ai.readsLeft === 1 ? t('1 live reading left', '1 live-lezing over') : t(`${ai.readsLeft} live readings left`, `${ai.readsLeft} live-lezingen over`)}
          </span>
        )}
      </div>
      {error && <p className="dm-error" role="alert">{error}</p>}
      <p className="dm-drop__notice">
        {t(
          'Documents you upload are read by Claude (Anthropic) outside the EU and deleted from this demo after 24 hours. Only upload documents you may share.',
          'Documenten die u uploadt worden buiten de EU gelezen door Claude (Anthropic) en na 24 uur uit deze demo verwijderd. Upload alleen documenten die u mag delen.'
        )}
      </p>
    </div>
  );
}
