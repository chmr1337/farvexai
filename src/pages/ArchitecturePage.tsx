import React, { useEffect, useState } from 'react';
import { Cloud, Cpu, HardDrive, Server, ShieldAlert } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  Accordion,
  Badge,
  CodeTerminal,
  MetricCounter,
  SectionHeader,
  SpotlightCard,
} from '../components/ui/Primitives';
import { CtaBanner } from '../components/features/CtaBanner';

interface LayerSpec {
  id: string;
  num: string;
  titleEn: string;
  titleNl: string;
  runsOnEn: string;
  runsOnNl: string;
  timeEn: string;
  timeNl: string;
  failureEn: string;
  failureNl: string;
  descEn: string;
  descNl: string;
  chips: string[];
  codeTitleEn: string;
  codeTitleNl: string;
  statusTag: string;
  code: string;
}

const LAYERS: LayerSpec[] = [
  {
    id: 'ingestion',
    num: '01',
    titleEn: 'Ingestion Gateway',
    titleNl: 'Ingestion-gateway',
    runsOnEn: 'Managed edge nodes in EU regions',
    runsOnNl: 'Beheerde edge-nodes in EU-regio’s',
    timeEn: '6 ms',
    timeNl: '6 ms',
    failureEn: 'Payload stays buffered; sender receives retry window.',
    failureNl: 'Payload blijft gebufferd; verzender krijgt retry-venster.',
    descEn:
      'Accepts PDFs, multi-page TIFFs, IMAP mailboxes, and REST payloads at up to 10,000 req/s. Cryptographic signatures are verified before any model sees data.',
    descNl:
      'Neemt pdf’s, meerpagina TIFF’s, IMAP-mailboxen en REST-aanroepen aan tot 10.000/s. Handtekeningen worden geverifieerd vóór verwerking.',
    chips: ['TLS 1.3', 'Token-Bucket Limiter', 'Kafka Event Bus'],
    codeTitleEn: 'Gateway log · EDGE_ROUTER',
    codeTitleNl: 'Gateway-log · EDGE_ROUTER',
    statusTag: '202 Accepted',
    code: `// EDGE INGESTION ROUTER
POST /api/v4/stream/ingest
Host: edge.farvex.ai
Authorization: Bearer fvx_live_994a...
Payload-Type: application/pdf
Event-Queue: KAFKA_BURST_BUFFER_01
Status: 202 ACCEPTED (6.2ms)`,
  },
  {
    id: 'extraction',
    num: '02',
    titleEn: 'Deterministic Vision & Parsing',
    titleNl: 'Vision & Extractie',
    runsOnEn: 'NVIDIA A100, INT8 TensorRT',
    runsOnNl: 'NVIDIA A100, INT8 TensorRT',
    timeEn: '84 ms',
    timeNl: '84 ms',
    failureEn: 'Low-confidence fields halt and route to review queue.',
    failureNl: 'Onzekere velden stoppen en gaan naar de review-wachtrij.',
    descEn:
      'TensorRT-tuned vision transformers lift line-item tables, handwritten annotations, HS codes, and European IBANs at 99.98% verified precision.',
    descNl:
      'Vision-transformers afgestemd met TensorRT halen regeltabellen, handschrift, HS-codes en IBAN’s uit documenten met 99,98% precisie.',
    chips: ['TensorRT', 'FP16 / INT8', '< 100 ms / page'],
    codeTitleEn: 'Model execution · A100_INT8',
    codeTitleNl: 'Modelrun · A100_INT8',
    statusTag: '84.2 ms',
    code: `// DOCUMENT OCR EXECUTION
Runtime: NVIDIA A100 Tensor Core
Quantization: INT8 TensorRT
Batch-Size: 1 (Realtime Stream)
Inference-Duration: 84.2 ms
Checksum-Verify: ALL_PASSED`,
  },
  {
    id: 'decisions',
    num: '03',
    titleEn: 'Finite State Rules & Guardrails',
    titleNl: 'Bedrijfsregels & Guardrails',
    runsOnEn: 'Stateless workers, finite state machine',
    runsOnNl: 'Stateless workers, vaste state machine',
    timeEn: '12 ms',
    timeNl: '12 ms',
    failureEn: 'Circuit breaker halts the job prior to any ERP mutation.',
    failureNl: 'Circuit breaker stopt de taak vóór enige mutatie.',
    descEn:
      'Business rules execute as a strict finite state machine with hard 3-second ceilings. Failed checksums trigger immediate safe freezes instead of guesses.',
    descNl:
      'Bedrijfsregels draaien als vaste state machine. Mislukte checksums blokkeren direct zodat het systeem nooit gokt.',
    chips: ['Finite State Machine', 'Circuit Breaker', '3 s Hard Timeout'],
    codeTitleEn: 'State transition · FSM_CORE',
    codeTitleNl: 'Statusovergang · FSM_CORE',
    statusTag: 'PASS',
    code: `// STATE MACHINE TRANSITION
State: RECONCILING_VAT_LEDGER
Condition: ChecksumMatch == True
Next-State: EXECUTE_EXACT_POST
Failsafe-Active: True (MaxTimeout: 3000ms)`,
  },
  {
    id: 'integration',
    num: '04',
    titleEn: 'Two-Phase ERP Commit',
    titleNl: 'Two-Phase ERP-Commit',
    runsOnEn: 'Direct API connectors & SQL bridges',
    runsOnNl: 'Directe API-koppelingen & SQL-bruggen',
    timeEn: '210 ms',
    timeNl: '210 ms',
    failureEn: 'Two-phase commit rolls back cleanly and replays from buffer.',
    failureNl: 'Two-phase commit draait terug en speelt opnieuw af uit buffer.',
    descEn:
      'Bidirectional bridges to Exact Online, SAP S/4HANA, AFAS, Salesforce, and SQL with automatic OAuth2 PKCE rotation and idempotent two-phase commits.',
    descNl:
      'Tweerichtingsbruggen voor Exact Online, SAP S/4HANA, AFAS, Salesforce en SQL met automatische tokenrotatie en atomische commits.',
    chips: ['Two-Phase Commit', 'OAuth2 PKCE', 'Idempotent Replay'],
    codeTitleEn: 'ERP write · EXACT_ONLINE_REST',
    codeTitleNl: 'ERP-schrijfactie · EXACT_ONLINE_REST',
    statusTag: '201 Created',
    code: `// EXACT ONLINE REST BRIDGE
POST /api/v1/7100/journalentries
X-Correlation-ID: FX-SYNC-88214
Response: 201 Created
GL-Account: 7100 (Freight Costs)
Audit-Recorded: true`,
  },
  {
    id: 'observability',
    num: '05',
    titleEn: 'Telemetry & Immutable Audit',
    titleNl: 'Telemetrie & Auditlog',
    runsOnEn: 'OpenTelemetry, Prometheus & Grafana',
    runsOnNl: 'OpenTelemetry, Prometheus & Grafana',
    timeEn: 'Continuous',
    timeNl: 'Doorlopend',
    failureEn: 'On-call systems engineer paged inside contract SLA.',
    failureNl: 'Dienstdoende engineer wordt binnen SLA gepiept.',
    descEn:
      'Every inference call, validation check, and ledger mutation is hash-chained into an append-only SHA-256 ledger ready for DNB or financial auditors.',
    descNl:
      'Elke inferentie, validatie en boeking krijgt een cryptografische hash in een append-only SHA-256 logboek voor auditors.',
    chips: ['OpenTelemetry', 'Prometheus', 'SHA-256 Hash Chain'],
    codeTitleEn: 'Observability · OTEL_AUDIT',
    codeTitleNl: 'Metrieken · OTEL_AUDIT',
    statusTag: 'Nominal',
    code: `// OBSERVABILITY METRICS
Metric: latency_p99_ms = 114.2
Active-Agents: 32 worker nodes
Drift-Score: 0.002 (Nominal)
Hash: e3b0c44298fc1c149afbf4c8...`,
  },
];

export function ArchitecturePage() {
  const { lang } = useApp();
  const isNl = lang === 'nl';
  const [selectedLayerId, setSelectedLayerId] = useState<string>('ingestion');
  const activeLayer = LAYERS.find((l) => l.id === selectedLayerId) || LAYERS[0];

  useEffect(() => {
    document.title = isNl ? '5-Laags Architectuur | Farvex AI' : '5-Layer Architecture | Farvex AI';
  }, [isNl]);

  const faqs = isNl
    ? [
        { q: 'Moeten we bestaande systemen uitfaseren?', a: 'Nee. Farvex draait naast uw huidige systemen en schrijft daarin via geteste API-bruggen.' },
        { q: 'Wat gebeurt er bij lage modelzekerheid?', a: 'De taak stopt in laag 03 (FSM) en gaat met gemarkeerde velden naar een beoordelingswachtrij. Niets wordt gegokt.' },
        { q: 'Kunnen we precies controleren wat elke agent deed?', a: 'Ja. Elke stap wordt vastgelegd in een SHA-256 hash-keten en gestreamd via OpenTelemetry.' },
        { q: 'Hoe worden updates uitgerold?', a: 'Als ondertekende containers die eerst op staging tegen uw verkeersprofiel draaien voordat ze naar productie gaan.' },
      ]
    : [
        { q: 'Do we need to replace existing ERP or CRM tooling?', a: 'No. Farvex runs alongside your existing stack and writes back cleanly via typed two-phase commit bridges.' },
        { q: 'What happens if extraction confidence drops?', a: 'Layer 03 halts execution immediately and routes flagged fields to human review. Nothing uncertain ever hits a ledger.' },
        { q: 'Can auditors inspect every automated decision?', a: 'Yes. Every run is appended to a tamper-evident SHA-256 hash log paired with OpenTelemetry traces.' },
        { q: 'How are model and connector updates shipped?', a: 'As cryptographically signed containers validated against your staging replay buffer prior to production rollout.' },
      ];

  return (
    <>
      <section className="relative overflow-hidden bg-obsidian-grid border-b border-[var(--border-subtle)] py-16 lg:py-24">
        <div className="pointer-events-none absolute inset-0" style={{ background: 'var(--glow-emerald)' }} aria-hidden="true" />
        <div className="relative max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 space-y-12">
          <div className="max-w-3xl space-y-4">
            <Badge tone="emerald" dot>
              {isNl ? 'DETERMINISTISCHE PIPELINE' : 'FIVE-LAYER RUNTIME'}
            </Badge>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[var(--text-primary)] leading-[1.05]">
              {isNl ? 'Van binnenkomend signaal tot controleerbare boeking.' : 'From inbound artifact to verified ledger commit.'}
            </h1>
            <p className="text-lg text-[var(--text-secondary)] leading-relaxed">
              {isNl
                ? 'Vijf vaste lagen die elk verzoek in dezelfde volgorde doorlopen. Geen stap wordt overgeslagen.'
                : 'Five deterministic stages executed in strict order for every transaction. Zero skipped checks, complete traceability.'}
            </p>
          </div>

          {/* Interactive 5-layer inspector */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 space-y-2.5">
              {LAYERS.map((layer) => {
                const active = layer.id === activeLayer.id;
                return (
                  <button
                    key={layer.id}
                    type="button"
                    onClick={() => setSelectedLayerId(layer.id)}
                    aria-pressed={active}
                    className={`w-full text-left p-4 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-4 ${
                      active
                        ? 'bg-[var(--emerald-wash)] border-[var(--border-strong)] shadow-[0_0_0_1px_var(--emerald)]'
                        : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] hover:border-[var(--border-medium)]'
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span
                        className={`h-8 w-8 rounded-lg font-mono text-xs font-bold flex items-center justify-center shrink-0 ${
                          active
                            ? 'bg-[var(--emerald)] text-[var(--emerald-ink)]'
                            : 'bg-[var(--bg-surface-2)] text-[var(--text-muted)]'
                        }`}
                      >
                        {layer.num}
                      </span>
                      <div className="min-w-0">
                        <div className="font-display font-bold text-sm text-[var(--text-primary)] truncate">
                          {isNl ? layer.titleNl : layer.titleEn}
                        </div>
                        <div className="text-xs text-[var(--text-muted)] truncate">
                          {isNl ? layer.runsOnNl : layer.runsOnEn}
                        </div>
                      </div>
                    </div>
                    <span className="font-mono text-xs font-semibold text-[var(--lime-text)] tnum shrink-0">
                      {isNl ? layer.timeNl : layer.timeEn}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-7 space-y-5">
              <SpotlightCard featured>
                <div className="p-6 sm:p-8 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <Cpu className="w-5 h-5 text-[var(--emerald-text)]" />
                      <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
                        {activeLayer.num} · {isNl ? activeLayer.titleNl : activeLayer.titleEn}
                      </h2>
                    </div>
                    <Badge tone="lime">{isNl ? activeLayer.timeNl : activeLayer.timeEn}</Badge>
                  </div>

                  <p className="text-[var(--text-secondary)] leading-relaxed">
                    {isNl ? activeLayer.descNl : activeLayer.descEn}
                  </p>

                  <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-void)] p-4 flex items-start gap-3">
                    <ShieldAlert className="w-4 h-4 text-[var(--status-warn)] mt-0.5 shrink-0" />
                    <div className="text-sm">
                      <span className="font-mono text-xs uppercase text-[var(--status-warn)] block mb-0.5">
                        {isNl ? 'Foutgedrag (Circuit Breaker)' : 'Failure Behavior (Circuit Breaker)'}
                      </span>
                      <span className="text-[var(--text-secondary)]">
                        {isNl ? activeLayer.failureNl : activeLayer.failureEn}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {activeLayer.chips.map((c) => (
                      <span
                        key={c}
                        className="font-mono text-xs px-2.5 py-1 rounded-md bg-[var(--bg-void)] border border-[var(--border-subtle)] text-[var(--emerald-text)]"
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                </div>
              </SpotlightCard>

              <CodeTerminal
                title={isNl ? activeLayer.codeTitleNl : activeLayer.codeTitleEn}
                statusLabel={activeLayer.statusTag}
                statusTone="emerald"
                code={activeLayer.code}
              />
            </div>
          </div>

          <dl className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
              <dd className="font-display text-3xl font-extrabold text-[var(--emerald-text)]">
                <MetricCounter value={10000} suffix="/s" />
              </dd>
              <dt className="mt-1.5 text-xs sm:text-sm text-[var(--text-secondary)]">
                {isNl ? 'Gateway-capaciteit' : 'Gateway ingestion capacity'}
              </dt>
            </div>
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
              <dd className="font-display text-3xl font-extrabold text-[var(--emerald-text)]">
                <MetricCounter value={94} suffix=" ms" />
              </dd>
              <dt className="mt-1.5 text-xs sm:text-sm text-[var(--text-secondary)]">
                {isNl ? 'Mediane paginaverwerking' : 'Median page parse latency'}
              </dt>
            </div>
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
              <dd className="font-display text-3xl font-extrabold text-[var(--lime-text)]">
                <MetricCounter value={99.98} decimals={2} suffix="%" />
              </dd>
              <dt className="mt-1.5 text-xs sm:text-sm text-[var(--text-secondary)]">
                {isNl ? 'Nauwkeurigheid per veld' : 'Verified field accuracy'}
              </dt>
            </div>
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
              <dd className="font-display text-3xl font-extrabold text-[var(--emerald-text)]">
                <MetricCounter value={114} suffix=" ms" />
              </dd>
              <dt className="mt-1.5 text-xs sm:text-sm text-[var(--text-secondary)]">
                {isNl ? 'p99 latency end-to-end' : 'End-to-end p99 latency'}
              </dt>
            </div>
          </dl>
        </div>
      </section>

      {/* Layer Specs Table */}
      <section className="py-20 bg-[var(--bg-surface)] border-b border-[var(--border-subtle)]" id="specs">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
          <SectionHeader
            tag={isNl ? 'SLA-SPECIFICATIES' : 'RUNTIME SPECIFICATIONS'}
            title={isNl ? 'Wat waar draait en hoe storingen worden opgevangen' : 'Layer runtimes & failure guarantees'}
          />

          <div className="overflow-x-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-void)]">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-2)]">
                  <th className="py-4 px-5 font-mono text-xs uppercase text-[var(--text-muted)]">{isNl ? 'Laag' : 'Layer'}</th>
                  <th className="py-4 px-5 font-mono text-xs uppercase text-[var(--text-muted)]">{isNl ? 'Draait op' : 'Runs on'}</th>
                  <th className="py-4 px-5 font-mono text-xs uppercase text-[var(--text-muted)]">{isNl ? 'Tijd' : 'Latency'}</th>
                  <th className="py-4 px-5 font-mono text-xs uppercase text-[var(--text-muted)]">{isNl ? 'Bij een storing' : 'On Failure'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {LAYERS.map((l) => (
                  <tr key={l.id} className="hover:bg-[var(--bg-surface)] transition-colors">
                    <th scope="row" className="py-4 px-5 font-display font-bold text-[var(--text-primary)] whitespace-nowrap">
                      <span className="font-mono text-xs text-[var(--emerald-text)] mr-2">{l.num}</span>
                      {isNl ? l.titleNl : l.titleEn}
                    </th>
                    <td className="py-4 px-5 text-[var(--text-secondary)]">{isNl ? l.runsOnNl : l.runsOnEn}</td>
                    <td className="py-4 px-5 font-mono font-semibold text-[var(--lime-text)] tnum whitespace-nowrap">
                      {isNl ? l.timeNl : l.timeEn}
                    </td>
                    <td className="py-4 px-5 text-[var(--text-secondary)]">{isNl ? l.failureNl : l.failureEn}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 3 Deployment Topologies */}
      <section className="py-20" id="deployment">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
          <SectionHeader
            tag={isNl ? 'UITROLOPTIES' : 'DEPLOYMENT TOPOLOGIES'}
            title={isNl ? 'Drie omgevingen. Identieke runtime.' : 'Three topologies. Identical runtime.'}
            lead={
              isNl
                ? 'U bepaalt waar de rekenkracht staat; het auditlog, de beveiliging en de terugvalregels blijven overal gelijk.'
                : 'Choose where compute executes; audit logging, circuit breakers, and SLA telemetry behave identically.'
            }
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <SpotlightCard>
              <div className="p-7 space-y-4">
                <Cloud className="w-7 h-7 text-[var(--emerald-text)]" />
                <h3 className="font-display text-xl font-bold text-[var(--text-primary)]">
                  {isNl ? 'Beheerde EU-cloud' : 'Managed EU Cloud'}
                </h3>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  {isNl
                    ? 'Single-tenant VPC in een gekozen EU-regio (NL, DE, FR). Wij dragen de 24/7 wachtdienst en beheren updates.'
                    : 'Single-tenant VPC in your chosen EU region (NL, DE, FR). We operate the cluster and carry 24/7 on-call.'}
                </p>
              </div>
            </SpotlightCard>

            <SpotlightCard featured>
              <div className="p-7 space-y-4">
                <Server className="w-7 h-7 text-[var(--lime-text)]" />
                <h3 className="font-display text-xl font-bold text-[var(--text-primary)]">
                  {isNl ? 'Uw eigen cloudaccount' : 'Customer Cloud Tenant'}
                </h3>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  {isNl
                    ? 'Dezelfde stack uitgerold in uw eigen AWS-, Azure- of GCP-omgeving. U houdt de sleutels en netwerkregels.'
                    : 'Deployed directly inside your AWS, Azure, or GCP account. You retain KMS keys, firewall policies, and billing.'}
                </p>
              </div>
            </SpotlightCard>

            <SpotlightCard>
              <div className="p-7 space-y-4">
                <HardDrive className="w-7 h-7 text-[var(--cyan)]" />
                <h3 className="font-display text-xl font-bold text-[var(--text-primary)]">
                  {isNl ? 'On-premise / Air-gapped' : 'On-Premise / Air-Gapped'}
                </h3>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  {isNl
                    ? 'Draait op uw eigen interne servers, volledig losgekoppeld indien vereist. Modellen komen als ondertekende containers.'
                    : 'Executes on internal enterprise hardware, optionally air-gapped. Shipped as signed reproducible containers.'}
                </p>
              </div>
            </SpotlightCard>
          </div>
        </div>
      </section>

      <section className="py-20 bg-[var(--bg-surface)] border-t border-[var(--border-subtle)]" id="faq">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4">
            <SectionHeader tag="ENGINEERING FAQ" title={isNl ? 'Wat engineers vragen' : 'Engineering questions'} className="mb-0" />
          </div>
          <div className="lg:col-span-8">
            <Accordion items={faqs} />
          </div>
        </div>
      </section>

      <CtaBanner
        title={isNl ? 'Loop één van uw workflows door tegen deze vijf lagen.' : 'Stress-test your workflow against these five layers.'}
        lead={
          isNl
            ? 'Een sessie van 45 minuten waarin we integratiepunten, uitzonderingen en foutafhandeling uittekenen.'
            : '45 minutes with our systems engineers to map API integration edges, failure guards, and latency budgets.'
        }
        primaryLabel={isNl ? 'Plan Technische Briefing' : 'Request Engineering Briefing'}
        primaryTo="/book"
        secondaryLabel={isNl ? 'Beveiliging bekijken' : 'Inspect security controls'}
        secondaryTo="/security"
      />
    </>
  );
}
