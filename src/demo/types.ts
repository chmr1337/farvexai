// The shapes shared between /api/demo (api/_lib/demo/*) and the demo pages.

export type DocumentType = 'freight_bill' | 'supplier_invoice' | 'customs_document' | 'fuel_card_statement' | 'other';
export type Confidence = 'high' | 'medium' | 'low';
export type Ledger = 'exact' | 'sap' | 'afas';
export type Format = 'pdf' | 'scan' | 'xml' | 'csv';

export interface Reading {
  documentType: DocumentType;
  supplierName: string | null;
  supplierVat: string | null;
  iban: string | null;
  documentNumber: string | null;
  documentDate: string | null; // YYYY-MM-DD
  dueDate: string | null;
  currency: string | null;
  purchaseOrder: string | null;
  freightAmount: number | null;
  fuelSurcharge: number | null;
  subtotal: number | null;
  vatRate: number | null;
  vatAmount: number | null;
  total: number | null;
  lines: { description: string; amount: number | null }[];
  confidence: {
    supplierName: Confidence;
    documentNumber: Confidence;
    documentDate: Confidence;
    total: Confidence;
    iban: Confidence;
    purchaseOrder: Confidence;
    subtotal: Confidence;
    vatAmount: Confidence;
  };
  pages: number;
}

export type CheckId =
  | 'required'
  | 'sums'
  | 'vat_rate'
  | 'iban'
  | 'duplicate'
  | 'purchase_order'
  | 'contract'
  | 'limit'
  | 'confidence';

export interface Check {
  id: CheckId;
  ok: boolean;
  skipped: boolean;
  params: Record<string, string | number>;
}

export interface Workflow {
  id: string;
  name: { en: string; nl: string };
  format: Format;
  ledger: Ledger;
  approvalLimit: number;
  status: 'live' | 'scoping' | 'paused';
  baseMonthly: number | null;
  createdAt: string;
}

export interface DemoDocument {
  id: string;
  workflowId: string;
  fileName: string;
  source: 'seed' | 'sample' | 'upload';
  sampleId: string | null;
  receivedAt: string;
  readMs: number;
  readMode: 'live' | 'saved' | 'ubl';
  reading: Reading;
  text: string;
  checks: Check[];
  heldReasons: string[]; // failed CheckIds, plus 'workflow_not_live'
  stage: 'asks_you' | 'booked' | 'rejected';
  entryId: string | null;
  approvedBy: string | null;
  rejectedBy: string | null;
  rejectReason: string | null;
  corrections: { field: string; from: string | number | null; to: string | number | null; by: string; at: string }[];
  questions: { question: string; answer: string; by: string; at: string }[];
}

export interface LedgerEntry {
  id: string;
  entryNumber: number;
  journal: 70;
  ledger: Ledger;
  date: string;
  supplier: string;
  documentNumber: string;
  docId: string;
  account: '4000' | '4010' | '1600' | '4210' | '4999';
  net: number;
  vat: number;
  total: number;
  currency: string;
  approvedBy: string | null; // null = rules
  bookedAt: string;
}

export interface AuditEvent {
  seq: number;
  at: string;
  actor: string;
  action: string;
  docId: string | null;
  workflowId: string | null;
  details: Record<string, unknown>;
  prevHash: string;
  hash: string;
}

export interface Workspace {
  id: string;
  version: 1;
  company: 'EuroFreight Logistics B.V.';
  userName: string;
  createdAt: string;
  updatedAt: string;
  liveReads: number;
  expiresAt?: number; // ms; fixed at sign-in, saves never extend it
  nextEntryNumber: number;
  workflows: Workflow[];
  documents: DemoDocument[]; // newest first
  purchaseOrders: { number: string; supplier: string; amount: number; status: 'open' | 'closed' }[];
  contracts: { supplier: string; fuelSurchargeCap: number }[];
  ledger: LedgerEntry[]; // newest first
  audit: AuditEvent[]; // oldest first
}

/** what every successful /api/demo response carries besides the workspace */
export interface DemoStatus {
  ai: { enabled: boolean; readsLeft: number };
  stats: { monthly: Record<string, number | null>; waiting: number };
}

export interface DemoState extends DemoStatus {
  workspace: Workspace;
}

/** sends one action; resolves to its result, or null when it failed (the notice line says why) */
export type Run = (action: string, payload?: object) => Promise<unknown>;
