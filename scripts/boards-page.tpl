<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<!-- tab icon (dashboard: four tiles), different on each page so the browser tabs are easy to tell apart -->
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><rect width='32' height='32' rx='7' fill='%23171717'/><rect x='7' y='7' width='8' height='8' rx='2' fill='%23fff'/><rect x='17' y='7' width='8' height='8' rx='2' fill='%23fff' fill-opacity='.55'/><rect x='7' y='17' width='8' height='8' rx='2' fill='%23fff' fill-opacity='.55'/><rect x='17' y='17' width='8' height='8' rx='2' fill='%23fff'/></svg>">
<title>Spec Agent v2</title>
<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#191918" media="(prefers-color-scheme: dark)">
<style>
/*__SHARED_CSS__*/
/*__BAR_CSS__*/
/* The Dashboard in the Signal style (user, 2026-12-02; replaces the Vercel / Geist style of 2026-11-27). Every rule
   here is written for this page: no stylesheet, script, font or image is loaded from anywhere (the two chevrons are
   inline SVG), and DM Sans is only named, so a computer without it shows its system font (SF Pro, Segoe UI). The rules:
   Layout   a top bar with slash-separated switchers (Spec Agent v2 / product / platform), underline tabs beneath it, then the
            page at the spec agent v2's shared width.
   Grouping each version is a section: a 24px tight-tracked heading, its meta beside it (features, GM date), the
            cases-run gauge (green, 6px) at the far right, then one bordered card with an 18px radius; the card's footer
            holds the eBug read. Inside the card the column heads sit under bands (Results · Bugs, open / filed ·
            Follow-up) with a divider before each later band.
   Rows     the feature's name (600) with a muted second line (last run, badges) and a 5px result bar under it (pass
            green, fail rose, blocked apricot, the rest not run), then the figures in the body face with tabular
            numerals (no monospace face), centred in their columns with the heads and band labels (user, 2026-12-02:
            right-aligned figures ran into the band dividers); below 1060px they go back to left-aligned label-value pairs. The legend for the bar sits once under the toolbar. PM questions are a
            round chip, filled only when something waits; the total line has a light ground, its filed counts not bold.
   Versions by GM date on the roadmap: the next version still before its GM on top (with its roadmap items that have no
            table yet), later ones, then versions past GM, newest first. Only the next GM is open; every other version
            is folded to one line (its total) until opened from its heading, and what is opened or folded is remembered
            per browser (user, 2026-12-02); a version chosen alone, or a search's matches, open unless folded by hand.
            Versions run newest first: upcoming ones (later GMs above the next), then past ones, 「Not tested yet」 last.
            The Version menu (user, 2026-12-07) opens on 「Next GM」: the next GM with the past versions folded under
            it; 「Next 2 GMs」… (ver=next2) the next 2… roadmap versions, 「All versions」 (ver=all) every one. Each
            product and platform is its own: only its own roadmap rows and release.json entries count.
   Results  Pass, Fail and Blocked count each case at its newest result from any run (Results › Latest results); a Fail
            whose eBugs are all closed or ruled not a bug (NAB) counts as Pass; Won't fix / Postpone stay Fail (lib/closed-bugs.ts).
   Empty    a figure that never had a value is 「–」, one that had a value and is now none is 0 (no run yet –, no failure
            in a run 0; no eBug ever filed –, all closed 0 / N; no question ever asked –, all settled 0).
   Type     DM Sans 14px, figures 14px tabular; headings 700 with -0.035em tracking; names 600; column heads 12px
            and band labels 12px 600, both in sentence case.
   Colour   warm greys (page #f7f7f5, cards white; dark #111110 / #191918) and one accent, green (#1f9d6c, dark #3ccf91),
            meaning progress: the selected tab, the gauge, the pass share of a bar, the Next GM badge. Rose (--fail)
            only for failures and open bugs, apricot (--amber) for blocked and drafts; Pass, Fail and Blocked above 0
            sit on their soft tint (green #157a53 / #dcf3e8, dark #6ee0ad / #10301f, user 2026-12-02; rose #c2334d / #fdedf0 and apricot #a8500e / #fcefe1 in light, #fb7185 / #3a1520 and
            #f6b26b / #38250f in dark). Blue only for the Running badge and the focus ring.
   Theme    light and dark, each with its own palette: the system's, unless this browser chose Light or Dark on the
            Settings page (lib/page-shared.ts, set before the page draws); the browser bar (theme-color) matches the top bar.
   Shape    4px spacing grid (4 / 8 / 12 / 16 / 20 / 24 / 32); radius 8-10px on controls, 18px on cards, fully round
            badges (22px), tints and chips; a hairline shadow under cards at most.
   Actions  ghost buttons with a border; no filled colour buttons. A reversible action takes an undo, not a confirm box.
   Focus    every control reachable by keyboard with a 2px blue ring (:focus-visible); the tabs move with the arrow
            keys, Home and End, and name the panel they switch.
   Targets  every control at least 24px tall, 44px on a touch screen; no double-tap zoom (touch-action).
   Fields   16px text in inputs and menus on a phone (iOS zooms on anything smaller); a placeholder ends with an
            ellipsis (「Search features…」).
   Labels   every figure and mark says what it is on the page, at every width; a hover tip only adds detail, since
            touch screens never show it.
   Access   (user, 2026-12-02, WCAG 2.2 AA via page-checks.md) each version's lines are a table to screen readers
            (role table, rows, row and column headers named in full, a hidden header row on a folded version and on a
            phone), the search box is named and shows a magnifier, and the count of tables shown (「6 tables in 2
            versions」) sits under the toolbar as a status that is announced when a search or filter changes it.
   State    the view (product, platform, tab, version, sort, search) is in the address, so a link opens the same view;
            the browser also remembers it for the next visit without one.
   Quiet    the AT menu (Waiting · Mark as AT · Not AT-capable) is borderless until the pointer or focus is on its line.
   Default  a visit without a view in its address opens PowerDirector · Android (user, 2026-11-27); a link's view wins.
   Next tab 「To do」, the first tab (user, 2026-12-07): an agent's summary of what is to be done next for the
            agentic versions under way and for the AT side, with today's figures on each card, a mark when the figures
            moved on since it was written, 「Ask for an update」 and the readers' comments (lib/summary.ts,
            scripts/summary.ts). Every card folds to its heading and figures, one by one or all at once. No toolbar or legend there: it is read, not searched.
   Live tab 「Crashes & known bugs」, right of Regression (AT) (user, 2026-12-10): the crash rates an agent read from
            iDelphiva (lib/crash.ts) and the product's open eBugs read from eCL (lib/known-bugs.ts); renderLive.
   AT tab   one line per table in the regression suite (user, 2026-11-27): its latest completed Jenkins build as Tests,
            Pass, Fail, Blocked, Skipped, its [AT Found] eBugs (this run / open), and the build's own report (Allure or
            ReportPortal) last; read by 「Refresh AT」 (and once an hour on opening the tab), lib/at-results.ts. Above the
            features, 「Core AT suite」: the automated cases the spec agent v2 did not create (product.json › at); a
            converted table linked to one of its folders is its own line and leaves the suite's figures.
   Narrow   below 1060px each table is a card with each figure's column name in front; below 600px the gauge takes its
            own line and the two menus share one under the search. */
:root { --bg: #f7f7f5; --panel: #fff; --line: #e6e5e1; --slash: #cfcdc6; --ink: #1a1a19; --muted: #6b6a65; --hover: #f7f7f4; --sel: #efeeea; --track: #ecebe7; --fail: #c2334d; --fail-bg: #fdedf0; --amber: #a8500e; --amber-bg: #fcefe1; --blue: #0068d6; --blue-bg: #e9f4ff; --accent: #1f9d6c; --accent-bg: #dcf3e8; --accent-ink: #157a53; --skip: #4f52b8; --skip-bg: #ececfb; --s1: #0068d6; --s2: #c2410c;
  --body: "DM Sans", -apple-system, BlinkMacSystemFont, system-ui, "Segoe UI", "PingFang TC", "Noto Sans TC", sans-serif; --display: var(--body);
  --mono: var(--body) } /* figures: the body face with tabular numerals, not a typewriter face */
@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) { --bg: #111110; --panel: #191918; --line: #2c2b28; --slash: #4a4844; --ink: #ecebe6; --muted: #a09e96; --hover: #1f1f1d; --sel: #262523; --track: #2c2b28; --fail: #fb7185; --fail-bg: #3a1520; --amber: #f6b26b; --amber-bg: #38250f; --blue: #52a8ff; --blue-bg: #06193a; --accent: #3ccf91; --accent-bg: #10301f; --accent-ink: #6ee0ad; --skip: #a5a8f5; --skip-bg: #1f2040; --s1: #338ced; --s2: #d9772b; color-scheme: dark } }
:root[data-theme="dark"] { --bg: #111110; --panel: #191918; --line: #2c2b28; --slash: #4a4844; --ink: #ecebe6; --muted: #a09e96; --hover: #1f1f1d; --sel: #262523; --track: #2c2b28; --fail: #fb7185; --fail-bg: #3a1520; --amber: #f6b26b; --amber-bg: #38250f; --blue: #52a8ff; --blue-bg: #06193a; --accent: #3ccf91; --accent-bg: #10301f; --accent-ink: #6ee0ad; --skip: #a5a8f5; --skip-bg: #1f2040; --s1: #338ced; --s2: #d9772b; color-scheme: dark }
/* the shared scale with Signal's own values: 14px text, a 20px slash, 10px controls, 18px cards */
:root { --fs-md: 14px; --fs-lg: 20px; --r-lg: 10px; --r-card: 18px }
body { padding-bottom: 48px; font: var(--fs-md)/1.5 var(--body); -webkit-font-smoothing: antialiased }
h1 { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); margin: 0 }
button, select, input { font: inherit; color: inherit }
a, button, select, input, label { touch-action: manipulation }
:focus-visible { outline: 2px solid var(--blue); outline-offset: 2px }
/* the top bar: Spec Agent v2 / product / platform (user, 2026-11-26: the product first, then its platform; a platform with
   no table cannot be chosen), then this computer's note, Settings and the language */
.cb-tabs { gap: 4px 8px; padding-block: 12px 4px; background: var(--panel); color: var(--ink); font: 500 var(--fs-md)/1.4 var(--body); border-bottom: 0 }
.cb-tabs b { color: var(--ink); font-weight: 600; letter-spacing: -0.02em }
/* the name is the way back to where the Dashboard starts, To do (user, 2026-12-07) */
.cb-tabs a.cb-brand { display: inline-flex; align-items: center; min-height: 32px; padding: 0 8px; margin-left: -8px; border-radius: var(--r-lg) } .cb-tabs a.cb-brand:hover { background: var(--hover) }
@media (pointer: coarse) { .cb-tabs a.cb-brand { min-height: 44px } }
.cb-tabs .crumb { display: inline-flex; align-items: center; gap: 8px; white-space: nowrap; max-width: 100% } /* a slash stays with the menu after it */
.cb-tabs .sl { color: var(--slash); font-size: var(--fs-lg); line-height: 1; font-weight: 400 }
.cb-tabs select { appearance: none; -webkit-appearance: none; field-sizing: content; height: 32px; padding: 0 28px 0 8px; border: 0; border-radius: var(--r-lg); background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' fill='none' stroke='%23888' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M4.5 6 8 2.5 11.5 6M4.5 10 8 13.5 11.5 10'/%3E%3C/svg%3E") no-repeat right 8px center; font-weight: 500; cursor: pointer; max-width: 100% }
.cb-tabs select:hover { background-color: var(--hover) }
/* every select here, the switches included, opens on hover through the shared scripts/hover-menu.js.tpl (user, 2026-12-02) */
.cb-tabs .crumb { position: relative }
.cb-tabs .cb-note { color: var(--muted); font-size: var(--fs-sm); font-weight: 400; opacity: 1 }
.cb-tabs a.cb-set { display: inline-flex; align-items: center; height: 32px; padding: 0 12px; border: 1px solid var(--line); border-radius: var(--r-lg); color: var(--ink) }
.cb-tabs a.cb-set:hover { background: var(--hover); color: var(--ink) }
.cb-tabs .cb-lang { height: 32px; border-color: var(--line); margin-left: 0 }
.cb-tabs .cb-lang button { color: var(--muted); font-size: var(--fs-sm); font-weight: 500; padding: 0 12px }
.cb-tabs .cb-lang button[aria-pressed="true"] { background: var(--sel); color: var(--ink) }
.nav2 { margin-inline: calc(-1 * var(--gutter)); padding-inline: calc(var(--gutter) - 12px); background: var(--panel); border-bottom: 1px solid var(--line) }
.tabs { display: flex; gap: 4px; overflow-x: auto }
.tabs button { flex: none; padding: 12px; border: 0; border-bottom: 2px solid transparent; background: none; color: var(--muted); cursor: pointer; outline-offset: -2px }
.tabs button:hover { color: var(--ink) }
.tabs button[aria-selected="true"] { color: var(--ink); border-bottom-color: var(--accent) }
/* one toolbar: the search, then Version and Sort, the same height */
.bar { display: flex; flex-wrap: wrap; gap: 8px; margin: 24px 0 0 }
.bar input, .bar select { height: 40px; border: 1px solid var(--line); border-radius: var(--r-lg); background-color: var(--panel); min-width: 0 }
.bar input { flex: 1 1 240px; padding: 0 12px 0 36px; background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' fill='none' stroke='%23888' stroke-width='1.5' stroke-linecap='round'%3E%3Ccircle cx='7' cy='7' r='4.5'/%3E%3Cpath d='M10.5 10.5 14 14'/%3E%3C/svg%3E") no-repeat 12px center } /* the magnifier keeps saying 「search」 once the placeholder is gone */
.bar input::placeholder { color: var(--muted) }
.bar select { appearance: none; -webkit-appearance: none; flex: 0 1 auto; padding: 0 36px 0 12px; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' fill='none' stroke='%23888' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M4 6l4 4 4-4'/%3E%3C/svg%3E"); background-repeat: no-repeat; background-position: right 12px center; cursor: pointer }
.bar input:hover, .bar select:hover { border-color: var(--muted) }
/* a version: heading, meta, the cases-run gauge, then its card */
.sec { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 16px; margin: 32px 0 12px }
h2 { margin: 0; font-size: var(--fs-xl); font-weight: 700; letter-spacing: -0.035em; line-height: 1.3; font-variant-numeric: tabular-nums }
.meta { color: var(--muted) } .meta b { font-weight: 500; color: var(--ink); font-variant-numeric: tabular-nums }
.sec .right { margin-left: auto; display: inline-flex; align-items: center; gap: 8px }
.gauge { width: 120px; height: 6px; border-radius: var(--r-sm); background: var(--track); overflow: hidden } .gauge i { display: block; height: 100%; border-radius: var(--r-sm); background: var(--accent) }
.mono { font-family: var(--mono); font-variant-numeric: tabular-nums } .mono b { font-weight: 600 }
h2 .fold, h3 .fold { display: inline-flex; align-items: center; gap: 4px; margin-left: -4px; padding: 0 4px 0 0; min-height: 32px; border: 0; border-radius: var(--r-lg); background: none; color: inherit; font: inherit; letter-spacing: inherit; cursor: pointer; text-align: left }
h2 .fold:hover, h3 .fold:hover { background: var(--hover) }
:is(h2, h3) .fold svg { flex: none; color: var(--muted); transition: transform var(--dur) ease } :is(h2, h3) .fold[aria-expanded="true"] svg { transform: rotate(90deg) }
@media (prefers-reduced-motion: reduce) { :is(h2, h3) .fold svg { transition: none } }
.folded h2 { color: var(--muted) } .folded .sec { margin-bottom: 8px }
.nw { white-space: nowrap }
.vh { position: absolute !important; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap }
.card { position: relative }
.sec .meta .badge { vertical-align: 1px }
.feat.road .name > b { font-weight: 500; color: var(--ink) } .feat.road.skip .name > b { color: var(--muted) }
.roadsub { display: flex; flex-wrap: wrap; align-items: center; gap: 0 12px }
.feat.empty { color: var(--muted) }
.feat.suite .name > b { font-weight: 600 } .feat.suite { background: var(--bg) } /* the product's own suite: set apart from the features under it */
.card { border: 1px solid var(--line); border-radius: var(--r-card); background: var(--panel); box-shadow: 0 1px 0 rgba(0, 0, 0, .03); overflow: hidden }
/* a feature: its name over a muted line, then the figures; the columns have fixed widths, so they line up down the page */
.feat { display: grid; grid-template-columns: minmax(180px, 1fr) auto; gap: 0 16px; padding: 14px 20px; border-top: 1px solid var(--line); align-items: center }
.feat:not(.hd):not(.tot):hover { background: var(--hover) }
.feat.hd { border-top: 0; padding-block: 8px; align-items: end; font-size: var(--fs-xs); font-weight: 500; color: var(--muted); line-height: 1.35 }
.name { min-width: 0; overflow-wrap: anywhere }
.name > a, .name > b { display: block; font-weight: 600; color: var(--ink); text-decoration: none }
.name > a:hover { text-decoration: underline }
.name small { font-size: var(--fs-sm); color: var(--muted) } .name small:not(.cb-meta) { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 8px }
.name small a { color: inherit; text-decoration: none; white-space: nowrap } .name small a:hover { color: var(--ink); text-decoration: underline }
.name small a.draft { color: var(--amber) } .name small a.x { color: var(--fail) }
/* a feature's sub-line is a shared .cb-meta line (page-shared.css.tpl): its dots are drawn there */
.feat.hd .name, .feat.tot .name > b { font-weight: inherit } .feat.tot { font-weight: 600; background: var(--hover) } .feat.tot .name small, .feat.tot .dim { font-weight: 400 }
.line { display: grid; grid-template-columns: 52px 48px 52px 60px 84px 84px 88px 72px 112px; gap: 0 14px; align-items: center; font: var(--fs-md)/1.5 var(--mono); font-variant-numeric: tabular-nums }
.line.atl { grid-template-columns: 56px 48px 48px 60px 64px 96px 160px }
.feat.hd .line { font: inherit; align-items: end }
/* grouped table (user, 2026-12-02): bands over the column heads, a divider before each later band down the card, and
   Pass / Fail / Blocked figures above 0 on a green / rose / apricot tint */
.feat > .line, .feat > .hdl { align-self: stretch }
.feat > .line { align-items: center }
.hdl { display: grid; gap: 8px; align-content: end }
.line.band > div { padding-bottom: 6px; border-bottom: 1px solid var(--line); color: var(--ink); font-size: var(--fs-xs); font-weight: 600; white-space: nowrap; text-align: center }
.line.band > div:empty { border-bottom-color: transparent }
.c.cut, .line.band > .cut { position: relative }
.c.cut::before, .line.band > .cut::before { content: ""; position: absolute; left: -7px; top: -14px; bottom: -14px; border-left: 1px solid var(--line) }
.feat.hd .c.cut::before { top: -8px; bottom: -8px }
.line.band > .cut::before { top: -8px; bottom: -8px }
.feat.hd .line:not(.band) .c.cut::before { top: -8px; bottom: -8px }
.c .pp, .c .pf, .c .pb, .c .ps { display: inline-block; padding: 0 8px; border-radius: var(--r-pill); font-weight: 600 }
/* PM questions: a round chip, filled only when something waits; the result bar under a feature's name: pass, fail,
   blocked and not run (or skipped) as shares of its cases, explained once by the legend under the toolbar */
.c .qc { display: inline-flex; justify-content: center; align-items: center; min-width: 24px; height: 22px; padding: 0 7px; border-radius: var(--r-pill); font-weight: 600 }
.c .qc.has { background: var(--sel); color: var(--ink) } .c .qc:not(.has) { color: var(--muted); font-weight: 400 }
.rbar { display: flex; width: 180px; max-width: 100%; height: 5px; margin-top: 8px; border-radius: var(--r-sm); overflow: hidden; background: var(--track) }
.rbar i, .legend i { display: block; height: 100% } .rbar .p, .legend .p { background: var(--accent) } .rbar .f, .legend .f { background: var(--fail) } .rbar .b, .legend .b { background: var(--amber) } .rbar .s, .legend .s { background: var(--skip) }
/* a gauge in the four result colours (AT: every test is passed, failed, blocked or skipped), the same as the columns */
.gauge.stack { display: flex } .gauge.stack i { border-radius: 0; flex: none } .gauge.stack .f { background: var(--fail) } .gauge.stack .b { background: var(--amber) } .gauge.stack .s { background: var(--skip) }
/* The whole launch (user, 2026-12-08): on Regression (AT), a band across the page above the Core AT suite, the head of
   the Results page in this page's look: its name and facts, a full-width bar in the result colours, then each figure
   as a labelled chip (Tests, Pass, Fail, Blocked, Skipped) and the share of the converted tables. Replaces the
   「Whole launch」 row that sat inside the suite's card (2026-12-07). */
.launch-band { margin: 32px 0 0 }
.launch-band .lb-head { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 16px }
.launch-band h2 { font-size: var(--fs-lg); letter-spacing: -0.02em }
.launch-band .lb-bar { display: flex; height: 12px; margin: 12px 0 0; border-radius: var(--r-sm); overflow: hidden; background: var(--track) }
.launch-band .lb-bar i { display: block; height: 100%; flex: none } .lb-bar .p { background: var(--accent) } .lb-bar .f { background: var(--fail) } .lb-bar .b { background: var(--amber) } .lb-bar .s { background: var(--skip) }
.launch-band .lb-figs { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin: 12px 0 0 }
.lb-figs .lb-chip { display: inline-flex; align-items: center; gap: 8px; min-height: 28px; padding: 0 12px; border: 1px solid var(--line); border-radius: var(--r-pill); background: var(--panel); color: var(--muted); font-size: var(--fs-sm); white-space: nowrap }
.lb-figs .lb-chip b { color: var(--ink); font-weight: 600; font-variant-numeric: tabular-nums }
.lb-figs .lb-chip i { width: 8px; height: 8px; border-radius: var(--r-pill); flex: none } .lb-chip .p { background: var(--accent) } .lb-chip .f { background: var(--fail) } .lb-chip .b { background: var(--amber) } .lb-chip .s { background: var(--skip) }
.lb-figs .lb-chip.pp { background: var(--accent-bg); border-color: transparent } .lb-figs .lb-chip.pp b { color: var(--accent-ink) }
.lb-figs .lb-chip.pf { background: var(--fail-bg); border-color: transparent } .lb-figs .lb-chip.pf b { color: var(--fail) }
.lb-figs .lb-chip.pb { background: var(--amber-bg); border-color: transparent } .lb-figs .lb-chip.pb b { color: var(--amber) }
.lb-figs .lb-chip.ps { background: var(--skip-bg); border-color: transparent } .lb-figs .lb-chip.ps b { color: var(--skip) }
.launch-band .lb-share { margin-top: 8px }
.fx b.sk { color: var(--skip) } .fx b.ok { color: var(--accent-ink) }
.legend { display: flex; flex-wrap: wrap; justify-content: flex-end; align-items: baseline; gap: 4px 12px; --warn: var(--amber); margin: 8px 0 0; color: var(--muted); font-size: var(--fs-xs) }
/* the note under the toolbar is a shared .cb-meta line (count · Kanban roadmap ↗ ↻ · read time); page-shared.css.tpl */
.legend > .cb-meta { margin-right: auto }

.legend .lgk { display: inline-flex; flex-wrap: wrap; gap: 4px 12px } .legend .lgk > span { display: inline-flex; align-items: center; gap: 6px } .legend i { width: 10px; height: 5px; border-radius: var(--r-sm) } .legend .n { background: var(--track); box-shadow: inset 0 0 0 1px var(--line) }
.c .pp { background: var(--accent-bg); color: var(--accent-ink) } .c .pf { background: var(--fail-bg) } .c .pb { background: var(--amber-bg); color: var(--amber) } .c .ps { background: var(--skip-bg); color: var(--skip) }
.c { min-width: 0; text-align: center; white-space: nowrap } /* centred in its column, clear of the dividers (user, 2026-12-02) */
.c a { color: inherit; text-decoration: none } .c a:hover { text-decoration: underline }
.c b { font-weight: 500 }
.c-at, .c-report { font-family: var(--body); font-size: var(--fs-sm) }
.c-report a { color: var(--ink) } .c-report .x { color: var(--fail) }
.dim, .c .no { color: var(--muted) } .x, .c a.x { color: var(--fail) }
.at-in { color: var(--ink) }
.badge { display: inline-flex; align-items: center; height: 22px; padding: 0 10px; border-radius: var(--r-pill); background: var(--sel); color: var(--muted); font: 500 var(--fs-xs)/1 var(--body); white-space: nowrap }
.badge.blue { background: var(--blue-bg); color: var(--blue) } .badge.go { background: var(--accent-bg); color: var(--accent-ink) } .badge.amber { background: var(--amber-bg); color: var(--amber) } .badge.fail { background: var(--fail-bg); color: var(--fail) }
/* ghost buttons: Refresh eBugs in a card's footer, 「Mark as AT」 on a line (this computer only) */
.ghost, .atb { height: 32px; padding: 0 12px; border: 1px solid var(--line); border-radius: var(--r-lg); background: var(--panel); color: var(--ink); font: 500 var(--fs-sm)/1 var(--body); white-space: nowrap; cursor: pointer }
.atb { height: 28px; padding: 0 8px }
.ghost:hover, .atb:hover { background: var(--hover); border-color: var(--muted) } .ghost:disabled { color: var(--muted); cursor: progress }
.atb.quiet { border-color: transparent; background: none; color: var(--muted); font-weight: 400 }
.atb.quiet:hover, .atb.quiet:focus-visible { border-color: var(--line); background: var(--hover); color: var(--ink) }
.atb.undo { height: 24px; padding: 0 4px; border: 0; background: none; color: var(--muted); font-weight: 400; text-decoration: underline }
.cfoot { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px 16px; padding: 12px 16px; border-top: 1px solid var(--line); background: var(--bg); color: var(--muted); font-size: var(--fs-sm) }
/* the AT menu: a quiet select (its border shows on the line under the pointer or with focus) */
.atsel { appearance: none; -webkit-appearance: none; field-sizing: content; height: 28px; max-width: 100%; padding: 0 24px 0 8px; border: 1px solid transparent; border-radius: var(--r-lg); background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' fill='none' stroke='%23888' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M4 6l4 4 4-4'/%3E%3C/svg%3E") no-repeat right 4px center; color: var(--muted); font: 500 var(--fs-sm)/1 var(--body); cursor: pointer; text-align: center }
.atsel.na { color: var(--ink) }
.feat:hover .atsel, .atsel:focus-visible { border-color: var(--line); background-color: var(--panel) }
.name small .atsel { height: 20px; margin-block: -2px; padding: 0 18px 0 0; border: 0; border-radius: var(--r-sm); background-position: right 0 center; font: inherit; color: var(--muted); text-align: left }
.feat:hover .name small .atsel { background-color: transparent }
.name small .atsel:hover, .name small .atsel:focus-visible { color: var(--ink); text-decoration: underline; text-underline-offset: 2px }
.name small .atsel:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px }
/* 「Moved to … · Undo」 after the AT state of a table changes */
#toast { position: fixed; left: 50%; bottom: 24px; transform: translateX(-50%); display: flex; align-items: center; gap: 12px; max-width: calc(100% - 32px); padding: 8px 8px 8px 16px; border: 1px solid var(--line); border-radius: var(--r-lg); background: var(--panel); color: var(--ink); font-size: var(--fs-sm); z-index: 5 }
#toast[hidden] { display: none }
/* 「To do」 (user, 2026-12-07): the first tab. Per product and platform, what an agent wrote is to be done next
   (lib/summary.ts): one card per version under way, one for the AT side, then the readers' comments. The figures on
   each card are today's, read by the server; the sentences are the agent's, dated, and marked when the figures have
   moved on since. Steps are a numbered list: what to do (600), why (muted), who it waits on, and the page to open. */
.sumtop { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 16px; margin: 24px 0 0; color: var(--muted); font-size: var(--fs-sm); --warn: var(--amber) }
.sumtop .ghost { margin-left: auto }
.sumtop details { flex: 1 1 100% } .sumtop summary { cursor: pointer; width: fit-content; color: var(--amber); font-weight: 500; min-height: 24px }
.sumtop details ul { margin: 8px 0 0; padding: 12px 16px 12px 32px; border: 1px solid var(--line); border-radius: var(--r-lg); background: var(--panel); color: var(--ink); max-height: 240px; overflow: auto }
.lede { margin: 0 0 16px; max-width: 76ch; font-size: var(--fs-lg); font-weight: 600; letter-spacing: -0.02em; line-height: 1.4; text-wrap: pretty }
.vcard { padding: 20px } .vcard + .vcard, .card.vcard { margin-top: 12px } .sec + .card.vcard, .lede + .card.vcard { margin-top: 0 }
.vhd { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 12px }
h3 { margin: 0; font-size: var(--fs-lg); font-weight: 700; letter-spacing: -0.03em; line-height: 1.3; font-variant-numeric: tabular-nums }
.vcard.shut > :not(.vhd):not(.fx) { display: none } .vcard.shut > .fx { margin-top: 4px } /* folded: its heading and today's figures stay */
.sumtop .ghost + .ghost { margin-left: 0 }
.vhd .right { margin-left: auto; display: inline-flex; align-items: center; gap: 8px }
.fx { margin-top: 8px; color: var(--muted); font-size: var(--fs-sm) } .fx b { color: var(--ink); font-weight: 600; font-variant-numeric: tabular-nums } .fx b.x { color: var(--fail) } .fx b.am { color: var(--amber) }
.vcard .st { margin: 12px 0 0; max-width: 76ch } .vcard .st summary { width: fit-content; min-height: 24px; cursor: pointer; color: var(--muted); font-size: var(--fs-sm); font-weight: 500 } .vcard .st summary:hover { color: var(--ink) }
.vcard .st p { margin: 8px 0 0; text-wrap: pretty }
/* 「Do now」 and 「Plan」 (2026-12-08): a small heading over each group of steps */
.sg { margin-top: 16px } .vcard .st + .sg { margin-top: 12px } .sg h4 { margin: 0 0 8px; font-size: var(--fs-sm); font-weight: 600; color: var(--ink) } .sg h4 .meta { margin-left: 4px; color: var(--muted); font-weight: 500 } .sg .steps { margin-top: 0 } .sg .sgn { margin: 0 0 8px; color: var(--muted); font-size: var(--fs-sm) }
.sg.gm h4 { color: var(--fail) } .sg.later { margin-top: 24px } .badge.own { background: var(--blue-bg); color: var(--blue) } .badge.own { gap: 6px } .badge.own b { font-weight: 600 } .badge.own span { opacity: 0.8 }
@media (pointer: coarse) { .vcard .st summary { min-height: 44px; display: flex; align-items: center } }
.vcard .none { margin: 16px 0 0; color: var(--muted) }
.steps { list-style: none; margin: 16px 0 0; padding: 0; counter-reset: step; border-top: 1px solid var(--line) }
.steps li { counter-increment: step; display: grid; grid-template-columns: 24px minmax(0, 1fr); gap: 4px 12px; align-items: start; padding: 12px 0; border-bottom: 1px solid var(--line) }
.steps li:last-child { border-bottom: 0; padding-bottom: 0 }
.steps li::before { content: counter(step); display: inline-flex; justify-content: center; align-items: center; width: 24px; height: 24px; border-radius: var(--r-pill); background: var(--sel); color: var(--ink); font-size: var(--fs-xs); font-weight: 600; font-variant-numeric: tabular-nums }
.steps p { margin: 0; max-width: 76ch; text-wrap: pretty } .steps .do { font-weight: 600 } .steps .why { color: var(--muted) } .steps .go { font-size: var(--fs-sm); color: var(--muted) }
.steps .tx { display: grid; gap: 4px }
.steps .acts { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 4px 12px } .steps .lk { border: 0; padding: 0; background: none; color: var(--muted); font: inherit; text-decoration: underline; text-decoration-color: var(--line); text-underline-offset: 3px; cursor: pointer; min-height: 24px } .steps .lk:hover { color: var(--ink); text-decoration-color: currentColor }
.steps .marked .do .t { text-decoration: line-through; color: var(--muted); font-weight: 500 } .steps .marked .why { display: none } .steps .marked::before { background: var(--track); color: var(--muted) }
.steps .mk { font-weight: 600 } .steps .mk.done { color: var(--accent-ink) } .steps .mk.na { color: var(--ink) }
@media (pointer: coarse) { .steps .lk { min-height: 44px } } .steps .do .badge { margin-left: 4px; vertical-align: 1px; font-weight: 500 }
.cms { list-style: none; margin: 0; padding: 0; display: grid; gap: 12px }
.cm { display: grid; grid-template-columns: 32px minmax(0, 1fr); gap: 12px; align-items: start }
.cm .av { display: inline-flex; justify-content: center; align-items: center; width: 32px; height: 32px; border-radius: var(--r-pill); background: var(--sel); color: var(--ink); font-weight: 600 }
.cm .bd { padding: 12px 16px; border: 1px solid var(--line); border-radius: var(--r-lg); background: var(--bg) } .cm.new .bd { border-color: var(--amber); background: var(--amber-bg) } .cm.new .av { background: var(--amber-bg); color: var(--amber) }
.cm .who { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 8px; color: var(--muted); font-size: var(--fs-sm) } .cm .who b { color: var(--ink); font-weight: 600; font-size: var(--fs-md) }
.cm .who .ghost { margin-left: auto; height: 24px; padding: 0 8px }
.cm p { margin: 8px 0 0; max-width: 76ch; color: var(--ink); font-size: var(--fs-md); line-height: 1.55; white-space: pre-wrap; overflow-wrap: anywhere }
.cnone { margin: 0; color: var(--muted); max-width: 76ch }
.sec .meta b.am { color: var(--amber); font-weight: 600 }
.cform { display: grid; gap: 8px; margin-top: 20px; padding-top: 20px; border-top: 1px solid var(--line) } .cform h3 { margin: 0 0 4px; font-size: var(--fs-md); font-weight: 600 }
.cform label { font-size: var(--fs-sm); font-weight: 600 } .cform .hint { color: var(--muted); font-size: var(--fs-sm) }
.cform input, .cform textarea { border: 1px solid var(--slash); border-radius: var(--r-lg); background: var(--panel); color: var(--ink); padding: 8px 12px } .cform input { height: 40px; width: min(320px, 100%) }
.cform textarea { min-height: 104px; width: 100%; max-width: 76ch; resize: vertical; line-height: 1.5 } .cform textarea::placeholder { color: var(--muted) }
.cform input:hover, .cform textarea:hover { border-color: var(--muted) }
.solid { height: 40px; padding: 0 16px; border: 1px solid var(--ink); border-radius: var(--r-lg); background: var(--ink); color: var(--panel); font: 600 var(--fs-sm)/1 var(--body); white-space: nowrap; cursor: pointer } .solid:hover { opacity: .88 } .solid:disabled { opacity: .5; cursor: default }
.cform .row { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px }
@media (max-width: 600px) { .sumtop .ghost { margin-left: 0 } .vhd .right { margin-left: 0; flex: 1 1 100% } .vcard { padding: 16px } }
@media (pointer: coarse) { .cform input, .cm .who .ghost, .solid { min-height: 44px } }
@media (max-width: 600px) { .cm { grid-template-columns: minmax(0, 1fr) } .cm .av { display: none } }
/* 「Crashes & known bugs」 (user, 2026-12-10): the tab right of Regression (AT). Crash rate: the newest version's
   rate as the headline figure, then a plain table, a row per version. Known bugs: counts as chips, the filters, then
   one row per bug (title, one muted line of facts, its eCL status as the tag at the right). */
.kpis { display: flex; flex-wrap: wrap; gap: 12px 32px }
.kpi { display: grid; gap: 4px; min-width: 120px; max-width: 280px; align-content: start }
.kpi .kl, .kpi .ks { color: var(--muted); font-size: var(--fs-sm) } .kpi .kv { font-size: var(--fs-xl); font-weight: 700; letter-spacing: -0.03em; line-height: 1.2; font-variant-numeric: tabular-nums }
.up { color: var(--fail) } .down { color: var(--accent-ink) }
.qt { width: 100%; margin-top: 16px; border-collapse: collapse; font-variant-numeric: tabular-nums }
.qt th, .qt td { padding: 8px 12px; border-bottom: 1px solid var(--line); text-align: left; white-space: nowrap } .qt tbody tr:last-child > * { border-bottom: 0 }
.qt thead th { font-size: var(--fs-xs); font-weight: 500; color: var(--muted) } .qt tbody th { font-weight: 600 }
.qt .n { text-align: right } .qt td.r { font-weight: 600 }
.qt th:first-child, .qt td:first-child { padding-left: 0 } .qt th:last-child, .qt td:last-child { padding-right: 0 }
.lcs { --cb-min: 320px; --cb-gap: 16px 32px; margin-top: 20px } .lc { margin: 0; min-width: 0 } .lc figcaption { color: var(--muted); font-size: var(--fs-sm) }
.lr { display: inline-flex; gap: 2px; margin-top: 8px; padding: 2px; border-radius: var(--r-md); background: var(--sel) } .lr button { min-height: 24px; padding: 0 10px; border: 0; border-radius: var(--r-sm); background: none; color: var(--muted); font: inherit; font-size: var(--fs-xs); cursor: pointer } .lr button[aria-pressed="true"] { background: var(--panel); color: var(--ink); font-weight: 600 }
@media (pointer: coarse) { .lr button { min-height: var(--tap) } }
.ll.sf { stroke: var(--muted); stroke-width: 1.5; stroke-dasharray: 4 4 } i.sf { background: repeating-linear-gradient(90deg, var(--muted) 0 4px, transparent 4px 8px) } .le.lf { fill: var(--muted); font-weight: 400 }
.lk { --cb-gap: 4px 16px; margin-top: 4px; color: var(--muted); font-size: var(--fs-xs) } .lk span { display: inline-flex; align-items: center; gap: 6px } .lk i, .ltr i { width: 14px; height: 2px; border-radius: var(--r-sm); flex: none }
.lw { position: relative; margin-top: 8px; border-radius: var(--r-md) } .lw svg { display: block; width: 100%; height: auto; overflow: visible }
.lg { stroke: var(--line); stroke-width: 1 } .lx { stroke: var(--slash); stroke-width: 1 } .lt, .le { fill: var(--muted); font-size: var(--fs-xs); font-variant-numeric: tabular-nums } .le { fill: var(--ink); font-weight: 600 } .lo { fill: var(--ink); font-size: var(--fs-xs); font-variant-numeric: tabular-nums }
.ll { fill: none; stroke-width: 2; stroke-linejoin: round; stroke-linecap: round } .ld { stroke: var(--panel); stroke-width: 2 }
.ll.s1 { stroke: var(--s1) } .ll.s2 { stroke: var(--s2) } .ld.s1 { fill: var(--s1) } .ld.s2 { fill: var(--s2) } i.s1 { background: var(--s1) } i.s2 { background: var(--s2) }
.ltip { position: absolute; top: 0; z-index: 2; padding: 8px 12px; border: 1px solid var(--line); border-radius: var(--r-md); background: var(--panel); box-shadow: 0 4px 16px rgb(0 0 0 / 0.12); font-size: var(--fs-xs); white-space: nowrap; pointer-events: none }
.ltip .lth { color: var(--muted) } .ltr { display: flex; align-items: center; gap: 8px; margin-top: 4px; color: var(--muted) } .ltr b { color: var(--ink); font-size: var(--fs-sm); font-variant-numeric: tabular-nums }
.qt .sh { min-width: 132px } .qt .sh > span { display: inline-block; vertical-align: middle } .shb { width: 72px; height: 6px; margin-right: 8px; border-radius: var(--r-sm); background: var(--track); overflow: hidden } .shb i { display: block; height: 100%; border-radius: var(--r-sm); background: var(--muted) }
.rp { margin-top: 28px } .rp:first-child, .bar + .rp { margin-top: 0 } .rp h3 { margin: 0; font-size: var(--fs-md); font-weight: 600 } .rp .rpc { color: var(--muted); font-weight: 400 }
.rpb { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 4fr); gap: 16px 32px; margin-top: 8px; align-items: start } .rpb .lc figcaption { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%) }
.rpi { padding: 12px 16px; border: 1px solid var(--line); border-radius: var(--r-lg); min-width: 0 } .rp > .rpi { margin-top: 8px } .rpi p { margin: 0 } .rpi ul { margin: 8px 0 0; padding: 0; list-style: none; display: grid; gap: 6px } .rpi .rpg { color: var(--muted) } .rpi .rpg b { color: var(--ink); font-weight: 600 }
.vcard .rpl { margin: 2px 0 0; max-width: none } .rpt { margin-top: 8px; font-size: var(--fs-sm) } .rpt td.sd { white-space: normal; min-width: 280px } .rpt tbody th { font-weight: 500 }
@media (max-width: 760px) { .rpb { grid-template-columns: minmax(0, 1fr) } }
/* Released versions: one common count scale in the comparison, then a single release's breakdown. */
.rel { --rel-risk: var(--fail); --rel-fixed: var(--accent-ink); --rel-on: color-mix(in srgb, var(--accent) 9%, var(--panel)); --rel-muted: color-mix(in srgb, var(--muted) 88%, var(--ink)) }
.rel :is(.meta, .fx, .kpi .kl, .kb .ks) { color: var(--rel-muted) }
.rel .sec .meta { font-size: var(--fs-sm) }
.rel-next { margin-left: auto; font-size: var(--fs-sm); color: var(--rel-muted) }
.rel-next b { color: var(--ink) }
.rlt { width: 100%; border-spacing: 0; table-layout: fixed; font-variant-numeric: tabular-nums }
.rlt th, .rlt td { border-bottom: 1px solid var(--line); text-align: right; padding: 4px 12px; line-height: 1.35 }
.rlt thead th { padding-block: 12px; font-weight: 600; font-size: var(--fs-xs); color: var(--rel-muted) }
.rlt .rv-version { text-align: left; width: 16%; padding-left: 20px }
.rlt .rv-light, .rlt .rv-total { width: 11%; text-align: center }
.rlt .rv-bar { text-align: left }
.rlt .rv-open { width: 10% } .rlt .rv-dre { width: 9% } .rlt .rv-crash { width: 12% } .rlt .rv-cs { width: 9%; padding-right: 20px }
.rlt .rv-cs a { display: inline-flex; min-height: 32px; min-width: 32px; justify-content: flex-end; align-items: center }
.rlt tbody tr:hover, .rel-rail button:hover { background: var(--hover) }
.rlt .chosen, .rlt tr.chosen:hover, .rel-rail button[aria-current] { background: var(--rel-on); box-shadow: inset 3px 0 var(--accent) }
.rv-pick { display: flex; align-items: center; flex-wrap: wrap; gap: 2px 10px; min-height: 34px; padding: 0; border: 0; background: none; text-align: left; font-weight: 600; font-variant-numeric: tabular-nums }
.rv-pick small { font-size: var(--fs-xs); font-weight: 400; color: var(--rel-muted); white-space: nowrap }
.rv-pick .rv-id { color: var(--accent-ink); text-underline-offset: 3px }
.chosen .rv-id, .rv-pick[aria-current] .rv-id, .rv-pick:hover .rv-id { text-decoration: underline }
.rv-pick .rv-phone { display: none }
.rel-risk { color: var(--fail); font-weight: 650 }
.rel-parts { display: grid; grid-template-columns: minmax(2ch, max-content) 1fr; text-align: right; align-items: center; gap: 12px }
.rel-bar { height: 10px; display: flex; min-width: 0; border-radius: var(--r-sm); overflow: hidden }
.rel-bar i { flex: none }
.rel-unfixed { background: var(--rel-risk) } .rel-fixed { background: var(--rel-fixed) }
.rel-unknown { background: repeating-linear-gradient(125deg, var(--muted) 0 2px, var(--track) 2px 4px) }
.rel-key { --cb-gap: 6px 16px; color: var(--rel-muted); font-size: var(--fs-xs) }
.rel-key span { display: inline-flex; gap: 6px; align-items: center } .rel-key i { flex: none; width: 12px; height: 10px; border-radius: var(--r-sm) }
.rel-foot { padding: 12px 20px; justify-content: space-between; --cb-gap: 8px 16px }
.rel-panel { margin-top: 12px; font-variant-numeric: tabular-nums }
.rel-panel h3, .rel-panel h4 { margin: 0; font-weight: 600 }
.rel-panel h3 { font-size: var(--fs-lg); letter-spacing: -.02em }
.rel-panel h4 { font-size: var(--fs-md) }
.rel-panel .meta { font-size: var(--fs-sm) }
.rel-panel .fx { margin-block: 6px 0; max-width: none; overflow-wrap: anywhere }
.rel-info { padding: 0 20px 16px; min-width: 0 }
.rel-head { justify-content: space-between; border-bottom: 1px solid var(--line); --cb-gap: 0 12px }
.rel-head .rel-name { padding: 10px 0 }
.rel-options { display: flex; flex-wrap: wrap; gap: 0 16px; align-self: stretch }
.rel-options button { background: none; border: 0; padding: 8px 0; min-height: 40px; color: var(--rel-muted); font-size: var(--fs-sm); font-weight: 550; border-bottom: 2px solid transparent }
.rel-options button:hover { color: var(--ink) }
.rel-options button[aria-pressed="true"] { color: var(--accent-ink); border-color: var(--accent) }
.rel-body { padding-top: 12px }
.rel-body .kbl { margin: 0; border: 0 }
.rel-body .kb { padding: 8px 0; font-size: var(--fs-sm) }
.rel-body .kb .t { font-weight: 600; overflow-wrap: anywhere }
.rel-body .ks { font-size: var(--fs-xs) }
.rel-body .rel-links { margin-top: 12px; font-size: var(--fs-sm); color: var(--accent-ink) }
.rel-duo, .rel-facts { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px 24px }
.rel-duo > :nth-child(2) { border-left: 1px solid var(--line); padding-left: 24px }
.rel-duo .rel-fixes { margin-top: 12px }
.rel-facts { margin: 0; gap: 0 24px; font-size: var(--fs-sm) }
.rel-facts > div { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; padding: 6px 0; border-bottom: 1px solid var(--line) }
.rel-facts dt { color: var(--rel-muted) } .rel-facts dd { margin: 0; font-weight: 600; text-align: right; overflow-wrap: anywhere }
.rel-fixes .rel-facts > div { border: 0; padding: 4px 0 0 }
.rel-brief { display: grid; grid-template-columns: minmax(196px, 22%) minmax(0, 1fr) }
.rel-rail { border-right: 1px solid var(--line); padding: 8px 0; max-height: 560px; overflow-y: auto; align-self: start }
.rel-rail .rv-pick { width: 100%; padding: 12px 16px; justify-content: space-between; gap: 8px; outline-offset: -3px }
.rel-rail small { display: block; margin-top: 4px }
.rel-rail .ghost { margin: 8px 12px }
.rel-brief .rel-info { padding: 20px 24px; align-self: start }
.rel-brief .rel-header { justify-content: space-between }
.rel-stats { margin: 16px 0 12px; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px }
.rel-stats .kpi { min-width: 0; gap: 4px }
.rel-stats .kpi + .kpi { border-left: 1px solid var(--line); padding-left: 16px }
.rel-stats .kpi .kv { font-size: var(--fs-2xl) }
.rel-brief .rel-key { margin-top: 8px }
.rel-checks { margin: 12px 0 4px; padding: 12px 16px; background: var(--hover); border-radius: var(--r-lg); font-size: var(--fs-sm) }
.rel-checks ul { margin: 4px 0 0; padding: 0; list-style: none }
.rel-checks li { margin-top: 4px } .rel-checks b { font-weight: 600; margin-right: 6px }
.rel-ok { color: var(--accent-ink) } .rel-wait { color: var(--amber) }
.rel-rest > .resc:first-of-type { margin-top: 12px }
@media (max-width: 1060px) {
  .rlt th, .rlt td { padding-inline: 6px }
  .rlt .rv-version { width: 13%; padding-left: 12px } .rlt .rv-cs { padding-right: 12px }
  .rlt .rv-light { width: 13% }
  .rlt .rv-pick { flex-direction: column; justify-content: center; align-items: flex-start; gap: 0 }
  .rel-brief .rel-info { padding: 16px }
  .rel-brief .rel-duo { grid-template-columns: minmax(0, 1fr) }
  .rel-brief .rel-duo > :nth-child(2) { padding: 0; border: 0 }
  .rel-stats .kpi .kv { font-size: var(--fs-xl) }
}
@media (max-width: 760px) {
  .rlt .rv-crash { display: none }
  .rlt .rv-light { width: 15% } .rlt .rv-dre, .rlt .rv-cs { width: 11% } .rlt .rv-total { width: 12% }
  .rel-stats { grid-template-columns: repeat(2, minmax(0, 1fr)) }
  .rel-stats .kpi:nth-child(3) { border: 0; padding-left: 0 }
  .rel-duo, .rel-brief .rel-metrics { grid-template-columns: minmax(0, 1fr) }
  .rel-duo > :nth-child(2) { border: 0; padding: 0 }
  .rel-info, .rel-brief .rel-info { padding-inline: 12px }
  .rel-rail .rv-pick { padding-inline: 12px }
  .rel-foot { padding: 10px 12px }
}
@media (max-width: 600px) {
  .rlt .rv-light, .rlt .rv-cs, .rlt .rv-dre, .rlt .rv-date, .rlt .rv-wide, .rel-rail .badge, .rel-rail small { display: none }
  .rlt th, .rlt td { padding: 4px 2px; font-size: var(--fs-sm) }
  .rlt .rv-version { width: 23%; padding-left: 8px } .rlt .rv-total { width: 22% } .rlt .rv-open { width: 21%; padding-right: 8px }
  .rlt .rv-pick { min-height: 38px; font-size: var(--fs-sm) }
  .rv-pick .rv-phone { display: inline-flex; height: auto; background: none; padding: 2px 0 }
  .rel-parts { gap: 6px }
  .rel-brief, .rel-metrics { grid-template-columns: minmax(0, 1fr) }
  .rel-rail { padding: 6px; max-height: none; display: grid; grid-template-columns: repeat(auto-fit, minmax(62px, 1fr)); border-right: 0; border-bottom: 1px solid var(--line) }
  .rel-rail .rv-pick { justify-content: center; min-height: var(--tap); padding-inline: 2px; font-size: var(--fs-sm) }
  .rel-rail .ghost { grid-column: 1 / -1; margin: 4px auto }
  .rel-options { gap: 0 10px; justify-content: space-between; width: 100% }
  .rel-options button { font-size: var(--fs-xs) }
  .rel-head .rel-name { padding-bottom: 0 }
  .rel-panel .kb { gap: 4px }
  .rel-checks { padding: 10px }
  .rel-facts { column-gap: 12px }
  .rel-next { margin-left: 0 }
}
@media (pointer: coarse) { .rel .rv-pick, .rel-options button, .rel .ghost, .rlt .rv-cs a { min-height: var(--tap) } }
.lcs > .lc:only-child { max-width: 640px } .resc { margin-top: 24px } .resc h3 { margin: 0 0 4px; font-size: var(--fs-md); font-weight: 600 }
/* an escaped bug: its title, one muted line, then the four menus under it, wrapping; the source and the fix as tags at the right */
.ebox { padding: 4px 0 16px } .ebox .esum { margin: 8px 0 12px } .ever { margin-top: 20px } .ever h4 { margin: 0; font-size: var(--fs-md); font-weight: 600 } .ever .esum, .ever .esay { margin: 4px 0 0; max-width: 76ch; text-wrap: pretty } .ever .esum { color: var(--muted); font-size: var(--fs-sm) } .eby { margin-top: 12px; width: 220px } .ebox .kb .t { font-weight: 600; overflow-wrap: anywhere } .ebox .kb.off .t, .ebox .kb.off .ks { color: var(--muted); font-weight: 400 }
.ebd { display: flex; flex: none; flex-wrap: wrap; justify-content: flex-end; gap: 4px; max-width: 240px } .mono { font-family: var(--mono, ui-monospace, monospace) }
.ef, .eadd { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 8px 12px; margin-top: 4px } .eadd { margin-top: 16px }
.el { display: grid; gap: 2px; min-width: 0; color: var(--muted); font-size: var(--fs-xs) }
.esel, .eadd input, .eby input { height: 32px; max-width: 100%; border: 1px solid var(--line); border-radius: var(--r-lg); background-color: var(--panel); color: var(--ink); font-size: var(--fs-sm) }
.esel { appearance: none; -webkit-appearance: none; width: 220px; padding: 0 28px 0 8px; text-overflow: ellipsis; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' fill='none' stroke='%23888' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M4 6l4 4 4-4'/%3E%3C/svg%3E"); background-repeat: no-repeat; background-position: right 8px center; cursor: pointer }
.esel:hover:not(:disabled), .eadd input:hover, .eby input:hover { border-color: var(--muted) } .esel:disabled { opacity: 0.55; cursor: default } .eadd input, .eby input { width: 200px; padding: 0 8px } .ef .ghost, .eadd .ghost { height: 32px }
@media (pointer: coarse) { .esel, .eadd input, .eby input, .ef .ghost, .eadd .ghost { min-height: 44px } }
@media (max-width: 600px) { .esel, .eadd input, .eby input { width: 100%; font-size: max(16px, 1em) } .el { flex: 1 1 100% } .ebd { justify-content: flex-start; max-width: none; order: -1 } }
.vcard .st .cb-scroll { max-width: none } .vcard .kbd { max-width: none; margin-top: 20px } .vcard .kbd > .cb-facets { margin-top: 12px }
.cb-chip i.f { background: var(--fail) } .cb-chip i.b { background: var(--amber) }
.vcard .bar { margin-top: 16px } .vcard .bar + .fx { margin-top: 12px }
.crk { flex: none; min-width: 2ch; color: var(--muted); font-weight: 600; font-variant-numeric: tabular-nums; text-align: right } .kb .cdesc { max-width: 76ch; text-wrap: pretty } .resc .kb .t { font-weight: 600; overflow-wrap: anywhere } .resc .sg .cb-facets { margin-bottom: 4px }
.kbl { list-style: none; margin: 12px 0 0; padding: 0; border-top: 1px solid var(--line) }
.kb { display: flex; align-items: flex-start; gap: 8px 16px; padding: 12px 0; border-bottom: 1px solid var(--line) } .kb:last-child { border-bottom: 0; padding-bottom: 0 }
.kb .kt { flex: 1 1 auto; min-width: 0; display: grid; gap: 4px } .kb .kt > a { justify-self: start; font-weight: 600; overflow-wrap: anywhere }
.kb .ks { color: var(--muted); font-size: var(--fs-sm) } .kb .badge { flex: none; margin-top: 2px }
.kmore { margin: 16px 0 0 } .lwait { margin-top: 32px }
@media (max-width: 600px) { .kb { flex-direction: column } .qt th, .qt td { padding-inline: 8px } }
@media (pointer: coarse) { .kmore .ghost, .lwait .ghost { min-height: 44px } }
/* narrow: a card per table, each figure with its column's name in front */
@media (max-width: 1060px) {
  .feat { grid-template-columns: minmax(0, 1fr); gap: 8px }
  .feat.hd { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); padding: 0; border: 0 } /* still read as the column heads */
  .feat:first-child, .feat.hd + .feat { border-top: 0 }
  .line { display: flex; flex-wrap: wrap; gap: 4px 16px }
  .c { text-align: left } .c .atsel { text-align: left }
  .c[data-l]::before { content: attr(data-l) ' '; font: var(--fs-xs) var(--body); color: var(--muted) }
  .c.blank { display: none }
  .c.cut::before { position: static; border-left: 0 } /* the label, not the divider */
}
footer { color: var(--muted); font-size: var(--fs-sm); margin-top: 24px }
#none { margin: 32px 0 0; padding: 48px 24px; border: 1px dashed var(--line); border-radius: var(--r-card); color: var(--muted); text-align: center }
/* a phone: the gauge takes its own line, the two menus share one under the search */
/* a touch screen: every control 44px tall; a phone: 16px text in fields and menus, or iOS zooms in on them */
@media (pointer: coarse) { .cb-tabs select, .cb-tabs a.cb-set, .cb-tabs .cb-lang, .bar input, .bar select, .ghost, .atb, .atb.undo, .atsel { min-height: 44px } .tabs button { min-height: 44px } }
@media (max-width: 600px) { .bar input, .bar select, .cb-tabs select { font-size: max(16px, 1em) } }
@media (max-width: 600px) { .cb-tabs .cb-note { display: none } .cb-tabs a.cb-set { margin-left: auto } .sec .right { margin-left: 0; flex: 1 1 100% } .bar input { flex-basis: 100% } .bar select { flex: 1 1 0 } }
</style>
</head>
<body>
<nav class="cb-tabs" aria-label="Spec Agent v2"><a class="cb-brand" id="brand" href="/?tab=next"><b>Spec Agent v2</b></a><span class="crumb"><span class="sl" aria-hidden="true">/</span><select id="prods"></select></span><span class="crumb"><span class="sl" aria-hidden="true">/</span><select id="plats"></select></span><span class="cb-note">__NOTE__</span><a class="cb-set" href="/settings/" data-en="Settings" data-zh="設定">Settings</a><span class="cb-lang" role="group" aria-label="Language"><button type="button" data-l="en">English</button><button type="button" data-l="zh">中文</button></span></nav>
<div class="nav2"><div class="tabs" id="tabs" role="tablist"></div></div>
<h1 id="t"></h1>
<div class="bar"><input id="q" type="search" autocomplete="off"><select id="fver"></select><select id="sort"></select></div>
<div class="legend"><div class="cb-meta"><span id="cnt" class="cnt" role="status" aria-live="polite"></span><span id="rm"></span><span id="rmread"></span></div><span id="lg" class="lgk"></span></div>
<main id="list" role="tabpanel"></main>
<p id="none" hidden></p>
<footer id="f"></footer>
<div id="toast" role="status" hidden></div>
<script>
/*__SHARED_JS__*/
/*__LIVE_JS__*/
let D = __DATA__;
// live updates (user, 2026-12-18): the version of the list this page shows and the stamps of the moment it was built
const LIVE0 = __LIVE__; let D_V = LIVE0.v;
let L = 'en'; try { if (localStorage.getItem('spec-agent-v2-lang') === 'zh') L = 'zh'; } catch (e) {}
const $ = id => document.getElementById(id), tx = (en, zh) => L === 'zh' ? zh : en;
const PAGES = [['cases', 'Cases', '案例'], ['progress', 'Progress', '進度'], ['results', 'Results', '結果'], ['coverage', 'Coverage', '覆蓋率'], ['design', 'Design', '設計比對']];
// Products and platforms the Dashboard offers (user, 2026-11-26), in this order; one without a table yet shows dimmed.
const CATALOG = [['pdr', 'PowerDirector'], ['phd', 'PhotoDirector'], ['promeo', 'Promeo'], ['myedit-web', 'MyEdit Web']], PLATS = ['pc', 'mac', 'android', 'ios'];
const platName = p => ({ pc: 'PC', mac: 'Mac', android: 'Android', ios: 'iOS' })[p] ?? '';
// what this browser opened last, per table (the tab bar writes it): where a feature's name leads
const seen = () => { try { return JSON.parse(localStorage.getItem('spec-agent-v2-seen') || '{}'); } catch (e) { return {}; } };
const lastTab = (root, s) => s[root]?.path ?? 'cases';
// the feature's name opens the tab it was last seen on; on Results always its Latest results with nothing filtered
// (user, 2026-12-03: it reopened a filter left from an eBugs figure, ?bugs=1, kept for the browser tab)
const featHref = (root, s) => { const tab = lastTab(root, s); return `${root}/${tab}/${tab === 'results' ? '?run=latest&res=all' : ''}`; };
// ---- The table. One line per table (platform), the same columns in every group; each figure links to the page behind it.
// A figure that never had a value shows 「–」; one that had a value and is now none shows 0 (user, 2026-11-27): no run yet
// is –, a run with no failure is 0; no eBug ever filed is –, all filed ones closed is 0 / N; no question ever asked is –,
// all answered or settled is 0.
const md = d => d ? d.slice(5) : '', num = x => x.toLocaleString('en-US'), dash = '<span class="dim">–</span>';
const verKey = v => v.split('.').map(n => n.padStart(6, '0')).join('.');
// a table is in Regression (AT) once it is marked converted (lib/regression.ts); until then it is an agentic run
// Agentic runs: Cases (user, 2026-11-27: its own column, not under the name), the results and what waits on a person;
// the last run and a draft sit on the feature's second line (subLine).
// Regression (AT) (user, 2026-11-27): the latest Jenkins build's tests, its [AT Found] eBugs, and its report last; no PM column.
// The eBugs cell is this run's of every one still open (user, 2026-12-02; was open / filed): filed since the latest build
// started / all [AT Found] tickets of the table (or suite) still open in eCL.
const AT_COLS = () => [['tests', tx('Tests', '測試數')], ['pass', tx('Pass', '通過')], ['fail', tx('Fail', '失敗')], ['blocked', tx('Blocked', '受阻')], ['skip', tx('Skipped', '略過')],
  ['bugs', tx('[AT Found] eBugs<br>this\u00a0run\u00a0/\u00a0open', '[AT Found] eBug<br>本次\u00a0/\u00a0未結')], ['report', tx('Report', '報告')]];
const COLS = () => VIEW.tab === 'at' ? AT_COLS() : [['cases', tx('Cases', '案例')], ['pass', tx('Pass', '通過')], ['fail', tx('Fail', '失敗')], ['blocked', tx('Blocked', '受阻')],
  ['bugs', tx('eBugs<br>open\u00a0/\u00a0filed', 'eBug<br>未結\u00a0/\u00a0已開')], ['mui', tx('MUI bugs<br>open\u00a0/\u00a0filed', 'MUI bug<br>未結\u00a0/\u00a0已開')], ['design', tx('Design bugs<br>open\u00a0/\u00a0filed', '設計 bug<br>未結\u00a0/\u00a0已開')], ['qs', tx('PM<br>questions', 'PM<br>待答問題')], ['at', 'AT']];
// Grouped table (user, 2026-12-02): the columns sit under bands (results · bugs, open / filed · what waits on a person)
// with a divider before each later band; the band says 「open / filed」 once, so the bug columns' own heads drop it.
// On Regression (AT) one band covers the build's figures; its eBugs and Report sit after a divider, heads unchanged.
const BANDS = () => VIEW.tab === 'at'
  ? [[5, tx('Latest Jenkins build', '最新 Jenkins 建置')], [2, '']]
  : [[4, tx('Results', '結果')], [3, tx('Bugs · open / filed', 'Bug · 未結 / 已開')], [2, tx('Follow-up', '待處理')]];
const CUTS = () => { let n = 0; return new Set(BANDS().slice(0, -1).map(([span]) => (n += span))); };
const line = cells => { const cuts = CUTS(); return `<div class="line${VIEW.tab === 'at' ? ' atl' : ''}">${COLS().map(([id, label], i) => `<div class="c c-${id}${cuts.has(i) ? ' cut' : ''}${cells[i] === dash || !cells[i] ? ' blank' : ''}" data-l="${cbEsc(label.replace(/<br>/g, ' ').replace(/<[^>]+>/g, ''))}">${cells[i] ?? ''}</div>`).join('')}</div>`; };
const headLine = () => `<div class="hdl"><div class="line band${VIEW.tab === 'at' ? ' atl' : ''}" aria-hidden="true">${BANDS().map(([span, label], i) => `<div class="${i ? 'cut' : ''}" style="grid-column: span ${span}">${label}</div>`).join('')}</div>${line(COLS().map(c => VIEW.tab === 'at' ? c[1] : c[1].replace(/<br>(open|未結) \/ (filed|已開)$/, '')))}</div>`;
// eBugs of one kind: those still open (eCL's status at the last Refresh, else the status when filed) of those filed
const bugPair = (b, href, what) => b?.filed ? `<a href="${href}" title="${cbEsc(tx(`${b.open} still open of ${b.filed} ${what} filed`, `${what}：已開 ${b.filed} 張，${b.open} 張未結`))}"><b${b.open ? ' class="x"' : ''}>${b.open}</b><span class="dim"> / ${b.filed}</span></a>` : '';
// A table listed under its roadmap version but run on another build says so under the run's date; a run on the newest
// version tested on this platform is highlighted (user, 2026-11-26).
let NEWEST = '';
const ranOn = p => p.ran && p.ran !== p.app ? `<span class="badge${p.ran === NEWEST ? ' amber' : ''}" title="${cbEsc(p.ran === NEWEST ? tx(`Last run on ${p.ran}, the newest version tested`, `最近一次在 ${p.ran} 執行，為目前測過的最新版本`) : tx(`Last run on ${p.ran}`, `最近一次在 ${p.ran} 執行`))}">${tx('on', '於')} ${cbEsc(p.ran)}${p.ran === NEWEST ? tx(' · newest', '・最新') : ''}</span>` : '';
function subLine(f, p) {
  const root = `/${f.id}/${p.platform}`, r = p.last;
  const draft = p.drafts.at(-1), draftLink = draft ? `<a class="draft" href="${root}/draft/${draft}/cases/" title="${cbEsc(tx(`Open draft ${draft}, waiting for review`, `開啟待審草稿 ${draft}`))}">${tx('draft', '草稿')}</a>` : '';
  // the latest full run's date (no build: groups go by version); opens the run plan
  const when = p.tested ? md(p.tested.date) : r ? cbWhen(r.at).slice(0, 5) : '';
  const run = when ? `<a href="${root}/${p.plan ? 'progress' : 'results'}/" title="${cbEsc(r ? r.id : '')}">${tx('last run', '最近執行')} ${cbEsc(when)}</a>` : '';
  const badges = (r?.live ? `<span class="badge blue">${tx('Running', '執行中')}</span>` : '') + (!when && p.version ? `<span class="badge">${tx('Not run', '尚未執行')}</span>` : '') + ranOn(p);
  return `<small class="cb-meta">${[draftLink, run].filter(Boolean).map(x => `<span>${x}</span>`).join('')}<span class="cb-nodot">${badges}</span></small>`;
}
// The AT state of a table (user, 2026-11-25/27): waiting for its conversion, in the regression suite, or not AT-capable
// (it stays under Agentic runs). This computer changes it with a menu; other computers read it.
const atState = p => !p.at ? '' : p.at.state === 'na' ? 'na' : 'at';
const AT_NAMES = () => ({ '': tx('Waiting', '待轉'), at: tx('In AT', '已轉 AT'), na: tx('Not AT-capable', '無法轉 AT') });
// A table the at-conversion skill converted and nobody confirmed yet (user, 2026-12-01): it shows under Regression (AT)
// already, and its AT cell under Agentic runs is the button that confirms it (the checklist is accepted), which takes the
// whole table off Agentic runs.
const converted = p => !!(p.conversion && p.version), awaiting = p => converted(p) && !p.at;
const atHref = (f, p) => `/${f.id}/${p.platform}/at/`;
function atMenu(f, p) {
  if (awaiting(p)) { const c = p.conversion, tip = tx(`Converted ${c.made} (${c.priorities.join(' + ')}): ${c.steps} steps, ${c.cases.in_steps} cases. Confirm once the checklist is accepted: the table moves to Regression (AT).`, `${c.made} 已轉換（${c.priorities.join(' + ')}）：${c.steps} 個步驟、${c.cases.in_steps} 個案例。清單確認後按下：表格會移到「回歸測試（AT）」。`);
    return D.local ? `<button type="button" class="atb atconfirm" data-f="${cbEsc(f.id)}" data-p="${p.platform}" data-t="${cbEsc(`${f.title} · ${platName(p.platform)}`)}" title="${cbEsc(tip)}">${tx('Confirm AT', '確認 AT')}</button>`
      : `<a href="${atHref(f, p)}" title="${cbEsc(tip)}">${tx('To confirm', '待確認')}</a>`; }
  const st = atState(p), tip = p.at ? [st === 'na' ? tx(`Marked not AT-capable on ${p.at.since}`, `${p.at.since} 標為無法轉 AT`) : tx(`In regression (AT) since ${p.at.since}`, `${p.at.since} 起納入回歸（AT）`), p.at.note].filter(Boolean).join('\n') : tx('Waiting for its conversion to AT', '待轉成 AT');
  const named = st === 'at' ? tx(`In AT since ${md(p.at.since)}`, `${md(p.at.since)} 起已轉 AT`) : AT_NAMES()[st];
  if (!D.local) return `<span class="${st === 'na' ? '' : 'no'}" title="${cbEsc(tip)}">${named}</span>`;
  const opts = [['', tx('Waiting', '待轉')], ['at', tx('Mark as AT', '標為已轉 AT')], ['na', tx('Not AT-capable', '無法轉 AT')]];
  return `<select class="atsel${st === 'na' ? ' na' : ''}" data-f="${cbEsc(f.id)}" data-p="${p.platform}" data-t="${cbEsc(`${f.title} · ${platName(p.platform)}`)}" aria-label="${cbEsc(tx(`AT state of ${f.title}`, `${f.title} 的 AT 狀態`))}" title="${cbEsc(tip)}">${opts.map(([v, l]) => `<option value="${v}"${v === st ? ' selected' : ''}>${st === 'at' && v === 'at' ? named : l}</option>`).join('')}</select>`;
}
// ---- Regression (AT): the latest completed Jenkins build of each table (lib/at-results.ts)
const KIND = { allure: 'Allure', reportportal: 'ReportPortal', junit: 'JUnit', pytest: 'Jenkins' };
// a report link: the build's own report, or (pytest summary only) the build's console
const reportLink = r => r.report_kind ? `<a href="${cbEsc(r.report)}" target="_blank" rel="noopener" title="${cbEsc(r.warn ?? '')}">ReportPortal ↗</a>` : `<a href="${cbEsc(r.report)}" target="_blank" rel="noopener" title="${cbEsc(r.kind === 'pytest' ? tx(`The console of Jenkins build #${r.build} (its pytest summary)`, `Jenkins 建置 #${r.build} 的主控台（pytest 摘要）`) : tx(`The ${KIND[r.kind]} report of Jenkins build #${r.build}${r.folder ? r.allure ? `, sub-suite ${r.folder}` : `, folder tests/${r.folder}` : ''}`, `Jenkins 建置 #${r.build} 的 ${KIND[r.kind]} 報告${r.folder ? r.allure ? `，子套件 ${r.folder}` : `，tests/${r.folder} 資料夾` : ''}`))}">${r.launch ? cbEsc(r.launch.name) : `${KIND[r.kind]} #${r.build}`} ↗</a>`;
const bugsCell = B => { if (!B) return dash; const open = (B.list ?? []).filter(b => b.open), one = open.length === 1 ? open[0] : null;
  const head = tx(`${B.run ?? '–'} filed since the latest build started${B.since ? ` (${cbWhen(B.since).slice(0, 5)})` : ''}; ${B.open} still open of ${B.filed} [AT Found] eBugs filed`, `最新建置開始後開立 ${B.run ?? '–'} 張${B.since ? `（${cbWhen(B.since).slice(0, 5)}）` : ''}；已開 ${B.filed} 張 [AT Found] eBug，${B.open} 張未結`);
  const tip = [head, ...open.map(b => `${b.run ? '● ' : ''}${b.code} (${b.status}) ${b.short}`)].join('\n');
  const runFig = B.run == null ? '<span class="dim">–</span>' : `<b${B.run ? ' class="x"' : ''}>${B.run}</b>`;
  return B.filed ? `<a href="${one ? `https://ecl.cyberlink.com/IF3/ebug/BPM/FormView/${encodeURIComponent(one.code)}` : '#'}"${one ? ' target="_blank" rel="noopener"' : ' data-bugs="1"'} title="${cbEsc(tip)}">${runFig}<span class="dim"> / ${B.open}</span></a>` : `<span title="${cbEsc(tx('No [AT Found] eBug found in eCL', 'eCL 中沒有 [AT Found] eBug'))}">0<span class="dim"> / 0</span></span>`; };
// The product's own suite (user, 2026-11-27): the automated cases the spec agent v2 did not create, one line of its own above
// the features; the folders of converted spec agent v2 tables are their own lines and leave its figures (lib/boards.ts)
// (product.json › at; lib/at-results.ts). Its figures are the SFT job's latest build, nothing else (user, 2026-12-03:
// no BFT or other jobs), in a section of its own above the versions: it belongs to no version.
// The whole launch (user, 2026-12-07; a band across the page since 2026-12-08): what ReportPortal's 「Total」 has,
// converted tables and the suite's legacy tests together, above the Core AT suite's section like the head of the Results
// page. Only when folders were taken out of the suite's row; with none, that row is already the whole launch.
function launchBand(x) {
  const r = x.result, a = r?.launch_all; if (!a || r.note || !a.total) return '';
  const conv = r.excluded ?? [], nConv = conv.reduce((n, e) => n + e.total, 0), total = a.total;
  const w = n => `${Math.max(0, n ?? 0) / total * 100}%`, pct = Math.round((a.pass ?? 0) / total * 100);
  const label = tx(`${num(a.pass)} passed, ${num(a.fail)} failed, ${num(a.blocked ?? 0)} blocked, ${num(a.skip ?? 0)} skipped of ${num(total)} tests (${pct}% passed)`, `${num(total)} 個測試：${num(a.pass)} 通過、${num(a.fail)} 失敗、${num(a.blocked ?? 0)} 受阻、${num(a.skip ?? 0)} 略過（通過 ${pct}%）`);
  const when = cbWhen(r.when).slice(0, 5);
  const facts = [cbEsc(x.job.split('/').filter(Boolean).at(-1) ?? x.name),
    `<a class="cb-link" href="${cbEsc(r.build_url)}" target="_blank" rel="noopener">Jenkins #${r.build}${r.status && r.status !== 'SUCCESS' ? ` · ${cbEsc(r.status.toLowerCase())}` : ''}</a>`,
    r.version ? `${tx('on', '版本')} ${cbEsc(r.version)}` : '', when ? `${tx('ran', '執行於')} ${cbEsc(when)}` : '',
    r.report ? `<a class="cb-link" href="${cbEsc(r.report)}" target="_blank" rel="noopener">${tx('Report', '報告')} ↗</a>` : ''].filter(Boolean);
  const chip = (k, en, zh, v) => `<span class="lb-chip${k && v ? ` p${k}` : ''}">${k ? `<i class="${k === 'p' ? 'p' : k}" aria-hidden="true"></i>` : ''}${tx(en, zh)} <b>${num(v ?? 0)}</b></span>`;
  const share = conv.length ? metaLine('', [`<span title="${cbEsc(tx('Counted on their tables\' lines under their versions:\n', '計入各版本下各自表格的列：\n') + conv.map(e => `tests/${e.folder} → ${e.title} (${e.total})`).join('\n'))}">${tx(`${num(nConv)} in ${conv.length} converted ${conv.length === 1 ? 'table' : 'tables'}`, `${conv.length} 個已轉換表格 ${num(nConv)} 個`)}</span>`, tx(`${num(r.total)} legacy tests`, `舊有測試 ${num(r.total)} 個`)], 'p', 'meta lb-share') : '';
  return `<section class="launch-band" aria-label="${cbEsc(tx('Whole launch', '整個 launch'))}"><div class="lb-head"><h2>${tx('Whole launch', '整個 launch')}${r.launch?.name ?? x.part ? ` · ${cbEsc(r.launch?.name ?? x.part)}` : ''}</h2>${metaLine('', facts, 'span', 'meta')}</div>`
    + `<div class="lb-bar" role="img" aria-label="${cbEsc(label)}" title="${cbEsc(label)}"><i class="p" style="width:${w(a.pass)}"></i><i class="f" style="width:${w(a.fail)}"></i><i class="b" style="width:${w(a.blocked)}"></i><i class="s" style="width:${w(a.skip)}"></i></div>`
    + `<div class="lb-figs">${chip('', 'Tests', '測試', total)}${chip('p', 'Pass', '通過', a.pass)}${chip('f', 'Fail', '失敗', a.fail)}${chip('b', 'Blocked', '受阻', a.blocked)}${chip('s', 'Skipped', '略過', a.skip)}<span class="meta">${tx(`${pct}% passed`, `通過 ${pct}%`)}</span></div>${share}</section>`;
}
function suiteRow(x) {
  const r = x.result, when = r ? cbWhen(r.when).slice(0, 5) : '';
  const build = r ? `<a href="${cbEsc(r.build_url)}" target="_blank" rel="noopener">Jenkins #${r.build}${r.status && r.status !== 'SUCCESS' ? ` · ${cbEsc(r.status.toLowerCase())}` : ''}</a>` : x.error ? `<span class="x" title="${cbEsc(x.error)}">${tx('Not read', '讀取失敗')}</span>` : `<span>${tx('Not read yet', '尚未讀取')}</span>`;
  const ex = r?.excluded?.length ? `<span title="${cbEsc(tx(`${num(r.launch_total)} tests in ${r.launch?.name ?? 'the launch'}; these folders are counted on their features' lines:\n`, `${r.launch?.name ?? 'launch'} 共 ${num(r.launch_total)} 個測試；以下資料夾計入各功能列：\n`) + r.excluded.map(e => `tests/${e.folder} → ${e.title} (${e.total})`).join('\n'))}">${tx('without', '不含')} ${r.excluded.map(e => cbEsc(e.title)).join(', ')}</span>` : '';
  const items = [`<span class="badge">${tx('Not from the spec agent v2', '非 spec agent v2 建立')}</span>`, ex, build, r?.version ? `<span>${tx('on', '版本')} ${cbEsc(r.version)}</span>` : '', when ? `<span>${tx('ran', '執行於')} ${cbEsc(when)}</span>` : ''].filter(Boolean);
  const sub = `<small class="cb-meta">${items.map((v, i) => `<span${i < 2 ? ' class="cb-nodot"' : ''}>${v}</span>`).join('')}${r?.note ? `<span class="cb-nodot x">${cbEsc(r.note)}</span>` : ''}${r?.warn ? `<span class="cb-nodot"><span class="badge amber" title="${cbEsc(r.warn)}">${tx('From the console: ReportPortal not read', '取自主控台：未讀取 ReportPortal')}</span></span>` : ''}</small>`;
  const fig = (v, cls) => r && v != null && !r.note ? `<span${cls && v ? ` class="${cls}"` : ''}>${num(v)}</span>` : dash;
  return `<div class="feat suite"><div class="name"><b title="${cbEsc(x.job)}">${cbEsc(x.job.split('/').filter(Boolean).at(-1) ?? x.name)}${x.part ? ` › ${cbEsc(x.part)}` : ''}</b>${sub}${resultBar(r?.note ? null : r, r?.total, 'skipped', '略過')}</div>${line([fig(r?.total), fig(r?.pass, 'pp'), fig(r?.fail, 'x pf'), fig(r?.blocked, 'pb'), fig(r?.skip, 'ps'), bugsCell(x.bugs), r ? reportLink(r) : `<a href="${cbEsc(x.job)}" target="_blank" rel="noopener">${tx('Jenkins job', 'Jenkins 工作')} ↗</a>`])}</div>`;
}
function atSubLine(f, p) {
  const r = p.at_result, when = r ? cbWhen(r.when).slice(0, 5) : '';
  const build = r ? `<a href="${cbEsc(r.build_url)}" target="_blank" rel="noopener" title="${cbEsc(tx(`Jenkins build #${r.build}: ${r.status || 'running'}`, `Jenkins 建置 #${r.build}：${r.status || '執行中'}`))}">Jenkins #${r.build}${r.status && r.status !== 'SUCCESS' ? ` · ${cbEsc(r.status.toLowerCase())}` : ''}</a>` : '';
  // a table read from a folder of the product's suite says which
  const suiteName = (D.products.find(x => x.id === VIEW.prod)?.at_suites ?? []).find(x => x.id === p.at_job?.suite && x.platform === p.platform)?.name;
  // (an Allure sub-suite it shares with the team's own tests: only its scenarios are its figures)
  const own = r?.stories?.length ? tx(`; only its own ${r.stories.length === 1 ? 'scenario' : `${r.stories.length} scenarios`} of that sub-suite are counted here, the rest stay on the suite's line`, `；此處只計入該子套件中屬於本表格的 ${r.stories.length} 個情境，其餘計入套件列`) : '';
  const folder = p.at_job?.folder ? `<span title="${cbEsc(r?.allure ? tx(`Its tests are the sub-suite ${p.at_job.folder} of ${suiteName ?? 'the suite'}${own}`, `其測試為 ${suiteName ?? '套件'} 的子套件 ${p.at_job.folder}${own}`) : tx(`Its tests are the folder tests/${p.at_job.folder} of ${suiteName ?? 'the suite'}`, `其測試為 ${suiteName ?? '套件'} 的 tests/${p.at_job.folder} 資料夾`))}">${cbEsc(suiteName ?? '')} › ${cbEsc(p.at_job.folder)}</span>` : '';
  const ran = when ? `<span>${tx('ran', '執行於')} ${cbEsc(when)}</span>` : '';
  // the AT mark and its date are one item: the menu (or, on a shared page, its text) says 「In AT since 12-04」
  const mark = D.local || p.at ? atMenu(f, p) : '';
  // the converted checklist (opens the table's AT pages), and whether it still waits for its confirmation
  const c = p.conversion, list = c ? `<a href="${atHref(f, p)}" title="${cbEsc(tx(`The AT checklist converted ${c.made} from table v${c.table_version} (${c.priorities.join(' + ')}): ${c.cases.in_steps} of ${c.cases.chosen} chosen cases`, `${c.made} 由表格 v${c.table_version} 轉換的 AT 清單（${c.priorities.join(' + ')}）：選取 ${c.cases.chosen} 個案例中的 ${c.cases.in_steps} 個`))}">${tx(`Checklist · ${num(c.steps)} steps`, `清單 · ${num(c.steps)} 個步驟`)}</a>` : '';
  // its AT results page (user, 2026-12-04: the Dashboard had no way to it): the latest launch test by test
  const res = c ? `<a href="${atHref(f, p)}results/" title="${cbEsc(tx('The latest automated run test by test: failures and why, AT against the agentic run, every step\'s last runs', '最近一次自動化執行的逐項結果：失敗與原因、AT 與 Agent 執行比較、每個步驟的最近執行'))}">${tx('AT results', 'AT 結果')}</a>` : '';
  const wait = awaiting(p) ? `<span class="badge amber" title="${cbEsc(tx('Converted, not confirmed yet: it is still under Agentic runs too', '已轉換、尚未確認：仍列在「Agent 執行」'))}">${tx('Waiting to be confirmed', '待確認')}</span>` : '';
  const items = [wait, list, res, folder, build, ran, mark].filter(Boolean);
  return `<small class="cb-meta">${items.map(x => `<span>${x}</span>`).join('')}</small>`;
}
function atLine(f, p) {
  const r = p.at_result, fig = (v, cls) => r && v != null ? `<span${cls && v ? ` class="${cls}"` : ''}>${num(v)}</span>` : dash;
  // a converted table's failures open on its AT results page
  const failFig = r && r.fail && p.conversion ? `<a class="x pf" href="${atHref(f, p)}results/#h-fail" title="${cbEsc(tx('Open the failures on the AT results page', '在 AT 結果頁查看失敗'))}">${num(r.fail)}</a>` : fig(r?.fail, 'x pf');
  const bugs = bugsCell(p.at_bugs);
  const report = r ? reportLink(r)
    : p.at_job ? `<a class="x" href="${cbEsc(p.at_job.url || '#')}" target="_blank" rel="noopener" title="${cbEsc(p.at_error || tx('Not read yet: Refresh AT', '尚未讀取：請按「更新 AT」'))}">${p.at_error ? tx('Not read', '讀取失敗') : tx('Not read yet', '尚未讀取')} ↗</a>`
    : D.local ? `<button type="button" class="atb quiet" data-link="1" data-f="${cbEsc(f.id)}" data-p="${p.platform}" data-t="${cbEsc(`${f.title} · ${platName(p.platform)}`)}" title="${cbEsc(tx('Not in the latest suite launch yet: it links by itself once its tests folder runs. Click to link it by hand.', '尚未出現在最新一次套件執行中：其測試資料夾執行後會自動連結。按一下可手動連結。'))}">${tx('Link AT results', '連結 AT 結果')}</button>` : `<span class="no">${tx('Not run yet', '尚未執行')}</span>`;
  return line([fig(r?.total), fig(r?.pass, 'pp'), failFig, fig(r?.blocked, 'pb'), fig(r?.skip, 'ps'), bugs, report]);
}
function atTotalLine(list) {
  const t = list.map(x => x.p).filter(p => p.at_result), sum = k => t.reduce((a, p) => a + (p.at_result[k] ?? 0), 0);
  const B = list.map(x => x.p.at_bugs).filter(Boolean), run = B.reduce((a, b) => a + (b.run ?? 0), 0), open = B.reduce((a, b) => a + b.open, 0);
  const fig = k => t.length ? num(sum(k)) : dash;
  return line([fig('total'), t.length ? `<span${sum('pass') ? ' class="pp"' : ''}>${num(sum('pass'))}</span>` : dash, t.length ? `<span${sum('fail') ? ' class="x pf"' : ''}>${num(sum('fail'))}</span>` : dash, t.length ? `<span${sum('blocked') ? ' class="pb"' : ''}>${num(sum('blocked'))}</span>` : dash, t.length ? `<span${sum('skip') ? ' class="ps"' : ''}>${num(sum('skip'))}</span>` : dash,
    B.length ? `<span${run ? ' class="x"' : ''}>${num(run)}</span><span class="dim"> / ${num(open)}</span>` : dash, '']);
}
// when the group's AT results were last read from Jenkins, and the button that reads them again
function atRefreshHtml(list, suites = []) {
  if (!list.length && !suites.length) return '';
  const reads = [...list.map(x => x.p.at_read || 0), ...suites.map(x => x.read || 0)], at = Math.min(...reads);
  const when = at ? tx(`AT results read from Jenkins ${cbWhen(new Date(at).toISOString())}`, `AT 結果讀取自 Jenkins，${cbWhen(new Date(at).toISOString())}`) : tx('AT results not read from Jenkins yet', 'AT 結果尚未從 Jenkins 讀取');
  const key = atKey(list, suites), going = (D.atRefreshing ?? []).includes(key);
  return `<div class="cfoot"><span>${when}</span><button type="button" class="ghost" data-atrefresh="${cbEsc(key)}"${going ? ' disabled' : ''}>${going ? tx('Reading Jenkins…', '讀取 Jenkins 中…') : tx('Refresh AT', '更新 AT')}</button></div>`;
}
// what one Refresh AT reads: the group's tables and, when the group shows it, the product's own suite
const atKey = (list, suites = []) => JSON.stringify({ tables: list.map(x => [x.f.id, x.p.platform]).sort(), suites: suites.length ? [[VIEW.prod, VIEW.plat]] : [] });
// the result bar under a feature's name (user, 2026-12-02, Signal look): its cases as pass · fail · blocked, the rest
// not run (on Regression (AT): skipped); nothing before a first run. The figures stay in their columns; the bar adds shape.
function resultBar(r, total, en, zh) {
  if (!r || !total) return '';
  const w = n => `${Math.max(0, n) / total * 100}%`, rest = total - (r.pass ?? 0) - (r.fail ?? 0) - (r.blocked ?? 0);
  const label = tx(`${r.pass ?? 0} pass, ${r.fail ?? 0} fail, ${r.blocked ?? 0} blocked, ${rest} ${en} of ${total}`, `${total} 個中：${r.pass ?? 0} 通過、${r.fail ?? 0} 失敗、${r.blocked ?? 0} 受阻、${rest} ${zh}`);
  return `<span class="rbar" role="img" aria-label="${cbEsc(label)}" title="${cbEsc(label)}"><i class="p" style="width:${w(r.pass ?? 0)}"></i><i class="f" style="width:${w(r.fail ?? 0)}"></i><i class="b" style="width:${w(r.blocked ?? 0)}"></i>${en === 'skipped' ? `<i class="s" style="width:${w(rest)}"></i>` : ''}</span>`;
}
// A gauge in the result colours (user, 2026-12-07): pass, fail, blocked and skipped as shares of the tests, the colours
// of the table's columns; the figure beside it stays 「passed / tests」.
function stackGauge(r, title) {
  const total = r.total, w = n => `${Math.max(0, n ?? 0) / total * 100}%`, pct = Math.round(r.pass / total * 100);
  const label = tx(`${num(r.pass)} passed, ${num(r.fail)} failed, ${num(r.blocked ?? 0)} blocked, ${num(r.skip ?? 0)} skipped of ${num(total)} tests (${pct}% passed)`, `${num(total)} 個測試：${num(r.pass)} 通過、${num(r.fail)} 失敗、${num(r.blocked ?? 0)} 受阻、${num(r.skip ?? 0)} 略過（通過 ${pct}%）`) + (title ? `\n${title}` : '');
  return `<span class="right" title="${cbEsc(label)}"><span class="gauge stack" role="img" aria-label="${cbEsc(label)}"><i class="p" style="width:${w(r.pass)}"></i><i class="f" style="width:${w(r.fail)}"></i><i class="b" style="width:${w(r.blocked)}"></i><i class="s" style="width:${w(r.skip)}"></i></span><span class="mono"><b>${num(r.pass)}</b>/${num(total)}</span><span class="meta">${tx('tests passed', '測試通過')}</span></span>`;
}
// what Pass, Fail and Blocked show for a table: the run going now, else each case's newest result from any run
const shown = p => p.running ?? p.latest;
function tableLine(f, p, s) {
  // a run going now (user, 2026-12-17): its own counts, from 0 0 0 when it starts and rising as it records, as Progress
  // shows them; the newest results from any run come back when it is no longer Running
  const root = `/${f.id}/${p.platform}`, r = shown(p), now = p.running, w = p.waiting ?? {}, m = p.mui, B = p.bugs ?? {};
  // Pass, Fail, Blocked (user, 2026-11-27): each case at its newest result from any run, not the last run alone; each count
  // opens Results' 「Latest results」 filtered to that result
  // a Fail whose eBugs are all finished in eCL is counted by what eCL says (user, 2026-12-16; lib/closed-bugs.ts): all
  // Close → Pass, ruled not a bug (NAB…) → Pass too, Won't fix or Postpone → still Fail (user, 2026-12-17); the eBug
  // review's own rulings count the same way; Pass says how many on hover
  const newest = now ? tx(`The run going now (${now.run}), so far, as recorded`, `執行中的這一輪（${now.run}）目前記錄的結果`) : tx('Cases at their newest result from any run', '各案例在所有執行中的最新結果');
  const fixedT = r?.fixed ? tx(`${r.fixed} failed and were fixed since (eBug closed in eCL, or fixed and verified again at the eBug review)`, `${r.fixed} 個原為失敗，之後已修正（eBug 在 eCL 已關閉，或 eBug 審核時已修正並重驗）`) : '';
  const nabT = r?.ruled ? tx(`${r.ruled} failed and were ruled not a bug (NAB or Cancelled in eCL, or a ruling at the eBug review)`, `${r.ruled} 個原為失敗，之後判定非 bug（eCL 的 NAB、Cancelled，或 eBug 審核時的裁示）`) : '';
  const tip = { Pass: fixedT || nabT ? tx(`${newest}; of them ${[fixedT, nabT].filter(Boolean).join(', ')}, not re-run`, `${newest}；其中 ${[fixedT, nabT].filter(Boolean).join('，')}，尚未重新執行`) : newest,
    Fail: now ? tx(`${newest}; closed and ruled eBugs are counted when the run has stopped`, `${newest}；已關閉或已裁示的 eBug 於執行結束後才計入`) : tx(`${newest}; a failure whose eBug is Won't fix or Postpone stays Fail`, `${newest}；eBug 為 Won't fix 或 Postpone 的失敗仍算失敗`) };
  const res = (n, k, cls) => r ? `<a${cls && n ? ` class="${cls}"` : ''} href="${root}/results/?run=${now ? encodeURIComponent(now.run) : 'latest'}&res=${k}" title="${cbEsc(tip[k] ?? newest)}">${n}</a>` : dash;
  const bugs = bugPair(B.fn, `${root}/results/?bugs=1`, tx('eBugs (functional and UX)', '功能與 UX eBug')) || dash;
  const wait = (w.questions ?? 0) + (w.answers ?? 0) + (w.notes ?? 0);
  const qTip = tx(`${w.questions ?? 0} open questions (not answered, not filed, not determined by a run; ${w.filed ?? 0} more are filed as an eBug), ${w.answers ?? 0} answers to apply, ${w.notes ?? 0} new-case notes`, `${w.questions ?? 0} 個無人回答也未開單的問題、${w.filed ?? 0} 個已開單、${w.answers ?? 0} 個待套用答案、${w.notes ?? 0} 則新案例備註`);
  const qs = wait || w.asked ? `<a href="${root}/cases/#questions" title="${cbEsc(qTip)}"><span class="qc${wait ? ' has' : ''}">${wait}</span></a>` : dash;
  // MUI and Design (user, 2026-11-26): the eBugs of that kind, open of filed, like the eBugs column; nothing else
  // an MUI run that filed nothing is 0 (it had a value and found none), never 「–」 (user, 2026-11-27)
  const muiNone = m?.run ? `<a href="${root}/results/?run=${encodeURIComponent(m.run)}" title="${cbEsc(tx(`MUI run ${m.run}: no MUI eBug filed`, `MUI 執行 ${m.run}：未開任何 MUI eBug`))}">0<span class="dim"> / 0</span></a>` : '';
  const mui = bugPair(B.mui, `${root}/results/?bugs=1${m?.run ? `&run=${encodeURIComponent(m.run)}` : ''}`, tx('MUI eBugs', 'MUI eBug')) || muiNone || dash;
  // Design bugs always open the table's Design tab (user, 2026-12-02) with its eBug list unfolded (?bugs=1, 2026-12-08), where each design item shows the eBug it became
  const design = bugPair(B.ui, `${root}/design/?bugs=1`, tx('Design ([UI]) eBugs', '設計（[UI]）eBug')) || dash;
  // Cases: the approved table's rows (its MUI section is counted under MUI, not here)
  const cases = p.version ? `<a href="${root}/cases/" title="${cbEsc(tx(`${num(p.cases)} test cases in the approved table (v${p.version})${p.mui_cases ? `, plus ${p.mui_cases} MUI rows counted under MUI` : ''}`, `已核准表格（v${p.version}）有 ${num(p.cases)} 個測試案例${p.mui_cases ? `，另有 ${p.mui_cases} 列 MUI 計入 MUI 欄` : ''}`))}">${num(p.cases)}</a>` : dash;
  const at = !p.version ? dash : atMenu(f, p);
  return line([cases, res(r?.pass, 'Pass', 'pp'), res(r?.fail, 'Fail', 'x pf'), res(r?.blocked, 'Blocked', 'pb'), bugs, mui, design, qs, at]);
}
// a group's last line: its tables added up, under the same columns
function totalLine(list) {
  const t = list.map(x => x.p), sum = k => t.reduce((a, p) => a + (k(p) ?? 0), 0);
  const pass = sum(p => shown(p)?.pass), fail = sum(p => shown(p)?.fail), blocked = sum(p => shown(p)?.blocked);
  const pair = k => { const filed = sum(p => k(p)?.filed), open = sum(p => k(p)?.open); return filed ? `<span${open ? ' class="x"' : ''}>${num(open)}</span><span class="dim"> / ${num(filed)}</span>` : ''; };
  const qs = sum(p => (p.waiting?.questions ?? 0) + (p.waiting?.answers ?? 0) + (p.waiting?.notes ?? 0));
  const ranAny = t.some(p => shown(p)), asked = t.some(p => p.waiting?.asked);
  const cases = t.reduce((n, p) => n + (p.version ? p.cases ?? 0 : 0), 0);
  return line([cases ? num(cases) : dash, ranAny ? `<span${pass ? ' class="pp"' : ''}>${num(pass)}</span>` : dash, ranAny ? `<span${fail ? ' class="x pf"' : ''}>${num(fail)}</span>` : dash, ranAny ? `<span${blocked ? ' class="pb"' : ''}>${num(blocked)}</span>` : dash,
    pair(p => p.bugs?.fn) || dash, pair(p => p.bugs?.mui) || (t.some(p => p.mui?.run) ? `0<span class="dim"> / 0</span>` : dash), pair(p => p.bugs?.ui) || dash, qs || asked ? `<span class="qc${qs ? ' has' : ''}">${num(qs)}</span>` : dash, '']);
}
// when the group's eBug statuses were last read from eCL, and the button that reads them again
function refreshHtml(list) {
  const withBugs = list.filter(x => { const b = x.p.bugs; return b && b.fn.filed + b.ui.filed + b.mui.filed; });
  if (!withBugs.length) return '';
  const at = Math.min(...withBugs.map(x => x.p.bugs.checked));
  const when = at ? tx(`eBug status read ${cbWhen(new Date(at).toISOString())}`, `eBug 狀態讀取於 ${cbWhen(new Date(at).toISOString())}`) : tx('eBug status as filed, not read from eCL yet', 'eBug 狀態為開單當時，尚未從 eCL 讀取');
  const key = JSON.stringify(withBugs.map(x => [x.f.id, x.p.platform]).sort()), going = (D.refreshing ?? []).includes(key);
  return `<div class="cfoot"><span>${when}</span><button type="button" class="ghost" data-refresh="${cbEsc(key)}"${going ? ' disabled' : ''}>${going ? tx('Reading eCL…', '讀取 eCL 中…') : tx('Refresh eBugs', '更新 eBug')}</button></div>`;
}
// a group: the tables of one platform under one product and version, one line each, then the roadmap items of the next
// version that no table covers yet (user, 2026-11-27). Folded (user, 2026-11-27), the version is one line: its total.
const nFeat = n => tx(`${n} feature${n === 1 ? '' : 's'}`, `${n} 個功能`);
// a .cb-meta line led by a badge: no dot after the badge (page-shared.css.tpl)
const metaLine = (badge, facts, tag = 'small', cls = '') => `<${tag} class="cb-meta${cls ? ` ${cls}` : ''}">${badge ? `<span class="cb-nodot">${badge}</span>` : ''}${facts.filter(Boolean).map((f, i) => `<span${badge && !i ? ' class="cb-nodot"' : ''}>${f}</span>`).join('')}</${tag}>`;
// A roadmap item the team skips (user, 2026-12-08; lib/skipped.ts): no table and no cases, tested by hand and filed by
// hand. 「Skip」 on an item with no table (this computer only) asks for the reason, moves the item under the others of its
// version as 「Skipped」 and takes it out of the To do figures; 「List again」 undoes it. Each platform is its own.
const skipBtn = (it, on) => D.local ? `<button type="button" class="atb undo" data-skip="${on ? 1 : 0}" data-title="${cbEsc(it.title)}" data-note="${cbEsc(it.skip?.note ?? '')}" title="${cbEsc(on ? tx('No table for this item: it is tested by hand and its bugs are filed by hand. It leaves the To do summary.', '此項目不建立表格：手動測試、手動開單，並從待辦事項摘要中移除。') : tx('List this item again as waiting for a table', '重新列為待建立表格'))}">${on ? tx('Skip', '略過') : tx('List again', '重新列入')}</button>` : '';
const itemLine = it => { const sk = it.skip, facts = [tx('Roadmap', '路線圖'), /^\d+$/.test(it.priority ?? '') ? `P${cbEsc(it.priority)}` : '', cbEsc(it.category)];
  const sub = sk ? metaLine(`<span class="badge">${tx('Skipped', '略過')}</span>`, [tx('Tested by hand', '手動測試'), ...facts, tx(`since ${md(sk.since)}`, `${md(sk.since)} 起`), cbEsc(sk.note ?? '')]) : metaLine(`<span class="badge">${tx('No table yet', '尚無表格')}</span>`, facts);
  return `<div class="feat road${sk ? ' skip' : ''}"><div class="name"><b>${cbEsc(it.title)}</b><div class="roadsub">${sub}${skipBtn(it, !sk)}</div></div>${line(Array(COLS().length).fill(dash))}</div>`; };
const groupHtml = (g, s) => { const { key, title, list, gm, gauge, stage, folded } = g, suites = g.suites ?? [], skipped = g.items.filter(it => it.skip), items = g.items.filter(it => !it.skip);
  const stageTag = stage === 'next' ? `<span class="badge go">${tx('Next GM', '下一個 GM')}</span>` : stage === 'just' ? `<span class="badge go">${tx('Latest GM', '最近 GM')}</span>` : stage === 'past' ? `<span class="badge">${tx('GM passed', '已過 GM')}</span>` : '';
  const held = [g.core ? tx('SFT results', 'SFT 結果') : '', g.core ? tx('in no version', '不屬任何版本') : '', list.length ? nFeat(list.length) : '', items.length ? tx(`${items.length} roadmap item${items.length === 1 ? '' : 's'} without a table`, `${items.length} 個路線圖項目尚無表格`) : '', skipped.length ? tx(`${skipped.length} skipped`, `${skipped.length} 個略過`) : ''].filter(Boolean);
  const facts = [...held, gm];
  const head = `<div class="sec"><h2><button type="button" class="fold" data-fold="${cbEsc(key)}" aria-expanded="${!folded}" aria-controls="v-${cbEsc(key)}"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 4l4 4-4 4"/></svg>${cbEsc(title)}</button></h2>${metaLine(stageTag, facts, 'span', 'meta')}${gauge}</div>`;
  const AT = VIEW.tab === 'at';
  const total = (name) => `<div class="feat tot"><div class="name"><b>${name}</b></div>${AT ? atTotalLine(list) : totalLine(list)}</div>`;
  // the figures are a table to assistive technology (user, 2026-12-02, WCAG 2.2: a cell is read with its feature and
  // column): .tbl takes role table and its lines rows, cells and headers (tableRoles); a folded version keeps a header
  // row that only screen readers see, so its one line is still read with its column names
  const tbl = rows => `<div class="tbl" aria-label="${cbEsc(title)}">${rows}</div>`, hdRow = cls => `<div class="feat hd${cls}"><div class="name">${tx('Feature', '功能')}</div>${headLine()}</div>`;
  if (folded) return `<section class="folded" id="s-${cbEsc(key)}">${head}<div class="card" id="v-${cbEsc(key)}">${tbl(`${hdRow(' vh')}${suites.length ? suites.map(x => suiteRow(x)).join('') : ''}${list.length ? total(nFeat(list.length)) : suites.length ? '' : `<div class="feat empty"><div class="name">${held.length ? metaLine('', held) : `<small>${tx('Nothing listed', '沒有項目')}</small>`}</div></div>`}`)}</div></section>`;
  const rows = list.map(({ f, p }) => { const root = `/${f.id}/${p.platform}`; return `<div class="feat" id="r-${cbEsc(f.id)}-${p.platform}"><div class="name"><a href="${AT && p.conversion ? atHref(f, p) : featHref(root, s)}" title="${cbEsc(f.id)}">${cbEsc(f.title)}</a>${AT ? atSubLine(f, p) : subLine(f, p)}${AT ? resultBar(p.at_result, p.at_result?.total, 'skipped', '略過') : resultBar(shown(p), p.version ? p.cases : 0, 'not run', '尚未執行')}</div>${AT ? atLine(f, p) : tableLine(f, p, s)}</div>`; }).join('');
  const none = !list.length && !g.items.length && !suites.length ? `<div class="feat empty"><div class="name"><small>${tx('No feature table for this version yet.', '此版本還沒有功能表格。')}</small></div></div>` : '';
  return `<section id="s-${cbEsc(key)}">${head}<div class="card" id="v-${cbEsc(key)}">${tbl(`${hdRow('')}${suites.map(x => suiteRow(x)).join('')}${rows}${items.map(itemLine).join('')}${skipped.map(itemLine).join('')}${none}${list.length > 1 ? total(tx('Total', '合計')) : ''}`)}${AT ? atRefreshHtml(list, suites) : refreshHtml(list)}</div></section>`; };
function tableRoles(root) {
  for (const t of root.querySelectorAll('.tbl')) { t.setAttribute('role', 'table');
    for (const r of t.querySelectorAll(':scope > .feat')) { const hd = r.classList.contains('hd'); r.setAttribute('role', 'row');
      r.querySelector(':scope > .name')?.setAttribute('role', hd ? 'columnheader' : r.classList.contains('empty') ? 'cell' : 'rowheader');
      for (const w of r.querySelectorAll(':scope > .line, :scope > .hdl, :scope > .hdl > .line')) w.setAttribute('role', 'none');
      for (const c of r.querySelectorAll('.line:not(.band) > .c')) { c.setAttribute('role', hd ? 'columnheader' : 'cell'); if (hd) c.setAttribute('aria-label', c.dataset.l); } } } }
// which versions are folded, per browser (product/platform/version → true or false); unset, a past version is folded
let FOLD = {}; try { FOLD = JSON.parse(localStorage.getItem('spec-agent-v2-fold') || '{}'); } catch (e) {}
// The view (user, 2026-11-25/26): the product, its platform (never two listed together), the tab (To do, the
// first one and where a first visit lands, user 2026-12-07 · agentic runs · Regression (AT)) and one version or all ('none' = not tested yet). A visit without a view in its address lands on
// PowerDirector · Android (user, 2026-11-27); the tab and version are remembered per browser.
let VIEW = { tab: 'next', ver: '' }; try { const { tab, ver } = JSON.parse(localStorage.getItem('spec-agent-v2-dash') || '{}'); VIEW = { ...VIEW, ...(tab ? { tab } : {}), ...(ver ? { ver } : {}) }; } catch (e) {}
VIEW.prod = 'pdr'; VIEW.plat = 'android';
const keep = () => { try { localStorage.setItem('spec-agent-v2-dash', JSON.stringify(VIEW)); } catch (e) {} };
// Sort (user, 2026-11-24), inside each group, remembered per browser: recent activity (a run's last result, an approval or a draft,
// whichever is newest on either platform), what waits on a person (open questions, answers and notes, then failed
// cases of the last run), or name.
const SORTS = [['recent', 'Recent activity', '最近活動'], ['attention', 'Needs attention', '待處理'], ['name', 'Name', '名稱']];
let SORT = 'recent'; try { SORT = SORTS.some(x => x[0] === localStorage.getItem('spec-agent-v2-sort')) ? localStorage.getItem('spec-agent-v2-sort') : 'recent'; } catch (e) {}
// 「Crashes & known bugs」 (below): what /live.json answered per product/platform, and the known bugs' filters
const LIVE = {}, LIVE_BUSY = {}; let LIVE_KEY = '';
const KB = { week: '' };   // the week whose lists the eBug report shows ('' = the newest)
const LOPEN = new Set();
let CR = 'm';   // the period the crash trend shows: w, m, y or all
// The roadmap's ?ver belongs to To do and Agentic runs. A release selection is per product and platform.
const REL_VIEWS = new Map();
function readRelease(u) {
  return { version: u.get('release') || '', brief: u.get('brief') === '1', all: u.get('releases') === 'all',
    detail: ['reports', 'unfixed', 'metrics'].includes(u.get('detail')) ? u.get('detail') : '' };
}
function releaseState() {
  const k = `${VIEW.prod}/${VIEW.plat}`;
  if (!REL_VIEWS.has(k)) REL_VIEWS.set(k, readRelease(new URLSearchParams()));
  return REL_VIEWS.get(k);
}
function writeRelease(u, s) {
  if (s.version) u.set('release', s.version);
  if (s.brief) u.set('brief', '1');
  if (s.all) u.set('releases', 'all');
  if (s.detail) u.set('detail', s.detail);
}
// The view is also in the address (?prod=pdr&plat=android&tab=runs&ver=16.9.0&sort=name&q=…), so a link opens the same
// view; a link's view wins over what this browser remembers, and is remembered only once the reader changes something.
const fromUrl = () => { const u = new URLSearchParams(location.search), g = k => u.get(k) ?? '';
  if (g('prod')) VIEW.prod = g('prod'); if (g('plat')) VIEW.plat = g('plat'); if (['next', 'runs', 'at', 'live', 'rel'].includes(g('tab'))) VIEW.tab = g('tab');
  KB.week = g('kweek');
  if (VIEW.tab === 'rel') REL_VIEWS.set(`${VIEW.prod}/${VIEW.plat}`, readRelease(u));
  CR = ['w', 'm', 'y', 'all'].includes(g('crange')) ? g('crange') : 'm';
  if (u.has('ver')) VIEW.ver = g('ver'); if (SORTS.some(x => x[0] === g('sort'))) SORT = g('sort'); if (g('q')) $('q').value = g('q'); };
fromUrl();
addEventListener('popstate', () => { VIEW.ver = ''; $('q').value = ''; fromUrl(); keep(); render(); });
const toUrl = () => { const u = new URLSearchParams(), q = $('q').value.trim();
  for (const [k, v] of [['prod', VIEW.prod], ['plat', VIEW.plat], ['tab', VIEW.tab], ['ver', VIEW.ver], ['sort', SORT], ['q', q]]) if (v || k === 'ver') u.set(k, v);
  // the known bugs' own filters, on their tab only
  if (VIEW.tab === 'live') for (const [k, v] of [['kweek', KB.week], ['crange', CR === 'm' ? '' : CR]]) if (v) u.set(k, v);
  if (VIEW.tab === 'rel') writeRelease(u, releaseState());
  const next = `${location.pathname}?${u}`; if (next !== location.pathname + location.search) history.replaceState(null, '', next); };
const draftAt = d => (d.match(/^(\d{4})(\d\d)(\d\d)-(\d\d)(\d\d)(\d\d)/) ?? []).slice(1).reduce((a, x, i) => a + ['', '-', '-', 'T', ':', ':'][i] + x, '');
const activity = f => f.platforms.flatMap(p => [p.last?.at, p.approved_at, ...p.drafts.map(draftAt)]).filter(Boolean).map(t => t.slice(0, 19)).sort().at(-1) ?? '';
const attention = f => f.platforms.reduce((n, p) => n + (p.waiting?.questions ?? 0) + (p.waiting?.answers ?? 0) + (p.waiting?.notes ?? 0), 0);
const fails = f => f.platforms.reduce((n, p) => n + (shown(p)?.fail ?? 0), 0);
const byName = (a, b) => a.title.localeCompare(b.title, 'en', { sensitivity: 'base' });
const order = (a, b) => SORT === 'name' ? byName(a, b) : SORT === 'attention' ? attention(b) - attention(a) || fails(b) - fails(a) || byName(a, b) : activity(b).localeCompare(activity(a)) || byName(a, b);
// ---- 「To do」 (user, 2026-12-07): the agent's summary for this product and platform (D.summaries, lib/summary.ts)
const WHO = () => ({ QA: tx('For QA', 'QA 處理'), Agent: tx('For the agent', 'Agent 處理'), PM: tx('For PM', 'PM 處理'), RD: tx('For RD', 'RD 處理'), Design: tx('For Design', '設計處理') });
// beside a step's owner (user, 2026-12-16: a step names who does it): the kind of work it is
const ROLE = () => ({ QA: 'QA', Agent: tx('with the agent', '搭配 Agent'), PM: 'PM', RD: 'RD', Design: tx('Design', '設計') });
const ownerBadge = s => s.owner ? `<span class="badge own" title="${cbEsc(tx(`Who does it: ${s.owner} (${ROLE()[s.who] ?? s.who})`, `負責人：${s.owner}（${ROLE()[s.who] ?? s.who}）`))}"><b>${cbEsc(s.owner)}</b>${s.owner.trim().toLowerCase() === String(s.who).toLowerCase() ? '' : `<span>${cbEsc(ROLE()[s.who] ?? s.who)}</span>`}</span>` : `<span class="badge">${WHO()[s.who] ?? cbEsc(s.who)}</span>`;
const LINK_NAMES = () => ({ cases: tx('Cases', '案例'), progress: tx('Progress', '進度'), results: tx('Results', '結果'), coverage: tx('Coverage', '覆蓋率'), design: tx('Design', '設計比對'), at: tx('AT checklist', 'AT 清單'), 'at-results': tx('AT results', 'AT 結果') });
const tt = t => cbEsc(t?.[L] || t?.en || '');
// this browser's own secret for its comments (only it, or the computer running the pages, can delete them) and the
// comments it wrote
const cid = () => { try { let t = localStorage.getItem('spec-agent-v2-cid'); if (!t) { t = [...crypto.getRandomValues(new Uint8Array(18))].map(b => b.toString(16).padStart(2, '0')).join(''); localStorage.setItem('spec-agent-v2-cid', t); } return t; } catch (e) { return ''; } };
const myComments = () => { try { return JSON.parse(localStorage.getItem('spec-agent-v2-my-comments') || '[]'); } catch (e) { return []; } };
const signedAs = () => { try { return localStorage.getItem('spec-agent-v2-q-by') || ''; } catch (e) { return ''; } };
// a card's steps in two groups (user, 2026-12-08: the tab tells a reader the tasks to plan or do now): 「Do now」, in
// the agent's order, then 「Plan」, by the date each must be done by; a summary saved before then has no `when`: now
// A version's steps since 2026-12-16 (user: the tab holds what blocks the GM and must be handled first): 「Blocks the
// GM」 first, then 「Can wait」; inside each, the steps to do now in the agent's order, then the planned ones by date.
// The AT side has no GM and keeps Do now / Plan, as does a summary whose steps do not say (saved before then).
function stepsHtml(list) {
  const byWhen = l => [...l.filter(s => s.when !== 'plan'), ...l.filter(s => s.when === 'plan').sort((a, b) => a.by.localeCompare(b.by))];
  const group = (cls, label, l, note = '') => l.length ? `<div class="sg ${cls}"><h4>${label} <span class="meta">${l.length}</span></h4>${note ? `<p class="sgn">${note}</p>` : ''}${stepList(l)}</div>` : '';
  if (list.some(s => s.gm != null)) { const blocks = byWhen(list.filter(s => s.gm)), rest = byWhen(list.filter(s => !s.gm));
    return (blocks.length ? group('gm', tx('Blocks the GM: handle first', '會擋 GM：優先處理'), blocks) : `<div class="sg gm"><h4>${tx('Blocks the GM', '會擋 GM')} <span class="meta">0</span></h4><p class="sgn">${tx('Nothing is blocking the GM now.', '目前沒有會擋 GM 的事項。')}</p></div>`)
      + group('later', tx('Can wait: does not block the GM', '可稍後：不擋 GM'), rest); }
  const now = list.filter(s => s.when !== 'plan'), plan = list.filter(s => s.when === 'plan').sort((a, b) => a.by.localeCompare(b.by));
  return group('now', tx('Do now', '現在執行'), now) + group('plan', tx('Plan', '排入計畫'), plan);
}
function stepList(list) {
  const feats = new Map(D.products.flatMap(p => p.features.map(f => [f.id, f.title])));
  return `<ol class="steps">${list.map(s => { const title = feats.get(s.feature), page = s.link ?? 'results';
    const href = s.feature && title ? `/${s.feature}/${VIEW.plat}/${page === 'at' ? 'at/' : page === 'at-results' ? 'at/results/' : `${page}/${page === 'results' ? '?run=latest&res=all' : ''}`}` : '';
    // a reader's word on the step (user, 2026-12-07): done or not relevant, signed, shown struck through until the next
    // summary; anyone can take it back
    const m = s.mark, said = m ? `<span class="mk ${m.mark}">${m.mark === 'done' ? tx('Done', '已完成') : tx('Not relevant', '不適用')}</span><span>${cbEsc(m.by || tx('Someone', '匿名'))} · ${cbWhen(m.at)}</span><button type="button" class="lk" data-mark="" data-key="${s.key}">${tx('Undo', '復原')}</button>`
      : s.key ? `<button type="button" class="lk" data-mark="done" data-key="${s.key}">${tx('Mark done', '標為已完成')}</button><button type="button" class="lk" data-mark="na" data-key="${s.key}">${tx('Not relevant', '不適用')}</button>` : '';
    return `<li${m ? ' class="marked"' : ''}><div class="tx"><p class="do"><span class="t">${tt(s.do)}</span> ${ownerBadge(s)}${s.when === 'plan' && s.by ? ` <span class="badge amber">${tx(`By ${cbEsc(s.by.slice(5))}`, `${cbEsc(s.by.slice(5))} 前`)}</span>` : ''}</p>${s.why ? `<p class="why">${tt(s.why)}</p>` : ''}<p class="go cb-meta">${href ? `<span><a class="cb-link" href="${href}">${cbEsc(title)} · ${LINK_NAMES()[page]}</a></span>` : ''}${said ? `<span class="acts${href ? '' : ' cb-nodot'}">${said}</span>` : ''}</p></div></li>`; }).join('')}</ol>`;
}
// the longer status sits behind a disclosure so the first step is near the top (2026-12-07); one opened stays open
// across redraws in this visit
const ST_OPEN = new Set();
const daysUntil = ymd => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(ymd); if (!m) return null; const n = new Date(); return Math.round((Date.UTC(+m[1], m[2] - 1, +m[3]) - Date.UTC(n.getFullYear(), n.getMonth(), n.getDate())) / 864e5); };
const statusHtml = (id, label, text) => { const k = `${VIEW.prod}/${VIEW.plat}/${id}`; return `<details class="st" data-st="${cbEsc(k)}"${ST_OPEN.has(k) ? ' open' : ''}><summary>${label}</summary><p>${text}</p></details>`; };
const fact = (label, v, cls) => `<span>${label} <b${cls && v ? ` class="${cls}"` : ''}>${v}</b></span>`;
let NEXT_KEY = '';
const C_DRAFT = {};   // comment drafts, per product/platform
$('list').addEventListener('input', e => { if (e.target.id === 'ctext') C_DRAFT[e.target.dataset.view] = e.target.value; });
$('list').addEventListener('toggle', e => { const k = e.target.dataset?.st; if (k) ST_OPEN[e.target.open ? 'add' : 'delete'](k); }, true);
function renderNext(prodName, nTables) {
  $('none').hidden = true;
  const S = D.summaries?.[VIEW.prod]?.[VIEW.plat], where = `${prodName} ${platName(VIEW.plat)}`;
  // the versions shown (user, 2026-12-07), as on Agentic runs: by default the next GM's card only; 「Next 2 GMs」… the
  // cards of the next 2… roadmap versions (a version with no table and no draft has no card); 「All versions」 every
  // version under way. Only this product's and platform's own roadmap counts. The toolbar holds the Version menu alone.
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Taipei' }).format(new Date());
  const upcoming = (D.products.find(p => p.id === VIEW.prod)?.releases ?? []).filter(r => r.platform === VIEW.plat && r.gm >= today)
    .sort((a, b) => a.gm.localeCompare(b.gm) || verKey(a.version).localeCompare(verKey(b.version))).map(r => r.version);
  const allVers = (S?.facts.versions ?? []).filter(v => v.ongoing), hasCard = new Set(allVers.map(v => v.version));
  const cardsIn = n => upcoming.slice(0, n).filter(v => hasCard.has(v)).length;
  const offered = upcoming.length && hasCard.has(upcoming[0]) ? upcoming.map((_, i) => i + 1).filter(n => n === 1 || cardsIn(n) > cardsIn(n - 1)) : [];
  if (VIEW.ver === 'next1' || (VIEW.ver !== 'all' && !/^next\d+$/.test(VIEW.ver))) VIEW.ver = '';
  if (/^next\d+$/.test(VIEW.ver)) { const n = offered.filter(k => k <= +VIEW.ver.slice(4)).at(-1) ?? 1; VIEW.ver = n > 1 ? `next${n}` : ''; }
  const nShow = offered.length ? (VIEW.ver === 'all' ? 0 : VIEW.ver ? +VIEW.ver.slice(4) : 1) : 0;
  const shownVers = nShow ? new Set(upcoming.slice(0, nShow)) : null;
  const vopt = (v, label) => `<option value="${v}"${VIEW.ver === v ? ' selected' : ''}>${cbEsc(label)}</option>`;
  document.querySelector('.bar').hidden = !S || !allVers.length; $('q').hidden = true; $('sort').hidden = true;
  $('fver').setAttribute('aria-label', tx('Versions shown', '顯示的版本'));
  $('fver').innerHTML = (offered.length ? `<optgroup label="${cbEsc(tx('Upcoming GMs', '即將到來的 GM'))}">${offered.map(n => n === 1 ? vopt('', tx('Next GM', '下一個 GM')) : vopt(`next${n}`, tx(`Next ${n} GMs`, `接下來 ${n} 個 GM`))).join('')}</optgroup>` : '')
    + vopt(offered.length ? 'all' : '', tx('All versions', '全部版本'));
  $('f').textContent = tx('The sentences are written by an agent (Claude or Codex) from the figures of the day it names; the figures on each card are today\'s. All times Taipei.', '文字由 Agent（Claude 或 Codex）依其註明日期的數字撰寫；每張卡片上的數字為今日數字。時間皆為台北時間。');
  toUrl();
  if (!S) { NEXT_KEY = ''; $('list').innerHTML = ''; $('none').hidden = false; $('none').textContent = nTables ? tx(`No ${where} table yet.`, `${where} 還沒有表格。`) : tx(`No table for ${prodName} yet.`, `${prodName} 還沒有表格。`); return; }
  // drawn again only when what it shows changed: a redraw would empty a comment being typed
  const key = JSON.stringify([L, VIEW.prod, VIEW.plat, VIEW.ver, D.local, S, myComments(), FOLD]);
  if (key === NEXT_KEY && $('list').firstChild) return;
  NEXT_KEY = key;
  const sum = S.summary, F = S.facts;
  // the line on top: who wrote it and when, whether the figures moved on since, and the way to ask for a new one
  const state = !sum ? `<span class="badge amber">${tx('Not written yet', '尚未撰寫')}</span>` : S.stale ? `<span class="badge amber">${tx('Figures changed since', '數字已有變動')}</span>` : `<span class="badge go">${tx('Up to date', '最新')}</span>`;
  const asked = S.asked ? `<span>${tx(`Update asked ${cbWhen(S.asked.at)}${S.asked.by ? ` by ${cbEsc(S.asked.by)}` : ''}: the next agent session writes it`, `${cbWhen(S.asked.at)}${S.asked.by ? ` ${cbEsc(S.asked.by)} ` : ''}已要求更新：下一個 Agent 工作階段會撰寫`)}</span>`
    : `<button type="button" class="ghost" data-ask title="${cbEsc(tx('Leaves a request for the next Claude or Codex session in this repo (node scripts/summary.ts due)', '留下請求，由此專案的下一個 Claude 或 Codex 工作階段處理（node scripts/summary.ts due）'))}">${tx('Ask for an update', '要求更新')}</button>`;
  const changes = sum && S.stale && S.changes.length ? `<details><summary>${tx(`What changed since it was written (${S.changes.length})`, `撰寫後的變動（${S.changes.length}）`)}</summary><ul>${S.changes.map(c => `<li>${tt(c)}</li>`).join('')}</ul></details>` : '';
  const top = () => `<div class="sumtop"><span class="cb-meta">${sum ? `<span>${tx(`Written ${cbWhen(sum.written_at)} by ${cbEsc(sum.by)}`, `${cbWhen(sum.written_at)} 由 ${cbEsc(sum.by)} 撰寫`)}</span>` : `<span>${tx('An agent writes this summary: node scripts/summary.ts due', '此摘要由 Agent 撰寫：node scripts/summary.ts due')}</span>`}<span class="cb-nodot">${state}</span></span>${asked}${foldAll}${changes}</div>`;
  // one card per version under way (today's facts), with what the agent wrote for it
  const stageTag = v => v.stage === 'next' ? `<span class="badge go">${tx('Next GM', '下一個 GM')}</span>` : v.stage === 'past' ? `<span class="badge">${tx('GM passed', '已過 GM')}</span>` : '';
  const written = new Map((sum?.agentic.versions ?? []).map(v => [v.version, v]));
  const vers = allVers.filter(v => !shownVers || shownVers.has(v.version));
  // every card folds to its heading and figures (user, 2026-12-07), remembered per browser like the versions elsewhere
  const CHEV = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 4l4 4-4 4"/></svg>';
  const fkey = id => `next/${VIEW.prod}/${VIEW.plat}/${id}`, shut = id => !!FOLD[fkey(id)];
  const foldBtn = (id, label) => `<button type="button" class="fold" data-fold="${cbEsc(fkey(id))}" aria-expanded="${!shut(id)}" aria-controls="c-${cbEsc(id)}">${CHEV}${label}</button>`;
  const cardIds = [...vers.map(v => v.version), 'at', 'comments'], allShut = cardIds.every(shut);
  const foldAll = `<button type="button" class="ghost" data-foldall="${allShut ? 'open' : 'shut'}" data-ids="${cbEsc(cardIds.map(fkey).join('|'))}">${allShut ? tx('Expand all', '全部展開') : tx('Collapse all', '全部收合')}</button>`;
  const vCard = v => { const w = written.get(v.version), t = v.tables, sumOf = k => t.reduce((n, x) => n + x[k], 0), cases = sumOf('cases'), ran = sumOf('ran');
    const open = t.reduce((n, x) => n + x.bugs.open + x.design_bugs.open + x.mui_bugs.open, 0), name = v.version === 'none' ? tx('Not tested yet', '尚未測試') : v.version;
    // the countdown is counted here, from the reader's own date: a page left open overnight, or a summary written
    // days ago, never shows yesterday's number (2026-12-07)
    const left = v.gm ? daysUntil(v.gm) : null;
    const gm = v.gm ? `<span>GM <b>${cbEsc(v.gm)}</b>${left != null && left >= 0 ? ` · ${left === 0 ? tx('today', '今天') : tx(`in ${left} ${left === 1 ? 'day' : 'days'}`, `還有 ${left} 天`)}` : ''}</span>` : '';
    const gauge = cases ? `<span class="right"><span class="gauge"><i style="width:${ran / cases * 100}%"></i></span><span class="mono"><b>${num(ran)}</b>/${num(cases)}</span><span class="meta">${tx('cases run', '案例已執行')}</span></span>` : '';
    const facts = [t.length ? `<span><a class="cb-link" href="?prod=${VIEW.prod}&plat=${VIEW.plat}&tab=runs&ver=${encodeURIComponent(v.version)}" data-go="runs" data-ver="${cbEsc(v.version)}">${tx(`${t.length} ${t.length === 1 ? 'table' : 'tables'}`, `${t.length} 個表格`)}</a></span>` : `<span>${tx('No table yet', '尚無表格')}</span>`,
      ran ? fact(tx('Pass', '通過'), num(sumOf('pass'))) : cases ? `<span>${tx('Not run yet', '尚未執行')}</span>` : '', ran ? fact(tx('Fail', '失敗'), num(sumOf('fail')), 'x') : '', ran ? fact(tx('Blocked', '受阻'), num(sumOf('blocked')), 'am') : '',
      t.length ? fact(tx('Open eBugs', '未結 eBug'), num(open), 'x') : '', t.length ? fact(tx('PM questions', 'PM 待答問題'), num(sumOf('questions_open'))) : '',
      t.some(x => x.running) ? `<span class="cb-nodot"><span class="badge blue">${tx('Running', '執行中')}</span></span>` : '',
      v.uncovered_items.length ? `<span title="${cbEsc(v.uncovered_items.join('\n'))}">${tx('Roadmap items without a table', '尚無表格的路線圖項目')} <b class="am">${v.uncovered_items.length}</b></span>` : ''].filter(Boolean).join('');
    const body = w ? `${statusHtml(v.version, tx('Where this version stands', '此版本目前狀況'), tt(w.status))}${w.next.length ? stepsHtml(w.next) : `<p class="none">${tx('Nothing to do for this version now.', '此版本目前沒有待辦事項。')}</p>`}`
      : `<p class="none">${sum ? tx('Not in the summary yet: this version came under way after it was written.', '尚未列入摘要：此版本在摘要撰寫後才開始進行。') : tx('The summary is not written yet; the figures above are today\'s.', '摘要尚未撰寫；以上為今日數字。')}</p>`;
    return `<article class="card vcard${shut(v.version) ? ' shut' : ''}" id="c-${cbEsc(v.version)}" aria-label="${cbEsc(`${prodName} ${name}`)}"><div class="vhd"><h3>${foldBtn(v.version, cbEsc(`${prodName} ${name}`))}</h3><span class="meta cb-meta"><span class="cb-nodot">${stageTag(v)}</span>${gm}</span>${gauge}</div><div class="fx cb-meta">${facts}</div>${body}</article>`; };
  const agentic = `<section><div class="sec"><h2>${tx('Agentic runs: to do', 'Agent 執行：待辦')}</h2><span class="meta">${vers.length < allVers.length ? tx(`${vers.length} of ${allVers.length} versions under way shown`, `顯示 ${allVers.length} 個進行中版本中的 ${vers.length} 個`) : tx(`${allVers.length} ${allVers.length === 1 ? 'version' : 'versions'} under way`, `${allVers.length} 個版本進行中`)}</span></div>${sum ? `<p class="lede">${tt(sum.agentic.headline)}</p>` : ''}${vers.map(vCard).join('') || `<div class="card vcard"><p class="none" style="margin:0">${tx('No version is under way: no table or draft belongs to a version still before its GM.', '沒有進行中的版本：尚未 GM 的版本都還沒有表格或草稿。')}</p></div>`}</section>`;
  // the AT side: today's figures of the converted tables and the product's suite, then the agent's steps
  const A = F.at, inAt = A.tables.filter(x => x.state === 'in-at'), toConfirm = A.tables.length - inAt.length, sumA = k => A.tables.reduce((n, x) => n + x[k], 0);
  const resFacts = (r, tests) => [fact(tx('Tests', '測試'), num(tests)), fact(tx('Pass', '通過'), num(r.pass), 'ok'), fact(tx('Fail', '失敗'), num(r.fail), 'x'), r.blocked ? fact(tx('Blocked', '受阻'), num(r.blocked), 'am') : '', fact(tx('Skipped', '略過'), num(r.skip), 'sk')].join('');
  const atFacts = [`<span><a class="cb-link" href="?prod=${VIEW.prod}&plat=${VIEW.plat}&tab=at" data-go="at">${tx(`${A.tables.length} converted ${A.tables.length === 1 ? 'table' : 'tables'}`, `${A.tables.length} 個已轉換表格`)}</a></span>`,
    A.tables.length ? resFacts({ pass: sumA('pass'), fail: sumA('fail'), skip: sumA('skip') }, sumA('tests')) : '',
    toConfirm ? fact(tx('Waiting to be confirmed', '待確認'), toConfirm, 'am') : '', fact(tx('Ready to convert', '可轉換'), A.candidates.length),
    ].filter(Boolean).join('');
  // the suite's launch whole, as ReportPortal's 「Total」 has it (user, 2026-12-07): converted tables and the older tests
  // together, with the bar the version cards carry; the converted tables' share is the second line
  const LA = A.suite?.launch;
  const launchFacts = LA ? `<div class="fx cb-meta" style="margin-top:0"><span>${cbEsc(A.suite.name)} #${A.suite.build}${LA.name ? ` · ${cbEsc(LA.name)}` : ''}</span>${resFacts(LA, LA.tests)}</div>` : '';
  const atGaugeN = LA?.tests ? stackGauge({ total: LA.tests, ...LA }) : '';
  const atBody = sum ? `${statusHtml('at', tx('Where AT stands', 'AT 目前狀況'), tt(sum.at.headline))}${sum.at.next.length ? stepsHtml(sum.at.next) : `<p class="none">${tx('Nothing to do for AT now.', 'AT 目前沒有待辦事項。')}</p>`}` : `<p class="none">${tx('The summary is not written yet; the figures above are today\'s.', '摘要尚未撰寫；以上為今日數字。')}</p>`;
  const at = `<section><div class="sec"><h2>${foldBtn('at', tx('Regression (AT): to do', '回歸測試（AT）：待辦'))}</h2>${atGaugeN}</div><article class="card vcard${shut('at') ? ' shut' : ''}" id="c-at" aria-label="${cbEsc(tx('Regression (AT)', '回歸測試（AT）'))}">${launchFacts}<div class="fx cb-meta"${launchFacts ? '' : ' style="margin-top:0"'}>${atFacts}</div>${atBody}</article></section>`;
  // comments: anyone who can open the page; a draft being typed survives a redraw
  // (a draft belongs to the product and platform it was typed under: switching views never carries it along)
  const vk = `${VIEW.prod}/${VIEW.plat}`, was = $('ctext'), same = was?.dataset.view === vk;
  const draft = { text: C_DRAFT[vk] ?? '', by: $('cby')?.value ?? signedAs(), focus: same ? document.activeElement?.id : '', sel: was ? [was.selectionStart, was.selectionEnd] : [0, 0] };
  const mineIds = new Set(myComments());
  // each comment is a block of its own (user, 2026-12-07: 「hard to see」): the writer's initial, name and time on one
  // line, the words at reading size, and whether the summary shown was written with it in view
  const nNew = S.comments.filter(c => !c.read).length, sumDay = sum ? cbWhen(sum.written_at).slice(0, 5) : '';
  const cms = S.comments.map(c => { const name = c.by || tx('Someone', '匿名');
    const state = !sum ? '' : c.read ? `<span class="badge" title="${cbEsc(tx('The summary now shown was written with this comment in view', '目前的摘要撰寫時已參考此留言'))}">${tx(`Read for the ${sumDay} summary`, `${sumDay} 摘要已參考`)}</span>` : `<span class="badge amber" title="${cbEsc(tx('Written after the summary now shown: the next one is written with it in view', '寫於目前摘要之後：下一版摘要撰寫時會參考'))}">${tx('New since the summary', '摘要後新增')}</span>`;
    return `<li class="cm${c.read ? '' : ' new'}"><span class="av" aria-hidden="true">${cbEsc([...name.trim()][0]?.toUpperCase() ?? '?')}</span><div class="bd"><div class="who"><b>${cbEsc(name)}</b><time datetime="${cbEsc(c.at)}">${cbWhen(c.at)}</time>${state}${D.local || mineIds.has(c.id) ? `<button type="button" class="ghost" data-del="${cbEsc(c.id)}">${tx('Delete', '刪除')}</button>` : ''}</div><p>${cbEsc(c.text)}</p></div></li>`; }).join('');
  const count = `<span>${S.comments.length ? tx(`${S.comments.length} on ${where}`, `${where}：${S.comments.length} 則`) : tx(`None on ${where} yet`, `${where} 尚無留言`)}</span>${nNew && sum ? `<span><b class="am">${tx(`${nNew} new since the summary`, `${nNew} 則為摘要後新增`)}</b></span>` : ''}`;
  const comments = `<section><div class="sec"><h2>${foldBtn('comments', tx('Comments', '留言'))}</h2><span class="meta cb-meta">${count}</span></div><div class="card vcard" id="c-comments"${shut('comments') ? ' hidden' : ''}>${cms ? `<ul class="cms">${cms}</ul>` : `<p class="cnone">${tx('No comment yet. Say what is wrong, missing or already done: the next summary is written with it in view.', '尚無留言。寫下哪裡不對、缺了什麼或已完成的事：下一版摘要撰寫時會參考。')}</p>`}
    <form class="cform" id="cform"><h3>${tx('Add a comment', '新增留言')}</h3><div class="row"><label for="cby">${tx('Your name', '你的名字')}</label><input id="cby" type="text" maxlength="60" autocomplete="name" value="${cbEsc(draft.by)}"></div>
    <label for="ctext">${tx('Comment', '留言')}</label><textarea id="ctext" maxlength="2000" required data-view="${cbEsc(vk)}" placeholder="${cbEsc(tx('What is wrong, missing or already done?', '哪裡不對、缺了什麼，或哪些已完成？'))}">${cbEsc(draft.text)}</textarea>
    <div class="row"><button type="submit" class="solid">${tx('Post comment', '送出留言')}</button><span class="hint">${tx('Everyone who can open this page sees it. Comments are kept on the computer that serves these pages.', '所有能開啟此頁的人都看得到。留言保存在提供此頁面的電腦上。')}</span></div></form></div></section>`;
  $('list').innerHTML = top() + agentic + at + comments;
  if (draft.focus === 'ctext' || draft.focus === 'cby') { const el = $(draft.focus); el.focus(); if (draft.focus === 'ctext') el.setSelectionRange(...draft.sel); }
}
async function sumPost(path, body) {
  const r = await fetch(path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ product: VIEW.prod, platform: VIEW.plat, ...body }) }), j = await r.json();
  if (!r.ok) throw new Error(j.error ?? r.status);
  D = j; return j;
}
const rememberMine = id => { try { localStorage.setItem('spec-agent-v2-my-comments', JSON.stringify([...new Set([...myComments(), id])].slice(-200))); } catch (e) {} };
$('list').addEventListener('submit', async e => {
  if (e.target.id !== 'cform') return; e.preventDefault();
  const text = $('ctext').value.trim(), by = $('cby').value.trim(), b = e.target.querySelector('button[type=submit]'); if (!text) return;
  b.disabled = true;
  try { try { if (by) localStorage.setItem('spec-agent-v2-q-by', by); } catch (err) {}
    const j = await sumPost('/summary/comment', { by, text, token: cid() }); rememberMine(j.added); delete C_DRAFT[`${VIEW.prod}/${VIEW.plat}`]; $('ctext').value = ''; render(); toast(cbEsc(tx('Comment posted.', '留言已送出。'))); }
  catch (err) { b.disabled = false; alert(tx(`Not posted: ${err.message}`, `未送出：${err.message}`)); }
});
$('list').addEventListener('click', async e => {
  const go = e.target.closest('[data-go]');
  // its own history entry (the view otherwise replaces the address in place), so Back returns to the summary
  if (go) { e.preventDefault(); history.pushState(null, '', location.href); VIEW.tab = go.dataset.go; VIEW.ver = go.dataset.ver ?? ''; keep(); render(); scrollTo(0, 0); $(`tab-${VIEW.tab}`)?.focus(); return; }
  const all = e.target.closest('[data-foldall]');
  if (all) { for (const k of all.dataset.ids.split('|')) FOLD[k] = all.dataset.foldall === 'shut'; try { localStorage.setItem('spec-agent-v2-fold', JSON.stringify(FOLD)); } catch (x) {} render(); document.querySelector('[data-foldall]')?.focus(); return; }
  const ask = e.target.closest('[data-ask]');
  if (ask) { ask.disabled = true;
    try { await sumPost('/summary/ask', { by: $('cby')?.value.trim() || signedAs() }); render(); toast(cbEsc(tx('Update asked: the next Claude or Codex session in this repo writes it.', '已要求更新：此專案的下一個 Claude 或 Codex 工作階段會撰寫。'))); }
    catch (err) { ask.disabled = false; alert(tx(`Not asked: ${err.message}`, `未送出：${err.message}`)); } return; }
  const mk = e.target.closest('[data-mark]');
  if (mk) { mk.disabled = true; const key = mk.dataset.key;
    try { await sumPost('/summary/step', { key, mark: mk.dataset.mark, by: $('cby')?.value.trim() || signedAs() }); render(); document.querySelector(`[data-key="${key}"]`)?.focus(); }
    catch (err) { mk.disabled = false; alert(tx(`Not saved: ${err.message}`, `未儲存：${err.message}`)); } return; }
  const del = e.target.closest('[data-del]');
  if (del) { del.disabled = true;
    try { const j = await sumPost('/summary/comment', { delete: del.dataset.del, token: cid() }), c = j.deleted; render();
      toast(cbEsc(tx('Comment deleted.', '留言已刪除。')), async () => { const k = await sumPost('/summary/comment', { by: c.by, text: c.text, token: cid(), restore: c }); rememberMine(k.added); render(); }); }
    catch (err) { del.disabled = false; alert(tx(`Not deleted: ${err.message}`, `未刪除：${err.message}`)); } }
});
// ---- 「Crashes & known bugs」 (user, 2026-12-10): the tab right of Regression (AT), for this product and platform.
// Crash rate first (the figure that matters most): what an agent read from iDelphiva and saved (lib/crash.ts), the
// newest version's rate as the headline, a row per version, and how each moved since the reading before. Then the
// known bugs: every eBug of the platform's eCL product still open (lib/known-bugs.ts), counted by severity and by
// where it stands, one row per bug (title, then code · severity · build · filed, its eCL status as the tag), with
// filters kept in the address. Fetched when the tab opens (/live.json), not with the Dashboard's own data.
// a day of this year as 12-10, of another year in full: the known bugs reach a year back
const liveDay = d => !d ? '' : d.slice(0, 4) === String(new Date().getFullYear()) ? md(d) : d;
const livePct = v => `${v < 10 ? v.toFixed(2) : v.toFixed(1)}%`;
async function loadLive(k) {
  const [product, platform] = k.split('/'); LIVE_BUSY[k] = 'load';
  try {
    const r = await fetch(`/live.json?prod=${encodeURIComponent(product)}&plat=${encodeURIComponent(platform)}${/^\d{4}W\d{2}$/.test(KB.week) ? `&week=${KB.week}` : ''}`, { cache: 'no-store' });
    const j = await r.json(); if (!r.ok || j.error) throw new Error(j.error ?? r.status);
    LIVE[k] = { ...j, got: Date.now() };
  } catch (e) { LIVE[k] = { failed: String(e.message ?? e), got: Date.now() }; }
  delete LIVE_BUSY[k]; if (VIEW.tab === 'live') render();
}
// Line charts of the crash section (dataviz rules: one axis, 2px lines, recessive grid, a legend and direct labels for
// two series, a crosshair tooltip that lists every series, a table view under each chart; --s1 / --s2 validated for
// colour-blind separation on both surfaces). CHARTS keeps each chart's points for the hover layer.
const CHARTS = {};
const pct2 = v => `${v.toFixed(2)}%`;
function lineChart(id, label, series, xText, opt = {}) {
  const count = opt.kind === 'count', fmt = count ? v => num(v) : pct2;
  const W = matchMedia('(max-width: 600px)').matches ? 340 : 560, H = 200, m = { l: 48, r: series.length > 1 || opt.domain ? Math.max(72, 12 + Math.max(...series.map(x => [...x.name].length)) * 6.5) : 56, t: 12, b: 26 }, pw = W - m.l - m.r, ph = H - m.t - m.b;
  const xs = [...new Set(series.flatMap(s => s.pts.map(p => p.x)))].sort((a, b) => a - b), ys = series.flatMap(s => s.pts.map(p => p.y));
  if (!xs.length) return '';
  // opt.domain: the x range, when several charts must share one (the eBug report's five); else the chart's own points
  const x0 = opt.domain?.[0] ?? xs[0], x1 = opt.domain?.[1] ?? xs.at(-1);
  const X = x => x1 === x0 ? m.l + pw / 2 : m.l + (x - x0) / (x1 - x0) * pw;
  let Y, ticks = [], tick, offs = '';
  if (count) {
    // a count is read from 0, as the report draws it; the top is the next round step above the highest week
    const top = Math.max(1, ...ys), step = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000].find(s => top / s <= 4) ?? 10000, hi = Math.ceil(top / step) * step;
    Y = y => m.t + (1 - y / hi) * ph; for (let v = hi; v >= 0; v -= step) ticks.push(v); tick = v => num(v);
  } else {
    // the scale ends at 100% and starts a step under the lowest day: a crash-free share is read against 100, never from 0.
    // One day far below the rest (an outage) would flatten every other day: the scale is set by the other days, and
    // such a day is drawn at the floor with its own figure beside it (the tooltip and the table keep it too)
    const gaps = ys.map(y => 100 - y).sort((a, b) => a - b), usual = gaps[Math.floor(gaps.length * 0.9)] || gaps.at(-1), off = y => 100 - y > Math.max(usual * 3, 0.5), low = Math.min(...ys.filter(y => !off(y)));
    const step = [0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10].find(s => (100 - low) / s <= 4) ?? 20, lo = Math.max(0, 100 - Math.ceil((100 - low) / step + 1e-9) * step);
    Y = y => m.t + Math.min(1, (100 - y) / (100 - lo || 1)) * ph; for (let v = 100; v >= lo - 1e-9; v -= step) ticks.push(Math.round(v * 100) / 100); tick = v => `${step < 1 ? v.toFixed(step < 0.1 ? 2 : 1) : v}%`;
    offs = series.flatMap(s => s.pts.filter(p => off(p.y)).map(p => `<text class="lo" x="${X(p.x)}" y="${m.t + ph - 6}" text-anchor="${X(p.x) > W / 2 ? 'end' : 'start'}" dx="${X(p.x) > W / 2 ? -6 : 6}">▼ ${pct2(p.y)}</text>`)).slice(0, 3).join('');
  }
  const grid = ticks.map(v => `<line class="lg" x1="${m.l}" x2="${W - m.r}" y1="${Y(v)}" y2="${Y(v)}"/><text class="lt" x="${m.l - 8}" y="${Y(v)}" text-anchor="end" dominant-baseline="middle">${tick(v)}</text>`).join('');
  const xt = (x1 === x0 ? [x0] : opt.domain ? (W < 500 ? [x0, x1] : [x0, Math.round((x0 + x1) / 2), x1]) : xs.length === 2 || W < 500 ? [xs[0], xs.at(-1)] : [xs[0], xs[Math.floor((xs.length - 1) / 2)], xs.at(-1)]).map((x, i, a) => `<text class="lt" x="${X(x)}" y="${H - 6}" text-anchor="${a.length === 1 ? 'middle' : i === 0 ? 'start' : i === a.length - 1 ? 'end' : 'middle'}">${cbEsc(xText(x))}</text>`).join('');
  // end labels keep 14px apart so two lines that end close together stay readable
  const ends = series.map(s => ({ s, p: s.pts.at(-1) })).sort((a, b) => Y(a.p.y) - Y(b.p.y)); let last = -99;
  for (const e of ends) { e.y = Math.max(Y(e.p.y), last + 14); last = e.y; }
  const lines = series.map(s => `<path class="ll ${s.cls}" d="${s.pts.map((p, i) => `${i ? 'L' : 'M'}${X(p.x).toFixed(1)} ${Y(p.y).toFixed(1)}`).join('')}"/>${s.dash ? '' : `<circle class="ld ${s.cls}" cx="${X(s.pts.at(-1).x)}" cy="${Y(s.pts.at(-1).y)}" r="4"/>`}`).join('')
    + ends.map(e => `<text class="le${e.s.dash ? ' lf' : ''}" x="${X(e.p.x) + 8}" y="${e.y}" dominant-baseline="middle">${cbEsc(series.length > 1 ? e.s.name : fmt(e.p.y))}</text>`).join('');
  CHARTS[id] = { series, xs, X: xs.map(X), Y, xText, W, H, m, fmt };
  const legend = series.length > 1 ? `<div class="lk cb-cluster">${series.map(s => `<span><i class="${s.cls}" aria-hidden="true"></i>${cbEsc(s.name)}</span>`).join('')}</div>` : '';
  const table = `<details class="st" data-k="tbl-${id}"><summary>${tx('Show as a table', '以表格顯示')}</summary><div class="cb-scroll" tabindex="0" role="region" aria-label="${cbEsc(label)}"><table class="qt"><thead><tr><th scope="col">${cbEsc(xText(null))}</th>${series.map(s => `<th scope="col" class="n">${cbEsc(s.name)}</th>`).join('')}</tr></thead><tbody>${xs.map(x => `<tr><th scope="row">${cbEsc(xText(x))}</th>${series.map(s => { const p = s.pts.find(q => q.x === x); return `<td class="n">${p ? fmt(p.y) : dash}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div></details>`;
  const real = series.filter(s => !s.dash);
  return `<figure class="lc"><figcaption>${cbEsc(label)}</figcaption>${opt.tools ?? ''}${legend}<div class="lw" data-lc="${id}" tabindex="0" role="img" aria-label="${cbEsc(`${label}. ${real.map(s => `${s.name}: ${tx('latest', '最新')} ${fmt(s.pts.at(-1).y)}, ${tx('lowest', '最低')} ${fmt(Math.min(...s.pts.map(p => p.y)))}, ${tx('highest', '最高')} ${fmt(Math.max(...s.pts.map(p => p.y)))}`).join('; ')}`)}"><svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${grid}${xt}${lines}${offs}<line class="lx" y1="${m.t}" y2="${H - m.b}" hidden/><g class="lh"></g></svg><div class="ltip" hidden></div></div>${opt.note ? `<p class="fx">${opt.note}</p>` : ''}${table}</figure>`;
}
// the hover layer: the crosshair snaps to the nearest day and the tooltip lists every series there (also with ← →)
function chartAt(box, i) {
  const C = CHARTS[box.dataset.lc]; if (!C) return; const svg = box.querySelector('svg'), tip = box.querySelector('.ltip'), lx = box.querySelector('.lx'), lh = box.querySelector('.lh');
  if (i == null) { tip.hidden = true; lx.setAttribute('hidden', ''); lh.replaceChildren(); delete box.dataset.i; return; }
  i = Math.max(0, Math.min(C.xs.length - 1, i)); box.dataset.i = i; const x = C.xs[i];
  lx.removeAttribute('hidden'); lx.setAttribute('x1', C.X[i]); lx.setAttribute('x2', C.X[i]);
  const NS = 'http://www.w3.org/2000/svg'; lh.replaceChildren();
  tip.replaceChildren(Object.assign(document.createElement('div'), { className: 'lth', textContent: C.xText(x) }));
  for (const s of C.series) { const p = s.pts.find(q => q.x === x); if (!p) continue;
    const dot = document.createElementNS(NS, 'circle'); dot.setAttribute('class', `ld ${s.cls}`); if (s.dash) dot.setAttribute('r', 0); dot.setAttribute('cx', C.X[i]); dot.setAttribute('cy', C.Y(p.y)); dot.setAttribute('r', 4); lh.append(dot);
    const row = document.createElement('div'); row.className = 'ltr'; const key = document.createElement('i'); key.className = s.cls;
    const v = document.createElement('b'); v.textContent = C.fmt(p.y); const nm = document.createElement('span'); nm.textContent = `${s.name}${p.sub ? ` · ${p.sub}` : ''}`;
    row.append(key, v, nm); tip.append(row); }
  tip.hidden = false; const r = svg.getBoundingClientRect(), px = C.X[i] / C.W * r.width;
  tip.style.left = `${Math.min(Math.max(px + 12, 0), Math.max(0, r.width - tip.offsetWidth))}px`; if (px + 12 + tip.offsetWidth > r.width) tip.style.left = `${Math.max(0, px - 12 - tip.offsetWidth)}px`;
}
function chartEvent(e) {
  const box = e.target.closest?.('[data-lc]'); if (!box) return; const C = CHARTS[box.dataset.lc]; if (!C) return;
  if (e.type === 'pointerleave' || e.type === 'blur') return chartAt(box, null);
  if (e.type === 'keydown') { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!d) return; e.preventDefault(); return chartAt(box, (box.dataset.i == null ? C.xs.length - 1 : +box.dataset.i) + (box.dataset.i == null ? 0 : d)); }
  if (e.type === 'focus') return chartAt(box, C.xs.length - 1);
  const r = box.querySelector('svg').getBoundingClientRect(), px = (e.clientX - r.left) / r.width * C.W; let best = 0;
  C.X.forEach((x, i) => { if (Math.abs(x - px) < Math.abs(C.X[best] - px)) best = i; }); chartAt(box, best);
}
function wireCharts() { document.querySelectorAll('[data-lc]').forEach(b => { if (b.dataset.w) return; b.dataset.w = 1; for (const t of ['pointermove', 'pointerdown', 'pointerleave', 'focus', 'blur', 'keydown']) b.addEventListener(t, chartEvent); }); }

function crashHtml(X, where) {
  const C = X.crash, head = meta => `<section><div class="sec"><h2>${tx('Crashes', '當機')}</h2><span class="meta cb-meta">${meta}</span></div>`;
  if (!C) return `${head(`<span>${tx('From iDelphiva', '來自 iDelphiva')}</span>`)}<div class="card vcard"><p class="cnone">${tx(`No crash figures are saved for ${where} yet. An agent session with the iDelphiva connector reads them and saves them here: ask one to 「update the crash rates」 (the crash-rate skill, node scripts/crash.ts).`, `尚未儲存 ${where} 的當機數字。由已連上 iDelphiva connector 的 Agent 工作階段讀取並儲存：請它「更新當機率」（crash-rate skill，node scripts/crash.ts）。`)}</p></div></section>`;
  // a rise in crash-free users is good (green ▲), a rise in the crash rate is bad (rose ▲): `good` says which way is better
  const chg = (c, since, good = -1) => c == null ? '' : c === 0 ? `<span>${tx('no change', '無變化')}${since}</span>` : `<span class="${Math.sign(c) === good ? 'down' : 'up'}">${c > 0 ? '▲' : '▼'} ${Math.abs(c).toFixed(2)} ${tx('pt', '個百分點')}${since}</span>`;
  const since = C.before ? tx(` since ${md(C.before.period.to)}`, `（相較 ${md(C.before.period.to)}）`) : '';
  const kpi = (label, value, sub = '') => `<div class="kpi"><span class="kl">${label}</span><b class="kv">${value}</b>${sub ? `<span class="ks">${sub}</span>` : ''}</div>`;
  const row = v => C.rows.find(r => r.version === v), lead = row(C.lead), cur = row(C.current), free = r => r?.crash_free_users != null;
  const share = r => r.share == null ? '' : tx(`${r.share < 10 ? r.share.toFixed(1) : Math.round(r.share)}% of sessions`, `佔工作階段 ${r.share < 10 ? r.share.toFixed(1) : Math.round(r.share)}%`);
  const hit = c => c?.users != null && c.affected_users != null ? tx(`${num(c.affected_users)} of ${num(c.users)} users had a crash`, `${num(c.users)} 位使用者中 ${num(c.affected_users)} 位遇到當機`) : '';
  // a version that is not on the Kanban is a hotfix (user, 2026-12-16: marked wherever the crash page names a version)
  const hot = r => r?.hotfix_of ? ` <span class="badge amber" title="${cbEsc(tx(`Not on the Kanban roadmap: a hotfix after ${r.hotfix_of}`, `不在 Kanban 路線圖上：${r.hotfix_of} 之後的 hotfix`))}">Hotfix</span>` : '', hotName = r => `${r.version}${r.hotfix_of ? tx(' (hotfix)', '（hotfix）') : ''}`;
  const vkpi = (r, what) => kpi(`${cbEsc(r.version)}${hot(r)} · ${what}${share(r) ? ` · ${share(r)}` : ''}`, free(r) ? pct2(r.crash_free_users) : livePct(r.rate), free(r) ? (chg(r.free_change, since, 1) || hit(r)) : chg(r.change, since));
  const kpis = C.app?.crash_free_users != null
    ? [kpi(tx('Crash-free users · whole app', '無當機使用者 · 整體'), pct2(C.app.crash_free_users), chg(C.app.change, since, 1) || hit(C.app)),
      ...(lead ? [vkpi(lead, tx('most used', '最多人使用'))] : []), ...(cur && cur !== lead ? [vkpi(cur, tx('newest release', '最新版本'))] : []),
      ...(C.app.rate != null ? [kpi(tx('Sessions with a crash · whole app', '當機 ÷ 工作階段 · 整體'), livePct(C.app.rate), tx(`${num(C.app.crashes)} crashes in ${num(C.app.sessions)} sessions`, `${num(C.app.sessions)} 個工作階段中 ${num(C.app.crashes)} 次當機`))] : [])].join('')
    : [...(lead ? [vkpi(lead, tx('most used', '最多人使用'))] : [kpi(tx(`${cbEsc(C.rows[0].version)} crash rate`, `${cbEsc(C.rows[0].version)} 當機率`), livePct(C.rows[0].rate), chg(C.rows[0].change, since))]),
      ...(C.total ? [kpi(tx(C.total.partial ? 'Versions with counts' : 'All versions listed', C.total.partial ? '有次數的版本' : '所列全部版本'), livePct(C.total.rate)), kpi(tx('Sessions', '工作階段'), num(C.total.sessions)), kpi(tx('Crashes', '當機次數'), num(C.total.crashes))] : [])].join('');
  // the trend of the whole app, and the two releases at the same days since their launch
  const day = d => new Date(`${d}T00:00:00Z`).getTime() / 864e5, days = (C.daily ?? []).filter(d => d.crash_free_users != null);
  // Week and Month are days; Year and All are the source's own weeks (a week's users are not the sum of its days)
  const weeks = (C.weekly ?? []).filter(w => w.crash_free_users != null), RANGES = [['w', tx('Week', '週')], ['m', tx('Month', '月')], ['y', tx('Year', '年')], ['all', tx('All', '全部')]];
  const byWeek = (CR === 'y' || CR === 'all') && weeks.length > 1, span = byWeek ? (CR === 'y' ? weeks.slice(-53) : weeks) : (CR === 'w' ? days.slice(-7) : CR === 'm' ? days.slice(-30) : days);
  const full = d => liveDay(d), sub = c => tx(`${num(c.affected_users)} of ${num(c.users)} users`, `${num(c.users)} 位中 ${num(c.affected_users)} 位`);
  const tools = `<div class="lr" role="group" aria-label="${cbEsc(tx('Period shown', '顯示期間'))}">${RANGES.map(([v, l]) => `<button type="button" data-cr="${v}" aria-pressed="${CR === v}">${l}</button>`).join('')}</div>`;
  const trend = span.length > 1 ? lineChart('trend', byWeek ? tx(`Crash-free users per week, whole app, ${full(span[0].monday)} to ${full(span.at(-1).monday)}`, `每週無當機使用者（整體），${full(span[0].monday)} 至 ${full(span.at(-1).monday)}`)
      : tx(`Crash-free users per day, whole app, ${full(span[0].date)} to ${full(span.at(-1).date)}`, `每日無當機使用者（整體），${full(span[0].date)} 至 ${full(span.at(-1).date)}`),
    [{ name: tx('Whole app', '整體'), cls: 's1', pts: span.map(d => ({ x: day(byWeek ? d.monday : d.date), y: d.crash_free_users, sub: sub(d) })) }],
    x => x == null ? (byWeek ? tx('Week of', '週（週一）') : tx('Day', '日期')) : full(new Date(x * 864e5).toISOString().slice(0, 10)),
    { tools, note: (CR === 'y' || CR === 'all') && !byWeek ? tx('No weekly history is saved yet: the days saved are shown.', '尚未儲存每週歷史：顯示已儲存的每日資料。') : '' }) : '';
  const rel = (C.releases ?? []).slice(0, 2).map((r, i) => ({ name: hotName(r), cls: i ? 's2' : 's1', pts: r.days.filter(d => d.n <= 27 && d.crash_free_users != null).map(d => ({ x: d.n, y: d.crash_free_users, sub: md(d.date) })) })).filter(s => s.pts.length > 1);
  const cmp = rel.length ? lineChart('rel', rel.length > 1 ? tx(`Crash-free users by day since launch: ${rel[0].name} against ${rel[1].name}`, `上線後每日無當機使用者：${rel[0].name} 與 ${rel[1].name}`) : tx(`Crash-free users by day since launch: ${rel[0].name}`, `上線後每日無當機使用者：${rel[0].name}`),
    rel, x => x == null ? tx('Day since launch', '上線後天數') : tx(`Day ${x + 1}`, `第 ${x + 1} 天`)) : '';
  const charts = trend || cmp ? `<div class="lcs cb-grid">${trend}${cmp}</div>` : '';
  const n = v => v == null ? dash : num(v), hasBuild = C.rows.some(r => r.build), hasUsers = C.rows.some(r => r.users != null), hasFree = C.rows.some(free), hasShare = C.rows.some(r => r.share != null), hasChg = C.rows.some(r => (hasFree ? r.free_change : r.change) != null);
  const tr = r => `<tr><th scope="row">${cbEsc(r.version)}${hot(r)}</th>${hasBuild ? `<td>${cbEsc(r.build ?? '') || dash}</td>` : ''}${hasShare ? `<td class="sh">${r.share == null ? dash : `<span class="shb" aria-hidden="true"><i style="width:${Math.max(2, Math.min(100, r.share))}%"></i></span><span>${r.share < 10 ? r.share.toFixed(1) : Math.round(r.share)}%</span>`}</td>` : ''}${hasFree ? `<td class="n r">${free(r) ? pct2(r.crash_free_users) : dash}</td>` : ''}<td class="n${hasFree ? '' : ' r'}">${livePct(r.rate)}</td><td class="n">${n(r.sessions)}</td><td class="n">${n(r.crashes)}</td>${hasUsers ? `<td class="n">${n(r.users)}</td>` : ''}${hasChg ? `<td class="n">${(hasFree ? chg(r.free_change, '', 1) : chg(r.change, '')) || dash}</td>` : ''}</tr>`;
  const thead = `<thead><tr><th scope="col">${tx('Version', '版本')}</th>${hasBuild ? `<th scope="col">${tx('Build', '建置')}</th>` : ''}${hasShare ? `<th scope="col">${tx('Share of sessions', '工作階段佔比')}</th>` : ''}${hasFree ? `<th scope="col" class="n">${tx('Crash-free users', '無當機使用者')}</th>` : ''}<th scope="col" class="n">${tx('Crashes ÷ sessions', '當機 ÷ 工作階段')}</th><th scope="col" class="n">${tx('Sessions', '工作階段')}</th><th scope="col" class="n">${tx('Crashes', '當機次數')}</th>${hasUsers ? `<th scope="col" class="n">${tx('Users', '使用者')}</th>` : ''}${hasChg ? `<th scope="col" class="n">${tx(`Since ${md(C.before.period.to)}`, `相較 ${md(C.before.period.to)}`)}</th>` : ''}</tr></thead>`;
  const tbl = (rows, label) => `<div class="cb-scroll" tabindex="0" role="region" aria-label="${cbEsc(label)}"><table class="qt">${thead}<tbody>${rows.map(tr).join('')}</tbody></table></div>`;
  const major = C.rows.filter(r => !r.minor), minor = C.rows.filter(r => r.minor);
  const table = tbl(major.length ? major : C.rows, tx('Crashes by version', '各版本當機'))
    + (major.length && minor.length ? `<details class="st" data-k="crash-minor"><summary>${tx(`${minor.length} ${minor.length === 1 ? 'version' : 'versions'} under 1% of sessions`, `${minor.length} 個版本低於工作階段 1%`)}</summary>${tbl(minor, tx('Versions under 1% of sessions', '低於工作階段 1% 的版本'))}</details>` : '');
  const notes = [C.rows.some(r => r.hotfix_of) ? `<p class="fx">${tx('Hotfix: a version that is not on the Kanban roadmap, released after the Kanban version before it.', 'Hotfix：不在 Kanban 路線圖上的版本，接在前一個 Kanban 版本之後發布。')}</p>` : '', C.definition ? `<p class="fx">${tt(C.definition)}</p>` : '', C.note ? `<p class="fx">${tt(C.note)}</p>` : '',
    C.queries?.length ? `<p class="fx cb-meta"><span>${tx('Queries', '查詢')}</span>${C.queries.map(q => `<span>${cbEsc(q.id)}${q.scanned_mb != null ? tx(` (${num(q.scanned_mb)} MB scanned)`, `（掃描 ${num(q.scanned_mb)} MB）`) : ''}</span>`).join('')}</p>` : ''].join('');
  const meta = `<span>${cbEsc(C.period.from)} → ${cbEsc(C.period.to)}</span><span>${tx(`read ${cbWhen(C.read_at)} by ${cbEsc(C.by)}`, `${cbWhen(C.read_at)} 由 ${cbEsc(C.by)} 讀取`)}</span><span>${cbEsc(C.source)}</span>${C.stale ? `<span class="cb-nodot"><span class="badge amber">${tx('Over a week old', '已超過一週')}</span></span>` : ''}`;
  return `${head(meta)}<article class="card vcard"><div class="kpis">${kpis}</div>${charts}${table}${notes}</article></section>`;
}
// The eBug report (user, 2026-12-11: "dashboard's ebug report should be similar to this", the team's weekly report
// page): its five sections in its order, each with its title and total, the weekly chart (the two S1+S2 ones against
// the forecast) and the 「eBug Info」 block: Current, Others and each one's postponed, each with its eBug list.
function knownHtml(X, where, k) {
  const K = X.known;
  const head = meta => `<section><div class="sec"><h2>${tx('eBug report', 'eBug 報告')}</h2><span class="meta cb-meta">${meta}</span></div>`;
  if (!X.ecl_product) return `${head('')}<div class="card vcard"><p class="cnone">${tx(`${where} has no eCL product name yet (product.json › ${VIEW.plat} › ecl_product), so its eBugs cannot be read.`, `${where} 尚未設定 eCL 產品名稱（product.json › ${VIEW.plat} › ecl_product），無法讀取其 eBug。`)}</p></div></section>`;
  const P = K?.points ?? [], read = P.filter(p => !p.imported), latest = read.at(-1);
  if (!latest) return `${head(`<span>${cbEsc(X.ecl_product)}</span>`)}<div class="card vcard"><p class="cnone">${K?.error ? tx(`eCL was not read: ${cbEsc(K.error)}`, `未能讀取 eCL：${cbEsc(K.error)}`) : tx('No snapshot yet. The pages server takes one every Monday at 08:00 (Taipei), as the team\'s weekly eBug report runs, or when it next starts after that.', '尚無快照。頁面伺服器每週一 08:00（台北）擷取一次，與團隊每週 eBug 報告相同；若當時未執行，則於下次啟動時擷取。')}</p></div></section>`;
  // the week whose lists are shown: the newest read, or an earlier one from the Snapshot menu
  const sel = read.find(p => p.week === K.week) ?? latest, F = sel.figures, R = K.report, cur = sel.current, B = K.bugs.filter(b => b.where !== 'new'), fresh = K.bugs.filter(b => b.where === 'new');
  const old = new Date(sel.at - 90 * 864e5).toISOString().slice(0, 10), curName = (cur.project.match(/\d+(?:\.\d+)+/) ?? [cur.name])[0];
  const SECS = [['s1_s2_rd', 'Open Bug Count (S1+S2)(RD Only)', 'S1+S2(RD)', b => b.severity <= 2 && b.belong === 'RD'], ['s1_s2', 'Open Bug Count (S1+S2)', 'S1+S2', b => b.severity <= 2],
    ['long_open', 'Open Bug Count (> 3 Months)', '>3 Months', b => b.severity <= 2 && !!b.created && b.created <= old], ['total', 'Open Bug Count (S1+S2+S3+S4)', 'S1+S2+S3+S4', () => true], ['s3_s4', 'Open Bug Count (S3 + S4)', 'S3+S4', b => b.severity > 2]];
  const GROUPS = [['cur', 'Current'], ['oth', 'Others'], ['curp', 'Current_postpone'], ['othp', 'Others_postpone']];
  const day = d => new Date(`${d}T00:00:00Z`).getTime() / 864e5, wk = d => tx(`week of ${liveDay(d)}`, `${liveDay(d)} 當週`);
  const fc = monday => { if (!R) return null; const i = Math.round((day(monday) - day(R.start_day) + ((new Date(`${R.start_day}T00:00:00Z`).getUTCDay() + 6) % 7)) / 7); return i < 0 || i >= R.weeks ? null : Math.trunc(R.start_s1_s2 - (R.start_s1_s2 - R.final_s1_s2) * (i / (R.weeks - 1))); };
  const mondays = R ? Array.from({ length: R.weeks }, (_, i) => new Date((day(R.start_day) - ((new Date(`${R.start_day}T00:00:00Z`).getUTCDay() + 6) % 7) + 7 * i) * 864e5).toISOString().slice(0, 10)) : [];
  // the report's eBug list: BugCode, Status, RD Assigned, P, S, ShortDescription, Project, Creator
  const table = (rows, label) => `<details class="st rpl" data-k="rp-${label}"><summary>${tx(`eBug list (${num(rows.length)})`, `eBug 清單（${num(rows.length)}）`)}</summary><div class="cb-scroll" tabindex="0" role="region" aria-label="${cbEsc(label)}"><table class="qt rpt"><thead><tr><th scope="col">BugCode</th><th scope="col">Status</th><th scope="col">${tx('RD Assigned', 'RD 負責人')}</th><th scope="col" class="n">P</th><th scope="col" class="n">S</th><th scope="col">ShortDescription</th><th scope="col">${tx('Project', '專案')}</th><th scope="col">${tx('Creator', '建立者')}</th></tr></thead><tbody>${rows.map(b => `<tr><th scope="row"><a class="cb-link" href="https://ecl.cyberlink.com/IF3/ebug/BPM/FormView/${encodeURIComponent(b.code)}" target="_blank" rel="noopener">${cbEsc(b.code)}</a></th><td>${cbEsc(b.status)}</td><td>${cbEsc(b.rd ?? '') || dash}</td><td class="n">${b.priority ?? dash}</td><td class="n">${b.severity}</td><td class="sd">${cbEsc(b.short)}</td><td>${cbEsc(b.project)}</td><td>${cbEsc(b.creator ?? '') || dash}</td></tr>`).join('')}</tbody></table></div></details>`;
  // the five charts share one range of days (user, 2026-12-14): every week's point and, where the report has a forecast, its weeks
  const span = [...P.map(p => day(p.day)), ...mondays.map(day)], domain = [Math.min(...span), Math.max(...span)];
  const secs = SECS.map(([f, title, name, test]) => { const forecast = f.startsWith('s1_s2') && R, rows = B.filter(test);
    const chart = lineChart(`kb-${f}`, forecast ? tx(`${name}: actual against forecast, per week`, `${name}：每週實際與預估`) : tx(`${name}, per week`, `${name}，每週`),
      [{ name: forecast ? tx('Actual', '實際') : name, cls: 's1', pts: P.map(p => ({ x: day(p.day), y: p.figures[f], sub: p.imported ? tx('from the team\'s report', '來自團隊報告') : `${p.current.name} · ${tx(`read ${cbWhen(new Date(p.at).toISOString())}`, `${cbWhen(new Date(p.at).toISOString())} 讀取`)}` })) },
        ...(forecast ? [{ name: tx('Forecast', '預估'), cls: 'sf', dash: true, pts: mondays.map(d => ({ x: day(d), y: fc(d) })) }] : [])],
      x => x == null ? tx('Day', '日期') : liveDay(new Date(x * 864e5).toISOString().slice(0, 10)), { kind: 'count', domain });
    const items = GROUPS.map(([g, label]) => { const list = rows.filter(b => b.where === g); return `<li><span class="rpg"><b>${label}</b> (${cbEsc(name)}: ${num(list.length)})</span>${list.length ? table(list, `${f}-${g}`) : ''}</li>`; }).join('');
    return `<section class="rp"><h3>${title}${forecast ? ' Actual vs Forecast' : ''} <span class="rpc">current: ${cbEsc(curName)} (total: ${num(F[f])})</span></h3><div class="rpb">${chart}<div class="rpi"><p><b>eBug Info: ${num(rows.length)}</b></p><ul>${items}</ul></div></div></section>`; }).join('');
  const snap = read.length > 1 ? `<select id="kweek" aria-label="${cbEsc(tx('Snapshot', '快照'))}">${[...read].reverse().map((p, i) => `<option value="${i ? p.week : ''}"${(sel === latest ? '' : sel.week) === (i ? p.week : '') ? ' selected' : ''}>${cbEsc(`${tx('Lists as of', '清單：')} ${liveDay(p.day)}${i ? '' : tx(' (latest)', '（最新）')}`)}</option>`).join('')}</select>` : '';
  const notes = [
    tx(`A snapshot is taken every Monday at 08:00 (Taipei), as the team's report runs; a dot sits on the day its data was read.${latest.day !== latest.monday ? ` This week's was taken on ${liveDay(latest.day)}, not on Monday ${liveDay(latest.monday)}: the server was not running then, or the report was set up after it.` : ''}${P.length === 1 ? ` This is the first point; the team's own weekly history can be taken in (node scripts/known-bugs.ts ${VIEW.prod} ${VIEW.plat} import &lt;weekly.json&gt;).` : ''}`,
      `每週一 08:00（台北）擷取快照，與團隊報告相同；每個點位於其資料讀取的日期。${latest.day !== latest.monday ? `本週於 ${liveDay(latest.day)} 擷取，而非週一 ${liveDay(latest.monday)}：當時伺服器未執行，或報告尚未建立。` : ''}${P.length === 1 ? `這是第一個點；可匯入團隊的每週歷史（node scripts/known-bugs.ts ${VIEW.prod} ${VIEW.plat} import &lt;weekly.json&gt;）。` : ''}`),
    cur.inferred ? tx(`The team's project list for ${where} is not in the repo, so it is inferred: projects named like 「${cbEsc(cur.project)}」 of this major version and the one before, with ${cbEsc(cur.name)} counted from ${liveDay(cur.start)} (the day after the last GM before it). The figures can differ from the team's report by that.`, `儲存庫中沒有 ${where} 的團隊專案清單，故為推定：與「${cbEsc(cur.project)}」同名系列、本主版本與前一主版本的專案，${cbEsc(cur.name)} 自 ${liveDay(cur.start)}（前一次 GM 的隔日）起算。數字可能因此與團隊報告不同。`) : '',
    sel.unjudged ? tx(`${num(sel.unjudged)} bugs could not be checked for 「Moved From」 and were kept in the counts; the numbers may be slightly high.`, `${num(sel.unjudged)} 張無法檢查「Moved From」，仍計入；數字可能略高。`) : ''].filter(Boolean).map(t => `<p class="fx">${t}</p>`).join('');
  const news = fresh.length ? `<section class="rp"><h3>${tx(`New in ${cbEsc(cur.name)}`, `${cbEsc(cur.name)} 的新問題`)} <span class="rpc">${tx(`${num(fresh.length)}, in no figure above (as in the team's report)`, `${num(fresh.length)} 張，不計入以上數字（同團隊報告）`)}</span></h3><div class="rpi"><ul><li><span class="rpg">${tx(`Filed since ${liveDay(cur.start)} or not moved in from another project`, `${liveDay(cur.start)} 起開立，或非由其他專案移入`)}</span>${table(fresh, 'new')}</li></ul></div></section>` : '';
  const meta = `<span>${cbEsc(K.ecl_product)}</span><span>${tx(`current: ${cbEsc(curName)} (${cbEsc(cur.name)}, GM ${liveDay(cur.gm)})`, `目前版本：${cbEsc(curName)}（${cbEsc(cur.name)}，GM ${liveDay(cur.gm)}）`)}</span><span>${tx(`${cbEsc(sel.week)}, read ${cbWhen(new Date(sel.at).toISOString())}`, `${cbEsc(sel.week)}，${cbWhen(new Date(sel.at).toISOString())} 讀取`)}</span>${sel.complete ? '' : `<span class="cb-warn">${tx(`read back to ${liveDay(sel.reached)} only`, `僅讀到 ${liveDay(sel.reached)}`)}</span>`}${K.error ? `<span class="cb-warn" title="${cbEsc(K.error)}">${tx('last read failed', '上次讀取失敗')}</span>` : ''}`;
  return `${head(meta)}<article class="card vcard">${snap ? `<div class="bar">${snap}</div>` : ''}${secs}${news}${notes}</article></section>`;
}
// 「Released versions」 (user, 2026-12-11, the review's suggestions): quality after release, one row per version of the
// roadmap: found before its GM and escaped after it, customer-service tickets, the hotfixes that followed, DRE, the
// share of S1+S2 and of agent-found bugs, crash-free users over the first 7 and 30 days, and a light from the KPI
// thresholds; under it each version's escaped bugs with why they were missed, and the open bugs week by week rebuilt
// from create and close times. From /quality.json (lib/quality.ts), fetched when the tab is opened.
const QUAL = {}, QUAL_BUSY = {}; let QUAL_KEY = '', REL_PANEL_KEY = '';
const ESC_F = {};   // the chips chosen over each version's escaped bugs: { '16.9.0': { src: 'cs', fix: 'hotfix' } }
async function loadQual(k) {
  const [product, platform] = k.split('/'); QUAL_BUSY[k] = 1;
  try { const r = await fetch(`/quality.json?prod=${encodeURIComponent(product)}&plat=${encodeURIComponent(platform)}`, { cache: 'no-store' }); const j = await r.json(); if (!r.ok || j.error) throw new Error(j.error ?? r.status); QUAL[k] = { ...j, got: Date.now() }; }
  catch (e) { QUAL[k] = { failed: String(e.message ?? e), got: Date.now() }; }
  delete QUAL_BUSY[k]; if (VIEW.tab === 'rel') redraw();
}
const REASONS = () => [['', tx('Not said yet', '尚未標示')], ['case', tx('No case covered it', 'Case 漏掉')], ['agent', tx('A case covered it, the run missed it', 'Agent 沒抓到')], ['scope', tx('Outside what is tested', '範圍外')]];
// where an escaped bug came from, and where its fix went (user, 2026-12-16)
const SRC = () => ({ cs: tx('CS', '客服 (CS)'), forum: tx('Forum, reproduced by QA', '論壇（QA 重現）'), qa: tx('QA, after GM', 'QA（GM 後）'), none: tx('Leave out', '不列入') });
const FIX = () => ({ hotfix: tx('Fixed by a hotfix', 'Hotfix 修掉'), later: tx('Fixed in a later version', '後續版本解掉'), open: tx('Not fixed yet', '尚未修正'), '': tx('Fix not said', '未標示修正版本') });
// Customer support on 「Released versions」 (user, 2026-12-21): what the support team's weekly report says customers
// hit after a version went out, and what they raise most whatever the version. From the same /quality.json (its
// `cs`, lib/cs.ts): readings an agent saved from each week's report (the cs-report skill) and the suggestion sheet.
// Two blocks: 「CS issues after release」, a folded block per version the report names, the issues the support team
// raises first; and 「Top customer concerns」, the incidents with no version, then the ranking with its chips (how
// many, category, source), then the suggestion sheet's requests where the product has one. Counts keep the report's
// own unit, tickets and store reviews apart; an item the report does not split by platform is said to be combined.
const CS_F = { top: 10, per: null, cat: null, src: null, sug: 'cumulative' }, CS_OPENED = {};
const wk = w => /^\d{4}W\d{2}$/.test(w ?? '') ? `WK${w.slice(5)}` : '';
function csLabels(C) {
  const UNIT = { tickets: [tx('ticket', '件客服單'), tx('tickets', '件客服單')], cases: [tx('case', '件案件'), tx('cases', '件案件')], inquiries: [tx('inquiry', '件詢問'), tx('inquiries', '件詢問')] };
  const TREND = { new: ['amber', tx('New', '新出現')], worsening: ['fail', tx('Worsening', '惡化中')], ongoing: ['', tx('Ongoing', '持續中')], improving: ['go', tx('Improving', '改善中')], resolved: ['go', tx('Resolved', '已解決')], awaiting: ['', tx('Awaiting update', '等待更新')] };
  const sep = tx(', ', '、'), n1 = (n, one, many, zh) => tx(`${num(n)} ${n === 1 ? one : many}`, `${num(n)} ${zh}`);
  const counts = (c, u) => !c ? [] : [c.cs != null ? `${num(c.cs)} ${UNIT[u][c.cs === 1 ? 0 : 1]}` : '', c.store != null ? n1(c.store, 'store review', 'store reviews', '則商店評論') : '', c.customers != null ? n1(c.customers, 'customer', 'customers', '位客戶') : ''].filter(Boolean);
  const period = p => `${liveDay(p.from)} → ${liveDay(p.to)}`, platsOf = r => r.scope ? tx(r.scope.en, r.scope.zh) : r.platforms.map(platName).join(' + ');
  const cap = t => t.charAt(0).toUpperCase() + t.slice(1), together = (rep, own) => own != null ? tx(`${cap(platsOf(rep))} together, ${platName(C.platform)} ${num(own)}`, `${platsOf(rep)} 合計，其中 ${platName(C.platform)} ${num(own)}`) : tx(`${cap(platsOf(rep))} together`, `${platsOf(rep)} 合計`);
  return { TREND, sep, n1, counts, period, platsOf, cap, together };
}
function csHtml(C, known = []) {
  if (!C) return '';
  const { TREND, sep, n1, counts, period, platsOf, cap, together } = csLabels(C);
  const CAT = { issue: tx('Product issue', '產品問題'), purchase: tx('Purchase', '購買與訂閱'), howto: tx('How-to', '使用方式'), service: tx('Service', '服務'), suggestion: tx('Suggestion', '功能建議'), other: tx('Other', '其他') };
  const ebug = e => /^[A-Z]{2,5}\d{6}[A-Z0-9-]+$/.test(e) ? `<a class="cb-link mono" href="https://ecl.cyberlink.com/IF3/ebug/BPM/FormView/${encodeURIComponent(e)}" target="_blank" rel="noopener">${cbEsc(e)}</a>` : `<span class="mono">${cbEsc(e)}</span>`;
  const raised = `<span class="badge fail" title="${cbEsc(tx('The support team raises it in the report\'s summary, watch or incident part', '客服團隊在報告的摘要、觀察或事件部分提報'))}">${tx('Raised by CS', '客服提報')}</span>`;
  // 3. an issue tied to several versions is listed in full under the newest; under the others one line points there
  const pointer = it => `<li class="kb"><div class="kt"><span class="t">${cbEsc(tx(it.title.en, it.title.zh))}</span><span class="ks cb-meta"><span>${tx('Listed in full under', '完整內容列於')} <a class="cb-link" href="#csv-${cbEsc(it.under)}" data-csv="${cbEsc(it.under)}">${cbEsc(it.under)}</a></span>${counts(it.counts, it.unit).map(c => `<span>${cbEsc(c)}</span>`).join('')}</span></div><span class="ebd">${it.level === 'critical' ? raised : ''}</span></li>`;
  const item = (it, rank) => { if (it.under) return pointer(it);
    const rep = C.reports.find(r => r.id === it.report), was = counts(it.was, it.unit), T = TREND[it.trend];
    const facts = [...counts(it.counts, it.unit), it.share != null ? tx(`${it.share}% of the week`, `占當週 ${it.share}%`) : '', was.length ? tx(`week before: ${was.join(sep)}`, `前一週：${was.join(sep)}`) : '',
      it.combined ? together(rep, it.own) : '',
      it.first_week !== it.week ? tx(`first reported ${wk(it.first_week)}`, `${wk(it.first_week)} 首次回報`) : '', it.trend === 'awaiting' ? tx(`last reported ${wk(it.week)}`, `最後回報於 ${wk(it.week)}`) : '',
      rank == null && it.versions.length > 1 ? tx(`also on ${it.versions.join(', ')}`, `涉及版本：${it.versions.join('、')}`) : '', it.relation === 'introduced' ? tx('the report ties it to this release', '報告指出由此版本造成') : it.relation === 'affects' ? tx('an earlier problem, still seen', '既有問題，仍在發生') : '',
      rank != null ? CAT[it.category] : '', it.corrected ? tx('corrected here', '已在此修正') : ''].filter(Boolean).map(s => `<span>${cbEsc(s)}</span>`).join('');
    const fix = it.fix ? [it.fix.version ? tx(`Fix in ${it.fix.version}`, `修正版本 ${it.fix.version}`) : '', it.fix.with_users === false ? tx('the fix has not reached users', '修正尚未送達使用者') : it.fix.with_users === true ? tx('the fix has reached users', '修正已送達使用者') : ''].filter(Boolean).join(tx(': ', '：')) : '';
    const more = [it.cs_status ? `<span>${tx('CS status', '客服狀態')}: ${cbEsc(it.cs_status)}</span>` : '', it.ebugs?.length ? `<span>eBug ${it.ebugs.map(ebug).join(sep)}</span>` : '', fix ? `<span>${cbEsc(fix.charAt(0).toUpperCase() + fix.slice(1))}</span>` : ''].join('');
    return `<li class="kb">${rank != null ? `<span class="crk" aria-hidden="true">${rank}</span>` : ''}<div class="kt"><span class="t">${cbEsc(tx(it.title.en, it.title.zh))}</span><span class="ks cb-meta">${facts}</span>${it.summary ? `<span class="cdesc">${cbEsc(tx(it.summary.en, it.summary.zh))}</span>` : ''}${more ? `<span class="ks cb-meta">${more}</span>` : ''}${fixMenus(it)}</div>
      <span class="ebd">${it.level === 'critical' ? raised : ''}${it.fix?.with_users === false ? `<span class="badge amber">${tx('Fix not with users', '修正未送達')}</span>` : ''}${T ? `<span class="badge${T[0] ? ` ${T[0]}` : ''}"${it.trend === 'awaiting' ? ` title="${cbEsc(tx('The newest report no longer mentions it; nothing says it is resolved', '最新報告未再提及；沒有資料指出已解決'))}"` : ''}>${T[1]}</span>` : ''}</span></li>`; };
  // what a person can correct over the report (this computer only, kept in git): the version an issue belongs to and
  // its category; the first choice of each menu says what the report says and takes the correction back
  const o = (v, label, cur) => `<option value="${cbEsc(v)}"${cur === v ? ' selected' : ''}>${cbEsc(label)}</option>`;
  const verList = [...new Set([...known, ...C.versions.map(v => v.version)])].sort((a, b) => verKey(b).localeCompare(verKey(a)));
  function fixMenus(it) { if (!D.local || it.trend === 'awaiting') return '';
    const saidV = it.corrected?.versions ?? it.versions, saidC = it.corrected?.category ?? it.category, curV = it.corrected?.versions ? it.versions[0] ?? 'none' : 'auto';
    const sel = (f, label, opts, cur) => `<label class="el"><span>${label}</span><select class="esel" data-csfix="${cbEsc(it.key)}" data-r="${cbEsc(it.report)}" data-f="${f}">${opts.map(([v, l]) => o(v, l, cur)).join('')}</select></label>`;
    return `<div class="ef">${sel('version', tx('Version', '版本'), [['auto', tx(`As the report says: ${saidV.join(', ') || 'no version'}`, `依報告：${saidV.join('、') || '未指明版本'}`)], ['none', tx('Tied to no version', '不歸於任何版本')], ...[...new Set([...verList, ...it.versions])].map(v => [v, v])], curV)}${sel('category', tx('Category', '類別'), [['auto', tx(`As the report says: ${CAT[saidC]}`, `依報告：${CAT[saidC]}`)], ...Object.keys(CAT).map(c => [c, CAT[c]])], it.corrected?.category ? it.category : 'auto')}</div>`; }
  // where the figures come from: each report's newest week, what it counted, and whether a week is missing
  const src = C.reports.map(r => { const l = r.latest; if (!l) return `<p class="fx"><span class="cb-warn">${tx(`No weekly report read yet for ${platsOf(r)} (「${cbEsc(r.subject)}」).`, `尚未讀取 ${platsOf(r)} 的每週報告（「${cbEsc(r.subject)}」）。`)}</span></p>`;
    const tot = l.totals.flatMap(t => {
      const name = t.platform === 'all' ? (r.combined ? cap(platsOf(r)) : platName(C.platform)) : platName(t.platform);
      return counts(t, r.unit).map(c => `<span>${cbEsc(name)} ${cbEsc(c)}</span>`);
    }).join('');
    return `<p class="fx">${cbEsc(l.source)}<span class="cb-meta"><span>${wk(l.week)} (${period(l.period)})</span>${tot}<span>${tx(`read ${cbWhen(l.read_at)} by ${cbEsc(l.by)}`, `${cbEsc(l.by)} 於 ${cbWhen(l.read_at)} 讀取`)}</span>${r.stale ? `<span class="cb-warn">${tx(`${wk(r.next_week)} is not read yet`, `${wk(r.next_week)} 尚未讀取`)}</span>` : ''}</span>${l.note ? cbEsc(tx(l.note.en, l.note.zh)) : ''}</p>`; }).join('');
  const vers = C.versions.map(v => { const n = v.issues.length, t = k => v.issues.filter(i => i.trend === k).length;
    const bits = [n1(n, 'issue', 'issues', '項問題'), v.critical ? tx(`${num(v.critical)} raised by CS`, `客服提報 ${num(v.critical)} 項`) : '', ...['new', 'worsening', 'improving', 'awaiting'].filter(t).map(k => tx(`${num(t(k))} ${TREND[k][1].toLowerCase()}`, `${TREND[k][1]} ${num(t(k))} 項`))].filter(Boolean).join(sep);
    return `<details class="st rpl" id="csv-${cbEsc(v.version)}" data-k="cs-${cbEsc(v.version)}"><summary>${cbEsc(v.version)}${tx(': ', '：')}${bits}</summary><div class="ebox"><ul class="kbl">${v.issues.map(i => item(i)).join('')}</ul></div></details>`; }).join('');
  const after = C.reports.length ? `<div class="resc"><h3>${tx('CS issues after release', '發布後的客服問題')}</h3><p class="fx">${tx('What the customer-support team\'s weekly report ties to a version, per version; the issues the team itself raises come first. Counts are the report\'s own, tickets and store reviews apart.', '客服團隊每週報告中歸於特定版本的問題，依版本列出；客服團隊自行提報的問題排在最前。數字為報告原始數字，客服單與商店評論分開計算。')}</p>${src}${vers || (C.reports.some(r => r.latest) ? `<p class="cnone">${tx('The newest report ties no issue to a version.', '最新報告沒有歸於特定版本的問題。')}</p>` : '')}</div>` : '';
  // the concerns tied to no version: the ones the support team raises first, then the ranking
  const f = CS_F, cust = it => it.counts.customers ?? it.peak?.customers ?? null, tot = (it, s = f.src) => s === 'store' ? it.counts.store ?? null : s === 'cs' ? it.counts.cs ?? cust(it) : it.counts.cs != null || it.counts.store != null ? (it.counts.cs ?? 0) + (it.counts.store ?? 0) : cust(it);
  // the period (user, 2026-12-21): the newest week, or the sums of the weeks read among the last 4 or 12
  const P = f.per ? C.periods?.[f.per] : null, all = P ? P.items : C.concerns, lastWk = C.reports.map(r => r.latest?.week).filter(Boolean).sort().at(-1);
  const inCat = it => !f.cat || it.category === f.cat, inSrc = (it, s = f.src) => !s || tot(it, s) != null;
  const sumItem = (it, rank) => { const rep = C.reports.find(r => r.id === it.report);
    const facts = [...counts(it.counts, it.unit), it.peak ? tx(`up to ${num(it.peak.customers)} ${it.peak.customers === 1 ? 'customer' : 'customers'} in a week (${wk(it.peak.week)})`, `單週最多 ${num(it.peak.customers)} 位客戶（${wk(it.peak.week)}）`) : '', it.combined ? together(rep, it.own) : '',
      tx(`in ${num(it.in_weeks)} of the ${num(P.weeks.length)} ${P.weeks.length === 1 ? 'week' : 'weeks'} read`, `已讀取的 ${num(P.weeks.length)} 週中出現 ${num(it.in_weeks)} 週`), CAT[it.category]].filter(Boolean).map(s => `<span>${cbEsc(s)}</span>`).join('');
    return `<li class="kb"><span class="crk" aria-hidden="true">${rank}</span><div class="kt"><span class="t">${cbEsc(tx(it.title.en, it.title.zh))}</span><span class="ks cb-meta">${facts}</span></div><span class="ebd">${it.flagged ? raised : ''}</span></li>`; };
  const chip = (d, v, label, n) => `<button type="button" class="cb-chip" data-cf="${d}" data-v="${v ?? '*'}" aria-pressed="${(f[d] ?? null) === v}">${label}${n == null ? '' : ` <b>${num(n)}</b>`}</button>`;
  const group = (label, chips) => `<div class="cb-facet" role="group" aria-label="${cbEsc(label)}"><span class="cb-facet-l">${label}</span><div class="cb-cluster">${chips}</div></div>`;
  const pers = group(tx('Period', '期間'), [[null, lastWk ? tx(`Newest week (${wk(lastWk)})`, `最新一週（${wk(lastWk)}）`) : tx('Newest week', '最新一週')], ['w4', tx('Last 4 weeks', '近 4 週')], ['w12', tx('Last 12 weeks', '近 12 週')]].map(([v, l]) => chip('per', v, l)).join(''));
  const perNote = P ? `<p class="sgn">${tx(`Sums of the weeks read: ${cbEsc(P.weeks.map(wk).join(', ')) || 'none'} (${num(P.weeks.length)} of ${P.of}). A week with no reading is missing, not zero. Customers are not summed (one can write in two weeks): the highest week is shown.`, `已讀取週次的加總：${cbEsc(P.weeks.map(wk).join('、')) || '無'}（${P.of} 週中的 ${num(P.weeks.length)} 週）。未讀取的週次視為缺漏，不計為 0。客戶數不加總（同一位客戶可能在兩週都來信）：顯示單週最高值。`)}</p>` : '';
  const tops = group(tx('Show', '顯示'), [[10, tx('Top 10', '前 10 名')], [15, tx('Top 15', '前 15 名')], [0, tx('All', '全部')]].map(([v, l]) => chip('top', v, l)).join(''));
  const ranked = all.filter(it => inCat(it) && inSrc(it)).sort((a, b) => Number(a.trend === 'awaiting') - Number(b.trend === 'awaiting') || (tot(b) ?? -1) - (tot(a) ?? -1)), shown = f.top ? ranked.slice(0, f.top) : ranked;
  const facets = all.length || P ? `<div class="cb-facets">${pers}${tops}${group(tx('Category', '類別'), chip('cat', null, tx('All', '全部'), all.filter(it => inSrc(it)).length) + Object.keys(CAT).filter(c => all.some(it => it.category === c)).map(c => chip('cat', c, CAT[c], all.filter(it => it.category === c && inSrc(it)).length)).join(''))}${group(tx('Source', '來源'), chip('src', null, tx('All', '全部'), all.filter(inCat).length) + [['cs', tx('CS', '客服')], ['store', tx('Store reviews', '商店評論')]].map(([v, l]) => chip('src', v, l, all.filter(it => inCat(it) && inSrc(it, v)).length)).join(''))}</div>` : '';
  const inc = C.incidents.length && !P ? `<div class="sg"><h4>${tx('Raised by CS, tied to no version', '客服提報、未歸於特定版本')} <span class="meta">${num(C.incidents.length)}</span></h4><ul class="kbl">${C.incidents.map(i => item(i)).join('')}</ul></div>` : '';
  const rank = all.length || P ? `<div class="sg"><h4>${tx('Ranking', '排名')} <span class="meta">${shown.length < ranked.length ? tx(`${num(shown.length)} of ${num(ranked.length)}`, `${num(ranked.length)} 項中的 ${num(shown.length)} 項`) : num(ranked.length)}</span></h4>${facets}${perNote}${shown.length ? `<ol class="kbl">${shown.map((it, i) => (P ? sumItem : item)(it, i + 1)).join('')}</ol>` : `<p class="cnone">${tx('No concern matches these chips.', '沒有符合篩選的項目。')}</p>`}</div>` : '';
  // the suggestion sheet: requests counted per week by the support team, ranked apart from the problems
  const S = C.suggestions, by = { cumulative: [tx('Cumulative', '累計'), 'cumulative'], w12: [tx('Last 12 weeks', '近 12 週'), 'w12'], w4: [tx('Last 4 weeks', '近 4 週'), 'w4'], week: [tx('Newest week', '最新一週'), 'week'] };
  const sugRows = !S ? [] : S.rows.filter(r => (r[by[f.sug][1]] ?? 0) > 0).sort((a, b) => b[by[f.sug][1]] - a[by[f.sug][1]] || (b.cumulative ?? 0) - (a.cumulative ?? 0)), sugShown = f.top ? sugRows.slice(0, f.top) : sugRows;
  const sug = !S ? '' : `<div class="sg"><h4>${tx('Feature requests', '功能建議')} <span class="meta">${shown.length || !all.length ? (sugShown.length < sugRows.length ? tx(`${num(sugShown.length)} of ${num(sugRows.length)}`, `${num(sugRows.length)} 項中的 ${num(sugShown.length)} 項`) : num(sugRows.length)) : ''}</span></h4>
    <p class="sgn">${S.read_at ? tx(`From the support team's suggestion sheet, weekly counts up to ${wk(S.latest_week)}, read ${cbWhen(S.read_at)}.`, `取自客服團隊的建議表，每週數字至 ${wk(S.latest_week)}，${cbWhen(S.read_at)} 讀取。`) : tx('The suggestion sheet is not read yet (node scripts/cs.ts <product> sheet).', '尚未讀取建議表（node scripts/cs.ts <product> sheet）。')}${S.stale && S.read_at ? ` <span class="cb-warn">${tx('Over a week old.', '已超過一週。')}</span>` : ''}${S.url ? ` <a class="cb-link" href="${cbEsc(S.url)}" target="_blank" rel="noopener">${tx('Open the sheet', '開啟建議表')}</a>` : ''}</p>
    <div class="cb-facets">${all.length || P ? '' : tops}${group(tx('Rank by', '排序依據'), Object.keys(by).map(k => chip('sug', k, by[k][0])).join(''))}</div>
    ${sugShown.length ? `<div class="cb-scroll" tabindex="0" role="region" aria-label="${cbEsc(tx('Feature requests', '功能建議'))}"><table class="qt rpt"><thead><tr><th scope="col" class="n">#</th><th scope="col">${tx('Request', '建議')}</th><th scope="col" class="n">${by[f.sug][0]}</th>${f.sug === 'cumulative' ? '' : `<th scope="col" class="n">${by.cumulative[0]}</th>`}<th scope="col">${tx('Status', '狀態')}</th><th scope="col">${tx('Est. release', '預計發布')}</th><th scope="col">eBug</th></tr></thead><tbody>${sugShown.map((r, i) => `<tr><td class="n">${i + 1}</td><td class="sd">${cbEsc(r.title)}</td><td class="n">${num(r[by[f.sug][1]])}</td>${f.sug === 'cumulative' ? '' : `<td class="n">${r.cumulative == null ? dash : num(r.cumulative)}</td>`}<td>${r.status ? cbEsc(r.status) : dash}</td><td>${r.est ? cbEsc(r.est) : dash}</td><td>${r.ebug ? ebug(r.ebug) : dash}</td></tr>`).join('')}</tbody></table></div>` : `<p class="cnone">${tx('No request was counted in these weeks.', '這段期間沒有計入任何建議。')}</p>`}</div>`;
  const top = inc || rank || sug ? `<div class="resc"><h3>${tx('Top customer concerns', '客戶最關注的問題')}</h3><p class="fx">${tx('What customers raise whatever the version, from the newest weekly report: the report names no version for these, so none is given one here.', '不分版本、客戶最常提出的問題，取自最新的每週報告：報告未指明版本，因此這裡也不歸於任何版本。')}</p>${inc}${rank}${sug}</div>` : '';
  return after + top;
}
// what QA filed on a release after its GM day, by the kind of work it came from, and the day when it was one batch
const qaSay = r => { const k = r.qa_kinds, parts = [[k.explore, tx('exploration testing', '探索測試')], [k.content, tx('server content (CMS)', '伺服器內容（CMS）')], [k.other, tx('other testing', '其他測試')]].filter(([n]) => n).map(([n, l]) => tx(`${num(n)} from ${l}`, `${l} ${num(n)} 張`));
  return `${parts.join(tx(', ', '、'))}${r.qa_batch ? tx(`; ${num(r.qa_batch.n)} of the ${num(r.qa)} filed on one day, ${liveDay(r.qa_batch.day)}`, `；其中 ${num(r.qa_batch.n)} 張在 ${liveDay(r.qa_batch.day)} 同一天開立`) : ''}`; };
// Keep the next GM apart from the comparison. A link to an older release also opens the longer list.
function releaseRows(Q, state) {
  const released = (Q.rows ?? []).filter(r => r.released), index = released.findIndex(r => r.version === state.version);
  const rows = state.all || index >= 7 ? released : released.slice(0, 7);
  return { rows, active: released[index] ?? rows[0], count: released.length };
}
function criticalBar(r, scale) {
  const n = r.escapes_s12, fixed = r.crit_hotfix + r.crit_later;
  if (!n) return '';
  const label = tx(`${num(r.crit_open)} unfixed, ${num(fixed)} with a recorded fix, ${num(r.crit_unsaid)} with no fix version`,
    `尚未修正 ${num(r.crit_open)}，有修正紀錄 ${num(fixed)}，未註明修正版本 ${num(r.crit_unsaid)}`);
  return `<span class="rel-bar" role="img" aria-label="${cbEsc(label)}" style="width:${100 * n / scale}%">${[['unfixed', r.crit_open], ['fixed', fixed], ['unknown', r.crit_unsaid]]
    .map(([cls, count]) => `<i class="rel-${cls}" style="width:${100 * count / n}%"></i>`).join('')}</span>`;
}
function criticalKey(r) {
  const bit = (cls, n, label) => `<span><i class="rel-${cls}" aria-hidden="true"></i>${r ? num(n) + ' ' : ''}${label}</span>`;
  return `<div class="rel-key cb-cluster">${bit('unfixed', r?.crit_open, tx('Unfixed', '尚未修正'))}${bit('fixed', r && r.crit_hotfix + r.crit_later, tx('Fix recorded', '有修正紀錄'))}${bit('unknown', r?.crit_unsaid, tx('Fix version unknown', '修正版本未知'))}${r ? '' : `<span>${tx('– No data', '– 無資料')}</span>`}</div>`;
}
function releaseSupport(C, r, v) {
  if (!C?.reports.length) return '';
  const { counts, together, TREND, period } = csLabels(C), reports = C.reports.filter(rep => rep.latest);
  const heading = tx('Weekly CS report', '客服週報'), latest = reports.length === 1 ? reports[0].latest : null;
  const missing = !reports.length ? tx('No weekly report read yet.', '尚未讀取客服週報。')
    : reports.every(rep => rep.latest.period.to < r.gm) ? tx('The reporting period ended before this GM.', '報告的統計期間在此版本 GM 前結束。')
    : tx('No issues linked to this version in the available reports.', '現有報告未將問題歸於此版本。');
  const issues = (v?.issues ?? []).slice(0, 2).map(it => {
    const rep = C.reports.find(x => x.id === it.report), trend = TREND[it.trend];
    const facts = [wk(it.week), ...counts(it.counts, it.unit), it.combined ? together(rep, it.own) : '',
      it.under ? tx(`Details under ${it.under}`, `詳見 ${it.under}`) : '', it.fix?.with_users === false ? tx('Fix not with users', '修正未送達') : ''];
    return `<li class="kb"><div class="kt"><span class="t">${tt(it.title)}</span>${metaLine('', facts.map(cbEsc), 'span', 'ks')}</div>${trend ? `<span class="badge ${trend[0]}">${trend[1]}</span>` : ''}</li>`;
  }).join('');
  return `<div><div class="cb-cluster rel-header"><h4>${heading}</h4>${latest ? `<span class="meta">${period(latest.period)}</span>` : ''}</div>
    ${issues ? `<ul class="kbl">${issues}</ul><div class="rel-links"><a class="cb-link" data-csv="${cbEsc(r.version)}" href="#csv-${cbEsc(r.version)}">${tx(`CS issue details (${num(v.issues.length)})`, `客服問題明細（${num(v.issues.length)}）`)}</a></div>` : `<p class="fx">${missing}</p>`}</div>`;
}
function releasePanel(Q, state) {
  const { rows, active: r, count } = releaseRows(Q, state);
  if (!r) return `<p class="cnone">${tx('No released versions on the roadmap yet.', '路線圖尚無已發布版本。')}</p>`;
  const csN = new Map((Q.cs?.versions ?? []).map(v => [v.version, v]));
  const brief = state.brief && r.version === state.version, version = cbEsc(r.version);
  const detail = state.detail || (brief && r.crit_open ? 'unfixed' : 'reports');
  const more = count > rows.length ? `<button type="button" class="ghost" data-qall>${tx(`Show all ${num(count)} releases`, `顯示全部 ${num(count)} 個已發布版本`)}</button>` : '';
  const limit = Math.max(1, ...rows.map(x => x.escapes_s12));
  const p1 = v => v == null ? dash : `${v.toFixed(1)}%`, p2 = v => v == null ? dash : `${v.toFixed(2)}%`;
  const LIGHT = { green: ['go', tx('All met', '全部達標')], amber: ['amber', tx('Pending', '待判定')], red: ['fail', tx('Missed', '未達標')], none: ['', tx('Not released', '尚未發布')] };
  const KPI = {
    escapes_s12: c => tx(`${c.value ?? '–'} S1+S2 escapes (limit ${c.limit})`, `外漏 S1+S2 共 ${c.value ?? '–'} 張（上限 ${c.limit} 張）`),
    crash_vs_previous: c => c.value == null ? tx('No D+7 crash-free reading yet', '尚無前 7 天無當機使用者占比')
      : c.limit == null ? tx('No earlier D+7 reading for comparison', '沒有較早的 D+7 數據可供比較')
      : tx(`Crash-free users at D+7 reached ${p2(c.value)} (previously ${p2(c.limit)})`, `前 7 天無當機使用者占比為 ${p2(c.value)}（前次 ${p2(c.limit)}）`),
    dre: c => `DRE ${c.value == null ? '–' : c.value + '%'} (≥ ${c.limit}%)`,
    crash_free: c => tx(`Crash-free users at D+7 ${c.value == null ? '–' : p2(c.value)} (≥ ${c.limit}%)`, `前 7 天無當機使用者占比 ${c.value == null ? '–' : p2(c.value)}（≥ ${c.limit}%）`)
  };
  const mark = m => m === true ? '✓' : m === false ? '✕' : '…';
  const light = (r, extra = '') => `<span class="badge${extra}${LIGHT[r.light][0] ? ` ${LIGHT[r.light][0]}` : ''}" title="${cbEsc(r.checks.map(c => `${mark(c.met)} ${KPI[c.kpi](c)}`).join('\n'))}">${LIGHT[r.light][1]}</span>`;
  const whoSay = r => tx(`Found by: customer service ${num(r.cs)}, forum ${num(r.forum)}, QA ${num(r.qa)}`, `由誰發現：客服 ${num(r.cs)}、論壇 ${num(r.forum)}、QA ${num(r.qa)}`);
  const pick = x => {
    const v = cbEsc(x.version), date = cbEsc(liveDay(x.gm)), label = brief ? tx(`Show ${v}`, `查看 ${v}`) : tx(`Open release brief for ${v}`, `開啟 ${v} 的版本摘要`);
    return `<button type="button" class="rv-pick" data-release="${v}" aria-label="${cbEsc(label)} (GM ${date}, KPI ${LIGHT[x.light][1]})"${x === r ? ' aria-current="true"' : ''}>
      <span><span class="rv-id">${v}</span>${brief ? `<small>GM ${date}</small>` : ''}</span>
      ${brief ? light(x) : `<small class="rv-date">${date}</small>${light(x, ' rv-phone')}`}</button>`;
  };
  const checkList = `<div class="rel-checks"><strong>${Q.kpi_set ? tx('KPI checks', 'KPI 檢核') : tx('Default KPI checks', '預設 KPI 檢核')}</strong><ul>${r.checks.map(c => {
    const [cls, status] = c.met == null ? ['rel-wait', tx('Pending', '待判定')] : c.met ? ['rel-ok', tx('Met', '達標')] : ['rel-risk', tx('Missed', '未達標')];
    return `<li><b class="${cls}">${status}</b> ${cbEsc(KPI[c.kpi](c))}</li>`;
  }).join('')}</ul></div>`;
  const name = `<div class="cb-cluster rel-name"><h3>${version}</h3>${light(r)}<span class="meta">GM ${liveDay(r.gm)}</span></div>`;
  const critical = tx('S1+S2 escaped', '外漏 S1+S2'), unfixed = tx('Unfixed S1+S2', '未修正 S1+S2'), total = tx('Escaped', '外漏'), crash = tx('Crash-free D+7', '無當機 D+7');
  const headline = [[total, num(r.escaped)], [critical, num(r.escapes_s12)], [unfixed, num(r.crit_open)], ['DRE', p1(r.dre)]];
  const fixes = [[tx('Unfixed', '尚未修正'), num(r.crit_open)], [tx('Fixed by hotfix', 'Hotfix 修正'), num(r.crit_hotfix)],
    [tx('Fixed later', '後續版本修正'), num(r.crit_later)], [tx('Fix version unknown', '修正版本未知'), num(r.crit_unsaid)]];
  const facts = (pairs, cls) => `<dl class="rel-facts ${cls}">${pairs.map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>`;
  const link = r.escapes.some(b => b.counted) || (Q.can_set ?? D.local) ? `<div class="rel-links"><a class="cb-link" href="#esc-${version}" data-rel-esc="${version}">${r.escaped ? tx(`All escaped bugs (${num(r.escaped)})`, `全部外漏問題（${num(r.escaped)}）`) : tx('Add an escaped bug', '加入外漏問題')}</a></div>` : '';
  function breakdown() {
    const found = [`QA ${num(r.qa)}`, tx(`Customer service ${num(r.cs)}`, `客服 ${num(r.cs)}`), tx(`Forum ${num(r.forum)}`, `論壇 ${num(r.forum)}`)];
    const summary = r.summary ? `<p class="fx"><b>${tx('What users reported', '使用者回報')}</b> ${tt(r.summary)}${r.summary.newer ? ` <span class="cb-warn">${tx(`${num(r.summary.newer)} newer reports`, `另有 ${num(r.summary.newer)} 張新回報`)}</span>` : ''}</p>` : '';
    return `<div class="rel-duo"><div><h4>${tx(`${num(r.escaped)} escaped eBug${r.escaped === 1 ? '' : 's'}`, `${num(r.escaped)} 張外漏 eBug`)}</h4>
      ${metaLine('', found, 'div', 'fx')}${r.qa ? `<p class="fx">QA — ${cbEsc(qaSay(r))}</p>` : ''}
      <div class="rel-fixes"><h4>${tx(`${num(r.escapes_s12)} critical (S1+S2)`, `其中 ${num(r.escapes_s12)} 張為 S1+S2`)}</h4>${r.escapes_s12 ? facts(fixes, '') : ''}</div>${link}</div>
      ${releaseSupport(Q.cs, r, csN.get(r.version))}</div>${summary}`;
  }
  function unresolved() {
    const bugs = r.escapes.filter(b => b.counted && b.severity != null && b.severity <= 2 && b.fix === 'open');
    const item = b => {
      const text = b.short.replace(/^[A-Za-z]{2,5}-[A-Za-z]\s+\d+(?:\.\d+)+\s+-\s+/, '');
      const code = `<a class="cb-link mono" href="https://ecl.cyberlink.com/IF3/ebug/BPM/FormView/${encodeURIComponent(b.code)}" target="_blank" rel="noopener">${cbEsc(b.code)} ↗</a>`;
      return `<li class="kb"><div class="kt"><span class="t">${cbEsc(text || b.code)}</span>${metaLine('', [`S${b.severity}`, code, SRC()[b.source]], 'span', 'ks')}</div>
        <span class="badge amber">${cbEsc(b.status || tx('Unfixed', '尚未修正'))}</span></li>`;
    };
    return (bugs.length ? `<ul class="kbl">${bugs.map(item).join('')}</ul>` : `<p class="fx">${tx('No unfixed S1 or S2 escapes in this snapshot.', '本次快照沒有尚未修正的 S1 或 S2 外漏問題。')}</p>`) + link;
  }
  function metrics() {
    const pairs = [[tx('Found before GM', 'GM 前發現'), num(r.before)], ...headline, ...fixes.slice(1), [crash, p2(r.d7)], [tx('Crash-free D+30', '無當機 D+30'), p2(r.d30)],
      [tx('S1+S2 share of all bugs', '所有問題中 S1+S2 占比'), p1(r.s12_share)], [tx('Found by an agent', 'AI 發現占比'), p1(r.ai_share)],
      [tx('Hotfix versions', 'Hotfix 版本'), r.hotfixes.length ? cbEsc(r.hotfixes.join(', ')) : tx('None listed', '未列出')],
      [tx('CS issues', '客服問題'), csN.has(r.version) ? num(csN.get(r.version).issues.length) : dash]];
    return facts(pairs, 'rel-metrics') + (brief ? '' : checkList) + link;
  }
  const options = [['reports', brief ? tx('Reports', '回報') : tx('Breakdown', '摘要')], ['unfixed', tx(`Unfixed S1+S2 (${num(r.crit_open)})`, `未修正 S1+S2（${num(r.crit_open)}）`)], ['metrics', tx('All metrics', '全部指標')]];
  const details = `<div class="rel-head cb-cluster">${brief ? '' : name}<div class="rel-options" role="group" aria-label="${tx('Release details', '版本明細')}">
    ${options.map(([id, label]) => `<button type="button" data-rel-detail="${id}" aria-pressed="${detail === id}" aria-controls="rel-body">${label}</button>`).join('')}</div></div>
    <div class="rel-body" id="rel-body" aria-live="polite">${detail === 'metrics' ? metrics() : detail === 'unfixed' ? unresolved() : breakdown()}</div>`;
  if (brief) {
    const stats = headline.map(([label, value], i) => `<div class="kpi"><span class="kl">${label}</span><span class="kv${i === 2 && r.crit_open ? ' rel-risk' : ''}">${value}</span></div>`).join('');
    return `<div class="cb-cluster"><button type="button" class="ghost" data-rel-back>‹ ${tx('Compare releases', '比較版本')}</button><b>${tx('Release brief', '版本摘要')}</b></div>
      <article class="card rel-panel rel-brief"><div class="rel-rail" role="group" aria-label="${tx('Versions', '版本')}">${rows.map(pick).join('')}${more}</div>
      <div class="rel-info"><div class="cb-cluster rel-header">${name}<span class="meta">${crash} ${p2(r.d7)}</span></div><div class="rel-stats">${stats}</div>
      ${r.escapes_s12 ? criticalBar(r, r.escapes_s12) + criticalKey(r) : ''}${checkList}${details}</div></article>`;
  }
  const th = (cls, label, tip) => `<th class="rv-${cls}" scope="col" title="${cbEsc(tip)}">${label}</th>`;
  const heads = [
    th('version', tx('Version', '版本') + '<span class="rv-wide"> / GM</span>', tx('Select a version to open its release brief', '選擇版本以開啟摘要')),
    th('light', 'KPI', tx('Status against the release thresholds', '是否達到版本品質門檻')),
    th('total', total, tx('Every bug found after GM by customer service, the forum or QA', 'GM 後由客服、論壇或 QA 發現的所有問題')),
    th('bar', tx('Critical <span class="rv-wide">escapes </span>(S1+S2)', '外漏 S1+S2'), tx('S1 and S2 escaped bugs, grouped by fix status', '依修正狀態分組的 S1、S2 外漏問題')),
    th('open', tx('Unfixed<br>S1+S2', '未修正<br>S1+S2'), tx('Critical escaped bugs still awaiting a fix', '仍待修正的重大外漏問題')),
    th('dre', 'DRE', tx('Found before GM ÷ (found before GM + escaped)', 'GM 前發現 ÷（GM 前發現＋外漏）')),
    th('crash', tx('Crash-free<br>D+7', '無當機<br>D+7'), tx('Users without a crash over the first seven days', '前七天無當機使用者占比')),
    Q.cs ? th('cs', tx('CS<br>issues', '客服<br>問題'), tx('Weekly CS issues tied to this version, separate from escaped eBugs', '週報歸於此版的客服問題，與外漏 eBug 分開計算')) : ''
  ].join('');
  const tr = x => {
    const v = cbEsc(x.version), issue = csN.get(x.version);
    const support = issue ? `<a class="cb-link" href="#csv-${v}" data-csv="${v}" title="${cbEsc(tx(`${issue.critical} raised by CS`, `客服提報 ${issue.critical} 項`))}">${num(issue.issues.length)}</a>` : dash;
    return `<tr id="release-${v}"${x === r ? ' class="chosen"' : ''}>
      <th scope="row" class="rv-version">${pick(x)}</th><td class="rv-light">${light(x)}</td><td class="rv-total" title="${cbEsc(whoSay(x))}">${num(x.escaped)}</td>
      <td class="rv-bar"><div class="rel-parts">${num(x.escapes_s12)}${criticalBar(x, limit)}</div></td><td class="rv-open${x.crit_open ? ' rel-risk' : ''}">${num(x.crit_open)}</td>
      <td class="rv-dre">${p1(x.dre)}</td><td class="rv-crash">${p2(x.d7)}</td>${Q.cs ? `<td class="rv-cs${issue?.critical ? ' rel-risk' : ''}">${support}</td>` : ''}</tr>`;
  };
  return `<div class="card"><table class="rlt" aria-label="${tx('Compare releases', '比較版本')}"><thead><tr>${heads}</tr></thead><tbody>${rows.map(tr).join('')}</tbody></table>
    <div class="rel-foot cb-cluster">${criticalKey()}${more}</div></div><article class="card rel-panel"><div class="rel-info">${details}</div></article>`;
}
function relHtml(Q, where, state) {
  const cs = csHtml(Q.cs, (Q.rows ?? []).filter(r => r.released).map(r => r.version));
  const upcoming = Q.rows?.find(r => !r.released);
  const next = upcoming ? `<span class="rel-next"><span class="cb-meta"><span>${tx('Next GM', '下個 GM')} <b>${cbEsc(upcoming.version)}</b></span><span>${liveDay(upcoming.gm)}</span>${upcoming.before ? `<span>${tx(`${num(upcoming.before)} found before GM`, `GM 前發現 ${num(upcoming.before)} 張`)}</span>` : ''}</span></span>` : '';
  const head = meta => `<section class="rel"><div class="sec"><h2>${tx('Released versions', '已發布版本')}</h2><span class="meta cb-meta">${meta}</span>${next}</div>`;
  if (!Q.ecl_product) return `${head('')}<div class="card vcard"><p class="cnone">${cs ? tx(`No eBugs are read for ${where}: it has no eCL product name (product.json › ${VIEW.plat} › ecl_product). Only what customer support reported is shown.`, `${where} 未讀取 eBug：尚未設定 eCL 產品名稱（product.json › ${VIEW.plat} › ecl_product）。僅顯示客服回報的內容。`) : tx(`${where} has no eCL product name yet (product.json › ${VIEW.plat} › ecl_product), so its eBugs cannot be read.`, `${where} 尚未設定 eCL 產品名稱（product.json › ${VIEW.plat} › ecl_product），無法讀取其 eBug。`)}</p>${cs}</div></section>`;
  if (!Q.read?.at) return `${head(`<span>${cbEsc(Q.ecl_product)}</span>`)}<div class="card vcard"><p class="cnone">${Q.read?.error ? tx(`eCL was not read: ${cbEsc(Q.read.error)}`, `未能讀取 eCL：${cbEsc(Q.read.error)}`) : tx('The bugs are not read from eCL yet. The pages server reads them with the Monday 08:00 snapshot.', '尚未從 eCL 讀取問題。頁面伺服器於每週一 08:00 的快照一併讀取。')}</p>${cs}</div></section>`;
  const { rows } = releaseRows(Q, state), K = Q.kpi, mayset = Q.can_set ?? D.local;
  // What escaped each released version (user, 2026-12-16; one list whoever found it, 2026-12-22): the written summary, the counts, chips that filter the list by source and by fix, then one row per
  // bug, the title first and under it the four things a person can say about it. The menus sit under the title, never
  // in a wide table's last columns (they were scrolled out of sight there). Anyone who reached the page may set them,
  // like a To do comment, except on the hub, which saves nothing (`can_set`).
  const o = (v, label, cur) => `<option value="${cbEsc(v)}"${cur === v ? ' selected' : ''}>${cbEsc(label)}</option>`, can = mayset ? '' : ' disabled', S = SRC(), F = FIX();
  const pick = (b, f, label, opts, cur, off = '') => `<label class="el"><span>${label}</span><select class="esel" data-esc="${cbEsc(b.code)}" data-f="${f}"${can || off}>${opts.map(([v, l]) => o(v, l, cur)).join('')}</select></label>`;
  const fixAuto = b => b.fix_auto ? `${F[b.fix]}${b.fix_version ? ` (${b.fix_version})` : ''}` : tx('not said', '未標示');
  const item = b => { const t = b.tag ?? {}, fixTag = b.source !== 'none' ? `<span class="badge${b.fix === 'open' ? ' amber' : b.fix ? ' go' : ''}">${cbEsc(F[b.fix])}${b.fix_version ? ` · ${cbEsc(b.fix_version)}` : ''}</span>` : '';
    return `<li class="kb${b.source === 'none' ? ' off' : ''}"><div class="kt">${b.missing ? `<span class="t">${tx('Not among the bugs read from eCL (older than the read, or another product\'s)', '不在已從 eCL 讀取的問題中（早於讀取範圍，或屬其他產品）')}</span>` : `<span class="t">${cbEsc(b.short.replace(/^[A-Za-z]{2,5}-[A-Za-z]\s+\d+(?:\.\d+)+\s+-\s+/, ''))}</span>`}
      <span class="ks cb-meta"><span><a class="cb-link mono" href="https://ecl.cyberlink.com/IF3/ebug/BPM/FormView/${encodeURIComponent(b.code)}" target="_blank" rel="noopener">${cbEsc(b.code)}</a></span>${b.severity ? `<span>S${b.severity}</span>` : ''}${b.status ? `<span>${cbEsc(b.status)}</span>` : ''}${b.created ? `<span>${tx(`filed ${liveDay(b.created)}`, `${liveDay(b.created)} 開立`)}</span>` : ''}${b.reported ? `<span title="${cbEsc(tx('From its CS ticket number: a ticket with a higher number was already filed by then', '依客服單號推算：當天已有號碼更大的單開立'))}">${tx(`reported by ${liveDay(b.reported)}`, `${liveDay(b.reported)} 前已回報`)}</span>` : ''}${b.added ? `<span>${tx('added by hand', '手動加入')}</span>` : ''}${t.by && t.by !== 'Dashboard' ? `<span>${tx(`set by ${cbEsc(t.by)}`, `由 ${cbEsc(t.by)} 標示`)}</span>` : ''}</span>
      <div class="ef">${pick(b, 'source', tx('Came from', '來源'), [['', b.source_auto ? tx(`From eCL: ${S[b.source_auto]}`, `依 eCL：${S[b.source_auto]}`) : tx('Not said yet', '尚未標示')], ...['cs', 'forum', 'qa', 'none'].map(v => [v, S[v]])], t.source ?? '')}${pick(b, 'fix', tx('Fix went into', '修正版本'), [['', tx(`From eCL: ${fixAuto(b)}`, `依 eCL：${fixAuto(b)}`)], ...['hotfix', 'later', 'open'].map(v => [v, F[v]])], t.fix ?? '')}${pick(b, 'reason', tx('Why it was missed', '外漏原因'), REASONS(), t.reason ?? '')}${pick(b, 'table', tx('Table that should have caught it', '應涵蓋的測試表'), [['', tx('None named', '未指定')], ...Q.tables.map(tb => [tb, `${tb.split('/')[1]}${tb === b.suggest ? tx(' (its title names it)', '（標題提及）') : ''}`])], t.table ?? '', t.reason ? '' : ' disabled')}${b.added && mayset ? `<button type="button" class="ghost" data-edel="${cbEsc(b.code)}">${tx('Take off the list', '從清單移除')}</button>` : ''}</div></div>
      <span class="ebd"><span class="badge${b.source === 'none' ? '' : b.source === 'qa' ? '' : ' blue'}">${cbEsc(b.source === 'forum' ? tx('Forum', '論壇') : b.source === 'qa' ? 'QA' : S[b.source])}</span>${fixTag}</span></li>`; };
  const esc = rows.filter(r => r.released && (r.escapes.length || mayset)).map(r => { const f = ESC_F[r.version] ?? {}, all = r.escapes.filter(b => b.counted), inSrc = b => !f.src || b.source === f.src, inFix = b => f.fix == null || b.fix === f.fix;
    const chip = (dim, v, label, n, tip = '') => `<button type="button" class="cb-chip" data-ef="${cbEsc(r.version)}" data-d="${dim}" data-v="${v ?? '*'}" aria-pressed="${(f[dim] ?? null) === v}"${tip ? ` title="${cbEsc(tip)}"` : ''}>${label} <b>${num(n)}</b></button>`;
    const facets = all.length > 1 ? `<div class="cb-facets"><div class="cb-facet" role="group" aria-label="${cbEsc(tx('Came from', '來源'))}"><span class="cb-facet-l">${tx('Came from', '來源')}</span><div class="cb-cluster">${chip('src', null, tx('All', '全部'), all.filter(inFix).length)}${['cs', 'forum', 'qa'].map(v => chip('src', v, v === 'forum' ? tx('Forum', '論壇') : S[v], all.filter(b => b.source === v && inFix(b)).length, S[v])).join('')}</div></div>
      <div class="cb-facet" role="group" aria-label="${cbEsc(tx('Fix', '修正'))}"><span class="cb-facet-l">${tx('Fix', '修正')}</span><div class="cb-cluster">${chip('fix', null, tx('All', '全部'), all.filter(inSrc).length)}${['hotfix', 'later', 'open', ''].map(v => chip('fix', v, F[v], all.filter(b => b.fix === v && inSrc(b)).length)).join('')}</div></div></div>` : '';
    const list = all.filter(b => inSrc(b) && inFix(b)), said = all.filter(b => b.tag?.reason).length, out = r.escapes.filter(b => b.source === 'none');
    const crit = !all.length ? tx('No bug has been filed on this version after its GM, as far as eCL shows.', '就 eCL 所見，此版本 GM 後尚無問題。')
      : `${r.escapes_s12 ? tx(`Critical (S1+S2): ${num(r.escapes_s12)}. Fixed by a hotfix ${num(r.crit_hotfix)}, in a later version ${num(r.crit_later)}, not fixed yet ${num(r.crit_open)}${r.crit_unsaid ? `, fix not said ${num(r.crit_unsaid)}` : ''}.`, `Critical（S1+S2）：${num(r.escapes_s12)} 張。Hotfix 修掉 ${num(r.crit_hotfix)}，後續版本解掉 ${num(r.crit_later)}，尚未修正 ${num(r.crit_open)}${r.crit_unsaid ? `，未標示修正版本 ${num(r.crit_unsaid)}` : ''}。`) : tx('None is critical (S1+S2).', '沒有 critical（S1+S2）問題。')} ${tx(`${num(said)} of ${num(all.length)} have a reason for being missed.`, `${num(all.length)} 張中 ${num(said)} 張已標示外漏原因。`)}`;
    const sum = r.summary ? `<p class="esay"><b>${tx('What users reported:', '使用者回報：')}</b> ${cbEsc(r.summary[L] || r.summary.en)}${r.summary.newer ? ` <span class="cb-warn">${tx(`${num(r.summary.newer)} reported since this was written.`, `此摘要寫成後又有 ${num(r.summary.newer)} 張回報。`)}</span>` : ''}</p>` : '';
    const add = mayset ? `<form class="eadd" data-eadd="${cbEsc(r.version)}"><label class="el"><span>${tx(`Add a bug that escaped ${cbEsc(r.version)}`, `加入 ${cbEsc(r.version)} 的外漏問題`)}</span><input name="code" required autocomplete="off" spellcheck="false" placeholder="${cbEsc(tx('eBug code', 'eBug 編號'))}" pattern="[A-Za-z0-9\\-]{6,40}"></label><label class="el"><span>${tx('Came from', '來源')}</span><select class="esel" name="source">${['cs', 'forum', 'qa'].map(v => o(v, S[v], 'forum')).join('')}</select></label><button type="submit" class="ghost">${tx('Add', '加入')}</button></form>` : '';
    const sub = (key, label, note, l) => l.length ? `<details class="st rpl" data-k="${key}-${cbEsc(r.version)}"><summary>${label}</summary><div class="ebox">${note ? `<p class="esum">${note}</p>` : ''}<ul class="kbl">${l.map(item).join('')}</ul></div></details>` : '';
    return `<div class="ever"><h4>${cbEsc(r.version)} <span class="meta">${all.length ? tx(`${num(all.length)} escaped: CS ${num(r.cs)}, forum ${num(r.forum)}, QA ${num(r.qa)}`, `外漏 ${num(all.length)} 張：客服 ${num(r.cs)}、論壇 ${num(r.forum)}、QA ${num(r.qa)}`) : tx('nothing escaped', '沒有外漏')}</span></h4>${sum}<p class="esum">${crit}${r.qa ? ` ${tx(`QA's: ${qaSay(r)}.`, `QA 發現的：${qaSay(r)}。`)}` : ''}</p>
      ${all.length || add ? `<details class="st rpl" id="esc-${cbEsc(r.version)}" data-k="esc-${cbEsc(r.version)}"><summary>${all.length ? tx(`Escaped bugs (${num(all.length)})`, `外漏問題（${num(all.length)} 張）`) : tx('Add an escaped bug', '加入外漏問題')}</summary><div class="ebox">${facets}${list.length ? `<ul class="kbl">${list.map(item).join('')}</ul>` : all.length ? `<p class="cnone">${tx('No bug matches these chips.', '沒有符合篩選的問題。')}</p>` : ''}${add}</div></details>` : ''}
      ${sub('out', tx(`Left out: ${num(out.length)}`, `不列入：${num(out.length)} 張`), '', out)}</div>`; }).join('');
  // the open bugs on each Monday, rebuilt from create and close times
  const day = d => new Date(`${d}T00:00:00Z`).getTime() / 864e5;
  const trend = Q.trend.length > 1 ? lineChart('q-open', tx('Open bugs by create and close time, per week', '依開立與結案時間回推的未結問題，每週'),
    [{ name: tx('All open', '全部未結'), cls: 's1', pts: Q.trend.map(t => ({ x: day(t.monday), y: t.open })) }, { name: 'S1+S2', cls: 's2', pts: Q.trend.map(t => ({ x: day(t.monday), y: t.s12 })) }],
    x => x == null ? tx('Week of', '週（週一）') : liveDay(new Date(x * 864e5).toISOString().slice(0, 10)), { kind: 'count', note: tx('Every bug open on that Monday by its create and close times, whatever its status was then: eCL keeps no status history, so this is not the eBug report\'s count (which leaves out bugs fixed and waiting for QA, and bugs new in the version).', '依開立與結案時間計算該週一仍未結的所有問題，不論當時狀態：eCL 不保留狀態歷史，故與 eBug 報告的數字不同（報告不含已修正待驗證與目前版本的新問題）。') }) : '';
  const kpiLine = [tx(`S1+S2 escaped: at most ${K.escapes_s12_max}`, `外漏 S1+S2：至多 ${K.escapes_s12_max}`), ...(K.crash_not_below_previous ? [tx('crash-free users over the first 7 days: not below the version before', '前 7 天無當機使用者：不低於前一版')] : []), ...(K.dre_min != null ? [`DRE ≥ ${K.dre_min}%`] : []), ...(K.crash_free_min != null ? [tx(`crash-free users ≥ ${K.crash_free_min}%`, `無當機使用者 ≥ ${K.crash_free_min}%`)] : [])];
  const notes = [
    `<b>${tx('KPI thresholds', 'KPI 門檻')}</b> ${kpiLine.map(cbEsc).join('; ')}. ${Q.kpi_set ? '' : tx(`These are the review's two examples, used until the team sets its own (product.json › ${VIEW.plat} › kpi).`, `此為建議文件的兩個範例，待團隊自訂（product.json › ${VIEW.plat} › kpi）。`)} ${tx('A light is red when a threshold is missed, amber when none is missed but one cannot be judged yet, green when all are met; hover it for each check.', '任一門檻未達為紅燈；無未達但尚有無法判定者為黃燈；全部達標為綠燈。滑鼠移至燈號可看各項。')}`,
    tx('<b>Found before GM</b> bugs whose title names the version, filed up to its GM day, or later but fixed in a build of that same version.', '<b>GM 前發現</b> 標題為該版本、在 GM 日（含）以前開立的問題；之後開立但修正進了同一版 build 的也算在內。'),
    tx('<b>Escaped</b> every bug found on a version after its GM, whoever found it: customer service (a [CS] project or a CS mark in the title), the forum ([Forum] in the title, or 「Came from」 set here, because eCL has no mark for it), or QA (filed on the version after its GM day). A user\'s report counts for the version the customer was on, as eCL keeps it, else the version that was out when the ticket was opened. A testing round after the release raises this number too: hover it, or open the version below, to see who found them.', '<b>外漏</b> 在該版本 GM 之後發現的所有問題，不論由誰發現：客服（[CS] 專案，或標題有 CS 標記）、論壇（標題有 [Forum]，或在此將「來源」設為論壇，因為 eCL 沒有論壇標記），或 QA（GM 日之後在該版本開立）。使用者的回報以 eCL 記錄的客戶使用版本計，沒有記錄時計入開單當時已發布的版本。發布後做一輪測試也會讓這個數字上升；滑鼠移到數字上，或展開下方的版本，可看是由誰發現的。'),
    tx('<b>DRE</b> (defect removal efficiency) found before GM ÷ (found before GM + escaped): the share of known bugs caught before users had the version. A testing round after the release lowers it, so read it beside who found the escaped bugs; empty where no bug was filed on the version before its GM.', '<b>DRE</b>（缺陷移除率）GM 前發現 ÷（GM 前發現＋外漏）：已知問題中在使用者拿到之前就攔下的比例。發布後做一輪測試會讓它下降，請與外漏問題由誰發現一起看；GM 前沒有開立問題的版本不計算。'),
    tx(`<b>Critical and its fix</b> critical = S1 or S2. Where a fix went is read from eCL\'s 「Close to build」: a version not on the Kanban is a hotfix, a later Kanban version is 「fixed in a later version」, a bug still open is 「not fixed yet」; a closed one with no build is for a person to say here. GM days come from the roadmap (Kanban), which keeps no FCS day.${Q.has_fix_builds ? '' : ' The bugs on this page were read before that field was kept: the fix shows after the next read (Monday 08:00).'}`, `<b>Critical 與修正版本</b> Critical＝S1、S2。修正版本取自 eCL 的「Close to build」：不在 Kanban 上的版本算 hotfix，之後的 Kanban 版本算「後續版本解掉」，未結案為「尚未修正」；已結案但沒有 build 的請在此標示。GM 日取自 roadmap（Kanban），其中沒有 FCS 日。${Q.has_fix_builds ? '' : '此頁的問題是在保存該欄位之前讀取的，下次讀取（週一 08:00）後才會顯示修正版本。'}`),
    tx('<b>Crash-free D+7 and D+30</b> users with no crash ÷ users over the first 7 and 30 days from the version\'s launch (the first day it had 1,000 users); empty until those days have passed or where no crash reading holds the version. Fatal crashes and ANRs cannot be told apart: the connected source (GA4) has no such field, and Crashlytics and Play Console are not connected.', '<b>無當機 D+7、D+30</b> 版本上線（首次達 1,000 位使用者之日）後前 7 天與 30 天，未遇當機的使用者 ÷ 使用者；天數未滿或當機讀數未含該版本時為空。無法區分 fatal crash 與 ANR：已連接的來源（GA4）沒有該欄位，Crashlytics 與 Play Console 尚未連接。')].map(t => `<p class="fx">${t}</p>`).join('');
  const meta = `<span>${tx(`${num(Q.read.bugs)} eBugs since ${liveDay(Q.read.since)}`, `${liveDay(Q.read.since)} 起共 ${num(Q.read.bugs)} 張 eBug`)}</span><span>${tx('eCL read', 'eCL 讀取時間')} ${cbWhen(new Date(Q.read.at).toISOString())}</span>`
    + `${Q.read.complete ? '' : `<span class="cb-warn">${tx(`read back to ${liveDay(Q.read.reached)} only`, `僅讀到 ${liveDay(Q.read.reached)}`)}</span>`}${Q.read.error ? `<span class="cb-warn" title="${cbEsc(Q.read.error)}">${tx('last read failed', '上次讀取失敗')}</span>` : ''}`;
  return `${head(meta)}<div id="rel-view">${releasePanel(Q, state)}</div><article class="card vcard rel-rest"><details class="st rpl" data-k="rel-means"><summary>${tx('What each figure means', '各項數字的意義')}</summary><div class="ebox">${notes}</div></details>${cs}${esc ? `<div class="resc"><h3>${tx('Escaped bugs and why they were missed', '外漏問題與原因')}</h3><p class="fx">${mayset ? tx('Every bug found on each version after its GM, whoever found it. What eCL shows is filled in; correct or complete it in the menus under each bug.', '每個版本 GM 後發現的所有問題，不論由誰發現。eCL 有的資料已自動帶入，其餘請在每張單下方的選單修正或補上。') : tx('Every bug found on each version after its GM, whoever found it. The menus are set on the team\'s own pages, not on the hub.', '每個版本 GM 後發現的所有問題，不論由誰發現。選單需在團隊自己的頁面上設定，hub 上無法儲存。')}</p>${mayset && !D.local ? `<label class="el eby"><span>${tx('Your name, kept with what you set', '你的名字（會與標示一起保存）')}</span><input id="eby" autocomplete="name" maxlength="60" value="${cbEsc(signedAs())}"></label>` : ''}${esc}</div>` : ''}${trend ? `<div class="lcs">${trend}</div>` : ''}</article></section>`;
}
function renderRel(prodName) {
  $('none').hidden = true; document.querySelector('.bar').hidden = true;
  const where = `${prodName} ${platName(VIEW.plat)}`, k = `${VIEW.prod}/${VIEW.plat}`;
  $('f').textContent = tx('Bugs are read from eCL with the Monday snapshot and kept on the computer that serves these pages; why a bug was missed is kept in the repo. CS issues come from the support team\'s weekly report, read by an agent and kept on the same computer. All times Taipei.', '問題隨每週一的快照從 eCL 讀取，保存在提供此頁面的電腦上；外漏原因保存在儲存庫中。客服問題取自客服團隊的每週報告，由 agent 讀取後保存在同一台電腦上。時間皆為台北時間。');
  toUrl();
  if (!VIEW.plat) { QUAL_KEY = ''; $('list').innerHTML = ''; $('none').hidden = false; $('none').textContent = tx(`No table for ${prodName} yet.`, `${prodName} 還沒有表格。`); return; }
  const Q = QUAL[k];
  if ((!Q || Date.now() - Q.got > 300_000) && !QUAL_BUSY[k]) loadQual(k);
  if (!Q) { QUAL_KEY = ''; $('list').innerHTML = `<p class="cnone lwait" role="status">${tx('Reading… (the first read of a product takes about a minute)', '讀取中…（產品首次讀取約需一分鐘）')}</p>`; return; }
  if (Q.failed) { QUAL_KEY = ''; $('list').innerHTML = `<p class="cnone lwait" role="alert">${cbEsc(tx(`Not read: ${Q.failed}`, `未讀取：${Q.failed}`))} <button type="button" class="ghost" data-qre>${tx('Try again', '再試一次')}</button></p>`; return; }
  if (Q.cs?.versions?.length && !CS_OPENED[k]) { CS_OPENED[k] = 1; LOPEN.add(`cs-${Q.cs.versions[0].version}`); }
  // Selecting a release or detail must not rebuild the forms, filters or trend below it.
  const state = releaseState(), { rows } = releaseRows(Q, state);
  const key = JSON.stringify([L, k, Q.got, rows.length, ESC_F, CS_F, matchMedia('(max-width: 600px)').matches]);
  const panelKey = JSON.stringify(state);
  if (key !== QUAL_KEY || !$('list').firstChild || panelKey !== REL_PANEL_KEY) {
    const top = $('rel-view')?.querySelector('.rel-rail')?.scrollTop ?? 0;
    if (key !== QUAL_KEY || !$('list').firstChild) $('list').innerHTML = relHtml(Q, where, state);
    else if ($('rel-view')) $('rel-view').innerHTML = releasePanel(Q, state);
    QUAL_KEY = key; REL_PANEL_KEY = panelKey;
    const rail = $('rel-view')?.querySelector('.rel-rail'), picked = rail?.querySelector('[aria-current]');
    if (picked && rail.scrollHeight > rail.clientHeight) {
      rail.scrollTop = top;
      const row = picked.getBoundingClientRect(), box = rail.getBoundingClientRect();
      if (row.top < box.top || row.bottom > box.bottom) rail.scrollTop += row.top - box.top - (box.height - row.height) / 2;
    }
  }
  document.querySelectorAll('#list details[data-k]').forEach(d => { if (d.dataset.w) return; d.dataset.w = 1; if (LOPEN.has(d.dataset.k)) d.open = true; d.addEventListener('toggle', () => d.open ? LOPEN.add(d.dataset.k) : LOPEN.delete(d.dataset.k)); });
  wireCharts();
}
async function postEscape(body, done) {
  const k = `${VIEW.prod}/${VIEW.plat}`;
  try { const r = await fetch('/escapes/tag', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ product: VIEW.prod, platform: VIEW.plat, by: $('eby')?.value.trim() || signedAs(), ...body }) }); const j = await r.json(); if (!r.ok || j.error) throw new Error(j.error ?? r.status);
    QUAL[k] = { ...j, got: Date.now() }; render(); done?.(); return true; }
  catch (e) { alert(tx(`Not saved: ${e.message}`, `未儲存：${e.message}`)); render(); return false; }
}
// one menu under an escaped bug changed: only that field is sent (clearing the reason also clears its table)
const tagEscape = sel => { const code = sel.dataset.esc, f = sel.dataset.f; return postEscape({ code, [f]: sel.value },
  () => { document.querySelector(`[data-esc="${code}"][data-f="${f}"]`)?.focus(); toast(cbEsc(tx(`Saved for ${code}.`, `已儲存 ${code}。`))); }); };
function renderLive(prodName) {
  $('none').hidden = true; document.querySelector('.bar').hidden = true;
  const where = `${prodName} ${platName(VIEW.plat)}`, k = `${VIEW.prod}/${VIEW.plat}`;
  $('f').textContent = tx('Crash rates are read from iDelphiva by an agent and kept, like the known bugs read from eCL, on the computer that serves these pages. All times Taipei.', '當機率由 Agent 從 iDelphiva 讀取；與從 eCL 讀取的已知問題一樣，保存在提供此頁面的電腦上。時間皆為台北時間。');
  toUrl();
  if (!VIEW.plat) { LIVE_KEY = ''; $('list').innerHTML = ''; $('none').hidden = false; $('none').textContent = tx(`No table for ${prodName} yet.`, `${prodName} 還沒有表格。`); return; }
  const X = LIVE[k];
  // read when the tab opens, and again when what was read is over 5 minutes old (an agent may have saved a reading)
  if ((!X || Date.now() - X.got > 300_000) && !LIVE_BUSY[k]) loadLive(k);
  if (!X) { LIVE_KEY = ''; $('list').innerHTML = `<p class="cnone lwait" role="status">${tx('Reading…', '讀取中…')}</p>`; return; }
  if (X.failed) { LIVE_KEY = ''; $('list').innerHTML = `<p class="cnone lwait" role="alert">${cbEsc(tx(`Not read: ${X.failed}`, `未讀取：${X.failed}`))} <button type="button" class="ghost" data-livere>${tx('Try again', '再試一次')}</button></p>`; return; }
  const key = JSON.stringify([L, k, X.got, LIVE_BUSY[k] ?? '', CR, matchMedia('(max-width: 600px)').matches]);
  if (key !== LIVE_KEY || !$('list').firstChild) { LIVE_KEY = key; const at = document.activeElement?.id; $('list').innerHTML = crashHtml(X, where) + knownHtml(X, where, k); if (at === 'kweek') $(at)?.focus(); }
  // a folded part the reader opened (a chart's table, the bug list) stays open over a redraw
  document.querySelectorAll('#list details[data-k]').forEach(d => { if (d.dataset.w) return; d.dataset.w = 1; if (LOPEN.has(d.dataset.k)) d.open = true; d.addEventListener('toggle', () => d.open ? LOPEN.add(d.dataset.k) : LOPEN.delete(d.dataset.k)); });
  wireCharts();
}
// one menu under a customer-support issue changed: its version or its category, over what the report says
async function fixCs(sel) { const k = `${VIEW.prod}/${VIEW.plat}`, key = sel.dataset.csfix, f = sel.dataset.f;
  try { const r = await fetch('/cs/correct', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ product: VIEW.prod, platform: VIEW.plat, report: sel.dataset.r, key, [f]: sel.value }) }); const j = await r.json(); if (!r.ok || j.error) throw new Error(j.error ?? r.status);
    QUAL[k] = { ...j, got: Date.now() }; render(); document.querySelector(`[data-csfix="${CSS.escape(key)}"][data-f="${f}"]`)?.focus(); toast(cbEsc(tx('Saved.', '已儲存。'))); }
  catch (e) { alert(tx(`Not saved: ${e.message}`, `未儲存：${e.message}`)); QUAL_KEY = ''; render(); } }
$('list').addEventListener('change', e => { if (e.target.id === 'eby') { try { localStorage.setItem('spec-agent-v2-q-by', e.target.value.trim()); } catch (err) {} return; } if (e.target.dataset?.csfix) { fixCs(e.target); return; } if (e.target.dataset?.esc) { tagEscape(e.target); return; }
  if (e.target.id === 'kweek') { KB.week = e.target.value; toUrl(); loadLive(`${VIEW.prod}/${VIEW.plat}`); return; } });
// a bug the list lacks, added by its code to the version it escaped
$('list').addEventListener('submit', e => { const fm = e.target.closest('[data-eadd]'); if (!fm) return; e.preventDefault();
  const code = fm.elements.code.value.trim().toUpperCase(), version = fm.dataset.eadd; if (!code) return;
  postEscape({ code, version, source: fm.elements.source.value }, () => toast(cbEsc(tx(`${code} added to ${version}.`, `已將 ${code} 加入 ${version}。`)))); });
$('list').addEventListener('click', e => {
  const k = `${VIEW.prod}/${VIEW.plat}`;
  if (e.target.closest('[data-livere]')) { delete LIVE[k]; render(); return; }
  if (e.target.closest('[data-qre]')) { delete QUAL[k]; render(); return; }
  const pick = e.target.closest('[data-release]'), detail = e.target.closest('[data-rel-detail]');
  if (pick || detail || e.target.closest('[data-rel-back], [data-qall]')) {
    const s = releaseState(), wasBrief = s.brief;
    if (pick) {
      if (!wasBrief) history.pushState(null, '', location.href);
      s.version = pick.dataset.release; s.brief = true;
      if (!wasBrief) s.detail = '';
    } else if (detail) s.detail = detail.dataset.relDetail;
    else if (e.target.closest('[data-rel-back]')) { s.brief = false; s.detail = 'reports'; }
    else s.all = true;
    render();
    const focus = detail ? '[data-rel-detail][aria-pressed="true"]' : !wasBrief && s.brief ? '[data-rel-back]' : '[data-release][aria-current]';
    const target = $('rel-view')?.querySelector(focus);
    target?.focus({ preventScroll: true });
    if (s.brief && !wasBrief) $('rel-view')?.scrollIntoView({ block: 'start' });
    else if (!detail) target?.scrollIntoView({ block: 'nearest' });
    return;
  }
  const jump = e.target.closest('[data-rel-esc], [data-csv]');
  if (jump) {
    e.preventDefault();
    const box = $(jump.dataset.csv ? `csv-${jump.dataset.csv}` : `esc-${jump.dataset.relEsc}`);
    if (box) { box.open = true; box.scrollIntoView({ block: 'start' }); box.querySelector('summary')?.focus({ preventScroll: true }); }
    return;
  }
  const cf = e.target.closest('[data-cf]'); if (cf) { const d = cf.dataset.cf, v = cf.dataset.v; CS_F[d] = v === '*' ? null : d === 'top' ? +v : v; if (d === 'per') { CS_F.cat = null; CS_F.src = null; } render(); document.querySelector(`[data-cf="${d}"][data-v="${CSS.escape(v)}"]`)?.focus(); return; }
  const ef = e.target.closest('[data-ef]'); if (ef) { const v = ef.dataset.ef, f = ESC_F[v] ??= {}; if (ef.dataset.v === '*') delete f[ef.dataset.d]; else f[ef.dataset.d] = ef.dataset.v; render(); document.querySelector(`[data-ef="${CSS.escape(v)}"][data-d="${ef.dataset.d}"][data-v="${CSS.escape(ef.dataset.v)}"]`)?.focus(); return; }
  const ed = e.target.closest('[data-edel]'); if (ed) { postEscape({ code: ed.dataset.edel, version: '' }, () => toast(cbEsc(tx(`${ed.dataset.edel} is off the list.`, `已將 ${ed.dataset.edel} 從清單移除。`)))); return; }
  const cr = e.target.closest('[data-cr]'); if (cr) { CR = cr.dataset.cr; toUrl(); render(); document.querySelector(`[data-cr="${CR}"]`)?.focus(); return; }
});
function render() {
  document.documentElement.lang = L === 'zh' ? 'zh-Hant' : 'en';
  document.querySelectorAll('.cb-tabs [data-zh]').forEach(e => e.textContent = e.dataset[L]);
  document.querySelectorAll('.cb-lang button').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.l === L)));
  const features = D.products.flatMap(p => p.features.map(f => Object.assign(f, { product: p.id })));
  // one entry per table; a table not approved yet (a draft only) is an agentic run too
  const tables = features.flatMap(f => f.platforms.map(p => ({ f, p }))), isAt = x => !!(x.p.version && atState(x.p) === 'at');
  // a converted table waiting for its confirmation is on both tabs; confirmed, it is under Regression (AT) only
  const inTab = x => VIEW.tab === 'at' ? isAt(x) || awaiting(x.p) : !isAt(x);
  $('t').textContent = tx('Dashboard', '總覽');
  // the product first, then the platform (user, 2026-11-26): the catalog's products in its order, whether or not they
  // have a table yet; a product the library holds beyond the catalog follows them
  const PRODS = [...CATALOG, ...D.products.filter(p => !CATALOG.some(c => c[0] === p.id)).map(p => [p.id, p.name])];
  const nProd = id => tables.filter(x => x.f.product === id).length;
  if (!PRODS.some(p => p[0] === VIEW.prod)) VIEW.prod = [...PRODS].sort((a, b) => nProd(b[0]) - nProd(a[0]))[0][0];
  const prodName = PRODS.find(p => p[0] === VIEW.prod)[1], mine = tables.filter(x => x.f.product === VIEW.prod);
  $('prods').setAttribute('aria-label', tx('Product', '產品')); $('plats').setAttribute('aria-label', tx('Platform', '平台'));
  $('prods').innerHTML = PRODS.map(([id, name]) => `<option value="${id}"${VIEW.prod === id ? ' selected' : ''}>${cbEsc(name)}</option>`).join('');
  // the platform: the one chosen while this product has tables on it, else the one with the most; one without a table
  // cannot be chosen
  const nPlat = pl => mine.filter(x => x.p.platform === pl).length;
  // (user, 2026-12-21) on Released versions a platform with customer-support data can be chosen too: PC, Mac and a
  // product with no table at all have their weekly report and suggestion sheet there
  const csPl = VIEW.tab === 'rel' ? D.cs?.[VIEW.prod] ?? [] : [], okPlat = pl => nPlat(pl) > 0 || csPl.includes(pl);
  if (!okPlat(VIEW.plat)) VIEW.plat = mine.length ? [...PLATS].sort((a, b) => nPlat(b) - nPlat(a))[0] : csPl[0] ?? '';
  $('plats').innerHTML = (VIEW.plat ? '' : `<option value="" selected disabled hidden>${tx('No platform yet', '尚無平台')}</option>`) + PLATS.map(pl => `<option value="${pl}"${VIEW.plat === pl ? ' selected' : ''}${okPlat(pl) ? '' : ' disabled'}>${platName(pl)}</option>`).join('');
  const platted = mine.filter(x => x.p.platform === VIEW.plat), nAt = platted.filter(isAt).length;
  $('tabs').innerHTML = [['next', tx('To do', '待辦事項'), 0, tx('Tasks to plan or do now for the versions under way and for AT, summarised by an agent', '進行中版本與 AT 現在該規劃或執行的工作，由 Agent 摘要')], ['runs', tx('Agentic runs', 'Agent 執行'), platted.length - nAt, tx('Tables tested by the agent, waiting for their conversion to AT', '由 Agent 測試、待轉成 AT 的表格')], ['at', tx('Regression (AT)', '回歸測試（AT）'), nAt, tx('Tables converted to automated tests', '已轉成自動化測試的表格')], ['live', tx('Crashes & known bugs', '當機與已知問題'), 0, tx('Crash rates from iDelphiva and the open eBugs of this product in eCL', '來自 iDelphiva 的當機率，以及此產品在 eCL 的未結 eBug')], ['rel', tx('Released versions', '已發布版本'), 0, tx('Quality after release: escaped bugs, customer tickets, hotfixes, DRE, crashes and the KPI lights, a row per version', '發布後品質：每版的外漏問題、客服單、hotfix、DRE、當機與 KPI 燈號')]]
    .map(([id, label, n, tip]) => `<button type="button" role="tab" id="tab-${id}" data-tab="${id}" aria-controls="list" aria-selected="${VIEW.tab === id}" tabindex="${VIEW.tab === id ? 0 : -1}" title="${cbEsc(tip)}">${label}</button>`).join('');
  $('list').setAttribute('aria-labelledby', `tab-${VIEW.tab}`);
  document.querySelector('.legend').hidden = VIEW.tab === 'next' || VIEW.tab === 'live' || VIEW.tab === 'rel';
  // #list is shared by every tab, and each of these three redraws it only when its own key changed: leaving a tab
  // forgets the other tabs' keys, or coming back to one whose key still matched kept what another tab had drawn
  // (user, 2026-12-16: Agentic runs → Crashes → Released versions could still show the crash page)
  if (VIEW.tab === 'next') { LIVE_KEY = ''; QUAL_KEY = ''; renderNext(prodName, mine.length); return; }
  if (VIEW.tab === 'live') { NEXT_KEY = ''; QUAL_KEY = ''; renderLive(prodName); return; }
  if (VIEW.tab === 'rel') { NEXT_KEY = ''; LIVE_KEY = ''; renderRel(prodName); return; }
  LIVE_KEY = ''; QUAL_KEY = '';
  NEXT_KEY = '';
  // the version menu offers what this product, platform and tab hold; a choice that no longer exists falls back to All
  const tabbed = platted.filter(inTab), vOf = x => x.p.app || 'none';
  // Versions by their GM date on the roadmap (user, 2026-11-27): the next version still before its GM on top (shown on
  // Agentic runs even before it has a table, with its roadmap items), then later ones, then those whose GM has passed,
  // newest first and folded; a version the roadmap does not date is placed by its number; 「Not tested yet」 last.
  const rels = D.products.find(p => p.id === VIEW.prod)?.releases ?? [], relOf = v => rels.find(r => r.platform === VIEW.plat && r.version === v);
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Taipei' }).format(new Date());
  const next = rels.filter(r => r.platform === VIEW.plat && r.gm >= today).sort((a, b) => a.gm.localeCompare(b.gm) || verKey(a.version).localeCompare(verKey(b.version)))[0]?.version ?? '';
  const stageOf = v => v === 'none' ? 'none' : v === next ? 'next' : relOf(v)?.gm ? (relOf(v).gm < today ? 'past' : 'later') : next && verKey(v) > verKey(next) ? 'later' : 'past';
  // newest first (user, 2026-12-02): upcoming versions, the furthest GM on top, then past ones; 「Not tested yet」 last
  const RANK = { next: 0, later: 0, past: 1, none: 2 }, byVer = (a, b) => RANK[stageOf(a)] - RANK[stageOf(b)] || verKey(b).localeCompare(verKey(a));
  // the product's own suite on this platform (AT tab only): a section of its own above the versions (user, 2026-12-03)
  const SUITES = VIEW.tab === 'at' ? (D.products.find(p => p.id === VIEW.prod)?.at_suites ?? []).filter(x => x.platform === VIEW.plat) : [];
  const vers = [...new Set([...tabbed.map(vOf), ...(next && VIEW.tab === 'runs' ? [next] : [])])]
    .sort(byVer);
  // the next N GMs (user, 2026-12-02: 1 = only the next GM, 2 = the next two): the roadmap's versions still before their
  // GM, by date, then any later version with a table that the roadmap does not date
  const upcoming = [...new Set([...rels.filter(r => r.platform === VIEW.plat && r.gm >= today).sort((a, b) => a.gm.localeCompare(b.gm) || verKey(a.version).localeCompare(verKey(b.version))).map(r => r.version),
    ...vers.filter(v => stageOf(v) === 'later')])];
  // The view on Agentic runs (user, 2026-12-07): by default the next GM, open, with the versions past their GM folded
  // under it (and 「Not tested yet」); later versions only from the Version menu: 「Next 2 GMs」… add the next 2… roadmap
  // versions (with their items, with no table yet too), 「All versions」 shows every one. ver='' is that default,
  // 'nextN' the next N, 'all' every version. Regression (AT) lists only converted tables: it offers no 「Next N」 and
  // its default is every version. Each product and platform is its own: only this platform's roadmap counts. An old or
  // linked choice no longer offered falls back to the largest one below it, else the default.
  const nextN = v => v === '' ? 1 : +((v || '').match(/^next(\d+)$/)?.[1] ?? 0);
  const runs = VIEW.tab === 'runs' && upcoming.length > 0;
  const offered = runs ? upcoming.map((_, i) => i + 1) : [];
  if (VIEW.ver === 'next1' || (VIEW.ver === 'all' && !runs)) VIEW.ver = '';
  if (/^next\d+$/.test(VIEW.ver)) VIEW.ver = (n => n > 1 ? `next${n}` : '')(offered.filter(n => n <= nextN(VIEW.ver)).at(-1) ?? 1);
  else if (VIEW.ver && VIEW.ver !== 'all' && !vers.includes(VIEW.ver)) VIEW.ver = '';
  const pick = runs && nextN(VIEW.ver) ? upcoming.slice(0, nextN(VIEW.ver)) : null;
  const vName = v => v === 'none' ? tx('Not tested yet', '尚未測試') : v;
  const opt = (v, label, n) => `<option value="${cbEsc(v)}"${VIEW.ver === v ? ' selected' : ''}>${cbEsc(label)}${n == null ? '' : ` (${n})`}</option>`, nVer = v => tabbed.filter(x => vOf(x) === v).length;
  $('fver').setAttribute('aria-label', tx('Versions shown', '顯示的版本'));
  // (the next N choose roadmap versions, some with no table yet, so they carry no count)
  const nextOpts = offered.map(n => n === 1 ? opt('', tx('Next GM', '下一個 GM')) : opt(`next${n}`, tx(`Next ${n} GMs`, `接下來 ${n} 個 GM`))).join('');
  $('fver').innerHTML = (nextOpts ? `<optgroup label="${cbEsc(tx('Upcoming GMs', '即將到來的 GM'))}">${nextOpts}</optgroup>` : '')
    + opt(runs ? 'all' : '', tx('All versions', '全部版本'))
    + `<optgroup label="${cbEsc(tx('One version', '單一版本'))}">${vers.map(v => opt(v, vName(v), nVer(v))).join('')}</optgroup>`;
  $('q').placeholder = tx('Search features…', '搜尋功能…'); $('q').setAttribute('aria-label', tx('Search features', '搜尋功能'));
  const lgi = (c, en, zh) => `<span><i class="${c}" aria-hidden="true"></i>${tx(en, zh)}</span>`;
  $('lg').innerHTML = `<span>${tx('Bar under each feature:', '功能下方長條：')}</span>${lgi('p', 'Pass', '通過')}${lgi('f', 'Fail', '失敗')}${lgi('b', 'Blocked', '受阻')}${VIEW.tab === 'at' ? lgi('s', 'Skipped', '略過') : lgi('n', 'Not run', '尚未執行')}`;
  $('sort').setAttribute('aria-label', tx('Sort features', '功能排序'));
  $('sort').innerHTML = SORTS.map(([id, en, zh]) => `<option value="${id}"${id === SORT ? ' selected' : ''}>${tx(`Sort: ${en}`, `排序：${zh}`)}</option>`).join('');
  document.querySelector('.bar').hidden = !platted.length; $('q').hidden = false; $('sort').hidden = false;
  const s = seen();
  const q = $('q').value.trim().toLowerCase();
  const one = VIEW.ver && VIEW.ver !== 'all' && !pick ? VIEW.ver : '';
  const shown = tabbed.filter(x => (!one || vOf(x) === one) && (!q || `${x.f.title} ${x.f.id}`.toLowerCase().includes(q))).sort((a, b) => order(a.f, b.f));
  // per version: how many of its cases have been run on a device, of the cases created (user, 2026-11-26): the approved
  // tables' rows without MUI, and those of them with a Pass, Fail or Blocked result from any run (lib/boards.ts ranCases). Every table of the version counts, whatever the tab or the search shows.
  NEWEST = platted.map(x => x.p.ran).filter(Boolean).sort((a, b) => verKey(a).localeCompare(verKey(b))).at(-1) ?? '';
  // the suite's line leaves out its converted folders, so the suite and the tables add up to the whole launch.
  // The Core suite's section counts only the suite's own tests (user, 2026-12-08), the same figures as its line: the
  // whole launch is the band above it (launchBand), and the converted folders are lines under their versions.
  const atGauge = (v, suites = []) => { const core = suites.filter(x => x.result && !x.result.note).map(x => x.result);
    const all = core.length ? core : tabbed.filter(x => vOf(x) === v && x.p.at_result).map(x => x.p.at_result), sumK = k => all.reduce((n, r) => n + (r[k] ?? 0), 0);
    const total = sumK('total'), conv = suites.flatMap(x => x.result?.excluded ?? []);
    return total ? stackGauge({ total, pass: sumK('pass'), fail: sumK('fail'), blocked: sumK('blocked'), skip: sumK('skip') }, conv.length ? tx(`The suite's own tests: the ${conv.length} converted tables (${num(conv.reduce((n, e) => n + e.total, 0))} tests) are counted under their versions; the whole launch is the band above.`, `套件本身的測試：${conv.length} 個已轉換表格（${num(conv.reduce((n, e) => n + e.total, 0))} 個測試）計入各自版本；整個 launch 見上方長條。`) : '') : ''; };
  const casesHtml = v => { if (VIEW.tab === 'at') return atGauge(v); const all = platted.filter(x => vOf(x) === v && x.p.version), total = all.reduce((n, x) => n + (x.p.cases ?? 0), 0);
    const ran = all.reduce((n, x) => n + (x.p.ran_cases ?? 0), 0);
    return total ? `<span class="right" title="${cbEsc(tx(`${num(ran)} of the ${num(total)} cases created in this version's tables have a result from a run on a device (${Math.round(ran / total * 100)}%)`, `此版本的表格共建立 ${num(total)} 個案例，其中 ${num(ran)} 個已在裝置上執行並有結果（${Math.round(ran / total * 100)}%）`))}"><span class="gauge"><i style="width:${ran / total * 100}%"></i></span><span class="mono"><b>${num(ran)}</b>/${num(total)}</span><span class="meta">${tx('cases run', '案例已執行')}</span></span>` : ''; };
  // the version's GM date, from the Kanban roadmap (releases.json of the product)
  const gmHtml = v => { const gm = relOf(v)?.gm; return gm ? `<span title="${cbEsc(tx('GM date on the Kanban roadmap', 'Kanban 路線圖上的 GM 日期'))}">GM <b>${cbEsc(gm)}</b></span>` : ''; };
  // the next version's roadmap items that no table's release.json covers (a search matches their titles too)
  const covered = new Set(platted.flatMap(x => x.p.items ?? []).map(t => t.trim().toLowerCase()));
  // those the team skips (lib/skipped.ts) are listed last, as 「Skipped」; a title the sheet lengthened still matches
  const itemKey = t => t.replace(/[\u200b-\u200d\ufeff]/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
  const skips = (D.products.find(p => p.id === VIEW.prod)?.skipped ?? {})[VIEW.plat] ?? [];
  const skipOf = t => { const x = itemKey(t); return skips.find(k => { const y = itemKey(k.title); return x === y || (Math.min(x.length, y.length) >= 12 && (x.startsWith(y) || y.startsWith(x))); }) ?? null; };
  const itemsOf = v => (v === next || pick?.includes(v)) && VIEW.tab === 'runs' ? (relOf(v)?.items ?? []).filter(it => !covered.has(it.title.trim().toLowerCase()) && (!q || it.title.toLowerCase().includes(q))).map(it => ({ ...it, skip: skipOf(it.title) })) : [];
  // shown: the next N GMs (the default: the next one) with the versions past their GM and 「Not tested yet」 under
  // them, every version, or the one chosen; a search looks in every version, whatever the menu shows
  const showVers = pick ? [...new Set([...pick, ...vers.filter(v => q || stageOf(v) === 'past' || v === 'none')])].sort(byVer) : vers.filter(v => !one || v === one);
  // folded unless it is the next GM (user, 2026-12-02), the one version chosen, or holds a search's matches; a version
  // opened or folded from its heading stays so in this browser; with no dated next GM the first version is open
  // On Regression (AT) the version that GM'd last opens instead (user, 2026-12-03): the next GM's tables reach AT only
  // once it has GM'd and they are converted; with no version past its GM, the first one
  const gmOf = v => relOf(v)?.gm ?? '', justGm = vers.filter(v => stageOf(v) === 'past').sort((a, b) => gmOf(b).localeCompare(gmOf(a)) || verKey(b).localeCompare(verKey(a)))[0] ?? '';
  const isOpenStage = v => VIEW.tab === 'at' ? v === justGm : stageOf(v) === 'next' || !!pick?.includes(v);
  const openByDefault = (v, i) => isOpenStage(v) || !!one || !!q || (VIEW.tab === 'at' ? !justGm && i === 0 : !next && i === 0);
  const groups = showVers.map((v, i) => { const key = `${VIEW.prod}/${VIEW.plat}/${v}`, list = shown.filter(x => vOf(x) === v), items = itemsOf(v);
    return { key, title: `${prodName} ${vName(v)}`, list, items, gm: gmHtml(v), gauge: casesHtml(v), stage: VIEW.tab === 'at' && v === justGm ? 'just' : stageOf(v), folded: FOLD[key] ?? !openByDefault(v, i) }; })
    .filter(g => g.list.length || g.items.length || ((g.stage === 'next' || pick) && !q));
  // the Core AT suite (SFT), above every version and whatever version is chosen; a search hides it unless it matches
  const coreSuites = SUITES.filter(x => !q || x.name.toLowerCase().includes(q)), coreKey = `${VIEW.prod}/${VIEW.plat}/core`;
  if (coreSuites.length) groups.unshift({ key: coreKey, core: true, title: coreSuites.map(x => x.name).join(', '), list: [], items: [], suites: coreSuites, gm: '', gauge: atGauge('', coreSuites), stage: 'core', folded: FOLD[coreKey] ?? false });
  // the whole launch, a band across the page above the Core AT suite (user, 2026-12-08)
  $('list').innerHTML = (VIEW.tab === 'at' ? coreSuites.map(launchBand).join('') : '') + groups.map(g => groupHtml(g, s)).join('');
  tableRoles($('list'));
  // what the view now shows, said on the page and to screen readers when a search or filter changes it (role status)
  const nShown = groups.reduce((n, g) => n + g.list.length + (g.suites?.length ?? 0), 0), nGroups = groups.filter(g => !g.core).length;
  $('cnt').textContent = tx(`${nShown} ${nShown === 1 ? 'table' : 'tables'} in ${nGroups} ${nGroups === 1 ? 'version' : 'versions'}`, `${nGroups} 個版本、${nShown} 個表格`);
  // where the versions and GM dates come from (user, 2026-12-02): the Kanban roadmap, read again by the pages server
  // every few hours; a read that failed or is over a day old says so in apricot
  const rm = D.products.find(p => p.id === VIEW.prod)?.roadmap;
  const tpe = iso => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Taipei', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(iso)).replace(',', '');
  const stale = rm && (rm.error || !rm.checked || Date.now() - Date.parse(rm.checked) > 86_400_000);
  $('rm').innerHTML = !rm ? '' : `<a class="cb-link" href="${cbEsc(rm.url)}" target="_blank" rel="noopener" title="${cbEsc(tx(`GM dates and roadmap items from the Kanban sheet, tab ${rm.tab}; last changed ${rm.read || '–'}`, `GM 日期與路線圖項目取自 Kanban 表單「${rm.tab}」分頁；最近變更 ${rm.read || '–'}`))}">${tx('Kanban roadmap', 'Kanban 路線圖')} ↗</a>`
    + `<button type="button" class="cb-iconbtn${RM_READING ? ' cb-busy' : ''}" id="rmre" data-prod="${cbEsc(VIEW.prod)}"${RM_READING ? ' disabled' : ''} aria-label="${cbEsc(tx('Read the Kanban roadmap again now', '立即重新讀取 Kanban 路線圖'))}" title="${cbEsc(tx('Read the Kanban roadmap again now (GM dates and items)', '立即重新讀取 Kanban 路線圖（GM 日期與項目）'))}"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13.5 8a5.5 5.5 0 1 1-1.6-3.9"/><path d="M13.5 2.5v3h-3"/></svg></button>`;
  const rd = $('rmread'); rd.className = stale ? 'cb-warn' : ''; rd.removeAttribute('title');
  if (!rm) rd.textContent = '';
  else if (rm.error) { rd.textContent = tx(`not read ${tpe(rm.checked)}`, `${tpe(rm.checked)} 讀取失敗`); rd.title = rm.error; }
  else if (rm.checked) rd.textContent = tx(`read ${tpe(rm.checked)}`, `${tpe(rm.checked)} 讀取`);
  else { rd.textContent = tx(`updated ${rm.read || '–'}`, `更新於 ${rm.read || '–'}`); rd.title = tx('Not read on this computer yet: node scripts/roadmap.ts all fetch, or start the pages server again', '此電腦尚未讀取：執行 node scripts/roadmap.ts all fetch，或重新啟動頁面伺服器'); }
  $('none').hidden = !!groups.length;
  const where = `${prodName} ${platName(VIEW.plat)}`;
  $('none').textContent = !mine.length ? tx(`No table for ${prodName} yet.`, `${prodName} 還沒有表格。`) : tabbed.length ? tx('No feature matches.', '沒有符合的功能。') : VIEW.tab === 'at'
    ? tx(`No ${where} table is converted to AT yet: they are under Agentic runs, waiting for their conversion.${D.local ? ' Choose 「Mark as AT」 in a table\'s AT menu there once it is converted.' : ''}`, `尚無 ${where} 表格轉成 AT：都在「Agent 執行」，待轉換。${D.local ? '轉換完成後，在該頁表格的 AT 選單選「標為已轉 AT」。' : ''}`)
    : tx(`Every ${where} table is converted to AT: they are under Regression (AT).`, `${where} 表格都已轉成 AT：在「回歸測試（AT）」。`);
  $('f').textContent = tx(`A page starts when it is opened and stops after ${D.idleMinutes} idle minutes. Running now: ${D.live}. All times Taipei.`,
    `頁面開啟時才啟動，閒置 ${D.idleMinutes} 分鐘後停止。目前執行中：${D.live}。時間皆為台北時間。`);
  toUrl();
  if (VIEW.tab === 'at') autoAt(groups);
}
// Opening the AT tab reads Jenkins once an hour at most, per group (any computer; the server uses its own credentials)
const AUTO_AT = new Set();
function autoAt(groups) {
  for (const g of groups) { const suites = g.suites ?? []; if (g.folded || !(g.list.some(x => x.p.at_job) || suites.length)) continue;
    const key = atKey(g.list, suites); if (AUTO_AT.has(key) || (D.atRefreshing ?? []).includes(key)) continue;
    if (Math.min(...g.list.map(x => x.p.at_read || 0), ...suites.map(x => x.read || 0)) > Date.now() - 3600_000) continue;
    AUTO_AT.add(key); atRefresh(key, null); }
}
// fold or open a version; remembered per browser (Settings › Remembered views forgets it)
$('list').addEventListener('click', e => { const b = e.target.closest('[data-fold]'); if (!b) return;
  FOLD[b.dataset.fold] = b.getAttribute('aria-expanded') === 'true'; try { localStorage.setItem('spec-agent-v2-fold', JSON.stringify(FOLD)); } catch (x) {}
  render(); document.querySelector(`[data-fold="${CSS.escape(b.dataset.fold)}"]`)?.focus(); });
// the name in the top bar: back to where the Dashboard starts (To do, no version filter or search), keeping the
// product and platform; its own history entry, so Back returns to the tab left
$('brand').onclick = e => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault();
  if (VIEW.tab !== 'next') history.pushState(null, '', location.href);
  VIEW.tab = 'next'; VIEW.ver = ''; $('q').value = ''; keep(); render(); scrollTo(0, 0); $('tab-next')?.focus(); };
$('tabs').onclick = e => { const b = e.target.closest('[data-tab]'); if (b) { VIEW.tab = b.dataset.tab; keep(); render(); } };
// the tabs move with the arrow keys, Home and End (the tab pattern): the new tab is chosen and keeps the focus
$('tabs').onkeydown = e => {
  const all = [...$('tabs').querySelectorAll('[role="tab"]')], i = all.indexOf(document.activeElement); if (i < 0) return;
  const j = { ArrowLeft: i - 1, ArrowRight: i + 1, Home: 0, End: all.length - 1 }[e.key]; if (j === undefined) return;
  e.preventDefault(); VIEW.tab = all[(j + all.length) % all.length].dataset.tab; keep(); render(); $(`tab-${VIEW.tab}`).focus();
};
$('plats').onchange = () => { VIEW.plat = $('plats').value; keep(); render(); };
$('prods').onchange = () => { VIEW.prod = $('prods').value; VIEW.ver = ''; keep(); render(); };
$('fver').onchange = () => { VIEW.ver = $('fver').value; keep(); render(); };
$('q').oninput = render;
// the AT menu (this computer only): save through the pages server, redraw from its answer; a table that leaves this tab
// says where it went, with an Undo (no confirm box)
async function setAt(feature, platform, state) {
  const r = await fetch('/regression', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ feature, platform, state: state || null }) }), j = await r.json();
  if (!r.ok) throw new Error(j.error ?? r.status);
  D = j; render();
}
let toastTimer = 0;
function toast(html, undo) {
  const t = $('toast'); t.innerHTML = `<span>${html}</span>${undo ? `<button type="button" class="ghost">${tx('Undo', '復原')}</button>` : ''}`; t.hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.hidden = true, 8000);
  if (undo) t.querySelector('button').onclick = async () => { t.hidden = true; try { await undo(); } catch (err) { alert(tx(`Not saved: ${err.message}`, `未儲存：${err.message}`)); } };
}
// 「Confirm AT」 on a converted table (this computer only): the checklist is accepted, the table leaves Agentic runs
$('list').addEventListener('click', async e => {
  const b = e.target.closest('.atconfirm'); if (!b) return;
  const { f, p, t } = b.dataset; b.disabled = true;
  try { await setAt(f, p, 'at'); toast(cbEsc(tx(`${t} confirmed: now under Regression (AT) only.`, `${t} 已確認：現在只列在「回歸測試（AT）」。`)), () => setAt(f, p, '')); }
  catch (err) { b.disabled = false; alert(tx(`Not saved: ${err.message}`, `未儲存：${err.message}`)); }
});
$('list').addEventListener('change', async e => {
  const sel = e.target.closest('.atsel'); if (!sel) return;
  const was = [...sel.options].find(o => o.defaultSelected)?.value ?? '', now = sel.value, { f, p, t } = sel.dataset;
  sel.disabled = true;
  try {
    await setAt(f, p, now);
    const moved = (was === 'at') !== (now === 'at');
    toast(moved ? cbEsc(now === 'at' ? tx(`${t} moved to Regression (AT).`, `${t} 已移到「回歸測試（AT）」。`) : tx(`${t} moved back to Agentic runs (${AT_NAMES()[now]}).`, `${t} 已移回「Agent 執行」（${AT_NAMES()[now]}）。`))
      : cbEsc(tx(`${t}: ${AT_NAMES()[now]}.`, `${t}：${AT_NAMES()[now]}。`)), () => setAt(f, p, was));
  } catch (err) { sel.disabled = false; sel.value = was; alert(tx(`Not saved: ${err.message}`, `未儲存：${err.message}`)); }
});
// 「Skip」 and 「List again」 on a roadmap item with no table (this computer only): asks why (optional; Cancel leaves it),
// saves through the pages server, redraws from its answer and offers an Undo
async function setSkip(product, platform, title, on, note) {
  const r = await fetch('/skipped', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ product, platform, title, on, note: note ?? '' }) }), j = await r.json();
  if (!r.ok) throw new Error(j.error ?? r.status);
  D = j; render();
}
$('list').addEventListener('click', async e => {
  const b = e.target.closest('[data-skip]'); if (!b) return;
  const on = b.dataset.skip === '1', title = b.dataset.title, prod = VIEW.prod, plat = VIEW.plat;
  let note = b.dataset.note;
  if (on) { note = prompt(tx(`Skip 「${title}」 on ${platName(plat)}: no table and no cases, tested by hand and filed by hand, left out of To do.\n\nWhy? (optional)`, `在 ${platName(plat)} 略過「${title}」：不建立表格與案例，手動測試、手動開單，不列入待辦事項。\n\n原因？（可不填）`), ''); if (note === null) return; }
  b.disabled = true;
  try { await setSkip(prod, plat, title, on, note);
    toast(cbEsc(on ? tx(`Skipped: ${title}`, `已略過：${title}`) : tx(`Listed again: ${title}`, `已重新列入：${title}`)), () => setSkip(prod, plat, title, !on, note)); }
  catch (err) { b.disabled = false; alert(tx(`Not saved: ${err.message}`, `未儲存：${err.message}`)); }
});
// 「Link Jenkins job」 (this computer only): the job's URL, then its latest build is read at once
$('list').addEventListener('click', async e => {
  const b = e.target.closest('[data-link]'); if (!b) return;
  // the product's suite folders (from its last reading: ReportPortal folders, or the sub-suites of an Allure report)
  // are offered by name; with several suites, each one's
  const ss = (D.products.find(x => x.id === VIEW.prod)?.at_suites ?? []).filter(x => x.platform === b.dataset.p && x.result?.folders), s = ss.length === 1 ? ss[0] : null;
  const names = ss.length > 1 ? ss.map(x => `${x.name}: ${Object.keys(x.result.folders).join(', ')}`).join('; ') : s ? Object.keys(s.result.folders).join(', ') : '';
  const url = prompt(tx(`${b.dataset.t}: the folder of ${s?.name ?? 'the suite'} that holds its tests${names ? ` (${names})` : ''}, or its own Jenkins job URL (…/job/<name>/).`, `${b.dataset.t}：${s?.name ?? '套件'} 中放其測試的資料夾${names ? `（${names}）` : ''}，或其自己的 Jenkins 工作網址（…/job/<名稱>/）。`), '');
  if (!url?.trim()) return;
  b.disabled = true; b.textContent = tx('Reading Jenkins…', '讀取 Jenkins 中…');
  try {
    const r = await fetch('/at/source', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ feature: b.dataset.f, platform: b.dataset.p, jenkins: url }) }), j = await r.json();
    if (!r.ok) throw new Error(j.error ?? r.status);
    D = j; render();
  } catch (err) { b.disabled = false; b.textContent = tx('Link AT results', '連結 AT 結果'); alert(tx(`Not linked: ${err.message}`, `未連結：${err.message}`)); }
});
// several [AT Found] eBugs: the list, since one figure cannot open them all
$('list').addEventListener('click', e => { const a = e.target.closest('[data-bugs]'); if (!a) return; e.preventDefault(); alert(a.title); });
// Refresh AT (any computer; one read per group at a time): read the group's latest Jenkins builds and [AT Found] eBugs
async function atRefresh(key, b) {
  if (b) { b.disabled = true; b.textContent = tx('Reading Jenkins…', '讀取 Jenkins 中…'); }
  try {
    const r = await fetch('/at/refresh', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...JSON.parse(key), key }) }), j = await r.json();
    if (!r.ok) throw new Error(j.error ?? r.status);
    D = j; render();
    if (b && j.atRefreshed?.errors?.length) alert(tx(`Read ${j.atRefreshed.read} of ${j.atRefreshed.asked} tables; not read:\n${j.atRefreshed.errors.join('\n')}`, `已讀取 ${j.atRefreshed.read} / ${j.atRefreshed.asked} 個表格；未讀取：\n${j.atRefreshed.errors.join('\n')}`));
  } catch (err) { if (b) { b.disabled = false; b.textContent = tx('Refresh AT', '更新 AT'); alert(tx(`Not refreshed: ${err.message}`, `未更新：${err.message}`)); } }
}
$('list').addEventListener('click', e => { const b = e.target.closest('[data-atrefresh]'); if (b) atRefresh(b.dataset.atrefresh, b); });
// Refresh eBugs (any computer; one read at a time per group, the server joins a second click to the first): read the group's eBug statuses from eCL, then redraw from the answer
$('list').addEventListener('click', async e => {
  const b = e.target.closest('[data-refresh]'); if (!b) return;
  b.disabled = true; b.textContent = tx('Reading eCL…', '讀取 eCL 中…');
  try {
    const r = await fetch('/ebugs/refresh', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ tables: JSON.parse(b.dataset.refresh) }) }), j = await r.json();
    if (!r.ok) throw new Error(j.error ?? r.status);
    D = j; render();
    if (j.refreshed?.error) alert(tx(`Read ${j.refreshed.read + j.refreshed.fresh} of ${j.refreshed.asked} eBugs; then: ${j.refreshed.error}`, `已讀取 ${j.refreshed.read + j.refreshed.fresh} / ${j.refreshed.asked} 張 eBug；之後：${j.refreshed.error}`));
  } catch (err) { b.disabled = false; b.textContent = tx('Refresh eBugs', '更新 eBug'); alert(tx(`Not refreshed: ${err.message}`, `未更新：${err.message}`)); }
});
// Reload the Kanban roadmap (user, 2026-12-03): the server reads the sheet now and answers with the list again; a
// failed read shows in the note beside the link (apricot, its reason on hover)
let RM_READING = false;
$('rm').addEventListener('click', async e => {
  const b = e.target.closest('#rmre'); if (!b || RM_READING) return;
  RM_READING = true; b.disabled = true; b.classList.add('cb-busy'); $('cnt').textContent = tx('Reading the Kanban roadmap…', '讀取 Kanban 路線圖中…');
  try {
    const r = await fetch('/roadmap/refresh', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ product: b.dataset.prod }) }), j = await r.json();
    if (j.products) D = j;
    if (!r.ok && !j.products) throw new Error(j.error ?? r.status);
  } catch (err) { alert(tx(`Not read: ${err.message}`, `未讀取：${err.message}`)); }
  RM_READING = false; render(); $('rmre')?.focus();
});
$('sort').onchange = () => { SORT = $('sort').value; try { localStorage.setItem('spec-agent-v2-sort', SORT); } catch (e) {} render(); };
document.querySelectorAll('.cb-lang button').forEach(b => b.onclick = () => { L = b.dataset.l; try { localStorage.setItem('spec-agent-v2-lang', L); } catch (e) {} render(); });
// back on this page: the list may have moved on
addEventListener('pageshow', e => { if (e.persisted) refresh(); });
addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
// a version known only from a TR is still being looked up: fetch the list once more when it is in
let trWait = 0; const trAgain = () => { if (D.trPending && trWait++ < 5) setTimeout(refresh, 3000); };
// A redraw nobody asked for (the files changed, a run recorded a result) must not move what is being read (user,
// 2026-12-18): only the nodes that differ are touched (cbQuiet), and the first row in view is put back where it
// was when rows came or went above it. Rows are known by their id, else by the first link they hold.
// (cbKeep, shared with the table pages' tab bar and the AT pages: scripts/pages.ts › QUIET_JS).
const redraw = () => cbKeep(render, '#list [id], #list .feat, #list tr, #list li, #list article');
// the list again, when it is no longer the one shown (?v: nothing comes back otherwise); one at a time
let REFRESHING = false, REFRESH_AGAIN = false;
async function refresh() {
  if (REFRESHING) { REFRESH_AGAIN = true; return; } REFRESHING = true;
  try { const r = await fetch(`/boards.json?v=${encodeURIComponent(D_V)}`, { cache: 'no-store' }); if (r.status === 200) { D = await r.json(); D_V = r.headers.get('x-spec-agent-v2-v') ?? ''; redraw(); trAgain(); } } catch (e) {}
  REFRESHING = false; if (REFRESH_AGAIN) { REFRESH_AGAIN = false; refresh(); }
}
// The server says when what this page shows may have changed (cbLive: pushed, or asked every 3 s from another
// computer): the lists (dash), and what the last two tabs fetched on their own (crash, quality), read again only for
// the tab that is open. A hidden tab asks for nothing and catches up when it is shown.
// A change to this page's own script reloads it once that disturbs nobody (cbFresh: back in view, or 30 s with no
// input), never over a comment being written; other scripts or a server that started again only mean: read again.
const SEEN = { code: LIVE0.code, dash: LIVE0.dash, crash: LIVE0.crash, quality: LIVE0.quality };
const fresh = cbFresh(() => Object.values(C_DRAFT).some(Boolean));
function stamped(s) {
  if (s.pages && s.pages.boards !== LIVE0.page) { fresh(); return; }
  if (document.hidden) return;
  if (s.code > SEEN.code) { SEEN.code = s.code; SEEN.dash = Math.max(SEEN.dash, s.dash); for (const k in LIVE) LIVE[k].got = 0; for (const k in QUAL) QUAL[k].got = 0; refresh(); }
  if (s.dash > SEEN.dash) { SEEN.dash = s.dash; refresh(); }
  if (s.crash > SEEN.crash) { SEEN.crash = s.crash; for (const k in LIVE) LIVE[k].got = 0; if (VIEW.tab === 'live') redraw(); }
  if (s.quality > SEEN.quality) { SEEN.quality = s.quality; for (const k in QUAL) QUAL[k].got = 0; if (VIEW.tab === 'rel') redraw(); }
}
cbLive(stamped);
addEventListener('visibilitychange', async () => { if (document.hidden) return; try { stamped(await (await fetch('/__stamp', { cache: 'no-store' })).json()); } catch (e) {} });
// while a run is going, its counts are read again every 10 seconds, as Progress does (user, 2026-12-17)
setInterval(() => { if (!document.hidden && D.products?.some(pr => pr.features.some(f => f.platforms.some(p => p.last?.live)))) refresh(); }, 10000);
render(); trAgain();
</script>
</body>
</html>
