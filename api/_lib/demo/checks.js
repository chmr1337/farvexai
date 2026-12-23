'use strict';

// Plain rule checks over one reading. Every check is deterministic and never throws on bad model output.

const NL_VAT_RATES = [0, 9, 21];

const isNum = (x) => typeof x === 'number' && Number.isFinite(x);
const isText = (x) => typeof x === 'string' && x.trim() !== '';
const round1 = (x) => Math.round(x * 10) / 10;

function ibanValid(iban) {
  if (typeof iban !== 'string') return false;
  const s = iban.replace(/\s+/g, '').toUpperCase();
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(s)) return false;
  const rearranged = s.slice(4) + s.slice(0, 4);
  let remainder = 0;
  for (const ch of rearranged) {
    const digits = ch >= 'A' ? String(ch.charCodeAt(0) - 55) : ch;
    for (const d of digits) remainder = (remainder * 10 + Number(d)) % 97;
  }
  return remainder === 1;
}

const normName = (s) => String(s).trim().toLowerCase();
const normNumber = (s) => String(s).replace(/[^a-z0-9]/gi, '').toLowerCase();

function result(id, ok, params, skipped) {
  return { id, ok, skipped: Boolean(skipped), params: params || {} };
}
const skip = (id) => result(id, true, {}, true);

function runChecks(reading, ctx) {
  const r = reading || {};
  const { ws, workflow, docId } = ctx;
  const conf = r.confidence || {};
  const out = [];

  // required
  const required = { supplierName: isText(r.supplierName), documentNumber: isText(r.documentNumber), documentDate: isText(r.documentDate), total: isNum(r.total) };
  const missing = Object.keys(required).filter((k) => !required[k]);
  out.push(result('required', missing.length === 0, { missing: missing.join(', ') }));

  // sums
  if (isNum(r.subtotal) && isNum(r.vatAmount) && isNum(r.total)) {
    out.push(result('sums', Math.abs(r.subtotal + r.vatAmount - r.total) <= 0.01, { subtotal: r.subtotal, vat: r.vatAmount, total: r.total }));
  } else out.push(skip('sums'));

  // vat_rate
  out.push(isNum(r.vatRate) ? result('vat_rate', NL_VAT_RATES.includes(r.vatRate), { rate: r.vatRate }) : skip('vat_rate'));

  // iban
  out.push(isText(r.iban) ? result('iban', ibanValid(r.iban), { iban: r.iban }) : skip('iban'));

  // duplicate
  let earlier = null;
  const dupNum = isText(r.documentNumber) ? normNumber(r.documentNumber) : '';
  if (isText(r.supplierName) && dupNum !== '') {
    const name = normName(r.supplierName);
    const num = dupNum;
    earlier = (ws.documents || []).find((d) => d.id !== docId && d.stage === 'booked' && d.reading
      && isText(d.reading.supplierName) && isText(d.reading.documentNumber)
      && normName(d.reading.supplierName) === name && normNumber(d.reading.documentNumber) === num) || null;
  }
  out.push(result('duplicate', !earlier, earlier ? { entryId: earlier.entryId || '' } : {}));

  // purchase_order
  if (isText(r.purchaseOrder)) {
    const po = (ws.purchaseOrders || []).find((p) => p.status === 'open' && normNumber(p.number) === normNumber(r.purchaseOrder));
    if (!po) out.push(result('purchase_order', false, { po: r.purchaseOrder }));
    else if (!isNum(r.subtotal)) out.push(result('purchase_order', false, { po: po.number, expected: po.amount, actual: 'n/a' }));
    else if (!(po.amount > 0) || Math.abs(po.amount - r.subtotal) / po.amount > 0.02) out.push(result('purchase_order', false, { po: po.number, expected: po.amount, actual: r.subtotal }));
    else out.push(result('purchase_order', true, { po: po.number }));
  } else out.push(skip('purchase_order'));

  // contract
  const contract = isText(r.supplierName) ? (ws.contracts || []).find((c) => normName(c.supplier) === normName(r.supplierName)) : null;
  if (contract && isNum(r.freightAmount) && isNum(r.fuelSurcharge) && r.freightAmount !== 0) {
    const pct = round1((r.fuelSurcharge / r.freightAmount) * 100);
    out.push(result('contract', pct <= contract.fuelSurchargeCap, { pct, cap: contract.fuelSurchargeCap }));
  } else out.push(skip('contract'));

  // limit
  out.push(isNum(r.total) ? result('limit', r.total <= workflow.approvalLimit, { total: r.total, limit: workflow.approvalLimit }) : skip('limit'));

  // confidence
  const low = ['supplierName', 'documentNumber', 'documentDate', 'total'].filter((k) => conf[k] === 'low');
  out.push(result('confidence', low.length === 0, { fields: low.join(', ') }));

  return out;
}

module.exports = { ibanValid, runChecks, NL_VAT_RATES };
