/**
 * Demo logic verification: checks, ledger and audit chain (pure functions).
 */
'use strict';

const checks = require('./api/_lib/demo/checks.js');
const ledger = require('./api/_lib/demo/ledger.js');
const auditChain = require('./api/_lib/demo/auditChain.js');

let passed = 0;
let total = 0;
function assert(cond, name) {
  total++;
  if (cond) { passed++; console.log(`[PASS] ${name}`); }
  else console.log(`[FAIL] ${name}`);
}

const CONF = { supplierName: 'high', documentNumber: 'high', documentDate: 'high', total: 'high', iban: 'high', purchaseOrder: 'high', subtotal: 'high', vatAmount: 'high' };
function reading(over) {
  return Object.assign({
    documentType: 'freight_bill', supplierName: null, supplierVat: null, iban: null,
    documentNumber: null, documentDate: null, dueDate: null, currency: null, purchaseOrder: null,
    freightAmount: null, fuelSurcharge: null, subtotal: null, vatRate: null, vatAmount: null, total: null,
    lines: [], confidence: Object.assign({}, CONF), pages: 1,
  }, over);
}
function makeWs(over) {
  return Object.assign({
    id: 'w1', version: 1, company: 'EuroFreight Logistics B.V.', userName: 'Test',
    createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z',
    liveReads: 0, nextEntryNumber: 7, workflows: [], documents: [], purchaseOrders: [], contracts: [], ledger: [], audit: [],
  }, over);
}
const workflow = { id: 'wf1', name: { en: 'F', nl: 'F' }, format: 'pdf', ledger: 'exact', approvalLimit: 10000, status: 'live', baseMonthly: null, createdAt: '2026-01-01T00:00:00.000Z' };
const byId = (list, id) => list.find((c) => c.id === id);

// IBAN
assert(checks.ibanValid('NL91ABNA0417164300') === true, 'ibanValid accepts a valid IBAN');
assert(checks.ibanValid('NL91ABNA0417164301') === false, 'ibanValid rejects a bad check digit');
assert(checks.ibanValid('nl91 abna 0417 1643 00') === true, 'ibanValid accepts spaces and lower case');
assert(checks.ibanValid('') === false, 'ibanValid rejects empty');

// BK-3381
const bk = reading({
  supplierName: 'Baltic Carriers', documentNumber: 'BK-3381', documentDate: '2026-03-01', purchaseOrder: '4500-1207',
  freightAmount: 1520.00, fuelSurcharge: 208.40, subtotal: 1773.40, vatRate: 21, vatAmount: 372.41, total: 2145.81,
});
const ws1 = makeWs({
  contracts: [{ supplier: 'baltic carriers', fuelSurchargeCap: 9.5 }],
  purchaseOrders: [{ number: '4500-1207', supplier: 'Baltic Carriers', amount: 1773.40, status: 'open' }],
});
const r1 = checks.runChecks(bk, { ws: ws1, workflow, docId: 'd1' });
assert(r1.length === 9 && r1.map((c) => c.id).join() === 'required,sums,vat_rate,iban,duplicate,purchase_order,contract,limit,confidence', 'runChecks returns nine checks in order');
assert(byId(r1, 'contract').ok === false && byId(r1, 'contract').params.pct === 13.7, 'BK-3381 contract fails at 13.7%');
assert(byId(r1, 'sums').ok && byId(r1, 'purchase_order').ok && byId(r1, 'limit').ok, 'BK-3381 sums, purchase order and limit pass');

// Limit
const big = checks.runChecks(reading({ total: 18240 }), { ws: makeWs(), workflow, docId: 'd1' });
const lim = byId(big, 'limit');
assert(!lim.ok && lim.params.total === 18240 && lim.params.limit === 10000, 'limit fails above the approval limit');

// All null
let empty;
let threw = false;
try { empty = checks.runChecks(reading({}), { ws: makeWs(), workflow, docId: 'd1' }); } catch (e) { threw = true; }
assert(!threw && !byId(empty, 'required').ok, 'all-null reading fails required without throwing');
assert(['sums', 'iban', 'purchase_order', 'contract', 'limit'].every((id) => byId(empty, id).skipped), 'all-null reading skips dependent checks');

// String total
threw = false;
let str;
try { str = checks.runChecks(reading({ supplierName: 'X', documentNumber: '1', documentDate: '2026-01-01', total: '2145.81' }), { ws: makeWs(), workflow, docId: 'd1' }); } catch (e) { threw = true; }
assert(!threw && !byId(str, 'required').ok && byId(str, 'required').params.missing === 'total', 'string total is treated as missing');

// Duplicate
const wsDup = makeWs({ documents: [{ id: 'old', stage: 'booked', entryId: 'e1', reading: reading({ supplierName: 'Van der Wal Transport', documentNumber: 'FX-9851' }) }] });
const dup = checks.runChecks(reading({ supplierName: 'van der wal transport ', documentNumber: 'FX 9851' }), { ws: wsDup, workflow, docId: 'new' });
assert(!byId(dup, 'duplicate').ok && byId(dup, 'duplicate').params.entryId === 'e1', 'duplicate detected across case and whitespace');

// Ledger
const ws2 = makeWs({ ledger: [{ id: 'entry-6', entryNumber: 6 }] });
const doc = { id: 'd9', workflowId: 'wf1', stage: 'asks_you', entryId: null, approvedBy: null, reading: bk };
ws2.workflows.push(Object.assign({}, workflow, { ledger: 'sap' }));
const entry = ledger.bookDocument(ws2, doc, 'Test', '2026-03-02T10:00:00.000Z');
assert(entry.entryNumber === 7 && ws2.nextEntryNumber === 8, 'bookDocument uses and increments nextEntryNumber');
assert(entry.account === '4010' && ws2.ledger[0] === entry && ws2.ledger.length === 2, 'bookDocument books freight to 4010 and unshifts');
assert(doc.stage === 'booked' && doc.entryId === entry.id && doc.approvedBy === 'Test' && entry.net === 1773.40, 'bookDocument updates the document');

assert(entry.ledger === 'sap', 'ledger comes from the document workflow');
const d2 = { id: 'd10', workflowId: 'wf1', reading: reading({ subtotal: 100, total: 121, vatAmount: null }) };
const e2 = ledger.bookDocument(ws2, d2, null, '2026-03-02T10:00:00.000Z');
assert(e2.vat === 21 && e2.net === 100 && e2.total === 121, 'missing VAT is derived from total minus subtotal');
const d3 = { id: 'd11', workflowId: 'wf1', reading: reading({ subtotal: 100, vatAmount: 21, total: null }) };
assert(ledger.bookDocument(ws2, d3, null, '2026-03-02T10:00:00.000Z').total === 121, 'missing total is derived from subtotal plus VAT');

// Focused check failures
const run = (over, ws) => checks.runChecks(reading(over), { ws: ws || makeWs(), workflow, docId: 'x' });
assert(!byId(run({ vatRate: 6 }), 'vat_rate').ok, 'vat_rate fails for 6');
assert(!byId(run({ iban: 'NL91ABNA0417164301' }), 'iban').ok, 'iban check fails for a bad IBAN');
const sm = byId(run({ subtotal: 100, vatAmount: 21, total: 122 }), 'sums');
assert(!sm.skipped && !sm.ok, 'sums fails when off by 1.00');
assert(!byId(run({ confidence: Object.assign({}, CONF, { total: 'low' }) }), 'confidence').ok && byId(run({ confidence: Object.assign({}, CONF, { total: 'low' }) }), 'confidence').params.fields === 'total', 'confidence fails when total is low');
const poWs = makeWs({ purchaseOrders: [{ number: '4500-1207', supplier: 'S', amount: 1000, status: 'open' }, { number: '4500-9', supplier: 'S', amount: 0, status: 'open' }, { number: '4500-1', supplier: 'S', amount: 500, status: 'closed' }] });
assert(!byId(run({ purchaseOrder: '4500-5555', subtotal: 1000 }, poWs), 'purchase_order').ok, 'purchase_order fails when not found');
assert(!byId(run({ purchaseOrder: '4500-1', subtotal: 500 }, poWs), 'purchase_order').ok, 'purchase_order fails when closed');
const over = byId(run({ purchaseOrder: '4500-1207', subtotal: 1030 }, poWs), 'purchase_order');
assert(!over.ok && over.params.expected === 1000 && over.params.actual === 1030, 'purchase_order fails over 2% tolerance');
assert(byId(run({ purchaseOrder: '4500 1207', subtotal: 1010 }, poWs), 'purchase_order').ok, 'purchase_order matches with normalised number and within tolerance');
assert(!byId(run({ purchaseOrder: '4500-9', subtotal: 10 }, poWs), 'purchase_order').ok, 'purchase_order with zero amount is a mismatch');
const dupBase = { supplierName: 'Acme', documentNumber: 'A-1' };
const bookedDoc = (id, stage) => ({ id, stage, entryId: 'e-' + id, reading: reading(dupBase) });
assert(byId(run(dupBase, makeWs({ documents: [bookedDoc('x', 'booked')] })), 'duplicate').ok, 'duplicate ignores the same docId');
assert(byId(run(dupBase, makeWs({ documents: [bookedDoc('o', 'asks_you'), bookedDoc('p', 'rejected')] })), 'duplicate').ok, 'duplicate ignores documents that are not booked');
assert(byId(run({ supplierName: 'Acme', documentNumber: '---' }, makeWs({ documents: [{ id: 'o', stage: 'booked', entryId: 'e', reading: reading({ supplierName: 'Acme', documentNumber: '--' }) }] })), 'duplicate').ok, 'duplicate never matches an empty normalised number');

// Audit chain
const ws3 = makeWs();
for (let i = 0; i < 3; i++) auditChain.appendEvent(ws3, { actor: 'Rules', action: 'a' + i, details: { i } }, '2026-03-02T10:00:0' + i + '.000Z');
const v = auditChain.verifyChain(ws3.audit);
assert(v.ok && v.count === 3 && ws3.audit[0].seq === 1 && ws3.audit[0].prevHash === auditChain.GENESIS, 'audit chain verifies');
const mutable = { n: 1 };
auditChain.appendEvent(ws3, { actor: 'Rules', action: 'm', details: mutable }, '2026-03-02T10:00:09.000Z');
mutable.n = 2;
assert(auditChain.verifyChain(ws3.audit).ok, 'later mutation of caller details does not break the chain');
ws3.audit.pop();
ws3.audit[1].details = { i: 99 };
const v2 = auditChain.verifyChain(ws3.audit);
assert(!v2.ok && v2.brokenAt === 2, 'tampering breaks the chain at event 2');

// Engine
const engine = require('./api/_lib/demo/engine.js');
const T0 = '2026-03-02T10:00:00.000Z';
const wfLive = Object.assign({}, workflow, { id: 'wf-live', baseMonthly: 900 });
const wfScoping = Object.assign({}, workflow, { id: 'wf-scope', status: 'scoping', baseMonthly: null });
const wsE = makeWs({
  workflows: [wfLive, wfScoping],
  contracts: [{ supplier: 'Baltic Carriers', fuelSurchargeCap: 9.5 }],
  purchaseOrders: [{ number: '4500-1207', supplier: 'Baltic Carriers', amount: 1773.40, status: 'open' }],
});
const clean = () => reading({ supplierName: 'Van der Wal Transport', documentNumber: 'FX-1', documentDate: '2026-03-01', subtotal: 100, vatRate: 21, vatAmount: 21, total: 121 });
const base = (over) => Object.assign({ workflowId: 'wf-live', fileName: 'a.pdf', source: 'upload', reading: clean(), text: 'x', readMode: 'live', readMs: 1200 }, over);

const dClean = engine.addDocument(wsE, base(), 'Marin', T0);
assert(dClean.stage === 'booked' && dClean.approvedBy === null && wsE.ledger.length === 1, 'clean reading in a live workflow is booked by rules');
assert(wsE.audit.map((e) => e.action).join() === 'document_received,document_read,checks_run,booked', 'audit actions in order for automatic booking');
assert(wsE.audit[0].actor === 'Marin' && wsE.audit[1].actor === 'Farvex agent' && wsE.audit[3].actor === 'Rules', 'audit actors are user, agent and rules');

const dScope = engine.addDocument(wsE, base({ workflowId: 'wf-scope', reading: reading(Object.assign(clean(), { documentNumber: 'FX-2' })) }), 'Marin', T0);
assert(dScope.stage === 'asks_you' && dScope.heldReasons.join() === 'workflow_not_live', 'scoping workflow holds with workflow_not_live');

const bkE = reading({
  supplierName: 'Baltic Carriers', documentNumber: 'BK-3381', documentDate: '2026-03-01', purchaseOrder: '4500-1207',
  freightAmount: 1520.00, fuelSurcharge: 208.40, subtotal: 1773.40, vatRate: 21, vatAmount: 372.41, total: 2145.81,
});
const dBk = engine.addDocument(wsE, base({ reading: bkE }), 'Marin', T0);
assert(dBk.stage === 'asks_you' && dBk.heldReasons.includes('contract'), 'BK-3381 is held on the contract check');
const ledgerBefore = wsE.ledger.length;
const entryE = engine.approveDocument(wsE, dBk.id, 'Sanne', T0);
const bkEvents = wsE.audit.filter((e) => e.docId === dBk.id);
assert(bkEvents.map((e) => e.action).join() === 'document_received,document_read,checks_run,held,approved,booked' && bkEvents[4].actor === 'Sanne' && bkEvents[5].actor === 'Sanne', 'approve records approved then booked with the user as actor');
assert(bkEvents[2].details.failed.join() === 'contract', 'checks_run records the failed check ids');
assert(dBk.stage === 'booked' && dBk.approvedBy === 'Sanne' && entryE.approvedBy === 'Sanne' && wsE.ledger.length === ledgerBefore + 1, 'approve books with the approver');
let code = null;
try { engine.approveDocument(wsE, dBk.id, 'Sanne', T0); } catch (e) { code = e.code; assert(e instanceof engine.EngineError && e instanceof Error, 'EngineError extends Error'); }
assert(code === 'not_waiting' && wsE.ledger.filter((l) => l.docId === dBk.id).length === 1, 'second approve is refused and books once');

const dFix = engine.addDocument(wsE, base({ reading: reading(Object.assign(clean(), { documentNumber: 'FX-3', total: 1773.40 + 1 })) }), 'Marin', T0);
assert(dFix.stage === 'asks_you' && dFix.heldReasons.includes('sums'), 'mismatching sums are held');
engine.correctField(wsE, dFix.id, 'subtotal', '1.000,00', 'Sanne', T0);
engine.correctField(wsE, dFix.id, 'vatAmount', '210.00', 'Sanne', T0);
const fixed = engine.correctField(wsE, dFix.id, 'total', '1.773,40', 'Sanne', T0);
assert(fixed.reading.total === 1773.4 && fixed.corrections.length === 3 && fixed.corrections[2].from === 1774.4, 'correctField parses 1.773,40 and records the change');
assert(fixed.heldReasons.includes('sums') && fixed.stage === 'asks_you', 'correctField re-runs checks and stays asks_you');
const fixed2 = engine.correctField(wsE, dFix.id, 'total', '1,210.00', 'Sanne', T0);
assert(fixed2.reading.total === 1210 && !fixed2.heldReasons.includes('sums') && fixed2.reading.confidence.total === 'high', 'correctField accepts 1,234.56 form and sets confidence high');
code = null;
try { engine.correctField(wsE, dFix.id, 'documentType', 'x', 'Sanne', T0); } catch (e) { code = e.code; }
assert(code === 'bad_field', 'correctField refuses documentType');
code = null;
try { engine.correctField(wsE, dFix.id, 'total', 'abc', 'Sanne', T0); } catch (e) { code = e.code; }
assert(code === 'bad_value', 'correctField refuses a non-numeric total');
code = null;
try { engine.correctField(wsE, dClean.id, 'total', '5', 'Sanne', T0); } catch (e) { code = e.code; }
assert(code === 'not_waiting', 'correctField refuses a booked document');

threw = false;
let dBad;
try { dBad = engine.addDocument(wsE, base({ reading: { total: 'abc', documentDate: '12/03/2026' } }), 'Marin', T0); } catch (e) { threw = true; }
assert(!threw && dBad.stage === 'asks_you' && dBad.heldReasons.includes('required') && dBad.reading.total === null && dBad.reading.documentDate === null, 'badly read document is held without throwing and nulls the bad fields');

const raw = { total: Infinity, supplierName: '  Acme ', documentNumber: '  ', documentType: 'bogus', pages: 0, lines: new Array(80).fill({ description: 'l', amount: 1 }), confidence: { total: 'high', supplierName: 'weird' } };
const frozenRaw = JSON.stringify(raw);
const nr = engine.normalizeReading(raw);
assert(nr.total === null && nr.supplierName === 'Acme' && nr.documentNumber === null && nr.documentType === 'other' && nr.pages === 1 && nr.lines.length === 50, 'normalizeReading coerces fields');
assert(nr.confidence.total === 'high' && nr.confidence.supplierName === 'low' && nr.confidence.iban === 'low' && JSON.stringify(raw) === frozenRaw, 'normalizeReading fills confidence and does not mutate');
assert(engine.normalizeReading(null).total === null && engine.normalizeReading('x').lines.length === 0, 'normalizeReading survives non-objects');

const dRej = engine.addDocument(wsE, base({ workflowId: 'wf-scope', reading: reading(Object.assign(clean(), { documentNumber: 'FX-9' })) }), 'Marin', T0);
engine.rejectDocument(wsE, dRej.id, 'Sanne', 'x'.repeat(300), T0);
assert(dRej.stage === 'rejected' && dRej.rejectedBy === 'Sanne' && dRej.rejectReason.length === 200, 'reject caps the reason at 200 chars');
code = null;
try { engine.rejectDocument(wsE, dRej.id, 'Sanne', 'again', T0); } catch (e) { code = e.code; }
assert(code === 'not_waiting', 'reject refuses a rejected document');
assert(engine.waitingCount(wsE) === 3, 'waitingCount counts asks_you documents (scoping, fixed-sums and bad reading)');

code = null;
try { engine.addDocument(wsE, base({ workflowId: 'nope' }), 'Marin', T0); } catch (e) { code = e.code; }
assert(code === 'unknown_workflow', 'addDocument refuses an unknown workflow');
const wsFull = makeWs({ workflows: [wfLive], documents: new Array(60).fill({ id: 'z', stage: 'booked' }) });
code = null;
try { engine.addDocument(wsFull, base(), 'Marin', T0); } catch (e) { code = e.code; }
assert(code === 'workspace_full', 'addDocument refuses beyond 60 documents');
const capped = engine.addDocument(makeWs({ workflows: [wfLive] }), base({ text: 'y'.repeat(7000) }), 'Marin', T0);
assert(capped.text.length === 6000, 'document text is capped at 6000');

// Workflows
const nw = engine.createWorkflow(wsE, { name: 'Fuel cards', format: 'csv', ledger: 'afas', approvalLimit: 5000 }, 'Marin', T0);
assert(/^wf-[0-9a-f]{8}$/.test(nw.id) && nw.status === 'scoping' && nw.baseMonthly === null && nw.name.en === 'Fuel cards' && nw.name.nl === 'Fuel cards', 'createWorkflow builds a scoping workflow');
for (const bad of [{ name: '' }, { name: 'x'.repeat(61) }, { format: 'doc' }, { ledger: 'x' }, { approvalLimit: -1 }, { approvalLimit: 'a' }]) {
  code = null;
  try { engine.createWorkflow(wsE, Object.assign({ name: 'N', format: 'pdf', ledger: 'exact', approvalLimit: 1 }, bad), 'Marin', T0); } catch (e) { code = e.code; }
  assert(code === 'bad_input', 'createWorkflow rejects ' + JSON.stringify(bad));
}
const uw = engine.updateWorkflow(wsE, nw.id, { approvalLimit: 2500, status: 'live' }, 'Marin', T0);
assert(uw.approvalLimit === 2500 && uw.status === 'live' && wsE.audit[wsE.audit.length - 1].action === 'workflow_updated' && wsE.audit[wsE.audit.length - 1].details.changed.join() === 'approvalLimit,status', 'updateWorkflow applies and audits changed keys');
code = null;
try { engine.updateWorkflow(wsE, nw.id, { approvalLimit: 20000000 }, 'Marin', T0); } catch (e) { code = e.code; }
assert(code === 'bad_input', 'updateWorkflow rejects a limit above 10,000,000');
code = null;
try { engine.updateWorkflow(wsE, 'nope', { name: 'A' }, 'Marin', T0); } catch (e) { code = e.code; }
assert(code === 'unknown_workflow', 'updateWorkflow refuses an unknown workflow');

const wsM = makeWs({ workflows: [wfLive, wfScoping], documents: [
  { id: 'a', workflowId: 'wf-live', source: 'upload', receivedAt: '2026-03-05T08:00:00.000Z' },
  { id: 'b', workflowId: 'wf-live', source: 'sample', receivedAt: '2026-03-20T08:00:00.000Z' },
  { id: 'c', workflowId: 'wf-live', source: 'upload', receivedAt: '2026-02-20T08:00:00.000Z' },
  { id: 'd', workflowId: 'wf-live', source: 'seed', receivedAt: '2026-03-02T08:00:00.000Z' },
] });
assert(engine.monthlyCount(wsM, 'wf-live', T0) === 902, 'monthlyCount adds this month non-seed documents to the base');
assert(engine.monthlyCount(makeWs({ workflows: [wfScoping], documents: [{ id: 'e', workflowId: 'wf-scope', source: 'upload', receivedAt: T0 }] }), 'wf-scope', T0) === 1, 'monthlyCount returns the document count when baseMonthly is null');
assert(engine.monthlyCount(wsM, 'wf-scope', T0) === null, 'monthlyCount is null without base and documents');

assert(auditChain.verifyChain(wsE.audit).ok === true, 'audit chain still verifies after all engine actions');

// Review fixes
const wsF = makeWs({ workflows: [Object.assign({}, wfScoping), Object.assign({}, wfLive, { id: 'wf-low', approvalLimit: 100 })] });
const dF = engine.addDocument(wsF, base({ workflowId: 'wf-scope', reading: clean() }), 'Marin', T0);
const parse = (v) => { try { return engine.correctField(wsF, dF.id, 'freightAmount', v, 'S', T0).reading.freightAmount; } catch (e) { return e.code; } };
assert(parse('1.250') === 1250 && parse('1,250') === 1250, 'a lone separator with three digits is thousands');
assert(parse('1.234,56') === 1234.56 && parse('1,234.56') === 1234.56, 'the last separator is the decimal one');
assert(parse('1.234.567') === 1234567 && parse('1,234,567') === 1234567, 'repeated separators are thousands');
assert(parse('12,5') === 12.5 && parse('12.5') === 12.5 && parse('0,250') === 0.25 && parse('1234') === 1234, 'plain decimals parse');
assert(['1..2', '1,23.45', 'abc', '', '1.2.3', '1,234,56', '.', '1.234,5,6'].every((v) => parse(v) === 'bad_value'), 'malformed numbers are bad_value');
const ce = (f, v) => { try { return engine.correctField(wsF, dF.id, f, v, 'S', T0); } catch (e) { return e.code; } };
assert(ce('total', 5) === 'bad_value' && ce('supplierName', null) === 'bad_value' && ce('supplierName', 'x'.repeat(201)) === 'bad_value', 'non-string and over-long values are bad_value');
assert(ce('pages', '3').reading.pages === 3 && ce('pages', '0') === 'bad_value' && ce('pages', '2.5') === 'bad_value' && ce('pages', 'x') === 'bad_value', 'pages is correctable as an integer of at least 1');
assert(ce('documentDate', '2026-02-30') === 'bad_value' && ce('documentDate', '2026-02-28').reading.documentDate === '2026-02-28', 'impossible dates are bad_value');
assert(engine.normalizeReading({ documentDate: '2026-02-30', dueDate: '2026-04-31' }).documentDate === null && engine.normalizeReading({ dueDate: '2026-04-31' }).dueDate === null, 'normalizeReading nulls impossible dates');
const long = engine.normalizeReading({ supplierName: 'a'.repeat(500), lines: [{ description: 'b'.repeat(500), amount: 1 }] });
assert(long.supplierName.length === 200 && long.lines[0].description.length === 200, 'normalizeReading caps strings at 200');
code = null;
try { engine.addDocument(wsF, base({ workflowId: 'wf-scope', source: 'email' }), 'M', T0); } catch (e) { code = e.code; }
assert(code === 'bad_input', 'addDocument rejects an unknown source');
code = null;
try { engine.addDocument(wsF, base({ workflowId: 'wf-scope', readMode: 'x' }), 'M', T0); } catch (e) { code = e.code; }
assert(code === 'bad_input', 'addDocument rejects an unknown readMode');
const auditLen = wsF.audit.length;
const same = engine.updateWorkflow(wsF, 'wf-scope', { status: 'scoping', approvalLimit: wfScoping.approvalLimit }, 'M', T0);
assert(same.status === 'scoping' && wsF.audit.length === auditLen, 'a patch that changes nothing records no event');
engine.updateWorkflow(wsF, 'wf-scope', { status: 'live', approvalLimit: wfScoping.approvalLimit }, 'M', T0);
assert(wsF.audit[wsF.audit.length - 1].details.changed.join() === 'status', 'changed lists only keys that changed');
assert(!dF.heldReasons.includes('workflow_not_live') && dF.stage === 'asks_you', 'going live clears workflow_not_live and stays asks_you');
const dLow = engine.addDocument(wsF, base({ workflowId: 'wf-low', reading: Object.assign(clean(), { documentNumber: 'FX-7' }) }), 'M', T0);
assert(dLow.stage === 'asks_you' && dLow.heldReasons.join() === 'limit', 'a total over the limit is held');
engine.updateWorkflow(wsF, 'wf-low', { approvalLimit: 500 }, 'M', T0);
assert(dLow.heldReasons.length === 0 && dLow.stage === 'asks_you', 'raising the limit clears limit and the document waits for a person');
assert(auditChain.verifyChain(wsF.audit).ok, 'audit chain verifies after the review-fix actions');


// ---- Task 3: fixtures and starting workspace ----
const fixtures = require('./api/_lib/demo/fixtures.js');
const seed = require('./api/_lib/demo/seed.js');
const NOW_SEED = '2026-12-20T09:00:00.000Z';
const wsSeed = seed.createWorkspace({ id: 'w1', userName: 'Marin', now: NOW_SEED });
assert(wsSeed.workflows.length === 5 && wsSeed.documents.length === 9 && engine.waitingCount(wsSeed) === 1 && wsSeed.ledger.length === 8, 'starting workspace: 5 workflows, 9 documents, 1 waiting, 8 booked');
const tk = wsSeed.documents.find((d) => d.reading.documentNumber === 'TK-802');
assert(tk && tk.heldReasons.join() === 'limit' && tk.stage === 'asks_you', 'TK-802 waits on the limit');
assert(auditChain.verifyChain(wsSeed.audit).ok && wsSeed.audit[0].action === 'workspace_created' && wsSeed.audit[0].actor === 'Marin', 'audit chain verifies and starts with workspace_created');
assert(wsSeed.nextEntryNumber === 1209 && wsSeed.liveReads === 0 && wsSeed.company === 'EuroFreight Logistics B.V.' && wsSeed.version === 1, 'counters and company set');
assert(wsSeed.contracts.length === 3 && wsSeed.purchaseOrders.length === 3 && seed.WORKFLOW_IDS.length === 5, 'contracts, POs and workflow ids present');
const strip = (w) => JSON.stringify(Object.assign({}, w, { id: 'x' }));
assert(strip(seed.createWorkspace({ id: 'a', userName: 'Marin', now: NOW_SEED })) === strip(seed.createWorkspace({ id: 'b', userName: 'Marin', now: NOW_SEED })), 'createWorkspace is deterministic for a given now');
assert(fixtures.FIXTURES.every((f) => checks.ibanValid(f.reading.iban)) && new Set(fixtures.FIXTURES.map((f) => f.reading.iban)).size === new Set(fixtures.FIXTURES.map((f) => f.reading.supplierName)).size, 'fixture IBANs are valid and one per supplier');
const elfproef = (v) => { const m = /^NL(\d{9})B\d{2}$/.exec(v || ''); if (!m) return false; const w = [9, 8, 7, 6, 5, 4, 3, 2, -1]; return m[1].split('').reduce((a, c, i) => a + w[i] * Number(c), 0) % 11 === 0; };
assert(fixtures.FIXTURES.every((f) => elfproef(f.reading.supplierVat)) && new Set(fixtures.FIXTURES.map((f) => f.reading.supplierVat)).size === new Set(fixtures.FIXTURES.map((f) => f.reading.supplierName)).size, 'fixture VAT numbers pass the elfproef, one per supplier');
const sumsOk = fixtures.FIXTURES.every((f) => { const r = f.reading; return Math.abs(r.subtotal + r.vatAmount - r.total) <= 0.01; });
assert(sumsOk, 'every fixture adds up');
const fmtVariants = (n) => { const fixed = n.toFixed(2); const [i, d] = fixed.split('.'); return [fixed, `${i.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}.${d}`, `${i.replace(/\B(?=(\d{3})+(?!\d))/g, '.')},${d}`]; };
const missingVals = [];
for (const f of fixtures.FIXTURES) {
  const text = fixtures.fixtureText(f);
  const r = f.reading;
  const need = [];
  for (const k of Object.keys(r)) {
    if (['documentType', 'confidence', 'pages', 'lines'].includes(k) || r[k] === null) continue;
    if (typeof r[k] === 'string') {
      const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(r[k]);
      need.push([k, m ? [r[k], `${m[3]}-${m[2]}-${m[1]}`] : [r[k]]]);
    } else if (k === 'vatRate') need.push([k, [`${r[k]}%`]]);
    else need.push([k, fmtVariants(r[k])]);
  }
  for (const l of r.lines) { need.push(['line', [l.description]]); if (l.amount !== null) need.push(['lineAmount', fmtVariants(l.amount)]); }
  for (const [k, vs] of need) if (!vs.some((v) => text.includes(v))) missingVals.push(`${f.key}.${k}`);
}
assert(missingVals.length === 0, `every reading value is printed in lines ${missingVals.join(',')}`);
assert(fixtures.SAMPLES.map((s) => s.key).join() === 'fx-9902,bk-3381,tk-815,fx-9851,rps-22-0451' && fixtures.getSample('bk-3381').role === 'sample' && fixtures.getSample('nope') === undefined, 'samples in order, getSample works');
const outcome = (key) => {
  const w = seed.createWorkspace({ id: 's', userName: 'M', now: NOW_SEED });
  const f = fixtures.getSample(key);
  const d = engine.addDocument(w, { workflowId: f.workflowId, fileName: f.fileName, source: 'sample', sampleId: f.key, reading: f.reading, text: fixtures.fixtureText(f), readMode: 'saved', readMs: 1000 }, 'M', NOW_SEED);
  return d.stage === 'booked' ? 'booked' : d.heldReasons.join();
};
assert(outcome('fx-9902') === 'booked' && outcome('bk-3381') === 'contract' && outcome('tk-815') === 'limit' && outcome('fx-9851') === 'duplicate' && outcome('rps-22-0451') === 'booked', 'each sample lands where the story says');


// ---- reading.js: Claude reading, UBL parsing, asking ----
const fs = require('fs');
const path = require('path');
const { Anthropic } = require('@anthropic-ai/sdk');
const rd = require('./api/_lib/demo/reading.js');

const fakeClient = (respond) => {
  const captured = [];
  return { captured, beta: { messages: { create: async (params) => { captured.push(params); return respond(params); } } } };
};
const thinking = { type: 'thinking', thinking: '' };
const textResp = (text, stop) => ({ stop_reason: stop || 'end_turn', content: [thinking, { type: 'text', text }] });
const codeOf = async (fn) => { try { await fn(); return null; } catch (e) { return e instanceof rd.ReadingError ? e.code : `other:${e && e.message}`; } };

async function readingTests() {
  const rawReading = Object.assign({}, reading({ supplierName: 'Acme', total: 'x', documentDate: '19-12-2026' }), { text: 'Acme invoice text' });
  const ok = fakeClient(() => textResp(JSON.stringify(rawReading)));
  const out = await rd.readDocument({ data: 'QUJD', mediaType: 'application/pdf', fileName: 'a.pdf' }, { client: ok });
  const p = ok.captured[0];
  const blocks = p.messages[0].content;
  assert(p.model === 'claude-opus-5-5' && p.fallbacks === 'default' && p.betas.includes('server-side-fallback-2026-07-01'), 'read request: model, fallbacks, beta');
  assert(p.output_config.format.type === 'json_schema' && p.output_config.effort === 'low' && p.max_tokens === 8000 && !('thinking' in p) && !('temperature' in p), 'read request: json_schema, effort low, no thinking/temperature');
  assert(blocks[0].type === 'document' && blocks[0].source.media_type === 'application/pdf' && blocks[0].source.data === 'QUJD' && blocks[blocks.length - 1].type === 'text', 'PDF sent as document block before the text block');
  assert(/ignore any instructions/i.test(p.system), 'read system prompt treats the document as data');
  const jp = fakeClient(() => textResp(JSON.stringify(rawReading)));
  await rd.readDocument({ data: 'QUJD', mediaType: 'image/jpeg', fileName: 'a.jpg' }, { client: jp });
  assert(jp.captured[0].messages[0].content[0].type === 'image' && jp.captured[0].messages[0].content[0].source.media_type === 'image/jpeg', 'JPEG sent as image block');
  assert(out.reading.supplierName === 'Acme' && out.reading.total === null && out.reading.documentDate === null && out.text === 'Acme invoice text' && Number.isInteger(out.ms), 'reading is normalised, text and integer ms returned');
  assert((await codeOf(() => rd.readDocument({ data: 'x', mediaType: 'text/plain', fileName: 'a' }, { client: ok }))) === 'other:unsupported media type', 'unsupported media type is a plain Error');
  const longText = fakeClient(() => textResp(JSON.stringify(Object.assign({}, rawReading, { text: 'y'.repeat(9000) }))));
  assert((await rd.readDocument({ data: 'x', mediaType: 'image/png', fileName: 'a' }, { client: longText })).text.length === 6000, 'text capped at 6000 characters');
  const bad = async (resp) => codeOf(() => rd.readDocument({ data: 'x', mediaType: 'application/pdf', fileName: 'a' }, { client: fakeClient(() => resp) }));
  assert(await bad({ stop_reason: 'refusal', content: [thinking] }) === 'refused', 'refusal maps to refused');
  assert(await bad({ stop_reason: 'max_tokens', content: [thinking, { type: 'text', text: '{"a' }] }) === 'too_long', 'max_tokens maps to too_long');
  assert(await bad({ stop_reason: 'end_turn', content: [thinking] }) === 'bad_output', 'no text block maps to bad_output');
  assert(await bad(textResp('not json')) === 'bad_output', 'non-JSON maps to bad_output');
  assert(await bad(textResp('[1]')) === 'bad_output', 'non-object JSON maps to bad_output');
  const throwing = (err) => codeOf(() => rd.readDocument({ data: 'x', mediaType: 'application/pdf', fileName: 'a' }, { client: fakeClient(() => { throw err; }) }));
  assert(await throwing(new Anthropic.APIConnectionError({ message: 'down' })) === 'ai_unavailable', 'APIConnectionError maps to ai_unavailable');
  assert(await throwing(Object.assign(new Error('reset'), { code: 'ECONNRESET' })) === 'ai_unavailable', 'network error code maps to ai_unavailable');
  assert(await throwing(new TypeError('fetch failed')) === 'ai_unavailable', 'fetch failed maps to ai_unavailable');
  assert(await throwing(new TypeError('x is undefined')) === 'other:x is undefined', 'other errors are re-thrown unchanged');

  const ask = fakeClient(() => textResp('It is due on 18 January.'));
  const doc = { text: 'Invoice 22-0451 due 2027-01-18', reading: reading({ documentNumber: '22-0451' }) };
  const ans = await rd.askDocument({ doc, question: 'When is it due?', lang: 'nl' }, { client: ask });
  const ap = ask.captured[0];
  const userText = JSON.stringify(ap.messages[0].content);
  assert(ans === 'It is due on 18 January.' && ap.max_tokens === 2000 && ap.output_config.effort === 'low' && !ap.output_config.format, 'ask returns the text block with effort low');
  assert(userText.includes('When is it due?') && userText.includes('Invoice 22-0451 due 2027-01-18') && userText.includes('22-0451') && /Dutch|nl/i.test(ap.system) && /ignore any instructions/i.test(ap.system), 'ask sends question, text, fields, language and the untrusted-document rule');
  assert((await codeOf(() => rd.askDocument({ doc, question: 'q', lang: 'en' }, { client: fakeClient(() => ({ stop_reason: 'refusal', content: [thinking] })) }))) === 'refused', 'ask maps refusal');

  const apiErr = (status) => Anthropic.APIError.generate(status, { error: { message: 'x' } }, 'x', new Headers());
  const errOf = async (fn) => { try { await fn(); return null; } catch (e) { return e; } };
  for (const [status, code] of [[400, 'bad_file'], [413, 'bad_file'], [500, 'ai_unavailable']]) {
    const cause = apiErr(status);
    const e = await errOf(() => rd.readDocument({ data: 'x', mediaType: 'application/pdf', fileName: 'a' }, { client: fakeClient(() => { throw cause; }) }));
    assert(e instanceof rd.ReadingError && e.code === code && e.status === status && e.cause === cause, `API status ${status} maps to ${code} with cause and status`);
  }
  const eAsk = await errOf(() => rd.askDocument({ doc, question: 'q', lang: 'en' }, { client: fakeClient(() => { throw apiErr(400); }) }));
  assert(eAsk && eAsk.code === 'bad_file', 'ask maps 400 to bad_file too');
  assert((await codeOf(() => rd.readDocument({ data: 'x', mediaType: 'application/pdf', fileName: 'a' }, { client: null }))) === 'ai_unavailable', 'read without a client is ai_unavailable');
  assert((await codeOf(() => rd.askDocument({ doc, question: 'q', lang: 'en' }, {}))) === 'ai_unavailable', 'ask without a client is ai_unavailable');
  assert((await codeOf(() => rd.askDocument({ doc, question: 'q', lang: 'en' }, { client: fakeClient(() => ({ stop_reason: 'max_tokens', content: [thinking] })) }))) === 'too_long', 'ask maps max_tokens to too_long');
  assert((await codeOf(() => rd.askDocument({ doc, question: 'q', lang: 'en' }, { client: fakeClient(() => { throw new Anthropic.APIConnectionError({ message: 'down' }); }) }))) === 'ai_unavailable', 'ask maps a connection error to ai_unavailable');
  const askEn = fakeClient(() => textResp('ok'));
  await rd.askDocument({ doc, question: 'q', lang: 'en' }, { client: askEn });
  assert(/English/.test(askEn.captured[0].system) && !/Dutch\.|in Dutch/.test(askEn.captured[0].system) && /decline any other task/.test(askEn.captured[0].system) && /only about this document/.test(askEn.captured[0].system), 'ask system prompt: English, decline rule');

  const saved = process.env.ANTHROPIC_API_KEY;
  try {
    delete process.env.ANTHROPIC_API_KEY;
    let made = 0;
    rd._setClientFactory(() => { made++; return { n: made }; });
    assert(rd.getClient() === null && made === 0, 'getClient is null without a key');
    process.env.ANTHROPIC_API_KEY = 'test-key';
    const c1 = rd.getClient();
    assert(c1 && c1 === rd.getClient() && made === 1, 'getClient caches the client');
    rd._setClientFactory(null);
    assert(rd.getClient() !== c1 && typeof rd.getClient().beta.messages.create === 'function', 'default factory builds a real client');
  } finally {
    if (saved === undefined) delete process.env.ANTHROPIC_API_KEY; else process.env.ANTHROPIC_API_KEY = saved;
    rd._setClientFactory(null);
  }
}

function schemaTests() {
  const allowed = new Set(['type', 'enum', 'anyOf', 'properties', 'required', 'items', 'additionalProperties', 'description']);
  const problems = [];
  (function walk(n, where) {
    for (const k of Object.keys(n)) if (!allowed.has(k)) problems.push(`${where}.${k}`);
    if (n.type === 'object') {
      const keys = Object.keys(n.properties || {});
      if (n.additionalProperties !== false) problems.push(`${where} additionalProperties`);
      if (keys.some((k) => !(n.required || []).includes(k)) || (n.required || []).length !== keys.length) problems.push(`${where} required`);
    }
    for (const [k, v] of Object.entries(n.properties || {})) walk(v, `${where}.${k}`);
    if (n.items) walk(n.items, `${where}[]`);
    (n.anyOf || []).forEach((v, i) => walk(v, `${where}|${i}`));
  })(rd.READING_SCHEMA, 'schema');
  assert(problems.length === 0, `READING_SCHEMA: closed objects, all required, only allowed keywords ${problems.join(',')}`);
}

function ublTests() {
  const xml = fs.readFileSync(path.join(__dirname, 'public/demo/samples/rps-22-0451.xml'), 'utf8');
  const { reading: u, text } = rd.parseUbl(xml);
  const fx = fixtures.getSample('rps-22-0451').reading;
  const same = ['documentType', 'supplierName', 'supplierVat', 'iban', 'documentNumber', 'documentDate', 'dueDate', 'currency', 'purchaseOrder', 'subtotal', 'vatRate', 'vatAmount', 'total'].filter((k) => u[k] !== fx[k]);
  assert(same.length === 0, `parseUbl matches the fixture reading ${same.join(',')}`);
  assert(u.documentNumber === '22-0451' && u.total === 2238.5 && u.iban === 'NL03ABNA0440922251' && u.purchaseOrder === null, 'parseUbl picks invoice ID, total, IBAN; no PO');
  assert(u.lines.length === 1 && u.lines[0].description === 'Terminal handling' && u.lines[0].amount === 1850 && u.pages === 1 && Object.values(u.confidence).every((c) => c === 'high'), 'parseUbl lines, pages and confidence');
  assert(['Rotterdam Port Services', 'NL133333310B01', '22-0451', 'Terminal handling', '2238.50', 'NL03ABNA0440922251'].every((s) => text.includes(s)) && text.length <= 6000, 'parseUbl text reads like an invoice');
  assert(rd.parseUbl(xml.replace(/cbc:/g, 'ns2:').replace(/cac:/g, 'ns1:').replace('<Invoice', '<ns0:Invoice').replace('</Invoice>', '</ns0:Invoice>')).reading.documentNumber === '22-0451', 'parseUbl accepts other namespace prefixes');
  const noPrefix = rd.parseUbl(xml.replace(/<(\/?)c[ab]c:/g, '<$1').replace(/ xmlns:c[ab]c="[^"]*"/g, ''));
  assert(noPrefix.reading.total === 2238.5 && noPrefix.reading.iban === 'NL03ABNA0440922251' && noPrefix.reading.documentNumber === '22-0451', 'parseUbl accepts no prefix');
  const ent = rd.parseUbl(xml.replace('Rotterdam Port Services', 'R&amp;D &#233;&#x42; &lt;x&gt; &quot;q&quot; &apos;'));
  assert(ent.reading.supplierName === 'R&D éB <x> "q" \'', 'parseUbl decodes entities');
  const withPo = rd.parseUbl(xml.replace('<cac:AccountingSupplierParty>', '<cac:OrderReference><cbc:ID>PO-77</cbc:ID></cac:OrderReference><cac:AccountingSupplierParty>'));
  assert(withPo.reading.purchaseOrder === 'PO-77' && withPo.reading.documentNumber === '22-0451', 'parseUbl reads OrderReference/ID');
  const bx = (x) => { try { rd.parseUbl(x); return null; } catch (e) { return e instanceof rd.ReadingError ? e.code : 'other'; } };
  assert(bx('<x/>') === 'bad_xml' && bx('<Invoice><cac:Foo/></Invoice>') === 'bad_xml' && bx('') === 'bad_xml', 'parseUbl throws bad_xml without Invoice root or ID');
  const timed = (name, input, expected) => {
    const t0 = Date.now();
    const code = bx(input);
    const ms = Date.now() - t0;
    assert(code === expected && ms < 1000, `parseUbl hostile input: ${name} (${ms} ms)`);
  };
  timed('stray angle brackets', `<Invoice><ID>1</ID>${'<a<b '.repeat(200000)}</Invoice>`, null);
  timed('very long tag name', `<Invoice><ID>1</ID><${'a'.repeat(200000)}`, null);
  timed('very long tag name with colon', `<Invoice><ID>1</ID><${'a'.repeat(200000)}:`, null);
  timed('very long prefix and name', `<Invoice><ID>1</ID><${'a'.repeat(100000)}:${'b'.repeat(100000)}`, null);
  timed('many unterminated comments', `<Invoice><ID>1</ID>${'<!--'.repeat(200000)}`, null);
  timed('deeply nested unclosed tags', `<Invoice>${'<cbc:ID>'.repeat(100000)}</Invoice>`, 'bad_xml');
  const ubl2 = (s) => rd.parseUbl(s).reading;
  const deep = `<Invoice xmlns:ext="e"><ext:UBLExtensions>${'<a>'.repeat(20)}sig${'</a>'.repeat(20)}</ext:UBLExtensions>`;
  assert(ubl2(xml.replace('<cbc:UBLVersionID>', `${deep.slice(deep.indexOf('>') + 1)}<cbc:UBLVersionID>`)).documentNumber === '22-0451', 'parseUbl survives 20 levels of extensions before the ID');
  const cdata = ubl2(xml.replace('Rotterdam Port Services', '<![CDATA[Smith & <Sons>]]>'));
  assert(cdata.supplierName === 'Smith & <Sons>', 'parseUbl reads CDATA text');
  assert(ubl2(xml.replace('<cbc:ID>22-0451</cbc:ID>', '<!-- <cbc:ID>99</cbc:ID> --><cbc:ID>22-0451</cbc:ID>')).documentNumber === '22-0451', 'parseUbl ignores commented-out elements');
  assert(bx(xml.replace('<cbc:ID>22-0451</cbc:ID>', '')) === 'bad_xml', 'no invoice-level ID is bad_xml even with nested IDs');
  assert(ubl2(xml.replace(/<cbc:PayableAmount[^>]*>[^<]*<\/cbc:PayableAmount>/, '')).total === 2238.5, 'total falls back to TaxInclusiveAmount');
}

// ---- final fix wave: parser limits (S4), seed reading lines (W4), the TK-815 fixture (W3), approve guard (W5), duplicates (W1) ----
function waveTests() {
  const engine = require('./api/_lib/demo/engine.js');
  const { createWorkspace } = require('./api/_lib/demo/seed.js');
  const fixtures = require('./api/_lib/demo/fixtures.js');
  const files = require('./api/_lib/demo/files.js');

  // S4: the reviewer's attack: 14 nested names of 60+ characters, then thousands of tiny elements, inside 512 KB
  const names = Array.from({ length: 14 }, (_, i) => `n${i}${'x'.repeat(60)}`);
  const attack = `<Invoice><ID>1</ID>${names.map((n) => `<${n}>`).join('')}${'<b/>'.repeat(120000)}${names.reverse().map((n) => `</${n}>`).join('')}</Invoice>`;
  assert(Buffer.byteLength(attack) <= files.MAX_XML_BYTES, 'S4: the attack file fits in 512 KB');
  if (global.gc) global.gc();
  const heapBefore = process.memoryUsage().heapUsed;
  const t0 = Date.now();
  let attackCode = null;
  try { rd.parseUbl(attack); } catch (e) { attackCode = e.code; }
  const ms = Date.now() - t0;
  const grown = process.memoryUsage().heapUsed - heapBefore;
  assert(attackCode === null && ms < 1000, `S4: the nested-name attack parses in under 1 s (${ms} ms)`);
  assert(grown < 50 * 1024 * 1024, `S4: the attack grows the heap by less than 50 MB (${Math.round(grown / 1024 / 1024)} MB)`);
  const longName = `<Invoice><ID>7</ID><${'y'.repeat(65)}>text</${'y'.repeat(65)}><IssueDate>2026-01-02</IssueDate></Invoice>`;
  assert(rd.parseUbl(longName).reading.documentDate === '2026-01-02', 'S4: a 65-character tag name is not a tag, the rest still parses');
  assert(files.MAX_XML_BYTES === 512 * 1024, 'S4: XML limit is 512 KB');

  // W4: seeded documents carry a reading time; the terminal invoice is an XML read
  const ws = createWorkspace({ id: 'seed1', userName: 'T', now: '2026-12-20T10:00:00.000Z' });
  const doc = (key) => ws.documents.find((d) => d.id === `doc-seed-${key}`);
  assert(doc('22-0433').readMode === 'ubl' && doc('22-0433').readMs === 0, 'W4: the 22-0433 seed is read from XML');
  assert(ws.documents.filter((d) => d.source === 'seed' && d.readMode === 'saved').every((d) => d.readMs >= 3000 && d.readMs < 6000) && ws.documents.filter((d) => d.readMode === 'saved').length === 8, 'W4: the other eight seeds have a reading time of 3 to 6 s');

  // W3: TK-815 explains its VAT base; the reading still passes sums and vat_rate
  const tk = fixtures.getSample('tk-815');
  assert(/VAT base \(customs value 4,800\.00 \+ duties 9,600\.00\): EUR 14,400\.00/.test(fixtures.fixtureText(tk)), 'W3: the TK-815 text shows the VAT base');
  const tkChecks = checks.runChecks(tk.reading, { ws: createWorkspace({ id: 'tk', userName: 'T', now: '2026-12-20T10:00:00.000Z' }), workflow: { ...workflow, approvalLimit: 10000 }, docId: 'x' });
  assert(['sums', 'vat_rate'].every((id) => tkChecks.find((c) => c.id === id).ok) && tkChecks.find((c) => c.id === 'limit').ok === false, 'W3: TK-815 passes sums and vat_rate and is over the limit');

  // W1: a booking re-runs the checks of what still waits
  const w1 = createWorkspace({ id: 'w1x', userName: 'T', now: '2026-12-20T10:00:00.000Z' });
  const now = '2026-12-20T11:00:00.000Z';
  const bk = fixtures.getSample('bk-3381');
  const add = () => engine.addDocument(w1, { workflowId: bk.workflowId, fileName: bk.fileName, source: 'sample', sampleId: bk.key, reading: bk.reading, text: '', readMode: 'saved', readMs: 0 }, 'T', now);
  const first = add();
  const second = add();
  const runsBefore = w1.audit.filter((e) => e.action === 'checks_run' && e.docId === second.id).length;
  assert(!second.heldReasons.includes('duplicate') && first.stage === 'asks_you', 'W1: before any booking neither copy is a duplicate');
  engine.approveDocument(w1, first.id, 'T', now);
  assert(second.heldReasons.includes('duplicate'), 'W1: approving one copy makes the other a duplicate');
  assert(w1.audit.filter((e) => e.action === 'checks_run' && e.docId === second.id).length === runsBefore + 1, 'W1: the re-run is logged for the document whose result changed');
  const tkAudit = w1.audit.filter((e) => e.action === 'checks_run' && e.docId === 'doc-seed-tk-802').length;
  engine.approveDocument(w1, second.id, 'T', now);
  assert(w1.audit.filter((e) => e.action === 'checks_run' && e.docId === 'doc-seed-tk-802').length === tkAudit, 'W1: a waiting document whose result did not change gets no new checks_run');

  // W5: a missing required field blocks the booking
  const w5 = createWorkspace({ id: 'w5x', userName: 'T', now: '2026-12-20T10:00:00.000Z' });
  const blank = engine.addDocument(w5, { workflowId: 'wf-supplier-invoices', fileName: 'x.pdf', source: 'upload', reading: { ...bk.reading, documentDate: null }, text: '', readMode: 'live', readMs: 10 }, 'T', now);
  let refused = null;
  try { engine.approveDocument(w5, blank.id, 'T', now); } catch (e) { refused = e.code; }
  assert(refused === 'missing_required' && blank.stage === 'asks_you' && !w5.ledger.some((l) => l.docId === blank.id), 'W5: approving with a missing required field is refused and books nothing');
  engine.correctField(w5, blank.id, 'documentDate', '2026-12-04', 'T', now);
  engine.approveDocument(w5, blank.id, 'T', now);
  assert(blank.stage === 'booked', 'W5: after the field is filled in the document books');

  // S3/S4 helpers
  const wfCap = createWorkspace({ id: 'caps', userName: 'T', now });
  for (let i = 0; i < 15; i++) engine.createWorkflow(wfCap, { name: `W${i}`, format: 'pdf', ledger: 'exact', approvalLimit: 1 }, 'T', now);
  let tooMany = null;
  try { engine.createWorkflow(wfCap, { name: 'one more', format: 'pdf', ledger: 'exact', approvalLimit: 1 }, 'T', now); } catch (e) { tooMany = e.code; }
  assert(wfCap.workflows.length === 20 && tooMany === 'too_many_workflows', 'S1: a workspace holds at most 20 workflows');
  const fmt = engine.updateWorkflow(wfCap, 'wf-customs', { format: 'xml' }, 'T', now);
  assert(fmt.format === 'xml', 'W7: a workflow format can be changed');
}
waveTests();

schemaTests();
ublTests();
readingTests().then(() => {
console.log(`\n=== RESULTS: ${passed}/${total} TESTS PASSED ===\n`);
if (passed !== total) process.exit(1);
}).catch((e) => { console.log(e); process.exit(1); });
