'use strict';

// EuroFreight demo documents: nine seed documents and five downloadable samples. Each fixture carries the
// reading the agent would give and the document text it came from, so a sample works without an AI key.

const money = (n) => {
  const [i, d] = n.toFixed(2).split('.');
  return `${i.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}.${d}`;
};

const CONF = { supplierName: 'high', documentNumber: 'high', documentDate: 'high', total: 'high', iban: 'high', purchaseOrder: 'high', subtotal: 'high', vatAmount: 'high' };

// Builds a fixture; `lines` prints every value of the reading, in the order a page shows them.
function make(o) {
  const items = o.items || [];
  const amountOf = (desc) => { const it = items.find((x) => x[0] === desc); return it ? it[1] : null; };
  const reading = {
    documentType: o.type, supplierName: o.supplier, supplierVat: o.vat, iban: o.iban,
    documentNumber: o.number, documentDate: o.date, dueDate: o.due, currency: 'EUR', purchaseOrder: o.po || null,
    freightAmount: amountOf('Freight'), fuelSurcharge: amountOf('Fuel surcharge'),
    subtotal: o.subtotal, vatRate: 21, vatAmount: o.vatAmount, total: o.total,
    lines: items.map(([description, amount]) => ({ description, amount })),
    confidence: Object.assign({}, CONF), pages: 1,
  };
  const lines = [o.supplier, `${o.kind} ${o.number}`, `Date: ${o.date}`, `Due date: ${o.due}`, `VAT number: ${o.vat}`, `IBAN: ${o.iban}`, 'Currency: EUR'];
  if (o.po) lines.push(`Purchase order: ${o.po}`);
  for (const t of o.extra || []) lines.push(t);
  for (const [d, a] of items) lines.push(`${d}: EUR ${money(a)}`);
  lines.push(`Subtotal: EUR ${money(o.subtotal)}`, `VAT 21%: EUR ${money(o.vatAmount)}`, `Total: EUR ${money(o.total)}`);
  return {
    key: o.key, role: o.role, workflowId: o.wf, fileName: o.file, mediaType: o.file.endsWith('.xml') ? 'application/xml' : 'application/pdf',
    title: o.title, lines, reading, minutesAgo: o.minutesAgo || 0,
  };
}

const SUPPLIERS = {
  tk: { supplier: 'Customs Rotterdam', vat: 'NL117283939B01', iban: 'NL64INGB0425083617' },
  ml: { supplier: 'Maas Container Lines', vat: 'NL124691341B01', iban: 'NL42RABO0433002934' },
  rp: { supplier: 'Rotterdam Port Services', vat: 'NL133333310B01', iban: 'NL03ABNA0440922251' },
  vw: { supplier: 'Van der Wal Transport', vat: 'NL151851815B01', iban: 'NL73INGB0448841568' },
  sf: { supplier: 'Schiedam Fuel', vat: 'NL164197485B01', iban: 'NL51RABO0456760885' },
  gp: { supplier: 'Groningen Pallet Pool', vat: 'NL177777722B01', iban: 'NL12ABNA0464680202' },
  dt: { supplier: 'Delft Tyre Service', vat: 'NL179012289B01', iban: 'NL82INGB0472599519' },
  vs: { supplier: 'Vlaardingen Storage', vat: 'NL191357959B01', iban: 'NL60RABO0480518836' },
  hf: { supplier: 'Hoek Ferry Line', vat: 'NL202469062B01', iban: 'NL21ABNA0488438153' },
  bk: { supplier: 'Brabant Koeltransport', vat: 'NL220987567B01', iban: 'NL91ABNA0417164300' },
};

const fx9851 = (role, minutesAgo) => make(Object.assign({}, SUPPLIERS.vw, {
  key: 'fx-9851', role, wf: 'wf-freight-bills', file: 'fx-9851.pdf', type: 'freight_bill', kind: 'Freight bill', number: 'FX-9851',
  date: '2026-12-17', due: '2027-01-16', minutesAgo,
  title: { en: 'Freight bill FX-9851', nl: 'Vrachtbrief FX-9851' },
  items: [['Freight', 4500], ['Fuel surcharge', 312.5]], subtotal: 4812.5, vatAmount: 1010.63, total: 5823.13,
}));

const FIXTURES = [
  make(Object.assign({}, SUPPLIERS.hf, {
    key: 'hf-7802', role: 'seed', wf: 'wf-supplier-invoices', file: 'hf-7802.pdf', type: 'supplier_invoice', kind: 'Invoice', number: 'HF-7802',
    date: '2026-12-15', due: '2027-01-14', minutesAgo: 60, title: { en: 'Ferry tickets HF-7802', nl: 'Veerkaartjes HF-7802' },
    items: [['Ferry tickets', 505.79]], subtotal: 505.79, vatAmount: 106.21, total: 612,
  })),
  make(Object.assign({}, SUPPLIERS.vs, {
    key: 'vs-2601', role: 'seed', wf: 'wf-supplier-invoices', file: 'vs-2601.pdf', type: 'supplier_invoice', kind: 'Invoice', number: 'VS-2601',
    date: '2026-12-16', due: '2027-01-15', minutesAgo: 48, title: { en: 'Warehouse rent, January', nl: 'Opslaghuur januari' },
    items: [['Warehouse rent, January', 8057.85]], subtotal: 8057.85, vatAmount: 1692.15, total: 9750,
  })),
  make(Object.assign({}, SUPPLIERS.dt, {
    key: 'dt-2231', role: 'seed', wf: 'wf-supplier-invoices', file: 'dt-2231.pdf', type: 'supplier_invoice', kind: 'Invoice', number: 'DT-2231',
    date: '2026-12-16', due: '2027-01-15', minutesAgo: 35, title: { en: 'Workshop invoice DT-2231', nl: 'Werkplaatsfactuur DT-2231' },
    items: [['Workshop labour and tyres', 924.71]], subtotal: 924.71, vatAmount: 194.19, total: 1118.9,
  })),
  make(Object.assign({}, SUPPLIERS.gp, {
    key: 'gp-917', role: 'seed', wf: 'wf-supplier-invoices', file: 'gp-917.pdf', type: 'supplier_invoice', kind: 'Invoice', number: 'GP-917',
    date: '2026-12-17', due: '2027-01-16', minutesAgo: 27, title: { en: 'Pallet invoice GP-917', nl: 'Palletfactuur GP-917' },
    items: [['Pallet hire', 401.98]], subtotal: 401.98, vatAmount: 84.42, total: 486.4,
  })),
  make(Object.assign({}, SUPPLIERS.sf, {
    key: 'schiedam-fuel', role: 'seed', wf: 'wf-supplier-invoices', file: 'schiedam-fuel.pdf', type: 'fuel_card_statement', kind: 'Fuel card statement', number: '12/2026',
    date: '2026-12-18', due: '2027-01-17', minutesAgo: 20, title: { en: 'Fuel card statement 12/2026', nl: 'Tankpasoverzicht 12/2026' },
    items: [['Fuel purchases, December', 2811.71]], subtotal: 2811.71, vatAmount: 590.46, total: 3402.17,
  })),
  fx9851('seed', 12),
  make(Object.assign({}, SUPPLIERS.rp, {
    key: '22-0433', role: 'seed', wf: 'wf-ubl-invoices', file: '22-0433.xml', type: 'supplier_invoice', kind: 'Terminal invoice', number: '22-0433',
    date: '2026-12-17', due: '2027-01-16', minutesAgo: 9, title: { en: 'Terminal invoice 22-0433', nl: 'Terminalfactuur 22-0433' },
    items: [['Terminal handling', 1619.83]], subtotal: 1619.83, vatAmount: 340.17, total: 1960,
  })),
  make(Object.assign({}, SUPPLIERS.ml, {
    key: 'ml-55190', role: 'seed', wf: 'wf-freight-bills', file: 'ml-55190.pdf', type: 'freight_bill', kind: 'Bill of lading', number: 'ML-55190',
    date: '2026-12-18', due: '2027-01-17', po: '4500-1290', minutesAgo: 6, title: { en: 'Bill of lading ML-55190', nl: 'Cognossement ML-55190' },
    items: [['Container transport', 6049.59]], subtotal: 6049.59, vatAmount: 1270.41, total: 7320,
  })),
  make(Object.assign({}, SUPPLIERS.tk, {
    key: 'tk-802', role: 'seed', wf: 'wf-customs', file: 'tk-802.pdf', type: 'customs_document', kind: 'Customs ticket', number: 'TK-802',
    date: '2026-12-19', due: '2026-12-26', minutesAgo: 2, title: { en: 'Customs ticket TK-802', nl: 'Douaneticket TK-802' },
    items: [['Import duties', 15074.38]], subtotal: 15074.38, vatAmount: 3165.62, total: 18240,
  })),

  make(Object.assign({}, SUPPLIERS.vw, {
    key: 'fx-9902', role: 'sample', wf: 'wf-freight-bills', file: 'fx-9902.pdf', type: 'freight_bill', kind: 'Freight bill', number: 'FX-9902',
    date: '2026-12-18', due: '2027-01-17', po: '4500-1388', title: { en: 'Freight bill FX-9902', nl: 'Vrachtbrief FX-9902' },
    items: [['Freight', 3800], ['Fuel surcharge', 320]], subtotal: 4120, vatAmount: 865.2, total: 4985.2,
  })),
  make(Object.assign({}, SUPPLIERS.bk, {
    key: 'bk-3381', role: 'sample', wf: 'wf-freight-bills', file: 'bk-3381.pdf', type: 'freight_bill', kind: 'Invoice', number: 'BK-3381',
    date: '2026-12-04', due: '2027-01-03', po: '4500-1207', title: { en: 'Invoice BK-3381', nl: 'Factuur BK-3381' },
    extra: ['Chilled transport Venlo to Rotterdam on 2 December 2026, 26 pallets at 2 °C.', 'Delivered on 3 December at 06:15 and signed for at the cold store. CMR 0101347 attached.'],
    items: [['Freight', 1520], ['Temperature log', 45], ['Fuel surcharge', 208.4]], subtotal: 1773.4, vatAmount: 372.41, total: 2145.81,
  })),
  make(Object.assign({}, SUPPLIERS.tk, {
    key: 'tk-815', role: 'sample', wf: 'wf-customs', file: 'tk-815.pdf', type: 'customs_document', kind: 'Customs ticket', number: 'TK-815',
    date: '2026-12-19', due: '2026-12-26', title: { en: 'Customs ticket TK-815', nl: 'Douaneticket TK-815' },
    extra: ['VAT base (customs value 4,800.00 + duties 9,600.00): EUR 14,400.00'],
    items: [['Import duties', 9600]], subtotal: 9600, vatAmount: 3024, total: 12624,
  })),
  fx9851('sample', 0),
  make(Object.assign({}, SUPPLIERS.rp, {
    key: 'rps-22-0451', role: 'sample', wf: 'wf-ubl-invoices', file: 'rps-22-0451.xml', type: 'supplier_invoice', kind: 'Invoice', number: '22-0451',
    date: '2026-12-19', due: '2027-01-18', title: { en: 'Terminal invoice 22-0451', nl: 'Terminalfactuur 22-0451' },
    items: [['Terminal handling', 1850]], subtotal: 1850, vatAmount: 388.5, total: 2238.5,
  })),
];

const SAMPLES = FIXTURES.filter((f) => f.role === 'sample');
const getSample = (key) => SAMPLES.find((f) => f.key === key);
const fixtureText = (f) => f.lines.join('\n');

module.exports = { FIXTURES, SAMPLES, getSample, fixtureText };
