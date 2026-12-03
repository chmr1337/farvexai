import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Badge, CodeTerminal, SectionHeader, SpotlightCard } from '../components/ui/Primitives';
import { CtaBanner } from '../components/features/CtaBanner';

interface SystemModule {
  id: string;
  num: string;
  nameEn: string;
  nameNl: string;
  headlineEn: string;
  headlineNl: string;
  leadEn: string;
  leadNl: string;
  takesInEn: string;
  takesInNl: string;
  returnsEn: string;
  returnsNl: string;
  speedEn: string;
  speedNl: string;
  specs: { kEn: string; kNl: string; vEn: string; vNl: string }[];
  tagsEn: string[];
  tagsNl: string[];
  linkTo: string;
  linkLabelEn: string;
  linkLabelNl: string;
  codeTitleEn: string;
  codeTitleNl: string;
  code: string;
}

const MODULES: SystemModule[] = [
  {
    id: 'workflow',
    num: '01',
    nameEn: 'Agentic Workflow Mesh',
    nameNl: 'Agentic Workflow Mesh',
    headlineEn: 'Unify the enterprise software never engineered to interoperate.',
    headlineNl: 'Verbind enterprise-systemen die nooit voor samenwerking zijn gebouwd.',
    leadEn:
      'Mailboxes, ERPs, CRMs, and SQL ledgers unified into self-healing pipelines behind deterministic circuit breakers. Replaces brittle Zapier/Make glue that breaks on field renames.',
    leadNl:
      'Mailboxen, ERP’s, CRM’s en SQL-grootboeken samengebracht in zelfherstellende pipelines achter deterministische circuit breakers.',
    takesInEn: 'Events from mail, CRM & ERP',
    takesInNl: 'Events uit mail, CRM & ERP',
    returnsEn: 'Committed records & audit trail',
    returnsNl: 'Geboekte records & auditlog',
    speedEn: '112 ms',
    speedNl: '112 ms',
    specs: [
      { kEn: 'Connectors', kNl: 'Koppelingen', vEn: 'Exact Online, SAP, Salesforce, AFAS, HubSpot, PostgreSQL, M365', vNl: 'Exact Online, SAP, Salesforce, AFAS, HubSpot, PostgreSQL, M365' },
      { kEn: 'Throughput', kNl: 'Doorvoer', vEn: '~112 ms per transaction end-to-end', vNl: '~112 ms per transactie end-to-end' },
      { kEn: 'Failure mode', kNl: 'Bij storing', vEn: 'Circuit-breaker retries; zero silent drops', vNl: 'Circuit-breaker retries; niets valt stil weg' },
      { kEn: 'Residency', kNl: 'Locatie', vEn: 'Dedicated EU VPC or on-premise hardware', vNl: 'Eigen EU-VPC of on-premise hardware' },
    ],
    tagsEn: ['REST & Webhooks', 'Two-Phase Commit'],
    tagsNl: ['REST & Webhooks', 'Two-Phase Commit'],
    linkTo: '/case-studies#eurofreight',
    linkLabelEn: 'See EuroFreight deployment',
    linkLabelNl: 'Bekijk EuroFreight-traject',
    codeTitleEn: 'Pipeline event · Exact Online Bridge',
    codeTitleNl: 'Procesgebeurtenis · Exact Online Bridge',
    code: `{
  "event_id": "EVT-9041-SYNC",
  "source": "INBOUND_MAILBOX_INVOICE",
  "pipeline": "FARVEX_EXACT_ONLINE_BRIDGE",
  "actions_completed": [
    "Extracted VAT ID: NL88231920B01",
    "Verified against Dutch Chamber (KvK)",
    "Posted Ledger 7100 in Exact Online",
    "Dispatched confirmation to Slack #finance"
  ],
  "latency_ms": 112,
  "status": "200_OK_VERIFIED"
}`,
  },
  {
    id: 'vision',
    num: '02',
    nameEn: 'Deterministic Vision OCR',
    nameNl: 'Deterministische Vision OCR',
    headlineEn: 'Scanned customs paperwork lifted directly into validated schemas.',
    headlineNl: 'Gescande documenten direct omgezet naar gevalideerde JSON.',
    leadEn:
      'Freight bills, customs declarations, and dense multi-page line-item tables parsed at 99.98% accuracy with zero training set required.',
    leadNl:
      'Vrachtbrieven, douanestukken en meerpagina-regeltabellen uitgelezen met 99,98% nauwkeurigheid zonder eigen trainingsset.',
    takesInEn: 'PDFs, scans & phone photos',
    takesInNl: 'Pdf’s, scans & telefoonfoto’s',
    returnsEn: 'Schema-validated JSON fields',
    returnsNl: 'Gevalideerde JSON-velden',
    speedEn: '94 ms',
    speedNl: '94 ms',
    specs: [
      { kEn: 'Formats', kNl: 'Invoer', vEn: 'PDF, multi-page TIFF, scans, handwritten annotations', vNl: 'Pdf, meerpagina TIFF, scans, handgeschreven notities' },
      { kEn: 'Validation', kNl: 'Validatie', vEn: '99.98% checked field-by-field via checksums', vNl: '99,98% veld voor veld getoetst met checksums' },
      { kEn: 'Languages', kNl: 'Talen', vEn: 'Dutch, English, German, French, Spanish, Mandarin', vNl: 'Nederlands, Engels, Duits, Frans, Spaans, Mandarijn' },
      { kEn: 'Fiscal', kNl: 'Fiscaal', vEn: 'EU BTW / VAT rate verification before commit', vNl: 'Europese btw- en VAT-controle vóór boeking' },
    ],
    tagsEn: ['INT8 TensorRT', 'Table Extraction'],
    tagsNl: ['INT8 TensorRT', 'Tabelherkenning'],
    linkTo: '/architecture',
    linkLabelEn: 'Inspect the 5-layer parser',
    linkLabelNl: 'Bekijk de 5-laags architectuur',
    codeTitleEn: 'Parser output · Dutch BTW Invoice',
    codeTitleNl: 'Parser-uitvoer · Nederlandse Btw-factuur',
    code: `{
  "document_type": "DUTCH_BTW_INVOICE",
  "confidence": 0.9998,
  "parsed_entities": {
    "supplier": "Rotterdam Freight Terminals B.V.",
    "kvk_number": "24189201",
    "subtotal_eur": 18450.00,
    "vat_21_pct": 3874.50,
    "total_eur": 22324.50,
    "iban": "NL91ABNA0412894120"
  },
  "validation": "ALL_CHECKSUMS_PASSED"
}`,
  },
  {
    id: 'agents',
    num: '03',
    nameEn: 'Guarded Autonomous Agents',
    nameNl: 'Bewaakte Autonome Agents',
    headlineEn: 'Multi-step reasoning governed by finite state machines.',
    headlineNl: 'Meer-staps uitvoering binnen strikte state machines.',
    leadEn:
      'Agents triage escalations, reconcile vendor contracts, and settle exceptions across channels. Anything crossing your policy ceiling pauses for human sign-off.',
    leadNl:
      'Agents sorteren escalaties, controleren contracten en handelen uitzonderingen af. Boven uw grenswaarde wacht het proces op een mens.',
    takesInEn: 'Requests from mail, chat & API',
    takesInNl: 'Verzoeken via mail, chat & API',
    returnsEn: 'Completed multi-step resolution',
    returnsNl: 'Afgeronde meer-staps taak',
    speedEn: '1.2 s',
    speedNl: '1,2 s',
    specs: [
      { kEn: 'Execution', kNl: 'Volgorde', vEn: 'Ordered deterministic transitions logged step-by-step', vNl: 'Geordende deterministische stappen in auditlog' },
      { kEn: 'Guardrails', kNl: 'Grenzen', vEn: 'Configurable transaction & authority ceilings', vNl: 'Instelbare transactie- en beslissingslimieten' },
      { kEn: 'Channels', kNl: 'Kanalen', vEn: 'Email, WhatsApp Business, Intercom, Zendesk, Webhooks', vNl: 'E-mail, WhatsApp Business, Intercom, Zendesk, Webhooks' },
      { kEn: 'Autonomy', kNl: 'Zelfstandigheid', vEn: 'Works inside the limits you define', vNl: 'Werkt binnen de grenzen die u bepaalt' },
    ],
    tagsEn: ['Hard Guardrails', 'Human Escalation'],
    tagsNl: ['Harde Limieten', 'Menselijke Escalatie'],
    linkTo: '/security',
    linkLabelEn: 'Review approval & safety model',
    linkLabelNl: 'Lees het veiligheidsmodel',
    codeTitleEn: 'Agent trace · DISPATCH_AGENT_AMS_04',
    codeTitleNl: 'Agentlog · DISPATCH_AGENT_AMS_04',
    code: `{
  "agent_id": "DISPATCH_AGENT_AMS_04",
  "task": "ORDER_RECONCILIATION_EXCEPTION",
  "steps_executed": [
    "Detected delivery mismatch on PO #8812",
    "Queried supplier SQL database via API",
    "Identified carrier delay in Rotterdam Port",
    "Issued automated client notice with revised ETA"
  ],
  "escalated": false,
  "execution_seconds": 1.2
}`,
  },
  {
    id: 'predictive',
    num: '04',
    nameEn: 'Predictive Risk & Telemetry',
    nameNl: 'Voorspellende Risico & Telemetrie',
    headlineEn: 'Live transaction history turned into proactive decisions.',
    headlineNl: 'Actuele transactiehistorie omgezet in tijdige actie.',
    leadEn:
      'Score ledger entries for fraud risk in under 50 ms and project 90-day inventory demand or maintenance windows with calibrated confidence intervals.',
    leadNl:
      'Score grootboektransacties op frauderisico onder 50 ms en voorspel 90-dagen voorraadbehoefte of onderhoudsmomenten.',
    takesInEn: 'Transaction & IoT history',
    takesInNl: 'Transactie- & sensorhistorie',
    returnsEn: 'Risk scores & 90-day forecasts',
    returnsNl: 'Risicoscores & 90-dagen prognoses',
    speedEn: '50 ms',
    speedNl: '50 ms',
    specs: [
      { kEn: 'Models', kNl: 'Modellen', vEn: 'Time-series transformers, gradient boosting, autoencoders', vNl: 'Time-series transformers, gradient boosting, autoencoders' },
      { kEn: 'Latency', kNl: 'Snelheid', vEn: 'Under 50 ms per ledger transaction', vNl: 'Onder 50 ms per grootboektransactie' },
      { kEn: 'Horizon', kNl: 'Nauwkeurigheid', vEn: '94.6% across 90-day operational projections', vNl: '94,6% over een horizon van 90 dagen' },
      { kEn: 'Routing', kNl: 'Meldingen', vEn: 'PagerDuty, Slack & SMS routed by severity', vNl: 'PagerDuty, Slack & sms gerouteerd op ernst' },
    ],
    tagsEn: ['Anomaly Scoring', 'Demand Planning'],
    tagsNl: ['Afwijkingsscores', 'Vraagplanning'],
    linkTo: '/case-studies#nexus',
    linkLabelEn: 'See risk automation in finance',
    linkLabelNl: 'Bekijk financiële risicocontrole',
    codeTitleEn: 'Scoring payload · TX-49102-EUR',
    codeTitleNl: 'Risicoscore · TX-49102-EUR',
    code: `{
  "transaction_id": "TX-49102-EUR",
  "fraud_risk_score": 0.03,
  "confidence": "VERY_LOW_RISK",
  "demand_projection_q4": {
    "predicted_volume_tons": 42800,
    "confidence_interval_95": [41200, 44100],
    "recommended_safety_stock": 3800
  },
  "action": "AUTO_APPROVE_TRANSACTION"
}`,
  },
  {
    id: 'rag',
    num: '05',
    nameEn: 'Private Sovereign RAG',
    nameNl: 'Privé Soevereine RAG',
    headlineEn: 'Interrogate millions of internal pages without external egress.',
    headlineNl: 'Doorzoek miljoenen interne pagina’s zonder dat er iets naar buiten gaat.',
    leadEn:
      'Contracts, tenders, engineering SOPs, and SharePoint archives become searchable in plain Dutch or English with exact paragraph citations.',
    leadNl:
      'Contracten, tenders, handleidingen en SharePoint-archieven doorzoekbaar in Nederlands of Engels met directe bronverwijzing.',
    takesInEn: 'Plain-language queries',
    takesInNl: 'Vragen in gewone taal',
    returnsEn: 'Paragraph-cited answers',
    returnsNl: 'Antwoorden met bronverwijzing',
    speedEn: '612 ms',
    speedNl: '612 ms',
    specs: [
      { kEn: 'Corpus', kNl: 'Bronnen', vEn: 'Contracts, manuals, tenders, SharePoint, mail archives', vNl: 'Contracten, handleidingen, tenders, SharePoint, mailarchieven' },
      { kEn: 'Latency', kNl: 'Antwoordtijd', vEn: 'Under 900 ms including citation resolution', vNl: 'Onder 900 ms inclusief citaatverificatie' },
      { kEn: 'Grounding', kNl: 'Bronvermelding', vEn: 'Document, page & clause ID attached to every claim', vNl: 'Document, pagina en clausule bij elke bewering' },
      { kEn: 'Isolation', kNl: 'Isolatie', vEn: 'Zero egress to public or third-party model APIs', vNl: 'Geen uitgaand verkeer naar publieke model-API’s' },
    ],
    tagsEn: ['Zero Data Egress', 'Clause Grounding'],
    tagsNl: ['Geen Externe API', 'Clausule-verwijzing'],
    linkTo: '/security',
    linkLabelEn: 'Verify zero-egress architecture',
    linkLabelNl: 'Controleer data-isolatie',
    codeTitleEn: 'Semantic retrieval · CONTRACT_MAASVLAKTE',
    codeTitleNl: 'Zoekresultaat · CONTRACT_MAASVLAKTE',
    code: `{
  "query": "Wat is de opzegtermijn in het Maasvlakte-contract?",
  "answer_language": "nl",
  "citations": [
    { "document": "CONTRACT_MAASVLAKTE_2024.pdf", "page": 14, "clause": "12.3" },
    { "document": "ADDENDUM_2025_Q1.pdf", "page": 2, "clause": "4.1" }
  ],
  "indexed_pages": 1840000,
  "response_ms": 612,
  "left_your_network": false
}`,
  },
  {
    id: 'mlops',
    num: '06',
    nameEn: '24/7 MLOps & Drift Watch',
    nameNl: '24/7 MLOps & Driftbewaking',
    headlineEn: 'Continuous telemetry, drift thresholds, and SLA failover.',
    headlineNl: 'Continue telemetrie, driftbewaking en SLA-terugval.',
    leadEn:
      'Every pipeline streams throughput, p99 latency, and distribution drift via OpenTelemetry so anomalies are caught and retrained before operations feel them.',
    leadNl:
      'Elke pipeline stuurt doorvoer, p99-latency en drift via OpenTelemetry zodat afwijkingen tijdig worden opgevangen.',
    takesInEn: 'Live pipeline telemetry',
    takesInNl: 'Live pipelinetelemetrie',
    returnsEn: 'Alerts, retraining & fallback',
    returnsNl: 'Alerts, hertraining & terugval',
    speedEn: 'Continuous',
    speedNl: 'Doorlopend',
    specs: [
      { kEn: 'Observability', kNl: 'Telemetry', vEn: 'OpenTelemetry, Prometheus & Grafana traces', vNl: 'OpenTelemetry, Prometheus & Grafana traces' },
      { kEn: 'Drift watch', kNl: 'Driftbewaking', vEn: 'Automated recalibration past agreed thresholds', vNl: 'Automatische hertraining bij drempeloverschrijding' },
      { kEn: 'Resilience', kNl: 'Terugval', vEn: 'Automatic failover + buffered job replay', vNl: 'Automatische failover + gebufferde replay' },
      { kEn: 'On-call', kNl: 'Ondersteuning', vEn: 'Direct SLA-backed systems engineer response', vNl: 'Directe reactie van dienstdoende engineer binnen SLA' },
    ],
    tagsEn: ['OpenTelemetry', 'SHA-256 Audit'],
    tagsNl: ['OpenTelemetry', 'SHA-256 Audit'],
    linkTo: '/architecture#specs',
    linkLabelEn: 'See runtime failure behaviors',
    linkLabelNl: 'Bekijk foutafhandeling per laag',
    codeTitleEn: 'Observability snapshot',
    codeTitleNl: 'Observability-snapshot',
    code: `// OBSERVABILITY SNAPSHOT
Metric: latency_p99_ms = 114.2
Active-Agents: 32 worker nodes
Drift-Score: 0.002 (Nominal)
Fallback-Events-24h: 0
Audit-Hash: e3b0c44298fc1c149afbf4c8...`,
  },
];

export function SolutionsPage() {
  const { lang } = useApp();
  const isNl = lang === 'nl';

  useEffect(() => {
    document.title = isNl ? 'Zes Autonome Systemen | Farvex AI' : 'Six Autonomous Systems | Farvex AI';
  }, [isNl]);

  return (
    <>
      {/* Page Hero */}
      <section className="relative overflow-hidden bg-obsidian-grid border-b border-[var(--border-subtle)] py-16 lg:py-24">
        <div className="pointer-events-none absolute inset-0" style={{ background: 'var(--glow-emerald)' }} aria-hidden="true" />
        <div className="relative max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 space-y-10">
          <div className="max-w-3xl space-y-4">
            <Badge tone="emerald" dot>
              {isNl ? 'MODULAIR SYSTEEMOVERZICHT' : 'MODULAR SYSTEM CATALOG'}
            </Badge>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[var(--text-primary)] leading-[1.05]">
              {isNl ? 'Zes autonome systemen, gebouwd op uw stack.' : 'Six autonomous systems wired into your stack.'}
            </h1>
            <p className="text-lg text-[var(--text-secondary)] leading-relaxed">
              {isNl
                ? 'Werkende productie-integraties met Exact Online, SAP, Salesforce en uw eigen SQL-databases.'
                : 'Production-hardened runtimes integrated natively with Exact Online, SAP, Salesforce, and internal SQL estates.'}
            </p>
          </div>

          <nav aria-label={isNl ? 'Snelkoppelingen naar systemen' : 'Jump to system module'}>
            <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {MODULES.map((m) => (
                <li key={m.id}>
                  <a
                    href={`#${m.id}`}
                    className="flex items-center justify-between px-4 py-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/90 hover:border-[var(--border-strong)] hover:bg-[var(--emerald-wash)] transition-colors group"
                  >
                    <span className="flex items-center gap-3 font-semibold text-sm text-[var(--text-primary)]">
                      <span className="font-mono text-xs text-[var(--emerald-text)]">{m.num}</span>
                      <span>{isNl ? m.nameNl : m.nameEn}</span>
                    </span>
                    <span className="font-mono text-xs text-[var(--text-muted)] group-hover:text-[var(--emerald-text)]">
                      {isNl ? m.speedNl : m.speedEn}
                    </span>
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </div>
      </section>

      {/* Side-by-Side Comparison Matrix */}
      <section className="py-16 lg:py-20 bg-[var(--bg-surface)] border-b border-[var(--border-subtle)]" id="at-a-glance">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
          <SectionHeader
            tag={isNl ? 'SNELHEID & INPUT/OUTPUT' : 'THROUGHPUT MATRIX'}
            title={isNl ? 'De zes systemen naast elkaar' : 'All six systems side by side'}
            lead={
              isNl
                ? 'Snelheidscijfers zijn end-to-end medianen gemeten op productieverkeer.'
                : 'Speed metrics represent end-to-end production traffic medians.'
            }
          />

          <div className="overflow-x-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-void)]">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-2)]">
                  <th className="py-4 px-5 font-mono text-xs uppercase text-[var(--text-muted)]">
                    {isNl ? 'Module' : 'Module'}
                  </th>
                  <th className="py-4 px-5 font-mono text-xs uppercase text-[var(--text-muted)]">
                    {isNl ? 'Invoer' : 'Ingests'}
                  </th>
                  <th className="py-4 px-5 font-mono text-xs uppercase text-[var(--text-muted)]">
                    {isNl ? 'Uitvoer' : 'Emits'}
                  </th>
                  <th className="py-4 px-5 font-mono text-xs uppercase text-[var(--text-muted)] text-right">
                    {isNl ? 'Mediaan' : 'Median'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {MODULES.map((m) => (
                  <tr key={m.id} className="hover:bg-[var(--bg-surface)] transition-colors">
                    <th scope="row" className="py-4 px-5 font-display font-bold text-[var(--text-primary)] whitespace-nowrap">
                      <a href={`#${m.id}`} className="hover:text-[var(--emerald-text)]">
                        <span className="font-mono text-xs text-[var(--emerald-text)] mr-2">{m.num}</span>
                        {isNl ? m.nameNl : m.nameEn}
                      </a>
                    </th>
                    <td className="py-4 px-5 text-[var(--text-secondary)]">{isNl ? m.takesInNl : m.takesInEn}</td>
                    <td className="py-4 px-5 text-[var(--text-secondary)]">{isNl ? m.returnsNl : m.returnsEn}</td>
                    <td className="py-4 px-5 text-right font-mono font-semibold text-[var(--lime-text)] tnum whitespace-nowrap">
                      {isNl ? m.speedNl : m.speedEn}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Deep Dive Sections */}
      <section className="py-12">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 divide-y divide-[var(--border-subtle)]">
          {MODULES.map((m, idx) => (
            <article key={m.id} id={m.id} className="py-16 lg:py-20 scroll-mt-24">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
                <div className={`lg:col-span-5 space-y-5 ${idx % 2 === 1 ? 'lg:order-2' : ''}`}>
                  <div className="flex items-center gap-3">
                    <Badge tone="emerald">SYSTEM {m.num}</Badge>
                    <span className="font-mono text-xs text-[var(--text-muted)]">{isNl ? m.nameNl : m.nameEn}</span>
                  </div>

                  <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--text-primary)] leading-tight">
                    {isNl ? m.headlineNl : m.headlineEn}
                  </h2>

                  <p className="text-[var(--text-secondary)] leading-relaxed">{isNl ? m.leadNl : m.leadEn}</p>

                  <div className="flex flex-wrap gap-2 pt-1">
                    {(isNl ? m.tagsNl : m.tagsEn).map((tag) => (
                      <span
                        key={tag}
                        className="font-mono text-xs px-3 py-1 rounded-md bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <Link
                    to={m.linkTo}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--emerald-text)] hover:underline underline-offset-4 pt-2"
                  >
                    <span>{isNl ? m.linkLabelNl : m.linkLabelEn}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>

                <div className={`lg:col-span-7 space-y-5 ${idx % 2 === 1 ? 'lg:order-1' : ''}`}>
                  <SpotlightCard>
                    <dl className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
                      {m.specs.map((sp) => (
                        <div key={sp.kEn} className="space-y-1">
                          <dt className="font-mono text-[11px] uppercase tracking-wider text-[var(--emerald-text)]">
                            {isNl ? sp.kNl : sp.kEn}
                          </dt>
                          <dd className="text-sm text-[var(--text-primary)] leading-snug">
                            {isNl ? sp.vNl : sp.vEn}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </SpotlightCard>

                  <CodeTerminal
                    title={isNl ? m.codeTitleNl : m.codeTitleEn}
                    statusLabel="200 OK"
                    statusTone="lime"
                    code={m.code}
                  />
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <CtaBanner
        title={isNl ? 'Welk van de zes systemen past op uw knelpunt?' : 'Which of the six systems resolves your bottleneck?'}
        lead={
          isNl
            ? 'In 45 minuten lopen we één workflow door, rekenen de doorvoer uit en leggen vast wat automatiseren oplevert.'
            : 'In 45 minutes we map one live workflow, compute exact throughput math, and scope a fixed 2–4 week build.'
        }
        primaryLabel={isNl ? 'Plan Technische Briefing' : 'Request Engineering Briefing'}
        primaryTo="/book"
        secondaryLabel={isNl ? 'Bekijk productiecijfers' : 'Inspect case studies'}
        secondaryTo="/case-studies"
      />
    </>
  );
}
