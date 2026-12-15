# Formatting and design check for every HTML page (user, 2026-11-19 / 11-25)

Every HTML page or artifact the agent makes or changes (comparisons, reports, review pages, eBug review pages, the
pages server's templates) gets this check before it is handed over. Look at it rendered, not only at the source.
Shown by the 2026-11-19 Spec Agent v2 vs Spec Agent v1 report: a ✓ sat alone on its own line above its value, the columns
had uneven widths, and the better-side key sat next to one side's name so it read as that side's label.

## How to look
- Open the page in the browser pane (a page served by `scripts/pages.ts` there; a one-off file with `navigate`
  to its `file://` path) and take screenshots at about 1100 px wide and at 375 px (`resize_window`), then reset the
  size with `preset: "desktop"`.
- Both languages when the page has the 中文 / English switch, and both themes (a local file renders light in the
  pane: set `document.documentElement.dataset.theme = "dark"` with `javascript_tool` to see dark).
- Check by script too: no horizontal page scroll (`document.documentElement.scrollWidth > innerWidth` is false) and
  no element that scrolls sideways unexpectedly. Measure in a fixed-width `<iframe>` rather than the phone preset:
  an emulated phone zooms out to fit a too-wide page, so `innerWidth` reports the page's width and the overflow
  hides. From any page of the same server, for each width (320, 375, 760, 1100) load the page in an off-screen
  iframe of that width and list every element whose right edge passes the width and that no scrolling box
  (`overflow-x` auto, scroll, hidden or clip) holds, with its ancestors. Run it in the background and read the
  result afterwards: ten pages at four widths takes about two minutes. (2026-12-03: it found the Cases page's
  section filter and the Coverage gaps table pushing both pages to about 470 px on a phone.)

## What must hold
- **Nothing orphaned:** a mark (✓, ✕, a badge, a unit) never wraps onto its own line apart from its value. Draw
  marks with CSS (`::before` with a no-break space) or keep them inside the same no-wrap span.
- **Even, purposeful columns:** comparison tables use `table-layout: fixed` with set widths (label column narrower,
  the compared columns equal); text wraps inside its cell, never past it.
- **Aligned and consistent:** the same kind of value looks the same everywhere (same units, decimals, order of
  sides); paired items line up; spacing between sections is even.
- **Keys and legends read unambiguously:** a legend for a marking stands on its own line, never next to one side's
  name, and says what it marks.
- **Every comparison is complete:** when a page compares sides, each row marks its better side (a row with no
  possible winner moves to a note), and the order of sides is the same everywhere.
- **Readable at both widths and themes:** no clipped or overlapping text, contrast holds in dark and light, tables
  scroll inside their box on a phone rather than squeezing to one word per line.

## UI design rules (user, 2026-11-25)

A page that passes the formatting check can still be badly designed. The first Dashboard toolbar did: underline tabs,
a boxed switch, two rows of pill chips with small-caps labels, then a menu and a search box pushed to the right of a
line of their own, and versions of two products mixed in one row of chips. Anything with controls (the pages
server's templates, review pages, any page with tabs, filters or buttons) is held to these general rules when it is
made or changed, and judged from the screenshot as a designer would, not only as "nothing overlaps":

- **One control style per kind of choice.** Choosing one of a few views is tabs; a secondary either/or beside them is
  one small switch; filters and sort are all the same control (menus, or all chips, never a mix) at the same height,
  radius and font. No more than two navigation styles on a page.
- **Every dropdown opens on hover (user, 2026-12-02).** With a mouse, resting the pointer on any `<select>` (filters,
  sort, switches, a row's menu) opens its options under it at once, option groups as small headings and the chosen one
  marked; one click chooses. Use a native `<select>` and nothing else: a page built with `lib/page-shared.ts` gets this
  from `scripts/hover-menu.js.tpl` by itself, and a page built another way inlines `hoverMenuJs()` (as
  `ebug-review.ts` does). Never build a page's own hover list, and never replace the select: it stays for keyboard,
  touch and screen readers. `data-nohover` opts one out, only with a reason.
- **A toolbar is one line that reads left to right** in the order people decide (what, which, how sorted, search).
  No control is stranded alone on a line or pushed to the far edge away from the ones it belongs with; when the line
  must wrap (a phone), the controls stack at full width with their labels in one column.
- **Hierarchy is visible.** Primary navigation is the strongest, secondary quieter, filters quieter still; one accent
  for what is selected. Labels are sentence case next to their control; small caps only for table headers.
- **Options belong to their parent.** A filter never mixes values of different parents in one flat list (versions of
  two products): scope the list to the parent chosen, or group it under each parent's name.
- **Every number says what it is** from its column header or label, one meaning per column; a count beside an option
  is written as a count (`16.9.0 (3)`), not left as a bare number.
- **Quiet by default.** Repeated actions and badges that say the same on every row are shown once (a header, a tab) or
  on hover; an empty value is a dash, not a sentence.
- **Consistent spacing and alignment.** Controls and blocks sit on one left edge with even gaps (multiples of 4 px),
  numbers in tabular figures and aligned the same way in every column of a table (right-aligned is the default for
  figures compared down a column; a page may centre them when its own rules say so, as the Dashboard does), never
  touching a divider; the same radius and border everywhere.
- **Clickable looks clickable, and only that.** Links and buttons in the accent colour with a visible focus ring and
  a target at least 32 px high; plain facts never in the accent colour.
- **States are designed too:** empty (says why and what to do), nothing matches a filter, loading, and the narrow
  layout.

## Shared components (user, 2026-12-03)

The rules above were checked by eye, page by page, and still drifted: the Dashboard's note under its toolbar showed a
browser-purple link, its count sat off the baseline of the line beside it and a lone `·` started the line. The
cause was each page drawing links, separators and icon buttons its own way. So the pieces every page uses are one
definition, in `scripts/page-shared.css.tpl` (every page template loads it through `/*__SHARED_CSS__*/`), and pages use
them instead of drawing their own:

- **Links** are never browser blue or visited purple: the shared base gives every `a` the page's accent. A link
  inside a line of text or facts is `.cb-link`: the line's colour, a thin underline, ink on hover.
- **A line of short facts** (a count, a link, a time, a status) is `.cb-meta`, each fact a direct child. It puts them
  on one baseline in the size and colour of where it sits, and draws the `·` between them itself, so no page types
  a separator and no wrapped line starts with a lone dot. An empty fact is hidden; `.cb-nodot` drops the dot before
  something that is not a fact of the line (a badge, a warning); `.cb-warn` marks a fact that needs attention
  (apricot / amber).
- **An icon-only button** (reload, close) is `.cb-iconbtn`: 24 px round (44 px on touch), with an `aria-label` and a
  title; `.cb-busy` spins its icon while it works.
- **A page places a shared piece but never restyles it.** It may set margin, order, flex and alignment on it; a
  change to how it looks goes into `page-shared.css.tpl`, for every page at once. A new kind of piece used on more
  than one page is added there too, with its rule here.

`node scripts/page-lint.ts` enforces it (run by `npm test` and `pr-check.ts`): a page restyling a `.cb-` piece, an
icon-only button without an `aria-label`, or a typed `·` separator: between elements, opening an element's text
(`<span>· GM …`) or joining texts (`.join(' · ')`), each of which can start a wrapped line with a lone dot. The typed separators that existed on
2026-12-03 are counted in `scripts/page-lint-baseline.json`: a file may only lower its count (`--update` records it),
so an old page is moved onto `.cb-meta` when it is next changed.

## Lists of items (user, 2026-12-08)

A list of records (eBugs, findings, cases, tasks: each a code, a status, a title and where it came from) is laid out
so it can be scanned, not read. The 「[UI] eBugs」 list on the Design tab was a run of one-line bullets with the code,
the status and a long title run together; these rules come from published guidance and apply to every such list:

- **One row per item, two blocks.** The item's text on the left, its status in a block of its own at the right
  (GOV.UK task list); on a phone (≤ 600 px) the status moves above the text. Rows are split by a hairline, not
  bullets; no nesting inside a row (Carbon structured list).
- **Headline first, then one supporting line.** The headline says what the item is about in its own words (the
  problem, not the code), weight 600; under it one muted, smaller line with the identifier (code, in the mono face)
  and where it came from. At most three lines per item (Material list items: headline plus supporting text).
- **Front-load and cut repeats.** The words that tell items apart come first (NN/g: readers scan the first words);
  a prefix most items share (the feature's name in every eBug title) and a part shared by several links (「Add Media ·
  Photos & Videos: 0/20, 10/20」) are said once, not on every item or link.
- **Status as a tag.** Its text is an adjective or state in sentence case (「Bug need review」), the same colour for
  the same status wherever it appears, never a link or button, and never colour alone (the word is always there).
  Unfinished items take the tint; finished ones are plain text, so what still needs work stands out (GOV.UK tag).
- **Groups under short headings with counts** (「From this design check · 25」), a one-sentence hint under a heading
  only when the reader needs it; the most urgent group first, open items before closed within a group.
- **No links on each item to every place it came from.** Where each of those places already lists the item, a row
  names them as plain text (「Add Media · Photos & Videos, 5 states」) (user, 2026-12-08).
- **Bold sparingly.** Only the headline; at most about a third of the text is emphasised (NN/g).
- **A list or a table.** A list when each item is mostly read (a sentence of text); a table when items are compared
  column by column (figures, several attributes) (Carbon).

Sources: [GOV.UK Design System, Tag](https://design-system.service.gov.uk/components/tag/) and
[Task list](https://design-system.service.gov.uk/components/task-list/);
[Material 3 ListItem](https://developer.android.com/reference/kotlin/androidx/compose/material3/ListItem.composable)
(one-, two- and three-line items); [NN/g, formatting long-form content](https://www.nngroup.com/articles/formatting-long-form-content/);
[Carbon, structured list](https://carbondesignsystem.com/components/structured-list/usage/).

## Count chips that filter (user, 2026-12-10)

Counts shown above a list they describe (bugs by severity, by status) were first drawn as one wrapping run of plain
pills split by hairlines: they looked like buttons and did nothing, the groups ran into each other, and the last one
wrapped alone onto a second line. No rule covered it, so these come from published guidance (Material Design's
filter chips, eBay Playbook's filter chip, Red Hat's chip guidelines, Visa's filter pattern, Algolia's facet
guidance, UX4G's chip group) and apply to every figure that counts the rows of a list on the same page:

- **A count above its list is a filter.** A figure that counts rows of the list below it is a button that narrows
  the list to those rows; a count that does nothing is not drawn as a pill (put it in the `.cb-meta` line instead).
- **One labelled group per dimension, one line each.** Each dimension (severity, status) is a `.cb-facet`: a short
  label at the left in the muted colour, then its chips, with `role="group"` and the label as its `aria-label`. The
  groups stack on one left edge inside `.cb-facets`; never several dimensions in one run split by dividers. On a
  phone the label moves above its chips.
- **One choice per group, 「All」 first.** A group is single-select: 「All」 is its first chip and is the one pressed
  when nothing is chosen; pressing the chosen chip again returns to 「All」. A group is never part single, part
  multi-select.
- **Selected is unmistakable and not colour alone:** `aria-pressed="true"` with the inverted fill (ink on panel
  becomes panel on ink); a severity or result colour is a small dot before the label, never the chip's fill, so a
  coloured chip is not mistaken for the selected one.
- **The count is in the chip and stays true.** Label first, then the count in tabular figures; it is what choosing
  that chip would list with every other filter (other groups, menus, search) as it is now, so it changes as they
  change. A chip that would list nothing is disabled, unless it is the chosen one.
- **Chips or a menu, by how many values.** Up to about eight values with counts: chips. More (versions, builds), or
  values with no counts: a menu on the tool row below. One dimension never has both a chip group and a menu.
- **The rest is the general rules:** the choice is kept in the address, the result count under the tools is a
  `role="status"` line, focus stays on the chip pressed after the redraw, 28 px high with a mouse and `--tap` on
  touch. The component is shared (`.cb-facets`, `.cb-facet`, `.cb-facet-l`, `.cb-chip` in
  `scripts/page-shared.css.tpl`); a page places it and adds only the dot's colour.

## Foundations: responsive design and general practice (user, 2026-12-03)

Every page also gets a base from `scripts/page-shared.css.tpl` (*Foundations*), so these hold without each page
remembering them. Where a page may reasonably differ the base is written with `:where()` and the page's own rule
wins; the few that must hold are not.

**Responsive.**
- **Three breakpoints, no others:** 600 px (phone), 760 px (narrow window, tablet portrait, the app's side pane),
  1060 px (room for a full table of figures); `max-width: 600px` or `min-width: 601px`, and so on. A new page is
  written for the phone first and widened at those widths.
- **Prefer layouts that need no breakpoint:** `.cb-cluster` (a row that wraps), `.cb-grid` (as many equal columns as
  fit, each at least `--cb-min`), `.cb-stack`, and `@container` inside a `.cb-cq` box for a piece that lives in
  boxes of different widths. Flex and grid items get `min-width: 0` so long text shrinks instead of overflowing.
- **Nothing wider than the screen:** the page's main column never grows past it (`main > * { min-width: 0 }`: a
  grid item otherwise keeps its widest content's width), controls keep to their box (a `<select>` is as wide as its
  longest option), media keeps to its box (`max-width: 100%`), long words and URLs wrap, a wide
  table or board scrolls inside a `.cb-scroll` box (with `tabindex="0"`, `role="region"` and an `aria-label` so it
  scrolls by keyboard) and never the page. Checked at 320 px too (WCAG reflow).
- **Touch:** targets 24 px with a mouse and 44 px on a coarse pointer (`--tap`), grown around the control rather
  than moving its line; fields at least 16 px on touch so iOS does not zoom; hover only adds, never hides what
  touch needs (a hover-only tooltip also goes in a visible label or a tap).
- **Zoom stays the reader's:** the viewport is `width=device-width, initial-scale=1` and never stops zooming; the
  page works at 200 % zoom. Phones do not enlarge text on their own (`text-size-adjust`).

**General practice.**
- **Standards-mode documents:** `<!doctype html>`, `<html lang>` (switched to `zh-Hant` with the 中文 switch),
  `<meta charset="utf-8">`, a `<title>`.
- **Native elements first:** a click is a `<button>` or an `<a href>`, never an `onclick` on a `div` or `span`; a
  choice is a `<select>`, radio or checkbox; data is a `<table>` with headers. Every `<img>` has an `alt` (`alt=""`
  when it only decorates), every icon-only control an `aria-label`.
- **Focus is always visible:** the base draws a 2 px `:focus-visible` ring; a page that removes the outline puts
  another mark in its place.
- **One spacing grid and type scale:** spacing in 4 px steps (`--sp-1` … `--sp-7`), sizes from `--fs-xs` (12 px,
  the smallest text) to `--fs-2xl`; figures that line up use tabular numbers (`.cb-num`).
- **Sizes from the tokens only (user, 2026-12-04):** the scale existed but no page used it, and the pages had grown
  to 18 text sizes on one page and corners of 2 to 18 px. A page writes no size of its own: text is `var(--fs-xs)`
  12 · `--fs-sm` 13 · `--fs-md` 15 (body) · `--fs-lg` 18 · `--fs-xl` 24 · `--fs-2xl` 32 px; corners are `--r-sm`
  3 px (marks, bars) · `--r-md` 6 px (controls, chips) · `--r-lg` 8 px (cards, panels) · `--r-pill` (badges; a
  circle is `50%`); a transition lasts `var(--dur)` (160 ms; a looping animation keeps its own period). `em` and
  `%` sizes follow their context and stay allowed, as does a field's `max(16px, 1em)` on a phone. A page whose look
  has its own values sets the tokens once in its `:root` (the Dashboard's Signal look: 14 px text, 10 px controls,
  and its own `--r-card` 18 px) and still uses them everywhere. A source that can be shown without the shared
  stylesheet (the tab bar, the hover menu, the QR review page) writes the fallback: `var(--fs-sm, 13px)`.
- **Text breaks well:** headings balance their lines and paragraphs avoid a last word alone (`text-wrap`); short
  facts use `.cb-meta`; a mark stays with its value.
- **Colour:** tokens only, defined for light and dark (`color-scheme` follows, so scrollbars and native controls
  match); meaning never by colour alone; contrast 4.5:1 for text, 3:1 for controls and graphics. Windows high
  contrast keeps the borders of controls (`forced-colors`).
- **Motion is optional:** with *reduce motion* set, animations and transitions stop (enforced by the base).
- **Print:** controls and the tab bar drop out, black on white, external links print their address, cards are not
  split across pages; add `.cb-noprint` to anything else that has no meaning on paper.
- **Links that open a new tab** say so (`↗`) and carry `rel="noopener"`.
- **Performance:** nothing loaded from third parties; images below the first screen `loading="lazy"` and
  `decoding="async"`, with their width and height set so the page does not jump when they arrive.

`page-lint.ts` checks what can be checked from the source: the document head (doctype, `lang`, title, zoomable
viewport), `alt`, `rel="noopener"`, clicks on non-controls, hidden focus, breakpoints off the scale and text under
12 px (the last two counted in the baseline like typed separators), and a text size, corner or transition time that
is not a token (counted the same way; none existed when the rule began). The rest is the rendered check above.

## Open sections survive a redraw (user, 2026-12-08)

A section the reader opened (a `<details>`, a folded list) stays open when the page redraws itself (a live update)
and when it is reloaded, and one they closed stays closed: each gets a stable key (`data-k`) and its state is kept
for the tab (sessionStorage, per table) and put back whenever it is drawn again (Design tab: `OPENS` / `keepOpen` in
`scripts/design-page.tpl`). A URL that asks to open a section (`?bugs=1`) does so once and then leaves the address.

## Usability and HTML standards (user, 2026-12-02)

The rules above are this repo's own. Under them sit the published standards, so a page is judged the same way by
anyone who reviews it. Each settles a different question; where they disagree with a page's own rules (`scripts/PAGES.md`
for the pages server), the page's rules decide the look and the standards decide whether people can use it.

| Question | Reference |
|---|---|
| Can a person do the task? | Nielsen's 10 usability heuristics (nngroup.com/articles/ten-usability-heuristics), with Shneiderman's Eight Golden Rules (cs.umd.edu/users/ben/goldenrules.html) |
| Is the markup right? | WHATWG HTML Living Standard (html.spec.whatwg.org/dev) |
| Can everyone perceive and operate it? | WCAG 2.2 Level AA (w3.org/TR/WCAG22), ARIA Authoring Practices for custom widgets (w3.org/WAI/ARIA/apg) |
| How does it look and behave in detail? | The page's own rules first, then Vercel's Web Interface Guidelines (vercel.com/design/guidelines) for focus, forms, loading and layout |
| How is the source formatted? | Google HTML/CSS Style Guide (google.github.io/styleguide/htmlcssguide.html) |

### Task checks (Nielsen and Shneiderman)

Asked of the running page, with the reader's real task in mind:

1. **Status is visible.** An action is acknowledged at once; a long one shows its stage or progress; the end says
   what is done and where the result is. Accepted and finished are different states (「Reading eCL…」, then the read
   time), never one.
2. **The reader's words.** Names people know (the feature, the case ID, 「Fail」), never internal keys or file names
   unless the page is for diagnosis.
3. **Control and a way back.** Back, Cancel or Undo where they fit; leaving a detail and returning keeps the filters,
   tab and scroll place (the view lives in the address).
4. **Consistent meaning.** One word, icon and colour per meaning on every page; platform conventions for menus, tabs
   and keys.
5. **Mistakes prevented.** Before anything that spends, files, sends or cannot be undone, the page shows what it
   acts on and what follows, while it can still be changed.
6. **Context in view.** What a decision depends on is on the screen with it; nobody has to remember a figure from
   another page.
7. **First-time and frequent readers.** The common action is visible; shortcuts, remembered views and batch actions
   help the regular reader without hiding the route for a new one.
8. **The important thing first.** A failure leads with what failed and where, the evidence one click away; summary
   before detail.
9. **Errors say what happened, what survived and what to do.** Valid input is kept when one part fails.
10. **Help where the difficulty is.** An unfamiliar control is explained beside it (a visible line, not only a hover
    tip); a link to a guide goes to the exact section.
11. **Relations shown by layout.** A label sits next to its value, figures to compare share a column, spacing
    separates groups; figures go in columns, not in sentences.
12. **Fit the input.** Pointer targets at least 24 × 24 px (WCAG 2.2 AA; this repo asks 32 px, 44 px on touch);
    phone apps under test follow 44 pt (iOS) and 48 dp (Android).

### HTML and accessibility checks (WHATWG HTML, WCAG 2.2 AA)

1. **Identity and structure:** `lang` on `<html>` (updated when the page's language switch changes), a descriptive
   `<title>`, one `<main>`, `<nav>` for navigation, headings nested in order.
2. **Links go, buttons do:** a destination is an `<a href>` that can open in a new tab; an action is a `<button>`.
   Native controls first; a `<div>` with a role needs its keyboard behaviour written and tested.
3. **Labelled fields:** every input has a persistent label (a placeholder is not one); an error names the field and
   how to fix it.
4. **Keyboard from start to end:** the main task works with the keyboard alone; focus order follows the page, the
   focus ring is visible and never hidden under a sticky bar or toast; a dialog returns focus where it came from.
5. **Not by colour alone:** text contrast at least 4.5:1 (3:1 for large text and for borders of controls); every
   colour-coded state also has a word, column name or shape (Fail is readable to someone who cannot tell red from
   green).
6. **Zoom and reflow:** text at 200 % loses nothing; at 320 CSS px the page reflows with no sideways scroll except
   inside a data table's own box.
7. **Targets:** see task check 12; icon buttons get a hit area larger than the icon.
8. **Images by purpose:** informative images get alternative text that says what matters; decorative ones `alt=""`;
   an image-only link is named by where it goes.
9. **Tables are tables:** compared figures are a `<table>` with `<th>` and scopes (or a grid with `role="table"`,
   `row`, `columnheader`, `rowheader`, `cell`), so a screen reader reaching 「7」 hears its feature and its column.
10. **Changes are announced:** a new result count, a save or a finished background read goes to a `role="status"` /
    `aria-live="polite"` region without moving focus.

### How to check them
- With the look above: a keyboard-only pass of the page's main task (Tab, Shift-Tab, Enter, Space, the arrow keys
  on tabs and menus), the page at 320 px, and the browser zoomed to 200 %.
- By script in the browser pane: `document.documentElement.lang`; that every input has a label; that compared figures
  sit in a table or table roles; contrast of the page's text tokens on their grounds (4.5:1).
- **The acceptance test for a results page:** with the keyboard only, find a failed case, tell why it failed without
  relying on colour, open its evidence, and come back to the same filtered view.

Fix what fails and look again; mention in the hand-over which widths, languages and themes were checked, and which
standards checks ran (keyboard, 320 px, 200 %, contrast, table semantics).
