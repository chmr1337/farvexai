import type { LangCode } from '../context/AppContext';

export type Localized<T> = Record<LangCode, T>;

export const SITE_INFO = {
  brand: 'Farvex',
  tld: '.ai',
  fullName: 'Farvex AI',
  email: 'farvexai@gmail.com',
  securityEmail: 'security@farvex.ai',
  privacyEmail: 'privacy@farvex.ai',
  phone: '+31 6 39760295',
  phoneHref: '+31639760295',
  location: {
    en: 'Vlaardingen, Netherlands',
    nl: 'Vlaardingen, Nederland',
  },
  kvk: '89412084',
  btw: 'NL864982103B01',
};

export const NAV_COPY: Localized<{
  solutions: string;
  cases: string;
  arch: string;
  security: string;
  contact: string;
  checklist: string;
  cta: string;
  cmdTrigger: string;
  skip: string;
}> = {
  en: {
    solutions: 'Systems',
    cases: 'Deployments',
    arch: 'Architecture',
    security: 'Sovereignty',
    contact: 'Contact',
    checklist: 'Launch Checklist',
    cta: 'Book Briefing',
    cmdTrigger: 'Jump to…',
    skip: 'Skip to main content',
  },
  nl: {
    solutions: 'Systemen',
    cases: 'Implementaties',
    arch: 'Architectuur',
    security: 'Soevereiniteit',
    contact: 'Contact',
    checklist: 'Livegang-checklist',
    cta: 'Plan Briefing',
    cmdTrigger: 'Ga naar…',
    skip: 'Ga naar hoofdinhoud',
  },
};

export const FOOTER_COPY: Localized<{
  about: string;
  systemsTitle: string;
  companyTitle: string;
  entityTitle: string;
  rights: string;
  privacy: string;
  terms: string;
  cookies: string;
  admin: string;
}> = {
  en: {
    about:
      'Autonomous enterprise AI engineering: guarded agent runtimes, deterministic document intelligence, and sovereign EU execution layers.',
    systemsTitle: 'Autonomous Systems',
    companyTitle: 'Engineering & Governance',
    entityTitle: 'Dutch Registration',
    rights: 'All rights reserved.',
    privacy: 'Privacy',
    terms: 'Terms',
    cookies: 'Cookies',
    admin: 'Admin',
  },
  nl: {
    about:
      'Autonome enterprise AI-engineering: bewaakte agent-runtimes, deterministische documentintelligentie en soevereine EU-uitvoeringslagen.',
    systemsTitle: 'Autonome Systemen',
    companyTitle: 'Engineering & Governance',
    entityTitle: 'Nederlandse Registratie',
    rights: 'Alle rechten voorbehouden.',
    privacy: 'Privacy',
    terms: 'Voorwaarden',
    cookies: 'Cookies',
    admin: 'Beheer',
  },
};

export const COOKIE_BANNER_COPY: Localized<{
  title: string;
  text: string;
  accept: string;
  essential: string;
  details: string;
}> = {
  en: {
    title: 'Local Storage Notice',
    text: 'Your theme and language preference stay strictly on your device. Zero ad trackers or cross-site profiling.',
    accept: 'Allow telemetry',
    essential: 'Essential only',
    details: 'Policy details',
  },
  nl: {
    title: 'Lokale opslag',
    text: 'Uw thema- en taalkeuze blijven uitsluitend op uw eigen apparaat. Geen advertentietrackers of profilering.',
    accept: 'Telemetrie toestaan',
    essential: 'Alleen noodzakelijk',
    details: 'Bekijk beleid',
  },
};

export interface HeroFeedItem {
  id: string;
  sourceType: string;
  sourceTitle: string;
  metaKey: string;
  metaVal: string;
  agentAction: string;
  targetSystem: string;
  latency: string;
  checksum: string;
}

export const HOME_COPY: Localized<{
  heroTag: string;
  heroTitle: string;
  heroAccent: string;
  heroLead: string;
  heroPrimaryBtn: string;
  heroSecondaryBtn: string;
  heroMeta1: string;
  heroMeta2: string;
  heroFeedTitle: string;
  heroFeedLive: string;
  heroFeed: HeroFeedItem[];
  stats: { label: string; value: number | string; decimals?: number; suffix?: string }[];
  bentoTag: string;
  bentoTitle: string;
  bentoLead: string;
  bentoCards: {
    id: string;
    num: string;
    title: string;
    desc: string;
    metric: string;
    tags: string[];
    href: string;
  }[];
  compareTag: string;
  compareTitle: string;
  compareLead: string;
  legacyTitle: string;
  legacyItems: string[];
  farvexTitle: string;
  farvexItems: string[];
  workbenchTag: string;
  workbenchTitle: string;
  workbenchLead: string;
  extractionTag: string;
  extractionTitle: string;
  extractionLead: string;
  roiTag: string;
  roiTitle: string;
  roiLead: string;
  faqTag: string;
  faqTitle: string;
  faqs: { q: string; a: string; linkLabel?: string; linkTo?: string }[];
  ctaTitle: string;
  ctaLead: string;
  ctaPrimary: string;
  ctaSecondary: string;
}> = {
  en: {
    heroTag: 'SOVEREIGN AGENTIC RUNTIME · EU',
    heroTitle: 'Autonomous AI Agents Built for',
    heroAccent: 'Deterministic Execution.',
    heroLead:
      'Farvex deploys guarded multi-agent systems and sub-100ms document pipelines directly inside Exact Online, SAP, and sovereign European cloud or on-premise estates.',
    heroPrimaryBtn: 'Architect Your Deployment',
    heroSecondaryBtn: 'Explore 6 Core Systems',
    heroMeta1: '2–4 weeks to production',
    heroMeta2: 'EU data residency by default',
    heroFeedTitle: 'Live Autonomous Execution Bus',
    heroFeedLive: 'DETERMINISTIC GUARDRAILS ACTIVE',
    heroFeed: [
      {
        id: 'FX-9842',
        sourceType: 'FREIGHT MANIFEST',
        sourceTitle: 'Global Logistics B.V. · Bill #FX-9842',
        metaKey: 'Declared Total',
        metaVal: '€24,800.00 ex. BTW',
        agentAction: 'IBAN Checksum + Ledger 7100 Commit',
        targetSystem: 'Exact Online',
        latency: '94 ms',
        checksum: 'CRC32_PASS',
      },
      {
        id: 'TK-802',
        sourceType: 'CUSTOMS ESCALATION',
        sourceTitle: 'Vessel Amsterdam-04 · Ticket #TK-802',
        metaKey: 'Priority Vector',
        metaVal: 'P1 · Missing Bill of Lading',
        agentAction: 'NL Customs Annex 4 Issued & Routed',
        targetSystem: 'Customs API',
        latency: '1.4 s',
        checksum: 'SSO_4921_OK',
      },
      {
        id: 'TB-44',
        sourceType: 'OT TELEMETRY',
        sourceTitle: 'Rotterdam Refinery · Turbine #TB-44',
        metaKey: 'Core Temp',
        metaVal: '86.4 °C (Ceiling 75.0 °C)',
        agentAction: 'Throttled RPM 45% + Ticket #WO-8910',
        targetSystem: 'SCADA / PagerDuty',
        latency: '48 ms',
        checksum: 'TLS13_SIGNED',
      },
    ],
    stats: [
      { label: 'Verified Field Accuracy', value: 99.98, decimals: 2, suffix: '%' },
      { label: 'Median Parse Latency', value: 94, suffix: ' ms' },
      { label: 'Sprint to Production', value: '2–4 wks' },
      { label: 'Sovereign Deployment', value: 'EU / On-Prem' },
    ],
    bentoTag: 'MODULAR CAPABILITY STACK',
    bentoTitle: 'Six Autonomous Systems. Zero Fragile Glue.',
    bentoLead:
      'Every capability compiles into an isolated, observable runtime wired straight into your existing ledgers, ERPs, and operational databases.',
    bentoCards: [
      {
        id: 'workflow',
        num: '01',
        title: 'Agentic Workflow Mesh',
        desc: 'Event-driven orchestration across email, Exact Online, SAP S/4HANA, AFAS, and SQL with circuit-breaker retries.',
        metric: '112 ms median sync',
        tags: ['Two-Phase Commit', 'Zero Silent Drops'],
        href: '/solutions#workflow',
      },
      {
        id: 'vision',
        num: '02',
        title: 'Deterministic Vision OCR',
        desc: 'Multi-page freight bills, customs annexes, and line-item tables lifted into schema-validated JSON without training sets.',
        metric: '99.98% field checksum',
        tags: ['INT8 TensorRT', 'BTW / IBAN Check'],
        href: '/solutions#vision',
      },
      {
        id: 'agents',
        num: '03',
        title: 'Guarded Autonomous Agents',
        desc: 'Multi-step reasoning bounded by finite state machines and hard financial approval ceilings.',
        metric: 'Runs inside limits you set',
        tags: ['Policy Ceilings', 'Full Audit Trail'],
        href: '/solutions#agents',
      },
      {
        id: 'predictive',
        num: '04',
        title: 'Predictive Risk & Telemetry',
        desc: 'Real-time anomaly scoring, fraud vectors, and 90-day operational demand forecasting on live transaction streams.',
        metric: '< 50 ms scoring',
        tags: ['94.6% 90-Day Horizon', 'Alert Routing'],
        href: '/solutions#predictive',
      },
      {
        id: 'rag',
        num: '05',
        title: 'Private Sovereign RAG',
        desc: 'Sub-second bilingual semantic retrieval across contracts, manuals, and mail archives inside your own perimeter.',
        metric: '612 ms cited answer',
        tags: ['Paragraph Citations', 'Zero External APIs'],
        href: '/solutions#rag',
      },
      {
        id: 'mlops',
        num: '06',
        title: '24/7 MLOps & Drift Watch',
        desc: 'OpenTelemetry observability, automated drift thresholds, and SLA-backed engineering failover.',
        metric: '114 ms p99 latency, end to end',
        tags: ['SHA-256 Audit Log', 'Auto Fallback'],
        href: '/solutions#mlops',
      },
    ],
    compareTag: 'OPERATIONAL SHIFT',
    compareTitle: 'Fragmented Ops vs. Autonomous Execution',
    compareLead:
      'Replace brittle manual handoffs and fragile low-code zaps with an architecture that proves every write before it commits.',
    legacyTitle: 'Legacy Fragile Operations',
    legacyItems: [
      'Critical figures re-entered across mail, spreadsheets, and ERP ledgers.',
      'No-code webhooks silently snap whenever an upstream API schema shifts.',
      'Over 8% fatigue-driven keying errors delaying VAT filings and payouts.',
      'Zero cryptographic trace of which person or script mutated a record.',
    ],
    farvexTitle: 'Farvex Autonomous Runtime',
    farvexItems: [
      'Sub-100ms ingestion, parsing, and verified commit into Exact Online or SAP.',
      'Finite state machines and circuit breakers halt uncertainty before writing.',
      '99.98% accuracy backed by live IBAN, KvK, and European BTW checksums.',
      'Immutable SHA-256 audit log and OpenTelemetry trace for every execution.',
    ],
    workbenchTag: 'INTERACTIVE WORKBENCH',
    workbenchTitle: 'Simulate an Autonomous Pipeline',
    workbenchLead:
      'Select an inbound signal, choose a policy guardrail, and route it to an enterprise target to watch the Farvex runtime execute.',
    extractionTag: 'DOCUMENT INTELLIGENCE',
    extractionTitle: 'Raw Artifact In. Schema-Verified JSON Out.',
    extractionLead:
      'Switch between live production artifact schemas to inspect extracted entities, checksum verification, and ERP ledger routing.',
    roiTag: 'CAPACITY MODELING',
    roiTitle: 'Quantify Your Operational Yield',
    roiLead:
      'Model annual capital and engineering hours reclaimed across 48 operating weeks assuming 75% autonomous resolution.',
    faqTag: 'ENGINEERING BRIEFING',
    faqTitle: 'Technical Questions Answered Plainly',
    faqs: [
      {
        q: 'How rapidly does the first autonomous pipeline reach production?',
        a: 'Two to four weeks from architecture scoping to live production traffic. We deploy in parallel with your existing workflows so live operations never pause.',
      },
      {
        q: 'Do we need an internal ML team to operate Farvex?',
        a: 'No. We host, monitor, retrain on drift, and maintain every connector under SLA — either in a single-tenant EU VPC or on your own on-premise cluster.',
      },
      {
        q: 'How does Farvex integrate with Exact Online, SAP, or custom SQL?',
        a: 'Through typed two-phase commit bridges, OAuth2 PKCE token rotation, and direct SQL/REST connectors built specifically for your schema.',
      },
      {
        q: 'What keeps an autonomous agent from making an unsafe ledger write?',
        a: 'Every agent executes inside a deterministic finite state machine. Low-confidence extractions or amounts above your threshold freeze immediately for human sign-off.',
      },
      {
        q: 'Where is our operational data stored and processed?',
        a: 'Exclusively inside European regions (Netherlands, Germany, or France) or air-gapped on your servers. Client data is never used to train third-party models.',
        linkLabel: 'Inspect security & residency controls',
        linkTo: '/security',
      },
    ],
    ctaTitle: 'Map one high-friction workflow onto a live Farvex blueprint.',
    ctaLead:
      'Book a 45-minute technical session directly with our systems engineers. No sales script — just architecture, throughput math, and fixed scope.',
    ctaPrimary: 'Request Engineering Briefing',
    ctaSecondary: 'Read Production Case Studies',
  },
  nl: {
    heroTag: 'SOEVEREINE AGENT-RUNTIME · EU',
    heroTitle: 'Autonome AI-agents gebouwd voor',
    heroAccent: 'Deterministische Uitvoering.',
    heroLead:
      'Farvex rolt bewaakte multi-agent-systemen en sub-100ms documentpipelines direct uit in Exact Online, SAP en soevereine Europese cloud- of on-premise-omgevingen.',
    heroPrimaryBtn: 'Ontwerp uw implementatie',
    heroSecondaryBtn: 'Bekijk 6 kernsystemen',
    heroMeta1: '2–4 weken tot productie',
    heroMeta2: 'Dataopslag standaard in de EU',
    heroFeedTitle: 'Live Autonome Uitvoeringsbus',
    heroFeedLive: 'DETERMINISTISCHE GRENZEN ACTIEF',
    heroFeed: [
      {
        id: 'FX-9842',
        sourceType: 'VRACHTBRIEF',
        sourceTitle: 'Global Logistics B.V. · Factuur #FX-9842',
        metaKey: 'Aangegeven totaal',
        metaVal: '€24.800,00 ex. btw',
        agentAction: 'IBAN-checksum + Grootboek 7100 geboekt',
        targetSystem: 'Exact Online',
        latency: '94 ms',
        checksum: 'CRC32_PASS',
      },
      {
        id: 'TK-802',
        sourceType: 'DOUANE-ESCALATIE',
        sourceTitle: 'Schip Amsterdam-04 · Ticket #TK-802',
        metaKey: 'Prioriteit',
        metaVal: 'P1 · Ontbrekende vrachtbrief',
        agentAction: 'NL-douanebijlage 4 gegenereerd & gerouteerd',
        targetSystem: 'Douane API',
        latency: '1,4 s',
        checksum: 'SSO_4921_OK',
      },
      {
        id: 'TB-44',
        sourceType: 'OT TELEMETRIE',
        sourceTitle: 'Raffinaderij Rotterdam · Turbine #TB-44',
        metaKey: 'Kerntemperatuur',
        metaVal: '86,4 °C (Limiet 75,0 °C)',
        agentAction: 'Toerental naar 45% + Ticket #WO-8910',
        targetSystem: 'SCADA / PagerDuty',
        latency: '48 ms',
        checksum: 'TLS13_SIGNED',
      },
    ],
    stats: [
      { label: 'Gevalideerde nauwkeurigheid', value: 99.98, decimals: 2, suffix: '%' },
      { label: 'Mediane verwerkingstijd', value: 94, suffix: ' ms' },
      { label: 'Sprint naar productie', value: '2–4 wkn' },
      { label: 'Soevereine uitrol', value: 'EU / On-Prem' },
    ],
    bentoTag: 'MODULAIRE SYSTEEMSTACK',
    bentoTitle: 'Zes Autonome Systemen. Zonder Kwetsbaar Plakwerk.',
    bentoLead:
      'Elke module draait als een geïsoleerde, observeerbare runtime die rechtstreeks aansluit op uw grootboeken, ERP en operationele databases.',
    bentoCards: [
      {
        id: 'workflow',
        num: '01',
        title: 'Agentic Workflow Mesh',
        desc: 'Event-gedreven orchestratie tussen e-mail, Exact Online, SAP S/4HANA, AFAS en SQL met circuit-breaker-herpogingen.',
        metric: '112 ms mediane sync',
        tags: ['Two-Phase Commit', 'Geen stille fouten'],
        href: '/solutions#workflow',
      },
      {
        id: 'vision',
        num: '02',
        title: 'Deterministische Vision OCR',
        desc: 'Meerpagina-vrachtbrieven, douanestukken en regeltabellen naar gevalideerde JSON zonder eigen trainingsset.',
        metric: '99,98% veld-checksum',
        tags: ['INT8 TensorRT', 'Btw / IBAN Check'],
        href: '/solutions#vision',
      },
      {
        id: 'agents',
        num: '03',
        title: 'Bewaakte Autonome Agents',
        desc: 'Meer-staps redenering begrensd door vaste state machines en harde financiële goedkeuringslimieten.',
        metric: 'Draait binnen door u gestelde grenzen',
        tags: ['Harde Limieten', 'Volledig Auditlog'],
        href: '/solutions#agents',
      },
      {
        id: 'predictive',
        num: '04',
        title: 'Voorspellende Risico & Telemetrie',
        desc: 'Realtime anomaliedetectie, fraudescores en 90-dagen vraagvoorspelling op actuele transactiestromen.',
        metric: '< 50 ms scoring',
        tags: ['94,6% 90-dagen horizon', 'Slimme alarmering'],
        href: '/solutions#predictive',
      },
      {
        id: 'rag',
        num: '05',
        title: 'Privé Soevereine RAG',
        desc: 'Sub-seconde tweetalig semantisch zoeken door contracten, handboeken en archieven binnen uw eigen netwerk.',
        metric: '612 ms met broncitaat',
        tags: ['Alineaverwijzing', 'Geen externe API’s'],
        href: '/solutions#rag',
      },
      {
        id: 'mlops',
        num: '06',
        title: '24/7 MLOps & Driftbewaking',
        desc: 'OpenTelemetry-observability, automatische drift-drempels en SLA-gegarandeerde technische terugval.',
        metric: '114 ms p99-latentie, end to end',
        tags: ['SHA-256 Auditlog', 'Auto Terugval'],
        href: '/solutions#mlops',
      },
    ],
    compareTag: 'OPERATIONELE VERSCHUIVING',
    compareTitle: 'Versnipperd Handwerk vs. Autonome Uitvoering',
    compareLead:
      'Vervang foutgevoelig overtypen en kwetsbare no-code scripts door een architectuur die elke boeking vooraf bewijst.',
    legacyTitle: 'Kwetsbare Handmatige Operatie',
    legacyItems: [
      'Cruciale cijfers worden drie keer overgetypt tussen mail, Excel en ERP.',
      'No-code koppelingen breken geruisloos zodra een veld in een API wijzigt.',
      'Meer dan 8% typefouten door vermoeidheid vertragen btw en betalingen.',
      'Geen cryptografisch spoor van wie of wat een record heeft aangepast.',
    ],
    farvexTitle: 'Farvex Autonome Runtime',
    farvexItems: [
      'Inlezen, parseren en gevalideerd boeken in Exact Online of SAP onder 100 ms.',
      'Finite state machines en circuit breakers stoppen twijfelgevallen vóór opslag.',
      '99,98% nauwkeurigheid ondersteund door live IBAN-, KvK- en btw-checksums.',
      'Onveranderlijk SHA-256 auditlog en OpenTelemetry-trace bij elke uitvoering.',
    ],
    workbenchTag: 'INTERACTIEVE WORKBENCH',
    workbenchTitle: 'Simuleer een Autonome Pipeline',
    workbenchLead:
      'Kies een inkomend signaal, een beleidsgrens en een doelsysteem om de Farvex-runtime live te zien uitvoeren.',
    extractionTag: 'DOCUMENTINTELLIGENTIE',
    extractionTitle: 'Ruw Document Erin. Gevalideerde JSON Eruit.',
    extractionLead:
      'Schakel tussen productieschema’s en inspecteer geëxtraheerde entiteiten, checksums en grootboekroutering.',
    roiTag: 'CAPACITEITSMODEL',
    roiTitle: 'Bereken Uw Operationeel Rendement',
    roiLead:
      'Modelleer jaarlijkse kostenbesparing en vrijgemaakte uren over 48 werkweken bij 75% autonome afhandeling.',
    faqTag: 'TECHNISCHE BRIEFING',
    faqTitle: 'Technische Vragen Helder Beantwoord',
    faqs: [
      {
        q: 'Hoe snel draait de eerste autonome pipeline in productie?',
        a: 'Twee tot vier weken van architectuur-scoping tot productieverkeer. We bouwen naast uw huidige proces zodat niets stilvalt.',
      },
      {
        q: 'Hebben we een intern ML-team nodig om Farvex te beheren?',
        a: 'Nee. Wij hosten, bewaken, hertrainen bij drift en onderhouden elke koppeling onder SLA — in een eigen EU-VPC of op uw eigen servers.',
      },
      {
        q: 'Hoe koppelt Farvex met Exact Online, SAP of eigen SQL?',
        a: 'Via getypeerde two-phase commit-bruggen, OAuth2 PKCE-tokenrotatie en directe SQL/REST-koppelingen op uw schema.',
      },
      {
        q: 'Wat voorkomt dat een autonome agent een foutieve boeking doet?',
        a: 'Elke agent draait in een deterministische finite state machine. Onzekere extracties of bedragen boven uw limiet pauzeren direct voor menselijke goedkeuring.',
      },
      {
        q: 'Waar worden onze operationele gegevens opgeslagen en verwerkt?',
        a: 'Uitsluitend binnen Europese regio’s (Nederland, Duitsland of Frankrijk) of volledig on-premise. Klantdata traint nooit externe modellen.',
        linkLabel: 'Bekijk beveiliging en dataopslag',
        linkTo: '/security',
      },
    ],
    ctaTitle: 'Vertaal één knellend proces naar een werkende Farvex-blauwdruk.',
    ctaLead:
      'Plan een technisch gesprek van 45 minuten rechtstreeks met onze engineers. Geen verkooppraatje — wel architectuur, rekensommen en een vaste scope.',
    ctaPrimary: 'Vraag Technische Briefing Aan',
    ctaSecondary: 'Lees Praktijkvoorbeelden',
  },
};
