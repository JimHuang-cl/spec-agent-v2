// A manager's comparison of completed runs. See templates/comparison.example.json and
// spec-agent-v2/references/run-comparison.md. No phone, account access or publication.
// Usage: node scripts/comparison-page.ts <comparison.json> <report.html>
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { sharedCss } from './lib/page-shared.ts';

type Copy = { en: string; zh: string };
// Disjoint groups of logged work, in the same order on both sides of a comparison.
type Activity = { tokens: number; weeklyPct: number; activeMinutes: number };
type Findings = { title: Copy; findings: { name: Copy; detail: Copy }[] };
type Run = {
  plan: string;
  weeklyPct: number | null;  // Progress estimate in percentage points, before any scenario adjustment
  testAgents?: { weighted: number; runWeighted: number }; // matched cases and full Progress run
  activeMinutes: number | null;
  adjustment?: { factor: number; reason: Copy };
  activity?: { tokens: number; parts: (Activity | null)[] };
};
type Pair = { workflow: string; label: Copy; before: string; after: string; project?: boolean };
export type Comparison = {
  scope: string[]; period: string; headline: Copy; summary: Copy;
  runs: Record<string, Run>; comparisons: Pair[];
  methods: { name: Copy; detail: Copy }[];
  analysis?: Findings | (Findings & {
    activities: Copy[]; basis: Copy; breakdownTitle?: Copy; otherWork?: Copy;
  });
  monthlyUSD?: Record<string, number>;
  annual?: { currency: string; spend: number; testingPct: number };
  notes?: Copy[];
};

function esc(value: string) {
  if (typeof value !== 'string' || !value.trim()) throw new Error('Expected non-empty text in both languages');
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}
const bi = ({ en, zh }: Copy) => `<span lang="en">${esc(en)}</span><span lang="zh-Hant">${esc(zh)}</span>`;
const tx = (en: string, zh: string) => bi({ en, zh });
const sign = (n: number) => n < 0 ? '−' : n > 0 ? '+' : '';
const tone = (n: number) => n < 0 ? 'down' : n > 0 ? 'up' : '';
const usd = (n: number) => `US$${n.toFixed(2)}`;
const pct = (n: number) => `${n.toFixed(1)}%`;
const minutes = (n: number) => `${+n.toFixed(1)}&nbsp;min`;
const signedPct = (n: number) => sign(+n.toFixed(1)) + pct(Math.abs(n));
const cell = (title: string, detail = '', style = '') =>
  `<td><b class="${style}">${title}</b>${detail ? `<small>${detail}</small>` : ''}</td>`;
const missing = () => cell(tx('Unavailable', '無資料'));

function amount(value: number, field: string) {
  if (!Number.isFinite(value) || value < 0) throw new Error(`Invalid ${field}`);
  return value;
}

// Preserve the Progress calibration. Apply the matched test-agent fraction only to
// process comparisons. A separate comparison across plans retains the full run.
function agentWeekly(run: Run) {
  if (!run.testAgents || run.weeklyPct === null) throw new Error('Missing test-agent usage or Progress estimate');
  const { weighted, runWeighted } = run.testAgents;
  if (!amount(runWeighted, 'run weight') || amount(weighted, 'test-agent weight') > runWeighted)
    throw new Error('Test-agent weight must be within the full run');
  return amount(run.weeklyPct, 'weeklyPct') * weighted / runWeighted;
}

// Keep full precision until display. Plan percentages do not share a denominator across plans.
function measures(run: Run, fee?: number, agentsOnly = false) {
  const factor = run.adjustment ? amount(run.adjustment.factor, 'adjustment factor') : 1;
  if (!factor) throw new Error('Adjustment factor must be positive');
  const share = agentsOnly ? agentWeekly(run) : run.weeklyPct;
  const weekly = share === null ? null : amount(share, 'weeklyPct') * factor;
  const time = run.activeMinutes === null ? null : amount(run.activeMinutes, 'activeMinutes');
  const cost = weekly === null || fee === undefined ? null : weekly / 100 * amount(fee, 'monthlyUSD') * 12 / 52;
  return { weekly, time, cost };
}

function metric(a: number | null, b: number | null, kind: 'weekly' | 'time' | 'cost', samePlan: boolean) {
  if (a === null || b === null) return missing();
  const unit = { weekly: pct, time: minutes, cost: usd }[kind];
  const change = +(b - a).toFixed(kind === 'cost' ? 2 : 1);
  const relative = a > 0 ? signedPct((b - a) / a * 100) : '';
  const delta = sign(change) + unit(Math.abs(change));
  const timeDelta = relative ? `${delta} (${relative})` : delta;
  if (!samePlan) {
    return cell(`${unit(a)} vs ${unit(b)}`, kind === 'time' ? timeDelta : '', kind === 'weekly' ? '' : tone(change));
  }
  const pair = `${unit(a)} → ${unit(b)}`;
  if (kind === 'weekly') return relative ? cell(relative, pair, tone(b - a)) : cell(pair);
  return cell(kind === 'time' ? timeDelta : delta, pair, tone(change));
}

function impact(reductions: number[], annual: Comparison['annual'], notes: string[], portfolio?: number) {
  if (!reductions.length) {
    if (annual) throw new Error('Annual impact needs at least one comparable pair marked project');
    return '';
  }
  const lo = Math.min(...reductions), hi = Math.max(...reductions);
  const range = (fmt: (r: number) => string) => fmt(lo) === fmt(hi) ? fmt(lo) : `${fmt(lo)}–${fmt(hi)}`;
  const savings = range(r => pct(r * 100));
  const cards: string[] = [];
  if (annual) {
    const { currency, spend, testingPct } = annual;
    if (amount(testingPct, 'testingPct') > 100) throw new Error('testingPct must be at most 100');
    const budget = amount(spend, 'annual spend') * testingPct / 100;
    const money = new Intl.NumberFormat('en-US', { style: 'currency', currency, maximumFractionDigits: 0 });
    const estimate = new Intl.NumberFormat('en-US', { style: 'currency', currency, maximumSignificantDigits: 2 });
    if (portfolio !== undefined) {
      const volume = 1 / (1 - portfolio);
      notes.push(tx(
        `We assume an annual AI budget of ${money.format(spend)} with ${testingPct}% for testing. Using the lowest and highest suite reductions (${savings}) gives ${range(r => estimate.format(budget * r))} per year.`,
        `假設每年 AI 預算為 ${money.format(spend)}，其中 ${testingPct}% 用於測試。若套用各組最低與最高降幅（${savings}），每年可節省 ${range(r => estimate.format(budget * r))}。`));
      return `<section class="projection"><h2>${tx('Annual outlook at the same mix of tests', '按相同測試組合估算全年效益')}</h2>
        <div class="impact"><div>${tx('Potential annual savings', '全年可節省金額')}<b>${estimate.format(budget * portfolio)}</b>
          <small>${money.format(budget)} × ${pct(portfolio * 100)} ${tx('less AI usage', '用量降幅')}</small></div>
        <div>${tx('Or, with the same AI allowance', '或維持相同的 AI 額度')}<b>${tx(`${Math.round((volume - 1) * 100)}% more test rounds`, `可多執行 ${Math.round((volume - 1) * 100)}% 的測試輪次`)}</b>
          <small>${tx('Fixed subscription fees may stay the same.', '固定訂閱費用可能維持不變。')}</small></div></div></section>`;
    }
    cards.push(`<div>${tx('Potential annual savings', '全年可省成本')}<b>${range(r => estimate.format(budget * r))}</b>
      <small>${tx('Annual testing spend', '全年測試費用')} ${money.format(budget)} × ${savings}</small></div>`);
    notes.push(tx(`Testing accounts for ${testingPct}% of an assumed ${money.format(spend)} annual AI budget. Fixed fees may stay the same.`,
      `假設每年 AI 預算為 ${money.format(spend)}，其中 ${testingPct}% 用於測試。固定月費可能不變。`));
  }
  const capacity = (r: number) => 1 / (1 - r);
  cards.push(`<div>${tx('Test volume at the same usage', '同樣用量可執行的測試量')}<b>${range(r => capacity(r).toFixed(1) + '×')}</b>
    <small>${range(r => '+' + pct((capacity(r) - 1) * 100))} ${tx('more rounds', '額外測試輪次')}</small></div>`);
  notes.push(tx(`If these reductions hold across tests, volume scales by 1 ÷ (1 − reduction). Choose savings or extra runs.`,
    '若所有測試達到相同降幅，測試量倍數為 1 ÷（1 − 降幅）。節省成本與增加測試量是兩種替代情境。'));
  return `<section><h2>${annual ? tx('Annual impact (estimate)', '全年效益（估算）') : tx('Capacity estimate', '測試量估算')}</h2>
    <div class="impact">${cards.join('')}</div></section>`;
}

// Count each interval once and retain the remainder. These are observed changes in
// the same groups of cases, not estimates of independent treatment effects.
function savings(data: Comparison, methods: string, agentsOnly: boolean) {
  const analysis = data.analysis;
  const cards = analysis?.findings.map(f => `<div><strong>${bi(f.name)}</strong><small>${bi(f.detail)}</small></div>`).join('');
  const findings = analysis && cards ? `<section><h2>${bi(analysis.title)}</h2><div class="findings">${cards}</div></section>` : '';
  if (!analysis || !('activities' in analysis))
    return `${findings}<section><h2>${tx('What changed', '優化方案')}</h2>${methods}</section>`;
  const fields: (keyof Activity)[] = agentsOnly ? ['weeklyPct', 'activeMinutes'] : ['tokens', 'weeklyPct', 'activeMinutes'];
  const labels = analysis.activities.map(bi);
  const seen = new Set<string>(), plans = new Set<string>();
  function values(id: string) {
    const r = data.runs[id], log = r.activity;
    if (!log || r.adjustment || r.activeMinutes == null || r.weeklyPct == null || log.parts.length !== labels.length)
      throw new Error('Activity breakdown needs complete, unadjusted measures and matching groups');
    if (seen.has(id)) throw new Error('Activity breakdown cannot count the same run twice');
    seen.add(id);
    plans.add(r.plan);
    const total = { tokens: log.tokens, weeklyPct: agentsOnly ? agentWeekly(r) : r.weeklyPct, activeMinutes: r.activeMinutes };
    const remainder = { ...total };
    for (const k of ['tokens', 'weeklyPct', 'activeMinutes'] as const) {
      amount(total[k], k);
      for (const part of log.parts) if (part !== null) remainder[k] -= amount(part[k], k);
      if (remainder[k] < -1e-7) throw new Error('Activity groups exceed the run total');
      if (Math.abs(remainder[k]) < 1e-7) remainder[k] = 0;
    }
    return [total, ...log.parts, remainder];
  }
  const pairs = data.comparisons.filter(p => data.runs[p.before].plan === data.runs[p.after].plan &&
    (data.runs[p.before].activity || data.runs[p.after].activity)).map(p => {
    const before = values(p.before), after = values(p.after);
    if (before.some((a, i) => (a === null) !== (after[i] === null)))
      throw new Error('Use the same activity groups before and after');
    return { name: esc(p.workflow), before, after };
  });
  if (!pairs.length || plans.size !== 1 || !labels.length) throw new Error('Activity breakdown requires one plan and matched runs');
  const scopes = pairs.map(p => ({ name: p.name, items: [p] }));
  if (pairs.length > 1) scopes.unshift({ name: tx('All workflows', '全部流程'), items: pairs });
  const names = [tx('Net savings', '合計節省'), ...labels, agentsOnly ? tx('Other and shared work', '其他與重疊工作') : tx('Other work and overhead', '其他工作與收尾')];
  const buttons = scopes.map(({ name }, i) => `<button class="cb-chip" type="button" aria-controls="scope-${i}" aria-pressed="${!i}">${name}</button>`).join('');
  const panels = scopes.map(({ name, items }, index) => {
    let hasOffset = false;
    const sum = (side: 'before' | 'after', j: number, k: keyof Activity) =>
      items.reduce((s, p) => s + (p[side][j]?.[k] ?? 0), 0);
    const delta = (j: number, k: keyof Activity) => sum('before', j, k) - sum('after', j, k);
    // When some work takes longer, one activity can account for more than the net saving.
    const scales = fields.map(k => Math.max(...names.map((_, j) => Math.abs(delta(j, k)))));
    const rows = names.map((label, i) => {
      if (agentsOnly && !i) return '';
      if (!items.some(p => p.before[i])) return '';
      const cells = fields.map((k, column) => {
        const net = delta(0, k), change = delta(i, k), abs = Math.abs(change);
        if (i && !sum('before', i, k) && !sum('after', i, k)) return cell('—');
        const share = net > 0 ? pct(100 * change / net).replace('-', '−') : '—';
        if (agentsOnly) {
          if (net <= 0) return cell('—');
          if (change < 0) hasOffset = true;
          const width = (100 * abs / scales[column]).toFixed(1);
          return `<td><span class="share ${change < 0 ? 'up' : ''}"><span aria-hidden="true" class="track"><i style="width:${width}%"></i></span>${share}</span></td>`;
        }
        const unit = k === 'tokens' ? (abs / 1e6).toFixed(1) + 'M' : k === 'weeklyPct' ? abs.toFixed(2) + '&nbsp;pp' : minutes(abs);
        const value = (change < 0 ? '−' : '') + unit;
        const relative = sum('before', 0, k) > 0 ? signedPct(-100 * net / sum('before', 0, k)) : '';
        return i === 0 ? cell(value, relative, tone(-change)) : cell(share, value, change < 0 ? 'up' : '');
      }).join('');
      const explanation = i === names.length - 1 && agentsOnly
        ? `<small>${analysis.otherWork ? bi(analysis.otherWork) : tx(
          'Other checks and work shared by several changes, counted once.',
          '其他檢查與多項調整重疊的工作，每項只計一次。')}</small>`
        : '';
      return `<tr><th scope="row">${label}${explanation}</th>${cells}</tr>`;
    }).join('');
    return `<div id="scope-${index}"${index ? ' hidden' : ''}><table>
      <caption>${name}</caption><thead><tr>
      <th scope="col">${tx('Activity', '測試活動')}</th>${agentsOnly ? '' : `<th scope="col">${tx('Tokens saved', '節省的 token')}</th>`}
      <th scope="col">${agentsOnly ? tx('Share of AI savings', 'AI 用量節省占比') : tx('Est. weekly savings', '每週預估節省額度')}</th><th scope="col">${agentsOnly ? tx('Share of time saved', '時間節省占比') : tx('Time saved', '節省的時間')}</th>
      </tr></thead><tbody>${rows}</tbody></table>${hasOffset ? `<small>${tx(
        'A negative share means extra work offset some savings, so another share can exceed 100%.',
        '負值代表額外工作抵銷了部分節省量，因此其他項目的占比可能超過 100%。')}</small>` : ''}</div>`;
  }).join('');
  if (agentsOnly) {
    return `${analysis.breakdownTitle ? findings : ''}<section class="breakdown shares">
      <h2 id="split-title">${bi(analysis.breakdownTitle ?? analysis.title)}</h2>
      <p>${bi(analysis.basis)}</p>
      <div class="cb-cluster" role="group" aria-labelledby="split-title">${buttons}</div>
      <div aria-live="polite">${panels}</div>
      <small>${tx('The changes ran together. These shares show where the savings occurred. We cannot isolate the effect of each change.',
        '各項調整同時實施。占比顯示節省量分布，無法單獨判定各項調整的效果。')}</small>
      <details><summary>${tx('How the changes worked', '四項調整的做法')}</summary>${methods}</details></section>`;
  }
  return `${findings}
    <section class="breakdown">
      <h2 id="split-title">${tx('Share of net savings by activity', '各項活動占淨節省量的比例')}</h2>
      <p>${tx('The changes ran together, so we can measure where savings occurred but cannot isolate each change’s effect. A share can exceed 100% when other work took longer.',
        '多項調整同時實施，只能看出哪些活動節省了用量或時間，無法單獨判定各項調整的成效。其他工作若更耗時，部分活動的節省占比會超過 100%。')}</p>
      <div class="cb-cluster" role="group" aria-labelledby="split-title">${buttons}</div>
      <div aria-live="polite">${panels}</div>
      <small>${tx('M = million tokens, including cache reads. pp = percentage points of the weekly allowance.',
        'M 代表百萬個 token，含快取讀取。pp 代表每週額度的百分點。')}</small>
      <details><summary>${tx('How we measured the changes', '各項調整的計算方式')}</summary>
        <p>${bi(analysis.basis)}</p>${methods}</details>
    </section>`;
}

export function comparisonPage(data: Comparison) {
  if (!data.comparisons.length || !data.methods.length || !data.scope.length) throw new Error('Provide scope, comparisons and methods');
  const used = new Set<string>(), plans = new Set<string>(), notes = new Set<string>();
  const groups = new Map<string, string[]>(), reductions: number[] = [];
  const agentsOnly = data.comparisons.some(p => data.runs[p.before]?.testAgents || data.runs[p.after]?.testAgents);
  const projectedRuns = new Set<string>(), projectedPlans = new Set<string>();
  let oldTotal = 0, newTotal = 0;
  for (const pair of data.comparisons) {
    if (pair.before === pair.after) throw new Error('Choose two different runs');
    const processPair = data.runs[pair.before]?.plan === data.runs[pair.after]?.plan;
    const [a, b] = [pair.before, pair.after].map(id => {
      if (!Object.hasOwn(data.runs, id)) throw new Error(`Unknown run: ${id}`);
      const run = data.runs[id];
      if (typeof run.plan !== 'string' || !run.plan.trim()) throw new Error(`Missing plan for ${id}`);
      used.add(id);
      plans.add(run.plan);
      const m = measures(run, data.monthlyUSD?.[run.plan], agentsOnly && processPair);
      if (run.adjustment && m.weekly !== null) {
        notes.add(`${bi(run.adjustment.reason)} ${run.weeklyPct!.toFixed(2)}% × ${run.adjustment.factor} ≈ ${pct(m.weekly)}`);
      }
      return { ...m, plan: run.plan };
    });
    const same = a.plan === b.plan;
    if (pair.project) {
      if (!same || a.weekly === null || b.weekly === null || b.weekly <= 0 || b.weekly >= a.weekly)
        throw new Error('Project only a verified same-plan reduction with positive estimates');
      reductions.push(1 - b.weekly / a.weekly);
      if (agentsOnly) {
        projectedPlans.add(a.plan);
        for (const id of [pair.before, pair.after]) {
          if (projectedRuns.has(id) || projectedPlans.size > 1) throw new Error('Annual estimate needs distinct runs on one plan');
          projectedRuns.add(id);
        }
        oldTotal += a.weekly;
        newTotal += b.weekly;
      }
    }
    const rows = groups.get(pair.workflow) ?? [];
    rows.push(`<tr><th scope="row">${esc(pair.workflow)}<small>${bi(pair.label)}</small></th>
      ${metric(a.weekly, b.weekly, 'weekly', same)}${metric(a.time, b.time, 'time', same)}${metric(a.cost, b.cost, 'cost', same)}</tr>`);
    groups.set(pair.workflow, rows);
  }
  notes.add(agentsOnly ? tx('Each format comparison uses the test agents’ share of the Progress estimate for matching cases. Other sessions and final reporting are excluded.',
    '各組流程比較只計入測試代理執行相同案例時占進度頁預估用量的比例，排除其他對話與最後撰寫報告的用量。') :
    tx('Weekly figures use unrounded Progress estimates for each run. Plan limits differ.',
      '每週用量採用進度頁各輪未四捨五入的估計值。不同方案的額度各自計算。'));
  const fees = [...plans].filter(p => data.monthlyUSD?.[p] !== undefined).map(p => `${esc(p)} ${usd(data.monthlyUSD![p])}`);
  if (fees.length) notes.add(tx('Cost per round ≈ weekly share × monthly fee × 12 ÷ 52.', '每輪成本 ≈ 每週用量占比 × 月費 × 12 ÷ 52。') + ' ' + fees.join(' / '));
  if (fees.length < plans.size) notes.add(tx('Cost requires a monthly fee for each plan.', '估算成本需要各方案月費。'));
  const footnotes = [...notes];
  const annual = impact(reductions, data.annual, footnotes, oldTotal ? 1 - newTotal / oldTotal : undefined);
  const list = `<ul class="notes">${[...footnotes, ...(data.notes ?? []).map(bi)].map(n => `<li>${n}</li>`).join('\n')}</ul>`;
  const fields: Record<string, string> = {
    TITLE: esc(data.headline.en), SCOPE: data.scope.map(s => `<span><span class="fact">${esc(s)}</span></span>`).join(''),
    HEADLINE: bi(data.headline), SUMMARY: bi(data.summary),
    ROWS: [...groups.values()].flat().join('\n'),
    ANALYSIS: savings(data, `<ol class="methods">${data.methods.map(m => `<li><strong>${bi(m.name)}</strong><small>${bi(m.detail)}</small></li>`).join('\n')}</ol>`, agentsOnly),
    FORECAST: agentsOnly ? annual : '', IMPACT: agentsOnly ? '' : annual,
    NOTES: agentsOnly ? `<details class="assumptions"><summary>${tx('Results and assumptions', '測試結果與估算依據')}</summary>${list}</details>` : list,
    COUNT: tx(`${used.size} runs`, `${used.size} 輪測試`), PERIOD: esc(data.period),
  };
  return readFileSync(join(import.meta.dirname, 'comparison-page.tpl'), 'utf8')
    .replace('/*__SHARED_CSS__*/', sharedCss).replace(/__([A-Z]+)__/g, (_, key) => fields[key]);
}

if (import.meta.main) {
  const [input, output, extra] = process.argv.slice(2);
  if (!input?.endsWith('.json') || !output?.endsWith('.html') || extra)
    throw new Error('Usage: node scripts/comparison-page.ts <comparison.json> <report.html>');
  writeFileSync(output, comparisonPage(JSON.parse(readFileSync(input, 'utf8'))));
}
