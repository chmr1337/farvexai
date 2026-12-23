'use strict';

/**
 * Farvex AI // Demo Workflows API
 *
 * The EuroFreight demo workspace: one private workspace per sign-in, kept in
 * Redis for 24 hours. Every action loads the workspace, applies one change
 * and returns the whole workspace.
 *
 *   POST {action:'login', passcode, name?}       -> {token, expiresAt, workspace, ai, stats}
 *   GET                                          -> {workspace, ai, stats}
 *   POST {action:'workflow-create', name, format, ledger, approvalLimit}
 *   POST {action:'workflow-update', id, patch}
 *   POST {action:'sample', sampleId}             -> result {docId, fallback?}
 *   POST {action:'upload', workflowId, fileName, mediaType, data}  -> result {docId}
 *   POST {action:'approve', docId}
 *   POST {action:'reject', docId, reason}
 *   POST {action:'correct', docId, field, value}
 *   POST {action:'ask', docId, question, lang}   -> result {answer}
 *   POST {action:'reset'}
 *   POST {action:'log-export', count}
 *   POST {action:'verify-audit'}                 -> result {ok, brokenAt, count}
 *   POST {action:'logout'}                       -> {ok: true}; deletes the workspace
 *
 * Everything except login needs "Authorization: Bearer <token>".
 *
 * Environment:
 *   DEMO_PASSCODE        the shared sign-in passcode (at least 8 characters, not the admin passcode)
 *   DEMO_SESSION_SECRET  optional; signs demo sessions (default: derived from ADMIN_SESSION_SECRET and the passcode)
 *   DEMO_DAILY_SIGNINS   sign-ins per UTC day across all visitors (default 200); 10 per address per hour
 *   ANTHROPIC_API_KEY    optional; without it samples use their saved reading
 *   DEMO_DAILY_READS     live readings per UTC day across all workspaces (default 50)
 *   KV_REST_API_URL, KV_REST_API_TOKEN, ADMIN_SESSION_SECRET   as for /api/admin
 */

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const store = require('./_lib/store.js');
const auth = require('./_lib/auth.js');
const session = require('./_lib/demo/session.js');
const workspaceStore = require('./_lib/demo/workspaceStore.js');
const engine = require('./_lib/demo/engine.js');
const { createWorkspace } = require('./_lib/demo/seed.js');
const { getSample, fixtureText } = require('./_lib/demo/fixtures.js');
const { appendEvent, verifyChain } = require('./_lib/demo/auditChain.js');
const reading = require('./_lib/demo/reading.js');
const files = require('./_lib/demo/files.js');

const SAMPLES_DIR = path.join(__dirname, '..', 'public', 'demo', 'samples');
const MAX_FILE_BYTES = 3 * 1024 * 1024;
const MAX_NAME = 40;
const MAX_QUESTION = 300;
const MAX_QUESTIONS = 10;
const MAX_DOCUMENTS = 60;
const MAX_AUDIT_EVENTS = 2000;
const MAX_EXPORTS = 50;
const MAX_XML_BYTES = files.MAX_XML_BYTES;
const MAX_READ_TOKENS = 20000;
const AUDIT_HEADROOM = 10;
const MAX_SAVE_ESTIMATE_BYTES = 900000;
const MEDIA_TYPES = new Set(['application/pdf', 'image/jpeg', 'image/png', 'image/webp', 'application/xml', 'text/xml']);
const XML_TYPES = new Set(['application/xml', 'text/xml']);
const AGENT = 'Farvex agent';
const WORKSPACE_TTL_MS = 24 * 60 * 60 * 1000;

const MESSAGES = {
  bad_input: 'Check the request and try again.',
  unknown_action: 'Unknown action.',
  unknown_document: 'That document no longer exists in this workspace.',
  unknown_workflow: 'That workflow does not exist.',
  not_waiting: 'That document is no longer waiting for you.',
  bad_field: 'That field cannot be changed.',
  bad_value: 'That value is not valid for this field.',
  too_many_questions: `A document takes at most ${MAX_QUESTIONS} questions.`,
  workspace_full: 'This demo workspace is full. Reset the demo to start over.',
  too_many_workflows: 'A workspace holds at most 20 workflows.',
  too_many_corrections: 'A document takes at most 20 corrections.',
  too_many_exports: 'This workspace has exported enough for now.',
  missing_required: 'Fill in the missing fields first (Correct a field).',
  signins_exhausted: 'The demo has had a lot of visitors today. Try again later, or contact us.',
  too_long_to_read: 'This document is too long for the demo. Try one of a few pages.',
  storage_not_configured: "The demo isn't available right now. Please try again later.",
  demo_not_configured: "The demo isn't available right now. Please try again later.",
  workspace_expired: 'The demo session ended. Sign in again for a fresh workspace.',
  busy: 'The workspace is busy. Try again in a moment.',
  bad_file: 'That file could not be read.',
  reading_failed: 'The agent could not read that document. Try again in a moment.',
  reads_exhausted: 'No live readings are left right now. Try a sample document instead.',
  file_too_large: 'That file is larger than 3 MB.',
  unsupported_type: 'Upload a PDF, JPEG, PNG, WebP or UBL XML file.',
};

class ApiError extends Error {
  constructor(status, code, message, extra) {
    super(code);
    this.status = status;
    this.code = code;
    this.publicMessage = message || MESSAGES[code] || 'That did not work.';
    this.extra = extra || {};
  }
}

const badInput = () => new ApiError(400, 'bad_input');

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

/** Turns anything thrown while handling a request into the JSON error the page expects. */
function fail(res, err) {
  if (err instanceof ApiError) return send(res, err.status, { error: err.code, message: err.publicMessage, ...err.extra });
  if (err instanceof engine.EngineError) {
    const status = err.code === 'workspace_full' || err.code === 'too_many_workflows' ? 409 : 400;
    return send(res, status, { error: err.code, message: MESSAGES[err.code] || MESSAGES.bad_input });
  }
  if (err instanceof workspaceStore.StoreError) {
    return send(res, err.code === 'busy' || err.code === 'workspace_full' ? 409 : 410, { error: err.code, message: MESSAGES[err.code] });
  }
  if (err instanceof reading.ReadingError) {
    // Never log document content: the code, the HTTP status and the error name are enough.
    console.error('[FARVEX DEMO] Reading failed:', err.code, err.status, err.cause && err.cause.name);
    if (err.code === 'bad_file' || err.code === 'bad_xml') {
      return send(res, 400, { error: 'bad_file', message: MESSAGES.bad_file, reason: err.code });
    }
    return send(res, 502, { error: 'reading_failed', message: MESSAGES.reading_failed, reason: err.code });
  }
  if (isStoreError(err)) {
    console.error('[FARVEX DEMO] Store request failed:', err.name, err.message);
    return send(res, 502, { error: 'storage_error', message: 'Could not reach the demo store. Try again in a moment.' });
  }
  // Only the error name: its message could carry part of a document or workspace.
  console.error('[FARVEX DEMO] Request failed:', err && err.name);
  return send(res, 500, { error: 'internal_error', message: 'Something went wrong in the demo. Please try again.' });
}

// store.js throws plain Errors starting "Redis"; fetch fails with a TypeError or a timeout.
function isStoreError(err) {
  if (!err) return false;
  if (err.name === 'TimeoutError' || err.name === 'AbortError') return true;
  if (err instanceof TypeError && err.message === 'fetch failed') return true;
  return /^(Redis |Lead store is not configured)/.test(String(err.message));
}

/** Sends the workspace with the AI status and the counts the page shows. */
async function reply(res, ws, result, extra) {
  const now = new Date().toISOString();
  const monthly = {};
  for (const wf of ws.workflows) monthly[wf.id] = engine.monthlyCount(ws, wf.id, now);
  // The change is already saved: a failed counter read must not turn it into an error the user retries.
  const readsLeft = await workspaceStore.readsLeft(ws).catch(() => 0);
  const body = {
    ...extra,
    workspace: ws,
    ai: { enabled: Boolean(process.env.ANTHROPIC_API_KEY), readsLeft },
    stats: { monthly, waiting: engine.waitingCount(ws) },
  };
  if (result !== undefined) body.result = result;
  return send(res, 200, body);
}

/** Runs one change under the workspace lock, saves it and replies with the new workspace. */
async function change(res, sess, fn) {
  const { ws, result } = await workspaceStore.updateWorkspace(sess.wsId, (current) => {
    const value = fn(current, new Date().toISOString());
    // An action that would grow the audit log past its cap is refused; nothing is saved. Reset starts over.
    if (Array.isArray(current.audit) && current.audit.length > MAX_AUDIT_EVENTS) throw new engine.EngineError('workspace_full');
    return value;
  });
  return reply(res, ws, result);
}

async function currentWorkspace(sess) {
  const ws = await workspaceStore.loadWorkspace(sess.wsId);
  if (!ws) throw new workspaceStore.StoreError('workspace_expired');
  return ws;
}

// ---- sign-in ----

function cleanUserName(value) {
  const name = typeof value === 'string' ? value.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, MAX_NAME).trim() : '';
  return name || 'Guest';
}

async function login(req, res, body) {
  const ip = auth.clientIp(req);
  // The attempt is counted before the passcode is compared, so parallel guesses cannot all be tried.
  const { count, ttl } = await auth.reserveAttempt(ip, session.LOCKOUT_PREFIX);
  if (count > auth.MAX_FAILED_ATTEMPTS) return lockedResponse(res, ttl);

  if (!session.verifyDemoPasscode(body.passcode)) {
    if (count >= auth.MAX_FAILED_ATTEMPTS) return lockedResponse(res, ttl);
    return send(res, 401, {
      error: 'invalid_passcode',
      message: 'Incorrect passcode.',
      attemptsLeft: auth.MAX_FAILED_ATTEMPTS - count,
    });
  }

  await auth.clearFailures(ip, session.LOCKOUT_PREFIX);
  if (!(await workspaceStore.reserveSignin(ip))) throw new ApiError(429, 'signins_exhausted');
  const name = cleanUserName(body.name);
  const now = new Date().toISOString();
  const ws = createWorkspace({ id: crypto.randomBytes(16).toString('hex'), userName: name, now });
  ws.expiresAt = Date.parse(now) + WORKSPACE_TTL_MS; // fixed at sign-in; saves never extend it
  appendEvent(ws, { actor: name, action: 'signed_in', details: {} }, now);
  await workspaceStore.saveWorkspace(ws);
  return reply(res, ws, undefined, session.issueDemoSession({ wsId: ws.id, name }));
}

// ---- simple actions ----

const workflowCreate = (res, sess, body) =>
  change(res, sess, (ws, now) => {
    engine.createWorkflow(ws, { name: body.name, format: body.format, ledger: body.ledger, approvalLimit: body.approvalLimit }, sess.name, now);
  });

const workflowUpdate = (res, sess, body) =>
  change(res, sess, (ws, now) => {
    engine.updateWorkflow(ws, body.id, body.patch, sess.name, now);
  });

const approve = (res, sess, body) =>
  change(res, sess, (ws, now) => {
    engine.approveDocument(ws, body.docId, sess.name, now);
  });

const reject = (res, sess, body) =>
  change(res, sess, (ws, now) => {
    engine.rejectDocument(ws, body.docId, sess.name, body.reason, now);
  });

const correct = (res, sess, body) =>
  change(res, sess, (ws, now) => {
    engine.correctField(ws, body.docId, body.field, body.value, sess.name, now);
  });

const resetWorkspace = (res, sess) =>
  change(res, sess, (ws, now) => {
    // Same id and name; the reading count carries over so a reset does not hand out fresh live readings.
    const fresh = createWorkspace({ id: ws.id, userName: ws.userName, now });
    fresh.liveReads = ws.liveReads;
    fresh.exportCount = ws.exportCount || 0;
    fresh.expiresAt = ws.expiresAt;
    appendEvent(fresh, { actor: sess.name, action: 'reset', details: {} }, now);
    for (const key of Object.keys(ws)) delete ws[key];
    Object.assign(ws, fresh);
  });

const logExport = (res, sess, body) =>
  change(res, sess, (ws, now) => {
    if ((ws.exportCount || 0) >= MAX_EXPORTS) throw new ApiError(429, 'too_many_exports');
    ws.exportCount = (ws.exportCount || 0) + 1;
    const count = Number.isInteger(body.count) && body.count >= 0 ? Math.min(body.count, 1000000) : 0;
    appendEvent(ws, { actor: sess.name, action: 'exported', details: { count } }, now);
    ws.updatedAt = now;
  });

async function logout(res, sess) {
  await workspaceStore.deleteWorkspace(sess.wsId);
  return send(res, 200, { ok: true });
}

async function verifyAudit(res, sess) {
  const ws = await currentWorkspace(sess);
  return reply(res, ws, verifyChain(ws.audit));
}

// ---- reading: samples, uploads, questions ----

/** Why no live reading can start ('no_client' | 'no_reads'), or null after reserving one for this workspace. */
async function reserveRead(sess) {
  if (!reading.getClient()) return 'no_client';
  return (await workspaceStore.reserveLiveRead(sess.wsId)) ? null : 'no_reads';
}

const readsExhausted = () => new ApiError(429, 'reads_exhausted');

/** Adds a document that was read outside the lock. */
function commitDocument(res, sess, { workflowId, fileName, source, sampleId, read, fallback }) {
  return change(res, sess, (ws, now) => {
    const doc = engine.addDocument(ws, {
      workflowId, fileName, source, sampleId, reading: read.reading, text: read.text, readMode: read.readMode, readMs: read.ms,
    }, sess.name, now);
    return fallback ? { docId: doc.id, fallback } : { docId: doc.id };
  });
}

function assertRoom(ws, workflowId) {
  if (!ws.workflows.some((w) => w.id === workflowId)) throw new engine.EngineError('unknown_workflow');
  if (ws.documents.length >= MAX_DOCUMENTS) throw new engine.EngineError('workspace_full');
}

async function sample(res, sess, body) {
  const fixture = typeof body.sampleId === 'string' ? getSample(body.sampleId) : undefined;
  if (!fixture) throw badInput();
  const ws = await currentWorkspace(sess);
  assertRoom(ws, fixture.workflowId);

  const base = { workflowId: fixture.workflowId, fileName: fixture.fileName, source: 'sample', sampleId: fixture.key };
  const saved = (fallback) => commitDocument(res, sess, {
    ...base, read: { reading: fixture.reading, text: fixtureText(fixture), ms: 0, readMode: 'saved' }, fallback,
  });

  if (XML_TYPES.has(fixture.mediaType)) {
    const bytes = sampleBytes(fixture);
    if (!bytes) return saved('read_failed');
    return commitDocument(res, sess, { ...base, read: { ...reading.parseUbl(bytes.toString('utf8')), ms: 0, readMode: 'ubl' } });
  }

  const why = await reserveRead(sess);
  if (why) return saved(why);
  const bytes = sampleBytes(fixture);
  if (!bytes) return saved('read_failed');
  try {
    const read = await reading.readDocument({ data: bytes.toString('base64'), mediaType: fixture.mediaType, fileName: fixture.fileName }, { client: reading.getClient() });
    return commitDocument(res, sess, { ...base, read: { ...read, readMode: 'live' } });
  } catch (err) {
    if (!(err instanceof reading.ReadingError)) throw err;
    console.error('[FARVEX DEMO] Sample read failed, using the saved reading:', err.code, err.status);
    return saved('read_failed');
  }
}

/** The bundled sample file, or null when it is missing: a sample still works from its saved reading. */
function sampleBytes(fixture) {
  try {
    return fs.readFileSync(path.join(SAMPLES_DIR, fixture.fileName));
  } catch (err) {
    console.error('[FARVEX DEMO] Sample file unreadable:', fixture.key, err.code);
    return null;
  }
}

function cleanFileName(value) {
  const name = String(value).split(/[\\/]/).pop().replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 120);
  if (!name) throw badInput();
  return name;
}

/** The decoded bytes of strict base64, checked for validity and size before decoding. */
function decodeUpload(data) {
  if (data.length === 0 || data.length % 4 !== 0 || !/^[A-Za-z0-9+/]+={0,2}$/.test(data)) throw new ApiError(400, 'bad_file');
  const padding = data.endsWith('==') ? 2 : data.endsWith('=') ? 1 : 0;
  if ((data.length / 4) * 3 - padding > MAX_FILE_BYTES) throw new ApiError(413, 'file_too_large');
  return Buffer.from(data, 'base64');
}

async function upload(res, sess, body) {
  const ws = await currentWorkspace(sess);
  const { workflowId, mediaType: rawType, data } = body;
  if (typeof workflowId !== 'string' || typeof body.fileName !== 'string' || typeof rawType !== 'string' || typeof data !== 'string') throw badInput();
  const fileName = cleanFileName(body.fileName);
  const mediaType = rawType.split(';')[0].trim().toLowerCase();
  if (mediaType === 'text/csv') throw new ApiError(415, 'unsupported_type', 'CSV reading is still being scoped.');
  if (!MEDIA_TYPES.has(mediaType)) throw new ApiError(415, 'unsupported_type');
  const bytes = decodeUpload(data);
  if (XML_TYPES.has(mediaType) && bytes.length > MAX_XML_BYTES) throw new ApiError(413, 'file_too_large', 'That XML file is larger than 512 KB.', { reason: 'xml_too_large' });
  assertRoom(ws, workflowId);

  const base = { workflowId, fileName, source: 'upload', sampleId: null };
  if (XML_TYPES.has(mediaType)) {
    const parsed = reading.parseUbl(bytes.toString('utf8'));
    return commitDocument(res, sess, { ...base, read: { ...parsed, ms: 0, readMode: 'ubl' } });
  }
  assertRoomToSave(ws);
  try {
    files.checkUpload(mediaType, bytes);
  } catch (err) {
    if (!(err instanceof files.FileCheckError)) throw err;
    throw new ApiError(400, 'bad_file', undefined, { reason: err.code });
  }
  // The model's free token counter bounds what one reading can cost. Without a client reserveRead refuses below.
  const client = reading.getClient();
  if (client && (await reading.countReadingTokens({ data, mediaType, fileName }, { client })) > MAX_READ_TOKENS) throw new ApiError(400, 'too_long_to_read');
  if (await reserveRead(sess)) throw readsExhausted();
  const read = await reading.readDocument({ data, mediaType, fileName }, { client: reading.getClient() });
  return commitDocument(res, sess, { ...base, read: { ...read, readMode: 'live' } });
}

/** Refuses before a live reading is reserved when the answer could not be saved anyway (audit log or size cap close). */
function assertRoomToSave(ws) {
  if ((ws.audit || []).length > MAX_AUDIT_EVENTS - AUDIT_HEADROOM || Buffer.byteLength(JSON.stringify(ws)) > MAX_SAVE_ESTIMATE_BYTES) {
    throw new engine.EngineError('workspace_full');
  }
}

function assertCanAsk(ws, docId) {
  const doc = ws.documents.find((d) => d.id === docId);
  if (!doc) throw new engine.EngineError('unknown_document');
  if (doc.questions.length >= MAX_QUESTIONS) throw new ApiError(400, 'too_many_questions');
  return doc;
}

async function ask(res, sess, body) {
  const question = typeof body.question === 'string' ? body.question.trim() : '';
  if (question.length < 1 || question.length > MAX_QUESTION || typeof body.docId !== 'string') throw badInput();
  const lang = body.lang === 'nl' ? 'nl' : 'en';
  const ws = await currentWorkspace(sess);
  const doc = assertCanAsk(ws, body.docId);
  assertRoomToSave(ws);
  if (await reserveRead(sess)) throw readsExhausted();

  const answer = await reading.askDocument({ doc, question, lang }, { client: reading.getClient() });
  return change(res, sess, (current, now) => {
    const target = assertCanAsk(current, body.docId);
    target.questions.push({ question, answer, by: sess.name, at: now });
    appendEvent(current, { actor: AGENT, action: 'question_answered', docId: target.id, workflowId: target.workflowId, details: { question } }, now);
    current.updatedAt = now;
    return { answer };
  });
}

const ACTIONS = new Map([
  ['workflow-create', workflowCreate],
  ['workflow-update', workflowUpdate],
  ['sample', sample],
  ['upload', upload],
  ['approve', approve],
  ['reject', reject],
  ['correct', correct],
  ['ask', ask],
  ['reset', resetWorkspace],
  ['log-export', logExport],
  ['verify-audit', verifyAudit],
  ['logout', logout],
]);

module.exports = async function handler(req, res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');

  if (req.method !== 'GET' && req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return send(res, 405, { error: 'method_not_allowed', message: 'Method not allowed.' });
  }

  // JSON only, as on /api/admin: a cross-site page cannot send it without a CORS preflight.
  if (req.method === 'POST' && !/^application\/json\b/i.test(String(req.headers['content-type'] || ''))) {
    return send(res, 415, { error: 'unsupported_media_type', message: 'Send the request as JSON.' });
  }

  const body = readBody(req);
  const isLogin = req.method === 'POST' && body.action === 'login';
  const token = auth.bearerToken(req);
  const unauthorized = () => send(res, 401, { error: 'unauthorized', message: 'Your session has expired. Sign in again.' });

  if (!isLogin && !token) return unauthorized();

  if (!store.isConfigured()) {
    // The developer hint goes to the log only; a visitor reads the plain message.
    console.warn('[FARVEX DEMO] Demo storage is not connected. Add an Upstash Redis database in Vercel → Storage, then redeploy.');
    return send(res, 503, { error: 'storage_not_configured', message: MESSAGES.storage_not_configured });
  }
  const problem = session.configProblem();
  if (problem) {
    console.warn(`[FARVEX DEMO] The demo is closed: DEMO_PASSCODE is ${{
      missing: 'not set',
      too_short: `shorter than ${session.MIN_PASSCODE_LENGTH} characters`,
      same_as_admin: 'the same as ADMIN_PASSCODE',
    }[problem]}. Fix it in Vercel → Settings → Environment Variables, then redeploy.`);
    return send(res, 503, { error: 'demo_not_configured', message: MESSAGES.demo_not_configured });
  }

  try {
    if (isLogin) return await login(req, res, body);

    const sess = session.verifyDemoSession(token);
    if (!sess) return unauthorized();

    if (req.method === 'GET') return await reply(res, await currentWorkspace(sess));

    const action = ACTIONS.get(body.action);
    if (!action) return send(res, 400, { error: 'unknown_action', message: MESSAGES.unknown_action });
    return await action(res, sess, body);
  } catch (err) {
    return fail(res, err);
  }
};
