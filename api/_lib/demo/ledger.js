'use strict';

// Demo ledger: maps a document type to an account and books approved documents.

const ACCOUNTS = {
  '4000': { en: 'Purchases', nl: 'Inkopen' },
  '4010': { en: 'Freight costs', nl: 'Vrachtkosten' },
  '1600': { en: 'Customs duties payable', nl: 'Af te dragen douanerechten' },
  '4210': { en: 'Fuel', nl: 'Brandstof' },
  '4999': { en: 'Other costs', nl: 'Overige kosten' },
};

const BY_TYPE = {
  supplier_invoice: '4000',
  freight_bill: '4010',
  customs_document: '1600',
  fuel_card_statement: '4210',
  other: '4999',
};

const isNum = (x) => typeof x === 'number' && Number.isFinite(x);
const cents = (x) => Math.round(x * 100) / 100;

function accountFor(type) {
  return BY_TYPE[type] || '4999';
}

function bookDocument(ws, doc, approvedBy, now) {
  const r = doc.reading || {};
  const workflow = (ws.workflows || []).find((w) => w.id === doc.workflowId);
  let total = isNum(r.total) ? r.total : null;
  let vat = isNum(r.vatAmount) ? r.vatAmount : null;
  let net = isNum(r.subtotal) ? r.subtotal : null;
  // Fill the one missing figure so net + vat = total whenever two are known.
  if (net !== null && total !== null && vat === null) vat = cents(total - net);
  else if (net !== null && vat !== null && total === null) total = cents(net + vat);
  else if (net === null && total !== null) net = cents(total - (vat === null ? 0 : vat));
  if (vat === null) vat = 0;
  if (total === null) total = net === null ? 0 : net;
  if (net === null) net = total;
  const entryNumber = ws.nextEntryNumber;
  const entry = {
    id: `entry-${entryNumber}`,
    entryNumber,
    journal: 70,
    ledger: workflow ? workflow.ledger : 'exact',
    date: r.documentDate || String(now).slice(0, 10),
    supplier: r.supplierName || '',
    documentNumber: r.documentNumber || '',
    docId: doc.id,
    account: accountFor(r.documentType),
    net,
    vat,
    total,
    currency: r.currency || 'EUR',
    approvedBy: approvedBy || null,
    bookedAt: now,
  };
  ws.ledger.unshift(entry);
  ws.nextEntryNumber = entryNumber + 1;
  doc.stage = 'booked';
  doc.entryId = entry.id;
  doc.approvedBy = approvedBy || null;
  return entry;
}

module.exports = { ACCOUNTS, accountFor, bookDocument };
