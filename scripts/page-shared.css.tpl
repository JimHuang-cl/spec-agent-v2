/* Shared by every spec agent v2 page (scripts/lib/page-shared.ts puts it at the top of each page's <style>): one palette and
   one type scale (the --fs-, --r- and --dur tokens are under Foundations; a page uses them, never a size of its own), and the time and usage strip of Progress and Design. A page's own rules come after and may override. */
:root {
  --bg: #f4f6f6; --panel: #ffffff; --ink: #172426; --muted: #5b6b6e; --line: #d8e0e1; --accent: #0f6e73; --chip-bg: #eef2f2;
  --pass: #2f7d4f; --fail: #b8402f; --blocked: #a86b12; --inc: #6a55a8; --notrun: #9aa6a8; --hold: #7a5a14; --skip: #7d878a;
  --differs: #b8402f; --question: #a86b12; --unreviewed: #6a55a8; --matches: #2f7d4f; --none: #9aa6a8; --info: #2c6fa8;
  --display: "Archivo", "Noto Sans TC", "Helvetica Neue", Arial, sans-serif;
  --body: "Source Sans 3", "Noto Sans TC", "Segoe UI", system-ui, "PingFang TC", sans-serif;
  --mono: "JetBrains Mono", ui-monospace, Menlo, monospace;
  /* one page width and side gutter on every tab (user, 2026-11-06) */
  --gutter: max(16px, env(safe-area-inset-left, 0px), calc((100vw - 1280px) / 2));
}
@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) {
  --bg: #111a1b; --panel: #182325; --ink: #e3ecec; --muted: #93a5a7; --line: #2a3a3c; --accent: #4fb8bd; --chip-bg: #213032;
  --pass: #5cbf83; --fail: #ec7a66; --blocked: #e0a548; --inc: #a796e0; --notrun: #5f6f71; --hold: #e0b85a; --skip: #8c9a9c;
  --differs: #ec7a66; --question: #e0a548; --unreviewed: #a796e0; --matches: #5cbf83; --none: #5f6f71; --info: #74b3ea; color-scheme: dark } }
:root[data-theme="dark"] {
  --bg: #111a1b; --panel: #182325; --ink: #e3ecec; --muted: #93a5a7; --line: #2a3a3c; --accent: #4fb8bd; --chip-bg: #213032;
  --pass: #5cbf83; --fail: #ec7a66; --blocked: #e0a548; --inc: #a796e0; --notrun: #5f6f71; --hold: #e0b85a; --skip: #8c9a9c;
  --differs: #ec7a66; --question: #e0a548; --unreviewed: #a796e0; --matches: #5cbf83; --none: #5f6f71; --info: #74b3ea; color-scheme: dark }
* { box-sizing: border-box }
[hidden] { display: none !important }
body { background: var(--bg); color: var(--ink); font: var(--fs-md)/1.5 var(--body); margin: 0; padding-inline: var(--gutter) }
/* the tab bar still spans the window, also after a resize */
.cb-tabs { margin-left: calc(-1 * var(--gutter)) !important; margin-right: calc(-1 * var(--gutter)) !important; padding-inline: var(--gutter) !important }
/* Time and usage: stays at the top of the page, readable at a glance (user, 2026-11-06). One figure per tile, the
   estimate first; the account's shared total stays muted (AGENTS.md, Plan usage). */
.ubox { background: var(--panel); border: 1px solid var(--line); border-radius: var(--r-lg); padding: 12px 16px 14px; display: grid; gap: 10px; min-width: 0 }
.ubox .uh { display: flex; gap: 4px 12px; align-items: baseline; flex-wrap: wrap }
.ubox .uh h2 { font: 700 var(--fs-lg) var(--display); margin: 0; letter-spacing: -0.01em }
.ubox .uh .uw { color: var(--muted); font-size: var(--fs-sm) }
.ubox .ulive { font: 600 var(--fs-xs) var(--body); color: var(--pass); display: inline-flex; gap: 5px; align-items: center }
.ubox .ulive i { width: 8px; height: 8px; border-radius: 50%; background: currentColor; animation: cbpulse 1.6s ease-in-out infinite }
@keyframes cbpulse { 50% { opacity: 0.25 } }
@media (prefers-reduced-motion: reduce) { .ubox .ulive i { animation: none } }
.ustrip { display: grid; grid-template-columns: repeat(auto-fit, minmax(136px, 1fr)); gap: 10px }   /* five tiles on one row at page width */
.ut { background: var(--chip-bg); border-radius: var(--r-md); padding: 8px 12px 10px; display: grid; gap: 2px; align-content: start; min-width: 0 }
.ut .ul { font-size: var(--fs-sm); color: var(--muted) }
.ut .uv { font: 700 var(--fs-xl)/1.2 var(--display); font-variant-numeric: tabular-nums }
.ut .uv.est { color: var(--accent) }
.ut .us { font-size: var(--fs-sm); color: var(--muted) }
.ut .um { display: flex; height: 6px; border-radius: var(--r-sm); overflow: hidden; background: color-mix(in srgb, var(--muted) 22%, transparent); margin-top: 5px }
.ut .um span { display: block; height: 100%; background: var(--accent) }
.ut .um span.idle { background: color-mix(in srgb, var(--muted) 45%, transparent) }
.ut.acct .uv { font-size: var(--fs-lg); font-weight: 600; color: var(--muted); line-height: 1.5 }
.ubox .unone { color: var(--muted); font-style: italic }
.ubox .ufoot { display: flex; gap: 6px 14px; flex-wrap: wrap; align-items: center }
.ubox details.how summary { cursor: pointer; font-size: var(--fs-sm); color: var(--muted) }
.ubox .notes { color: var(--muted); font-size: var(--fs-sm); margin: 8px 0 0; display: grid; gap: 4px }
/* ---- Shared components (user, 2026-12-03). One definition here for every page, never restyled by a page for itself
   (scripts/page-lint.ts fails a page that redefines a .cb- class; rules: spec-agent-v2 references/page-checks.md ›
   Shared components). Colours come from the page's own tokens, so each page keeps its look. */
/* Links: no browser blue or visited purple anywhere; :where() keeps this weaker than any page rule */
:where(a) { color: var(--link, var(--accent)) }
:where(a):visited { color: var(--link, var(--accent)) }
/* .cb-link: a quiet link inside a line of text or facts (the Kanban roadmap link): the line's own colour, a thin
   underline, the ink colour on hover */
.cb-link, .cb-link:visited { color: inherit; text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 3px; text-decoration-color: color-mix(in srgb, currentColor 45%, transparent) }
.cb-link:hover { color: var(--ink); text-decoration-color: currentColor }
/* .cb-meta: one line of short facts (a count, a link, a time) in the size and colour of where it sits, on one
   baseline. The · between items is drawn here, never typed: it sits in the space before each item and is clipped at
   the start of a line, so a wrapped line never begins with a lone dot. Items are its direct children; an empty one
   is hidden, and .cb-nodot drops the dot before an item that is not a fact of the line (a badge, a warning). */
.cb-meta { display: flex; flex-wrap: wrap; align-items: baseline; gap: 2px 0; margin-left: -1.25em; clip-path: inset(-0.5em 0 -0.5em 1.25em); min-width: 0 }
.cb-meta > * { position: relative; margin-left: 1.25em; display: inline-flex; align-items: baseline; gap: 4px; white-space: nowrap }
.cb-meta > *::before { content: "·"; position: absolute; left: -1.25em; width: 1.25em; text-align: center; color: var(--muted) }
.cb-meta > .cb-nodot::before { content: none }
.cb-meta > .cb-warn, .cb-warn { color: var(--warn, var(--blocked, #a86b12)); font-weight: 500 }
/* .cb-iconbtn: a button that is only an icon (reload, close): 24px round, no border until hovered, always with an
   aria-label and a title. On touch its target grows to 44px around it without moving the line it sits in. In a line
   of text it takes no more height than the text (negative block margins), centred on it. .cb-busy spins its icon
   while it works (stopped under reduced motion). */
.cb-iconbtn { position: relative; display: inline-grid; place-items: center; width: 24px; height: 24px; padding: 0; flex: none; border: 1px solid transparent; border-radius: var(--r-pill); background: none; color: var(--muted); cursor: pointer; vertical-align: middle }
.cb-iconbtn:hover { color: var(--ink); border-color: var(--line); background: color-mix(in srgb, var(--ink) 6%, transparent) }
.cb-iconbtn:focus-visible { outline: 2px solid var(--focus, var(--accent)); outline-offset: 1px }
.cb-iconbtn:disabled { cursor: progress } .cb-iconbtn svg { width: 14px; height: 14px }
.cb-busy svg { animation: cbspin 0.9s linear infinite } @keyframes cbspin { to { transform: rotate(360deg) } }
@media (prefers-reduced-motion: reduce) { .cb-busy svg { animation: none } }
@media (pointer: coarse) { .cb-iconbtn::after { content: ""; position: absolute; inset: -10px } }
.cb-meta > * > .cb-iconbtn { align-self: center; margin-block: -4px }
.cb-meta > :empty { display: none }

/* ---- Foundations (user, 2026-12-03): responsive design and the general HTML / CSS practices every page gets for
   free (rules: spec-agent-v2 references/page-checks.md › Foundations). Written with :where() where a page may
   reasonably differ, so any rule of the page wins; the few that must hold (16px fields on touch, reduced motion) are
   not. */

/* Breakpoints: three widths for every page, mobile first where a page is new. Media queries cannot read custom
   properties, so they are written as numbers; scripts/page-lint.ts holds pages to them (old ones counted in its
   baseline).  sm 600px: a phone · md 760px: a narrow window, tablet portrait, the app's side pane · lg 1060px: room
   for a full table of figures.  @media (max-width: 600px) / (min-width: 601px), likewise 760 / 761 and 1060 / 1061. */
:root {
  color-scheme: light;
  /* spacing on a 4px grid, and one type scale */
  --sp-1: 4px; --sp-2: 8px; --sp-3: 12px; --sp-4: 16px; --sp-5: 24px; --sp-6: 32px; --sp-7: 48px;
  --fs-xs: 12px; --fs-sm: 13px; --fs-md: 15px; --fs-lg: 18px; --fs-xl: 24px; --fs-2xl: 32px;
  /* corners: marks and bars · controls and chips · cards and panels · fully round (user, 2026-12-04) */
  --r-sm: 3px; --r-md: 6px; --r-lg: 8px; --r-pill: 999px;
  /* one duration for every transition (hover, fold, fade); a looping animation keeps its own period */
  --dur: 160ms;
  --tap: 44px;   /* the smallest touch target on a coarse pointer (24px with a mouse, WCAG 2.5.8) */
}
/* phones never enlarge text on their own; the scrollbar's room is kept so a page never shifts sideways when it
   starts or stops scrolling; anchors land below a sticky bar */
html { -webkit-text-size-adjust: 100%; text-size-adjust: 100%; scrollbar-gutter: stable; scroll-padding-top: 72px }
/* the page's main column never grows past the screen: a grid or flex item would otherwise keep the width of its
   widest content (a table inside a scrolling box still widened the Cases page to 492px on a 375px phone) */
:where(main, .wrap, .page) > * { min-width: 0 }
/* long words, ids and URLs wrap instead of pushing the page wider than the screen */
:where(body) { overflow-wrap: break-word }
:where(pre, code) { overflow-wrap: anywhere }
:where(pre) { max-width: 100%; overflow-x: auto }
/* media never wider than its box, and keeps its proportions */
:where(img, video, canvas, picture) { max-width: 100%; height: auto }
:where(img) { font-style: italic }   /* a missing image's alt text reads as a note, not as page text */
/* headings break into even lines and paragraphs avoid a last word alone on its line */
:where(h1, h2, h3, h4) { text-wrap: balance }
:where(p, li, dd, figcaption, blockquote) { text-wrap: pretty }
/* controls take the page's type, tap without the 300ms delay, and show a clear keyboard focus */
:where(button, select, input, textarea) { font: inherit; color: inherit }
/* a control never wider than its box: a <select> is as wide as its longest option (the Cases section filter pushed
   the page to 468px on a phone) */
:where(select, input, textarea) { max-width: 100% }
:where(a, button, select, input, textarea, label, summary, [role="button"], [tabindex]) { touch-action: manipulation }
:where(button, summary, [role="button"], select, label[for]) { cursor: pointer }
:where(button:disabled, [aria-disabled="true"]) { cursor: not-allowed }
:where(:focus-visible) { outline: 2px solid var(--focus, var(--accent)); outline-offset: 2px }
:where(:focus:not(:focus-visible)) { outline: none }
/* a field on a phone is at least 16px, or iOS zooms the page when it is tapped (must hold: not :where) */
@media (pointer: coarse) { input:not([type="checkbox"], [type="radio"], [type="range"]), select, textarea { font-size: max(16px, 1em) !important } }
/* motion is a choice: everything still and instant when the reader asks for less motion (must hold) */
@media (prefers-reduced-motion: reduce) {
  *, ::before, ::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important }
}
/* Windows high-contrast: borders the page draws only on hover show always, so controls keep their outline */
@media (forced-colors: active) { .cb-iconbtn { border-color: ButtonText } .cb-meta > *::before { color: CanvasText } }
/* print: what is on the page, without its controls, black on white */
@media print {
  .cb-tabs, .cb-noprint, button, select, .cb-iconbtn { display: none !important }
  html, body { background: #fff !important; color: #000 !important }
  :where(a[href^="http"])::after { content: " (" attr(href) ")"; font-size: 0.8em; overflow-wrap: anywhere }
  :where(section, figure, tr, img, .card) { break-inside: avoid }
}

/* Layout pieces that are responsive by themselves, so a page needs no breakpoint of its own for them:
   .cb-cluster  items in a row that wrap (toolbar, chips, buttons); gap --cb-gap
   .cb-grid     cards in as many equal columns as fit, each at least --cb-min wide (one column on a phone)
   .cb-stack    blocks one under another, --cb-gap apart
   .cb-scroll   a wide table or image that scrolls inside its own box on a narrow screen instead of the page:
                give it tabindex="0", role="region" and an aria-label so it scrolls by keyboard too
   .cb-cq       a container the pieces inside measure with @container instead of the window */
.cb-cluster { display: flex; flex-wrap: wrap; align-items: center; gap: var(--cb-gap, var(--sp-2)) }
.cb-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(var(--cb-min, 240px), 100%), 1fr)); gap: var(--cb-gap, var(--sp-3)) }
.cb-stack { display: flex; flex-direction: column; gap: var(--cb-gap, var(--sp-3)) }
.cb-cluster > *, .cb-grid > *, .cb-stack > * { min-width: 0 }   /* a flex or grid item may shrink below its content */
/* Count chips that filter a list (page-checks.md › Count chips that filter): .cb-facets holds one .cb-facet per
   dimension (role="group", a .cb-facet-l label, then a .cb-cluster of .cb-chip buttons with the count in <b>). */
.cb-facets { display: grid; grid-template-columns: max-content minmax(0, 1fr); gap: var(--sp-2) var(--sp-4) }
.cb-facet { display: grid; grid-column: 1 / -1; grid-template-columns: subgrid; align-items: baseline }
.cb-facet-l { color: var(--muted); font-size: var(--fs-sm); line-height: 28px }
.cb-chip { display: inline-flex; align-items: center; gap: 6px; min-height: 28px; padding: 0 12px; border: 1px solid var(--line); border-radius: var(--r-pill); background: var(--panel); color: var(--ink); font: inherit; font-size: var(--fs-sm); white-space: nowrap; cursor: pointer; transition: border-color var(--dur), background var(--dur) }
.cb-chip b { font-weight: 600; font-variant-numeric: tabular-nums; color: var(--muted) }
.cb-chip i { width: 8px; height: 8px; border-radius: var(--r-pill); flex: none }
.cb-chip:hover:not(:disabled, [aria-pressed="true"]) { border-color: var(--muted) }
.cb-chip[aria-pressed="true"] { background: var(--ink); border-color: var(--ink); color: var(--panel) } .cb-chip[aria-pressed="true"] b { color: inherit }
.cb-chip:disabled { opacity: 0.5; cursor: default }
@media (pointer: coarse) { .cb-chip { min-height: var(--tap) } .cb-facet-l { line-height: var(--tap) } }
@media (max-width: 600px) { .cb-facets { grid-template-columns: minmax(0, 1fr) } .cb-facet { gap: 0 } .cb-facet-l { line-height: 1.5 } }
.cb-scroll { max-width: 100%; overflow-x: auto; overscroll-behavior-x: contain }
.cb-scroll:focus-visible { outline-offset: -2px }
.cb-cq { container-type: inline-size }
/* small helpers: read by screen readers only · figures that line up · kept on one line */
.cb-vh { position: absolute !important; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; border: 0 }
.cb-num { font-variant-numeric: tabular-nums }
.cb-nowrap { white-space: nowrap }
