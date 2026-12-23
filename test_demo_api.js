/**
 * Demo endpoint verification: sign-in, the workspace store and /api/demo.
 * Upstash Redis is emulated in memory and Claude is replaced by a fake client.
 */
'use strict';

const fs = require('fs');
const path = require('path');

const REDIS_URL = 'https://farvex-demo-test.upstash.io';
const REDIS_TOKEN = 'test-redis-token-0123456789abcdef0123456789abcdef';
const PASSCODE = 'harbour-demo-2026';

for (const name of ['UPSTASH_REDIS_REST_URL', 'UPSTASH_REDIS_REST_TOKEN', 'ADMIN_SESSION_SECRET', 'ANTHROPIC_API_KEY', 'DEMO_DAILY_READS']) {
  delete process.env[name];
}
process.env.KV_REST_API_URL = REDIS_URL;
process.env.KV_REST_API_TOKEN = REDIS_TOKEN;
process.env.DEMO_PASSCODE = PASSCODE;

const { installRedisEmulator } = require('./test_helpers/redis-emulator.js');
const redis = installRedisEmulator({ url: REDIS_URL, token: REDIS_TOKEN });
const demo = require('./api/demo.js');
const reading = require('./api/_lib/demo/reading.js');
const fixtures = require('./api/_lib/demo/fixtures.js');
const workspaceStore = require('./api/_lib/demo/workspaceStore.js');

const SAMPLES_DIR = path.join(__dirname, 'public', 'demo', 'samples');
const b64 = (buf) => Buffer.from(buf).toString('base64');
const pdfBytes = fs.readFileSync(path.join(SAMPLES_DIR, 'fx-9902.pdf'));
const xmlBytes = fs.readFileSync(path.join(SAMPLES_DIR, 'rps-22-0451.xml'));

function createMockRes() {
  return {
    statusCode: 200,
    headers: {},
    body: null,
    setHeader(k, v) { this.headers[k.toLowerCase()] = v; },
    status(code) { this.statusCode = code; return this; },
    json(data) { this.body = data; return this; },
    end() { return this; },
  };
}

let ipCounter = 0;
const freshIp = () => { ipCounter += 1; return `10.30.${Math.floor(ipCounter / 250)}.${(ipCounter % 250) + 1}`; };

async function call({ method = 'POST', body, token, ip = freshIp(), contentType = 'application/json' } = {}) {
  const headers = { 'x-forwarded-for': ip };
  if (method === 'POST' && contentType) headers['content-type'] = contentType;
  if (token) headers.authorization = `Bearer ${token}`;
  const res = createMockRes();
  await demo({ method, headers, body }, res);
  return res;
}

async function signIn(name = 'Marin') {
  const res = await call({ body: { action: 'login', passcode: PASSCODE, name } });
  return { res, token: res.body.token, ws: res.body.workspace };
}

const act = (token, body) => call({ token, body });

function quietly(fn) {
  const { error, warn } = console;
  console.error = () => {};
  console.warn = () => {};
  return Promise.resolve().then(fn).finally(() => { console.error = error; console.warn = warn; });
}

// A fake Claude client: reads answer with a saved reading, questions with a fixed sentence.
let fakeCalls = 0;
let fakeMode = 'ok';
let fakeTokens = 3000; // what the fake token counter answers
let fakeCountMode = 'ok'; // 'ok' | 'bad400' | 'down'
let countCalls = 0;
function fakeClient() {
  return {
    beta: {
      messages: {
        countTokens: async () => {
          countCalls += 1;
          if (fakeCountMode === 'bad400') throw require('@anthropic-ai/sdk').Anthropic.APIError.generate(400, { error: { message: 'x' } }, 'x', new Headers());
          if (fakeCountMode === 'down') throw new TypeError('fetch failed');
          return { input_tokens: fakeTokens };
        },
        create: async (params) => {
          fakeCalls += 1;
          if (fakeMode === 'throw') { const e = new TypeError('fetch failed'); throw e; }
          if (params.output_config && params.output_config.format) {
            if (fakeMode === 'garbage') return { stop_reason: 'end_turn', content: [{ type: 'text', text: 'not json' }] };
            const f = fixtures.getSample('bk-3381');
            return { stop_reason: 'end_turn', content: [{ type: 'text', text: JSON.stringify({ ...f.reading, text: fixtures.fixtureText(f) }) }] };
          }
          return { stop_reason: 'end_turn', content: [{ type: 'text', text: 'The total is EUR 2,145.81.' }] };
        },
      },
    },
  };
}
function useFakeClient(on) {
  fakeMode = 'ok';
  if (on) process.env.ANTHROPIC_API_KEY = 'sk-test-not-real';
  else delete process.env.ANTHROPIC_API_KEY;
  reading._setClientFactory(on ? fakeClient : null);
}

const find = (ws, id) => ws.documents.find((d) => d.id === id);
const TK802 = 'doc-seed-tk-802';

async function runTests() {
  console.log('=== FARVEX AI DEMO ENDPOINT VERIFICATION ===\n');
  let passed = 0;
  let total = 0;
  function assert(condition, testName) {
    total++;
    if (condition) { console.log(`[PASS] ${testName}`); passed++; } else { console.error(`[FAIL] ${testName}`); }
  }

  useFakeClient(false);

  // ---- guards ----
  const get405 = await call({ method: 'PUT' });
  assert(get405.statusCode === 405, 'other methods get 405');
  const notJson = await call({ body: { action: 'login' }, contentType: 'text/plain' });
  assert(notJson.statusCode === 415, 'POST needs a JSON content type');
  const noToken = await call({ method: 'GET' });
  assert(noToken.statusCode === 401 && noToken.body.error === 'unauthorized', 'GET without a token is 401');
  assert(noToken.headers['x-robots-tag'] === 'noindex, nofollow' && /no-store/.test(noToken.headers['cache-control']), 'noindex and no-store headers are set');
  const junk = await act('abc.def', { action: 'reset' });
  assert(junk.statusCode === 401, 'a forged token is 401');

  // ---- sign-in ----
  const a = await signIn('  Marin  ');
  assert(a.res.statusCode === 200 && typeof a.token === 'string' && a.res.body.expiresAt > Date.now(), 'sign-in returns a token');
  assert(a.ws.userName === 'Marin' && a.ws.documents.length === 9 && a.res.body.stats.waiting === 1, 'sign-in returns a workspace with 9 documents, one waiting');
  assert(a.ws.audit.some((e) => e.action === 'signed_in' && e.actor === 'Marin'), 'sign-in writes a signed_in audit event');
  assert(a.res.body.ai.enabled === false && a.res.body.ai.readsLeft === 15, 'ai block: disabled without a key, 15 reads left');
  assert(Object.keys(a.res.body.stats.monthly).length === 5 && a.res.body.stats.monthly['wf-fuel-cards'] === null, 'stats.monthly lists every workflow');
  const guest = await call({ body: { action: 'login', passcode: PASSCODE } });
  assert(guest.body.workspace.userName === 'Guest', 'the name defaults to Guest');
  const longName = await call({ body: { action: 'login', passcode: PASSCODE, name: 'x'.repeat(80) } });
  assert(longName.body.workspace.userName.length === 40, 'the name is cut to 40 characters');
  const reGet = await call({ method: 'GET', token: a.token });
  assert(reGet.statusCode === 200 && reGet.body.workspace.id === a.ws.id && reGet.body.stats.waiting === 1, 'GET returns the saved workspace');

  // ---- lockout ----
  const lockIp = freshIp();
  const tries = [];
  for (let i = 0; i < 5; i++) tries.push(await call({ ip: lockIp, body: { action: 'login', passcode: 'wrong', name: 'x' } }));
  assert(tries[0].statusCode === 401 && tries[0].body.attemptsLeft === 4 && tries[4].statusCode === 429 && Number(tries[4].headers['retry-after']) > 0, 'five wrong passcodes lock sign-in (429, Retry-After)');
  const lockedRight = await call({ ip: lockIp, body: { action: 'login', passcode: PASSCODE } });
  assert(lockedRight.statusCode === 429, 'a locked address stays locked, even with the right passcode');
  assert(redis.db.has('farvex:demo:fails:' + lockIp) && !redis.db.has('farvex:admin:fails:' + lockIp), 'the demo lockout uses its own key prefix');

  // ---- separate workspaces ----
  const b = await signIn('Second');
  assert(b.ws.id !== a.ws.id && /^[0-9a-f]{32}$/.test(b.ws.id), 'a second sign-in gets a different workspace id');
  const approved = await act(a.token, { action: 'approve', docId: TK802 });
  assert(approved.statusCode === 200 && find(approved.body.workspace, TK802).stage === 'booked' && approved.body.stats.waiting === 0, 'approve on TK-802 books it, Asks you drops to 0');
  const bView = await call({ method: 'GET', token: b.token });
  assert(find(bView.body.workspace, TK802).stage === 'asks_you' && bView.body.stats.waiting === 1, 'the first workspace changes do not show in the second');

  // ---- double approval ----
  const again = await act(a.token, { action: 'approve', docId: TK802 });
  const entries = again.body.workspace ? again.body.workspace.ledger : (await call({ method: 'GET', token: a.token })).body.workspace.ledger;
  assert(again.statusCode === 400 && again.body.error === 'not_waiting', 'approve again is 400 not_waiting');
  assert(entries.filter((e) => e.docId === TK802).length === 1, 'one ledger entry for TK-802');

  const c = await signIn('Third');
  const [r1, r2] = await Promise.all([act(c.token, { action: 'approve', docId: TK802 }), act(c.token, { action: 'approve', docId: TK802 })]);
  const statuses = [r1.statusCode, r2.statusCode].sort();
  const cLedger = (await call({ method: 'GET', token: c.token })).body.workspace.ledger.filter((e) => e.docId === TK802);
  assert(statuses[0] === 200 && statuses[1] === 400 && [r1, r2].some((r) => r.body.error === 'not_waiting'), 'two concurrent approves: one wins, the other is not_waiting');
  assert(cLedger.length === 1, 'two concurrent approves book TK-802 exactly once');

  const busyWs = await signIn('Busy');
  redis.db.set('farvex:demo:lock:' + busyWs.ws.id, { value: 'someone-else', expiresAt: Date.now() + 60000 });
  workspaceStore._setLockRetry(2, 5);
  let busy;
  try {
    busy = await act(busyWs.token, { action: 'approve', docId: TK802 });
  } finally {
    workspaceStore._setLockRetry(20, 150);
  }
  assert(busy.statusCode === 409 && busy.body.error === 'busy', 'a held workspace lock ends in 409 busy');
  assert(redis.db.get('farvex:demo:lock:' + busyWs.ws.id).value === 'someone-else', 'a request that found the lock busy leaves the other owner\'s lock in place');
  redis.db.delete('farvex:demo:lock:' + busyWs.ws.id);
  assert(!redis.db.has('farvex:demo:lock:' + c.ws.id), 'the lock is released after a request');

  // ---- samples without a client ----
  const d = await signIn('Samples');
  const s1 = await act(d.token, { action: 'sample', sampleId: 'fx-9902' });
  const s1doc = find(s1.body.workspace, s1.body.result.docId);
  assert(s1.statusCode === 200 && s1doc.readMode === 'saved' && s1doc.stage === 'booked' && s1.body.result.fallback === 'no_client', 'sample fx-9902 with no client: saved reading, booked, fallback no_client');
  assert(s1doc.workflowId === 'wf-freight-bills' && s1doc.source === 'sample' && s1doc.sampleId === 'fx-9902', 'a sample goes to its own workflow');
  const s2 = await act(d.token, { action: 'sample', sampleId: 'fx-9902' });
  const s2doc = find(s2.body.workspace, s2.body.result.docId);
  assert(s2doc.stage === 'asks_you' && s2doc.heldReasons.length === 1 && s2doc.heldReasons[0] === 'duplicate', 'the same sample again waits for the duplicate');
  const badSample = await act(d.token, { action: 'sample', sampleId: 'nope' });
  assert(badSample.statusCode === 400 && badSample.body.error === 'bad_input', 'an unknown sample is 400 bad_input');

  // ---- samples with a client ----
  useFakeClient(true);
  const live = await signIn('Live');
  assert(live.res.body.ai.enabled === true, 'ai.enabled is true when the key is set');
  const s3 = await act(live.token, { action: 'sample', sampleId: 'bk-3381' });
  const s3doc = find(s3.body.workspace, s3.body.result.docId);
  assert(s3doc.readMode === 'live' && s3.body.workspace.liveReads === 1 && s3.body.result.fallback === undefined && s3.body.ai.readsLeft === 14, 'sample bk-3381 with a client reads live, liveReads is 1');
  const s4 = await act(live.token, { action: 'sample', sampleId: 'rps-22-0451' });
  assert(find(s4.body.workspace, s4.body.result.docId).readMode === 'ubl' && s4.body.workspace.liveReads === 1 && fakeCalls === 1, 'the UBL sample is read by the parser, no live read used');
  fakeMode = 'throw';
  const s5 = await quietly(() => act(live.token, { action: 'sample', sampleId: 'tk-815' }));
  assert(s5.statusCode === 200 && find(s5.body.workspace, s5.body.result.docId).readMode === 'saved' && s5.body.result.fallback === 'read_failed' && s5.body.workspace.liveReads === 2, 'a failing live read falls back to the saved reading (read_failed) and keeps its reservation');
  fakeMode = 'ok';
  // 15 live reads used: the sample still works from the saved reading
  const full = JSON.parse(redis.db.get('farvex:demo:ws:' + live.ws.id).value);
  full.liveReads = 15;
  redis.db.set('farvex:demo:ws:' + live.ws.id, { value: JSON.stringify(full), expiresAt: null });
  const s6 = await act(live.token, { action: 'sample', sampleId: 'fx-9851' });
  assert(s6.statusCode === 200 && s6.body.result.fallback === 'no_reads' && find(s6.body.workspace, s6.body.result.docId).readMode === 'saved' && s6.body.ai.readsLeft === 0, 'with 15 live reads used a sample uses the saved reading (no_reads)');
  const askFull = await act(live.token, { action: 'ask', docId: s6.body.result.docId, question: 'What is the total?', lang: 'en' });
  assert(askFull.statusCode === 429 && askFull.body.error === 'reads_exhausted', 'ask with no live reads left is 429 reads_exhausted');

  process.env.DEMO_DAILY_READS = '1';
  const daily = await signIn('Daily');
  const dailyDay = new Date().toISOString().slice(0, 10);
  redis.db.delete('farvex:demo:reads:' + dailyDay);
  const ds1 = await act(daily.token, { action: 'sample', sampleId: 'bk-3381' });
  const ds2 = await act(daily.token, { action: 'sample', sampleId: 'tk-815' });
  const dailyKey = redis.db.get('farvex:demo:reads:' + dailyDay);
  assert(ds1.body.workspace.liveReads === 1 && ds2.body.result.fallback === 'no_reads', 'the daily cap (DEMO_DAILY_READS) stops live reads for every workspace');
  assert(dailyKey && dailyKey.expiresAt - Date.now() > 171000 * 1000 && dailyKey.expiresAt - Date.now() <= 172800 * 1000, 'the daily counter expires after 2 days');
  delete process.env.DEMO_DAILY_READS;

  // ---- parallel reads, missing sample file, corrupt workspace, counter failure ----
  const par = await signIn('Parallel');
  const parStored = JSON.parse(redis.db.get('farvex:demo:ws:' + par.ws.id).value);
  parStored.liveReads = 14;
  redis.db.set('farvex:demo:ws:' + par.ws.id, { value: JSON.stringify(parStored), expiresAt: null });
  const callsBefore = fakeCalls;
  const upBody = { action: 'upload', workflowId: 'wf-supplier-invoices', fileName: 'p.pdf', mediaType: 'application/pdf', data: b64(pdfBytes) };
  const pair = await Promise.all([act(par.token, upBody), act(par.token, upBody)]);
  const parWs = (await call({ method: 'GET', token: par.token })).body.workspace;
  assert(pair.map((r) => r.statusCode).sort().join() === '200,429' && pair.some((r) => r.body.error === 'reads_exhausted') && fakeCalls - callsBefore === 1, 'two parallel uploads at 14 live reads: one reaches the model, the other is 429 reads_exhausted');
  assert(parWs.liveReads === 15, 'parallel reads never push liveReads past 15');

  useFakeClient(false);
  const realRead = fs.readFileSync;
  fs.readFileSync = (file, ...rest) => (String(file).startsWith(SAMPLES_DIR) ? (() => { throw Object.assign(new Error('gone'), { code: 'ENOENT' }); })() : realRead(file, ...rest));
  let missing;
  let missingXml;
  try {
    const m = await signIn('Missing');
    missing = await quietly(() => act(m.token, { action: 'sample', sampleId: 'fx-9902' }));
    missingXml = await quietly(() => act(m.token, { action: 'sample', sampleId: 'rps-22-0451' }));
  } finally {
    fs.readFileSync = realRead;
  }
  assert(missing.statusCode === 200 && find(missing.body.workspace, missing.body.result.docId).readMode === 'saved', 'a missing sample file still lands with the saved reading');
  assert(missingXml.statusCode === 200 && missingXml.body.result.fallback === 'read_failed' && find(missingXml.body.workspace, missingXml.body.result.docId).readMode === 'saved', 'a missing UBL sample file falls back to the saved reading (read_failed)');

  const cor0 = await signIn('Corrupt');
  redis.db.set('farvex:demo:ws:' + cor0.ws.id, { value: '{"userName":"SNIFFME-secret', expiresAt: null });
  const logged = [];
  const origError = console.error;
  console.error = (...args) => logged.push(args.map(String).join(' '));
  let corrupt;
  try {
    corrupt = await call({ method: 'GET', token: cor0.token });
  } finally {
    console.error = origError;
  }
  assert(corrupt.statusCode === 410 && corrupt.body.error === 'workspace_expired', 'a corrupt stored workspace is 410 workspace_expired');
  assert(logged.length > 0 && logged.every((line) => !/SNIFFME/.test(line)), 'nothing from the stored JSON is logged');

  const origReadsLeft = workspaceStore.readsLeft;
  workspaceStore.readsLeft = async () => { throw new Error('Redis request failed: HTTP 500'); };
  let noCounter;
  try {
    const rl = await signIn('Counter');
    noCounter = await act(rl.token, { action: 'approve', docId: TK802 });
  } finally {
    workspaceStore.readsLeft = origReadsLeft;
  }
  assert(noCounter.statusCode === 200 && noCounter.body.ai.readsLeft === 0 && find(noCounter.body.workspace, TK802).stage === 'booked', 'a failing reads counter does not fail a saved change (readsLeft 0)');

  // ---- uploads ----
  const u = await signIn('Uploader');
  const wf = 'wf-supplier-invoices';
  const big = await act(u.token, { action: 'upload', workflowId: wf, fileName: 'big.pdf', mediaType: 'application/pdf', data: b64(Buffer.alloc(3 * 1024 * 1024 + 500, 1)) });
  assert(big.statusCode === 413 && big.body.error === 'file_too_large', 'upload just over 3 MB is 413 file_too_large');
  const csv = await act(u.token, { action: 'upload', workflowId: 'wf-fuel-cards', fileName: 'cards.csv', mediaType: 'text/csv', data: b64('a,b') });
  assert(csv.statusCode === 415 && csv.body.error === 'unsupported_type' && /CSV reading is still being scoped\./.test(csv.body.message), 'text/csv is 415 with the CSV message');
  const gif = await act(u.token, { action: 'upload', workflowId: wf, fileName: 'a.gif', mediaType: 'image/gif', data: b64('GIF') });
  assert(gif.statusCode === 415 && gif.body.error === 'unsupported_type', 'an unsupported type is 415');
  const notB64 = await act(u.token, { action: 'upload', workflowId: wf, fileName: 'a.pdf', mediaType: 'application/pdf', data: '***' });
  assert(notB64.statusCode === 400 && notB64.body.error === 'bad_file', 'data that is not base64 is 400 bad_file');
  const emptyData = await act(u.token, { action: 'upload', workflowId: wf, fileName: 'a.pdf', mediaType: 'application/pdf', data: '' });
  assert(emptyData.statusCode === 400 && emptyData.body.error === 'bad_file', 'empty data is 400 bad_file');
  const noShape = await act(u.token, { action: 'upload', workflowId: wf, mediaType: 'application/pdf', data: 'QQ==' });
  assert(noShape.statusCode === 400 && noShape.body.error === 'bad_input', 'a missing file name is 400 bad_input');
  const noWf = await act(u.token, { action: 'upload', workflowId: 'wf-nope', fileName: 'a.pdf', mediaType: 'application/pdf', data: b64(pdfBytes) });
  assert(noWf.statusCode === 400 && noWf.body.error === 'unknown_workflow', 'an unknown workflow is 400');

  useFakeClient(false);
  const noClient = await act(u.token, { action: 'upload', workflowId: wf, fileName: 'a.pdf', mediaType: 'application/pdf', data: b64(pdfBytes) });
  assert(noClient.statusCode === 429 && noClient.body.error === 'reads_exhausted', 'upload of a PDF with no client is 429 reads_exhausted');
  const ubl = await act(u.token, { action: 'upload', workflowId: 'wf-ubl-invoices', fileName: '../../etc/rps-22-0451.xml', mediaType: 'application/xml', data: b64(xmlBytes) });
  const ublDoc = find(ubl.body.workspace, ubl.body.result.docId);
  assert(ubl.statusCode === 200 && ublDoc.readMode === 'ubl' && ublDoc.stage === 'booked' && ublDoc.source === 'upload' && ubl.body.workspace.liveReads === 0, 'upload of the UBL sample XML is booked with readMode ubl, no reading counted');
  assert(ublDoc.fileName === 'rps-22-0451.xml', 'the file name is reduced to its base name');
  const badXml = await quietly(() => act(u.token, { action: 'upload', workflowId: 'wf-ubl-invoices', fileName: 'x.xml', mediaType: 'text/xml', data: b64('<html>nope</html>') }));
  assert(badXml.statusCode === 400 && badXml.body.error === 'bad_file' && badXml.body.reason === 'bad_xml', 'XML that is not a UBL invoice is 400 bad_file');

  useFakeClient(true);
  const liveUp = await act(u.token, { action: 'upload', workflowId: wf, fileName: 'scan.pdf', mediaType: 'application/pdf', data: b64(pdfBytes) });
  const liveDoc = find(liveUp.body.workspace, liveUp.body.result.docId);
  assert(liveUp.statusCode === 200 && liveDoc.readMode === 'live' && liveUp.body.workspace.liveReads === 1, 'upload of a PDF with a client reads live');
  fakeMode = 'garbage';
  const garbage = await quietly(() => act(u.token, { action: 'upload', workflowId: wf, fileName: 'scan.pdf', mediaType: 'application/pdf', data: b64(pdfBytes) }));
  assert(garbage.statusCode === 502 && garbage.body.error === 'reading_failed' && garbage.body.reason === 'bad_output', 'an unreadable model answer is 502 reading_failed with the reason');
  fakeMode = 'throw';
  const down = await quietly(() => act(u.token, { action: 'upload', workflowId: wf, fileName: 'scan.pdf', mediaType: 'application/pdf', data: b64(pdfBytes) }));
  assert(down.statusCode === 502 && down.body.reason === 'ai_unavailable', 'an unreachable model is 502 reading_failed (ai_unavailable)');
  fakeMode = 'ok';

  // ---- ask ----
  const q = await act(u.token, { action: 'ask', docId: liveDoc.id, question: '  What is the total?  ', lang: 'en' });
  const qDoc = find(q.body.workspace, liveDoc.id);
  assert(q.statusCode === 200 && q.body.result.answer === 'The total is EUR 2,145.81.' && qDoc.questions.length === 1 && qDoc.questions[0].question === 'What is the total?' && qDoc.questions[0].by === 'Uploader', 'ask returns the answer and stores it');
  assert(q.body.workspace.audit.some((e) => e.action === 'question_answered' && e.actor === 'Farvex agent' && e.docId === liveDoc.id), 'ask writes a question_answered audit event by the agent');
  const qLong = await act(u.token, { action: 'ask', docId: liveDoc.id, question: 'x'.repeat(301) });
  const qEmpty = await act(u.token, { action: 'ask', docId: liveDoc.id, question: '   ' });
  const qNoDoc = await act(u.token, { action: 'ask', docId: 'doc-nope', question: 'Hi?' });
  assert(qLong.statusCode === 400 && qLong.body.error === 'bad_input' && qEmpty.body.error === 'bad_input', 'a question must be 1 to 300 characters');
  assert(qNoDoc.statusCode === 400 && qNoDoc.body.error === 'unknown_document', 'ask on an unknown document is 400');
  const w = await signIn('Asker');
  let last;
  for (let i = 0; i < 10; i++) last = await act(w.token, { action: 'ask', docId: TK802, question: `Question ${i}?` });
  const eleventh = await act(w.token, { action: 'ask', docId: TK802, question: 'One too many?' });
  assert(last.statusCode === 200 && eleventh.statusCode === 400 && eleventh.body.error === 'too_many_questions', 'the 11th question on a document is 400 too_many_questions');

  useFakeClient(false);
  const qNoClient = await act(w.token, { action: 'ask', docId: 'doc-seed-ml-55190', question: 'Hello?' });
  assert(qNoClient.statusCode === 429 && qNoClient.body.error === 'reads_exhausted', 'ask with no client is 429 reads_exhausted');

  // ---- other actions ----
  const o = await signIn('Ops');
  const rej = await act(o.token, { action: 'reject', docId: TK802, reason: 'Wrong supplier' });
  assert(rej.statusCode === 200 && find(rej.body.workspace, TK802).stage === 'rejected' && find(rej.body.workspace, TK802).rejectedBy === 'Ops', 'reject moves the document to rejected');
  const o2 = await signIn('Ops2');
  const cor = await act(o2.token, { action: 'correct', docId: TK802, field: 'total', value: '1000' });
  assert(cor.statusCode === 200 && find(cor.body.workspace, TK802).reading.total === 1000, 'correct changes a field');
  const corBad = await act(o2.token, { action: 'correct', docId: TK802, field: 'total', value: 'abc' });
  assert(corBad.statusCode === 400 && corBad.body.error === 'bad_value', 'correct with a bad value is 400');
  const wfNew = await act(o2.token, { action: 'workflow-create', name: 'Pallet notes', format: 'pdf', ledger: 'exact', approvalLimit: 5000 });
  assert(wfNew.statusCode === 200 && wfNew.body.workspace.workflows.length === 6 && wfNew.body.stats.monthly[wfNew.body.workspace.workflows[5].id] === null, 'workflow-create adds a workflow');
  const wfId = wfNew.body.workspace.workflows[5].id;
  const wfUp = await act(o2.token, { action: 'workflow-update', id: wfId, patch: { status: 'live' } });
  assert(wfUp.statusCode === 200 && wfUp.body.workspace.workflows[5].status === 'live', 'workflow-update changes a workflow');
  const wfBad = await act(o2.token, { action: 'workflow-create', name: '', format: 'pdf', ledger: 'exact', approvalLimit: 1 });
  assert(wfBad.statusCode === 400 && wfBad.body.error === 'bad_input', 'workflow-create with a bad name is 400 bad_input');
  const exp = await act(o2.token, { action: 'log-export', count: 7 });
  const expEvent = exp.body.workspace.audit[exp.body.workspace.audit.length - 1];
  assert(exp.statusCode === 200 && expEvent.action === 'exported' && expEvent.details.count === 7 && expEvent.actor === 'Ops2', 'log-export writes an exported event');
  const ver = await act(o2.token, { action: 'verify-audit' });
  assert(ver.statusCode === 200 && ver.body.result.ok === true && ver.body.result.count === exp.body.workspace.audit.length, 'verify-audit confirms the chain');
  const tampered = JSON.parse(redis.db.get('farvex:demo:ws:' + o2.ws.id).value);
  tampered.audit[3].details = { forged: true };
  redis.db.set('farvex:demo:ws:' + o2.ws.id, { value: JSON.stringify(tampered), expiresAt: null });
  const ver2 = await act(o2.token, { action: 'verify-audit' });
  assert(ver2.body.result.ok === false && ver2.body.result.brokenAt === 4, 'verify-audit reports where the chain breaks');
  const unknown = await act(o2.token, { action: 'explode' });
  assert(unknown.statusCode === 400 && unknown.body.error === 'unknown_action', 'an unknown action is 400');
  const inherited = await act(o2.token, { action: 'constructor' });
  assert(inherited.statusCode === 400 && inherited.body.error === 'unknown_action', 'an inherited property name is not an action');

  // ---- reset ----
  const rs = await signIn('Reset');
  await act(rs.token, { action: 'approve', docId: TK802 });
  await act(rs.token, { action: 'sample', sampleId: 'fx-9902' });
  const reset = await act(rs.token, { action: 'reset' });
  assert(reset.statusCode === 200 && reset.body.workspace.documents.length === 9 && reset.body.workspace.id === rs.ws.id && reset.body.workspace.userName === 'Reset' && reset.body.stats.waiting === 1, 'reset restores the 9 documents, same id and name');
  assert(reset.body.workspace.audit.some((e) => e.action === 'reset' && e.actor === 'Reset'), 'reset writes a reset audit event');

  // ---- workspace full ----
  const fullWs = await signIn('Full');
  const stored = JSON.parse(redis.db.get('farvex:demo:ws:' + fullWs.ws.id).value);
  while (stored.documents.length < 60) stored.documents.push({ ...stored.documents[0], id: 'doc-filler-' + stored.documents.length });
  redis.db.set('farvex:demo:ws:' + fullWs.ws.id, { value: JSON.stringify(stored), expiresAt: null });
  const fullUp = await act(fullWs.token, { action: 'upload', workflowId: 'wf-ubl-invoices', fileName: 'x.xml', mediaType: 'application/xml', data: b64(xmlBytes) });
  const fullSample = await act(fullWs.token, { action: 'sample', sampleId: 'fx-9902' });
  assert(fullUp.statusCode === 409 && fullUp.body.error === 'workspace_full' && fullSample.statusCode === 409, 'a full workspace is 409 workspace_full');

  // ---- expiry, storage, configuration ----
  const ex = await signIn('Expiry');
  redis.db.delete('farvex:demo:ws:' + ex.ws.id);
  const gone = await call({ method: 'GET', token: ex.token });
  const goneAct = await act(ex.token, { action: 'approve', docId: TK802 });
  assert(gone.statusCode === 410 && gone.body.error === 'workspace_expired' && goneAct.statusCode === 410, 'a valid token with the workspace key gone is 410 workspace_expired');
  const ttl = redis.db.get('farvex:demo:ws:' + a.ws.id);
  assert(ttl && ttl.expiresAt - Date.now() > 86000 * 1000 && ttl.expiresAt - Date.now() <= 86400 * 1000, 'the workspace is saved with a 24 h expiry');

  redis.setDown(true);
  const downGet = await quietly(() => call({ method: 'GET', token: a.token }));
  const downLogin = await quietly(() => call({ body: { action: 'login', passcode: PASSCODE } }));
  redis.setDown(false);
  assert(downGet.statusCode === 502 && downGet.body.error === 'storage_error' && downLogin.statusCode === 502, 'Redis down is 502 storage_error');

  const kvUrl = process.env.KV_REST_API_URL;
  delete process.env.KV_REST_API_URL;
  const noStore = await call({ body: { action: 'login', passcode: PASSCODE } });
  process.env.KV_REST_API_URL = kvUrl;
  assert(noStore.statusCode === 503 && noStore.body.error === 'storage_not_configured', 'no Redis is 503 storage_not_configured');

  const oldSession = (await signIn('Rotate')).token;
  process.env.DEMO_PASSCODE = 'a-different-passcode';
  const rotated = await call({ method: 'GET', token: oldSession });
  const notSet = (() => { delete process.env.DEMO_PASSCODE; return call({ body: { action: 'login', passcode: PASSCODE } }); })();
  const ns = await notSet;
  process.env.DEMO_PASSCODE = PASSCODE;
  assert(rotated.statusCode === 401, 'changing the passcode ends every demo session');
  assert(ns.statusCode === 503 && ns.body.error === 'demo_not_configured', 'no DEMO_PASSCODE is 503 demo_not_configured');

  // ======== final fix wave ========
  {
  const hourKey = (ip) => `farvex:demo:signins:ip:${ip}:${new Date().toISOString().slice(0, 13)}`;
  const storedWs = (id) => JSON.parse(redis.db.get('farvex:demo:ws:' + id).value);
  const putWs = (ws, expiresAt = null) => redis.db.set('farvex:demo:ws:' + ws.id, { value: JSON.stringify(ws), expiresAt });
  useFakeClient(false);

  // ---- S2: parallel wrong guesses ----
  const burstIp = freshIp();
  const burst = await Promise.all(Array.from({ length: 50 }, (_, i) => call({ ip: burstIp, body: { action: 'login', passcode: `wrong-${i}`, name: 'x' } })));
  assert(burst.filter((r) => r.statusCode === 401).length <= 5 && burst.filter((r) => r.statusCode === 429).length >= 45, 'S2: 50 parallel wrong guesses: at most 5 are compared, the rest are 429');
  const burstCorrect = await call({ ip: burstIp, body: { action: 'login', passcode: PASSCODE } });
  assert(burstCorrect.statusCode === 429 && Number(burstCorrect.headers['retry-after']) > 0, 'S2: the right passcode after the burst is 429 with Retry-After');
  const mixIp = freshIp();
  const mix = await Promise.all([...Array.from({ length: 6 }, () => call({ ip: mixIp, body: { action: 'login', passcode: 'nope' } })), call({ ip: mixIp, body: { action: 'login', passcode: PASSCODE } })]);
  assert(mix[6].statusCode === 429, 'S2: a correct passcode inside a burst, after the 5th attempt, is 429');
  const okIp = freshIp();
  await call({ ip: okIp, body: { action: 'login', passcode: 'nope' } });
  const okAfter = await call({ ip: okIp, body: { action: 'login', passcode: PASSCODE } });
  assert(okAfter.statusCode === 200 && !redis.db.has('farvex:demo:fails:' + okIp), 'S2: a correct passcode signs in and clears the counter');
  const lockTtl = redis.db.get('farvex:demo:fails:' + burstIp);
  assert(lockTtl && lockTtl.expiresAt !== null && lockTtl.expiresAt - Date.now() <= 900 * 1000, 'S2: the attempt counter always has an expiry');

  // ---- S1: sign-in caps ----
  const capIp = freshIp();
  const capRes = [];
  for (let i = 0; i < 11; i++) capRes.push(await call({ ip: capIp, body: { action: 'login', passcode: PASSCODE, name: 'cap' } }));
  assert(capRes.slice(0, 10).every((r) => r.statusCode === 200) && capRes[10].statusCode === 429 && capRes[10].body.error === 'signins_exhausted' && !capRes[10].body.token, 'S1: the 11th sign-in from one address within an hour is 429 signins_exhausted');
  assert(/lot of visitors today/.test(capRes[10].body.message) && redis.db.get(hourKey(capIp)).expiresAt - Date.now() <= 3600 * 1000, 'S1: the per-address counter is hourly and the message says so');
  const wrongOnly = freshIp();
  for (let i = 0; i < 3; i++) await call({ ip: wrongOnly, body: { action: 'login', passcode: 'nope' } });
  assert(!redis.db.has(hourKey(wrongOnly)), 'S1: wrong passcodes are not counted as sign-ins');
  process.env.DEMO_DAILY_SIGNINS = '2';
  const signinsDay = new Date().toISOString().slice(0, 10);
  redis.db.delete('farvex:demo:signins:' + signinsDay);
  const dayRes = [];
  for (let i = 0; i < 3; i++) dayRes.push(await call({ body: { action: 'login', passcode: PASSCODE } }));
  const dayKey = redis.db.get('farvex:demo:signins:' + signinsDay);
  assert(dayRes[0].statusCode === 200 && dayRes[1].statusCode === 200 && dayRes[2].statusCode === 429 && dayRes[2].body.error === 'signins_exhausted', 'S1: DEMO_DAILY_SIGNINS caps sign-ins across addresses');
  assert(dayKey && dayKey.expiresAt - Date.now() > 171000 * 1000 && dayKey.expiresAt - Date.now() <= 172800 * 1000, 'S1: the daily sign-in counter expires after 2 days');
  delete process.env.DEMO_DAILY_SIGNINS;
  redis.db.delete('farvex:demo:signins:' + signinsDay);

  // ---- S1: per-workspace caps ----
  const caps = await signIn('Caps');
  let lastWf;
  for (let i = 0; i < 15; i++) lastWf = await act(caps.token, { action: 'workflow-create', name: `W${i}`, format: 'pdf', ledger: 'exact', approvalLimit: 100 });
  const wf21 = await act(caps.token, { action: 'workflow-create', name: 'one more', format: 'pdf', ledger: 'exact', approvalLimit: 100 });
  assert(lastWf.statusCode === 200 && lastWf.body.workspace.workflows.length === 20 && wf21.statusCode === 409 && wf21.body.error === 'too_many_workflows', 'S1: the 21st workflow is 409 too_many_workflows');
  const capSample = await act(caps.token, { action: 'sample', sampleId: 'bk-3381' });
  const capDoc = capSample.body.result.docId;
  let corr;
  for (let i = 0; i < 20; i++) corr = await act(caps.token, { action: 'correct', docId: capDoc, field: 'pages', value: String(i + 1) });
  const corr21 = await act(caps.token, { action: 'correct', docId: capDoc, field: 'pages', value: '9' });
  assert(corr.statusCode === 200 && corr21.statusCode === 400 && corr21.body.error === 'too_many_corrections', 'S1: the 21st correction on a document is 400 too_many_corrections');
  let expo;
  for (let i = 0; i < 50; i++) expo = await act(caps.token, { action: 'log-export', count: 3 });
  const exp51 = await act(caps.token, { action: 'log-export', count: 3 });
  assert(expo.statusCode === 200 && exp51.statusCode === 429 && exp51.body.error === 'too_many_exports', 'S1: the 51st log-export is 429 too_many_exports');
  const afterExports = await act(caps.token, { action: 'reset' });
  const exp52 = await act(caps.token, { action: 'log-export', count: 3 });
  assert(afterExports.statusCode === 200 && exp52.statusCode === 429, 'S1: a reset keeps the export count');

  const full = await signIn('AuditFull');
  const stored = storedWs(full.ws.id);
  const filler = stored.audit[stored.audit.length - 1];
  while (stored.audit.length < 2000) stored.audit.push({ ...filler, seq: stored.audit.length + 1 });
  putWs(stored);
  const nearFull = await act(full.token, { action: 'reject', docId: TK802, reason: 'no' });
  assert(nearFull.statusCode === 409 && nearFull.body.error === 'workspace_full' && find(storedWs(full.ws.id), TK802).stage === 'asks_you', 'S1: an action that would push the audit log over 2,000 events is 409 workspace_full and saves nothing');
  const resetFull = await act(full.token, { action: 'reset' });
  assert(resetFull.statusCode === 200 && resetFull.body.workspace.audit.length < 100, 'S1: reset still works on a full audit log');

  const bloated = await signIn('Bloated');
  const bloatWs = storedWs(bloated.ws.id);
  bloatWs.pad = 'x'.repeat(1000001);
  putWs(bloatWs);
  const bloatTry = await act(bloated.token, { action: 'approve', docId: TK802 });
  assert(bloatTry.statusCode === 409 && bloatTry.body.error === 'workspace_full' && find(storedWs(bloated.ws.id), TK802).stage === 'asks_you', 'S1: a workspace over 1,000,000 bytes is not saved (409 workspace_full)');

  // ---- review: a full workspace is refused before a live reading is reserved ----
  useFakeClient(true);
  const roomy = await signIn('Room');
  const roomWs = storedWs(roomy.ws.id);
  const roomFiller = roomWs.audit[roomWs.audit.length - 1];
  while (roomWs.audit.length < 1992) roomWs.audit.push({ ...roomFiller, seq: roomWs.audit.length + 1 });
  putWs(roomWs);
  const roomCalls = fakeCalls;
  const roomUp = await act(roomy.token, { action: 'upload', workflowId: 'wf-supplier-invoices', fileName: 'r.pdf', mediaType: 'application/pdf', data: b64(pdfBytes) });
  const roomAsk = await act(roomy.token, { action: 'ask', docId: TK802, question: 'Total?', lang: 'en' });
  assert(roomUp.statusCode === 409 && roomUp.body.error === 'workspace_full' && roomAsk.statusCode === 409 && fakeCalls === roomCalls && storedWs(roomy.ws.id).liveReads === 0, 'review: within 10 events of the audit cap, upload and ask are 409 workspace_full before any live read is reserved');
  assert(/workspace is full/.test(roomUp.body.message) && !/60/.test(roomUp.body.message), 'review: the workspace_full text is generic');
  const heavy = await signIn('Heavy');
  const heavyWs = storedWs(heavy.ws.id);
  heavyWs.pad = 'x'.repeat(900001);
  putWs(heavyWs);
  const heavyUp = await act(heavy.token, { action: 'upload', workflowId: 'wf-supplier-invoices', fileName: 'r.pdf', mediaType: 'application/pdf', data: b64(pdfBytes) });
  assert(heavyUp.statusCode === 409 && heavyUp.body.error === 'workspace_full' && fakeCalls === roomCalls, 'review: a workspace over 900,000 bytes refuses a live read up front');
  useFakeClient(false);

  // ---- S3: magic bytes, token count, token budget ----
  useFakeClient(true);
  const s3 = await signIn('Files');
  const s3up = (mediaType, bytes, fileName = 'f.bin') => act(s3.token, { action: 'upload', workflowId: 'wf-supplier-invoices', fileName, mediaType, data: b64(bytes) });
  const callsBeforeBad = fakeCalls;
  const notPdf = await s3up('application/pdf', Buffer.from('this is plainly not a pdf file at all'));
  const pngAsJpeg = await s3up('image/jpeg', Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]));
  const riffNotWebp = await s3up('image/webp', Buffer.from('RIFF\x10\x00\x00\x00WAVEfmt '));
  assert([notPdf, pngAsJpeg, riffNotWebp].every((r) => r.statusCode === 400 && r.body.error === 'bad_file' && r.body.reason === 'wrong_type'), 'S3: bytes that do not match the claimed type are 400 bad_file (wrong_type)');
  assert(fakeCalls === callsBeforeBad && storedWs(s3.ws.id).liveReads === 0, 'S3: a wrong type reserves no live reading and calls no model');
  const { PDFDocument } = require('pdf-lib');
  const pdfOfPages = async (n) => { const d = await PDFDocument.create(); for (let i = 0; i < n; i++) d.addPage(); return Buffer.from(await d.save()); };
  const PDF_OK = Buffer.from('%PDF-1.4\n1 0 obj<<>>endobj\n%%EOF');
  const countsBefore = countCalls;
  fakeTokens = 25000;
  const tooLong = await s3up('application/pdf', PDF_OK);
  assert(tooLong.statusCode === 400 && tooLong.body.error === 'too_long_to_read' && /too long for the demo/.test(tooLong.body.message) && countCalls === countsBefore + 1, 'S3: a document of 25,000 input tokens is 400 too_long_to_read');
  assert(fakeCalls === callsBeforeBad && storedWs(s3.ws.id).liveReads === 0, 'S3: too long to read reserves no live reading and makes no create call');
  fakeTokens = 3000;
  const shortRead = await s3up('application/pdf', PDF_OK);
  assert(shortRead.statusCode === 200 && fakeCalls === callsBeforeBad + 1 && storedWs(s3.ws.id).liveReads === 1, 'S3: a document of 3,000 input tokens is read');
  fakeCountMode = 'bad400';
  const countBad = await quietly(() => s3up('application/pdf', PDF_OK));
  assert(countBad.statusCode === 400 && countBad.body.error === 'bad_file' && fakeCalls === callsBeforeBad + 1 && storedWs(s3.ws.id).liveReads === 1, 'S3: a token count the API rejects with 400 is 400 bad_file and reserves nothing');
  fakeCountMode = 'down';
  const countDown = await quietly(() => s3up('application/pdf', PDF_OK));
  assert(countDown.statusCode === 502 && countDown.body.error === 'reading_failed' && storedWs(s3.ws.id).liveReads === 1, 'S3: an unreachable token counter is 502 reading_failed');
  fakeCountMode = 'ok';
  const xmlCounts = countCalls;
  await act(s3.token, { action: 'upload', workflowId: 'wf-ubl-invoices', fileName: 'ok.xml', mediaType: 'application/xml', data: b64(xmlBytes) });
  await act(s3.token, { action: 'sample', sampleId: 'bk-3381' });
  assert(countCalls === xmlCounts, 'S3: XML uploads and samples are not token-counted');
  const png = await s3up('image/png', Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]));
  const jpg = await s3up('image/jpeg', Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0]));
  const webp = await s3up('image/webp', Buffer.from('RIFF\x10\x00\x00\x00WEBPVP8 '));
  assert([png, jpg, webp].every((r) => r.statusCode === 200), 'S3: PNG, JPEG and WebP with the right bytes are read');
  let maxTokens = null;
  reading._setClientFactory(() => ({ beta: { messages: { countTokens: async () => ({ input_tokens: 10 }), create: async (params) => { maxTokens = params.max_tokens; return fakeClient().beta.messages.create(params); } } } }));
  await s3up('application/pdf', PDF_OK);
  assert(maxTokens === 8000, 'S3: a reading asks for at most 8000 tokens');
  useFakeClient(false);

  // ---- S4: XML size ----
  const bigXml = await act(s3.token, { action: 'upload', workflowId: 'wf-ubl-invoices', fileName: 'big.xml', mediaType: 'application/xml', data: b64(`<Invoice><ID>1</ID>${' '.repeat(512 * 1024)}</Invoice>`) });
  assert(bigXml.statusCode === 413 && bigXml.body.error === 'file_too_large' && bigXml.body.reason === 'xml_too_large', 'S4: an XML file over 512 KB is 413 file_too_large (xml_too_large)');
  const okXml = await act(s3.token, { action: 'upload', workflowId: 'wf-ubl-invoices', fileName: 'ok.xml', mediaType: 'application/xml', data: b64(xmlBytes) });
  assert(okXml.statusCode === 200, 'S4: a normal XML file is accepted');

  // ---- S5: sign out deletes the workspace ----
  const out = await signIn('Leaving');
  const outRes = await act(out.token, { action: 'logout' });
  const outGet = await call({ method: 'GET', token: out.token });
  assert(outRes.statusCode === 200 && outRes.body.ok === true && !redis.db.has('farvex:demo:ws:' + out.ws.id) && outGet.statusCode === 410, 'S5: logout deletes the workspace; the old token is then 410');
  assert((await call({ body: { action: 'logout' } })).statusCode === 401, 'S5: logout needs a valid session');

  // ---- S6: the 24 hours are fixed at sign-in ----
  // saves send SET … PX (expiresAt − now); the store adds that to its own clock a moment later, so the key
  // expiry may land a few ms after expiresAt — allow that, but never more than a second.
  const keyExpiryNear = (id, exp) => {
    const keyExp = redis.db.get('farvex:demo:ws:' + id).expiresAt;
    return keyExp >= exp && keyExp - exp < 1000;
  };
  const ex6 = await signIn('Expires');
  const exp0 = storedWs(ex6.ws.id).expiresAt;
  assert(ex6.ws.expiresAt === exp0 && Math.abs(exp0 - (Date.now() + 86400000)) < 5000 && keyExpiryNear(ex6.ws.id, exp0), 'S6: expiresAt is login time plus 24 h and is the key expiry');
  await new Promise((r) => setTimeout(r, 1200)); // longer than the 1 s allowance, so a save that restarts the 24 h fails
  await act(ex6.token, { action: 'reject', docId: TK802, reason: 'later' });
  assert(storedWs(ex6.ws.id).expiresAt === exp0 && keyExpiryNear(ex6.ws.id, exp0), 'S6: a save does not extend the expiry');
  const reset6 = await act(ex6.token, { action: 'reset' });
  assert(reset6.body.workspace.expiresAt === exp0 && storedWs(ex6.ws.id).expiresAt === exp0 && keyExpiryNear(ex6.ws.id, exp0), 'S6: a reset keeps the expiry');
  const past = storedWs(ex6.ws.id);
  past.expiresAt = Date.now() - 1000;
  putWs(past);
  const gone6 = await call({ method: 'GET', token: ex6.token });
  assert(gone6.statusCode === 410 && gone6.body.error === 'workspace_expired', 'S6: a workspace past its expiresAt is 410 workspace_expired');

  // ---- S7: passcode strength and the session secret ----
  const warned = [];
  const origWarn = console.warn;
  console.warn = (...args) => warned.push(args.map(String).join(' '));
  process.env.DEMO_PASSCODE = 'short7!';
  const shortCode = await call({ body: { action: 'login', passcode: 'short7!' } });
  process.env.DEMO_PASSCODE = 'same-as-admin-code';
  process.env.ADMIN_PASSCODE = '  same-as-admin-code ';
  const sameCode = await call({ body: { action: 'login', passcode: 'same-as-admin-code' } });
  delete process.env.ADMIN_PASSCODE;
  process.env.DEMO_PASSCODE = PASSCODE;
  console.warn = origWarn;
  assert(shortCode.statusCode === 503 && shortCode.body.error === 'demo_not_configured' && sameCode.statusCode === 503 && sameCode.body.error === 'demo_not_configured', 'S7: a passcode under 8 characters, or the admin passcode, is 503 demo_not_configured');
  assert(warned.some((l) => /shorter than 8/.test(l)) && warned.some((l) => /same as ADMIN_PASSCODE/.test(l)), 'S7: the reason is logged server-side');
  assert(!/passcode|admin|DEMO_|8/i.test(shortCode.body.message + sameCode.body.message), 'S7: the visitor sees no reason');
  const sec = await signIn('Secret');
  process.env.DEMO_SESSION_SECRET = 'a-different-session-secret';
  const afterSecret = await call({ method: 'GET', token: sec.token });
  const newSecretLogin = await call({ body: { action: 'login', passcode: PASSCODE } });
  const newSecretGet = await call({ method: 'GET', token: newSecretLogin.body.token });
  delete process.env.DEMO_SESSION_SECRET;
  const backAgain = await call({ method: 'GET', token: sec.token });
  assert(afterSecret.statusCode === 401 && newSecretGet.statusCode === 200 && backAgain.statusCode === 200, 'S7: DEMO_SESSION_SECRET signs demo sessions when set and the fallback applies when it is not');

  // ---- W8: nothing a developer should read reaches a visitor ----
  const kv2 = process.env.KV_REST_API_URL;
  delete process.env.KV_REST_API_URL;
  console.warn = (...args) => warned.push(args.map(String).join(' '));
  const noKv = await call({ body: { action: 'login', passcode: PASSCODE } });
  delete process.env.DEMO_PASSCODE;
  process.env.KV_REST_API_URL = kv2;
  const noCode = await call({ body: { action: 'login', passcode: PASSCODE } });
  process.env.DEMO_PASSCODE = PASSCODE;
  console.warn = origWarn;
  assert(noKv.statusCode === 503 && noCode.statusCode === 503 && [noKv, noCode].every((r) => /isn't available right now/.test(r.body.message) && !/Vercel|Upstash|DEMO_PASSCODE|redeploy/i.test(r.body.message)), 'W8: a 503 tells the visitor only that the demo is unavailable');
  assert(warned.some((l) => /Upstash|Vercel/.test(l)) && warned.some((l) => /DEMO_PASSCODE is not set/.test(l)), 'W8: the developer hint is logged instead');

  // ---- W1: the same invoice cannot be booked twice ----
  const dup = await signIn('Twice');
  const dupA = (await act(dup.token, { action: 'sample', sampleId: 'bk-3381' })).body.result.docId;
  const dupB = (await act(dup.token, { action: 'sample', sampleId: 'bk-3381' })).body.result.docId;
  const dupApproved = await act(dup.token, { action: 'approve', docId: dupA });
  const other = find(dupApproved.body.workspace, dupB);
  assert(other.stage === 'asks_you' && other.heldReasons.includes('duplicate') && other.checks.find((c) => c.id === 'duplicate').ok === false, 'W1: after one copy is approved the other holds the duplicate check');
  assert(dupApproved.body.workspace.audit.some((e) => e.action === 'checks_run' && e.docId === dupB && e.details.failed.includes('duplicate')), 'W1: the re-run is in the audit log');

  // ---- W5: a document with a missing required field cannot be approved ----
  const noDate = xmlBytes.toString('utf8').replace(/<cbc:IssueDate>[^<]*<\/cbc:IssueDate>/, '');
  const w5 = await signIn('Blank');
  const w5up = await act(w5.token, { action: 'upload', workflowId: 'wf-ubl-invoices', fileName: 'nodate.xml', mediaType: 'application/xml', data: b64(noDate) });
  const w5doc = w5up.body.result.docId;
  const w5try = await act(w5.token, { action: 'approve', docId: w5doc });
  assert(find(w5up.body.workspace, w5doc).heldReasons.includes('required') && w5try.statusCode === 400 && w5try.body.error === 'missing_required' && /Fill in the missing fields first/.test(w5try.body.message), 'W5: approve with a missing required field is 400 missing_required');
  assert(storedWs(w5.ws.id).ledger.filter((l) => l.docId === w5doc).length === 0, 'W5: nothing was booked');
  await act(w5.token, { action: 'correct', docId: w5doc, field: 'documentDate', value: '2026-12-19' });
  const w5ok = await act(w5.token, { action: 'approve', docId: w5doc });
  assert(w5ok.statusCode === 200 && find(w5ok.body.workspace, w5doc).stage === 'booked', 'W5: after the field is filled in, approve books it');

  // ---- W7: the format can be changed ----
  const fmt = await act(w5.token, { action: 'workflow-update', id: 'wf-customs', patch: { format: 'xml' } });
  assert(fmt.statusCode === 200 && fmt.body.workspace.workflows.find((w) => w.id === 'wf-customs').format === 'xml', 'W7: workflow-update changes the format');
  const fmtBad = await act(w5.token, { action: 'workflow-update', id: 'wf-customs', patch: { format: 'docx' } });
  assert(fmtBad.statusCode === 400 && fmtBad.body.error === 'bad_input', 'W7: an unknown format is 400');

  // ---- W9: the sample files are kept out of search results ----
  const vercelConfig = JSON.parse(fs.readFileSync(path.join(__dirname, 'vercel.json'), 'utf8'));
  const robotsRule = vercelConfig.headers.find((h) => h.source === '/demo/(.*)');
  assert(robotsRule && robotsRule.headers.some((h) => h.key === 'X-Robots-Tag' && h.value === 'noindex, nofollow, noarchive, nosnippet'), 'W9: vercel.json sends X-Robots-Tag noindex for /demo/*');

  // ---- W4: seed documents carry their reading time ----
  const seeds = (await signIn('Seeds')).ws;
  assert(find(seeds, 'doc-seed-22-0433').readMode === 'ubl' && find(seeds, TK802).readMs >= 3000, 'W4: seeds have readMs, and 22-0433 is an XML reading');

  }

  console.log(`\n=== RESULTS: ${passed}/${total} TESTS PASSED ===`);
  process.exit(passed === total ? 0 : 1);
}

runTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
