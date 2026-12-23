<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>__TITLE__</title>
<!-- tab icon (run plan: phase bars), different on each page so the browser tabs are easy to tell apart -->
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><rect width='32' height='32' rx='7' fill='%23d9822b'/><path d='M7 9h11M11 16h14M7 23h8' stroke='%23fff' stroke-width='3.6' stroke-linecap='round'/></svg>">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wght@500;650;750&family=Source+Sans+3:wght@400;600&family=JetBrains+Mono:wght@400;600&family=Noto+Sans+TC:wght@400;600;700&display=swap">
<style>
/*__SHARED_CSS__*/
/* Layout: a run sheet — summary strip, then phases as stacked ledgers whose segments are rows you can open to see their cases. */
.actual { color: var(--muted); font-size: var(--fs-sm); margin-top: 4px; max-width: 46ch }
body { padding-block: 28px 56px }
.wrap { display: grid; gap: 28px }
h1, h2, h3 { font-family: var(--display); text-wrap: balance; margin: 0; letter-spacing: -0.01em }
h1 { font-size: var(--fs-2xl); font-weight: 750 }
h2 { font-size: var(--fs-lg); font-weight: 650 }
.eyebrow { font: 600 var(--fs-xs)/1 var(--mono); text-transform: uppercase; letter-spacing: 0.08em; color: var(--muted) }
.meta { color: var(--muted); display: flex; flex-wrap: wrap; gap: 6px 18px; font-size: var(--fs-md) }
.meta b { color: var(--ink); font-weight: 600 }
.bar { display: flex; height: 12px; border-radius: var(--r-sm); overflow: hidden; background: var(--chip-bg) }
.bar span { display: block; height: 100% }
.legend { display: flex; flex-wrap: wrap; gap: 6px 16px; font: var(--fs-sm) var(--mono); color: var(--muted) }
.legend i { display: inline-block; width: 10px; height: 10px; border-radius: var(--r-sm); margin-right: 6px; vertical-align: -1px }
.num { font-variant-numeric: tabular-nums }
.phase { background: var(--panel); border: 1px solid var(--line); border-radius: var(--r-md); overflow: hidden }
.phase-head { display: grid; grid-template-columns: auto 1fr auto; gap: 4px 16px; align-items: center; padding: 16px 18px; border-bottom: 1px solid var(--line) }
.phase-id { font: 750 var(--fs-xl) var(--display); color: var(--accent) }
.phase-note { grid-column: 2 / 4; color: var(--muted); font-size: var(--fs-md); min-width: 0 }
.state { font: 600 var(--fs-xs) var(--mono); text-transform: uppercase; letter-spacing: 0.06em; padding: 3px 8px; border-radius: var(--r-sm); background: var(--chip-bg); white-space: nowrap }
.state.done { color: var(--pass) } .state.active { color: var(--accent) } .state.pending { color: var(--muted) }
.state.hold { color: var(--hold) } .state.skip { color: var(--skip); text-decoration: line-through }
.seg { border-top: 1px solid var(--line) }
.seg:first-of-type { border-top: 0 }
.seg summary { list-style: none; cursor: pointer; display: grid; grid-template-columns: 4.2rem minmax(0, 1fr) 7.5rem minmax(120px, 220px) auto; gap: 12px; align-items: center; padding: 11px 18px }
.seg summary::-webkit-details-marker { display: none }
.seg summary:hover { background: var(--chip-bg) }
.seg summary:focus-visible { outline: 2px solid var(--accent); outline-offset: -2px }
.seg-id { font: 600 var(--fs-md) var(--mono) }
.seg-name { min-width: 0 }
.seg-count { font: var(--fs-sm) var(--mono); color: var(--muted); text-align: right }
.seg[open] summary { background: var(--chip-bg) }
.cases { overflow-x: auto; padding: 4px 18px 14px }
table { border-collapse: collapse; width: 100%; font-size: var(--fs-md) }
th { text-align: left; font: 600 var(--fs-xs) var(--mono); text-transform: uppercase; letter-spacing: 0.06em; color: var(--muted); padding: 6px 8px; border-bottom: 1px solid var(--line) }
td { padding: 6px 8px; border-bottom: 1px solid var(--line); vertical-align: top }
td.id { font-family: var(--mono); white-space: nowrap }
/* links to the same case on the other pages (scripts/pages.ts), and the case a link opened (#case=TC-012) */
td.id .xl { display: flex; gap: 8px; font: 600 var(--fs-xs) var(--mono); margin-top: 2px }
td.id .xl a { color: var(--accent); text-decoration: none } td.id .xl a:hover { text-decoration: underline }
tr.focus td { background: var(--chip-bg) } tr.focus td.id { box-shadow: inset 3px 0 0 var(--accent) }
.r { font: 600 var(--fs-xs) var(--mono); padding: 2px 6px; border-radius: var(--r-sm); white-space: nowrap; color: var(--panel) }
.r.Pass { background: var(--pass) } .r.Fail { background: var(--fail) } .r.Blocked { background: var(--blocked) }
.r.Inconclusive { background: var(--inc) } .r.Notrun { background: var(--notrun) }
.flow { background: var(--panel); border: 1px solid var(--line); border-radius: var(--r-md); padding: 18px; display: grid; gap: 14px }
.steps { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 10px; counter-reset: s }
.step { border: 1px solid var(--line); border-radius: var(--r-sm); padding: 10px 12px; font-size: var(--fs-md); min-width: 0 }
.step b { display: block; font: 650 var(--fs-md) var(--display); margin-bottom: 2px }
.step .who { font: var(--fs-xs) var(--mono); color: var(--accent); text-transform: uppercase; letter-spacing: 0.06em }
.two { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 18px }
.box { background: var(--panel); border: 1px solid var(--line); border-radius: var(--r-md); padding: 16px 18px; min-width: 0 }
.box ul { margin: 8px 0 0; padding-left: 18px; display: grid; gap: 6px; font-size: var(--fs-md) }
.cp { font-size: var(--fs-sm); display: grid; gap: 10px; margin-top: 8px }
.cp div { border-left: 3px solid var(--line); padding-left: 10px }
.cp .t { font: var(--fs-xs) var(--mono); color: var(--muted) }
.usage .tbl { overflow-x: auto; margin-top: 10px }
.usage td, .usage th { white-space: nowrap }
.usage td.n, .usage th.n { text-align: right; font-variant-numeric: tabular-nums }
.usage tr.tot td { font-weight: 600; border-bottom: 0 }
.usage .none { color: var(--muted); font-style: italic }
.usage th.grp { text-align: center; border-bottom: 1px solid var(--line) }
.usage td.est { color: var(--accent); font-weight: 600 }
.usage td.acct, .usage th.acct { color: var(--muted) }
.usage td.acct { font-size: var(--fs-sm) }
.usage th { white-space: normal; vertical-align: bottom }
.usage td, .usage th { padding-inline: 6px }
.usage .eq { display: block; font: 400 var(--fs-xs) var(--mono); color: var(--muted) }
.usage tr.sub td { font-size: var(--fs-sm); color: var(--muted); padding-block: 3px }
.usage tr.sub td:first-child { padding-left: 22px }
.usage tr.sub td.est { color: var(--accent); font-weight: 400 }
.usage tr.round td { border-top: 2px solid var(--line) }
.usage.nosegs tr.sub { display: none }
.usage .tools { font-size: var(--fs-sm) }
#usage-box.nosegs.single .tbl { display: none }
.ufoot .how { margin: 0; flex: 1 1 260px; min-width: 0 }
details.whyd > summary { cursor: pointer; list-style-position: inside }
details.whyd > summary h3 { display: inline-flex }
.usage .tools button { font: 600 var(--fs-xs) var(--mono); color: var(--accent); background: var(--chip-bg); border: 1px solid var(--line); border-radius: var(--r-sm); padding: 3px 8px; cursor: pointer }
.usage .notes { color: var(--muted); font-size: var(--fs-sm); margin: 10px 0 0; display: grid; gap: 4px }
.stats { display: block; font: var(--fs-xs) var(--mono); color: var(--muted); margin-top: 3px }
code { font: 0.85em var(--mono); background: var(--chip-bg); padding: 1px 4px; border-radius: var(--r-sm) }
@media (max-width: 720px) {
  .two { grid-template-columns: 1fr }
  .seg summary { grid-template-columns: 3.6rem minmax(0, 1fr) auto; }
  .seg summary .bar, .seg summary .seg-count { display: none }
  .phase-head { grid-template-columns: auto 1fr }
  .phase-head .state { grid-column: 1 / 3; justify-self: start }
  .phase-note { grid-column: 1 / 3 }
}
.why-lead { margin: 6px 0 0; max-width: 80ch }
.why-cats { display: grid; gap: 18px; margin-top: 14px }
.why-cat h3 { font-size: var(--fs-md); font-weight: 650; display: flex; gap: 10px; align-items: baseline; flex-wrap: wrap }
.why-cat h3 .n { font: 600 var(--fs-sm) var(--mono); color: var(--blocked) }
.why-cat .clears { color: var(--muted); font-size: var(--fs-sm); margin: 2px 0 0 }
.why-cat ul { margin: 8px 0 0; padding: 0; list-style: none; display: grid; gap: 8px; font-size: var(--fs-md) }
.why-cat li { border-left: 3px solid var(--blocked); padding-left: 10px; min-width: 0 }
.why-cat li b { font-weight: 600 }
.why-cat .detail { color: var(--muted); font-size: var(--fs-sm) }
.why-cat .ids { font: var(--fs-sm)/1.6 var(--mono); overflow-wrap: anywhere }
.why-cat .ids a { color: inherit }
.why-cat .case { display: block; font-size: var(--fs-sm) }
.why-cat .tag { font: 600 var(--fs-xs) var(--mono); text-transform: uppercase; letter-spacing: 0.05em; color: var(--hold); background: var(--chip-bg); padding: 1px 6px; border-radius: var(--r-sm) }
.why-row { display: block; font-size: var(--fs-sm); color: var(--blocked); font-weight: 600; margin-top: 4px }
.run-name { font-size: var(--fs-md); color: var(--muted) }
.how { margin-top: 4px } .how summary { cursor: pointer; font-size: var(--fs-sm); color: var(--muted) } .how .notes { margin-top: 8px }
.history { display: grid; gap: 14px; margin-top: 18px; padding-top: 18px; border-top: 2px solid var(--line) }
.hist-head { display: flex; gap: 12px; align-items: baseline; flex-wrap: wrap }
details.hist > summary { cursor: pointer; font-size: var(--fs-sm); color: var(--muted); padding: 10px 18px }
.top { display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap }
.lang { display: inline-flex; border: 1px solid var(--line); border-radius: var(--r-pill); overflow: hidden; background: var(--panel) }
.lang button { font: 600 var(--fs-sm) var(--body); border: 0; background: transparent; color: var(--ink); padding: 5px 14px; cursor: pointer }
.lang button[aria-pressed="true"] { background: var(--ink); color: var(--panel) }
.lang button:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px }
.runpick { font: 600 var(--fs-sm) var(--mono); color: var(--ink); background: var(--panel); border: 1px solid var(--line); border-radius: var(--r-md); padding: 3px 6px; margin-right: 6px; max-width: 100%; vertical-align: 1px }
.runpick:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px }
.run-links { font-size: var(--fs-sm) }
.run-links a { color: var(--accent); white-space: nowrap }
@media (prefers-reduced-motion: reduce) { * { transition: none !important } }
</style>

<div class="wrap">
  <header style="display:grid;gap:10px">
    <div class="top"><div class="eyebrow" id="eyebrow"></div><div class="lang" role="group" aria-label="Language"><button type="button" data-l="en" aria-pressed="true">English</button><button type="button" data-l="zh" aria-pressed="false">中文</button></div></div>
    <h1>__TITLE__</h1>
    <div class="run-name" id="runname"></div>
    <div class="meta" id="meta"></div>
    <div class="bar" id="totalbar" aria-label="Results of the current run"></div>
    <div class="legend" id="legend"></div>
  </header>

  <section class="ubox usage nosegs" id="usage-box" aria-labelledby="usage-h">
    <div class="uh"><h2 id="usage-h">Time and plan usage · this run</h2><span class="uw" id="usage-when"></span></div>
    <div id="usage-strip"></div>
    <div class="tbl"><table id="usage"></table></div>
    <div class="ufoot"><span class="tools"><button type="button" aria-pressed="false" onclick="toggleSegs(this)">Show segments</button></span>
      <details class="how"><summary><span data-zh="這些數字怎麼算">How these figures are computed</span></summary><div class="notes" id="usage-notes"></div></details></div>
  </section>

  <section class="box why" id="blocked-box" aria-labelledby="blocked-h">
    <h2 id="blocked-h"></h2>
    <p class="why-lead" id="blocked-lead"></p>
    <div class="why-cats" id="blocked"></div>
  </section>

  <div id="phases" style="display:grid;gap:18px"></div>

  <div class="two">
    <section class="box"><h2><span data-zh="最近的檢查點">Recent checkpoints</span></h2><div class="cp" id="cps"></div></section>
    <section class="box"><h2><span data-zh="執行紀錄">Run log</span></h2><ul id="log"></ul></section>
  </div>

  <section class="flow" aria-labelledby="flow-h">
    <h2 id="flow-h"><span data-zh="一個區段怎麼跑">How a segment runs</span></h2>
    <div class="steps">
      <div class="step"><span class="who"><span data-zh="協調者">Orchestrator</span></span><b><span data-zh="交代一個區段">Brief a segment</span></b><span data-zh="你對話的這個聊天為每個區段啟動一個子代理，每個都從乾淨的上下文開始：接續執行資料夾、讀計畫與 run-state、執行 &lt;code&gt;run-log next&lt;/code&gt;。">The chat you talk to starts one subagent per segment, which begins with a clean context: resume the run folder, read the plan and run-state, run <code>run-log next</code>.</span></div>
      <div class="step"><span class="who"><span data-zh="階段開始">Phase start</span></span><b><span data-zh="關卡與政策阻擋">Gate and policy blocks</span></b><span data-zh="&lt;code&gt;init&lt;/code&gt; 把需要無法提供之條件的案例記為 Blocked；做一次 Seedance 預覽，再以 &lt;code&gt;gate video&lt;/code&gt; 記錄通過或失敗。"><code>init</code> records cases needing an unavailable fixture as Blocked; one Seedance preview, then <code>gate video</code> pass or fail.</span></div>
      <div class="step"><span class="who"><span data-zh="區段">Segment</span></span><b><span data-zh="跑一個區段">Run one segment</span></b><span data-zh="每個案例都在手機上執行、做完立刻記錄，使用 &lt;code&gt;waitfor&lt;/code&gt;、&lt;code&gt;pink&lt;/code&gt; 與 recipe，不手動逐步操作。">Each case on the phone, recorded right after it is done, using <code>waitfor</code>, <code>pink</code> and recipes instead of hand-driving.</span></div>
      <div class="step"><span class="who"><span data-zh="區段">Segment</span></span><b><span data-zh="記錄檔與檢查點">Logs and checkpoint</span></b><span data-zh="&lt;code&gt;pull-logs&lt;/code&gt;、&lt;code&gt;log-slice&lt;/code&gt;，把原因補到 Fail 與 Blocked 案例，再寫檢查點並回覆 10 行以內。"><code>pull-logs</code>, <code>log-slice</code>, causes added to Fail and Blocked cases, then the checkpoint and a 10-line reply.</span></div>
      <div class="step"><span class="who"><span data-zh="階段結束">Phase end</span></span><b><span data-zh="收尾">Wrap up the phase</span></b><span data-zh="總結、測試時間、Claude token、eBug 草稿與審核頁、報告。不送出任何 eBug。">Summary, test time, Claude tokens, eBug drafts and review page, report. Nothing is filed.</span></div>
    </div>
  </section>

  <section class="history" id="history" aria-labelledby="hist-h">
    <div class="hist-head"><h2 id="hist-h"><span data-zh="其他執行">Other runs</span></h2><span class="eyebrow" id="hist-sum"></span></div>
    <section class="box usage nosegs" aria-label="Time and plan usage of other runs">
      <h2><span data-zh="時間與方案用量 · 其他執行">Time and plan usage · other runs</span></h2>
      <div class="tools"><button type="button" aria-pressed="false" onclick="toggleSegs(this)">Show segments</button></div>
      <div class="tbl"><table id="usage-hist"></table></div>
    </section>
    <div id="hist-phases" style="display:grid;gap:14px"></div>
  </section>
</div>

<script>
/*__SHARED_JS__*/
let DATA = __DATA__;
const LIVE = __LIVE__;
// Language: English or 中文 for everything the page writes itself; run data (actions, notes, results text, log) stays
// as written in the files. The choice is remembered per browser (served by pages.ts: the tab bar's switch).
let LANG = 'en';
if (window.SPEC_AGENT_V2) LANG = window.SPEC_AGENT_V2.lang; else try { if (localStorage.getItem('plan-lang') === 'zh') LANG = 'zh'; } catch (e) {}
const tx = (en, zh) => LANG === 'zh' ? zh : en;
const RES = ['Pass', 'Fail', 'Blocked', 'Inconclusive', 'Not run'];
const RES_ZH = { 'Pass': '通過', 'Fail': '失敗', 'Blocked': '受阻', 'Inconclusive': '無法判定', 'Not run': '未執行' };
const resName = r => tx(r, RES_ZH[r] ?? r);
const STATE_ZH = { 'Skipped this round': '本輪略過', 'Deferred': '延後', 'Recorded': '已記錄', 'Recording complete': '記錄完成', 'In progress': '進行中', 'Pending': '待執行', 'Skipped': '略過' };
const stateName = s => tx(s, STATE_ZH[s] ?? s);
const COLOR = { 'Pass': 'var(--pass)', 'Fail': 'var(--fail)', 'Blocked': 'var(--blocked)', 'Inconclusive': 'var(--inc)', 'Not run': 'var(--notrun)' };
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
// the other pages, when scripts/pages.ts serves this one (window.SPEC_AGENT_V2); none for the static plan.html
const PAGES = window.SPEC_AGENT_V2?.pages ?? {};
const xlinks = id => (PAGES.review || PAGES.coverage || PAGES.results) ? `<div class="xl">${PAGES.review ? `<a href="${esc(PAGES.review)}#${encodeURIComponent(id)}">${tx('cases', '案例')} →</a>` : ''}${PAGES.results ? `<a href="${esc(PAGES.results)}#case=${encodeURIComponent(id)}">${tx('results', '結果')} →</a>` : ''}${PAGES.coverage ? `<a href="${esc(PAGES.coverage)}#case=${encodeURIComponent(id)}">${tx('coverage', '覆蓋率')} →</a>` : ''}</div>` : '';
let focusCase = '';
// The run shown at the top: ?run=<phase id> (the run switcher, or Results' 「progress of this run」 link), else the
// current run (phases.json "current", or the last round). The other phases are the earlier runs below it.
let pick = '';
// The phases of one run under way share the top of the page (P1 + P2). Rounds are whole runs: when two or more are
// under way at once (two phones, R5 and R6), each is shown on its own and the page opens on the first (user, 2026-12-15).
const curAll = () => DATA.phases.filter(p => p.current);
const splitCur = () => curAll().filter(p => p.round).length > 1;
const lead = () => splitCur() ? [curAll().find(p => p.round)] : curAll();
const picked = () => DATA.phases.some(p => p.id === pick) ? DATA.phases.filter(p => p.id === pick) : lead();
const isDefault = () => { const p = DATA.phases.find(x => x.id === pick), l = lead(); return !p || (l.length === 1 && l[0].id === pick); };
const resultsLink = p => PAGES.results && p.runDir ? `<a href="${esc(PAGES.results)}?run=${encodeURIComponent(p.runDir.replace(/^runs\/|\/$/g, ''))}">${tx('Results of this run', '這次執行的結果')} →</a>` : '';
const tally = cs => { const t = Object.fromEntries(RES.map(r => [r, 0])); cs.forEach(c => t[c.result in t ? c.result : 'Not run']++); return t; };
const bar = t => { const n = Object.values(t).reduce((a, b) => a + b, 0) || 1; return RES.map(r => t[r] ? `<span style="width:${t[r] / n * 100}%;background:${COLOR[r]}" title="${resName(r)} ${t[r]}"></span>` : '').join(''); };
const hm = ms => `${Math.floor(ms / 3600000)}h ${String(Math.round(ms / 60000) % 60).padStart(2, '0')}m`;
const tok = n => n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `${Math.round(n / 1e3)}k` : String(n);
const tokAll = u => u.input + u.cacheWrite + u.cacheRead + u.output;
// Codex's usage of a run made with it (tokens-codex.jsonl), shown beside Claude's and never in the seat estimate.
const cdx = s => s && s.codex && s.codex.messages ? s.codex : null;
// A run made with Codex (most of its weighted tokens are Codex's) shows its share of the Codex plan where a Claude run
// shows its share of the Claude seat (user, 2026-12-15): the estimate from the run's own limit window, and the account's
// readings at its first and last response (usage.codexPlan, lib/codex-usage.ts). Never divided by CB_SEAT.
const isCodex = s => !!cdx(s) && (s.codexWt || 0) > (s.wt || 0);
const codexAcct = ids => { const out = { h5: null, week: null, note: [], plan: '' };
  for (const id of ids) for (const w of (DATA.usage.codexPlan || {})[id]?.windows || []) { const k = w.minutes <= 360 ? 'h5' : 'week'; out[k] = (out[k] ?? 0) + (w.run.pctTo - w.run.pctFrom); out.note.push(`${w.run.pctFrom}% → ${w.run.pctTo}%`); out.plan = w.plan; }
  return out; };
const tokBoth = s => tokAll(s.tokens) + (cdx(s) ? tokAll(s.codex) : 0);
const bothTitle = s => cdx(s) ? `Claude: ${tokTitle(s.tokens)}\nCodex: ${tokTitle(s.codex)}` : tokTitle(s.tokens);
const num = n => n.toLocaleString('en-US');
const tokTitle = u => tx(`${u.messages} msgs · input ${num(u.input)} · cache write ${num(u.cacheWrite)} · cache read ${num(u.cacheRead)} · output ${num(u.output)}`,
  `${u.messages} 則訊息 · 輸入 ${num(u.input)} · 快取寫入 ${num(u.cacheWrite)} · 快取讀取 ${num(u.cacheRead)} · 輸出 ${num(u.output)}`);
const pct = (v, approx, none = tx('no readings', '無讀數')) => v == null ? `<span class="none">${none}</span>` : `${approx ? '≈' : ''}${cbPct(v)}`;
// "no readings" as a small note in a row's first cell (the Seat column carried it until 2026-12-10).
const noRead = s => s && !s.readings ? `<span class="eq">${tx('no readings', '無讀數')}</span>` : '';
const fmtP = v => v < 9.95 ? `${v.toFixed(1)}%` : `${Math.round(v)}%`;
// Every usage figure is a share of a 6.25× seat and nothing else (page-shared.js.tpl CB_SEAT; user 2026-12-10): the
// stored values (plan-% × the reading's proMultiplier) are divided by CB_SEAT wherever one is shown, notes included.
const seat5 = v => fmtP(v / CB_SEAT);
const statLine = s => s ? `<span class="stats num">${s.wall > s.test + 60000 ? `${tx('wall', '總時長')} ${hm(s.wall)} · ` : ''}${tx('test', '測試')} ${hm(s.test)}${s.idle ? ` · ${tx('idle', '閒置')} ${hm(s.idle)}` : ''} · <span title="${esc(bothTitle(s))}">${tok(tokBoth(s))} tokens${cdx(s) ? ` (Codex ${tok(tokAll(s.codex))})` : ''}</span>${s.est5 != null ? ` · ${tx('est. 5-hour', '估計 5 小時')} ${fmtP(s.est5 / CB_SEAT)}${s.estW != null ? ` · ${tx('weekly', '每週')} ~${fmtP(s.estW / CB_SEAT)}` : ''}` : ''}${s.fiveHour != null ? ` · ${tx('account total (shared)', '帳號合計（共用）')} ${pct(s.fiveHour / CB_SEAT, s.approx)} / ${pct(s.weekly == null ? s.weekly : s.weekly / CB_SEAT, s.approx)}` : ''}${s.est5 != null || s.fiveHour != null ? ` ${tx(`of a ${CB_SEAT}× seat`, `（${CB_SEAT}× 席位）`)}` : ''}</span>` : '';
const segBtnText = btn => { const shown = !btn.closest('.usage').classList.contains('nosegs'); btn.textContent = shown ? tx('Hide segments', '隱藏區段') : tx('Show segments', '顯示區段'); };
function toggleSegs(btn) { const u = btn.closest('.usage'); u.classList.toggle('nosegs'); btn.setAttribute('aria-pressed', String(!u.classList.contains('nosegs'))); segBtnText(btn); }
const utc = s => esc(cbWhen(s));
// One usage table per part of the page: the current run (with the notes) and the earlier runs.
function renderUsage(tableId, subset, totalLabel, emptyText) {
  const U = DATA.usage, C = U.calibration, ps = subset.filter(p => p.stats);
  if (!ps.length) { document.getElementById(tableId).innerHTML = `<tbody><tr><td class="none">${esc(emptyText)}</td></tr></tbody>`; }
  const z = { wall: 0, test: 0, idle: 0, gaps: 0, tokens: { input: 0, cacheWrite: 0, cacheRead: 0, output: 0, messages: 0 }, codex: { input: 0, cacheWrite: 0, cacheRead: 0, output: 0, messages: 0 }, codexWt: 0 };
  for (const p of ps) { for (const k of ['wall', 'test', 'idle', 'gaps']) z[k] += p.stats[k]; for (const k in z.tokens) { z.tokens[k] += p.stats.tokens[k]; z.codex[k] += p.stats.codex?.[k] ?? 0; } z.codexWt += p.stats.codexWt ?? 0; }
  // what the Codex estimates rest on: each model's intervals and weighted tokens per point (codex-limits.json)
  const codexBasis = () => { const seen = new Map(); for (const l of Object.values(U.codexPlan || {})) for (const w of l.windows || []) if (w.basis?.kind === 'model') seen.set(w.basis.model, w.basis);
    return seen.size ? ` (${[...seen].map(([m, b]) => tx(`${esc(m)}: ${b.ticks} intervals, ${tok(b.perPoint)} weighted tokens per point`, `${esc(m)}：${b.ticks} 個區間，每個百分點 ${tok(b.perPoint)} 加權 token`)).join('; ')})` : ''; };
  const codexTag = `<span class="eq">${tx('Codex plan', 'Codex 方案')}</span>`, noLimit = k => `<span class="none" title="${esc(tx(`The Codex logs show no ${k} limit for this run`, `Codex 紀錄中此執行沒有${k === '5-hour' ? ' 5 小時' : '每週'}上限`))}">—</span>`;
  const codexEst = s => `<td class="n est">${s.codexH5 == null ? noLimit('5-hour') : fmtP(s.codexH5) + codexTag}</td><td class="n est">${s.codexWeek == null ? noLimit('weekly') : '~' + fmtP(s.codexWeek) + codexTag}</td>`;
  const codexAcctCells = id => { const a = id ? codexAcct([id]) : null, c = v => v == null ? '<span class="none">—</span>' : `+${fmtP(v)}${codexTag}`; return `<td class="n acct">${a ? c(a.h5) : '<span class="none">—</span>'}</td><td class="n acct" title="${a ? esc(a.note.join(', ')) : ''}">${a ? c(a.week) : '<span class="none">—</span>'}</td>`; };
  const estCellsClaude = s => `<td class="n est">${s.est5 == null ? `<span class="none">${s.noTokens && cdx(s) ? `<span title="${esc(tx('Made with Codex: no part of the Claude seat', '以 Codex 執行：不計入 Claude 席位'))}">—</span>` : s.noTokens ? `<span title="${esc(tx('No messages in this run folder\'s tokens.jsonl yet: the computer that ran it has to build this page and commit the file', '此執行資料夾的 tokens.jsonl 尚無訊息：需由執行它的電腦建置此頁並 commit 該檔'))}">${tx('no token data yet', '尚無 token 資料')}</span>` : tx('no calibration', '未校準')}</span>` : fmtP(s.est5 / CB_SEAT)}</td><td class="n est">${s.estW == null ? '<span class="none">—</span>' : '~' + fmtP(s.estW / CB_SEAT)}</td>`;
  const estCells = s => isCodex(s) ? codexEst(s) : estCellsClaude(s);
  const acctCells = (h5, wk, approx) => `<td class="n acct">${pct(h5 == null ? h5 : h5 / CB_SEAT, approx, '—')}</td><td class="n acct">${pct(wk == null ? wk : wk / CB_SEAT, approx, '—')}</td>`;
  const gaps = n => tx(`${n} gap${n > 1 ? 's' : ''}`, `${n} 段閒置`);
  const row = (label, note, s, cls = '') => `<tr class="${cls}"><td>${label}${note}</td><td class="n">${hm(s.wall)}</td><td class="n">${hm(s.test)}</td><td class="n">${hm(s.idle)}${s.gaps ? `<span class="eq">${gaps(s.gaps)}</span>` : ''}</td><td class="n" title="${esc(bothTitle(s))}">${tok(tokBoth(s))}${cdx(s) ? `<span class="eq">Codex ${tok(tokAll(s.codex))} · ${tx('wtd', '加權')} ${tok(s.codexWt)}</span><span class="eq">Claude ${tok(tokAll(s.tokens))} · ${tx('wtd', '加權')} ${tok(s.wt ?? 0)}</span>` : s.wt != null ? `<span class="eq">${tx('wtd', '加權')} ${tok(s.wt)}</span>` : ''}</td>`;
  const acctFor = (s, id) => isCodex(s) ? codexAcctCells(id) : acctCells(s.fiveHour, s.weekly, s.approx);
  const sub = (label, s) => s ? row(label, '', s, 'sub') + estCells(s) + acctFor(s) + '</tr>' : '';
  const span = s => `<span class="eq">${esc(cbSpan(s.from, s.to, LANG))}</span>`;
  const ids = new Set(ps.map(p => p.id));
  const rounds = (U.rounds || []).map(r => ({ ...r, phases: r.phases.filter(id => ids.has(id)) })).filter(r => r.phases.length);
  const allRounds = U.rounds || [];
  const sum = k => ps.some(p => p.stats[k] != null) ? ps.reduce((a, p) => a + (p.stats[k] ?? 0), 0) : null;
  const body = rounds.map(r => r.phases.map(id => { const p = ps.find(x => x.id === id);
      return row(`<b>${esc(p.id)}</b> ${span(p.stats)}`, isCodex(p.stats) ? '' : noRead(p.stats), p.stats) + estCells(p.stats) + acctFor(p.stats, p.id) + '</tr>'
        + p.segments.map(s => sub(`<span title="${esc(s.name)}">${esc(s.id)}</span>`, s.stats)).join('') + sub(tx('wrap-up', '收尾'), p.wrapUp); }).join('')
    + (r.phases.length > 1 ? row(`${tx(`Round ${r.n} total`, `第 ${r.n} 輪合計`)} <span class="eq">${esc(r.phases.join(' + '))}</span>`, noRead(r), r, 'tot round') + estCells(r) + acctCells(r.readings ? r.fiveHour : null, r.readings ? r.weekly : null, r.approx) + '</tr>' : '')).join('');
  const outside = U.outside5 || U.outsideW ? `<tr><td>${tx('Outside any run', '執行以外')}</td><td class="n">—</td><td class="n">—</td><td class="n">—</td><td class="n">—</td><td class="n est">—</td><td class="n est">—</td>${acctCells(U.outside5, U.outsideW, U.approx)}</tr>` : '';
  const acctTitle = tx("Snapshot increments during the run's active time, including other users of the account", '執行期間帳號用量快照的增加量，包含帳號的其他使用者');
  if (ps.length) document.getElementById(tableId).innerHTML = `<thead><tr><th>${tx('Phase', '階段')}</th><th class="n">${tx('Wall', '總時長')}</th><th class="n">${tx('Test', '測試')}</th><th class="n" title="${tx('Gaps over 15 minutes', '超過 15 分鐘的間隔')}">${tx('Idle', '閒置')}</th><th class="n">${tx('Tokens', 'Token')}</th><th class="n" title="${tx('Weighted tokens × the calibrated rate, % of a 6.25× seat', '加權 token × 校準後的比率，6.25× 席位的 %')}">${tx('Est. 5-hour (6.25×)', '估計 5 小時（6.25×）')}</th><th class="n" title="${tx('5-hour estimate × the weekly ÷ 5-hour ratio, % of a 6.25× seat', '5 小時估計 × 每週 ÷ 5 小時比，6.25× 席位的 %')}">${tx('Est. weekly (6.25×)', '估計每週（6.25×）')}</th><th class="n acct" title="${acctTitle}">${tx('Acct 5-hour (6.25×)', '帳號 5 小時（6.25×）')}</th><th class="n acct" title="${acctTitle}">${tx('Acct weekly (6.25×)', '帳號每週（6.25×）')}</th></tr></thead><tbody>` +
    body + outside +
    (ps.length > 1 ? row(esc(totalLabel), '', { ...z, wt: sum('wt') }, 'tot round') + estCells(ps.every(p => p.stats.noTokens) ? { est5: null, estW: null, noTokens: true } : { est5: sum('est5'), estW: sum('estW') }) + acctCells(sum('fiveHour'), sum('weekly'), ps.some(p => p.stats.approx)) + '</tr>' : '') + '</tbody>';
  if (tableId !== 'usage') return;
  const box = document.getElementById('usage-box');
  box.classList.toggle('single', ps.length <= 1);
  document.getElementById('usage-when').textContent = ps.length ? `${ps.map(p => p.id).join(' + ')} · ${cbSpan(ps[0].stats.from, ps.at(-1).stats.to, LANG)}` : '';
  const anyAcct = k => ps.some(p => p.stats[k] != null) ? sum(k) : null;
  document.getElementById('usage-strip').innerHTML = ps.length ? cbUsageTiles({ ...z, tokens: tokAll(z.tokens), tokensTitle: bothTitle(z), codex: cdx(z) ? { tokens: tokAll(z.codex), wt: z.codexWt, plan: isCodex({ ...z, wt: sum('wt') }) ? { h5: sum('codexH5'), week: sum('codexWeek'), acct: codexAcct(ps.map(p => p.id)) } : null } : null, wt: sum('wt'), est5: sum('est5'), estW: sum('estW'), noTokens: ps.every(p => p.stats.noTokens),
    acct5: anyAcct('fiveHour'), acctW: anyAcct('weekly'), approx: ps.some(p => p.stats.approx), out5: U.outside5, outW: U.outsideW, outLabel: tx('outside any run', '執行以外') }, LANG) : `<span class="unone">${esc(emptyText)}</span>`;
  const L = U.latest, w = U.weights;
  const opm = t => t.messages ? t.output / t.messages : 0;
  const basisRound = C ? allRounds.find(r => r.phases.includes(C.basis)) : null;
  const models = o => Object.keys(o || {}).join(', ') || '?';
  const outNotes = C && basisRound ? allRounds.filter(r => r !== basisRound).map(r => {
    const per = r.phases.map(id => { const p = DATA.phases.find(x => x.id === id); return `${esc(id)} ${Math.round(opm(p.stats.tokens))}`; }).join(', ');
    const extra = C.rate != null ? Math.max(0, opm(basisRound.tokens) - opm(r.tokens)) * r.tokens.messages * w.output * C.rate : 0;
    const o = Math.round(opm(r.tokens)), ob = Math.round(opm(basisRound.tokens)), b = esc(C.basis), m = num(r.tokens.messages);
    return tx(`<span><b>Output may be under-recorded.</b> Round ${r.n} transcripts record ${o} output tokens per message (${per}; ${m} messages) against ${ob} in ${b}. If round ${r.n}'s output was really nearer ${b}'s, its estimate is too low: at ${ob} per message it would be about ${(extra / CB_SEAT).toFixed(1)} points higher (5-hour, of a ${CB_SEAT}× seat).</span>`,
      `<span><b>輸出可能記錄偏低。</b>第 ${r.n} 輪的對話紀錄每則訊息 ${o} 個輸出 token（${per}；${m} 則訊息），${b} 則是 ${ob}。若第 ${r.n} 輪的輸出其實接近 ${b}，它的估計就偏低：以每則 ${ob} 計算約再高 ${(extra / CB_SEAT).toFixed(1)} 個百分點（5 小時，${CB_SEAT}× 席位）。</span>`);
  }).join('') : '';
  const WB = C && C.weekBasis;
  const rateStr = C && C.rate != null ? (C.rate * 1e6 / CB_SEAT).toFixed(2) : '?';   // % of a 6.25× seat's 5-hour window per million weighted tokens
  const ratio = C && C.weekRatio != null ? C.weekRatio.toFixed(3) : '?';
  const notes = !C ? [tx(`<span><b>No calibration.</b> Add <code>library/usage-calibration.json</code> (<code>{ "basis": "P1", "fiveHourPct": 48, "seat": 6.25, "source": "…", "weekPerFiveHour": null }</code>) to show the token-rate estimate.</span>`,
      `<span><b>尚未校準。</b>加入 <code>library/usage-calibration.json</code>（<code>{ "basis": "P1", "fiveHourPct": 48, "seat": 6.25, "source": "…", "weekPerFiveHour": null }</code>）即可顯示依 token 率的估計。</span>`)] : [
    tx(`<span><b>Est. from token rate (the main figure).</b> Calibration (<code>library/usage-calibration.json</code>): ${esc(C.basis)}'s ${tok(C.basisWt)} weighted tokens = ${seat5(C.fiveHourPct * (C.seat || 1))} of a ${CB_SEAT}× seat's 5-hour window, so the rate is ${rateStr}% per million weighted tokens. Each row = its weighted tokens × that rate (weights: input ${w.input}, cache write ${w.cacheWrite}, cache read ${w.cacheRead}, output ${w.output}). Every figure is a share of a ${CB_SEAT}× Team seat.</span>`,
      `<span><b>依 token 率估計（主要數字）。</b>校準（<code>library/usage-calibration.json</code>）：${esc(C.basis)} 的 ${tok(C.basisWt)} 加權 token = ${CB_SEAT}× 席位 5 小時額度的 ${seat5(C.fiveHourPct * (C.seat || 1))}，所以比率是每百萬加權 token ${rateStr}%。每一列 = 它的加權 token × 這個比率（權重：輸入 ${w.input}、快取寫入 ${w.cacheWrite}、快取讀取 ${w.cacheRead}、輸出 ${w.output}）。每個數字都是 ${CB_SEAT}× Team 席位的比例。</span>`),
    tx(`<span><b>Weekly is rough.</b> ${esc(C.basis)} has no weekly reading, so weekly = the 5-hour estimate × ${ratio}${C.weekPerFiveHour != null ? ' (weekPerFiveHour in the calibration file)' : WB ? `, the weekly ÷ 5-hour ratio in the account's paired readings (weekly +${seat5(WB.weekly)} against 5-hour +${seat5(WB.fiveHour)} of a ${CB_SEAT}× seat, ${esc(cbSpan(WB.from, WB.to, LANG))}). Those readings include other users of the account and assume the seat's weekly limit scales like its 5-hour limit` : ' (no paired readings to take a ratio from)'}.</span>`,
      `<span><b>每週只是粗估。</b>${esc(C.basis)} 沒有每週讀數，所以每週 = 5 小時估計 × ${ratio}${C.weekPerFiveHour != null ? '（校準檔的 weekPerFiveHour）' : WB ? `，取自帳號成對讀數的每週 ÷ 5 小時比（每週 +${seat5(WB.weekly)}，5 小時 +${seat5(WB.fiveHour)}，以 ${CB_SEAT}× 席位計，${esc(cbSpan(WB.from, WB.to, LANG))}）。這些讀數包含帳號其他使用者的用量，並假設席位的每週上限與 5 小時上限同比例` : '（沒有成對讀數可算比例）'}。</span>`),
    tx(`<span><b>Assumes the same model and limits throughout:</b> the rate from ${esc(C.basis)} holds for every round only if the same model ran (transcripts: ${allRounds.map(r => `round ${r.n} ${esc(models(r.models))}`).join('; ')}) and the account's limits stayed those of a ${CB_SEAT}× seat (an older reading taken on another account size is converted to it in proportion to the size).</span>`,
      `<span><b>假設全程使用相同模型與上限：</b>${esc(C.basis)} 的比率只有在每一輪都用同一個模型時才適用（對話紀錄：${allRounds.map(r => `第 ${r.n} 輪 ${esc(models(r.models))}`).join('；')}），並假設帳號的上限一直是 ${CB_SEAT}× 席位的上限（在其他大小的帳號上取得的舊讀數，依大小等比換算成它）。</span>`),
  ];
  document.getElementById('usage-notes').innerHTML = [
    ...notes, outNotes,
    tx(`<span><b>Account total (shared) is muted on purpose.</b> It is the account's snapshot increments while the run was active (a 100% stop = one full window). The round-2 account was used heavily by someone else on another machine during P23 and P4 (user, 2026-10-21); their use is invisible to these transcripts, so this figure is far above this run's own use. The earlier token-ratio share (this run's tokens ÷ all tokens on this Mac) was dropped for the same reason: its denominator could not see the other user.</span>`,
      `<span><b>帳號合計（共用）刻意淡化顯示。</b>它是執行期間帳號用量快照的增加量（用到 100% 而停止 = 一整個額度）。第 2 輪的帳號在 P23 與 P4 期間被其他人在別台電腦大量使用（使用者，2026-10-21）；這些用量不在這裡的對話紀錄中，所以這個數字遠高於本次執行自己的用量。先前的 token 比例分攤（本次執行的 token ÷ 這台 Mac 的所有 token）也因同樣原因取消：分母看不到其他使用者。</span>`),
    tx(`<span><b>All figures are shares of a ${CB_SEAT}× seat.</b> 100% = one full 5-hour window (or week) of a ${CB_SEAT}× Team seat, the seat the team works on. Each usage snapshot stores the size of the account it was read on (<code>proMultiplier</code>, ${CB_SEAT} for every new reading); an older reading taken on another account size is converted to the ${CB_SEAT}× seat. A change of account size marks an account switch and starts a new round; no window spans it.${U.seatAssumed ? " Rows without a stored size inherit the previous row's." : ''} Plan % comes from ${U.snapshots} usage reading${U.snapshots === 1 ? '' : 's'}${U.markers ? ` and ${U.markers} account marker${U.markers === 1 ? '' : 's'}` : ''} (<code>runs/usage.jsonl</code>).</span>`,
      `<span><b>所有數字都是 ${CB_SEAT}× 席位的比例。</b>100% = ${CB_SEAT}× Team 席位（團隊使用的席位）的一整個 5 小時額度（或一週）。每筆用量快照都記錄讀取時的帳號大小（<code>proMultiplier</code>，新讀數一律為 ${CB_SEAT}）；在其他大小的帳號上取得的舊讀數會換算成 ${CB_SEAT}× 席位。帳號大小改變代表換了帳號，並開始新的一輪；額度不會跨過它。${U.seatAssumed ? '沒有記錄大小的列沿用前一列。' : ''}方案 % 來自 ${U.snapshots} 筆用量讀數${U.markers ? `與 ${U.markers} 個帳號標記` : ''}（<code>runs/usage.jsonl</code>）。</span>`),
    L ? tx(`<span>Latest reading ${esc(cbWhenZ(L.at, LANG))} (${L.seat === CB_SEAT ? `${CB_SEAT}× seat` : 'an older reading on another account size, that account\'s own %'}): 5-hour ${L.fiveHourPct ?? '?'}%${L.fiveHourResetsAt ? ` (resets ${utc(L.fiveHourResetsAt)})` : ''} · weekly ${L.weeklyPct ?? '?'}%${L.weeklyResetsAt ? ` (resets ${utc(L.weeklyResetsAt)})` : ''} of the plan.</span>`,
      `<span>最新讀數 ${esc(cbWhenZ(L.at, LANG))}（${L.seat === CB_SEAT ? `${CB_SEAT}× 席位` : '在其他大小帳號上取得的舊讀數，為該帳號自己的 %'}）：5 小時 ${L.fiveHourPct ?? '?'}%${L.fiveHourResetsAt ? `（${utc(L.fiveHourResetsAt)} 重設）` : ''} · 每週 ${L.weeklyPct ?? '?'}%${L.weeklyResetsAt ? `（${utc(L.weeklyResetsAt)} 重設）` : ''}（方案用量）。</span>`) : '',
    tx(`<span>Time as <code>run-log.ts time</code> (activity points per run folder; test = gaps up to 15 min). Claude tokens = input + cache write + cache read + output of the ${U.ledgerMessages ?? 0} messages in the run folders' <code>tokens.jsonl</code>, which every computer that builds this page tops up from its own transcripts (sessions and subagents that name the run folder, inside its active spans) and which is committed with the run, so every computer shows the same figures once it has pulled; "wtd" = weighted. A phase row includes its wrap-up.${U.codexMessages ? ` <b>Codex:</b> a run made with Codex keeps its ${U.codexMessages} responses in the run folder's <code>tokens-codex.jsonl</code> (<code>run-log.ts &lt;run dir&gt; usage --write</code>; this page tops up a run active in the last 36 hours); its tokens are weighted by Codex's own price ratios (cached input 0.1, output 8, assumed) and are no part of the Claude seat. <b>A run made with Codex shows its share of the Codex plan instead:</b> Codex logs the account's limit reading with every response, so the account figure is the reading at the run's last response minus the one at its first (whole percents, anyone else on the account included), and the estimate is each response's weighted tokens × its model's rate (<code>codex-limits.json</code> in the run folder). The reading is a whole percent, so between two rises in a row the account used exactly one point: a model's rate is 1 ÷ the upper quartile of the weighted tokens this computer used in each such interval, over every Codex session on the computer that ran the run${codexBasis()}. The approval reviewer's responses are no part of the plan's reading and count for nothing here. Others' use of the account shortens an interval, which is why the longer ones are taken.` : ''}</span>`,
      `<span>時間同 <code>run-log.ts time</code>（各執行資料夾的活動時間點；測試 = 15 分鐘以內的間隔）。Claude token = 輸入 + 快取寫入 + 快取讀取 + 輸出，取自各執行資料夾 <code>tokens.jsonl</code> 的 ${U.ledgerMessages ?? 0} 則訊息；每台建置此頁的電腦都會從自己的對話紀錄補進去（提到該執行資料夾的工作階段與子代理，在它的活動期間內），並隨執行一起 commit，所以 pull 之後每台電腦顯示的數字相同；「加權」= 加權後。階段列包含它的收尾。${U.codexMessages ? `<b>Codex：</b>以 Codex 執行的測試，其 ${U.codexMessages} 則回應記錄在執行資料夾的 <code>tokens-codex.jsonl</code>（<code>run-log.ts &lt;run dir&gt; usage --write</code>；最近 36 小時內有活動的執行會由此頁補上）；它的 token 依 Codex 自己的價格比加權（快取輸入 0.1、輸出 8，為假設值），不計入 Claude 席位。<b>以 Codex 執行的測試改顯示它占 Codex 方案的比例：</b>Codex 在每則回應都記錄帳號的上限讀數，所以帳號數字 = 執行最後一則回應時的讀數 − 第一則時的讀數（整數百分比，包含帳號上的其他人）；估計 = 每則回應的加權 token × 它的模型的比率（執行資料夾的 <code>codex-limits.json</code>）。讀數是整數百分比，所以連續兩次上升之間帳號剛好用了 1 個百分點：模型的比率 = 1 ÷ 這台電腦在每個這樣的區間內使用的加權 token 的上四分位數，取自執行此測試的電腦上所有 Codex 工作階段${codexBasis()}。核准審查者的回應不計入方案讀數，在此也不計。帳號上其他人的用量會讓區間變短，所以取較長的區間。` : ''}</span>`)
  ].join('');
}
// Blocked reasons. Group keys come from plan-page.ts: need:<n> (Blocked up front: the run can't provide <n>),
// gate:<n> (a failed gate), upstream (an earlier case failed), label:<text> (blocked-reasons.json), other.
const NEED = {
  'purchase': ['Purchase (no purchases, sandbox included)', '購買（不購買，沙盒也不行）'],
  'low-balance': ['Low credit balance', '低點數餘額'],
  'new-account': ['A new account with no creations', '沒有作品的新帳號'],
  'chat-count': ['Daily chat count', '每日對話次數'],
  'remote-config': ['Remote Config daily chat allowance', 'Remote Config 每日對話額度'],
  'voice': ['Spoken input', '語音輸入'],
  'full-generation': ['Full template journeys', '完整範本流程'],
  'stt-failure': ['Speech-to-text failure', '語音轉文字失敗'],
  'slow-generation': ['A generation that stays running long enough', '持續進行夠久的生成'],
  'video': ['A generated video', '已生成的影片'],
};
const GATE = { 'video': ['Video never generated', '影片始終沒有生成'] };
const OTHER = {
  'defect': ['Other defects', '其他缺陷'],
  'test-data': ['A specific fixture or setup the run couldn\'t make', '本次無法做出的特定測試資料或設定'],
  'observability': ['A result the app doesn\'t show', 'App 沒有顯示的結果'],
};
const whyLabel = (g, cat) => {
  const [k, v] = [g.split(':')[0], g.slice(g.indexOf(':') + 1)];
  const l = k === 'need' ? NEED[v] || [`Needs ${v}`, `需要 ${v}`] : k === 'gate' ? GATE[v] || [`Gate ${v} failed`, `${v} 關卡失敗`]
    : k === 'upstream' ? ['An earlier step failed', '前一步失敗'] : k === 'label' ? [v, v] : OTHER[cat] || ['Other', '其他'];
  return tx(l[0], l[1]);
};
const CAT = {
  'defect': ['Blocked by a defect', '因缺陷受阻', 'They come back once the defect is fixed; <code>run-log.ts retest</code> lists the ones a failed gate or an earlier step blocked.', '缺陷修好後就能再跑；<code>run-log.ts retest</code> 會列出因關卡失敗或前一步失敗而受阻的案例。'],
  'test-data': ['Test data the run can\'t set up', '本次無法準備的測試資料', 'They need an account, balance, fixture or setup this run can\'t provide. Ones marked "your rule" stay Blocked until you lift the rule.', '需要本次無法提供的帳號、餘額、測試資料或設定。標示「你的規則」的會一直受阻，直到你解除該規則。'],
  'observability': ['Can\'t be observed', '無法觀察', 'They need a way to see the result that the app and Pink don\'t give; RD has to add a switch or fixture.', '需要看到 App 與 Pink 都沒有提供的結果；需要 RD 加上開關或測試資料。'],
};
// "TC-084, TC-085, TC-086" → "TC-084–086"
const idRuns = ids => {
  const ns = ids.map(i => [i, Number(i.match(/(\d+)$/)?.[1])]).sort((a, b) => a[1] - b[1]), out = [];
  for (let i = 0; i < ns.length; i++) {
    let j = i; while (j + 1 < ns.length && ns[j + 1][1] === ns[j][1] + 1) j++;
    out.push(j > i ? `${ns[i][0]}–${ns[j][0].match(/(\d+)$/)[1]}` : ns[i][0]); i = j;
  }
  return out;
};
function renderBlocked(phases) {
  const bs = phases.flatMap(p => p.skip || p.hold ? [] : p.segments.flatMap(s => s.cases.filter(c => c.why).map(c => ({ ...c, phase: p.id, seg: s.id }))));
  const box = document.getElementById('blocked-box'); box.hidden = !bs.length; if (!bs.length) return;
  const cats = {}; for (const c of bs) ((cats[c.disp || 'other'] ??= {})[c.why.group] ??= []).push(c);
  const order = Object.keys(cats).sort((a, b) => Object.values(cats[b]).flat().length - Object.values(cats[a]).flat().length);
  const catName = k => CAT[k] ? tx(CAT[k][0], CAT[k][1]) : k;
  const n = k => Object.values(cats[k]).flat().length;
  document.getElementById('blocked-h').textContent = tx(`Why ${bs.length} cases are Blocked`, `${bs.length} 個案例為何受阻`);
  document.getElementById('blocked-lead').textContent = order.map(k => `${catName(k)}: ${n(k)}`).join(' · ');
  const link = c => `<a href="#${esc(c.phase)}--${esc(c.seg)}" data-open="${esc(c.phase)}--${esc(c.seg)}">${esc(c.id)}</a>`;
  document.getElementById('blocked').innerHTML = order.map(k => {
    const groups = Object.entries(cats[k]).sort((a, b) => b[1].length - a[1].length).map(([g, cs]) => {
      const need = g.startsWith('need:') ? g.slice(5) : '', why = need ? DATA.unavailable[need] || '' : '';
      const rule = /\buser\b|REQ-\d+/i.test(why) ? ` <span class="tag">${tx('your rule', '你的規則')}</span>` : '';
      const noted = cs.filter(c => c.why.note), plain = cs.filter(c => !c.why.note);
      const bySeg = {}; for (const c of plain) (bySeg[c.seg] ??= []).push(c);
      const idList = Object.entries(bySeg).map(([s, xs]) => `<span class="ids">${esc(s)}: ${idRuns(xs.map(c => c.id)).map(r => { const c = xs.find(x => x.id === r.split('–')[0]); return `<a href="#${esc(c.phase)}--${esc(s)}" data-open="${esc(c.phase)}--${esc(s)}">${esc(r)}</a>`; }).join(', ')}</span>`).join('<br>');
      return `<li><b>${esc(whyLabel(g, k))}</b> <span class="num">· ${cs.length}</span>${rule}${why ? `<div class="detail">${esc(why)}</div>` : ''}${idList ? `<div>${idList}</div>` : ''}${noted.map(c => `<span class="case">${link(c)} <span class="detail">${esc(c.why.note)}</span></span>`).join('')}</li>`;
    }).join('');
    return `<details class="why-cat whyd" id="why--${esc(k)}"${openSegs.has(`why--${k}`) ? ' open' : ''}><summary><h3>${esc(catName(k))} <span class="n">${n(k)}</span></h3></summary>${CAT[k] ? `<p class="clears">${tx(CAT[k][2], CAT[k][3])}</p>` : ''}<ul>${groups}</ul></details>`;
  }).join('');
}
document.addEventListener('click', e => { const a = e.target.closest('a[data-run]'); if (!a) return; e.preventDefault(); pick = a.dataset.run; render(); saveView(); window.scrollTo({ top: 0 }); });
// A case link in the Blocked panel opens its segment.
document.addEventListener('click', e => { const a = e.target.closest('a[data-open]'); if (a) { const d = document.getElementById(a.dataset.open); if (d) { d.open = true; fillDetails(d); } } });
// a segment's case table, drawn when the segment opens: a page holding every table of every run was 29,000 elements
function segTable(s) {
  const rows = s.cases.map(c => `<tr data-case="${esc(c.id)}"${c.id === focusCase ? ' class="focus"' : ''}><td class="id">${esc(c.id)}${c.origin ? ` <span class="eyebrow">${esc(c.origin)}</span>` : ''}${c.needs ? `<div class="eyebrow">${tx('needs', '需要')} ${esc(c.needs)}</div>` : ''}${xlinks(c.id)}</td><td>${esc(LANG === 'zh' && c.zh?.section || c.section)}</td><td>${esc(LANG === 'zh' && c.zh?.action || c.action)}</td><td><span class="r ${esc(c.result.replace(' ', ''))}">${esc(resName(c.result))}</span>${c.disp ? ` <span class="eyebrow">${esc(c.disp)}</span>` : ''}${c.why ? `<span class="why-row">${esc(whyLabel(c.why.group, c.disp))}</span>` : ''}${c.actual ? `<div class="actual">${esc(c.actual)}${c.at ? ` <span class="eyebrow">${esc(cbWhen(c.at))}</span>` : ''}</div>` : ''}</td></tr>`).join('');
  return `<table><thead><tr><th>${tx('Case', '案例')}</th><th>${tx('Section', '分區')}</th><th>${tx('Action', '操作')}</th><th>${tx('Result', '結果')}</th></tr></thead><tbody>${rows}</tbody></table>`;
}
function fillDetails(d) {
  if (d.matches('details.seg') && !d.querySelector('table')) { const [pid, sid] = d.id.split('--'), s = DATA.phases.find(p => p.id === pid)?.segments.find(x => x.id === sid); if (s) d.querySelector('.cases').innerHTML = segTable(s); }
  if (d.matches('details.hist') && !d.querySelector('details.seg')) { const p = DATA.phases.find(x => x.id === d.id.slice(6)); if (p) { const had = openSegs; openSegs = new Set(); d.insertAdjacentHTML('beforeend', phaseSegs(p)); openSegs = had; } }
}
const phaseSegs = p => p.segments.map(s => {
  const st = tally(s.cases), left = st['Not run'];
  const ss = p.skip ? ['skip', 'Skipped'] : left === 0 ? ['done', 'Recorded'] : left < s.cases.length ? ['active', 'In progress'] : ['pending', 'Pending'];
  const isOpen = openSegs.has(`${p.id}--${s.id}`);
  return `<details class="seg" id="${esc(p.id)}--${esc(s.id)}"${isOpen ? ' open' : ''}><summary><span class="seg-id">${esc(s.id)}</span><span class="seg-name">${esc(s.name)}${statLine(s.stats)}</span><span class="seg-count num">${s.cases.length - left}/${s.cases.length} ${tx('recorded', '已記錄')}</span><span class="bar">${bar(st)}</span><span class="state ${ss[0]}">${stateName(ss[1])}</span></summary>
    <div class="cases">${isOpen ? segTable(s) : ''}</div></details>`;
}).join('');
function phaseHtml(p, history) {
  const cs = p.segments.flatMap(s => s.cases), t = tally(cs);
  const state = p.skip ? ['skip', 'Skipped this round'] : p.hold ? ['hold', 'Deferred'] : t['Not run'] === 0 ? ['done', 'Recording complete'] : t['Not run'] < cs.length ? ['active', 'In progress'] : ['pending', 'Pending'];
  const head = `<div class="phase-head"><span class="phase-id">${esc(p.id)}</span><h2>${esc(p.name)} <span class="eyebrow num">${tx(`${cs.length} cases · ${p.segments.length} segments`, `${cs.length} 個案例 · ${p.segments.length} 個區段`)}</span></h2><span class="state ${state[0]}">${stateName(state[1])}${state[0] === 'done' && t.Blocked ? tx(` — ${t.Blocked} blocked`, ` — ${t.Blocked} 個受阻`) : ''}</span>
    <div class="phase-note">${esc(p.skip || p.hold || p.note || '')}${p.runDir ? ` <code>${esc(p.runDir)}</code>` : ''}${history ? statLine(p.stats) : ''}${history && p.runDir ? ` <span class="run-links">${resultsLink(p)} ${DATA.phases.length > 1 ? `<a href="?run=${encodeURIComponent(p.id)}" data-run="${esc(p.id)}">${tx('Show at the top', '移到最上方')} ↑</a>` : ''}</span>` : ''}</div><div class="bar" style="grid-column:1/-1">${bar(t)}</div></div>`;
  const histOpen = openSegs.has(`hist--${p.id}`);
  const body = history ? `<details class="hist" id="hist--${esc(p.id)}"${histOpen ? ' open' : ''}><summary>${tx(`Show ${p.segments.length} segments and their cases`, `顯示 ${p.segments.length} 個區段與其案例`)}</summary>${histOpen ? phaseSegs(p) : ''}</details>` : phaseSegs(p);
  return `<section class="phase" aria-label="${esc(p.id)}">${head}${body}</section>`;
}
let openSegs = new Set();
function render() {
openSegs = new Set([...document.querySelectorAll('details.seg[open], details.hist[open], details.whyd[open]')].map(d => d.id));
// Both parts keep the order the phases ran in; only the current run and the earlier runs are separated.
const cur = picked(), hist = DATA.phases.filter(p => !cur.includes(p));
const dflt = isDefault() || (splitCur() && cur.every(p => p.current));   // a round under way is a current run, whichever is shown
document.getElementById('usage-h').textContent = tx('Time and plan usage · this run', `時間與方案用量 · ${dflt ? '本次執行' : '這次執行'}`);
document.getElementById('eyebrow').textContent = tx(`Spec Agent v2 progress · ${dflt ? 'current run' : 'earlier run'}`, `測試表進度 · ${dflt ? '本次執行' : '先前的執行'}`);
// one button per run, newest first (as on Results); the current run's phases share a button
const split = splitCur();
const choices = split ? [...DATA.phases.filter(p => !p.current && (p.runDir || p.stats)), ...curAll()].reverse()
  : [...DATA.phases.filter(p => !p.current && (p.runDir || p.stats)), ...(DATA.phases.some(p => p.current) ? [null] : [])].reverse();
// one compact picker at the start of the run name line (no extra height): "R2 · 11-18", the current run marked
const opt = p => { const ps = p ? [p] : DATA.phases.filter(x => x.current), on = split ? cur[0]?.id === p.id : p ? !dflt && p.id === pick : dflt;
  const from = ps.map(x => x.stats?.from).filter(Boolean).sort()[0];
  return `<option value="${p ? esc(p.id) : ''}"${on ? ' selected' : ''}>${esc(ps.map(x => x.id).join(' + '))}${from ? ` · ${esc(cbWhen(from).slice(0, 5))}` : ''}${p && !(split && p.current) ? '' : ` · ${tx('current', '目前')}`}</option>`; };
const picker = choices.length > 1 ? `<select class="runpick" id="runpick" aria-label="${tx('Run', '執行')}">${choices.map(opt).join('')}</select>` : '';
renderUsage('usage', cur, dflt ? tx('This run', '本次執行') : tx('This run', '這次執行'), tx('No time recorded yet: the figures start with the first segment of this run.', '尚未記錄時間：數字從本次執行的第一個區段開始。'));
renderUsage('usage-hist', hist, tx('Other runs total', '其他執行合計'), tx('No other runs.', '沒有其他執行。'));
const all = cur.flatMap(p => p.skip || p.hold ? [] : p.segments.flatMap(s => s.cases));
const nowCase = cur.flatMap(p => p.skip || p.hold ? [] : p.segments.flatMap(s => s.cases.map(c => ({ ...c, seg: s.id })))).find(c => c.result === 'Not run');
const T = tally(all);
const links = cur.map(resultsLink).filter(Boolean);
document.getElementById('runname').innerHTML = picker + esc(cur.map(p => picker && cur.length === 1 ? p.name : `${p.id} · ${p.name}`).join(' · ')) + (links.length ? ` <span class="run-links">${links.length > 1 ? cur.filter(resultsLink).map(p => resultsLink(p).replace(/(→<\/a>)$/, `(${esc(p.id)}) $1`)).join(' ') : links[0]}</span>` : '');
const testedV = cur.map(p => p.name.match(/\btable v(\d+)/i)?.[1]).find(Boolean), lastAct = cur.map(p => p.stats?.to).filter(Boolean).sort().at(-1);
document.getElementById('meta').innerHTML = [
  [tx('Approved table', '核准的測試表'), `v${DATA.version} · ${tx(`${DATA.totalCases} cases`, `${DATA.totalCases} 個案例`)}`],
  // the table a run tested is often older than the approved one: its name says which (run plans name it)
  [tx('This run tested', dflt ? '本次執行測試' : '這次執行測試'), `${testedV ? `${tx('table', '測試表')} v${esc(testedV)} · ` : ''}${tx(`${all.length} cases`, `${all.length} 個案例`)}`],
  [tx('Build', '版本'), esc(cur.map(p => p.build).filter(Boolean).at(-1) || DATA.build)],
  [tx('Recorded', '已記錄'), `${all.length - T['Not run']} / ${all.length}`], ...(nowCase ? [[tx('Next', '下一個'), `${esc(nowCase.id)} (${esc(nowCase.seg)})`]] : []),
  ...(lastAct ? [[tx('Last run activity', '最後執行活動'), esc(cbWhenZ(lastAct, LANG))]] : []),
  [LIVE ? tx('Page updated', '頁面更新於') : tx('Generated', '產生於'), esc(cbWhenZ(DATA.generated, LANG))]
].map(([k, v]) => `<span>${k} <b class="num">${v}</b></span>`).join('');
document.getElementById('totalbar').innerHTML = bar(T);
document.getElementById('legend').innerHTML = RES.map(r => `<span><i style="background:${COLOR[r]}"></i>${resName(r)} <span class="num">${T[r]}</span></span>`).join('');
document.getElementById('phases').innerHTML = cur.map(p => phaseHtml(p, false)).join('');
renderBlocked(cur);
document.getElementById('history').hidden = !hist.length;
document.getElementById('hist-sum').textContent = hist.length ? `${hist.map(p => p.id).join(', ')} · ${tx(`${hist.reduce((n, p) => n + p.segments.reduce((m, s) => m + s.cases.length, 0), 0)} cases`, `${hist.reduce((n, p) => n + p.segments.reduce((m, s) => m + s.cases.length, 0), 0)} 個案例`)}` : '';
document.getElementById('hist-phases').innerHTML = hist.map(p => phaseHtml(p, true)).join('');
const rp = document.getElementById('runpick');
if (rp) rp.onchange = () => { pick = rp.value; focusCase = ''; render(); saveView(); window.scrollTo({ top: 0 }); };
const dirs = new Set(cur.map(p => p.runDir));
document.getElementById('cps').innerHTML = DATA.checkpoints.filter(c => dirs.has(`runs/${c.run}/`)).slice(0, 6).map(c => `<div><span class="t">${esc(cbWhenZ(c.time, LANG))} · ${tx('next', '下一個')} ${esc(c.next)}</span><br>${esc(c.text)}</div>`).join('') || `<div>${tx('No checkpoints yet for this run.', '本次執行還沒有檢查點。')}</div>`;
const own = cur.length === 1 ? cur[0].log : null;
document.getElementById('log').innerHTML = (own ?? DATA.log).map(l => `<li>${esc(l)}</li>`).join('');
}
// Fixed text carries its Chinese in data-zh; the English is kept in data-en the first time it is swapped.
function applyStatic() {
  document.querySelectorAll('[data-zh]').forEach(el => { if (el.dataset.en == null) el.dataset.en = el.innerHTML; el.innerHTML = LANG === 'zh' ? el.dataset.zh : el.dataset.en; });
  document.querySelectorAll('.usage .tools button').forEach(segBtnText);
  document.querySelectorAll('.lang button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.l === LANG)));
  document.documentElement.lang = LANG === 'zh' ? 'zh-Hant' : 'en';
}
function setLang(l) { LANG = l; try { localStorage.setItem('plan-lang', l); } catch (e) {} applyStatic(); render(); }
document.querySelectorAll('.lang button').forEach(b => b.addEventListener('click', () => setLang(b.dataset.l)));
// served by scripts/pages.ts: the tab bar holds the one language switch for every page
if (window.SPEC_AGENT_V2) { document.querySelector('.lang')?.remove(); addEventListener('spec-agent-v2-lang', e => { LANG = e.detail; applyStatic(); render(); }); }
// #case=TC-012 (a link from the review or coverage page): open the segment that runs it, in the current run when it
// is there, else the latest earlier run, and scroll to its row
function showCase() {
  const m = location.hash.match(/^#case=(.+)$/); if (!m) return;
  focusCase = decodeURIComponent(m[1]);
  const order = [...picked(), ...DATA.phases.filter(p => !picked().includes(p)).reverse()];
  const p = order.find(p => p.segments.some(s => s.cases.some(c => c.id === focusCase))); if (!p) return;
  const s = p.segments.find(s => s.cases.some(c => c.id === focusCase));
  render();
  // render() keeps whatever segments are open, so the live refresh leaves this one open too
  for (const id of [`hist--${p.id}`, `${p.id}--${s.id}`]) { const d = document.getElementById(id); if (d) { d.open = true; fillDetails(d); } }
  document.getElementById(`${p.id}--${s.id}`)?.querySelector(`tr[data-case="${CSS.escape(focusCase)}"]`)?.scrollIntoView({ block: 'center' });
}
addEventListener('hashchange', showCase);
// The open segments are kept in the address (?open=…), so a reload or a shared link opens them again, and for this
// browser tab, so leaving Progress for another page and coming back keeps them too.
const VIEW = `plan-view:${location.pathname}`;   // one address serves every table now: a view per table
function saveView() {
  const ids = [...document.querySelectorAll('details.seg[open], details.hist[open]')].map(d => d.id);
  const s = [pick && !isDefault() ? `run=${encodeURIComponent(pick)}` : '', ids.length ? `open=${ids.map(encodeURIComponent).join(',')}` : ''].filter(Boolean).join('&');
  try { history.replaceState(history.state, '', location.pathname + (s ? `?${s}` : '') + location.hash); sessionStorage.setItem(VIEW, s); } catch (e) {}
}
document.addEventListener('toggle', e => { if (e.target.matches?.('details.seg, details.hist')) { if (e.target.open) fillDetails(e.target); saveView(); } }, true);
applyStatic();
{ let s = location.search.slice(1); if (!s && !location.hash) try { s = sessionStorage.getItem(VIEW) ?? ''; } catch (e) {}
  pick = new URLSearchParams(s).get('run') ?? '';
  render();
  for (const id of (new URLSearchParams(s).get('open') ?? '').split(',').filter(Boolean)) { const d = document.getElementById(id); if (d) { d.open = true; fillDetails(d); } } }
showCase();
/*LIVE*/
// Served by `plan-page.ts --serve`: pick up each recorded case without a reload. Under scripts/pages.ts the tab bar
// redraws only when the data changed and patches only what differs; the 10 s check stays for the usage figures, which
// come from transcripts outside the library.
if (LIVE && window.SPEC_AGENT_V2?.check) { SPEC_AGENT_V2.onData = d => { DATA = d; render(); }; setInterval(() => SPEC_AGENT_V2.check(true), 10000); }
else if (LIVE) setInterval(async () => {
  try { const r = await fetch('data.json', { cache: 'no-store' }); if (r.ok) { DATA = await r.json(); render(); } } catch {}
}, 10000);
/*/LIVE*/
</script>
