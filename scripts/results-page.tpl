<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>__TITLE__</title>
<!-- tab icon (results: a check over a frame), different on each page so the browser tabs are easy to tell apart -->
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><rect width='32' height='32' rx='7' fill='%232f7d4f'/><path d='M9 16.5l4.5 4.5L23 11' stroke='white' stroke-width='3.2' fill='none' stroke-linecap='round' stroke-linejoin='round'/></svg>">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wght@500;650;750&family=Source+Sans+3:wght@400;600&family=JetBrains+Mono:wght@400;600&family=Noto+Sans+TC:wght@400;600;700&display=swap">
<style>
/*__SHARED_CSS__*/
/* Layout: a run picker and filters, then one card per case — what was done, what should happen, what happened and the
   screenshots that show it. Same palette as the run plan. */
body { padding-block: 28px 56px }
.wrap { display: grid; gap: 20px }
h1 { font: 750 var(--fs-2xl) var(--display); margin: 0; letter-spacing: -0.01em; text-wrap: balance }
.eyebrow { font: 600 var(--fs-xs)/1 var(--mono); text-transform: uppercase; letter-spacing: 0.08em; color: var(--muted) }
.top { display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap }
.lang { display: inline-flex; border: 1px solid var(--line); border-radius: var(--r-pill); overflow: hidden; background: var(--panel) }
.lang button { font: 600 var(--fs-sm) var(--body); border: 0; background: transparent; color: var(--ink); padding: 5px 14px; cursor: pointer }
.lang button[aria-pressed="true"] { background: var(--ink); color: var(--panel) }
.meta { color: var(--muted); font-size: var(--fs-md) }   /* a shared .cb-meta line */
.meta b { color: var(--ink); font-weight: 600 }
/* the run: one dropdown however many runs there are (user, 2026-12-03: a card per run had grown to two rows) */
.runrow { display: flex; flex-wrap: wrap; gap: 8px 16px; align-items: center }
.runpick { display: inline-flex; gap: 8px; align-items: center; font-weight: 600; min-width: 0; max-width: 100% }
#run { font-weight: 600; font-size: var(--fs-md); padding: 7px 10px }
.bar { display: flex; height: 12px; border-radius: var(--r-sm); overflow: hidden; background: var(--chip-bg) }
.bar span { display: block; height: 100% }
.tools { position: sticky; top: 0; z-index: 5; background: var(--bg); padding: 10px 0; display: grid; gap: 8px; border-bottom: 1px solid var(--line) }
/* two rows: what results to show (chips, then the count and the list's look), then where to look (filters, search) */
.trow { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; min-width: 0 }
.trow .end { margin-left: auto; display: inline-flex; gap: 14px; align-items: center }
.chip { font: 600 var(--fs-sm) var(--body); border: 1px solid var(--line); background: var(--panel); color: var(--ink); border-radius: var(--r-pill); padding: 5px 12px; cursor: pointer; display: inline-flex; gap: 6px; align-items: center }
.chip i { width: 9px; height: 9px; border-radius: var(--r-sm); display: inline-block }
.chip[aria-pressed="true"] { background: var(--ink); color: var(--panel); border-color: var(--ink) }
.chip .n { font: var(--fs-xs) var(--mono); opacity: 0.8 }
select, input[type="search"] { font: var(--fs-md) var(--body); color: var(--ink); background: var(--panel); border: 1px solid var(--line); border-radius: var(--r-md); padding: 6px 8px; min-width: 0 }
input[type="search"] { flex: 1 1 200px }
label.only { font-size: var(--fs-sm); color: var(--muted); display: inline-flex; gap: 6px; align-items: center }
.count { font: var(--fs-sm) var(--mono); color: var(--muted) }
.list { display: grid; gap: 10px }
.seg-h { font: 650 var(--fs-md) var(--display); margin: 14px 0 0; color: var(--muted) }
.case { background: var(--panel); border: 1px solid var(--line); border-left: 4px solid var(--notrun); border-radius: var(--r-md); scroll-margin-top: 70px }
.case > summary { list-style: none; cursor: pointer; display: grid; grid-template-columns: 5.2rem 5.6rem minmax(0, 1fr) auto auto; gap: 10px; align-items: baseline; padding: 9px 16px }
.case > summary::-webkit-details-marker { display: none }
.case > summary:hover { background: var(--chip-bg) }
.case .one { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: var(--fs-md) }
.case .facts { display: none; min-width: 0; gap: 4px 12px; flex-wrap: wrap; align-items: baseline }
.case[open] .one, .case[open] > summary .bug, .case[open] > summary > .disp { display: none }
.case[open] .facts { display: flex }
.case .facts > * { min-width: 0; overflow-wrap: anywhere }   /* a long token (a fixture name in mono) breaks at 320px */
.case > summary .res { margin-left: 0; justify-self: start }
.cbody { display: grid; gap: 10px; padding: 0 16px 14px } .cbody:empty { display: none }
.case.Pass { border-left-color: var(--pass) } .case.Fail { border-left-color: var(--fail) } .case.Blocked { border-left-color: var(--blocked) } .case.Inconclusive { border-left-color: var(--inc) }
.case.focus { box-shadow: 0 0 0 2px var(--accent) }
.head { display: flex; flex-wrap: wrap; gap: 6px 12px; align-items: baseline }
.cid { font: 600 var(--fs-md) var(--mono) }
.sec { color: var(--muted); font-size: var(--fs-md) }
.res { font: 600 var(--fs-xs) var(--mono); text-transform: uppercase; letter-spacing: 0.05em; padding: 3px 8px; border-radius: var(--r-sm); background: var(--chip-bg); margin-left: auto }
.res.Pass { color: var(--pass) } .res.Fail { color: var(--fail) } .res.Blocked { color: var(--blocked) } .res.Inconclusive { color: var(--inc) }
.disp { font: var(--fs-xs) var(--mono); color: var(--muted) }
.xl { display: flex; gap: 10px; font-size: var(--fs-sm) }
.xl a { color: var(--accent); text-decoration: none } .xl a:hover { text-decoration: underline }
.grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px 16px }
.grid h4 { margin: 0 0 2px; font: 600 var(--fs-xs) var(--mono); text-transform: uppercase; letter-spacing: 0.06em; color: var(--muted) }
.grid p { margin: 0; white-space: pre-wrap; overflow-wrap: anywhere }
.grid > div { padding: 10px 0 }
/* The two parts a reader looks for stand out (user, 2026-11-25): the Problem, a plain statement on top of the card across
   its width, and What happened, the run's own record, in a tinted box of the result's colour. */
.found { --tone: var(--muted); border: 1px solid color-mix(in srgb, var(--tone) 45%, var(--line)); border-left: 4px solid var(--tone); background: color-mix(in srgb, var(--tone) 7%, var(--panel)); border-radius: var(--r-md); padding: 10px 12px !important }
.found.Fail { --tone: var(--fail) } .found.Blocked { --tone: var(--blocked) } .found.Pass { --tone: var(--pass) } .found.Inconclusive { --tone: var(--inc) }
.found > h4, .problem > h4 { color: var(--tone); font-size: var(--fs-xs); font-weight: 700; margin-bottom: 6px }
.problem { --tone: var(--fail); border: 1px solid color-mix(in srgb, var(--tone) 55%, var(--line)); border-left: 4px solid var(--tone); background: color-mix(in srgb, var(--tone) 12%, var(--panel)); border-radius: var(--r-md); padding: 10px 12px }
.problem.Blocked { --tone: var(--blocked) } .problem.Pass { --tone: var(--pass) } .problem.Ruled { --tone: var(--notrun) }
.problem > h4 { margin: 0 0 6px; font-family: var(--mono); text-transform: uppercase; letter-spacing: 0.06em; display: flex; gap: 6px; align-items: center }
.problem > h4 svg { width: 14px; height: 14px }
.problem .pt { font-weight: 650; font-size: var(--fs-md) }
.problem p { margin: 0; font-weight: 600; overflow-wrap: anywhere }
.problem .sub { margin-top: 4px; font-weight: 400; font-size: var(--fs-sm); color: var(--muted) }
.why { margin-top: 6px; font-size: var(--fs-md); color: var(--blocked) }
.bug { font: 600 0.82em var(--mono); background: var(--panel); border: 1px solid var(--line); border-radius: var(--r-sm); padding: 0 4px; color: inherit; text-decoration: none }
a.bug:hover { border-color: var(--fail); color: var(--fail) }
/* What happened, for a failed case (user, 2026-11-25): first the problems, one line per eBug the case belongs to (its
   title in full, the ticket, how it is linked), then what the run recorded, one line per step when it names steps */
.prob, .steps { margin: 0; padding: 0; list-style: none; display: grid; gap: 5px }
.prob li { overflow-wrap: anywhere }
.prob .kd { font: var(--fs-xs) var(--mono); text-transform: uppercase; letter-spacing: 0.05em; color: var(--muted); white-space: nowrap }
.prob .none { color: var(--muted) }
.prob .bug { white-space: nowrap }
/* a phone: the three parts of a case under each other */
@media (max-width: 760px) { .grid { grid-template-columns: minmax(0, 1fr) } }
.steps li { overflow-wrap: anywhere; padding-left: 1.3em; position: relative }
.steps li::before { content: '·'; position: absolute; left: 0.3em; color: var(--muted); font-weight: 700 }
.steps li.ok { color: var(--muted) } .steps li.ok::before { content: '✓'; left: 0; color: var(--pass) }
.steps li.bad::before { content: '✕'; left: 0; color: var(--fail) }
</style>
</head>
<body>
<div class="wrap">
  <header style="display:grid;gap:12px">
    <div class="top"><div class="eyebrow" id="eyebrow"></div><div class="lang" role="group" aria-label="Language"><button type="button" data-l="en">English</button><button type="button" data-l="zh">中文</button></div></div>
    <h1 id="h"></h1>
    <div class="runrow"><label class="runpick"><span id="runl">Run</span><select id="run"></select></label><div class="meta cb-meta" id="meta"></div></div>
    <p class="small" id="note" style="margin:0" hidden></p>
    <div class="bar" id="bar"></div>
  </header>
  <div class="tools" id="tools">
    <div class="trow"><span id="rchips" class="cb-cluster" role="group" aria-label="Result"></span><span class="end"><span class="count" id="count" role="status" aria-live="polite"></span><label class="only"><input type="checkbox" id="compact"> <span id="compactl"></span></label></span></div>
    <div class="trow"><select id="seg" aria-label="Segment"></select><select id="disp" aria-label="Disposition"></select><select id="ev" aria-label="Evidence"></select><input type="search" id="q" autocomplete="off"></div>
  </div>
  <div class="list" id="list"></div>
</div>
<div class="lb" id="lb" role="dialog" aria-modal="true" aria-label="Screenshot"><div class="bar2"><button type="button" id="lbprev">←</button><button type="button" id="lbnext">→</button><span class="cap" id="lbcap"></span><button type="button" id="lbclose">✕</button></div><div class="stage"><img id="lbimg" alt=""></div></div>
<script>
/*__SHARED_JS__*/
let D = __DATA__;
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
// Language: English or 中文 for what the page writes itself and the case text (from the table's Chinese copy); what
// the run recorded (What happened, Blocked because) stays as recorded.
// Served by scripts/pages.ts the tab bar holds the switch; a static results.html keeps its own.
let L = 'en';
if (window.SPEC_AGENT_V2) L = window.SPEC_AGENT_V2.lang; else try { if (localStorage.getItem('spec-agent-v2-lang') === 'zh') L = 'zh'; } catch (e) {}
const T = {
  en: { eyebrow: 'Spec Agent v2 results', title: f => `${f} · Results`, run: 'Run', build: 'Build', cases: 'cases', recorded: 'Recorded', all: 'All',
    latest: 'Latest results', latestOpt: 'Latest results (each case at its newest)', runsGroup: n => `Runs, newest first (${n})`, latestMeta: 'Each case at its newest result', fromRuns: 'from', from: 'from', anyEv: 'Any evidence',
    allSeg: 'All segments', allDisp: 'All dispositions', search: 'Search ID, section, action, result or eBug', only: 'With screenshots only',
    compact: 'Compact list', attention: 'Needs attention', noBugF: 'Fail with no eBug', gone: n => `Screenshots for ${n} cases stay on the computer that ran the test, so they are not shown here.`, notHere: 'not on this computer',
    shown: (n, m) => `${n} of ${m}`, pre: 'Precondition', action: 'Action', expected: 'Expected result', actual: 'What happened', why: 'Blocked because',
    files: 'Other evidence', none: 'No case matches these filters.', noRuns: 'No run has recorded results yet (runs/*/results.csv).',
    review: 'cases', plan: 'progress', runPlan: 'Progress of this run', spec: 'coverage', report: 'report.md in the run folder', at: 'recorded', prio: 'priority', needs: 'needs', shot: 'screenshots',
    problem: 'Problem', problems: 'Problems', seen: 'What the run recorded', ebug: 'eBug', kind: { filed: 'filed from this run', known: 'existing ticket', mentioned: 'named in the result' }, noBug: 'No eBug linked', held: 'PM question · not filed', withBug: 'With an eBug',
    kindT: { filed: 'Filed from this run: the eBug draft names this case as a report step.', known: 'An existing ticket this failure repeats (the batch\'s dedupe list), so no new eBug was filed.', mentioned: 'An eBug code named in the recorded result.' },
    noBugT: 'No filed batch names this case and its result names no eBug code.',
    closedH: { fixed: 'eBug closed: counted as Pass', ruled: 'eBug ruled not a bug: counted as Pass' }, closedTag: { fixed: 'eBug closed', ruled: 'eBug ruled not a bug' },
    ruledH: { fixed: 'Fixed and verified again: counted as Pass', ruled: 'Ruled not a bug: counted as Pass' }, ruledTag: { fixed: 'fixed, verified', ruled: 'ruled not a bug' },
    closedP: { fixed: (was, run) => `${run} recorded ${was}, and the case has not been run since. Every eBug it failed on is closed in eCL (the fix was verified), so it counts as Pass.`,
      ruled: (was, run) => `${run} recorded ${was}, and the case has not been run since. Every eBug it failed on is finished in eCL and at least one was ruled not a bug (NAB), so it counts as Pass.` },
    ruledP: { fixed: (was, run) => `${run} recorded ${was}, and the case has not been run since. The eBug review marked its finding fixed and verified again, so no eBug was filed and it counts as Pass.`,
      ruled: (was, run) => `${run} recorded ${was}, and the case has not been run since. The eBug review ruled that this is not a bug, so it counts as Pass.` } },
  zh: { eyebrow: '測試表執行結果', title: f => `${f} · 結果`, run: '執行', build: '版本', cases: '個案例', recorded: '記錄時間', all: '全部',
    latest: '最新結果', latestOpt: '最新結果（各案例的最新一次）', runsGroup: n => `各次執行，由新到舊（${n}）`, latestMeta: '各案例取最新一次的結果', fromRuns: '來自', from: '來自', anyEv: '全部證據',
    allSeg: '全部段落', allDisp: '全部歸類', search: '搜尋 ID、區段、操作、結果或 eBug', only: '只看有截圖的',
    compact: '精簡清單', attention: '需要處理', noBugF: '失敗但沒有 eBug', gone: n => `${n} 個案例的截圖留在執行測試的電腦上，這裡不會顯示。`, notHere: '不在這台電腦上',
    shown: (n, m) => `${n} / ${m}`, pre: '前置條件', action: '操作', expected: '預期結果', actual: '實際情況', why: '受阻原因',
    files: '其他證據', none: '沒有符合篩選條件的案例。', noRuns: '還沒有任何執行記錄結果（runs/*/results.csv）。',
    review: '案例', plan: '進度', runPlan: '這次執行的進度', spec: '覆蓋率', report: '執行資料夾內的 report.md', at: '記錄於', prio: '優先度', needs: '需要', shot: '張截圖',
    problem: '問題', problems: '問題', seen: '執行紀錄', ebug: 'eBug', kind: { filed: '本次執行開立', known: '既有單', mentioned: '結果中提及' }, noBug: '未連結 eBug', held: 'PM 問題 · 未開單', withBug: '有 eBug 的',
    kindT: { filed: '本次執行開立：eBug 草稿把此案例列為報告步驟。', known: '此失敗重複的既有單（該批的去重清單），因此沒有另開新單。', mentioned: '記錄的結果中提到的 eBug 編號。' },
    noBugT: '沒有任何已開立的批次列出此案例，結果中也沒有 eBug 編號。',
    closedH: { fixed: 'eBug 已關閉：計為通過', ruled: 'eBug 判定非 bug：計為通過' }, closedTag: { fixed: 'eBug 已關閉', ruled: 'eBug 判定非 bug' },
    ruledH: { fixed: '已修正並重驗：計為通過', ruled: '判定非 bug：計為通過' }, ruledTag: { fixed: '已修正重驗', ruled: '判定非 bug' },
    ruledP: { fixed: (was, run) => `${run} 記錄為${RES_ZH[was] ?? was}，之後沒有再執行。eBug 審核時此問題已修正並重驗，因此沒有開單，計為通過。`,
      ruled: (was, run) => `${run} 記錄為${RES_ZH[was] ?? was}，之後沒有再執行。eBug 審核時判定這不是 bug，因此計為通過。` },
    closedP: { fixed: (was, run) => `${run} 記錄為${RES_ZH[was] ?? was}，之後沒有再執行。此案例失敗所對應的 eBug 在 eCL 都已關閉（修正已驗證），因此計為通過。`,
      ruled: (was, run) => `${run} 記錄為${RES_ZH[was] ?? was}，之後沒有再執行。此案例失敗所對應的 eBug 在 eCL 都已結案，且至少一張判定非 bug（NAB），因此計為通過。` } },
};
const t = k => T[L][k] ?? T.en[k];
// Ruled: no longer given (user, 2026-12-17: a case ruled not a bug counts as Pass, lib/closed-bugs.ts); kept so an old
// link with res=Ruled still opens
const RES = ['Pass', 'Fail', 'Ruled', 'Blocked', 'Inconclusive', 'Not run'];   // the order of Progress's bar and legend too
const ATTN = ['Fail', 'Blocked', 'Inconclusive'], IMG = /\.(png|jpe?g|webp)$/i;
const RES_ZH = { Pass: '通過', Fail: '失敗', Ruled: '非 bug', Blocked: '受阻', Inconclusive: '無法判定', 'Not run': '未執行' };
const resName = r => L === 'zh' ? RES_ZH[r] ?? r : r === 'Ruled' ? 'Not a bug' : r;
const COLOR = r => `var(--${({ Pass: 'pass', Fail: 'fail', Blocked: 'blocked', Inconclusive: 'inc' })[r] ?? 'notrun'})`;
const PAGES = window.SPEC_AGENT_V2?.pages ?? {};
// served (not a results.html file): the list asks for small copies; the viewer always opens the original
const THUMB = location.protocol === 'file:' ? '' : '?thumb';
const fmt = s => s ? cbWhen(s) : '';
// eBug codes in a result (DRI261898P0001, DRI261893-0124) stand out and open the ticket in eCL (the address the
// ebug-tr-filer skill prescribes)
const ECL = code => `https://ecl.cyberlink.com/Ebug/eBugHandle/HandleMainEbug.asp?BugCode=${encodeURIComponent(code)}`;
const bugs = s => esc(s).replace(/\b([A-Z]{3}\d{6}(?:P|-)\d{4})\b/g, c => `<a class="bug" href="${ECL(c)}" target="_blank" rel="noopener noreferrer">${c}</a>`);
const BUG_ICON = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><ellipse cx="8" cy="9.5" rx="3.6" ry="4.5"/><path d="M8 5v9M4.4 8H1.8M14.2 8h-2.6M4.6 11.6l-2 1.6M11.4 11.6l2 1.6M5 6l-1.6-1.6M11 6l1.6-1.6M6 4.6a2 2 0 0 1 4 0"/></svg>';
// the problems of a failed case: one line per eBug it belongs to, with the ticket's title in full
// The Problem block on top of a failed or blocked case: what is wrong, in one plain statement. A failed case names its
// eBugs (the ticket's title in full, the ticket, how it is linked); with no eBug linked it is the first sentence the run
// recorded (run.md: a Fail's text opens with the problem). A blocked case says why.
const firstSentence = x => { const s = String(x || '').replace(/\s+/g, ' ').trim(), m = s.match(/^.{40,}?[.。](?=\s|$)/); return m ? m[0] : s.length > 260 ? `${s.slice(0, 259)}…` : s; };
function problems(c) {
  // Latest results: a Fail counted by what eCL says about its eBugs, with what was recorded and each eBug's status
  if (c.closed) { const x = c.closed, by = x.bugs.length ? 'closed' : 'ruled';   // by its eBugs, or by the eBug review's ruling alone
    const li = [...x.bugs.map(b => { const e = c.ebugs.find(y => y.code === b.code); return `<li>${e?.title ? `<span class="pt">${esc(e.title)}</span> ` : ''}<a class="bug" href="${ECL(b.code)}" target="_blank" rel="noopener noreferrer">${esc(b.code)}</a> <span class="kd">${esc(b.status)}</span></li>`; }),
      ...(x.rulings ?? []).map(r => `<li><span class="pt">${bugs(r.text)}</span>${r.entry ? ` <span class="kd">${esc(r.entry)}</span>` : ''}</li>`)];
    return `<div class="problem Pass"><h4>${BUG_ICON}${t(`${by}H`)[x.state]}</h4><p>${esc(t(`${by}P`)[x.state](x.was, c.fromName ?? ''))}</p><ul class="prob">${li.join('')}</ul></div>`; }
  if (c.result === 'Blocked' && c.why) return `<div class="problem Blocked"><h4>${t('why')}</h4><p>${esc(c.why)}${c.group ? ` <span class="disp">${esc(c.group)}</span>` : ''}</p></div>`;
  if (c.result !== 'Fail') return '';
  const li = c.ebugs.map(b => `<li title="${esc(t('kindT')[b.kind])}">${b.title ? `<span class="pt">${esc(b.title)}</span> ` : ''}<a class="bug" href="${ECL(b.code)}" target="_blank" rel="noopener noreferrer">${esc(b.code)}</a> <span class="kd">${esc(t('kind')[b.kind])}</span></li>`);
  const body = li.length ? `<ul class="prob">${li.join('')}</ul>` : `<p>${bugs(firstSentence(c.actual)) || '—'}</p><div class="sub" title="${esc(t('noBugT'))}">${esc(c.disp === 'question' ? t('held') : t('noBug'))}</div>`;
  return `<div class="problem"><h4>${BUG_ICON}${li.length > 1 ? t('problems') : t('problem')}</h4>${body}</div>`;
}
// what the run recorded: a result that names its steps ("Step 1 (…): … pass. Step 2: … defect …") reads one line per
// step, a step that passed marked ✓ and one the text calls a defect, a failure or a PM question ✕; anything else as written
const STEP = /^steps? \d/i;
function recorded(c) {
  const parts = c.actual.split(/(?<=[.;]\s)(?=[Ss]teps? \d+(?:\s*[–-]\s*\d+)?\s*[(:,])/).map(x => x.trim()).filter(Boolean);
  if (parts.filter(x => STEP.test(x)).length < 2) return `<p>${bugs(c.actual) || '—'}</p>`;
  const kind = x => !STEP.test(x) ? '' : /\bpass(?:ed)?\)?[.;]?$/i.test(x) ? 'ok' : /\b(?:defect|fail(?:s|ed|ure)?|PM question)\b/i.test(x) ? 'bad' : '';
  return `<ul class="steps">${parts.map(x => `<li class="${kind(x)}">${bugs(x)}</li>`).join('')}</ul>`;
}

// ev: the Evidence filter, one of '', 'shots' (with screenshots), 'bug' (with an eBug), 'nobug' (failed with no eBug)
let run = null, res = 'attention', seg = '', disp = '', q = '', ev = '', focus = '', shots = [], at = 0;
// every case shows its whole record (user, 2026-11-06); Compact list folds them to one line each. flip: the cases opened
// or closed by hand against that, kept across redraws
let compact = false; try { compact = !!localStorage.getItem('results-compact'); } catch (e) {}
const flip = new Set(), isOpen = id => compact ? flip.has(id) : !flip.has(id);
// another run's cases are fetched when it is opened, and kept (a static results.html has them all)
const loaded = {};
async function ensure(r) { if (!r || r.cases) return; if (!loaded[r.id]) { const x = await fetch(`run.json?id=${encodeURIComponent(r.id)}`, { cache: 'no-store' }); loaded[r.id] = await x.json(); } r.cases = loaded[r.id]; }
// Progress shows a run that has a phase (its run-state names one: P1, R2, MUI); design passes and rechecks have none
const planOf = r => PAGES.plan && r.phase ? `${PAGES.plan}?run=${encodeURIComponent(r.phase)}` : '';
const runName = r => r.all ? t('latest') : r.phase || r.id.replace(/^\d{4}-\d{2}-\d{2}-/, '').toUpperCase();
// the runs and, first, 「Latest results」: each case at its newest result from any run (the Dashboard's Pass, Fail, Blocked)
const ALL = () => D.latest ? [D.latest, ...D.runs] : D.runs;
// with no run named the page opens on 「Latest results」 (user, 2026-12-03), as the Dashboard's figures do
const FIRST = () => ALL()[0];

function header() {
  document.documentElement.lang = L === 'zh' ? 'zh-Hant' : 'en';
  $('eyebrow').textContent = t('eyebrow');
  $('h').textContent = t('title')(D.title);
  document.querySelectorAll('.lang button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.l === L)));
  // the run: 「Latest results」, then every run newest first, each with its date and size; the chosen run's counts are
  // on the result chips below, so the list stays one line per run
  $('runl').textContent = t('run');
  const opt = (r, i) => `<option value="${i}"${r === run ? ' selected' : ''}>${esc(r.all ? t('latestOpt') : `${runName(r)} · ${cbWhen(r.first).slice(0, 5)} · ${r.n} ${t('cases')}`)}</option>`;
  $('run').innerHTML = ALL().map((r, i) => r.all ? opt(r, i) : '').join('') + (D.runs.length ? `<optgroup label="${esc(t('runsGroup')(D.runs.length))}">${ALL().map((r, i) => r.all ? '' : opt(r, i)).join('')}</optgroup>` : '');
  if (!run) { $('meta').textContent = ''; $('bar').innerHTML = ''; return; }
  $('meta').innerHTML = [run.all ? `<span>${esc(t('latestMeta'))}${run.from?.length ? `, ${t('fromRuns')} <b>${esc(run.from.join(', '))}</b>` : ''}</span>` : `<span>${t('run')} <b>${esc(run.id)}</b></span>`, run.build && `<span>${t('build')} <b>${esc(run.build)}</b></span>`,
    `<span>${t('recorded')} <b>${esc(cbSpan(run.first, run.last, L))}</b></span>`, run.report && `<span>${t('report')}</span>`,
    planOf(run) && `<span><a href="${esc(planOf(run))}">${t('runPlan')} →</a></span>`].filter(Boolean).join('');
  const gone = run.cases.filter(c => !c.shots.length && c.files.some(f => IMG.test(f))).length;
  $('note').hidden = !gone; $('note').textContent = gone ? t('gone')(gone) : '';
  const n = run.cases.length || 1, c = tally(run.cases);
  $('bar').innerHTML = RES.filter(r => c[r]).map(r => `<span style="width:${c[r] / n * 100}%;background:${COLOR(r)}" title="${resName(r)} ${c[r]}"></span>`).join('');
}
const tally = cs => cs.reduce((m, c) => (m[c.result] = (m[c.result] ?? 0) + 1, m), {});
function tools() {
  const cs = run?.cases ?? [], c = tally(cs);
  const attn = ATTN.reduce((n, r) => n + (c[r] ?? 0), 0);
  $('rchips').innerHTML = `<button type="button" class="chip" data-r="attention" aria-pressed="${res === 'attention'}">${t('attention')} <span class="n">${attn}</span></button><button type="button" class="chip" data-r="all" aria-pressed="${res === 'all'}">${t('all')} <span class="n">${cs.length}</span></button>`
    + RES.filter(r => c[r]).map(r => `<button type="button" class="chip" data-r="${r}" aria-pressed="${res === r}"><i style="background:${COLOR(r)}"></i>${resName(r)} <span class="n">${c[r]}</span></button>`).join('');
  $('rchips').querySelectorAll('button').forEach(b => b.onclick = () => { res = b.dataset.r; render(); });
  const segs = [...new Set(cs.map(c => c.seg).filter(Boolean))], disps = [...new Set(cs.map(c => c.disp).filter(Boolean))].sort();
  $('seg').innerHTML = `<option value="">${t('allSeg')}</option>` + segs.map(s => `<option${s === seg ? ' selected' : ''}>${esc(s)}</option>`).join('');
  $('disp').innerHTML = `<option value="">${t('allDisp')}</option>` + disps.map(s => `<option${s === disp ? ' selected' : ''}>${esc(s)}</option>`).join('');
  $('q').placeholder = t('search'); $('compactl').textContent = t('compact');
  // Evidence (user, 2026-12-03: three checkboxes made one choice); screenshots only where some are on this computer
  const evs = [['', t('anyEv')], ...(cs.some(c => c.shots.length) || ev === 'shots' ? [['shots', t('only')]] : []), ['bug', t('withBug')], ['nobug', t('noBugF')]];
  $('ev').innerHTML = evs.map(([v, l]) => `<option value="${v}"${v === ev ? ' selected' : ''}>${esc(l)}</option>`).join('');
}
const match = c => (res === 'all' || (res === 'attention' ? ATTN.includes(c.result) : c.result === res)) && (!seg || c.seg === seg) && (!disp || c.disp === disp) && (ev !== 'shots' || c.shots.length)
  && (ev !== 'bug' || c.ebugs.length) && (ev !== 'nobug' || (c.result === 'Fail' && !c.ebugs.length))
  && (!q || [c.id, c.section, c.action, c.expected, ...Object.values(c.zh ?? {}), c.actual, c.why, c.disp, ...c.ebugs.flatMap(b => [b.code, b.title])].join(' ').toLowerCase().includes(q));
function cardBody(c) {
  const links = [PAGES.review && `<a href="${esc(PAGES.review)}#${encodeURIComponent(c.id)}">${t('review')} →</a>`,
    PAGES.plan && `<a href="${esc(planOf(run) || PAGES.plan)}#case=${encodeURIComponent(c.id)}">${t('plan')} →</a>`,
    PAGES.coverage && `<a href="${esc(PAGES.coverage)}#case=${encodeURIComponent(c.id)}">${t('spec')} →</a>`].filter(Boolean).join('');
  return `${problems(c)}<div class="grid">
    <div>${c.pre ? `<h4>${t('pre')}</h4><p class="small">${esc(ZT(c, 'pre'))}</p>` : ''}<h4>${t('action')}</h4><p>${esc(ZT(c, 'action'))}</p></div>
    <div><h4>${t('expected')}</h4><p>${esc(ZT(c, 'expected'))}</p></div>
    <div class="found ${esc((c.closed?.was ?? c.result).replace(' ', ''))}"><h4>${t('actual')}</h4>${recorded(c)}${c.files.length ? `<div class="small" style="margin-top:6px">${t('files')}: ${c.files.map(esc).join(' ')}${!c.shots.length && c.files.some(f => IMG.test(f)) ? ` (${t('notHere')})` : ''}</div>` : ''}</div>
  </div>
  ${c.shots.length ? `<div class="shots">${c.shots.map((s, i) => `<button type="button" data-c="${esc(c.id)}" data-i="${i}" title="${esc(s.name)}"><img loading="lazy" src="${esc(s.src)}${THUMB}" alt="${esc(c.id)} ${esc(s.name)}"><span>${esc(s.name)}</span></button>`).join('')}</div>` : ''}
  <div class="xl">${links}<span class="disp" style="margin-left:auto">${esc(c.seg)} · ${t('at')} ${fmt(c.at)}</span></div>`;
}
// one line per case (a failed case: its eBug's title, the problem), the whole record when it is opened: the finding and
// its eBug can be scanned down the page
// the table's Chinese reading copy of a case field in 中文 mode (cases.zh-Hant.csv, fresh rows only), else the English
const ZT = (c, k) => (L === 'zh' && c.zh?.[k]) || c[k];
const oneLine = c => { const s = String(((c.result === 'Fail' || c.closed) && c.ebugs.find(b => b.title)?.title) || (c.result === 'Blocked' && c.why) || c.actual || c.why || '').replace(/\s+/g, ' ').trim(), m = s.match(/^.{40,}?[.。](?=\s|$)/);
  const x = m ? m[0] : s; return x.length > 170 ? `${x.slice(0, 169)}…` : x; };
function card(c) {
  const k = esc(c.result.replace(' ', '')), on = isOpen(c.id), bug = c.ebugs[0];
  return `<details class="case ${k}${c.id === focus ? ' focus' : ''}" id="c-${esc(c.id)}" data-id="${esc(c.id)}"${on ? ' open' : ''}><summary><span class="cid">${esc(c.id)}</span><span class="res ${k}">${esc(resName(c.result))}</span><span class="one">${esc(oneLine(c))}</span><span class="facts">${c.from ? `<span class="disp" title="${esc(c.from)}">${t('from')} ${esc(c.fromName)}</span>` : ''}<span class="sec">${esc(ZT(c, 'section'))}</span>${c.prio ? `<span class="disp">${t('prio')} ${esc(c.prio)}</span>` : ''}${c.needs ? `<span class="disp">${t('needs')} ${esc(c.needs)}</span>` : ''}${c.disp ? `<span class="disp">${esc(c.disp)}</span>` : ''}${c.closed ? `<span class="disp">${esc(t(c.closed.bugs.length ? 'closedTag' : 'ruledTag')[c.closed.state])}</span>` : ''}</span>${bug ? `<a class="bug" href="${ECL(bug.code)}" target="_blank" rel="noopener noreferrer">${esc(bug.code)}</a>${c.ebugs.length > 1 ? `<span class="disp">+${c.ebugs.length - 1}</span>` : ''}` : ''}</summary><div class="cbody">${on ? cardBody(c) : ''}</div></details>`;
}
function list() {
  if (!run) { $('list').innerHTML = `<p class="empty">${t('noRuns')}</p>`; $('count').textContent = ''; return; }
  const cs = run.cases.filter(match);
  $('count').textContent = t('shown')(cs.length, run.cases.length);
  let html = '', last = null;
  for (const c of cs) { if (c.seg !== last) { html += `<h3 class="seg-h">${esc(c.seg || '—')}</h3>`; last = c.seg; } html += card(c); }
  $('list').innerHTML = html || `<p class="empty">${t('none')}</p>`;
  saveView();
}
// The view (run, filters, search) is kept in the address, so a reload or a shared link opens it again, and for this
// browser tab, so leaving Results for another page and coming back keeps it too.
const VIEW = `results-view:${D.feature}:${D.platform}`;
function saveView() {
  const u = new URLSearchParams();
  if (run && run !== FIRST()) u.set('run', run.id);
  for (const [k, v] of [['res', res === 'attention' ? '' : res], ['seg', seg], ['disp', disp], ['q', $('q').value.trim()]]) if (v) u.set(k, v);
  if (ev) u.set({ shots: 'shots', bug: 'bugs', nobug: 'nobug' }[ev], '1');
  const s = u.toString();
  try { history.replaceState(history.state, '', location.pathname + (s ? `?${s}` : '') + location.hash); sessionStorage.setItem(VIEW, s); } catch (e) {}
}
async function loadView() {
  let s = location.search.slice(1); if (!s && !location.hash) try { s = sessionStorage.getItem(VIEW) ?? ''; } catch (e) {}
  const u = new URLSearchParams(s);
  run = ALL().find(r => r.id === u.get('run')) ?? FIRST(); await ensure(run);
  res = u.get('res') || 'attention'; seg = u.get('seg') ?? ''; disp = u.get('disp') ?? '';
  $('q').value = u.get('q') ?? ''; q = $('q').value.trim().toLowerCase();
  ev = u.has('nobug') ? 'nobug' : u.has('bugs') ? 'bug' : u.has('shots') ? 'shots' : '';
}
function render() { header(); tools(); list(); }
// screenshot viewer: arrows step through the case's screenshots, Esc closes
let cap = '';
function open(list, i, id) { shots = list; at = i; cap = id; $('lb').classList.add('on'); showShot(); $('lbclose').focus(); }
function showShot() { const s = shots[at]; $('lbimg').src = s.src; $('lbimg').alt = s.name; $('lbcap').textContent = `${cap} · ${s.name} (${at + 1}/${shots.length})`; }
const step = d => { if (!shots.length) return; at = (at + d + shots.length) % shots.length; showShot(); };
const close = () => $('lb').classList.remove('on');
$('lbprev').onclick = () => step(-1); $('lbnext').onclick = () => step(1); $('lbclose').onclick = close;
$('lb').onclick = e => { if (e.target === $('lb') || e.target.classList.contains('stage')) close(); };
addEventListener('keydown', e => { if (!$('lb').classList.contains('on')) return; if (e.key === 'Escape') close(); if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); });
$('seg').onchange = e => { seg = e.target.value; list(); };
$('disp').onchange = e => { disp = e.target.value; list(); };
$('q').oninput = e => { q = e.target.value.trim().toLowerCase(); list(); };
$('ev').onchange = e => { ev = e.target.value; list(); };
$('run').onchange = async e => { const r = ALL()[+e.target.value]; await ensure(r); run = r; seg = disp = ''; flip.clear(); render(); };
$('list').addEventListener('toggle', e => { const d = e.target; if (!d.matches?.('details.case')) return; const id = d.dataset.id;
  if (d.open === compact) flip.add(id); else flip.delete(id);
  if (d.open) { const c = run.cases.find(x => x.id === id), b = d.querySelector('.cbody'); if (c && !b.firstChild) b.innerHTML = cardBody(c); } }, true);
$('compact').checked = compact;
$('compact').onchange = e => { compact = e.target.checked; flip.clear(); try { localStorage.setItem('results-compact', compact ? '1' : ''); } catch (x) {} list(); };
$('list').addEventListener('click', e => { const b = e.target.closest('.shots button'); if (b) open(run.cases.find(c => c.id === b.dataset.c).shots, +b.dataset.i, b.dataset.c); });
// #case=TC-012 (a link from the other pages): the newest run that recorded the case, filters cleared, scrolled to it
async function showCase() {
  const m = location.hash.match(/^#case=(.+)$/); if (!m) return;
  focus = decodeURIComponent(m[1]);
  // the run the link names (?run=), when it recorded the case; else the newest run that did
  const want = D.runs.find(r => r.id === new URLSearchParams(location.search).get('run'));
  const r = want?.ids.includes(focus) ? want : D.runs.find(r => r.ids.includes(focus)); if (!r) return;
  await ensure(r); if (compact) flip.add(focus); else flip.delete(focus);
  run = r; res = 'all'; seg = disp = q = ev = ''; $('q').value = '';
  render(); document.getElementById(`c-${focus}`)?.scrollIntoView({ block: 'start' });
}
const setLang = l => { L = l; try { localStorage.setItem('spec-agent-v2-lang', l); } catch (e) {} render(); };
document.querySelectorAll('.lang button').forEach(b => b.onclick = () => setLang(b.dataset.l));
if (window.SPEC_AGENT_V2) { document.querySelector('.lang')?.remove(); addEventListener('spec-agent-v2-lang', e => { L = e.detail; render(); }); }
addEventListener('hashchange', showCase);
// served by scripts/pages.ts: new results are drawn in place, on the same run and filters
if (window.SPEC_AGENT_V2) SPEC_AGENT_V2.onData = d => { if (run?.cases && !run.all) loaded[run.id] = run.cases; D = d; for (const r of D.runs) if (!r.cases && loaded[r.id]) r.cases = loaded[r.id]; delete loaded.latest; run = ALL().find(r => r.id === run?.id) ?? FIRST(); if (run.all && !run.cases) { ensure(run).then(render); return; } run.cases ??= []; if (shots.length && $('lb').classList.contains('on')) shots = run?.cases.find(c => c.id === cap)?.shots ?? shots; render(); };
loadView().then(() => { render(); showCase(); });
</script>
</body>
</html>
