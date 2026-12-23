# Interactive features and modern front-end techniques for a B2B AI marketing site (state: 23 Dec 2026)

Context checked in the repo: React and react-dom ^19.3.1, Vite ^8.4, Tailwind ^4.3, react-router-dom ^7.18, `@anthropic-ai/sdk`, `@vercel/analytics`; no animation library. The demo code references the model `claude-opus-5-5`.

Effort key: **S** = up to about a day, **M** = a few days, **L** = a week or more (judgement, not sourced).

## 1. Interactive product experiences

### Takeaway
Interactive demos are now common (18% of ~5,000 B2B SaaS sites have an interactive-demo CTA) and are usually promoted above the fold or in the navbar, but every conversion-lift figure found is vendor-published and not from a controlled test. For this site, a **no-upload sample-document playground** built on the existing demo gets most of the value with little of the privacy, abuse and cost risk of public upload.

### Cited Findings
Benchmarks (all from Navattic, a demo vendor, covering 40,000+ demos built on its platform; treat as vendor claims) — [Navattic 2026 report](https://www.navattic.com/report/state-of-the-interactive-product-demo-2026):
- 18% of the same ~5,000 B2B SaaS sites sampled yearly have an interactive-demo CTA; "Book a demo" CTA 61%, free trial 22%.
- Top 1% demos: 56% engagement (past step 1), 48% completion, 71% CTA click-through. Top 10%: 53% / 40% / 32%. Top 25%: 55% / 43% / 29%. These tiers are ranked by CTR and are a best-case ceiling, not an average. Logistics tech (top 10%): 53% / 36% / 32%; fintech: 57% / 47% / 38%.
- "Interactive demos have a 12% higher conversion rate than product videos" (compared against Wistia's 2025 video data, so not a like-for-like test).
- 80% of top-performing demo CTAs are visible above the fold or in the navbar; 52% of top sites place demos on more than one page; most are linked out via a CTA.
- Practice: 5–13 steps per flow, 25–30 words per step, multiple flows (57% completion vs 35% single-flow). Visitors spend twice as long on desktop as mobile; 47% of top demos have no mobile strategy beyond an alert or nothing.
- Marketing-use demos average 2.3 minutes.

Vendor customer stories (no published methodology; not comparable with one another):
- Zapier reported a 70% increase in contact-sales submissions with Arcade — [Arcade](https://www.arcade.software/post/zapier).
- Labelbox reported a 30% lift in MQLs — [Arcade](https://www.arcade.software/post/labelbox).
- PDQ reported 3.19% → 6.14% conversion (+92%) with Storylane, a before/after comparison rather than a randomised test — [Storylane](https://www.storylane.io/customer-stories/how-pdq-proved-a-92-conversion-lift-from-their-storylane-demo).
- Storylane's 2026 statistics post claims 24% vs 3% conversion for demo users vs the traditional path; this is correlational (demo users self-select) — [Storylane](https://www.storylane.io/blog/interactive-demo-statistics-2026).

Named examples seen:
- Upload **or** pick a sample: Google Document AI's try page (20 MB limit) — [Google Cloud](https://docs.cloud.google.com/document-ai/docs/try-docai); Microsoft Document Intelligence Studio (sample or own file, prebuilt invoice models) — [Microsoft Learn](https://learn.microsoft.com/en-us/azure/ai-services/document-intelligence/quickstarts/try-document-intelligence-studio?view=doc-intel-4.0.0). Both are cloud-developer tools, not marketing homepages.
- Standalone extraction playground: [LLMWhisperer playground](https://pg.llmwhisperer.unstract.com/) (a JavaScript app; advertised as free with no signup in search results, not tested).
- Self-guided product tour linked from the site with copy for CFOs: [Vic.ai](https://www.vic.ai/) ("Take the product tour"), which also offers an "AP Health Quiz".
- Short step-by-step product clips on the product page plus a savings calculator: [Ramp accounts payable](https://ramp.com/accounts-payable).
- "Try for free" leading to a platform where sample documents are uploaded: [Mindee](https://www.mindee.com/), [Reducto](https://reducto.ai/) (developer sign-up).
- ROI calculators in AP automation: [Tipalti](https://tipalti.com/ap-roi-calculator/), [MineralTree](https://www.mineraltree.com/roi/). No independent conversion evidence found.

Model cost, privacy and abuse facts for live upload:
- PDF pages typically use 1,500–3,000 text tokens each (plus the page image) — [Claude PDF docs](https://platform.claude.com/docs/en/build-with-claude/pdf-support).
- List prices per million tokens (input/output): Opus 5.5 $4/$20; Sonnet 5.5 and 5.6 $2/$10; Haiku 5.5 $0.10/$0.50 for prompts up to 100k tokens — [Claude pricing](https://platform.claude.com/docs/en/about-claude/pricing).
- **First-party Claude API data residency: inference can be `global` (default) or `us` only, and the only workspace (at-rest) geography is `us`. There is no EU option** — [Claude data residency](https://platform.claude.com/docs/en/manage-claude/data-residency).
- API inputs and outputs are deleted within 30 days by default, with listed exceptions (for example the Files API, other agreements, policy violations) — [Anthropic Privacy Center, 1 Jul 2026](https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data).
- Vercel WAF rate limiting: Hobby gets 1 rule per project, Pro 40; fixed window 10 s to 10 min; keys IP or JA4 — [Vercel docs](https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting).
- Cloudflare Turnstile is a CAPTCHA alternative usable on any site without routing traffic through Cloudflare — [Cloudflare](https://developers.cloudflare.com/turnstile/).

### Inferences
- **Important for the site's claims:** "hosted in the EU" must not be read by a visitor as "your uploaded document is processed in the EU" if the demo calls the first-party Claude API. Options: run Claude through a cloud provider's EU region (verify model availability and terms; not researched), or state plainly on the upload screen where processing happens, or offer samples only publicly. This should also be checked for the production product and the security checklist page.
- Estimated model cost for a 2-page invoice (about 10k input + 1.5k output tokens, assumed): ~$0.07 on Opus 5.5, ~$0.035 on Sonnet, ~$0.002 on Haiku 5.5. Per run it is small; the risk is scripted abuse and multi-call agent loops, so set a hard provider spend cap.
- **Sample playground (no upload), M.** Pick a synthetic freight bill / invoice / customs paper; replay a recorded agent run with fields highlighting, checks ticking (IBAN, VAT, KvK, PO), one deliberate mismatch that raises an approval, then "booked" and audit log. Implement as static JSON plus React state (`useReducer` timeline), reusing the demo's document view; lazy-load the route with `React.lazy`. Zero model cost, no personal data, deterministic, works offline. Label it "recorded run on sample documents". Caveat: finance buyers must not be led to think checks against VIES/KvK are live if replayed.
- **IBAN checksum widget, S.** The mod-97 check is pure client-side code and genuinely real; a visitor can type an IBAN and see it validated without sending anything.
- **Try your own document, L.** Only after the playground. Put it behind a work-email or passcode step ("ask for a live demo code"). Server side: size/page/type limits, one-time Turnstile token, per-IP rate limit, daily spend cap, no storage (process in memory), no document content in logs or analytics, consent text naming the processor and location, a data processing agreement with the model and host providers, and prompt-injection-safe handling (document text is data; the demo must not have real side effects). Uploaded invoices contain personal data (sole traders' names, IBANs), so GDPR transparency and processor duties apply (general GDPR knowledge; get legal review).
- **Guided tour, S–M.** A self-built 5–8 step overlay on the existing live mock-ups avoids a third-party iframe, its cost and its trackers. Arcade/Navattic/Storylane add analytics and no-code editing, which matter once a sales team iterates; if used, load behind a click-to-play poster.
- **Before/after comparison, S.** Toggle or range slider between "manual: 9 steps in 4 systems" and "agent: 1 approval". Use `<input type="range">` with `clip-path` so it is keyboard-accessible; do not rely on dragging only (WCAG 2.5.7).
- **ROI calculator upgrades, S.** Shareable URL state, visible assumptions, live-updating result with tabular figures, "copy summary for your CFO" / print stylesheet, and a "Book a briefing with these numbers" CTA. Show the formula; finance buyers will test it.
- **Placement:** a "Watch it book an invoice" secondary CTA beside "Book a briefing" in the hero and nav, with the playground embedded one section down. Keep one primary action.

### Gaps
- No independent or A/B-tested evidence on the conversion effect of demos, upload playgrounds, before/after sliders or calculators was found.
- No verified current example of a named AP/logistics vendor offering no-login upload-your-own on its marketing homepage. Rossum's site returned 403 to automated fetching. Nanonets, Stampli and Klippa demo offerings were not confirmed.
- No pricing comparison for Arcade/Navattic/Storylane/Supademo was collected.

## 2. On-site AI assistants

### Takeaway
An assistant is optional for this site and higher-risk than a good FAQ: the company is liable for what its bot says, and since 2 August 2026 the EU AI Act requires visitors to be told they are talking to an AI.

### Cited Findings
- Moffatt v. Air Canada (2024 BCCRT 149): a Canadian tribunal held the airline responsible for wrong information given by its website chatbot and rejected the "separate entity" defence — [American Bar Association](https://www.americanbar.org/groups/business_law/resources/business-law-today/2024-february/bc-tribunal-confirms-companies-remain-liable-information-provided-ai-chatbot/). (Small-claims tribunal, Canadian law.)
- AI Act Article 50 transparency duties (including telling people they interact with an AI system) applied from 2 August 2026 and were not postponed by the Digital Omnibus, which delayed high-risk rules — [Jones Walker](https://www.joneswalker.com/en/insights/blogs/ai-law-blog/yes-august-2-still-matters-the-eu-approved-a-high-risk-ai-delay-but-most-trans.html), [AI Act Blog NL](https://www.aiactblog.nl/en/posts/article-50-transparency-deadline-2-august-2026). Secondary sources; EUR-Lex text not checked.
- Intercom Fin costs $0.99 per outcome (at most one per conversation), plus $19 per seat/month if using Intercom's helpdesk; spending limits are available — [fin.ai/pricing](https://fin.ai/pricing). Fin is aimed at customer support; Anthropic is quoted there as a user (support, not pre-sales).
- Deferring a chat widget behind a static "facade" that loads the real widget on click is Chrome's recommended pattern; the Lighthouse audit for it was removed in Lighthouse 13, but the technique still applies — [Chrome for Developers](https://developer.chrome.com/docs/lighthouse/performance/third-party-facades).

### Inferences
- **If built, "Ask about security and integrations", M.** A Vercel function calling a small model (Haiku 5.5) with the whole FAQ, glossary and checklist in the system prompt (small enough; no vector database). Rules: answer only from that text, cite the page section with a link, never quote prices, timelines, legal or compliance commitments beyond published wording, otherwise "ask us in a briefing". Label it as AI in the UI, offer a human route, do not auto-open, no sounds, no proactive pop-ups. Cap turns and message length, rate-limit, do not store transcripts by default (or say so). Stream responses; announce them with a polite live region.
- Caveat: for an early-stage company with no published pricing, most interesting questions have the answer "book a briefing"; the assistant may frustrate. Also the same EU-processing point as section 1 applies to typed messages.
- A cheaper first step (S): a searchable FAQ/glossary inside the Cmd+K palette.
- A full Fin/Intercom deployment (S to install, ongoing cost and third-party script) is not warranted pre-customers.

### Gaps
- No reliable 2026 data on conversion impact of pre-sales AI chat on B2B marketing sites.
- No verified named examples of pre-sales LLM widgets on comparable B2B sites.

## 3. Modern CSS and browser APIs

### Takeaway
2026 closed several gaps: scroll-driven animations (27 Oct), cross-document view transitions and anchor positioning (8 Dec) are now Baseline Newly available, so they can be used as progressive enhancement; users on older browsers still need a graceful fallback.

### Cited Findings
Baseline data from the Web Platform Dashboard API (`api.webstatus.dev/v1/features/<id>`, queried 23 Dec 2026). Versions = first supporting Chrome / Firefox / Safari.

| Feature | Baseline | Chrome / Firefox / Safari | Source |
|---|---|---|---|
| Same-document View Transitions | Newly, 14 Oct 2025 | 111 / 144 / 18 | [link](https://webstatus.dev/features/view-transitions) |
| Cross-document View Transitions | Newly, 8 Dec 2026 | 126 / 162 / 18.2 | [link](https://webstatus.dev/features/cross-document-view-transitions) |
| Scroll-driven animations | Newly, 27 Oct 2026 | 115 / 159 / 26 | [link](https://webstatus.dev/features/scroll-driven-animations) |
| Anchor positioning | Newly, 8 Dec 2026 | 157 / 162 / 27 (as the dashboard tracks the whole feature) | [link](https://webstatus.dev/features/anchor-positioning) |
| `@starting-style` | Newly, Aug 2024 | 117 / 129 / 17.5 | [link](https://webstatus.dev/features/starting-style) |
| `transition-behavior: allow-discrete` | Newly, Aug 2024 | 117 / 129 / 17.4 | [link](https://webstatus.dev/features/transition-behavior) |
| `interpolate-size` / `calc-size()` | **Limited** | 129 / none / none | [link](https://webstatus.dev/features/interpolate-size) |
| `::details-content` | Newly, Sep 2025 | 131 / 143 / 18.4 | [link](https://webstatus.dev/features/details-content) |
| Container queries | Widely (Aug 2025) | 105 / 110 / 16 | [link](https://webstatus.dev/features/container-queries) |
| `:has()` | Widely (Jun 2026) | 105 / 121 / 15.4 | [link](https://webstatus.dev/features/has) |
| `text-wrap: balance` | Widely (Nov 2026) | 114 / 121 / 17.5 | [link](https://webstatus.dev/features/text-wrap-balance) |
| `text-wrap: pretty` | **Limited** | 117 / none / 26 | [link](https://webstatus.dev/features/text-wrap-pretty) |
| Variable fonts | Widely | 62 / 62 / 11 | [link](https://webstatus.dev/features/font-variation-settings) |
| OKLab/OKLCH | Widely (Nov 2025) | 111 / 113 / 15.4 | [link](https://webstatus.dev/features/oklab) |
| `light-dark()` | Widely (Nov 2026) | 123 / 120 / 17.5 | [link](https://webstatus.dev/features/light-dark) |
| Popover API | Newly, Jan 2025 | 116 / 125 / 17 (iOS 18.3) | [link](https://webstatus.dev/features/popover) |
| Invoker commands (`command`/`commandfor`) | Newly, Dec 2025 | 135 / 144 / 26.2 | [link](https://webstatus.dev/features/invoker-commands) |
| `linear()` easing | Widely | 113 / 112 / 17.2 | [link](https://webstatus.dev/features/linear-easing) |
| `content-visibility` | Newly, Sep 2025 | 108 / 130 / 26 | [link](https://webstatus.dev/features/content-visibility) |
| Speculation rules | **Limited** | 109 / none / 27.3 (14 Dec 2026) | [link](https://webstatus.dev/features/speculation-rules) |

- React 19.3 (9 Sep 2026) made `<ViewTransition>` and `addTransitionType` stable; it animates enter, exit, move and resize using the browser API and integrates with Suspense — [React blog](https://react.dev/blog/2026/09/09/react-19-3).

### Inferences
- **Route and element transitions, S–M.** In this SPA use React's `<ViewTransition>` (already on 19.3) around route content; trigger updates inside `startTransition`. Good uses: invoice card morphing into the document view, checklist/glossary filtering, language switch cross-fade. Cross-document transitions are irrelevant inside an SPA. Check how react-router 7 in its current mode wraps navigations in transitions (its `viewTransition` link prop depends on router mode; verify). Disable under reduced motion with a CSS media query on `::view-transition-*`.
- **Scroll-driven animations, S.** `animation-timeline: view()`/`scroll()` for a reading-progress bar, check ticks and subtle reveals. Write inside `@supports (animation-timeline: view())` and `@media (prefers-reduced-motion: no-preference)`, with the finished state as the default. Could replace some JS in the pinned "chapters" section (`position: sticky` + view timeline). Firefox support is only two months old, so ESR and older users see the static state. Tailwind v4: put in `@utility` or plain CSS.
- **Anchor positioning + popover, S.** Field-level "why was this flagged?" tooltips on the mock-ups and glossary hover definitions: `popover` + `command="toggle-popover"` + `position-anchor`/`position-try-fallbacks`. No Floating UI needed, but provide a fallback (centred popover) for Safari below 27, which is still common in late 2026.
- **`@starting-style` + `allow-discrete`, S.** Entry/exit for popovers, dialogs, toasts without a library (Tailwind has a `starting:` variant).
- **Auto height, S.** `interpolate-size: allow-keywords` as enhancement only; elsewhere the accordion just snaps, or use the `grid-template-rows: 0fr → 1fr` technique.
- **Typography and colour, S.** `text-balance` on headings, `text-pretty` on body (enhancement), `tabular-nums` for all money and counters, one variable font file, OKLCH tokens (Tailwind v4 already uses OKLCH).
- **Theme.** `light-dark()` + `color-scheme` halves token duplication; a circular-reveal theme switch via same-document view transition is possible but is a flourish.
- **Container queries, S.** Make the mock-ups respond to their card, not the viewport (built into Tailwind v4 as `@container`).
- **`content-visibility: auto`** on long below-fold sections with `contain-intrinsic-size`, checking anchor links and the pinned section.

### Gaps
- MDN/web.dev pages for each feature were not opened individually; the dashboard is the source. Secondary sources disagree on anchor-positioning dates (some cite Firefox 147 in January 2026).

## 4. Animation tooling

### Takeaway
The existing in-house kit plus native CSS, WAAPI and React View Transitions covers nearly everything this site needs; add a library only for a specific effect, lazy-loaded.

### Cited Findings
- Motion: `motion` component ≈33 KB initial; with `m` + `LazyMotion` just over 5 KB initial (+24 KB `domAnimation`, +38 KB `domMax`, loadable later); `useAnimate` mini 3.3 KB, hybrid 23 KB — [motion.dev](https://motion.dev/docs/react-reduce-bundle-size). Licence MIT (npm registry, v15.0.3).
- GSAP: free including formerly paid plugins (SplitText, MorphSVG), commercial use included, since the Webflow acquisition — [Webflow](https://webflow.com/blog/gsap-becomes-free). It is under Webflow's "standard no-charge" licence, not an open-source licence; Webflow can terminate or modify it, and use in competing no-code animation builders is restricted — [GSAP licence](https://gsap.com/community/standard-license/).
- Measured gzip -9 sizes (unpkg/jsDelivr, 23 Dec 2026): GSAP 3.15 core 28 KB + ScrollTrigger 18 KB; lottie-web full 76 KB, light 46 KB; Three.js 0.188 `three.module.min.js` 92 KB + `three.core.min.js` 107 KB (before tree-shaking); OGL full ESM 39 KB — [jsDelivr](https://cdn.jsdelivr.net/npm/three/build/three.module.min.js), [unpkg](https://unpkg.com/gsap@latest/dist/gsap.min.js).
- Rive web runtime WASM (brotli): canvas-lite 222 KB, canvas 567 KB, webgl2 648 KB — [Rive docs, Jan 2026](https://rive.app/docs/runtimes/runtime-sizes).
- INP: good is ≤200 ms; LCP ≤2.5 s; CLS ≤0.1, each at the 75th percentile, mobile and desktop separately — [web.dev](https://web.dev/articles/vitals).

### Inferences
- **CSS / WAAPI / View Transitions:** default. Animate only `transform` and `opacity` (and `clip-path` with care); this stays off the main thread and protects INP.
- **Motion (M to adopt):** worth it for interruptible layout animations and springs in the playground (cards reordering, approval thread). Use `LazyMotion` + `m`, loaded with the demo route.
- **GSAP (M):** only for a complex pinned scroll story with sequenced timelines; CSS scroll timelines now cover the simple cases.
- **Rive (M–L, needs a designer):** one interactive "agent" illustration with states (reading / checking / needs approval). Hard to justify 222 KB+ when the HTML mock-ups already do this and are accessible text.
- **Lottie:** skip; static playback only, 46–76 KB plus asset.
- **Three.js / R3F, Spline:** skip. Large, GPU/battery cost, weak fit for finance buyers. Keep the existing hand-written WebGL gradient: pause it off-screen (IntersectionObserver) and on hidden tabs, cap device pixel ratio at ~1.5, render one static frame under reduced motion, provide a pause control if it runs beyond 5 s (section 6), and fall back to a CSS gradient.
- **LCP:** never start the hero headline at `opacity: 0` waiting for JS; animate with CSS from a visible or near-visible state, or animate the mock-up rather than the headline. Check this on the existing hero entrance.

### Gaps
- No measured INP/LCP comparisons between these libraries from a reliable source. Spline's total runtime weight and dotLottie's current WASM size were not reliably obtained.

## 5. Small delights: premium or gimmick

### Takeaway
For finance buyers, detail that helps them verify, compare or copy reads as premium; motion that reacts to passing pointers or delays reading reads as gimmicky.

### Cited Findings
- NN/g: sites supporting high-stakes tasks, including financial and B2B, "cater to audiences that are goal-focused and easily annoyed by 'cute' design features"; scroll-triggered text animations made study participants wait, and content should not replay on scroll-back — [NN/g, 2017](https://www.nngroup.com/articles/scroll-animations/).
- NN/g recommends animation that is brief, subtle and purposeful (feedback, state change, navigation) — [NN/g](https://www.nngroup.com/articles/animation-purpose-ux/).

### Inferences
(Design judgement; no study found on these specific patterns.)

| Idea | Verdict | Implementation, effort, caveat |
|---|---|---|
| Custom 404 as an "unmatched document" (no PO found → book it to Home) | Premium if dry | React Router catch-all, S. Also return a real 404 status on Vercel if possible; `noindex`. |
| Glossary / field hover previews | Premium | popover + anchor, S. Must work on focus and tap. |
| Animated number tickers | Fine once, on calculator results | CSS `@property` counter or rAF, S. Never on claims without a source; give screen readers the final value only. |
| Cmd+K palette | Neutral; useful only with enough content | `<dialog>` + own filter or `cmdk` (~5 KB gz), S–M. Visible button; finance users won't guess the shortcut. |
| Keyboard shortcuts in the demo (A approve, J/K next) | Premium: signals a real work tool | S. Only when the demo has focus; WCAG 2.1.4 requires single-key shortcuts to be remappable, off, or focus-only. |
| Copy-link on checklist items; save/print checklist | Premium | S. |
| Theme switch with soft transition | Neutral | S–M; dark mode doubles QA of mock-ups. |
| Live status / uptime badge | Only if backed by real monitoring and history | S with a status provider. A decorative "all systems operational" is misleading, more so pre-customers. |
| Cursor spotlight on cards | Mild; subtle on dark sections only | CSS variables on `pointermove`, S; `(hover:hover)` only. |
| Magnetic buttons, custom cursors, parallax, scroll-jacking, text scramble | Gimmicky | Skip. |
| Easter eggs | Low value, some risk | If any, hidden, silent and tiny. |

### Gaps
- No research found on B2B buyer reactions to command palettes, cursor effects, magnetic buttons or status badges.

## 6. Guardrails: performance, accessibility, law

### Takeaway
A pure B2B "book a briefing" site appears to fall outside the Dutch EAA rules for e-commerce (which concern consumer contracts), and a company under 10 staff and ≤€2m turnover is exempt for services; still build to WCAG 2.2 AA as the practical baseline.

### Cited Findings
Performance:
- Core Web Vitals targets: LCP ≤2.5 s, INP ≤200 ms, CLS ≤0.1 at p75 — [web.dev](https://web.dev/articles/vitals).
- Third-party embeds should be deferred behind facades and loaded on interaction — [Chrome for Developers](https://developer.chrome.com/docs/lighthouse/performance/third-party-facades).

Accessibility (W3C):
- 2.2.2 Pause, Stop, Hide (A): moving, blinking or scrolling content that starts automatically, lasts more than 5 s and sits alongside other content needs a way to pause, stop or hide it — [W3C](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html).
- 2.3.3 Animation from Interactions (AAA): non-essential motion triggered by interaction can be disabled — [W3C](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html).
- 2.4.11 Focus Not Obscured (Minimum) (AA): sticky headers, cookie bars etc. must not entirely hide the focused element — [W3C](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html).
- 2.5.8 Target Size (Minimum) (AA): at least 24×24 CSS px, with spacing and inline exceptions — [W3C](https://www.w3.org/TR/WCAG22/).

Law:
- ACM (Dutch regulator): an e-commerce service is "an online service where consumers can take out a contract online". The rules apply if you have 10+ employees and/or over €2m turnover. Standard is WCAG 2.1 AA; "in the course of 2027, WCAG 2.2 level AA will become the new standard". In-scope providers need an accessibility statement; disproportionate-burden exceptions must be documented and reported — [ACM](https://www.acm.nl/en/accessibility/accessibility-e-commerce-services-and-electronic-communications-services).
- Business.gov.nl likewise frames it around websites selling to consumers or letting consumers communicate with each other — [business.gov.nl](https://business.gov.nl/regulation/rules-for-accessibility-eaa/).
- The Dutch implementing act took effect 28 June 2025; microenterprise = fewer than 10 people and turnover or balance sheet total not above €2m; the exemption covers services, not in-scope products — [Taylor Wessing](https://www.taylorwessing.com/en/insights-and-events/insights/2025/09/european-accessibility-act-requirements-for-e-commerce-services).

### Inferences
- EAA: likely not legally required here (B2B audience, no consumer contract, probably a microenterprise). Not legal advice; re-check if self-serve sign-up opens to consumers or the company passes the thresholds. Customers' procurement (public sector, large enterprises) may still ask about WCAG for the **product**.
- Checklist for this site:
  1. Marquee, looping mock-ups and WebGL panel: pause-on-hover alone is not enough for keyboard and touch users. Add a visible pause/play button (global "pause animations" is simplest), pause on focus-within, or stop loops within 5 s. **S, high priority.**
  2. `prefers-reduced-motion`: covers CSS, rAF, WebGL, view transitions and smooth scroll; show the final state, not a blank. Test with the setting on.
  3. Sticky nav / sticky CTA: `scroll-padding-top` so focus is not hidden (2.4.11).
  4. Pinned chapters: must be reachable by keyboard and readable without pinning on small screens.
  5. Demo status changes ("IBAN valid") via a polite live region; never colour alone; replayable agent runs should have a skip-to-result button.
  6. Targets ≥24 px (44 px preferred for main CTAs).
  7. Bilingual: correct `lang` attribute per language, translated alt text and ARIA labels.
  8. Performance budget: marketing route JS roughly ≤150 KB gz (suggested, not a standard); lazy-load playground, palette, chat; booking calendar (Cal.com/Calendly-type iframe) behind a click facade; reserve its height to avoid CLS. Measure field data with Vercel Speed Insights or the `web-vitals` library.
  9. SPA note: client rendering hurts LCP and SEO/link previews; consider prerendering marketing routes at build time (M). Speculation rules do not help in-SPA navigation; prefetch route chunks on hover/focus instead.

### Gaps
- EUR-Lex text of Directive 2019/882 could not be fetched (automated-request challenge), and the Dutch implementing act itself was not read. No official statement found that expressly excludes B2B-only sites; the conclusion rests on the consumer-contract definition.
- Whether cookie/consent rules affect a chosen demo or chat vendor was not researched.

## Shortlist: interactive ideas that fit this site best

| # | Idea | Why | Effort |
|---|---|---|---|
| 1 | Sample-document playground (no upload, recorded agent run, one mismatch needing approval, audit log), linked from hero and nav | Shows the whole product truthfully; no model cost, no visitor data; reuses the demo | M |
| 2 | Field-level "show your work": hover/tap a field to see source highlight and check result (popover + anchor) | Answers the finance buyer's question "how do I know it is right?" | S–M |
| 3 | Live IBAN checksum try-it (client-side), inside the checks section | A real, verifiable check with zero data sent | S |
| 4 | Calculator upgrade: shareable link, visible assumptions, CFO summary/print, CTA carrying the numbers | Gives the champion something to forward | S |
| 5 | Global pause-animations control plus reduced-motion audit of marquee, loops and WebGL | Closes a likely WCAG 2.2.2 gap and reads as care | S |
| 6 | View transitions with React `<ViewTransition>` (route changes, card → document view) | Premium feel with no library | S |
| 7 | CSS scroll-driven check ticks / progress in the chapters story (static fallback) | Alive without main-thread work | S |
| 8 | Before/after: manual booking vs agent, keyboard-operable toggle or slider | Makes the time saving concrete | S |
| 9 | Pre-deployment checklist made interactive: tick, save locally, copy/print for IT | Useful to the security reviewer in the buying group | S |
| 10 | "Unmatched document" 404 | Small, on-brand, cheap | S |
| 11 | Later: gated "try your own document" after EU processing, DPA, rate and spend caps are settled | Strongest proof, but the biggest risk | L |
| 12 | Later: narrow, clearly labelled AI Q&A on security/integrations, or Cmd+K search first | Helps self-serve research without promises | M (palette S) |
