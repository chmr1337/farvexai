'use strict';

/**
 * Farvex AI // Admin Inbox API
 *
 * One shared inbox for every device: /api/submit stores each enquiry in Redis,
 * and the dashboard reads and manages it here.
 *
 *   POST {action:'login', passcode}                 -> {token, expiresAt}
 *   GET                                             -> {leads, total, audit}
 *   POST {action:'update', id, status}              -> {lead}
 *   POST {action:'delete', id}                      -> {ok}
 *   POST {action:'change-passcode', current, next}  -> {token, expiresAt}
 *   POST {action:'log', event, count?}              -> {ok}
 *
 * Everything except login needs "Authorization: Bearer <token>".
 *
 * Environment:
 *   KV_REST_API_URL, KV_REST_API_TOKEN   added when Upstash Redis is connected in Vercel → Storage
 *                                        (UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN also work)
 *   ADMIN_PASSCODE                       the dashboard passcode
 *   ADMIN_SESSION_SECRET                 optional; changing it signs every device out
 */

const store = require('./_lib/store.js');
const auth = require('./_lib/auth.js');
const leads = require('./_lib/leads.js');
const audit = require('./_lib/audit.js');

const CLIENT_EVENTS = new Map([
  ['MANUAL_LOCK', { severity: 'INFO', details: () => 'Admin signed out.' }],
  ['SESSION_TIMEOUT', { severity: 'WARNING', details: () => 'Admin session ended after 15 minutes without activity.' }],
  ['DATA_EXPORT_CSV', { severity: 'INFO', details: (count) => `Exported ${count} records to CSV.` }],
  ['DATA_EXPORT_JSON', { severity: 'INFO', details: (count) => `Exported ${count} records to JSON.` }],
]);

function send(res, status, body) {
  return res.status(status).json(body);
}

function readBody(req) {
  try {
    const body = req.body;
    return body && typeof body === 'object' && !Array.isArray(body) ? body : {};
  } catch {
    return {};
  }
}

function lockedResponse(res, seconds) {
  res.setHeader('Retry-After', String(seconds));
  return send(res, 429, {
    error: 'locked',
    message: 'Too many failed attempts. Sign-in is locked for a while.',
    retryAfter: seconds,
  });
}

async function login(req, res, record, body) {
  const ip = auth.clientIp(req);
  const lockedFor = await auth.lockoutRemaining(ip);
  if (lockedFor > 0) return lockedResponse(res, lockedFor);

  if (!(await auth.verifyPasscode(record, body.passcode))) {
    const failures = await auth.recordFailure(ip);
    if (failures >= auth.MAX_FAILED_ATTEMPTS) {
      await audit.append(req, 'GATE_LOCKOUT', `Sign-in locked for 15 minutes after ${failures} failed attempts from ${ip}.`, 'ALERT');
      return lockedResponse(res, auth.LOCKOUT_SECONDS);
    }
    await audit.append(req, 'AUTH_FAILED', `Invalid passcode from ${ip} (attempt ${failures} of ${auth.MAX_FAILED_ATTEMPTS}).`, 'WARNING');
    return send(res, 401, {
      error: 'invalid_passcode',
      message: 'Incorrect passcode.',
      attemptsLeft: auth.MAX_FAILED_ATTEMPTS - failures,
    });
  }

  await auth.clearFailures(ip);
  await audit.append(req, 'AUTH_SUCCESS', `Signed in from ${ip}.`, 'SUCCESS');
  return send(res, 200, auth.issueSession(record));
}

async function inbox(res) {
  const [{ leads: items, total }, entries] = await Promise.all([leads.listLeads(), audit.list()]);
  return send(res, 200, { leads: items, total, audit: entries });
}

async function updateStatus(res, body) {
  if (!leads.isLeadId(body.id) || !leads.STATUSES.includes(body.status)) {
    return send(res, 400, { error: 'invalid_request', message: 'A valid record id and status are required.' });
  }
  const lead = await leads.updateLeadStatus(body.id, body.status);
  if (!lead) return send(res, 404, { error: 'not_found', message: 'That record no longer exists.' });
  return send(res, 200, { lead });
}

async function removeLead(req, res, body) {
  if (!leads.isLeadId(body.id)) {
    return send(res, 400, { error: 'invalid_request', message: 'A valid record id is required.' });
  }
  if (!(await leads.deleteLead(body.id))) {
    return send(res, 404, { error: 'not_found', message: 'That record no longer exists.' });
  }
  await audit.append(req, 'RECORD_DELETED', `Record ${body.id} deleted permanently.`, 'INFO');
  return send(res, 200, { ok: true });
}

async function changePasscode(req, res, record, body) {
  const ip = auth.clientIp(req);
  const lockedFor = await auth.lockoutRemaining(ip);
  if (lockedFor > 0) return lockedResponse(res, lockedFor);

  if (!(await auth.verifyPasscode(record, body.current))) {
    const failures = await auth.recordFailure(ip);
    await audit.append(req, 'PASSCODE_CHANGE_DENIED', `Wrong current passcode from ${ip} (attempt ${failures} of ${auth.MAX_FAILED_ATTEMPTS}).`, 'WARNING');
    return send(res, 403, { error: 'invalid_passcode', message: 'Current passcode is incorrect.' });
  }

  const next = body.next;
  if (typeof next !== 'string' || next.length < auth.MIN_PASSCODE_LENGTH || next.length > auth.MAX_PASSCODE_LENGTH) {
    return send(res, 400, {
      error: 'invalid_passcode_format',
      message: `New passcode must be ${auth.MIN_PASSCODE_LENGTH} to ${auth.MAX_PASSCODE_LENGTH} characters.`,
    });
  }

  const updated = await auth.savePasscode(next);
  await auth.clearFailures(ip);
  await audit.append(req, 'PASSCODE_CHANGED', 'Master passcode updated. Every other session was signed out.', 'SUCCESS');
  return send(res, 200, auth.issueSession(updated));
}

async function logClientEvent(req, res, body) {
  const event = CLIENT_EVENTS.get(body.event);
  if (!event) return send(res, 400, { error: 'invalid_request', message: 'Unknown audit event.' });
  const count = Number.isInteger(body.count) && body.count >= 0 ? Math.min(body.count, 1000000) : 0;
  await audit.append(req, body.event, event.details(count), event.severity);
  return send(res, 200, { ok: true });
}

module.exports = async function handler(req, res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');

  if (req.method !== 'GET' && req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return send(res, 405, { error: 'method_not_allowed', message: 'Method not allowed.' });
  }

  // JSON only: a cross-site page cannot send application/json without a CORS
  // preflight, and this endpoint never answers one, so it stays same-origin.
  if (req.method === 'POST' && !/^application\/json\b/i.test(String(req.headers['content-type'] || ''))) {
    return send(res, 415, { error: 'unsupported_media_type', message: 'Send the request as JSON.' });
  }

  const body = readBody(req);
  const isLogin = req.method === 'POST' && body.action === 'login';
  const token = auth.bearerToken(req);
  const unauthorized = () => send(res, 401, { error: 'unauthorized', message: 'Your session has expired. Sign in again.' });

  // Turn away callers without a session before spending any Redis commands on them.
  if (!isLogin && !token) return unauthorized();

  if (!store.isConfigured()) {
    return send(res, 503, {
      error: 'storage_not_configured',
      message: 'Lead storage is not connected. Add an Upstash Redis database to this project in Vercel → Storage, then redeploy.',
    });
  }

  try {
    const record = await auth.getPasscodeRecord();
    if (!record) {
      return send(res, 503, {
        error: 'admin_not_configured',
        message: 'No admin passcode is set. Add ADMIN_PASSCODE in Vercel → Settings → Environment Variables, then redeploy.',
      });
    }

    if (isLogin) return await login(req, res, record, body);

    if (!auth.verifySession(record, token)) return unauthorized();

    if (req.method === 'GET') return await inbox(res);

    switch (body.action) {
      case 'update':
        return await updateStatus(res, body);
      case 'delete':
        return await removeLead(req, res, body);
      case 'change-passcode':
        return await changePasscode(req, res, record, body);
      case 'log':
        return await logClientEvent(req, res, body);
      default:
        return send(res, 400, { error: 'unknown_action', message: 'Unknown action.' });
    }
  } catch (err) {
    console.error('[FARVEX ADMIN] Request failed:', err);
    return send(res, 502, { error: 'storage_error', message: 'Could not reach the lead store. Try again in a moment.' });
  }
};
