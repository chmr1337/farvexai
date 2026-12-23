'use strict';

// Document lifecycle and workflow actions. Every function mutates the workspace in place,
// appends audit events and throws EngineError(code) when an action is refused.

const crypto = require('crypto');
const { runChecks } = require('./checks.js');
const { bookDocument } = require('./ledger.js');
const { appendEvent } = require('./auditChain.js');

const MAX_DOCUMENTS = 60;
const MAX_TEXT = 6000;
const MAX_LINES = 50;
const MAX_REASON = 200;
const MAX_LIMIT = 10000000;
const MAX_WORKFLOWS = 20;
const MAX_CORRECTIONS = 20;
const MAX_STR = 200;
const SOURCES = ['seed', 'sample', 'upload'];
const READ_MODES = ['live', 'saved', 'ubl'];
const AGENT = 'Farvex agent';

const DOC_TYPES = ['freight_bill', 'supplier_invoice', 'customs_document', 'fuel_card_statement', 'other'];
const FORMATS = ['pdf', 'scan', 'xml', 'csv'];
const LEDGERS = ['exact', 'sap', 'afas'];
const STATUSES = ['live', 'scoping', 'paused'];
const CONF_KEYS = ['supplierName', 'documentNumber', 'documentDate', 'total', 'iban', 'purchaseOrder', 'subtotal', 'vatAmount'];
const TEXT_FIELDS = ['supplierName', 'supplierVat', 'iban', 'documentNumber', 'currency', 'purchaseOrder'];
const DATE_FIELDS = ['documentDate', 'dueDate'];
const NUM_FIELDS = ['freightAmount', 'fuelSurcharge', 'subtotal', 'vatRate', 'vatAmount', 'total'];
const EDITABLE = TEXT_FIELDS.concat(DATE_FIELDS, NUM_FIELDS, ['pages']);

class EngineError extends Error {
  constructor(code) {
    super(code);
    this.name = 'EngineError';
    this.code = code;
  }
}

const hex = (prefix) => `${prefix}-${crypto.randomBytes(4).toString('hex')}`;
const isNum = (x) => typeof x === 'number' && Number.isFinite(x);
const num = (x) => (isNum(x) ? x : null);
const str = (x) => (typeof x === 'string' && x.trim() !== '' ? x.trim().slice(0, MAX_STR) : null);
const isDate = (x) => {
  if (typeof x !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(x)) return false;
  const d = new Date(`${x}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === x;
};
const date = (x) => {
  const s = str(x);
  return s !== null && isDate(s) ? s : null;
};

function normalizeReading(raw) {
  const r = raw && typeof raw === 'object' ? raw : {};
  const conf = r.confidence && typeof r.confidence === 'object' ? r.confidence : {};
  const confidence = {};
  for (const k of CONF_KEYS) confidence[k] = ['high', 'medium', 'low'].includes(conf[k]) ? conf[k] : 'low';
  const lines = (Array.isArray(r.lines) ? r.lines : []).slice(0, MAX_LINES).map((l) => {
    const o = l && typeof l === 'object' ? l : {};
    return { description: typeof o.description === 'string' ? o.description.slice(0, MAX_STR) : '', amount: num(o.amount) };
  });
  const pages = isNum(r.pages) ? Math.max(1, Math.floor(r.pages)) : 1;
  return {
    documentType: DOC_TYPES.includes(r.documentType) ? r.documentType : 'other',
    supplierName: str(r.supplierName), supplierVat: str(r.supplierVat), iban: str(r.iban),
    documentNumber: str(r.documentNumber), documentDate: date(r.documentDate), dueDate: date(r.dueDate),
    currency: str(r.currency), purchaseOrder: str(r.purchaseOrder),
    freightAmount: num(r.freightAmount), fuelSurcharge: num(r.fuelSurcharge),
    subtotal: num(r.subtotal), vatRate: num(r.vatRate), vatAmount: num(r.vatAmount), total: num(r.total),
    lines, confidence, pages,
  };
}

function findDoc(ws, docId) {
  const doc = (ws.documents || []).find((d) => d.id === docId);
  if (!doc) throw new EngineError('unknown_document');
  return doc;
}

function waiting(ws, docId) {
  const doc = findDoc(ws, docId);
  if (doc.stage !== 'asks_you') throw new EngineError('not_waiting');
  return doc;
}

function findWorkflow(ws, id) {
  const wf = (ws.workflows || []).find((w) => w.id === id);
  if (!wf) throw new EngineError('unknown_workflow');
  return wf;
}

// Failed check ids, plus 'workflow_not_live' when the workflow is not live.
function evaluate(ws, doc) {
  const workflow = findWorkflow(ws, doc.workflowId);
  doc.checks = runChecks(doc.reading, { ws, workflow, docId: doc.id });
  const failed = doc.checks.filter((c) => !c.ok).map((c) => c.id);
  doc.heldReasons = workflow.status === 'live' ? failed : failed.concat('workflow_not_live');
  return failed;
}

// After a booking, a document still waiting may now be a duplicate (or stop being one): run its checks again and
// log the run only when the failed checks changed.
function reevaluateWaiting(ws, exceptId, now) {
  for (const d of ws.documents || []) {
    if (d.id === exceptId || d.stage !== 'asks_you') continue;
    const before = (d.checks || []).filter((c) => !c.ok).map((c) => c.id).join(',');
    const failed = evaluate(ws, d);
    if (failed.join(',') !== before) {
      appendEvent(ws, { actor: AGENT, action: 'checks_run', docId: d.id, workflowId: d.workflowId, details: { failed } }, now);
    }
  }
}

function addDocument(ws, input, actorName, now) {
  const { workflowId, fileName, source, sampleId = null, reading, text, readMode, readMs } = input;
  findWorkflow(ws, workflowId);
  if (!SOURCES.includes(source) || !READ_MODES.includes(readMode)) throw new EngineError('bad_input');
  if (!Array.isArray(ws.documents)) ws.documents = [];
  if (ws.documents.length >= MAX_DOCUMENTS) throw new EngineError('workspace_full');
  const doc = {
    id: hex('doc'), workflowId, fileName: String(fileName || ''), source, sampleId, receivedAt: now,
    readMs: isNum(readMs) ? readMs : 0, readMode, reading: normalizeReading(reading),
    text: String(text || '').slice(0, MAX_TEXT), checks: [], heldReasons: [],
    stage: 'asks_you', entryId: null, approvedBy: null, rejectedBy: null, rejectReason: null,
    corrections: [], questions: [],
  };
  ws.documents.unshift(doc);
  appendEvent(ws, { actor: actorName, action: 'document_received', docId: doc.id, workflowId, details: { fileName: doc.fileName, source } }, now);
  appendEvent(ws, { actor: AGENT, action: 'document_read', docId: doc.id, workflowId, details: { readMode, documentType: doc.reading.documentType } }, now);
  const failed = evaluate(ws, doc);
  appendEvent(ws, { actor: AGENT, action: 'checks_run', docId: doc.id, workflowId, details: { failed } }, now);
  if (doc.heldReasons.length === 0) {
    const entry = bookDocument(ws, doc, null, now);
    appendEvent(ws, { actor: 'Rules', action: 'booked', docId: doc.id, workflowId, details: { entryId: entry.id } }, now);
    reevaluateWaiting(ws, doc.id, now);
  } else {
    appendEvent(ws, { actor: AGENT, action: 'held', docId: doc.id, workflowId, details: { reasons: doc.heldReasons } }, now);
  }
  ws.updatedAt = now;
  return doc;
}

function approveDocument(ws, docId, userName, now) {
  const doc = waiting(ws, docId);
  // A blank entry must not be booked: the missing fields come first.
  if ((doc.checks || []).some((c) => c.id === 'required' && !c.ok)) throw new EngineError('missing_required');
  appendEvent(ws, { actor: userName, action: 'approved', docId, workflowId: doc.workflowId, details: {} }, now);
  const entry = bookDocument(ws, doc, userName, now);
  appendEvent(ws, { actor: userName, action: 'booked', docId, workflowId: doc.workflowId, details: { entryId: entry.id } }, now);
  reevaluateWaiting(ws, docId, now);
  ws.updatedAt = now;
  return entry;
}

function rejectDocument(ws, docId, userName, reason, now) {
  const doc = waiting(ws, docId);
  const text = String(reason || '').trim().slice(0, MAX_REASON);
  doc.stage = 'rejected';
  doc.rejectedBy = userName;
  doc.rejectReason = text;
  appendEvent(ws, { actor: userName, action: 'rejected', docId, workflowId: doc.workflowId, details: { reason: text } }, now);
  ws.updatedAt = now;
  return doc;
}

// Accepts 1.234,56 and 1,234.56 (the last separator is the decimal one), a single separator
// followed by exactly three digits is thousands ('1.250' = 1250), anything malformed is null.
function parseNumber(value) {
  const s0 = value.replace(/[\s€$]/g, '');
  const m = /^(-?)([\d.,]+)$/.exec(s0);
  if (!m || !/\d/.test(m[2])) return null;
  const sign = m[1] ? -1 : 1;
  const s = m[2];
  const dots = s.split('.').length - 1;
  const commas = s.split(',').length - 1;
  let out;
  if (dots && commas) {
    const dec = s.lastIndexOf('.') > s.lastIndexOf(',') ? '.' : ',';
    const thou = dec === '.' ? ',' : '.';
    const [intPart, fracPart, ...extra] = s.split(dec);
    if (extra.length || !/^\d+$/.test(fracPart)) return null;
    const thouRe = thou === '.' ? /^\d{1,3}(\.\d{3})+$/ : /^\d{1,3}(,\d{3})+$/;
    if (!thouRe.test(intPart)) return null;
    out = `${intPart.split(thou).join('')}.${fracPart}`;
  } else if (dots || commas) {
    const sep = dots ? '.' : ',';
    const n = dots || commas;
    const esc = `\\${sep}`;
    const thouRe = new RegExp(`^[1-9]\\d{0,2}(${esc}\\d{3})+$`);
    const decRe = new RegExp(`^\\d+${esc}\\d+$`);
    if (thouRe.test(s)) out = s.split(sep).join('');
    else if (n === 1 && decRe.test(s)) out = s.replace(sep, '.');
    else return null;
  } else {
    out = s;
  }
  const n = Number(out);
  return Number.isFinite(n) ? sign * n : null;
}

function correctField(ws, docId, field, value, userName, now) {
  const doc = waiting(ws, docId);
  if (!EDITABLE.includes(field)) throw new EngineError('bad_field');
  if (doc.corrections.length >= MAX_CORRECTIONS) throw new EngineError('too_many_corrections');
  if (typeof value !== 'string') throw new EngineError('bad_value');
  let next;
  if (field === 'pages') {
    next = /^\s*\d+\s*$/.test(value) ? Number(value) : 0;
    if (!(next >= 1)) throw new EngineError('bad_value');
  } else if (NUM_FIELDS.includes(field)) {
    next = parseNumber(value);
    if (next === null) throw new EngineError('bad_value');
  } else if (DATE_FIELDS.includes(field)) {
    next = str(value);
    if (next === null || !isDate(next)) throw new EngineError('bad_value');
  } else {
    if (value.trim().length > MAX_STR) throw new EngineError('bad_value');
    next = str(value);
  }
  const from = doc.reading[field] === undefined ? null : doc.reading[field];
  doc.reading[field] = next;
  if (CONF_KEYS.includes(field)) doc.reading.confidence[field] = 'high';
  doc.corrections.push({ field, from, to: next, by: userName, at: now });
  evaluate(ws, doc);
  appendEvent(ws, { actor: userName, action: 'corrected', docId, workflowId: doc.workflowId, details: { field, from, to: next } }, now);
  ws.updatedAt = now;
  return doc;
}

function cleanName(name) {
  const s = typeof name === 'string' ? name.trim() : '';
  if (s.length < 1 || s.length > 60) throw new EngineError('bad_input');
  return s;
}
function cleanLimit(v) {
  if (!isNum(v) || v < 0 || v > MAX_LIMIT) throw new EngineError('bad_input');
  return v;
}
function cleanEnum(v, list) {
  if (!list.includes(v)) throw new EngineError('bad_input');
  return v;
}

function createWorkflow(ws, input, userName, now) {
  const { name, format, ledger, approvalLimit } = input || {};
  const n = cleanName(name);
  if (ws.workflows.length >= MAX_WORKFLOWS) throw new EngineError('too_many_workflows');
  const wf = {
    id: hex('wf'), name: { en: n, nl: n }, format: cleanEnum(format, FORMATS), ledger: cleanEnum(ledger, LEDGERS),
    approvalLimit: cleanLimit(approvalLimit), status: 'scoping', baseMonthly: null, createdAt: now,
  };
  ws.workflows.push(wf);
  appendEvent(ws, { actor: userName, action: 'workflow_created', workflowId: wf.id, details: { name: n, format: wf.format, ledger: wf.ledger, approvalLimit: wf.approvalLimit } }, now);
  ws.updatedAt = now;
  return wf;
}

function updateWorkflow(ws, id, patch, userName, now) {
  const wf = findWorkflow(ws, id);
  const p = patch && typeof patch === 'object' ? patch : {};
  const next = {};
  if ('name' in p) { const n = cleanName(p.name); next.name = { en: n, nl: n }; }
  if ('approvalLimit' in p) next.approvalLimit = cleanLimit(p.approvalLimit);
  if ('status' in p) next.status = cleanEnum(p.status, STATUSES);
  if ('ledger' in p) next.ledger = cleanEnum(p.ledger, LEDGERS);
  if ('format' in p) next.format = cleanEnum(p.format, FORMATS);
  const changed = Object.keys(next).filter((k) => JSON.stringify(next[k]) !== JSON.stringify(wf[k]));
  if (changed.length === 0) return wf;
  for (const k of changed) wf[k] = next[k];
  appendEvent(ws, { actor: userName, action: 'workflow_updated', workflowId: id, details: { changed } }, now);
  if (changed.includes('status') || changed.includes('approvalLimit')) {
    for (const d of ws.documents || []) if (d.workflowId === id && d.stage === 'asks_you') evaluate(ws, d);
  }
  ws.updatedAt = now;
  return wf;
}

function monthlyCount(ws, workflowId, now) {
  const wf = findWorkflow(ws, workflowId);
  const month = String(now).slice(0, 7);
  const own = (ws.documents || []).filter((d) => d.workflowId === workflowId && d.source !== 'seed' && String(d.receivedAt).slice(0, 7) === month).length;
  if (wf.baseMonthly === null || wf.baseMonthly === undefined) return own === 0 ? null : own;
  return wf.baseMonthly + own;
}

function waitingCount(ws) {
  return (ws.documents || []).filter((d) => d.stage === 'asks_you').length;
}

module.exports = {
  EngineError, normalizeReading, addDocument, approveDocument, rejectDocument, correctField,
  createWorkflow, updateWorkflow, monthlyCount, waitingCount,
};
