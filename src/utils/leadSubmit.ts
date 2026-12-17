export const EMAIL_REGEX =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

export interface SubmitLeadInput {
  type: 'contact' | 'booking';
  name: string;
  email: string;
  company: string;
  scope: string;
  message: string;
  honeypot: string;
  renderTs: number;
}

export type SubmitOutcome =
  | { status: 'ok'; ref: string }
  | { status: 'rate_limited'; ref: string }
  | { status: 'rejected'; ref: string }
  | { status: 'server_error'; ref: string }
  | { status: 'network_error'; ref: string };

// Leads are stored server-side by /api/submit, so the admin dashboard
// shows the same inbox on every device.
export async function dispatchLead(input: SubmitLeadInput): Promise<SubmitOutcome> {
  const prefix = input.type === 'booking' ? 'FX-BOOK-' : 'FX-MSG-';
  const localRef = prefix + Math.random().toString(36).substring(2, 6).toUpperCase();

  // Bots fill hidden honeypot fields — acknowledge silently without transmitting
  if (input.honeypot.trim().length > 0) {
    return { status: 'ok', ref: localRef };
  }

  const payload = {
    type: input.type,
    name: input.name.trim().slice(0, 100),
    email: input.email.trim().slice(0, 150),
    company: input.company.trim().slice(0, 150),
    scope: input.scope.trim().slice(0, 150),
    message: input.message.trim().slice(0, 5000),
    _render_ts: input.renderTs,
  };

  try {
    const response = await fetch('/api/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const data = await response.json().catch(() => null);

    if (response.status === 429) {
      return { status: 'rate_limited', ref: localRef };
    }
    if (response.ok) {
      const serverId =
        data && typeof data.id === 'string' && /^[A-Za-z0-9._-]{1,40}$/.test(data.id) ? data.id : localRef;
      return { status: 'ok', ref: serverId };
    }
    if (response.status === 400) {
      return { status: 'rejected', ref: localRef };
    }
    return { status: 'server_error', ref: localRef };
  } catch {
    return { status: 'network_error', ref: localRef };
  }
}
