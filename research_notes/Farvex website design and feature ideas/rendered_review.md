# Rendered review: the site itself and 23 reference sites

Written by the coordinator on 23 December 2026 from browser screenshots, because the other notes read pages as text only. Site screenshots: the local build at 1440x900 and 390 wide. Reference screenshots: the public homepages of Linear, Stripe, Ramp, Mercury, Attio, Clay, Rossum (now redirects to Coupa), Hebbia, Harvey, Decagon, Sierra, Pennylane, Qonto, Mollie, Raft, Loop, Vic.ai, Flexport, Legora, Mistral, HappyRobot, Payhawk and Forto, captured the same day. Vercel timed out. Statements below are what the screenshots show; opinions are marked (opinion).

## Corrections to the site description given to the researchers
- There is NO dark-mode toggle in the current site. That came from an outdated design.md. Ignore advice about polishing the existing toggle.
- The FAQ is NOT an accordion: all answers are open.
- Pause buttons ALREADY exist (32px, visible) on the marquee, the hero, the gradient panel, the hub diagram and the looping mock-ups. Do not recommend adding pause controls. (32px passes the 24px WCAG 2.2 AA target size; 44px would be comfier on touch.)
- Links and focus rings already use near-black ink, not the sky accent. The accent-as-text contrast problem is limited to menu and footer link hover colours, one checklist console tone, and small highlighted figures in the proof diagram.
- No text on the marketing pages labels the customer content as illustrative or fictional.

## What the site looks like today
- Strong: clear headline, one obvious main button, consistent grid and type, product UI instead of stock art, clean on mobile with no sideways scroll.
- One ground colour nearly everywhere: of nine homepage sections plus the closing, only "Three places to run Farvex" has a different (white) ground. No dark, photographic or strongly coloured band. The page is 9,900px tall at 1440.
- Visual panels are flat grey-blue (about #c6d1de) next to the pale blue page, which looks muted and slightly unfinished (opinion).
- Hero visual: the invoice is four short paragraphs of prose with the lower half of the page blank. It does not look like a real freight invoice (no letterhead, line-item table, totals block, stamp or barcode). The callout flags a surcharge on invoice BK-3381 while the chip below says "Booked" for a different document, FX-9851, so the story reads as "flagged, then booked".
- "Documents Farvex reads" is mostly empty space: one line of moving words and three small text columns. It names document types without showing a single document.
- "How a freight bill gets booked" shows file icons rather than the documents.
- Integrations diagram: the heading says "Books into Exact Online, AFAS and SAP", but the diagram shows SAP, Salesforce, HubSpot, Slack, PostgreSQL, Kafka, AWS and Azure. Exact Online and AFAS are missing.
- No photograph, person or physical logistics anywhere.
- Customers page kicker reads "Rotterdam and Amsterdam, in production" and the h1 "Two deployments, measured end to end". There are no customers.
- Speed claims (94 ms a page, 118 ms from bill to Exact Online) do not fit a product that reads documents with a large language model, which takes seconds. A visitor using the demo would see this.
- EU claims: the homepage says documents stay in EU regions only and archive search calls no external APIs; the demo's upload screen says documents are read by Claude (Anthropic) outside the EU.

## What the reference sites do, as rendered
- Photography or realistic scenery leads the first screen on Sierra, Pennylane, Mollie, Flexport, Forto, Legora, Decagon and Raft; HappyRobot sets small photographs into a line grid. Among the five logistics names, Flexport and Forto use container ships, HappyRobot photographs, Raft a rendered landscape and Loop isometric trucks and warehouses. All five show a world beyond the interface.
- Pennylane (finance, European) floats small product cards over a photograph of a person at work. Flexport floats its dashboard over a photograph of a container ship at sea.
- Pages change ground as you scroll: Stripe (white, deep indigo, white), Payhawk (white, dark green, white, pale blue), Forto (white, navy, cream), Loop (white, black bands, one green band), HappyRobot (off-white, grey, taupe), Mistral (cream, navy, red and orange blocks). Linear and Hebbia stay dark throughout, so one ground is possible, but they carry it with dense product UI.
- Accent colour is usually one saturated colour used sparingly on neutral grounds: Ramp lime, Loop yellow, Forto blue, Payhawk green.
- Headline type: 44 to 120px, mostly weight 400 to 600 with tight tracking. Harvey uses a serif. Mono faces appear for small labels on Flexport, Mollie, HappyRobot. The site's 500-weight Urbanist headline sits inside this range; type is not its problem (opinion).
- Interactive openers: Vic.ai's first screen is a fill-in sentence (role, company, industry, invoices a month, ERP) that tailors the page. Payhawk shows an agent ticking off steps live. Ramp runs a ticker of agents at work today.

## Visual priorities that follow (opinion)
1. Give the page rhythm: one deep navy or near-black band and one white band, so sections stop blending together. Small.
2. Make the hero document look like a real Dutch freight invoice or CMR, and let one document go from read, to flagged, to approved, to booked. Medium.
3. Bring in the physical world: licensed photographs of Rotterdam port, trucks, a loading dock or paperwork on a desk, with product cards over them. Must be labelled as stock in credits and never presented as a customer. Small to medium.
4. Replace the flat grey-blue panels with white, deep navy or photograph grounds. Small.
5. Turn the marquee section into a row of actual sample documents (CMR, freight invoice, customs annex, UBL) that open or show their extracted fields. Medium.
6. Put Exact Online and AFAS in the integrations diagram and drop tools these buyers do not book into. Small.
7. A founder photograph and short About page. Small, needs a real photo.
