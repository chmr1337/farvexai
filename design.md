# Design: Farvex AI (v3)

The locked system. Pages share it. Change it on purpose; the file is the rule.
v3 replaces the rejected v2 (slab nav, mast footer, table hero, hairline rows, Archivo/Plex/JetBrains, dark navy ground). Nothing of v2's chrome, faces or compositions carries over.

## Idea
Blue is the work nobody has to do any more. White paper and navy ink are the by-hand world; the Farvex blue is laid down as solid fields wherever Farvex has taken the work over. A blue field always means "this is what Farvex does or has done", never decoration.

## System
- Genre: modern-minimal · theme: custom (by request: the original Farvex blue `#0ea5e9`, on a light ground)
- Posture: committed. A blue field carries 30 to 60% of a screen; the blue primary button is the one signal. Navy ink (`#0b1220`) always sits on the blue, never white (white on `#0ea5e9` fails contrast).
- Modes: light by default; dark on the toggle (`data-theme` on `<html>`, key `farvex_theme_v2`, no stored choice means light).
- Faces (Google Fonts only; the CSP allows nothing else): Rethink Sans 800 for display, Onest 400/600 for text, Red Hat Mono 400/500 for payloads and code only. Square corners everywhere (`--radius: 0`).

## Tokens
`assets/site/tokens.css` is the source of truth; the roles are `--color-paper`, `-paper-2`, `-ink`, `-ink-2`, `-muted`, `-rule`, `-rule-strong`, `-field` (the blue), `-field-ink`, `-field-muted`, `-accent` and `-accent-text`, `-deep` (code, the pipeline core), `-sheet` (a document laid on the blue, white in both modes), plus the state colours. New code uses these names, never a colour literal.

## Rules every page keeps
- One stylesheet pair per page: `assets/site/site.css` then `assets/pages/<page>.css`. Head, header, footer and cookie notice are copied from `index.html`.
- Blue fields: `fx-section--field`, `fx-field`, `fx-pagehead--field`. Navy "deep" (`fx-section--deep`) is for code and pipeline cores. At most two blue fields on a screen, never two neighbouring sections with the same composition.
- One filled blue primary per screen. The second action is `fx-btn--secondary` (outlined) or `fx-btn--quiet`.
- No eyebrows, no tracked capitals, no pills over headings, no decorative dots, no drawn illustrations, no icon tiles above headings, no em or en dashes in copy.
- Heads are Rethink Sans 800, one colour, `text-wrap: balance`; section heads at `--text-section`, inner-page h1 at `--text-display`.
- Content is visible with scripting off; `.js` (set in the head script) scopes anything that hides.
- Motion: transform and opacity only, one entrance at most, always with a reduced-motion fallback.

## Chrome
- Header: plain on the paper, wordmark, five links, EN/NL, theme toggle, "Request a briefing"; a navy 2px rule appears once the page scrolls. Mobile drawer fills blue.
- Footer: the contact sheet. The email and phone set large, the about line, four columns, then a blue bar with the legal links.

## The kit (`site.css`)
`fx-pagehead` (h1 + side), `fx-figures` (large numbers on a heavy blue rule), `fx-mosaic` (tiles that fill blue on hover), `fx-steps` (an ordered list with blue numeral squares), `fx-callout`, `fx-accordion`, `fx-tabs`, forms, `fx-code`, `fx-doc` and `fx-mark` (a highlighted value), tables, badges and chips.

## Exports
`assets/site/tokens.css` in this project.
