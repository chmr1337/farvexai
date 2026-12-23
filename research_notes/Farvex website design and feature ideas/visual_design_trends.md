# Visual design patterns for premium, trustworthy B2B AI / SaaS / fintech sites (late 2025 to late 2026)

Researched 23 December 2026. How to read these notes:
- Homepages were read as text/HTML only, not seen rendered. Layout, colour and motion claims come from third-party write-ups or design-reference pages and are labelled as such. Check anything that matters in a browser before relying on it.
- "Fresh / standard / tired", effort (S = under 1 day, M = 2 to 4 days, L = 1 week or more, for this React + Vite + Tailwind stack) and most caveats are the researcher's judgement. They appear under Inferences.
- Curated galleries (Awwwards, Godly, Land-book, Lapa, Siteinspire, One Page Love) were not browsed.
- The most data-driven source is one agency's scan of 591 B2B SaaS homepages (Nov 2026, mostly US, heuristic detectors, agency sells the services it writes about). Most other trend sources are vendor or agency opinion.

## Which hero patterns do the best B2B AI and fintech sites use in 2026?

### Takeaway
The dominant premium hero is a short headline, one plain subhead, one or two CTAs and the product itself (screenshot, UI fragments or a scripted demo), with named proof directly underneath. Video and brand-world illustration exist but are secondary; abstract orbs and gradient blobs are called out as generic.

### Cited Findings
| Site | Headline | Hero visual and proof |
|---|---|---|
| [Ramp](https://ramp.com/) | "Time is money. Save both." | Email field + CTA, logo row, live-looking counter. [Design reference](https://styles.refero.design/style/b38702a0-75ab-474c-9106-00b624535825): left-aligned 64px headline over a product screenshot bleeding off the right edge |
| [Mercury](https://mercury.com/) | "Radically different banking" | Likely looping video and animated card stack (inferred from file names); email field; "Launch demo" beside "Open account" |
| [Attio](https://attio.com/) | "Welcome to agentic revenue." | Scripted product demo: timestamped meeting transcript plus Slack-style agent exchange |
| [Harvey](https://www.harvey.ai/) | "Build a Frontier Legal Organization" | Static product screenshot (command centre), then a wall of about 40 client logos |
| [Decagon](https://decagon.ai/) | "The AI concierge for every customer" | Chat bubbles showing concrete tasks (refund, rebooking) |
| [Pennylane](https://www.pennylane.com/en) | Long (about 13 words) | Floating product-UI cards (treasury balance, cash-flow alert, reconciliation %); two audience CTAs |
| [Hebbia](https://www.hebbia.com/) | "Institutional Intelligence" | Video with mobile poster, then eight firm logos. [Design reference](https://designdetails.io/websites/hebbia-com): large serif over dark imagery, black ground, warm office photography |
| [Raft](https://www.raft.ai/) | "The AI Workforce for Supply Chain" | Video link "See it in action"; stat tiles (20M+ tasks, 5M+ shipments) |
| [HappyRobot](https://www.happyrobot.ai) | "Putting agents to work." | Work-email field; customer case cards (DHL, Kuehne+Nagel, CMA CGM) right after. [Studio concept](https://www.ew.studio/work/happyrobot): floating shipping containers over hazy mountains with parallax (live site may differ) |
| [Augment](https://www.goaugment.com) | "Meet Augie, your AI teammate for supply chain." | Trusted-by strip; visual not determinable |
| [Stripe](https://stripe.com) | Infrastructure-to-grow-revenue line (read in Italian) | Wave background art, live "global GDP on Stripe" counter line, logo marquee |

- Design Details' AI-category advice: name a specific job, show the product working, cover trust and safety, put named customers near the CTA; avoid abstract gradients and glowing orbs. Krea shows its model editing real photos; Legora opens on a human face with security certifications in a dark band — [Design Details, AI](https://designdetails.io/categories/ai)
- "Radical simplicity: big type, generous white space, clean product screenshots" with Linear and Attio as examples — [SaaS Landing Page, Aug 2026](https://saaslandingpage.com/articles/5-design-trends-for-saas-and-ai-landing-pages-in-2026/)
- AI-generated imagery behind product screenshots (Cursor, Cofounder) is listed as a 2026 trend — [SaaS Landing Page](https://saaslandingpage.com/articles/5-design-trends-for-saas-and-ai-landing-pages-in-2026/)
- Headlines of 64px or more: 56.7% of companies founded since 2024 vs 41.6% of established vendors; large canvas in the first screen 25.0% vs 10.9% — [Webyansh, 591-site scan](https://webyansh.com/post/saas-website-design-trends)
- A video poster image counts as an LCP candidate; preload it with `fetchpriority="high"` when it is the LCP element; autoplaying video starts downloading immediately even off screen — [web.dev](https://web.dev/learn/performance/video-performance)

### Inferences
| Pattern | Status | Effort | Caveat |
|---|---|---|---|
| Real product UI in the hero (screenshot or live HTML) | Standard, still the most trustworthy | S to M | HTML mock-ups must be legible on phones: crop, do not scale down |
| Scripted live mock-up (Attio style): one document read, checked, booked | Fresh when it shows one real job with real field names | M | Provide pause/replay and a static reduced-motion state; reserve height to avoid layout shift |
| Short video loop (Mercury, Hebbia) | Standard | M (mostly production) | LCP and bytes; WebM + MP4, poster, muted |
| Interactive hero (visitor picks a sample document) | Fresh in this category | M to L | Keyboard operable; must not look like real upload processing if it is scripted |
| Very large type only, no visual | Common at brand-strong firms; weak for an unknown startup | S | Visitors cannot tell what it does |
| Brand-world illustration or 3D (HappyRobot concept) | Distinctive but costly | L | Heavy; drifts from "finance-grade" |
| Photography hero | Rare in AI, natural in logistics | M with a shoot | Stock trucks read as generic |

- For this site the HTML mock-up is already the right medium: it is sharper and lighter than video and can respect theme and language (EN/NL). The gain is in making it tell one specific story rather than adding effects.

### Gaps
- Rossum (the closest category peer) could not be read: rossum.ai returned a 301 to [a Coupa product page](https://www.coupa.com/products/intelligent-document-processing), which was not fetched.
- No source gave conversion data comparing hero types.

## Which typefaces, pairings and treatments are current?

### Takeaway
Two camps: precise sans (often light weight, tight tracking, tabular figures) and an editorial serif headline over a sans body. The serif move is real and measurable, but "cream + serif" is already flagged as the next AI cliché.

### Cited Findings
- Serif headlines: 22.5% of companies founded since 2024 vs 6.6% of established vendors. Inter is still the body font on 20% overall; Geist 14.2% among the newest vs 2.9% — [Webyansh](https://webyansh.com/post/saas-website-design-trends)
- Monotype (a font vendor; one expert, no data) says AI companies pick serifs to seem "more authoritative, trustworthy, nostalgic, and human" (May 2026) — [Monotype](https://www.monotype.com/company/thought-leadership/why-ai-brands-are-obsessed-serif-fonts)
- Serif is called probably the most impactful and most AI-inspired trend of 2026 — [SaaS Landing Page](https://saaslandingpage.com/articles/5-design-trends-for-saas-and-ai-landing-pages-in-2026/)
- Default single font at one weight is listed as an AI tell; monospace labels and eyebrow labels are listed as "second wave" tells — [Codex Design, Nov 2026](https://codexdesign.io/guides/ai-ui-design-tells)
- [Stripe reference](https://styles.refero.design/style/48e5de76-05d5-4c4e-a269-c7c245b291ec): Söhne variable at weight 300 for headings and body, tracking tightening with size (-0.01em to -0.025em), tabular figures on
- [Ramp reference](https://styles.refero.design/style/b38702a0-75ab-474c-9106-00b624535825): Lausanne, a single weight (400), display 64px at line-height 1
- [Hebbia reference](https://designdetails.io/websites/hebbia-com): Edict Display serif headings, Selecta body
- [HappyRobot concept](https://www.ew.studio/work/happyrobot): Tobias display, Suisse Int'l body
- Common typefaces across Design Details' AI entries: Inter, Geist, Diatype — [Design Details](https://designdetails.io/categories/ai)
- A 2026 roundup recommends Instrument Serif + Geist for tech brands wanting warmth (found via search summary) — [Made Good Designs](https://madegooddesigns.com/modern-font-pairings-2026/)

### Inferences
Free pairings (all believed to be on Google Fonts from researcher knowledge; verify before use):
1. **Urbanist (display) + DM Mono (data), keep.** Lowest effort (S). Urbanist's geometric softness is friendly rather than financial; tighten tracking on large sizes, use weight contrast (for example 600 vs 400), and check numerals. If body copy or tables feel airy, add a text face.
2. **Schibsted Grotesk (display and body) + IBM Plex Mono.** Sturdy, news-and-ledger feel; suits finance without the serif cliché.
3. **Newsreader (display, roman) + Geist or Hanken Grotesk (body) + Geist Mono.** Editorial trust; risk of looking like the 2026 Claude/Cursor look, especially on beige. On a sky-blue ground it is less derivative.
4. **Instrument Serif + Instrument Sans.** Popular and therefore already recognisable as a startup default.
- Treatment that is both fresh enough and useful: tabular figures and mono only for machine-read values (IBAN, KvK, VAT, amounts, PO numbers). Mono as decoration (eyebrows on every section, "01 / 02 / 03") is tired.
- Variable fonts: use for weight range in one file; animated weight effects are not worth it for CFO buyers. Self-host and subset (Dutch needs only Latin), use `font-display: swap`.

### Gaps
- Typewolf and Fonts In Use were not reached; no independent data on which faces finance buyers trust.

## Colour and grounds: what is fresh, what is tired, how to use one blue without looking generic?

### Takeaway
Leading fintech sites use a quiet ground, near-black ink, hairlines and one accent reserved for actions and live states. Purple-blue gradients, glow, glass everywhere and blob meshes read as tired or generic. Dark-first is a brand choice, not the norm.

### Cited Findings
- [Ramp reference](https://styles.refero.design/style/b38702a0-75ab-474c-9106-00b624535825): warm off-white canvas #f4f2f0, white cards, one dark band for a counter strip, highlighter #e4f222 only for CTAs, live counters and active states; no gradients, no stock photos, no shadows
- [Stripe reference](https://styles.refero.design/style/48e5de76-05d5-4c4e-a269-c7c245b291ec): white canvas, one indigo for actions, links and icon strokes, 1px section rules, no shadows or blurs (the captured live page did show wave background art, so the reference is partial — [stripe.com](https://stripe.com))
- Purple-to-blue gradient "became the default 'tech' look"; glassmorphism, glow and abstract 3D blobs are tells; late-2026 second wave: cream + serif + terracotta, near-black + one acid accent, hairlines everywhere — [Codex Design](https://codexdesign.io/guides/ai-ui-design-tells)
- "Editorial beige" spread from Claude and Cursor and now signals "AI startup"; dark grounds with vivid yellow/orange accents (HydraDB, Sanity) are a current trend — [SaaS Landing Page](https://saaslandingpage.com/articles/5-design-trends-for-saas-and-ai-landing-pages-in-2026/)
- Dark first screen on 25.4% of 591 homepages; `backdrop-filter` blur on 52.3%; only 2.2% offer a light/dark switch; gradient headlines 1.7%; Spline 3D 0.5% — [Webyansh](https://webyansh.com/post/saas-website-design-trends)
- Glassmorphism: meet text contrast over translucency, "more background blur is better", respect reduce-transparency, use sparingly (June 2024, older) — [NN/g](https://www.nngroup.com/articles/glassmorphism/)
- Hebbia: black ground, white text, one blue button colour #465BFF — [Design Details](https://designdetails.io/websites/hebbia-com)

### Inferences
- **Contrast, computed for the current palette:** #0ea5e9 on white is 2.77:1 and on #e0f2fe 2.42:1, which fails WCAG AA for text (4.5:1) and even the 3:1 used for large text and UI boundaries. Near-black (#0a0a0a) on #0ea5e9 is 7.14:1. #0369a1 is 5.93:1 on white and 5.17:1 on #e0f2fe; #075985 is 6.59:1 on #e0f2fe. So: bright sky for fills with ink text, highlights and diagrams; a darker blue token for links, small labels and focus rings in light mode. #0ea5e9 works as text on dark grounds (6.44:1 on #0f172a).
- One blue without looking generic: (a) give it one meaning, "the agent did or checked this"; pair it with neutral ink for everything else; (b) keep semantic green/amber/red only inside product mock-ups; (c) one full-bleed ink or deep-navy band per page for rhythm (for example the approval or security section); (d) tint neutrals toward the blue rather than using pure grey.
- Fresh enough: flat "ledger" grounds with ruled rows; a faint document/table grid that aligns with real content; a lit panel behind only the hero mock-up; subtle static grain (S, cheap; keep off text).
- Tired: animated gradient mesh (the site's current panel is the closest thing on it to the generic look; consider making it static, subtler or replacing it with a ruled ledger surface), aurora blobs, neon glow borders, glass cards.
- The pale sky-blue ground is unusual in the category, which helps distinctiveness. Do not swap it for beige.

### Gaps
- No credible usage data on grain, mesh or grid textures.

## Layout: bento, sticky storytelling, product framing, rhythm, and explaining a multi-step workflow

### Takeaway
Sites explain workflows as a few labelled steps or a source-to-outcome diagram, not long scroll theatre. Bento is still common but no longer a differentiator; uniform rhythm and three identical cards read as templated.

### Cited Findings
- [Pennylane](https://www.pennylane.com/en): numbered 0 to 3 sequence (connect, AI reconciles, sync, live opportunities)
- [Raft](https://www.raft.ai/): three steps (centralise data, deploy agents, one workspace), then vertical cards (forwarders, customs brokers, trade finance)
- [Loop](https://www.loop.com): three-column flow: sources (contracts, invoices, PDFs, TMS, BOLs, emails, POs) → platform → outcomes; also four role cards including Finance
- [Attio](https://attio.com/): five numbered tabs, plus a workflow canvas showing trigger → agent → if/else → action
- [Augment](https://www.goaugment.com): an SOP document becomes structured steps; unfamiliar cases escalate to a human; long FAQ near the end
- [Decagon](https://decagon.ai/): Build / Optimize / Scale cards; eight metric callouts
- [Ramp](https://ramp.com/): approval workflow as a single diagram image (amount threshold → approvals → vendor notice)
- [Vercel](https://vercel.com) (markdown version): three numbered steps, one short paragraph each
- [Stripe](https://stripe.com) uses a bento to show product range; payments card is a mock checkout with fraud scoring ([page](https://stripe.com)); redesign reported as launched January 2026 with bento and live counter ([podcast summary, low-grade](https://pod.wave.co/podcast/y-combinator-startup-podcast/stripe-head-of-design-katie-dill-breaks-down-their-new-website))
- Ramp framing: max width 1200px, 64 to 128px section gaps, 6 to 16px radii, hairlines — [reference](https://styles.refero.design/style/b38702a0-75ab-474c-9106-00b624535825)
- Linear's product UI refresh (Mar 2026, app not website): dimmer chrome, softer borders, fewer icons; "Structure should be felt not seen" — [Linear](https://linear.app/now/behind-the-latest-design-refresh.md)
- Bento grids: 26.3% of established vendors vs 17.2% of companies founded since 2021 — [Webyansh](https://webyansh.com/post/saas-website-design-trends)
- Scrolljacking: most test participants were at least mildly disoriented; if used, keep it short, below the fold, no direction change, little important text, not on mobile (2023) — [NN/g](https://www.nngroup.com/articles/scrolljacking-101/)
- Tells: everything centred, three identical feature cards, uniform section rhythm, same radius and shadow everywhere — [Codex Design](https://codexdesign.io/guides/ai-ui-design-tells)

### Inferences
| Pattern | Status | Effort | Caveat |
|---|---|---|---|
| Three-stage rail "Document in → Checks → Booked", all visible at once | Clear, durable | S to M | Stack vertically on mobile |
| Sticky scroll of the same three stages (native `position: sticky`, no scroll override) | Common; fine if short | exists | Not scrolljacking only if scroll speed/direction are untouched; unstick on mobile |
| Source → agent → ledger diagram (Loop style) | Standard | M | Provide text equivalent; do not rely on colour |
| Approval/branch diagram with a human-in-the-loop fork | Fresh and very relevant to finance | M | Keep to about 5 nodes |
| Bento | Standard to tired | M | DOM order must match reading order |
| Cropped UI fragments with one annotation each | Current, premium | S | Text in fragments must stay readable (about 12px minimum) |
| Device/laptop frames | Dated for SaaS (Hebbia still uses a laptop shot) | S | Wastes pixels on phones |
- Vary rhythm: wide product section, narrow text section, one dark band, one dense table. Left-align most headings.

### Gaps
- No usability study found comparing bento or framing styles.

## Imagery: photography, 3D, illustration, logos, for an AI company serving a physical industry

### Takeaway
AI sites mostly show product UI and customer logos; photography appears as customer proof and, in logistics, as sector context. With no customers or team imagery, documents themselves are the most honest physical-world material available.

### Cited Findings
- [Stripe](https://stripe.com) case cards use photos of physical places (intersection, storefront, doorstep, newsstand), each in a brand-shaped frame
- [Mercury](https://mercury.com/) testimonials use portraits; [Ramp](https://ramp.com/) testimonials use company logos, not portraits; [Harvey](https://www.harvey.ai/) uses both, plus nine compliance badges
- [Hebbia](https://designdetails.io/websites/hebbia-com): warm office photography, customer interview video, portrait pull-quote
- [HappyRobot](https://www.happyrobot.ai): industry and case cards with images; [studio concept](https://www.ew.studio/work/happyrobot) builds a world of containers
- A 2026 logistics rebrand included photography direction in the guidelines — [OnLogistics, S Evans Design](https://www.sophie-evans.com/work/onlogistics)
- Logo walls appear on 78.8% of established vendors vs 45.0% of the newest; case studies 61.3% vs 26.7%; outcome numbers 41.6% vs 16.7% — [Webyansh](https://webyansh.com/post/saas-website-design-trends)
- Stock imagery, abstract 3D blobs and vague proof ("Trusted by 10,000+ teams", "Sarah K., CEO") are AI tells — [Codex Design](https://codexdesign.io/guides/ai-ui-design-tells)

### Inferences
- Best fit: **realistic sample documents** (a freight bill, CMR waybill, Dutch purchase invoice, customs declaration) with stamps, creases and scan skew, fictional parties clearly marked "sample", and field highlights. Physical, specific, cheap (M). Real customer documents must never be used.
- **Integration marks** (Exact Online, AFAS, SAP) are useful and honest if labelled as integrations that actually work; follow each vendor's brand rules and do not imply partnership (S).
- A **small commissioned photo set** (warehouse desk, dock paperwork, a port) later (L, budget). Founder photo and a short about page would add trust that no visual effect replaces; the brief says neither exists today.
- Avoid: AI-generated trucks or people (credibility risk with finance buyers), isometric illustration (dated), logo walls without real customers.
- **Honesty flag:** project memory records that there are no customers yet and that the site's case studies are fictional. Premium styling on invented customers, quotes or figures is a trust and legal risk; label them as illustrative scenarios or remove them.

### Gaps
- No independent evidence on photography's effect on B2B conversion.

## Motion and micro-interactions: what is standard, what is excessive?

### Takeaway
Standard is restrained, short and explanatory: one entrance, brief colour/opacity transitions, one diagram or demo that animates to explain. Fade-in on every section, scroll takeover and unpausable loops are the annoying end.

### Cited Findings
- Fades over 500 ms feel slow; test 100 to 400 ms; animate each element once; avoid competing text+image fades; avoid on mobile (Dec 2023) — [NN/g](https://www.nngroup.com/articles/scroll-fading-101/)
- Moving, blinking or scrolling content that starts automatically, lasts over 5 seconds and runs beside other content needs a pause/stop/hide mechanism (Level A); hover/focus-only pausing is not enough — [WCAG 2.2.2](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html)
- Ramp reference: 0.3 to 0.4s ease-out on colour, background, border — [Refero](https://styles.refero.design/style/b38702a0-75ab-474c-9106-00b624535825)
- Live counters: [Ramp](https://ramp.com/), [Stripe](https://stripe.com)
- Newest-company adoption: Lenis smooth scroll 18.3% vs 8.0%; Lottie 8.3% vs 21.2% (falling); reduced-motion rules on 71.1%; CSS scroll-driven animations 13.4%; view transitions 2.5% — [Webyansh](https://webyansh.com/post/saas-website-design-trends)
- "Fade-in on every section" is a tell — [Codex Design](https://codexdesign.io/guides/ai-ui-design-tells)

### Inferences
- **Compliance issue to check now:** the scrolling document-type marquee and a continuously animating gradient mesh likely need a visible pause control (2.2.2), plus a `prefers-reduced-motion` static state. Simplest fix: replace the marquee with a static wrapped list (S).
- Good: state changes in the mock-up (field read → check passes → booked), a short number roll-up once for real figures only, hover states that reveal the source page of a citation, 150 to 250 ms page cross-fades.
- Avoid: smooth-scroll libraries, cursor effects, parallax, typewriter headlines, counters on invented numbers.
- Animate only transform and opacity; pause off-screen loops with IntersectionObserver.

### Gaps
- No 2026 NN/g update found on scroll animation; the NN/g articles cited are from 2023.

## Dark mode, navigation, footers and finishing details

### Takeaway
Polish shows in restraint and completeness: a simple sticky header, a footer that carries trust facts, visible focus, correct social images and a real 404. A theme toggle is optional and only worth keeping if every mock-up works in both themes.

### Cited Findings
- Only 2.2% of 591 B2B SaaS homepages offer a light/dark switch; skip-to-content link on 20.5% — [Webyansh](https://webyansh.com/post/saas-website-design-trends)
- Large vendors use mega menus ([Mercury](https://mercury.com/), [Attio](https://attio.com/), [Harvey](https://www.harvey.ai/)); Pennylane's nav is minimal ([page](https://www.pennylane.com/en))
- Mega menus suit large sites; hover delay about 0.5s before opening; make each top item also a normal page (2017, old) — [NN/g](https://www.nngroup.com/articles/mega-menus-work-well/)
- Footers: multi-column links plus address and regulatory text (Ramp, Mercury); compliance row (HappyRobot lists SOC 2, ISO 27001, GDPR, EU AI Act and more; Loop shows badges and an Accessibility link) — [Ramp](https://ramp.com/), [HappyRobot](https://www.happyrobot.ai), [Loop](https://www.loop.com)
- Harvey offers a region selector (US, EU, AU) — [Harvey](https://www.harvey.ai/)
- Hebbia closes with an oversized wordmark — [Design Details](https://designdetails.io/websites/hebbia-com)
- Visible placeholder text was found on live pages (Loop nav "Lorem ipsum" and a form error string; a Decagon tab placeholder and "© 0000" in captured text, possibly client-rendered) — [Loop](https://www.loop.com), [Decagon](https://decagon.ai/)
- Client-rendered Vite SPAs are 14.2% of newest sites; AI crawlers such as ChatGPT's and Claude's do not run JavaScript (Vercel study, Dec 2024, as cited) — [Webyansh](https://webyansh.com/post/saas-website-design-trends)
- SVG favicon can carry light/dark variants; add ICO and apple-touch-icon fallbacks — [specification.website](https://specification.website/spec/foundations/favicons/), [frontendchecklist](https://frontendchecklist.io/rules/html/favicons)
- OG image 1200×630; custom 404 returning real HTTP 404; `color-scheme` meta to avoid white flash — [veda.ng checklist](https://veda.ng/site-checklist); SVG OG images are generally ignored, use PNG — [tionosulis](https://tionosulis.github.io/posts/svg-og-image-social-media/)

### Inferences
- About 8 pages does not need a mega menu: flat sticky header, a small Solutions dropdown for six agents, always-visible "Book a briefing", EN/NL switch.
- Footer for trust: EU hosting statement, KvK and VAT numbers, address, security/checklist/glossary/calculator links. Show only certifications actually held.
- Finishing (all S except prerendering, M): 2px focus ring in darker blue with offset; skip link; per-page, per-language OG images and titles; `hreflang`; branded 404 (for example a "document not matched" card); prerender static routes so crawlers and link previews see content; `theme-color` per theme.

### Gaps
- No current authoritative source on 404 design, social images or sticky-header behaviour beyond checklists.

## What makes a site read as an "AI-generated template" in 2026, and how do good sites avoid it?

### Takeaway
It is the sum of defaults: centred hero with gradient glow, three identical icon cards, Inter at one weight, vague copy and proof, stock section order. The "tasteful" replacements (cream + serif, mono eyebrows, hairlines) are becoming defaults too, so specificity is the only durable fix.

### Cited Findings
- Six tells: "The AI-powered [X] for modern [Y]" headline; centred hero with purple-indigo blob; three-card row with emoji or thin-line icons; indigo/violet on white; hero → logos → three features → testimonial → pricing → CTA; copy that could belong to anyone — [Superdesign, Jul 2026 (vendor)](https://superdesign.dev/blog/fix-generic-ai-landing-page)
- Twelve tells include same radius/shadow everywhere, glass and glow, filler words ("seamless", "Unlock the power of"), vague social proof; second wave includes cream-serif-terracotta, eyebrows, "01/02/03", mono labels, hairlines, fade-in everywhere; "each fix becomes the next default" — [Codex Design, Nov 2026 (vendor)](https://codexdesign.io/guides/ai-ui-design-tells)
- A quoted critique of the tired formula: "a vague headline in a gradient background, followed by a floating mockup and a wall of logos" — [Webyansh](https://webyansh.com/post/saas-website-design-trends)

### Inferences
- Avoidance: copy a finance manager would say; real domain detail in every visual (IBAN mod-97, KvK, three-way match, G/L account); sections ordered by the buyer's questions (what, can I trust it, what happens when it is wrong, how long, what next); asymmetry; one custom motif derived from the work (check row, stamp, ledger line) reused everywhere.
- Current risks on this site, from the brief: gradient mesh, marquee, soft cards everywhere, mono accents.

### Gaps
- No user research measuring whether B2B buyers notice or penalise these tells.

## Shortlist: visual ideas that fit this site best

### Takeaway
Spend effort on showing one document being read, checked, approved and booked with real domain detail, and on removing the generic and inaccessible bits. Do the accessibility items first.

### Cited Findings
- Basis: product-in-action heroes and named specific jobs ([Design Details](https://designdetails.io/categories/ai)); pause control for auto-motion ([WCAG](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html)); short, non-hijacking scroll ([NN/g](https://www.nngroup.com/articles/scrolljacking-101/)); restrained single accent ([Ramp reference](https://styles.refero.design/style/b38702a0-75ab-474c-9106-00b624535825)).

### Inferences
| # | Idea | Why it fits | Effort |
|---|---|---|---|
| 1 | Hero mock-up as one scripted story: freight bill arrives, fields light up, each check ticks, one mismatch asks for approval, booked in Exact/AFAS/SAP; static final state for reduced motion | Shows the whole offer without people or customers | M |
| 2 | Fix the accent system: darker blue for text/links/focus, bright sky for fills with ink; "blue = the agent checked this" | Current accent fails contrast on light grounds; gives one blue a meaning | S |
| 3 | Pause control or static replacement for marquee; calm or retire the gradient mesh | Accessibility plus removes the most generic elements | S |
| 4 | A signature "check row" motif (label, value in mono with tabular figures, source, pass/flag) reused in mock-ups, diagrams, OG images, 404 | Ownable, finance-native, not copied | M |
| 5 | Realistic marked-as-sample documents with highlight boxes linked to extracted fields | Physical-world texture for logistics with no photography | M |
| 6 | Three-stage rail "in → checks → booked" with a visible human-approval fork; sticky version on desktop only | Answers "what if it is wrong?" which CFOs ask | M |
| 7 | One ink-dark band for security/control (EU hosting, audit trail, approval rules) with flat facts, no invented badges | Rhythm and trust | S |
| 8 | Type refinement: keep Urbanist + DM Mono with tighter display and tabular numerals, or trial Schibsted Grotesk + IBM Plex Mono | Cheap premium gain without the serif cliché | S |
| 9 | Make the cost calculator a visual centrepiece: inputs beside a live "today vs with agents" ledger, assumptions shown; embed a teaser on Home | Honest numbers replace customer stats a new company lacks | M |
| 10 | Replace or relabel fictional case studies as "worked scenarios", styled as annotated document journeys; drop unproven big figures | Trust; avoids the invented-proof tell | S to M |
| 11 | Finishing pack: adaptive SVG favicon, EN/NL OG images, focus rings, skip link, branded 404, footer with KvK/VAT/address, prerendered routes | Separates polished from average; helps link previews and AI crawlers | S (prerender M) |
| 12 | Six-agent Solutions index as a dense table or list (document type, checks, books into) instead of six identical cards | Avoids the card-grid tell; scannable for operations leads | S to M |

Keep but test: the dark-mode toggle (rare on peers; worth it only if every mock-up is verified in both themes).

### Gaps
- Recommendations are not validated with buyers and were made without viewing the current site or competitor pages rendered.
