<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>__TITLE__</title>
<style>
/*__SHARED_CSS__*/
:root { --bg:#f3f6f5; --ink:#132e29; --muted:#4b635f; --line:#d5dfdc; --gain:#00684f; --loss:#974711; --tint:#dff2e9 }
@media (prefers-color-scheme:dark) {
  :root { --bg:#101c1a; --ink:#eff8f6; --muted:#bbcec8; --line:#38504a; --gain:#84e2c1; --loss:#ffbf8c; --tint:#173e34 }
}
html[lang=en] [lang=zh-Hant], html[lang=zh-Hant] [lang=en] { display:none }
main { max-width:980px; margin:auto; padding-block:var(--sp-6); font-variant-numeric:tabular-nums; overflow-wrap:anywhere }
header,footer { display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:var(--sp-3); color:var(--muted); font-size:var(--fs-sm) }
.fact { white-space:normal; min-width:0 }
button { padding:var(--sp-2) var(--sp-3); min-height:var(--tap); border:1px solid var(--line); border-radius:var(--r-lg); background:var(--panel); color:var(--ink) }
h1 { font-size:var(--fs-2xl); line-height:1.15; letter-spacing:-.025em; margin:var(--sp-5) 0 var(--sp-2) }
p { max-width:86ch; margin:0; color:var(--muted) }
section,table { margin-block:var(--sp-5) }
h2 { font-size:var(--fs-lg); margin:0 0 var(--sp-3) }
table,.methods li,.impact div { background:var(--panel); border:1px solid var(--line); border-radius:var(--r-lg) }
table { width:100%; table-layout:fixed; border-spacing:0 }
th,td { padding:var(--sp-4); vertical-align:middle; text-align:right }
th:first-child { text-align:left }
thead th { background:var(--tint); font-size:var(--fs-sm) }
thead th:first-child { border-start-start-radius:var(--r-lg); width:24% }
thead th:last-child { border-start-end-radius:var(--r-lg) }
tbody th,td { border-top:1px solid var(--line) }
small,.notes { display:block; font-size:var(--fs-sm); color:var(--muted); font-weight:400 }
b { display:block; font-size:var(--fs-lg); line-height:1.35; margin-bottom:var(--sp-1) }
.down,.methods strong,.methods li::marker,.impact b { color:var(--gain) }
.up { color:var(--loss) }
ol { margin:0; padding:0; display:grid; gap:var(--sp-2); list-style-position:inside }
.methods li,.impact div { padding:var(--sp-3) var(--sp-4); break-inside:avoid }
.methods li { border-inline-start:4px solid var(--gain) }
.methods li::marker { font-weight:700 }
.impact { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr)); gap:var(--sp-3) }
.impact b { margin-top:var(--sp-1) }
.findings { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr)); gap:var(--sp-3) }
.findings > div { background:var(--panel); border:1px solid var(--line); border-radius:var(--r-lg); padding:var(--sp-4) }
.findings strong { display:block; margin-bottom:var(--sp-2) }
.breakdown .cb-cluster { margin-top:var(--sp-3) }
.breakdown .cb-chip { white-space:normal; min-height:var(--tap); max-width:100%; transition-property:border-color }
.breakdown table { margin-block:var(--sp-3) var(--sp-2) }
.breakdown th,.breakdown td { padding-block:var(--sp-2) }
.breakdown th:first-child { width:31% }
.breakdown b { font-size:var(--fs-md); margin-bottom:0 }
.breakdown:not(.shares) tbody tr:first-child { background:var(--tint) }
summary { color:var(--gain); font-weight:600; padding-block:var(--sp-3) }
.shares { margin-bottom:0 }
.shares table { font-size:var(--fs-sm) }
.shares th:first-child { width:36% }
.share { display:grid; grid-template-columns:1fr 8ch; align-items:center; gap:var(--sp-2); font-weight:600 }
.track { display:block; height:var(--sp-2); background:var(--tint); border-radius:var(--r-pill) }
.track i { display:block; height:100%; background:var(--gain); border-radius:inherit }
.up .track i { background:var(--loss) }
.assumptions { border-top:1px solid var(--line); margin-bottom:var(--sp-3) }
.projection .impact b { color:var(--gain); font-size:var(--fs-xl) }
.breakdown details p { font-size:var(--fs-sm); margin-bottom:var(--sp-3) }
@media screen { .breakdown caption { position:absolute; width:1px; height:1px; clip-path:inset(50%); overflow:hidden } }
.notes { padding-inline-start:var(--sp-4) }
.notes li + li { margin-top:var(--sp-1) }
footer { border-top:1px solid var(--line); padding-top:var(--sp-4); margin-top:var(--sp-5) }
@media (max-width:760px) {
  main { padding-block:var(--sp-4) }
  h1 { font-size:var(--fs-xl) }
  table,tbody { display:block }
  thead { position:absolute; width:1px; height:1px; clip-path:inset(50%); overflow:hidden }
  tr { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,155px),1fr)); gap:var(--sp-3); padding:var(--sp-4) }
  tr + tr { border-top:1px solid var(--line) }
  tbody th,td { padding:0; border:0; text-align:left }
  tbody th { grid-column:1/-1 }
  .breakdown th:first-child { width:auto }
  .breakdown td,.breakdown th { padding-block:0 }
  .breakdown tr { grid-template-columns:repeat(auto-fit,minmax(min(100%,80px),1fr)); align-items:end; gap:var(--sp-2); padding:var(--sp-3) }
  .shares tr { grid-template-columns:repeat(auto-fit,minmax(min(100%,112px),1fr)) }
  .shares td { text-align:left }
  .share { display:flex; flex-direction:column-reverse; align-items:stretch; gap:var(--sp-1) }
  td::before { display:block; content:attr(data-label); color:var(--muted); font-size:var(--fs-sm) }
}
@media (max-width:600px) {
  .breakdown .cb-chip { flex:1 0 min(100%,max(120px,40%)); justify-content:center }
}
@media print { button { display:none } tr { break-inside:avoid } }
</style>
</head>
<body>
<main>
  <header><strong class="cb-meta">__SCOPE__</strong><button type="button" lang="zh-Hant-TW">繁體中文</button></header>
  <h1>__HEADLINE__</h1>
  <p>__SUMMARY__</p>
  <table>
    <thead><tr>
      <th scope="col"><span lang="en">What we compared</span><span lang="zh-Hant">比較項目</span></th>
      <th scope="col"><span lang="en">Est. weekly usage</span><span lang="zh-Hant">每週估計用量</span></th>
      <th scope="col"><span lang="en">Active testing time</span><span lang="zh-Hant">測試時間</span></th>
      <th scope="col"><span lang="en">Est. cost per round</span><span lang="zh-Hant">每輪估計成本</span></th>
    </tr></thead>
    <tbody>__ROWS__</tbody>
  </table>
  __FORECAST__
  __ANALYSIS__
  __IMPACT__
  __NOTES__
  <footer><div class="cb-meta"><span>__COUNT__</span><span><span class="fact">__PERIOD__</span></span></div>Spec Agent v2</footer>
</main>
<script>
const toggle = document.querySelector('header button');
function language(english) {
  document.documentElement.lang = english ? 'en' : 'zh-Hant';
  toggle.textContent = english ? '繁體中文' : 'English';
  toggle.lang = english ? 'zh-Hant-TW' : 'en-US';
  document.title = document.querySelector('h1').innerText;
  document.querySelectorAll('table').forEach(table => {
    const labels = Array.from(table.querySelectorAll('thead th'), th => th.querySelector(english ? '[lang="en"]' : '[lang="zh-Hant"]').textContent);
    table.querySelectorAll('td').forEach(td => td.dataset.label = labels[td.cellIndex]);
  });
}
const scopes = document.querySelectorAll('.breakdown button');
scopes.forEach(button => button.addEventListener('click', () => {
  scopes.forEach(choice => {
    choice.setAttribute('aria-pressed', String(choice === button));
    document.getElementById(choice.getAttribute('aria-controls')).hidden = choice !== button;
  });
}));
toggle.addEventListener('click', () => language(document.documentElement.lang !== 'en'));
language(true);
</script>
</body>
</html>
