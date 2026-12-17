/**
 * Shared Inbox Verification for Farvex AI
 *
 * A lead submitted from one device must show up in the admin dashboard on
 * every device: /api/submit writes to Redis and /api/admin reads from it.
 * Upstash Redis is emulated in memory by intercepting fetch.
 */
'use strict';

const REDIS_URL = 'https://farvex-test.upstash.io';
const REDIS_TOKEN = 'test-redis-token-0123456789abcdef0123456789abcdef';
const ADMIN_PASSCODE = 'harbour-lights-2026';

for (const name of ['UPSTASH_REDIS_REST_URL', 'UPSTASH_REDIS_REST_TOKEN', 'RESEND_API_KEY', 'DISCORD_WEBHOOK', 'ADMIN_SESSION_SECRET']) {
  delete process.env[name];
}
process.env.KV_REST_API_URL = REDIS_URL;
process.env.KV_REST_API_TOKEN = REDIS_TOKEN;
process.env.ADMIN_PASSCODE = ADMIN_PASSCODE;

const submit = require('./api/submit.js');
const admin = require('./api/admin.js');

// -------------------------------------------------------------
// In-memory Upstash Redis REST emulator
// -------------------------------------------------------------
const db = new Map(); // key -> { type, value, expiresAt }
let redisDown = false;
let redisCalls = 0;

function liveEntry(key) {
  const item = db.get(key);
  if (item && item.expiresAt !== null && item.expiresAt <= Date.now()) {
    db.delete(key);
    return undefined;
  }
  return item;
}

function valueOf(key, type, create) {
  let item = liveEntry(key);
  if (!item) {
    if (!create) return undefined;
    item = { type, value: type === 'list' ? [] : new Map(), expiresAt: null };
    db.set(key, item);
  }
  if (item.type !== type) throw new Error('WRONGTYPE Operation against a key holding the wrong kind of value');
  return item.value;
}

function slice(list, start, stop) {
  let from = Number(start);
  let to = Number(stop);
  if (from < 0) from = Math.max(list.length + from, 0);
  if (to < 0) to = list.length + to;
  return from > to ? [] : list.slice(from, to + 1);
}

function exec(command) {
  const [name, ...a] = command;
  switch (name.toUpperCase()) {
    case 'GET': {
      const item = liveEntry(a[0]);
      return item ? item.value : null;
    }
    case 'SET':
      db.set(a[0], { type: 'string', value: a[1], expiresAt: null });
      return 'OK';
    case 'DEL': {
      let removed = 0;
      for (const key of a) if (liveEntry(key) && db.delete(key)) removed++;
      return removed;
    }
    case 'INCR': {
      const item = liveEntry(a[0]);
      const next = (item ? Number(item.value) : 0) + 1;
      if (item) item.value = String(next);
      else db.set(a[0], { type: 'string', value: String(next), expiresAt: null });
      return next;
    }
    case 'EXPIRE': {
      const item = liveEntry(a[0]);
      if (!item) return 0;
      item.expiresAt = Date.now() + Number(a[1]) * 1000;
      return 1;
    }
    case 'TTL': {
      const item = liveEntry(a[0]);
      if (!item) return -2;
      return item.expiresAt === null ? -1 : Math.ceil((item.expiresAt - Date.now()) / 1000);
    }
    case 'HSET': {
      const hash = valueOf(a[0], 'hash', true);
      let added = 0;
      for (let i = 1; i < a.length; i += 2) {
        if (!hash.has(a[i])) added++;
        hash.set(a[i], a[i + 1]);
      }
      return added;
    }
    case 'HGET': {
      const hash = valueOf(a[0], 'hash', false);
      return hash && hash.has(a[1]) ? hash.get(a[1]) : null;
    }
    case 'HMGET': {
      const hash = valueOf(a[0], 'hash', false);
      return a.slice(1).map((field) => (hash && hash.has(field) ? hash.get(field) : null));
    }
    case 'HDEL': {
      const hash = valueOf(a[0], 'hash', false);
      return hash ? a.slice(1).filter((field) => hash.delete(field)).length : 0;
    }
    case 'ZADD': {
      const zset = valueOf(a[0], 'zset', true);
      let added = 0;
      for (let i = 1; i < a.length; i += 2) {
        if (!zset.has(a[i + 1])) added++;
        zset.set(a[i + 1], Number(a[i]));
      }
      return added;
    }
    case 'ZREM': {
      const zset = valueOf(a[0], 'zset', false);
      return zset ? a.slice(1).filter((member) => zset.delete(member)).length : 0;
    }
    case 'ZCARD': {
      const zset = valueOf(a[0], 'zset', false);
      return zset ? zset.size : 0;
    }
    case 'ZREVRANGE': {
      const zset = valueOf(a[0], 'zset', false);
      if (!zset) return [];
      const ordered = [...zset.entries()].sort((x, y) => y[1] - x[1] || (x[0] < y[0] ? 1 : -1)).map(([member]) => member);
      return slice(ordered, a[1], a[2]);
    }
    case 'LPUSH': {
      const list = valueOf(a[0], 'list', true);
      for (const v of a.slice(1)) list.unshift(v);
      return list.length;
    }
    case 'LTRIM': {
      const item = liveEntry(a[0]);
      if (item) item.value = slice(item.value, a[1], a[2]);
      return 'OK';
    }
    case 'LRANGE': {
      const list = valueOf(a[0], 'list', false);
      return list ? slice(list, a[1], a[2]) : [];
    }
    default:
      throw new Error(`ERR unknown command '${name}'`);
  }
}

function jsonResponse(status, data) {
  return new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } });
}

function runCommand(command) {
  if (!Array.isArray(command) || !command.every((part) => typeof part === 'string')) {
    throw new Error('ERR every command part must be a string');
  }
  return exec(command);
}

global.fetch = async (url, init = {}) => {
  const target = String(url);
  if (!target.startsWith(REDIS_URL)) throw new Error(`Unexpected outbound request in test: ${target}`);
  redisCalls++;
  if (redisDown) throw new TypeError('fetch failed');
  if ((init.headers || {}).Authorization !== `Bearer ${REDIS_TOKEN}`) return jsonResponse(401, { error: 'Unauthorized' });

  const path = target.slice(REDIS_URL.length) || '/';
  const body = JSON.parse(init.body);
  if (path === '/') {
    try {
      return jsonResponse(200, { result: runCommand(body) });
    } catch (err) {
      return jsonResponse(400, { error: err.message });
    }
  }
  if (path === '/pipeline' || path === '/multi-exec') {
    return jsonResponse(
      200,
      body.map((command) => {
        try {
          return { result: runCommand(command) };
        } catch (err) {
          return { error: err.message };
        }
      })
    );
  }
  return jsonResponse(404, { error: 'Not found' });
};

// -------------------------------------------------------------
// Vercel-style request/response helpers
// -------------------------------------------------------------
function createMockRes() {
  return {
    statusCode: 200,
    headers: {},
    body: null,
    setHeader(k, v) { this.headers[k.toLowerCase()] = v; },
    status(code) { this.statusCode = code; return this; },
    json(data) { this.body = data; return this; },
    end() { return this; }
  };
}

let ipCounter = 0;
function freshIp() {
  ipCounter += 1;
  return `10.20.${Math.floor(ipCounter / 250)}.${(ipCounter % 250) + 1}`;
}

async function callSubmit(body) {
  const res = createMockRes();
  await submit({ method: 'POST', headers: { 'x-forwarded-for': freshIp(), 'content-type': 'application/json' }, body }, res);
  return res;
}

async function callAdmin({ method = 'POST', body, token, ip = '203.0.113.10', contentType = 'application/json' } = {}) {
  const headers = { 'x-forwarded-for': ip, 'user-agent': 'farvex-test-suite' };
  if (method === 'POST' && contentType) headers['content-type'] = contentType;
  if (token) headers.authorization = `Bearer ${token}`;
  const res = createMockRes();
  await admin({ method, headers, body }, res);
  return res;
}

function quietly(fn) {
  const { error, warn } = console;
  console.error = () => {};
  console.warn = () => {};
  return Promise.resolve()
    .then(fn)
    .finally(() => {
      console.error = error;
      console.warn = warn;
    });
}

const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function runTests() {
  console.log('=== FARVEX AI SHARED INBOX VERIFICATION ===\n');
  let passed = 0;
  let total = 0;

  function assert(condition, testName) {
    total++;
    if (condition) {
      console.log(`[PASS] ${testName}`);
      passed++;
    } else {
      console.error(`[FAIL] ${testName}`);
    }
  }

  const lead = (overrides = {}) => ({
    name: 'Sanne Visser',
    email: 'sanne.visser@havenlogistiek.nl',
    company: 'Haven Logistiek BV',
    scope: 'Document Vision OCR',
    message: 'We process 12,000 supplier invoices a month.',
    _render_ts: Date.now() - 5000,
    ...overrides
  });

  // -------------------------------------------------------------
  // TEST 1: Submissions are stored server-side
  // -------------------------------------------------------------
  const contact = await callSubmit({ ...lead(), type: 'contact', timestamp: '<b>1999-01-01</b>' });
  assert(contact.statusCode === 200 && /^FX-MSG-[A-Z0-9]{8}$/.test(contact.body.id), 'Contact submission is accepted with a server reference');

  await pause(5);
  const booking = await callSubmit({ ...lead({ name: 'Pieter de Boer', email: 'p.deboer@rijnmond-energie.nl' }), type: 'booking' });
  assert(booking.statusCode === 200 && /^FX-BOOK-[A-Z0-9]{8}$/.test(booking.body.id), 'Booking submission is accepted with a server reference');

  const storedContact = JSON.parse(db.get('farvex:leads').value.get(contact.body.id));
  assert(storedContact.email === 'sanne.visser@havenlogistiek.nl' && storedContact.status === 'unread', 'Lead is persisted to Redis as unread');
  assert(!Number.isNaN(Date.parse(storedContact.timestamp)) && !storedContact.timestamp.includes('<'), 'Stored timestamp comes from the server clock, not the client');

  const honeypot = await callSubmit({ ...lead(), type: 'contact', _farvex_hp_node: 'filled by a bot' });
  assert(honeypot.statusCode === 200 && db.get('farvex:leads').value.size === 2, 'Honeypot submissions are never stored');

  // -------------------------------------------------------------
  // TEST 2: The admin API is locked down
  // -------------------------------------------------------------
  const callsBefore = redisCalls;
  const anonymous = await callAdmin({ method: 'GET' });
  assert(anonymous.statusCode === 401 && redisCalls === callsBefore, 'Inbox cannot be read without signing in, and the attempt costs no Redis commands');
  assert((await callAdmin({ method: 'GET', token: 'not.a-token' })).statusCode === 401, 'Garbage session tokens are rejected');

  const formPost = await callAdmin({ body: 'action=login&passcode=x', contentType: 'application/x-www-form-urlencoded' });
  assert(formPost.statusCode === 415, 'Non-JSON (cross-site form) requests are rejected');

  const wrong = await callAdmin({ body: { action: 'login', passcode: 'not-the-passcode' }, ip: '198.51.100.7' });
  assert(wrong.statusCode === 401 && wrong.body.attemptsLeft === 4, 'Wrong passcode is rejected and attempts are counted on the server');

  // -------------------------------------------------------------
  // TEST 3: Two devices see the same inbox
  // -------------------------------------------------------------
  const deviceA = await callAdmin({ body: { action: 'login', passcode: ADMIN_PASSCODE }, ip: '198.51.100.7' });
  const deviceB = await callAdmin({ body: { action: 'login', passcode: ADMIN_PASSCODE }, ip: '192.0.2.44' });
  assert(deviceA.statusCode === 200 && typeof deviceA.body.token === 'string' && deviceA.body.expiresAt > Date.now(), 'Correct passcode returns a signed session (device A)');
  assert(deviceB.statusCode === 200 && deviceB.body.token !== undefined, 'A second device signs in independently (device B)');
  assert(db.get('farvex:admin:fails:198.51.100.7') === undefined, 'Successful sign-in clears the failure counter');

  const inboxA = await callAdmin({ method: 'GET', token: deviceA.body.token });
  const inboxB = await callAdmin({ method: 'GET', token: deviceB.body.token });
  const idsA = inboxA.body.leads.map((l) => l.id);
  const idsB = inboxB.body.leads.map((l) => l.id);
  assert(inboxA.statusCode === 200 && idsA.length === 2 && idsA.includes(contact.body.id) && idsA.includes(booking.body.id), 'Device A sees every submission');
  assert(JSON.stringify(idsA) === JSON.stringify(idsB), 'Device B sees exactly the same inbox as device A');
  assert(idsA[0] === booking.body.id && inboxA.body.total === 2, 'Inbox is newest first with an accurate total');

  // -------------------------------------------------------------
  // TEST 4: Edits on one device show on the other
  // -------------------------------------------------------------
  const markRead = await callAdmin({ body: { action: 'update', id: contact.body.id, status: 'read' }, token: deviceA.body.token });
  const afterRead = await callAdmin({ method: 'GET', token: deviceB.body.token });
  assert(markRead.statusCode === 200 && afterRead.body.leads.find((l) => l.id === contact.body.id).status === 'read', 'Status change on device A shows on device B');

  const badStatus = await callAdmin({ body: { action: 'update', id: contact.body.id, status: 'hacked' }, token: deviceA.body.token });
  const badId = await callAdmin({ body: { action: 'update', id: '../../etc/passwd', status: 'read' }, token: deviceA.body.token });
  const unknownId = await callAdmin({ body: { action: 'update', id: 'FX-MSG-NOPE0000', status: 'read' }, token: deviceA.body.token });
  assert(badStatus.statusCode === 400 && badId.statusCode === 400 && unknownId.statusCode === 404, 'Invalid statuses, malformed ids and unknown records are rejected');

  const removed = await callAdmin({ body: { action: 'delete', id: booking.body.id }, token: deviceB.body.token });
  const afterDelete = await callAdmin({ method: 'GET', token: deviceA.body.token });
  assert(removed.statusCode === 200 && afterDelete.body.leads.length === 1 && afterDelete.body.total === 1, 'Delete on device B removes the record for device A');
  assert(!db.get('farvex:leads:index').value.has(booking.body.id), 'Deleted record is removed from the index too');

  // -------------------------------------------------------------
  // TEST 5: The audit trail is shared too
  // -------------------------------------------------------------
  const auditTypes = afterDelete.body.audit.map((e) => e.type);
  assert(auditTypes.includes('AUTH_FAILED') && auditTypes.includes('AUTH_SUCCESS') && auditTypes.includes('RECORD_DELETED'), 'Server-side audit log records sign-ins and deletions');
  assert(afterDelete.body.audit[0].type === 'RECORD_DELETED', 'Audit log is newest first');

  const exportLog = await callAdmin({ body: { action: 'log', event: 'DATA_EXPORT_CSV', count: 1 }, token: deviceA.body.token });
  const protoLog = await callAdmin({ body: { action: 'log', event: '__proto__' }, token: deviceA.body.token });
  const forgedLog = await callAdmin({ body: { action: 'log', event: 'AUTH_SUCCESS' }, token: deviceA.body.token });
  assert(exportLog.statusCode === 200 && protoLog.statusCode === 400 && forgedLog.statusCode === 400, 'Only whitelisted client events can be written to the audit log');

  // -------------------------------------------------------------
  // TEST 6: Session tokens cannot be forged and they expire
  // -------------------------------------------------------------
  const [payload, signature] = deviceA.body.token.split('.');
  const claims = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
  const longerPayload = Buffer.from(JSON.stringify({ ...claims, exp: claims.exp + 365 * 86400000 })).toString('base64url');
  assert((await callAdmin({ method: 'GET', token: `${longerPayload}.${signature}` })).statusCode === 401, 'Token with a forged expiry is rejected');

  const realNow = Date.now;
  Date.now = () => realNow() + 9 * 60 * 60 * 1000;
  const expired = await callAdmin({ method: 'GET', token: deviceA.body.token });
  Date.now = realNow;
  assert(expired.statusCode === 401, 'Session token expires after 8 hours');

  // -------------------------------------------------------------
  // TEST 7: Server-side brute-force lockout, per address
  // -------------------------------------------------------------
  const attacker = '198.51.100.66';
  let lastGuess;
  for (let i = 0; i < 5; i++) {
    lastGuess = await callAdmin({ body: { action: 'login', passcode: `guess-${i}` }, ip: attacker });
  }
  assert(lastGuess.statusCode === 429 && lastGuess.body.retryAfter === 900, '5th wrong passcode locks sign-in for 15 minutes');
  assert((await callAdmin({ body: { action: 'login', passcode: ADMIN_PASSCODE }, ip: attacker })).statusCode === 429, 'Even the correct passcode is refused while locked out');

  const otherDevice = await callAdmin({ body: { action: 'login', passcode: ADMIN_PASSCODE }, ip: '192.0.2.99' });
  assert(otherDevice.statusCode === 200, 'The lockout only affects the offending address');

  Date.now = () => realNow() + 16 * 60 * 1000;
  const afterLockout = await callAdmin({ body: { action: 'login', passcode: ADMIN_PASSCODE }, ip: attacker });
  Date.now = realNow;
  assert(afterLockout.statusCode === 200, 'The lockout lifts after 15 minutes');

  const lockoutAudit = await callAdmin({ method: 'GET', token: otherDevice.body.token });
  assert(lockoutAudit.body.audit.some((e) => e.type === 'GATE_LOCKOUT' && e.severity === 'ALERT'), 'Lockouts are raised as ALERT events in the audit log');

  // -------------------------------------------------------------
  // TEST 8: Changing the passcode applies to every device
  // -------------------------------------------------------------
  const tokenC = otherDevice.body.token;
  const badCurrent = await callAdmin({ body: { action: 'change-passcode', current: 'nope', next: 'new-harbour-passcode' }, token: tokenC, ip: '192.0.2.99' });
  const tooShort = await callAdmin({ body: { action: 'change-passcode', current: ADMIN_PASSCODE, next: 'short' }, token: tokenC, ip: '192.0.2.99' });
  assert(badCurrent.statusCode === 403 && tooShort.statusCode === 400, 'Passcode change needs the current passcode and a long enough new one');

  const changed = await callAdmin({ body: { action: 'change-passcode', current: ADMIN_PASSCODE, next: 'new-harbour-passcode' }, token: tokenC, ip: '192.0.2.99' });
  assert(changed.statusCode === 200 && typeof changed.body.token === 'string', 'Passcode change succeeds and returns a fresh session');

  const savedPasscode = db.get('farvex:admin:passcode').value;
  assert(!savedPasscode.includes('new-harbour-passcode') && JSON.parse(savedPasscode).hash.length === 64, 'New passcode is stored as a salted scrypt hash, never in plain text');
  assert((await callAdmin({ method: 'GET', token: deviceB.body.token })).statusCode === 401, 'Other devices are signed out after a passcode change');
  assert((await callAdmin({ method: 'GET', token: changed.body.token })).statusCode === 200, 'The device that changed it stays signed in');

  const oldPasscode = await callAdmin({ body: { action: 'login', passcode: ADMIN_PASSCODE }, ip: '192.0.2.120' });
  const newPasscode = await callAdmin({ body: { action: 'login', passcode: 'new-harbour-passcode' }, ip: '192.0.2.121' });
  assert(oldPasscode.statusCode === 401 && newPasscode.statusCode === 200, 'Old passcode stops working and the new one works on any device');

  // -------------------------------------------------------------
  // TEST 9: Misconfiguration and outages fail loudly
  // -------------------------------------------------------------
  db.delete('farvex:admin:passcode');
  process.env.ADMIN_PASSCODE = `${ADMIN_PASSCODE}\n`;
  const pastedEnv = await callAdmin({ body: { action: 'login', passcode: ADMIN_PASSCODE }, ip: '192.0.2.130' });
  assert(pastedEnv.statusCode === 200, 'A stray newline pasted into ADMIN_PASSCODE does not break sign-in');

  delete process.env.ADMIN_PASSCODE;
  const noPasscode = await callAdmin({ method: 'GET', token: newPasscode.body.token });
  process.env.ADMIN_PASSCODE = ADMIN_PASSCODE;
  assert(noPasscode.statusCode === 503 && noPasscode.body.error === 'admin_not_configured', 'Admin API refuses to run without a passcode');

  redisDown = true;
  const [outageSubmit, outageAdmin] = await quietly(async () => [
    await callSubmit({ ...lead(), type: 'contact' }),
    await callAdmin({ method: 'GET', token: newPasscode.body.token })
  ]);
  redisDown = false;
  assert(outageSubmit.statusCode === 502, 'Visitor is told to email directly when the lead could not be recorded anywhere');
  assert(outageAdmin.statusCode === 502 && outageAdmin.body.error === 'storage_error', 'Dashboard gets a clear error while the store is unreachable');

  delete process.env.KV_REST_API_URL;
  delete process.env.KV_REST_API_TOKEN;
  const [unconfigured, devSubmit] = await quietly(async () => [
    await callAdmin({ method: 'GET', token: newPasscode.body.token }),
    await callSubmit({ ...lead(), type: 'contact' })
  ]);
  assert(unconfigured.statusCode === 503 && unconfigured.body.error === 'storage_not_configured', 'Dashboard explains when Redis is not connected');
  assert(devSubmit.statusCode === 200, 'Submissions still succeed with no channel configured (local development)');

  console.log(`\n=== RESULTS: ${passed}/${total} TESTS PASSED ===\n`);
  if (passed === total) {
    console.log('✓ SHARED INBOX CHECKS PASSED.');
  } else {
    process.exit(1);
  }
}

runTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
