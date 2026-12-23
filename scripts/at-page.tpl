<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<!-- The AT pages of one table (user, 2026-12-01): what the at-conversion skill made of it (scripts/at.ts, the table's at/
     folder) and its automated results. A page set of its own, apart from the agentic Cases / Progress / Results /
     Coverage / Design: Coverage (each chosen spec agent v2 case and how far the checklist covers it; first tab, user
     2026-12-02), Checklist (the AT steps as in the team's sheet), AT results (the latest launch test by test: failures with their message and what they stopped, AT against the agentic run per case, every step with its last runs, the [AT Found] eBugs and the state of the code; user 2026-12-04). The agentic
     Results page stays one link away. Served by scripts/pages.ts at /<product>/<feature>/<platform>/at/[coverage|results]/. -->
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><rect width='32' height='32' rx='7' fill='%230f6e73'/><path d='M8 16.5l5 5 11-11' fill='none' stroke='%23fff' stroke-width='3.4' stroke-linecap='round' stroke-linejoin='round'/></svg>">
<title>AT checklist</title>
<style>
/*__SHARED_CSS__*/
/*__BAR_CSS__*/
body { padding-bottom: 48px }
.head { display: flex; flex-wrap: wrap; align-items: baseline; gap: 6px 12px; margin: 22px 0 4px }
h1 { font: 700 var(--fs-xl)/1.2 var(--display); margin: 0; letter-spacing: -0.01em }
.tag { display: inline-flex; align-items: center; height: 22px; padding: 0 10px; border-radius: var(--r-lg); font: 600 var(--fs-xs)/1 var(--body); background: var(--chip-bg); color: var(--muted); white-space: nowrap }
.tag.wait { background: color-mix(in srgb, var(--blocked) 18%, transparent); color: var(--blocked) }
.tag.ok { background: color-mix(in srgb, var(--pass) 18%, transparent); color: var(--pass) }
.tag.bad { background: color-mix(in srgb, var(--fail) 16%, transparent); color: var(--fail) }
.lead { margin: 0 0 14px; color: var(--muted); max-width: 90ch }
.lead a { color: var(--accent) }
.tiles { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; margin: 0 0 18px }
.tile { background: var(--panel); border: 1px solid var(--line); border-radius: var(--r-lg); padding: 9px 12px 10px; display: grid; gap: 1px; min-width: 0 }
.tile .l { font-size: var(--fs-sm); color: var(--muted) }
.tile .v { font: 700 var(--fs-xl)/1.2 var(--display); font-variant-numeric: tabular-nums }
.tile .s { font-size: var(--fs-sm); color: var(--muted) }
.tile .v.x { color: var(--fail) } .tile .v.w { color: var(--blocked) }
.bar { display: flex; flex-wrap: wrap; gap: 8px 12px; align-items: center; margin: 0 0 12px }
.bar label { font-size: var(--fs-sm); color: var(--muted) }
.bar input[type=search], .bar select { font: inherit; color: inherit; background: var(--panel); border: 1px solid var(--line); border-radius: var(--r-md); padding: 6px 10px; min-height: 34px }
.bar input[type=search] { width: min(340px, 100%) }
.bar .count { margin-left: auto; font-size: var(--fs-sm); color: var(--muted); font-variant-numeric: tabular-nums }
details.sec { background: var(--panel); border: 1px solid var(--line); border-radius: var(--r-lg); margin: 0 0 12px; overflow: hidden }
details.sec > summary { cursor: pointer; padding: 10px 14px; font: 650 var(--fs-md) var(--display); display: flex; gap: 10px; align-items: baseline; list-style: none }
details.sec > summary::-webkit-details-marker { display: none }
details.sec > summary::before { content: "▸"; color: var(--muted); font-size: var(--fs-sm); flex: none }
details.sec[open] > summary::before { content: "▾" }
details.sec > summary .n { margin-left: auto; font: 500 var(--fs-sm) var(--body); color: var(--muted); white-space: nowrap }
.tw { overflow-x: auto }
table { border-collapse: collapse; width: 100%; font-size: var(--fs-md) }
th { text-align: left; font: 600 var(--fs-xs) var(--body); text-transform: uppercase; letter-spacing: 0.05em; color: var(--muted); padding: 7px 12px; border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); background: var(--chip-bg); white-space: nowrap }
td { padding: 6px 12px; border-bottom: 1px solid var(--line); vertical-align: top }
tr:last-child td { border-bottom: 0 }
td.num { width: 3.2em; text-align: right; color: var(--muted); font-variant-numeric: tabular-nums }
td.ids { white-space: nowrap; font: var(--fs-sm) var(--mono) }
td.ids a, td.id a { color: var(--accent); text-decoration: none } td.ids a:hover, td.id a:hover { text-decoration: underline }
td.id { white-space: nowrap; font: var(--fs-sm) var(--mono) }
tr.link td { color: var(--muted) }
.st { display: inline-block; font: 600 var(--fs-xs)/1 var(--body); padding: 4px 8px; border-radius: var(--r-lg); white-space: nowrap; background: var(--chip-bg); color: var(--muted) }
.st.full { background: color-mix(in srgb, var(--pass) 18%, transparent); color: var(--pass) }
.st.part { background: color-mix(in srgb, var(--info) 18%, transparent); color: var(--info) }
.st.out { background: color-mix(in srgb, var(--blocked) 18%, transparent); color: var(--blocked) }
.res.Fail { color: var(--fail); font-weight: 600 } .res.Pass { color: var(--pass) } .res.Blocked { color: var(--blocked) }
.why { color: var(--muted); font-size: var(--fs-md); max-width: 70ch }
.card { background: var(--panel); border: 1px solid var(--line); border-radius: var(--r-lg); padding: 14px 16px; margin: 0 0 14px; max-width: 860px }
.card h2 { font: 700 var(--fs-lg) var(--display); margin: 0 0 6px }
.card p { margin: 0 0 8px } .card p:last-child { margin: 0 }
.card a { color: var(--accent) }
.card code { font: var(--fs-sm) var(--mono); overflow-wrap: anywhere }
.empty { color: var(--muted); padding: 28px 0 }
#confirm { font: inherit; font-weight: 650; border: 0; border-radius: var(--r-md); background: var(--accent); color: #fff; padding: 6px 14px; cursor: pointer; min-height: 32px }
#confirm:disabled { opacity: .5; cursor: not-allowed }
.card.wide { max-width: none; padding: 0; overflow: hidden }
.block { margin: 0 0 22px }
.block > h2 { font: 700 var(--fs-lg) var(--display); margin: 0 0 8px }
.runline { margin: 0 0 14px }
.block code { font: var(--fs-sm) var(--mono); overflow-wrap: anywhere }
article.fail { background: var(--panel); border: 1px solid var(--line); border-left: 4px solid var(--fail); border-radius: var(--r-lg); padding: 10px 14px; margin: 0 0 10px }
article.fail.known { border-left-color: var(--muted) }
article.fail.setup { border-left-color: var(--blocked) }
article.fail h3 { font: 600 var(--fs-md) var(--body); margin: 0 0 4px; display: flex; flex-wrap: wrap; gap: 4px 8px; align-items: baseline }
article.fail .kind { font-weight: 650 }
article.fail.regress .kind { color: var(--fail) }
article.fail .loc { color: var(--muted); font-weight: 500 }
article.fail .step { margin: 0 0 6px }
pre.msg { font: var(--fs-sm)/1.45 var(--mono); background: var(--chip-bg); border-radius: var(--r-md); padding: 8px 10px; margin: 0 0 8px; white-space: pre-wrap; overflow-wrap: anywhere; max-height: 12em; overflow: auto }
.st.rP { background: color-mix(in srgb, var(--pass) 18%, transparent); color: var(--pass) }
.st.rF { background: color-mix(in srgb, var(--fail) 16%, transparent); color: var(--fail) }
.st.rS, .st.rB { background: color-mix(in srgb, var(--blocked) 18%, transparent); color: var(--blocked) }
.st.rN { background: var(--chip-bg); color: var(--muted) }
.trend { display: inline-flex; gap: 2px; vertical-align: middle }
.trend i { width: 8px; height: 12px; border-radius: var(--r-sm); background: var(--line) }
.trend i.P { background: var(--pass) } .trend i.F { background: var(--fail) } .trend i.S, .trend i.B { background: var(--blocked); opacity: .55 }
.trend i.now { outline: 1.5px solid var(--ink); outline-offset: 1px }
.why.one { max-width: 34ch; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin-top: 2px }
.x { color: var(--fail) }
ul.bugs { margin: 0; padding-left: 1.2em } ul.bugs li { margin: 0 0 4px }
:focus-visible { outline: 2px solid var(--accent); outline-offset: 1px }
@media (pointer: coarse) { .bar input[type=search], .bar select, #confirm, details.sec > summary { min-height: 44px } }
@media (max-width: 600px) { .bar input[type=search], .bar select { font-size: max(16px, 1em); width: 100% } .bar .count { margin-left: 0 } td { padding: 6px 8px } }
</style>
</head>
<body>
<nav class="cb-tabs" aria-label="Spec Agent v2"><a class="cb-home" href="/?tab=at" data-en="Regression (AT)" data-zh="回歸測試（AT）">Regression (AT)</a><b id="nav-name"></b><span class="cb-sep"></span><span id="nav-tabs"></span><span class="cb-note">__NOTE__</span><span class="cb-lang" role="group" aria-label="Language"><button type="button" data-l="en">English</button><button type="button" data-l="zh">中文</button></span></nav>
<main>
<div class="head"><h1 id="t"></h1><span id="state"></span><span id="act"></span></div>
<p class="lead" id="lead"></p>
<div class="tiles" id="tiles"></div>
<div id="view"></div>
</main>
<script>
/*__SHARED_JS__*/
/*__LIVE_JS__*/
let D = __DATA__;
// live updates (user, 2026-12-18): the version of the data this page shows and the stamps of the moment it was built
const LIVE0 = __LIVE__; let D_V = LIVE0.v;
let L = 'en'; try { if (localStorage.getItem('spec-agent-v2-lang') === 'zh') L = 'zh'; } catch (e) {}
const $ = id => document.getElementById(id), tx = (en, zh) => L === 'zh' ? zh : en, num = n => Number(n).toLocaleString('en-US');
const ROOT = `/${D.feature}/${D.platform}`, PLAT = { ios: 'iOS', android: 'Android', pc: 'PC', mac: 'Mac' }[D.platform] ?? D.platform;
const TAB = ({ coverage: 'coverage', results: 'results' })[location.pathname.replace(/\/+$/, '').split('/').pop()] ?? 'checklist';
let Q = '', ONLY = '';   // the Checklist's search, the Coverage filter
const flow = D.flow ?? { classes: [] }, sel = D.selection ?? { cases: [], not_ready: [], priorities: [] }, C = D.conversion;
// where each case sits in the checklist: section title → step numbers
const where = new Map();
flow.classes.forEach(c => c.steps.forEach((s, i) => (s.cases ?? []).forEach(id => { const m = where.get(id) ?? new Map(); m.set(c.title, [...(m.get(c.title) ?? []), i + 1]); where.set(id, m); })));
const partial = new Map((flow.partial ?? []).map(p => [p.case, p.why])), left = new Map((flow.left_out ?? []).map(p => [p.case, p.why])), notReady = new Map((sel.not_ready ?? []).map(p => [p.case, p.why]));
const caseLink = id => `<a href="${ROOT}/results/?run=latest#c-${encodeURIComponent(id)}" title="${cbEsc((D.cases[id]?.action ?? '') + tx('\n(opens the case in the agentic Results)', '\n（開啟 Agent 執行結果中的案例）'))}">${cbEsc(id)}</a>`;
const ranges = a => { const out = []; let s = a[0], p = a[0]; for (const n of [...a.slice(1), null]) { if (n !== p + 1) { out.push(s === p ? `${s}` : `${s}–${p}`); s = n; } p = n; } return out.join(', '); };

function tile(label, value, sub, cls) { return `<div class="tile"><span class="l">${label}</span><span class="v${cls ? ' ' + cls : ''}">${value}</span>${sub ? `<span class="s">${sub}</span>` : ''}</div>`; }
function checklist() {
  const q = Q.trim().toLowerCase();
  let shown = 0;
  const secs = flow.classes.map((c, ci) => {
    const rows = c.steps.map((s, i) => ({ s, i })).filter(({ s }) => !q || `${s.action} ${s.expect ?? ''} ${(s.cases ?? []).join(' ')}`.toLowerCase().includes(q));
    shown += rows.length; if (q && !rows.length) return '';
    const ids = new Set(c.steps.flatMap(s => s.cases ?? []));
    return `<details class="sec"${q || flow.classes.length === 1 || ci === 0 ? ' open' : ''}><summary><span>${cbEsc(c.title)}</span><span class="n">${tx(`${num(c.steps.length)} steps · ${ids.size} cases`, `${num(c.steps.length)} 個步驟 · ${ids.size} 個案例`)}</span></summary>
      <div class="tw"><table><thead><tr><th>#</th><th>${tx('Step', '步驟')}</th><th>${tx('Expected Result', '預期結果')}</th><th>${tx('Spec Agent v2 cases', 'Spec Agent v2 案例')}</th></tr></thead><tbody>
      ${rows.map(({ s, i }) => `<tr${s.cases?.length ? '' : ' class="link"'}><td class="num">${i + 1}</td><td>${cbEsc(s.action)}</td><td>${cbEsc(s.expect ?? '')}</td><td class="ids">${(s.cases ?? []).map(caseLink).join(', ')}</td></tr>`).join('')}
      </tbody></table></div></details>`;
  }).join('');
  const total = flow.classes.reduce((n, c) => n + c.steps.length, 0);
  return `<div class="bar"><label for="q">${tx('Find a step or a case', '搜尋步驟或案例')}</label><input id="q" type="search" value="${cbEsc(Q)}" placeholder="${cbEsc(tx('e.g. Tap "Enhance", TC-110', '例如 Tap "Enhance"、TC-110'))}" autocomplete="off">
    <span class="count">${q ? tx(`${num(shown)} of ${num(total)} steps`, `${num(total)} 個步驟中的 ${num(shown)} 個`) : tx(`${num(total)} steps in ${flow.classes.length} sections`, `${flow.classes.length} 個區段，共 ${num(total)} 個步驟`)}</span></div>
    ${secs || `<p class="empty">${tx('No step matches.', '沒有符合的步驟。')}</p>`}`;
}
function coverage() {
  const all = [...sel.cases.map(c => c.id), ...(sel.not_ready ?? []).map(n => n.case)];
  const kind = id => notReady.has(id) ? 'notready' : left.has(id) ? 'left' : partial.has(id) ? 'part' : where.has(id) ? 'full' : 'left';
  const NAME = { full: tx('In the checklist', '已納入清單'), part: tx('Partly', '部分納入'), left: tx('Left out', '未納入'), notready: tx('Not ready', '尚未就緒') };
  const count = k => all.filter(id => kind(id) === k).length, rows = all.filter(id => !ONLY || kind(id) === ONLY);
  const picked = new Map(sel.cases.map(c => [c.id, c]));
  return `<div class="bar"><label for="only">${tx('Show', '顯示')}</label><select id="only">${[['', tx(`All chosen cases (${all.length})`, `全部選取的案例（${all.length}）`)], ...['full', 'part', 'left', 'notready'].map(k => [k, `${NAME[k]} (${count(k)})`])].map(([v, l]) => `<option value="${v}"${ONLY === v ? ' selected' : ''}>${cbEsc(l)}</option>`).join('')}</select>
    <span class="count">${tx(`${rows.length} cases`, `${rows.length} 個案例`)}</span></div>
    <div class="card" style="max-width:none;padding:0;overflow:hidden"><div class="tw"><table><thead><tr><th>${tx('Case', '案例')}</th><th>${tx('Priority', '優先度')}</th><th>${tx('Spec Agent v2 section', 'Spec Agent v2 區段')}</th><th>${tx('Run result', '執行結果')}</th><th>${tx('In AT', 'AT 狀態')}</th><th>${tx('Where, or why not', '位置，或未納入原因')}</th></tr></thead><tbody>
    ${rows.map(id => { const k = kind(id), c = picked.get(id), info = D.cases[id] ?? {}, w = where.get(id);
      const place = w ? [...w].map(([t, steps]) => `${cbEsc(t)} · ${tx('steps', '步驟')} ${ranges(steps)}`).join('<br>') : '';
      const why = k === 'part' ? partial.get(id) : k === 'left' ? left.get(id) : k === 'notready' ? notReady.get(id) : '';
      return `<tr><td class="id">${caseLink(id)}</td><td>${cbEsc(c?.priority ?? info.priority ?? '')}</td><td>${cbEsc(info.section ?? c?.section ?? '')}</td><td><span class="res ${cbEsc(c?.result ?? '')}">${cbEsc(c?.result ?? '–')}</span>${c?.ebugs?.length ? ` <span class="why">${cbEsc(c.ebugs.join(', '))}</span>` : ''}</td>
        <td><span class="st ${k === 'full' ? 'full' : k === 'part' ? 'part' : 'out'}">${NAME[k]}</span></td><td>${place}${place && why ? '<br>' : ''}${why ? `<span class="why">${cbEsc(why)}</span>` : ''}</td></tr>`; }).join('')}
    </tbody></table></div></div>`;
}
// ---- AT results (user, 2026-12-04): the latest launch read test by test (lib/at-results.ts readTests) and laid on the
// checklist: failures first with why and what they stopped, the cases where AT and the agentic run disagree, every
// step with its last runs, the table's [AT Found] eBugs and the state of the code.
const T = D.tests, ST = () => ({ P: tx('Pass', '通過'), F: tx('Fail', '失敗'), S: tx('Not reached', '未執行到'), B: tx('Stopped', '中斷'), N: tx('Not in the run', '不在此次執行') });
let SHOW = '';
try { const u = new URLSearchParams(location.search); SHOW = u.get('show') ?? ''; if (TAB === 'results') Q = u.get('q') ?? ''; } catch (e) {}
const STEPS = new Map();   // "k.i" → the test of that step
const OTHER = new Map();   // class → tests of no checklist section (code not made by the at-conversion skill)
(T?.items ?? []).forEach(t => t.k >= 0 && t.i >= 0 ? STEPS.set(`${t.k}.${t.i}`, t) : OTHER.set(t.c, [...(OTHER.get(t.c) ?? []), t]));
OTHER.forEach(l => l.sort((a, b) => a.n.localeCompare(b.n, 'en', { numeric: true })));
// A scenario suite (flow.scenario; user, 2026-12-18) has one test per check: a step with a title is a test, and the
// action steps before it run inside that test, so they take its result and are not tests of their own.
const TESTED = s => !flow.scenario || !!s.title;
const testOf = (k, i) => { const st = flow.classes[k]?.steps ?? []; for (let j = i; j < st.length; j++) { if (j > i && !flow.scenario) break; const t = STEPS.get(`${k}.${j}`); if (t || TESTED(st[j])) return t; } };
const stOf = (k, i) => testOf(k, i)?.s ?? 'N';
const runs = t => t ? [...(t.h ?? '')].reverse().concat(t.s) : [];                  // oldest first, this launch last
const flaky = t => { const r = runs(t); return r.includes('P') && r.includes('F'); };
const agent = new Map(sel.cases.map(c => [c.id, c.result ?? '']));
const AGENT_PASS = r => /^pass/i.test(r), AGENT_FAIL = r => /^fail/i.test(r);
const rpLog = t => T?.allure?.url ? `${T.allure.url}#suites/${encodeURIComponent(t.path)}/${encodeURIComponent(t.id)}` : T?.launch?.url ? `${T.launch.url}/ui/#${encodeURIComponent(T.launch.project)}/launches/all/${T.launch.id}/${t.path.split('.').join('/')}/log` : '';
const bugLink = code => `<a class="cb-link" href="https://ecl.cyberlink.com/IF3/ebug/BPM/FormView/${encodeURIComponent(code)}" target="_blank" rel="noopener">${cbEsc(code)} ↗</a>`;
function trend(t) {
  const r = runs(t); if (!r.length) return '';
  const N = ST(), said = r.map(s => N[s]).join(', ');
  return `<span class="trend" role="img" aria-label="${cbEsc(tx(`Last ${r.length} runs, oldest first: ${said}`, `最近 ${r.length} 次執行（由舊到新）：${said}`))}" title="${cbEsc(tx(`Last ${r.length} runs, oldest first; this run last`, `最近 ${r.length} 次執行，由舊到新；最右為本次`))}">${r.map((s, j) => `<i class="${s}${j === r.length - 1 ? ' now' : ''}"></i>`).join('')}</span>`;
}
const stChip = s => `<span class="st r${s}">${ST()[s]}</span>`;
// the failures, each with the steps it kept from running (pytest-dependency skips every later step of its section)
function failures() {
  const out = [];
  flow.classes.forEach((c, k) => {
    let cur = null;
    c.steps.forEach((s, i) => { if (!TESTED(s)) return; const st = stOf(k, i);
      if (st === 'F') { cur = { k, i, s, t: STEPS.get(`${k}.${i}`), after: 0 }; out.push(cur); }
      else if (cur && (st === 'S' || st === 'B')) cur.after++; });
  });
  OTHER.forEach((l, c) => { let cur = null; l.forEach(t => { if (t.s === 'F') { cur = { k: -1, c, t, after: 0 }; out.push(cur); } else if (cur && t.s !== 'P') cur.after++; }); });
  for (const f of out) {
    const ids = f.s?.cases ?? [], res = ids.map(id => agent.get(id) ?? '');
    f.kind = f.t?.bugs?.length || res.some(AGENT_FAIL) ? 'known' : res.some(AGENT_PASS) ? 'regress' : ids.length ? 'other' : 'setup';
  }
  const ORDER = { regress: 0, other: 1, setup: 2, known: 3 };
  return out.sort((a, b) => ORDER[a.kind] - ORDER[b.kind]);
}
const KIND = () => ({ regress: [tx('Likely a regression', '可能是回歸'), tx('The agentic run passed this case', 'Agent 執行時此案例通過')],
  known: [tx('Known failure', '已知失敗'), tx('The agentic run failed it too, or the code names its eBug', 'Agent 執行也失敗，或程式碼已註明 eBug')],
  setup: [tx('Setup step', '設定步驟'), tx('A step of no case of its own: check the phone, the account and the test files', '不屬於任何案例的步驟：請檢查手機、帳號與測試檔')],
  other: [tx('Not judged by the agent', 'Agent 未判定'), tx('The agentic run has no Pass or Fail for its cases', 'Agent 執行中這些案例沒有通過或失敗結果')] });
function failCard(f) {
  const t = f.t, K = KIND()[f.kind], where = f.k >= 0 ? `${cbEsc(flow.classes[f.k].title)} · ${tx('step', '步驟')} ${f.i + 1}` : `${cbEsc(f.c)} · ${cbEsc(t.n)}`;
  const step = f.s ? `${cbEsc(f.s.action)}${f.s.expect ? ` → ${cbEsc(f.s.expect)}` : ''}` : cbEsc(t.d ?? '');
  const cases = (f.s?.cases ?? []).map(id => `${caseLink(id)} <span class="why">(${tx('agent', 'Agent')}: ${cbEsc(agent.get(id) || '–')})</span>`).join(', ');
  const log = rpLog(t);
  const facts = [cases ? `<span>${tx('Cases', '案例')} ${cases}</span>` : '', ...(t.bugs ?? []).map(b => `<span>${tx('eBug', 'eBug')} ${bugLink(b)}</span>`),
    f.after ? `<span class="cb-warn">${tx(f.after === 1 ? '1 later step not reached' : `${num(f.after)} later steps not reached`, `之後 ${num(f.after)} 個步驟未執行到`)}</span>` : '',
    runs(t).length > 1 ? `<span>${trend(t)}${flaky(t) ? ` ${tx('flaky', '不穩定')}` : ''}</span>` : '',
    log ? `<span><a class="cb-link" href="${cbEsc(log)}" target="_blank" rel="noopener">${T?.allure ? tx('Test in Allure', 'Allure 中的測試') : tx('Log in ReportPortal', 'ReportPortal 記錄')} ↗</a></span>` : ''].filter(Boolean);
  return `<article class="fail ${f.kind}"><h3><span class="st rF">${ST().F}</span> <span class="kind" title="${cbEsc(K[1])}">${K[0]}</span> <span class="loc">${where}</span></h3>
    <p class="step">${step}</p>${t.msg ? `<pre class="msg">${cbEsc(t.msg)}</pre>` : `<p class="why">${tx('No assertion message read', '未讀到斷言訊息')}${T.logs_capped ? tx(' (only the first 60 failures are read)', '（只讀取前 60 個失敗）') : ''}.</p>`}
    <div class="cb-meta">${facts.join('')}</div></article>`;
}
// AT against the agentic run, case by case: AT fails when one of its steps failed, is not reached when one was skipped
// or missing, else passes
function caseCompare() {
  const at = new Map();
  flow.classes.forEach((c, k) => c.steps.forEach((s, i) => (s.cases ?? []).forEach(id => { const st = stOf(k, i), was = at.get(id);
    at.set(id, was === 'F' || st === 'F' ? 'F' : was === 'S' || st !== 'P' ? 'S' : 'P'); })));
  const rows = [...at].map(([id, a]) => ({ id, a, g: agent.get(id) ?? '' }));
  const regress = rows.filter(r => r.a === 'F' && AGENT_PASS(r.g)), fixed = rows.filter(r => r.a === 'P' && AGENT_FAIL(r.g));
  const agree = rows.filter(r => (r.a === 'P' && AGENT_PASS(r.g)) || (r.a === 'F' && AGENT_FAIL(r.g))).length, unreached = rows.filter(r => r.a === 'S').length;
  const list = [...regress, ...fixed];
  return `<section class="block" aria-labelledby="h-cmp"><h2 id="h-cmp">${tx('AT against the agentic run', 'AT 與 Agent 執行比較')}</h2>
    <p class="cb-meta"><span>${tx(`${num(rows.length)} cases in the checklist`, `清單中 ${num(rows.length)} 個案例`)}</span><span>${tx(`${num(agree)} agree`, `${num(agree)} 個一致`)}</span><span${regress.length ? ' class="cb-warn"' : ''}>${tx(`${num(regress.length)} fail in AT, passed by the agent`, `${num(regress.length)} 個 AT 失敗、Agent 通過`)}</span><span>${tx(`${num(fixed.length)} pass in AT, failed by the agent`, `${num(fixed.length)} 個 AT 通過、Agent 失敗`)}</span><span>${tx(`${num(unreached)} not reached in AT`, `${num(unreached)} 個 AT 未執行到`)}</span></p>
    ${list.length ? `<div class="card wide"><div class="tw"><table><thead><tr><th scope="col">${tx('Case', '案例')}</th><th scope="col">${tx('Spec Agent v2 section', 'Spec Agent v2 區段')}</th><th scope="col">${tx('Agentic run', 'Agent 執行')}</th><th scope="col">AT</th><th scope="col">${tx('What it may mean', '可能代表')}</th></tr></thead><tbody>
      ${list.map(r => `<tr><td class="id">${caseLink(r.id)}</td><td>${cbEsc(D.cases[r.id]?.section ?? '')}</td><td><span class="res ${cbEsc(r.g)}">${cbEsc(r.g)}</span></td><td>${stChip(r.a)}</td><td class="why">${r.a === 'F' ? tx('A regression, or a check the code makes differently from the agent', '回歸，或程式碼的檢查方式與 Agent 不同') : tx('Fixed since the agentic run, or a check that AT does not make', '自 Agent 執行後已修正，或 AT 未做此檢查')}</td></tr>`).join('')}
    </tbody></table></div></div>` : `<p class="why">${tx('No case where AT and the agentic run disagree.', '沒有 AT 與 Agent 執行結果不一致的案例。')}</p>`}</section>`;
}
function stepRows(rows) {
  return rows.map(({ s, i, t, st }) => `<tr${s && !s.cases?.length ? ' class="link"' : ''}><td class="num">${s ? i + 1 : cbEsc(t.n.replace(/^test_/, ''))}</td><td>${cbEsc(s ? s.action : t.d ?? t.n)}</td><td>${cbEsc(s ? s.expect ?? '' : '')}</td><td class="ids">${(s?.cases ?? []).map(caseLink).join(', ')}</td>
    <td>${stChip(st)}${t?.msg ? `<div class="why one" title="${cbEsc(t.msg)}">${cbEsc(t.msg.split('\n')[0])}</div>` : ''}</td><td>${trend(t)}</td></tr>`).join('');
}
const KEEP = { '': () => true, F: r => r.st === 'F', S: r => r.st === 'S' || r.st === 'B', N: r => r.st === 'N', flaky: r => flaky(r.t) };
function everyStep() {
  const q = Q.trim().toLowerCase(), keep = KEEP[SHOW] ?? KEEP[''];
  const all = [...flow.classes.map((c, k) => ({ title: c.title, rows: c.steps.map((s, i) => ({ s, i, t: STEPS.get(`${k}.${i}`), st: stOf(k, i) })).filter(r => TESTED(r.s)) })),
    ...[...OTHER].map(([c, l]) => ({ title: c, rows: l.map(t => ({ t, st: t.s })) }))];
  const count = f => all.reduce((n, x) => n + x.rows.filter(f).length, 0), total = count(() => true);
  let shown = 0;
  const secs = all.map((x, xi) => {
    const rows = x.rows.filter(r => keep(r) && (!q || `${r.s?.action ?? ''} ${r.s?.expect ?? ''} ${(r.s?.cases ?? []).join(' ')} ${r.t?.n ?? ''} ${r.t?.d ?? ''} ${r.t?.msg ?? ''}`.toLowerCase().includes(q)));
    shown += rows.length; if ((q || SHOW) && !rows.length) return '';
    const c = st => x.rows.filter(r => r.st === st).length, fails = c('F');
    const facts = [tx(`${num(x.rows.length)} steps`, `${num(x.rows.length)} 個步驟`), `${num(c('P'))} ${ST().P}`, fails ? `<b class="x">${num(fails)} ${ST().F}</b>` : '', c('S') + c('B') ? `${num(c('S') + c('B'))} ${ST().S}` : '', c('N') ? `${num(c('N'))} ${ST().N}` : ''].filter(Boolean);
    return `<details class="sec"${q || SHOW || fails || all.length === 1 ? ' open' : ''}><summary><span>${cbEsc(x.title)}</span><span class="n"><span class="cb-meta">${facts.map(v => `<span>${v}</span>`).join('')}</span></span></summary>
      <div class="tw"><table><thead><tr><th scope="col">#</th><th scope="col">${tx('Step', '步驟')}</th><th scope="col">${tx('Expected Result', '預期結果')}</th><th scope="col">${tx('Cases', '案例')}</th><th scope="col">AT</th><th scope="col">${tx('Last runs', '最近執行')}</th></tr></thead><tbody>${stepRows(rows)}</tbody></table></div></details>`;
  }).join('');
  const opts = [['', tx(`All steps (${num(total)})`, `全部步驟（${num(total)}）`)], ['F', `${ST().F} (${num(count(KEEP.F))})`], ['S', `${ST().S} (${num(count(KEEP.S))})`], ['N', `${ST().N} (${num(count(KEEP.N))})`], ['flaky', `${tx('Flaky', '不穩定')} (${num(count(KEEP.flaky))})`]];
  return `<section class="block" aria-labelledby="h-all"><h2 id="h-all">${tx('Every step', '所有步驟')}</h2>
    <div class="bar"><label for="show">${tx('Show', '顯示')}</label><select id="show">${opts.map(([v, l]) => `<option value="${v}"${SHOW === v ? ' selected' : ''}>${cbEsc(l)}</option>`).join('')}</select>
    <label for="q">${tx('Find', '搜尋')}</label><input id="q" type="search" value="${cbEsc(Q)}" placeholder="${cbEsc(tx('A step, a case or a message', '步驟、案例或訊息'))}" autocomplete="off">
    <span class="count" role="status" aria-live="polite">${q || SHOW ? tx(`${num(shown)} of ${num(total)} steps`, `${num(total)} 個步驟中的 ${num(shown)} 個`) : tx(`${num(total)} steps`, `${num(total)} 個步驟`)}</span></div>
    ${secs || `<p class="empty">${tx('No step matches.', '沒有符合的步驟。')}</p>`}
    <p class="why">${tx('Not reached: pytest skipped the step because an earlier step of its section failed. Not in the run: the launch has no test for the step (the code in the AT repo is older or newer than this checklist).', '未執行到：同區段較早的步驟失敗，pytest 略過此步驟。不在此次執行：此次執行沒有這個步驟的測試（AT repo 的程式碼比這份清單舊或新）。')}</p></section>`;
}
function bugsBlock() {
  const B = D.bugs; if (!B) return '';
  const open = B.list.filter(b => b.open);
  return `<section class="block" aria-labelledby="h-bugs"><h2 id="h-bugs">${tx('[AT Found] eBugs', '[AT Found] eBug')}</h2>
    <p class="cb-meta"><span>${tx(`${num(B.open)} open of ${num(B.filed)} filed`, `已開 ${num(B.filed)} 張，${num(B.open)} 張未結`)}</span>${B.run != null ? `<span>${tx(`${num(B.run)} filed since this build started`, `本次建置開始後開立 ${num(B.run)} 張`)}</span>` : ''}</p>
    ${open.length ? `<ul class="bugs">${open.map(b => `<li>${bugLink(b.code)} <span class="why">${cbEsc(b.status)}</span> ${cbEsc(b.short)}</li>`).join('')}</ul>` : ''}</section>`;
}
function results() {
  const r = D.result, code = C?.code;
  const run = r ? `<p class="cb-meta runline">${r.launch ? `<span><a class="cb-link" href="${cbEsc(r.report)}" target="_blank" rel="noopener">${cbEsc(r.launch.name)}${r.folder ? ` › ${cbEsc(r.folder)}` : ''} ↗</a></span>` : r.report ? `<span><a class="cb-link" href="${cbEsc(r.report)}" target="_blank" rel="noopener">${r.allure ? `Allure${r.allure.suite ? ` · ${cbEsc(r.allure.suite)}` : ''}${r.folder ? ` › ${cbEsc(r.folder)}` : ''}` : tx('Report', '報告')} ↗</a></span>` : ''}<span><a class="cb-link" href="${cbEsc(r.build_url)}" target="_blank" rel="noopener">Jenkins #${cbEsc(r.build)}${r.status && r.status !== 'SUCCESS' ? ` · ${cbEsc(String(r.status).toLowerCase())}` : ''} ↗</a></span>${r.version ? `<span>${tx('on', '版本')} ${cbEsc(r.version)}</span>` : ''}${r.when ? `<span>${tx('ran', '執行於')} ${cbEsc(cbWhenZ(r.when, L))}</span>` : ''}</p>`
    : `<p class="lead">${D.job ? (D.result_error ? `<span class="tag bad">${tx('Not read', '讀取失敗')}</span> ${cbEsc(D.result_error)}` : tx('The linked job has not been read yet: press 「Refresh AT」 on the Dashboard\'s Regression (AT) tab.', '尚未讀取連結的工作：請在 Dashboard 的「回歸測試（AT）」分頁按「更新 AT」。'))
      : tx('No Jenkins job or suite folder is linked to this table yet, so there are no automated results to show. Link it with 「Link AT results」 on the Dashboard\'s Regression (AT) tab once the tests run there.', '這份表格尚未連結 Jenkins 工作或套件資料夾，因此沒有自動化結果。測試在 Jenkins 執行後，請在 Dashboard 的「回歸測試（AT）」分頁按「連結 AT 結果」。')}</p>`;
  let body = '';
  if (r && T) {
    const F = failures();
    body = `<section class="block" aria-labelledby="h-fail"><h2 id="h-fail">${tx(`Failures (${F.length})`, `失敗（${F.length}）`)}</h2>
      ${F.length ? F.map(failCard).join('') : `<p class="why">${tx('No test failed in this launch.', '此次執行沒有失敗的測試。')}</p>`}</section>
      ${flow.classes.length ? caseCompare() : ''}${everyStep()}`;
  } else if (r) body = `<p class="why">${D.tests_error ? `<span class="tag bad">${tx('Tests not read', '未讀取測試')}</span> ${cbEsc(D.tests_error)}` : r.launch || r.allure ? tx('The tests of this launch have not been read yet: press 「Refresh AT」 on the Dashboard\'s Regression (AT) tab.', '尚未讀取此次執行的測試：請在 Dashboard 的「回歸測試（AT）」分頁按「更新 AT」。') : tx('Test by test results come from ReportPortal; this build was read from its console or report, so only the totals are known.', '逐項結果取自 ReportPortal；此建置取自主控台或報告，只有總數。')}</p>`;
  const codeCard = code ? `<p class="cb-meta"><span>${tx(`${num(code.with_body)} of ${num(code.steps)} steps have code`, `${num(code.steps)} 個步驟中 ${num(code.with_body)} 個已有程式碼`)}</span>${code.todo ? `<span>${tx(`${code.todo} TODO to settle on a phone`, `${code.todo} 個 TODO 待在手機上確認`)}</span>` : ''}<span>${code.ok ? tx('Matches the checklist', '與清單一致') : `<b class="x">${tx('Does not match the checklist', '與清單不一致')}</b>`}</span><span>${tx('checked', '檢查於')} ${cbEsc(cbWhenZ(code.checked, L))}</span></p><p class="why">${tx('In', '位於')} <code>${cbEsc(D.dir)}/code/</code></p>`
    : `<p class="why">${tx('No code has been checked for this checklist yet (scripts/at.ts check).', '這份清單尚未檢查程式碼（scripts/at.ts check）。')}</p>`;
  return `${run}${body}${bugsBlock()}<section class="block" aria-labelledby="h-code"><h2 id="h-code">${tx('AT code', 'AT 程式碼')}</h2>${codeCard}</section>`;
}
function resultTiles() {
  const r = D.result; if (!r) return '';
  const all = T ? [...flow.classes.flatMap((c, k) => c.steps.map((s, i) => ({ s, st: stOf(k, i), t: STEPS.get(`${k}.${i}`) })).filter(r => TESTED(r.s))), ...[...OTHER.values()].flat().map(t => ({ st: t.s, t }))] : null;
  const c = f => all ? all.filter(f).length : null, fig = v => v == null ? '–' : num(v);
  const fail = all ? c(x => x.st === 'F') : r.fail, unreached = all ? c(x => x.st === 'S' || x.st === 'B') : r.skip, missing = all ? c(x => x.st === 'N') : null, fl = all ? c(x => flaky(x.t)) : null;
  return tile(tx('Tests', '測試數'), fig(all ? all.length : r.total), all && flow.classes.length ? tx('steps of the checklist', '清單步驟') : '')
    + tile(ST().P, fig(all ? c(x => x.st === 'P') : r.pass)) + tile(ST().F, fig(fail), '', fail ? 'x' : '')
    + tile(ST().S, fig(unreached), tx('after a failure in their section', '同區段有步驟失敗之後'), unreached ? 'w' : '')
    + (missing ? tile(ST().N, fig(missing), tx('no test in this launch', '此次執行沒有測試'), 'w') : '')
    + (fl != null ? tile(tx('Flaky', '不穩定'), fig(fl), tx('passed and failed in the last runs', '最近幾次有通過也有失敗'), fl ? 'w' : '') : '');
}
function render() {
  document.documentElement.lang = L === 'zh' ? 'zh-Hant' : 'en';
  document.querySelectorAll('.cb-tabs [data-zh]').forEach(e => e.textContent = e.dataset[L]);
  document.querySelectorAll('.cb-lang button').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.l === L)));
  document.title = `${D.title} · ${PLAT} · AT`;
  $('nav-name').textContent = `${D.title} · ${PLAT}`;
  $('nav-tabs').innerHTML = [['coverage', `${ROOT}/at/coverage/`, tx('Coverage', '涵蓋範圍')], ['checklist', `${ROOT}/at/`, tx('Checklist', '清單')], ['results', `${ROOT}/at/results/`, tx('AT results', 'AT 結果')]]
    .map(([id, href, label]) => `<a href="${href}"${TAB === id ? ' aria-current="page"' : ''}>${label}</a>`).join('') + `<span class="cb-sep"></span><a href="${ROOT}/results/" title="${cbEsc(tx('The agentic pages of this table', '這份表格的 Agent 頁面'))}">${tx('Agentic results', 'Agent 結果')} ↗</a>`;
  $('t').textContent = `${D.title} · ${PLAT} · ${tx('AT', 'AT')}`;
  if (!C) {
    $('state').innerHTML = ''; $('act').innerHTML = ''; $('tiles').innerHTML = '';
    $('lead').textContent = tx('This table has not been converted to an AT checklist yet (at-conversion skill, scripts/at.ts).', '這份表格尚未轉成 AT 清單（at-conversion skill，scripts/at.ts）。');
    $('tiles').innerHTML = TAB === 'results' ? resultTiles() : '';
    $('view').innerHTML = TAB === 'results' ? results() : ''; wire(); return;
  }
  const confirmed = D.at && D.at.state !== 'na';
  $('state').innerHTML = confirmed ? `<span class="tag ok">${tx(`In AT since ${D.at.since}`, `${D.at.since} 起納入 AT`)}</span>` : `<span class="tag wait">${tx('Waiting to be confirmed', '待確認')}</span>`;
  $('act').innerHTML = confirmed ? '' : `<button type="button" id="confirm"${D.local ? '' : ' disabled'} title="${cbEsc(D.local ? tx('The checklist is accepted: the table leaves Agentic runs and stays under Regression (AT).', '清單已確認：表格會離開「Agent 執行」，留在「回歸測試（AT）」。') : tx('Only this computer can confirm.', '只有這台電腦可以確認。'))}">${tx('Confirm AT', '確認 AT')}</button>`;
  const stale = D.table_version != null && C.table_version != null && D.table_version !== C.table_version;
  $('lead').innerHTML = tx(`Converted ${cbEsc(C.made)} from table v${C.table_version}, priorities ${cbEsc(C.priorities.join(' + '))}, in the order of run ${cbEsc(C.order_from)}${C.failed === 'leave-out' ? '; cases that failed in the run are left out' : '; cases that failed in the run are included, asserted as the spec expects'}.`,
    `${cbEsc(C.made)} 由表格 v${C.table_version} 轉換，優先度 ${cbEsc(C.priorities.join(' + '))}，依執行 ${cbEsc(C.order_from)} 的順序${C.failed === 'leave-out' ? '；執行中失敗的案例未納入' : '；執行中失敗的案例已納入，依規格預期斷言'}。`)
    + (stale ? ` <span class="tag bad">${tx(`The table is now v${D.table_version}: convert again`, `表格現為 v${D.table_version}：請重新轉換`)}</span>` : '');
  const k = C.cases;
  $('tiles').innerHTML = tile(tx('Sections', '區段'), num(C.sections)) + tile(tx('Steps', '步驟'), num(C.steps))
    + tile(tx('Cases in the checklist', '納入清單的案例'), num(k.in_steps), tx(`of ${num(k.chosen)} chosen (${cbEsc(C.priorities.join(', '))})`, `共選取 ${num(k.chosen)} 個（${cbEsc(C.priorities.join('、'))}）`))
    + tile(tx('Covered partly', '部分納入'), num(k.partial), tx('some checks not made', '部分檢查未做'), '')
    + tile(tx('Left out', '未納入'), num(k.left_out), tx('a script cannot do them', '腳本無法執行'), k.left_out ? 'w' : '')
    + tile(tx('Not ready', '尚未就緒'), num(k.not_ready), tx('no run walked them', '尚無執行紀錄'), k.not_ready ? 'w' : '');
  if (TAB === 'results') $('tiles').innerHTML = resultTiles();
  $('view').innerHTML = TAB === 'coverage' ? coverage() : TAB === 'results' ? results() : checklist();
  wire();
}
// the view's controls; on AT results the filter and the search live in the address, so coming back keeps them
function wire() {
  const keepView = () => { if (TAB !== 'results') return; const u = new URL(location.href); for (const [k, v] of [['show', SHOW], ['q', Q.trim()]]) v ? u.searchParams.set(k, v) : u.searchParams.delete(k); history.replaceState(null, '', u); };
  const q = $('q'); if (q) q.oninput = e => { Q = e.target.value; keepView(); const at = e.target.selectionStart; render(); const n = $('q'); n.focus(); n.setSelectionRange(at, at); };
  const o = $('only'); if (o) o.onchange = e => { ONLY = e.target.value; render(); };
  const v = $('show'); if (v) v.onchange = e => { SHOW = e.target.value; keepView(); render(); $('show').focus(); };
  const b = $('confirm'); if (b) b.onclick = async () => {
    b.disabled = true;
    try { const r = await fetch('/regression', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ feature: D.feature, platform: D.platform, state: 'at', note: 'Checklist accepted (AT pages)' }) });
      if (!r.ok) throw new Error((await r.json()).error ?? r.status); location.reload(); }
    catch (err) { b.disabled = false; alert(tx(`Not saved: ${err.message}`, `未儲存：${err.message}`)); }
  };
}
document.querySelectorAll('.cb-lang button').forEach(b => b.onclick = () => { L = b.dataset.l; try { localStorage.setItem('spec-agent-v2-lang', L); } catch (e) {} render(); });
// The page follows its files (user, 2026-12-18): when the table's files or the AT readings moved it asks for its data
// (nothing comes back while it is the same) and redraws in place, the row being read and every open section staying
// as they are (cbKeep). A hidden tab asks for nothing and catches up when shown. Its own script changing reloads it
// once that disturbs nobody (cbFresh); nothing on this page is typed and left unsaved.
let REFRESHING = false, REFRESH_AGAIN = false;
async function refresh() {
  if (REFRESHING) { REFRESH_AGAIN = true; return; } REFRESHING = true;
  try { const r = await fetch(`data.json?v=${encodeURIComponent(D_V)}`, { cache: 'no-store' }); if (r.status === 200) { D = await r.json(); D_V = r.headers.get('x-spec-agent-v2-v') ?? ''; cbKeep(render, '#view [id], #view tr, #view li, #view details, #tiles > *'); } } catch (e) {}
  REFRESHING = false; if (REFRESH_AGAIN) { REFRESH_AGAIN = false; refresh(); }
}
const SEEN = { code: LIVE0.code, dash: LIVE0.dash, stamp: LIVE0.stamp }, fresh = cbFresh(() => false);
function stamped(s) {
  if (s.pages && s.pages.at !== LIVE0.page) { fresh(); return; }
  if (document.hidden) return;
  const d = s.stamps?.[D.feature] ?? 0;
  if (s.code > SEEN.code || s.dash > SEEN.dash || d > SEEN.stamp) { SEEN.code = Math.max(SEEN.code, s.code); SEEN.dash = Math.max(SEEN.dash, s.dash); SEEN.stamp = Math.max(SEEN.stamp, d); refresh(); }
}
cbLive(stamped);
addEventListener('visibilitychange', async () => { if (document.hidden) return; try { stamped(await (await fetch('/__stamp', { cache: 'no-store' })).json()); } catch (e) {} });
render();
</script>
</body>
</html>
