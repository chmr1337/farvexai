'use strict';

// The EuroFreight starting workspace: five workflows, nine processed documents, one waiting.

const { FIXTURES, fixtureText } = require('./fixtures.js');
const { addDocument } = require('./engine.js');
const { appendEvent } = require('./auditChain.js');

const WORKFLOWS = [
  ['wf-supplier-invoices', 'Supplier invoices', 'Leveranciersfacturen', 'pdf', 'exact', 900, 'live'],
  ['wf-freight-bills', 'Freight bills', 'Vrachtbrieven', 'scan', 'sap', 1200, 'live'],
  ['wf-ubl-invoices', 'UBL invoices', 'UBL-facturen', 'xml', 'afas', 640, 'live'],
  ['wf-customs', 'Customs annexes', 'Douanebijlagen', 'pdf', 'sap', 310, 'live'],
  ['wf-fuel-cards', 'Fuel card statements', 'Tankpasoverzichten', 'csv', 'exact', null, 'scoping'],
];
const WORKFLOW_IDS = WORKFLOWS.map((w) => w[0]);

const minus = (now, minutes) => new Date(Date.parse(now) - minutes * 60000).toISOString();

function createWorkspace({ id, userName, now }) {
  const ws = {
    id, version: 1, company: 'EuroFreight Logistics B.V.', userName, createdAt: now, updatedAt: now, liveReads: 0, nextEntryNumber: 1201,
    workflows: WORKFLOWS.map(([wid, en, nl, format, ledger, baseMonthly, status]) => ({
      id: wid, name: { en, nl }, format, ledger, approvalLimit: 10000, status, baseMonthly, createdAt: now,
    })),
    documents: [],
    purchaseOrders: [
      { number: '4500-1207', supplier: 'Brabant Koeltransport', amount: 1773.4, status: 'open' },
      { number: '4500-1388', supplier: 'Van der Wal Transport', amount: 4120, status: 'open' },
      { number: '4500-1290', supplier: 'Maas Container Lines', amount: 6049.59, status: 'open' },
    ],
    contracts: [
      { supplier: 'Brabant Koeltransport', fuelSurchargeCap: 9.5 },
      { supplier: 'Van der Wal Transport', fuelSurchargeCap: 10 },
      { supplier: 'Maas Container Lines', fuelSurchargeCap: 11 },
    ],
    ledger: [],
    audit: [],
  };
  appendEvent(ws, { actor: userName, action: 'workspace_created', details: {} }, minus(now, 120));
  const seeds = FIXTURES.filter((f) => f.role === 'seed').sort((a, b) => b.minutesAgo - a.minutesAgo);
  const ids = new Map();
  seeds.forEach((f, i) => {
    const isXml = f.fileName.endsWith('.xml');
    const doc = addDocument(ws, {
      workflowId: f.workflowId, fileName: f.fileName, source: 'seed', sampleId: null, reading: f.reading,
      text: fixtureText(f), readMode: isXml ? 'ubl' : 'saved', readMs: isXml ? 0 : 3000 + ((i * 677) % 3000),
    }, 'Farvex agent', minus(now, f.minutesAgo));
    ids.set(doc.id, `doc-seed-${f.key}`);
  });
  // Document ids are random; swap in fixed ones and rebuild the audit chain so a given `now` gives identical JSON.
  const events = ws.audit;
  ws.audit = [];
  for (const d of ws.documents) d.id = ids.get(d.id);
  for (const e of ws.ledger) e.docId = ids.get(e.docId);
  for (const e of events) {
    appendEvent(ws, { actor: e.actor, action: e.action, docId: e.docId ? ids.get(e.docId) : null, workflowId: e.workflowId, details: e.details }, e.at);
  }
  ws.createdAt = now;
  ws.updatedAt = now;
  return ws;
}

module.exports = { WORKFLOW_IDS, createWorkspace };
