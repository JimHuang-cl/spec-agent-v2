// Exercise the Dashboard's own renderer without a browser, a live eCL account or machine-local readings.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const template = (name: string) => readFileSync(join(import.meta.dirname, '..', name), 'utf8');
const page = template('boards-page.tpl');
function between(start: string, end: string) {
  const a = page.indexOf(start), b = page.indexOf(end, a);
  assert.ok(a >= 0 && b > a, start);
  return page.slice(a, b);
}
const helpers = (template('page-shared.js.tpl') + '\n' + page).split('\n')
  .filter(line => /^const (?:cbEsc|\$|md|metaLine|tt|liveDay|SRC|wk) = /.test(line)).join('\n');
const render = new Function('Q', 'query', 'L', `
  const D = { local: false };
  ${helpers}
  ${between('const REL_VIEWS =', '// The view is also in the address')}
  ${between('function csLabels(', 'function csHtml(')}
  ${between('const qaSay =', 'function relHtml(')}
  const state = readRelease(new URLSearchParams(query)), url = new URLSearchParams();
  writeRelease(url, state);
  return { html: releasePanel(Q, state), url };
`) as (q: object, query?: string, lang?: string) => { html: string; url: URLSearchParams };

const bug = (code: string, severity: number, fix: string, counted = true) =>
  ({ code, severity, fix, counted, source: 'qa', short: '<test>', status: 'Assigned' });
const release = (version: string) => ({
  version, gm: '2026-09-21', released: true, light: 'red', before: 16, escaped: 5, escapes_s12: 4,
  crit_open: 1, crit_hotfix: 1, crit_later: 1, crit_unsaid: 1, hotfixes: ['2.0.1'], dre: 76.2, d7: null, d30: null,
  qa: 5, qa_kinds: { explore: 0, content: 0, other: 5 }, cs: 0, forum: 0, ai_share: null, s12_share: 28.6,
  checks: [{ kpi: 'escapes_s12', value: 4, limit: 2, met: false }, { kpi: 'crash_vs_previous', value: null, limit: null, met: null }],
  escapes: [bug('OPEN', 2, 'open'), bug('HOTFIX', 1, 'hotfix'), bug('LATER', 2, 'later'), bug('UNKNOWN', 1, ''),
    bug('LOW', 3, 'open'), bug('EXCLUDED', 2, 'open', false)]
});
const rows = [{ version: '3.0.0', released: false }, ...Array.from({ length: 9 }, (_, i) => release(`2.${8 - i}.0`))];

test('released versions compare seven GMs apart from the next GM, on a shared critical count scale', () => {
  const q = { rows: [rows[0], { ...release('2.9.0'), escapes_s12: 8, crit_open: 5 }, ...rows.slice(1)] };
  const { html } = render(q);
  assert.equal(html.match(/data-release=/g)?.length, 7);
  assert.doesNotMatch(html, /3\.0\.0/);
  assert.match(html, /Show all 10 releases/);
  assert.match(html, /1 unfixed, 2 with a recorded fix, 1 with no fix version" style="width:50%"/);
  assert.match(html, /class="rv-crash"><span class="dim">–/);
  assert.equal(render(q, 'releases=all').html.match(/data-release=/g)?.length, 10);
});

test('an older release opens directly, with only its counted unfixed S1 and S2 and its own KPI checks', () => {
  const { html, url } = render({ rows }, 'ver=next2&release=2.0.0&brief=1');
  assert.equal(url.toString(), 'release=2.0.0&brief=1');
  assert.match(html, /<h3>2\.0\.0<\/h3>/);
  assert.match(html, /data-rel-back/);
  assert.match(html, /limit 2/);
  assert.match(html, /No D\+7 crash-free reading/);
  assert.match(html, /FormView\/OPEN/);
  assert.doesNotMatch(html, /FormView\/(?:HOTFIX|LATER|EXCLUDED|LOW|UNKNOWN)|<test>/);
  assert.match(html, /&lt;test&gt;/);
  const metrics = render({ rows }, 'release=2.0.0&brief=1&detail=metrics', 'zh');
  assert.match(metrics.html, /Hotfix 版本<\/dt><dd>2\.0\.1/);
  assert.equal(metrics.url.get('detail'), 'metrics');
  assert.match(render({ rows }, 'release=other&brief=1').html, /Compare releases/);
});

test('a zero is distinct from an unavailable metric and CS records keep their own units', () => {
  const row = { ...release('2.0.0'), crit_open: 0, crit_later: 0, crit_hotfix: 0, crit_unsaid: 0, escapes_s12: 0,
    escaped: 0, qa: 0, before: 0, escapes: [], dre: null, light: 'amber', checks: [] };
  const cs = { reports: [{ id: 'mobile', latest: { period: { from: '2026-10-01', to: '2026-10-07' } } }],
    versions: [{ version: row.version, critical: 1, issues: [{ title: { en: 'Example' }, week: '2026W40', report: 'mobile',
      trend: 'new', unit: 'tickets', counts: { cs: 8, store: 2 } }] }] };
  const { html } = render({ rows: [row], cs });
  assert.match(html, /class="rv-total"[^>]*>0<\/td>/);
  assert.match(html, /class="rv-dre"><span class="dim">–/);
  assert.match(html, /8 tickets/);
  assert.match(html, /2 store reviews/);
  assert.match(html, /data-csv="2.0.0"/);
  assert.doesNotMatch(html, /NaN|Infinity|data-rel-esc/);
  assert.match(render({ rows: [rows[0]] }).html, /No released versions/);
});
