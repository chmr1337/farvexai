// Generates the five demo sample files in public/demo/samples from api/_lib/demo/fixtures.js.
// Run: node scripts/make-demo-samples.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import fixturesModule from '../api/_lib/demo/fixtures.js';

const { SAMPLES } = fixturesModule;
const out = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'demo', 'samples');
mkdirSync(out, { recursive: true });

async function writePdf(f) {
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([595.28, 841.89]);
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const ink = rgb(0.1, 0.1, 0.12);
  let y = 780;
  page.drawText(f.reading.supplierName, { x: 56, y, size: 20, font: bold, color: ink });
  y -= 36;
  for (const line of f.lines.slice(1)) {
    page.drawText(line.replace(/[^\x20-\x7e\xa0-\xff]/g, '?'), { x: 56, y, size: 11, font, color: ink });
    y -= 20;
  }
  pdf.setTitle(`${f.title.en} - ${f.reading.supplierName}`);
  writeFileSync(join(out, f.fileName), await pdf.save());
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const amt = (n) => n.toFixed(2);

function ubl(f) {
  const r = f.reading;
  const items = r.lines.map((l, i) => `  <cac:InvoiceLine>
    <cbc:ID>${i + 1}</cbc:ID>
    <cbc:LineExtensionAmount currencyID="${r.currency}">${amt(l.amount)}</cbc:LineExtensionAmount>
    <cac:Item><cbc:Name>${esc(l.description)}</cbc:Name></cac:Item>
  </cac:InvoiceLine>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<Invoice xmlns="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2" xmlns:cac="urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2" xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2">
  <cbc:UBLVersionID>2.1</cbc:UBLVersionID>
  <cbc:ID>${esc(r.documentNumber)}</cbc:ID>
  <cbc:IssueDate>${r.documentDate}</cbc:IssueDate>
  <cbc:DueDate>${r.dueDate}</cbc:DueDate>
  <cbc:InvoiceTypeCode>380</cbc:InvoiceTypeCode>
  <cbc:DocumentCurrencyCode>${r.currency}</cbc:DocumentCurrencyCode>
${r.purchaseOrder ? `  <cac:OrderReference><cbc:ID>${esc(r.purchaseOrder)}</cbc:ID></cac:OrderReference>\n` : ''}  <cac:AccountingSupplierParty>
    <cac:Party>
      <cac:PartyName><cbc:Name>${esc(r.supplierName)}</cbc:Name></cac:PartyName>
      <cac:PartyTaxScheme>
        <cbc:CompanyID>${esc(r.supplierVat)}</cbc:CompanyID>
        <cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme>
      </cac:PartyTaxScheme>
    </cac:Party>
  </cac:AccountingSupplierParty>
  <cac:AccountingCustomerParty>
    <cac:Party><cac:PartyName><cbc:Name>EuroFreight Logistics B.V.</cbc:Name></cac:PartyName></cac:Party>
  </cac:AccountingCustomerParty>
  <cac:PaymentMeans>
    <cbc:PaymentMeansCode>30</cbc:PaymentMeansCode>
    <cac:PayeeFinancialAccount><cbc:ID>${esc(r.iban)}</cbc:ID></cac:PayeeFinancialAccount>
  </cac:PaymentMeans>
  <cac:TaxTotal>
    <cbc:TaxAmount currencyID="${r.currency}">${amt(r.vatAmount)}</cbc:TaxAmount>
    <cac:TaxSubtotal>
      <cbc:TaxableAmount currencyID="${r.currency}">${amt(r.subtotal)}</cbc:TaxableAmount>
      <cbc:TaxAmount currencyID="${r.currency}">${amt(r.vatAmount)}</cbc:TaxAmount>
      <cac:TaxCategory>
        <cbc:ID>S</cbc:ID>
        <cbc:Percent>${r.vatRate}</cbc:Percent>
        <cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme>
      </cac:TaxCategory>
    </cac:TaxSubtotal>
  </cac:TaxTotal>
  <cac:LegalMonetaryTotal>
    <cbc:LineExtensionAmount currencyID="${r.currency}">${amt(r.subtotal)}</cbc:LineExtensionAmount>
    <cbc:TaxExclusiveAmount currencyID="${r.currency}">${amt(r.subtotal)}</cbc:TaxExclusiveAmount>
    <cbc:TaxInclusiveAmount currencyID="${r.currency}">${amt(r.total)}</cbc:TaxInclusiveAmount>
    <cbc:PayableAmount currencyID="${r.currency}">${amt(r.total)}</cbc:PayableAmount>
  </cac:LegalMonetaryTotal>
${items}
</Invoice>
`;
}

for (const f of SAMPLES) {
  if (f.fileName.endsWith('.xml')) writeFileSync(join(out, f.fileName), ubl(f));
  else await writePdf(f);
  console.log('wrote', f.fileName);
}
