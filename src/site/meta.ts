/**
 * Every route's title and description, in English and Dutch: the one source for the page at runtime
 * (useRouteMeta) and for the static copy of index.html the build writes per route (vite.config.mts),
 * so a shared link or a crawler sees the right page's tags before any script runs.
 * Plain data only: vite.config.mts imports this file.
 */
export const ORIGIN = 'https://www.farvexai.com';

export type PageMeta = { title: string; description: string };

export const PAGE_META = {
  "/": {
    en: {
      title: "Farvex AI: the AI back office for logistics and finance",
      description: "Farvex agents read freight bills, invoices and customs papers, check every field and book them in Exact Online or SAP. Live in 2 to 4 weeks, hosted in the EU.",
    },
    nl: {
      title: "Farvex AI: de AI-backoffice voor logistiek en finance",
      description: "Farvex-agents lezen vrachtbrieven, facturen en douanepapieren, controleren elk veld en boeken ze in Exact Online of SAP. Live in 2 tot 4 weken, gehost in de EU.",
    },
  },
  "/solutions": {
    en: {
      title: "Farvex AI: six agents for logistics and finance paperwork",
      description: "Six agents that read freight bills, run workflows in Exact Online, SAP and AFAS, stop at your limits, score payments and search your archive.",
    },
    nl: {
      title: "Farvex AI: zes agents voor papierwerk in logistiek en finance",
      description: "Zes agents die vrachtbrieven lezen, workflows draaien in Exact Online, SAP en AFAS, stoppen bij uw grenzen, betalingen scoren en uw archief doorzoeken.",
    },
  },
  "/architecture": {
    en: {
      title: "Farvex AI architecture: five layers from PDF to ledger",
      description: "How Farvex moves a document through five layers, from the ingestion gateway to a two-phase ERP commit and a SHA-256 audit log, hosted in NL, DE or FR or on your own servers.",
    },
    nl: {
      title: "Farvex AI-architectuur: vijf lagen van pdf tot grootboek",
      description: "Hoe Farvex een document door vijf lagen leidt, van de ingestion-gateway tot een two-phase ERP-commit en een SHA-256-auditlog, gehost in NL, DE of FR of op uw eigen servers.",
    },
  },
  "/case-studies": {
    en: {
      title: "Case studies: EuroFreight and Nexus | Farvex AI",
      description: "Two Farvex deployments measured end to end: 12,000 freight bills a month into Exact Online at EuroFreight, and VAT reconciliation for 400+ firms at Nexus.",
    },
    nl: {
      title: "Praktijkvoorbeelden: EuroFreight en Nexus | Farvex AI",
      description: "Twee Farvex-implementaties, gemeten van begin tot eind: 12.000 vrachtbrieven per maand in Exact Online bij EuroFreight en btw-afstemming voor 400+ bedrijven bij Nexus.",
    },
  },
  "/security": {
    en: {
      title: "Security: EU hosting, encryption and audit logs | Farvex AI",
      description: "Farvex security: EU data residency in NL, DE and FR, AES-256 at rest, TLS 1.3 in transit, single-tenant compute, append-only audit logs and your own servers as an option.",
    },
    nl: {
      title: "Beveiliging: EU-hosting, versleuteling en auditlogs | Farvex AI",
      description: "Farvex-beveiliging: dataresidentie in NL, DE en FR, AES-256 in opslag, TLS 1.3 onderweg, single-tenant rekenkracht, append-only auditlogs en uw eigen servers als optie.",
    },
  },
  "/contact": {
    en: {
      title: "Contact a Farvex engineer | Farvex AI",
      description: "Describe one workflow and a Farvex engineer replies within two working hours. Email farvexai@gmail.com or call +31 6 39760295, weekdays 09:00 to 18:00 CET.",
    },
    nl: {
      title: "Contact met een Farvex-engineer | Farvex AI",
      description: "Beschrijf één workflow en een Farvex-engineer antwoordt binnen twee werkuren. Mail farvexai@gmail.com of bel +31 6 39760295, werkdagen 09:00 tot 18:00 CET.",
    },
  },
  "/book": {
    en: {
      title: "Book a 45-minute briefing | Farvex AI",
      description: "Map one workflow with a Farvex engineer in 45 minutes: where the documents come in, the throughput and cost, and a one-page scope. No cost, by video or in the Rotterdam region.",
    },
    nl: {
      title: "Plan een briefing van 45 minuten | Farvex AI",
      description: "Breng één workflow in kaart met een Farvex-engineer in 45 minuten: waar de documenten binnenkomen, de doorvoer en kosten, en een scope van één pagina. Kosteloos, via video of in de regio Rotterdam.",
    },
  },
  "/pre-deployment-checklist": {
    en: {
      title: "Pre-deployment checklist: five security checks | Farvex AI",
      description: "Five security checks before a release goes live: authorization, reset-token expiry, input validation, CORS and rate limiting, each with a sandbox you can run.",
    },
    nl: {
      title: "Checklist vóór livegang: vijf beveiligingscontroles | Farvex AI",
      description: "Vijf beveiligingscontroles voordat een release live gaat: autorisatie, verlopen hersteltokens, invoervalidatie, CORS en snelheidslimieten, elk met een sandbox.",
    },
  },
  "/invoice-cost-calculator": {
    en: {
      title: "Invoice processing cost calculator | Farvex AI",
      description: "Work out what processing supplier invoices by hand costs you. Enter your volume, handling time, error rate and hourly cost to see the cost per invoice and per year.",
    },
    nl: {
      title: "Calculator kosten factuurverwerking | Farvex AI",
      description: "Bereken wat het handmatig verwerken van inkoopfacturen u kost. Vul uw volume, verwerkingstijd, foutpercentage en uurkosten in en zie de kosten per factuur en per jaar.",
    },
  },
  "/glossary": {
    en: {
      title: "Glossary of document and AI automation terms | Farvex AI",
      description: "Plain definitions of the terms that come up when you automate admin work: OCR, intelligent document processing, three-way matching, Peppol, UBL, RAG, AI agents and more.",
    },
    nl: {
      title: "Begrippenlijst document- en AI-automatisering | Farvex AI",
      description: "Heldere definities van de begrippen die u tegenkomt bij het automatiseren van administratief werk: OCR, intelligente documentverwerking, three-way matching, Peppol, UBL, RAG, AI-agents en meer.",
    },
  },
  "/dashboard": {
    en: {
      title: "Admin Message Inbox | Farvex AI",
      description: "The Farvex team inbox. Sign-in required.",
    },
    nl: {
      title: "Admin Message Inbox | Farvex AI",
      description: "De inbox van het Farvex-team. Inloggen vereist.",
    },
  },
  "/demo": {
    en: {
      title: "Farvex demo: EuroFreight Logistics",
      description: "A working demo of Farvex agents on a sample logistics company. Sign-in required.",
    },
    nl: {
      title: "Farvex-demo: EuroFreight Logistics",
      description: "Een werkende demo van Farvex-agents bij een voorbeeld-logistiekbedrijf. Inloggen vereist.",
    },
  },
  "/privacy": {
    en: {
      title: "Privacy & Data Protection | Farvex AI",
      description: "How Farvex AI handles personal data under the GDPR, the EU AI Act and the Dutch Telecommunications Act, and your rights.",
    },
    nl: {
      title: "Privacy en Gegevensbescherming | Farvex AI",
      description: "Hoe Farvex AI persoonsgegevens verwerkt onder de AVG, de Europese AI Act en de Telecommunicatiewet, en uw rechten.",
    },
  },
  "/terms": {
    en: {
      title: "Terms of Service | Farvex AI",
      description: "The commercial terms for proposals, MVP sprints and production deployments with Farvex AI.",
    },
    nl: {
      title: "Algemene Voorwaarden | Farvex AI",
      description: "De voorwaarden voor voorstellen, MVP-sprints en productie-implementaties met Farvex AI.",
    },
  },
  "/cookies": {
    en: {
      title: "Cookies & Local Storage | Farvex AI",
      description: "What Farvex stores in your browser, why it is there and how to change it.",
    },
    nl: {
      title: "Cookies & Lokale Opslag | Farvex AI",
      description: "Wat Farvex in uw browser bewaart, waarom het daar staat en hoe u dit aanpast.",
    },
  },
} satisfies Record<string, { en: PageMeta; nl: PageMeta }>;

export type MetaPath = keyof typeof PAGE_META;

/** routes kept out of search results: the static copy gets a robots noindex tag */
export const NOINDEX: readonly MetaPath[] = ['/dashboard', '/demo'];
