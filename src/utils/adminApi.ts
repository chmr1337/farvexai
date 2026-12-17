// Client for /api/admin: the shared, server-side inbox behind the dashboard.

export type LeadStatus = 'unread' | 'read' | 'replied' | 'archived';

export interface LeadRecord {
  id: string;
  type: 'contact' | 'booking';
  name: string;
  email: string;
  company: string;
  scope: string;
  message: string;
  timestamp: string;
  status: LeadStatus;
}

export interface AuditEntry {
  id: string;
  timestamp: string;
  type: string;
  details: string;
  severity: 'INFO' | 'SUCCESS' | 'WARNING' | 'ALERT';
  agent: string;
}

export interface AdminSession {
  token: string;
  expiresAt: number;
}

export interface InboxSnapshot {
  leads: LeadRecord[];
  total: number;
  audit: AuditEntry[];
}

export type ClientAuditEvent = 'MANUAL_LOCK' | 'SESSION_TIMEOUT' | 'DATA_EXPORT_CSV' | 'DATA_EXPORT_JSON';

export class AdminApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly retryAfter?: number;
  readonly attemptsLeft?: number;

  constructor(status: number, code: string, message: string, extra: { retryAfter?: number; attemptsLeft?: number } = {}) {
    super(message);
    this.name = 'AdminApiError';
    this.status = status;
    this.code = code;
    this.retryAfter = extra.retryAfter;
    this.attemptsLeft = extra.attemptsLeft;
  }
}

const ENDPOINT = '/api/admin';

async function request<T>(method: 'GET' | 'POST', token: string | null, body?: Record<string, unknown>): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (body) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  let response: Response;
  try {
    response = await fetch(ENDPOINT, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
      cache: 'no-store',
    });
  } catch {
    throw new AdminApiError(0, 'network_error', 'Could not reach the server. Check your connection and try again.');
  }

  const data: unknown = await response.json().catch(() => null);
  if (!data || typeof data !== 'object') {
    throw new AdminApiError(
      response.status,
      'bad_response',
      'The admin API did not respond. Use the deployed site, or run `vercel dev` to test locally.'
    );
  }

  const fields = data as Record<string, unknown>;
  if (!response.ok) {
    throw new AdminApiError(
      response.status,
      typeof fields.error === 'string' ? fields.error : 'http_error',
      typeof fields.message === 'string' ? fields.message : `Request failed (HTTP ${response.status}).`,
      {
        retryAfter: typeof fields.retryAfter === 'number' ? fields.retryAfter : undefined,
        attemptsLeft: typeof fields.attemptsLeft === 'number' ? fields.attemptsLeft : undefined,
      }
    );
  }
  return data as T;
}

export function login(passcode: string): Promise<AdminSession> {
  return request<AdminSession>('POST', null, { action: 'login', passcode });
}

export function fetchInbox(token: string): Promise<InboxSnapshot> {
  return request<InboxSnapshot>('GET', token);
}

export function updateLeadStatus(token: string, id: string, status: LeadStatus): Promise<{ lead: LeadRecord }> {
  return request<{ lead: LeadRecord }>('POST', token, { action: 'update', id, status });
}

export function deleteLead(token: string, id: string): Promise<{ ok: true }> {
  return request<{ ok: true }>('POST', token, { action: 'delete', id });
}

export function changePasscode(token: string, current: string, next: string): Promise<AdminSession> {
  return request<AdminSession>('POST', token, { action: 'change-passcode', current, next });
}

export function logAdminEvent(token: string, event: ClientAuditEvent, count?: number): Promise<{ ok: true }> {
  return request<{ ok: true }>('POST', token, { action: 'log', event, count });
}
