// Client for /api/demo: the EuroFreight demo workspace. Same fetch handling as src/utils/adminApi.ts.
import { readLang } from '../context/AppContext';
import type { DemoState } from './types';

export class DemoApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly attemptsLeft?: number;
  readonly retryAfter?: number;

  constructor(status: number, code: string, message: string, extra: { attemptsLeft?: number; retryAfter?: number } = {}) {
    super(message);
    this.name = 'DemoApiError';
    this.status = status;
    this.code = code;
    this.attemptsLeft = extra.attemptsLeft;
    this.retryAfter = extra.retryAfter;
  }
}

export interface DemoLogin extends DemoState {
  token: string;
  expiresAt: number;
}

export interface DemoActionResult extends DemoState {
  result?: unknown;
}

const ENDPOINT = '/api/demo';

const words = (en: string, nl: string) => (readLang() === 'nl' ? nl : en);

async function request<T>(method: 'GET' | 'POST', token: string | null, body?: Record<string, unknown>): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (body) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  let response: Response;
  try {
    response = await fetch(ENDPOINT, { method, headers, body: body ? JSON.stringify(body) : undefined, cache: 'no-store' });
  } catch {
    throw new DemoApiError(
      0,
      'network',
      words('Could not reach the demo. Check your connection and try again.', 'De demo is niet bereikbaar. Controleer uw verbinding en probeer het opnieuw.')
    );
  }

  const data: unknown = await response.json().catch(() => null);
  if (!data || typeof data !== 'object') {
    // Vercel rejects a body over 4.5 MB before the function runs, with a page that is not JSON
    if (response.status === 413) {
      throw new DemoApiError(
        413,
        'file_too_large',
        words('That file is too large. Use a file of 3 MB or less.', 'Dat bestand is te groot. Gebruik een bestand van maximaal 3 MB.')
      );
    }
    // for a developer: the API is not served by a plain static server or `vite` (use `vercel dev` or the demo dev server)
    console.warn('[demo] /api/demo answered with something that is not JSON (HTTP ' + response.status + ').');
    throw new DemoApiError(
      response.status,
      'network',
      words('The demo did not answer in time. Try again in a moment.', 'De demo antwoordde niet op tijd. Probeer het zo opnieuw.')
    );
  }

  const payload = data as Record<string, unknown>;
  if (!response.ok) {
    const headerRetry = Number(response.headers.get('Retry-After'));
    const retryAfter = typeof payload.retryAfter === 'number' ? payload.retryAfter : headerRetry > 0 ? headerRetry : undefined;
    // two refusals share a server code but need their own wording
    let code = typeof payload.error === 'string' ? payload.error : 'error';
    if (code === 'file_too_large' && payload.reason === 'xml_too_large') code = 'xml_too_large';
    if (code === 'bad_file' && payload.reason === 'wrong_type') code = 'wrong_type';
    throw new DemoApiError(
      response.status,
      code,
      typeof payload.message === 'string' ? payload.message : '',
      { attemptsLeft: typeof payload.attemptsLeft === 'number' ? payload.attemptsLeft : undefined, retryAfter }
    );
  }
  return payload as T;
}

export function demoLogin(passcode: string, name: string): Promise<DemoLogin> {
  return request<DemoLogin>('POST', null, { action: 'login', passcode, name });
}

export function getWorkspace(token: string): Promise<DemoState> {
  return request<DemoState>('GET', token);
}

export function demoAction(token: string, action: string, payload: object = {}): Promise<DemoActionResult> {
  return request<DemoActionResult>('POST', token, { ...payload, action });
}
