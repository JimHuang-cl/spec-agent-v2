// What a finished run must leave behind, checked and generated from its records (2026-12-15), so the wrap-up is the
// same whoever ran the run. Two runs of one table on one build (R3 and R4 of an Android table, 2026-12-14) both
// recorded every case, yet one left a run plan whose Status stopped a segment early, no Segments table, a report with
// no carried-failures or fails table and no list of the Open questions, and two wrap-up steps a permission refused
// named only in prose: `run-log.ts set` checked a result's shape and nothing checked the deliverables.
//   checkRun      `run-log.ts <run dir> finish`: what is missing, as a list (results, run plan, report.md, wrap-up steps)
//   reportBlocks  `run-log.ts <run dir> report-tables [--write]`: the report's tables, each between
//                 `<!-- run-tables:<name> -->` markers, so they are identical whoever wrote the narrative around them
//   observations  `run-log.ts <run dir> observe …` → observations.md: each has a category and, by the end, an outcome
//   AI usage      `run-log.ts <run dir> usage [--write]`: the run's two ledgers per segment (lib/codex-usage.ts)
//   wrap-up steps `run-log.ts <run dir> wrapup <step> done|not-done|n/a "<note>"` → <run dir>/wrapup.json: a step that
//                 could not be done (a refused command, a page not looked at) is recorded there, not only in prose
// A run started before TABLES_SINCE is held to the content only (a hand-written section that names every item counts,
// and wrapup.json is not asked for); `strict` holds any run to the current rule. Nothing here writes into a run folder
// except writeBlocks and setWrapup. The rule: spec-agent-v2/references/run.md › *A run is finished when the check passes*.
import { appendFileSync, existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { basename, join, relative, resolve } from 'node:path';
import { filedQuestions } from './boards.ts';
import { CODEX_LEDGER, MODEL_WEIGHTS, codexMessagesForRun, readLedger, runUsage } from './codex-usage.ts';
import { readRecords } from './csv.ts';
import { LIBRARY, PLATFORMS, ROOT, runPlanFile } from './library.ts';
import { isPmQuestion, parseQuestions, readAnswers, readSettled, type Answer } from './questions.ts';
import { pmStatus } from './pm-questions.ts';
import { flowCases } from './replay.ts';
import { hm, runTime, type RunTime } from './run-ledger.ts';
import { logPulls } from './runs-storage.ts';
import { loadWaits, readWaitPlan, type Wait, type WaitPlan } from './wait-plan.ts';

type Row = Record<string, string>;
export const TABLES_SINCE = '2026-12-15';
const RESULTS = ['Pass', 'Fail', 'Blocked', 'Inconclusive', 'Not run'];
const DISPOSITIONS = ['defect', 'spec-addition', 'question', 'observability', 'test-data'];
/** The steps of a phase wrap-up that leave no file this check can read, so each is recorded in wrapup.json. */
export const WRAPUP_STEPS: { id: string; what: string; since?: string }[] = [
  { id: 'logs', what: 'the last log pull, the live capture stopped (the platform file, step 7)' },
  { id: 'ebug-drafts', what: 'eBug drafts with the reconciliation of every failed case and observation (ebugs.md step 1)' },
  { id: 'ebug-dedupe', what: 'the whole-pool dedupe, every candidate read (ebugs.md step 3)' },
  { id: 'ebug-review-page', what: 'the eBug review page built and looked at, 600 px wide (ebugs.md step 4)' },
  { id: 'questions', what: 'device questions settled and PM questions tracked separately for Knowledge Center (ebugs.md step 1)' },
  { id: 'coverage', what: 'the coverage page built, its counts in the report (run.md › Tap log and coverage proof)' },
  { id: 'knowledge', what: 'the knowledge inbox and the observations processed (run.md › Knowledge during a run)' },
  { id: 'usage', what: 'time and AI usage read and written in the report (run.md › Time and token summary)' },
  { id: 'todo', what: 'the To do summary refreshed (whats-next skill)' },
  { id: 'hub', since: '2026-12-18', what: "the feature's files sent to the hub, after the To do refresh: hub.ts push <product>/<feature>, its one line in the note; n/a where hub.json names no hub (run.md › Knowledge during a run)" },
  { id: 'recipes', since: '2026-12-21', what: 'the stretches of commands the run sent in three or more rows made recipes, or left with the reason: recipes.ts <run dir> lists them (run.md step 3 › Scripts over hand-driving); n/a for a run with no actions.jsonl' },
  { id: 'storage', since: '2026-12-17', what: "the feature's run folders cleaned, after the eBug steps: runs-storage.ts logs, then dedupe, each with --apply (AGENTS.md › Storage and git)" },
];
/** The steps asked of a run: a step with `since` is not asked of a run started before that day, unless it recorded it. */
export const wrapupSteps = (run: { started?: string; wrapup: Wrapup }, strict = false) =>
  WRAPUP_STEPS.filter(s => !s.since || strict || !run.started || run.started >= s.since || !!run.wrapup.steps[s.id]);
export const WRAPUP_STATES = ['done', 'not-done', 'n/a'];
export type Wrapup = { steps: Record<string, { state: string; note: string; at: string }> };

const read = (p: string) => existsSync(p) ? readFileSync(p, 'utf8') : '';
const cell = (s: string) => s.replace(/\s+/g, ' ').replace(/\|/g, '\\|').trim();
const count = (rows: Row[], result: string) => rows.filter(r => r.Result === result).length;
const qn = (id: string) => Number(id.slice(2));
const shown = (dir: string) => { const r = relative(ROOT, dir); return r && !r.startsWith('..') ? r : dir; };

// ---- results ----

/** The step numbers an Expected Result names on its `Step N:` lines; empty when they name fewer than two steps
 *  (several lines of one step are one step: there is no failing step to tell from the others). */
export function expectedSteps(expected: string): number[] {
  const steps = [...new Set([...expected.matchAll(/^\s*Step (\d+)\b/gm)].map(m => +m[1]))];
  return steps.length < 2 ? [] : steps;
}
/** The step numbers a result text names (「Step 2:」, 「Steps 3–5」, 「Step 1 and 2」). */
export function namedSteps(actual: string): Set<number> {
  const out = new Set<number>();
  for (const m of actual.matchAll(/\bSteps?\s+(\d+(?:\s*(?:[–-]|,|&|and|to)\s*\d+)*)/gi)) {
    for (const part of m[1].split(/\s*(?:,|&|and)\s*/)) {
      const [a, b] = part.split(/\s*(?:[–-]|to)\s*/).map(Number);
      for (let n = a; n <= (b || a) && n - a < 50; n++) out.add(n);
    }
  }
  return out;
}
/** Steps of the Expected Result a Fail's text does not name. */
export const missingSteps = (expected: string, actual: string) => { const named = namedSteps(actual); return expectedSteps(expected).filter(n => !named.has(n)); };

export function checkResults(rows: Row[]): string[] {
  const out: string[] = [];
  const open = (res: string) => { const ids = rows.filter(r => r.Result === res).map(r => r.ID); if (ids.length) out.push(`${ids.length} case(s) ${res}: ${ids.join(', ')}`); };
  open('Not run'); open('Inconclusive');
  for (const r of rows) {
    if (r.Result === 'Not run') continue;
    if (!RESULTS.includes(r.Result)) out.push(`${r.ID}: result 「${r.Result}」 is not one of ${RESULTS.join(', ')}`);
    if (!(r.Actual ?? '').trim()) out.push(`${r.ID}: ${r.Result} with an empty Actual`);
    if (['Fail', 'Blocked'].includes(r.Result) && !DISPOSITIONS.includes(r.Disposition)) out.push(`${r.ID}: ${r.Result} without a disposition`);
    if (r.Result === 'Fail') { const miss = missingSteps(r['Expected Result'] ?? '', r.Actual ?? ''); if (miss.length) out.push(`${r.ID}: Fail whose Actual does not name Step ${miss.join(', ')} (its Expected Result has steps ${expectedSteps(r['Expected Result']).join(', ')}; run step 2: one 「Step N: …」 per step)`); }
  }
  return out;
}

// ---- run plan ----

type Table = { head: string[]; rows: string[][] };
/** Every Markdown table of a text. */
export function mdTables(md: string): Table[] {
  const out: Table[] = []; let cur: Table | null = null;
  const cells = (l: string) => l.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map(c => c.trim());
  for (const l of md.split('\n')) {
    if (!l.trim().startsWith('|')) { cur = null; continue; }
    if (!cur) { cur = { head: cells(l), rows: [] }; out.push(cur); }
    else if (!/^[\s|:-]+$/.test(l)) cur.rows.push(cells(l));
  }
  return out;
}
const plain = (s: string) => s.replace(/[*`_]/g, '').trim();

/** The run plan's Status: the body of `## Status`, and any `**Status …**` paragraph. */
export function planStatus(plan: string): string {
  const out: string[] = [], lines = plan.split('\n');
  const a = lines.findIndex(l => /^##+ Status\b/.test(l));
  if (a >= 0) { let b = lines.findIndex((l, i) => i > a && /^##+ /.test(l)); if (b < 0) b = lines.length; out.push(lines.slice(a + 1, b).join('\n').trim()); }
  for (const p of plan.split(/\n\s*\n/)) if (/^\*\*Status\b/.test(p.trim())) out.push(p.trim());
  return out.filter(Boolean).join('\n');
}

export function checkPlan(plan: string, segments: string[], phase: string): string[] {
  const out: string[] = [], status = planStatus(plan);
  const esc = phase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const complete = new RegExp(`\\b(?:phase|round|run)\\b[^.;\\n]{0,40}?\\b(?:complete|completed|done|finished)\\b${phase ? `|\\b${esc}\\s+(?:is\\s+)?(?:complete|completed|done|finished)\\b` : ''}`, 'i');
  const one = (s: string) => `「${s.replace(/\s+/g, ' ').slice(0, 140)}${s.length > 140 ? '…' : ''}」`;
  if (!status) out.push('no Status (a `## Status` section or a `**Status …**` line)');
  else {
    if (!complete.test(status)) out.push(`Status does not say the phase is complete (「phase ${phase || '<id>'} complete: <tally>; wrap-up done」): ${one(status)}`);
    const stale = /\bNext\s+[A-Z]{1,5}-\d+\b|\b\d+\s+(?:cases?\s+|rows?\s+)?remaining\b/i.exec(status);
    if (stale) out.push(`Status still names work to do (「${stale[0]}」): ${one(status)}`);
  }
  if (segments.length) {
    const tables = mdTables(plan).filter(t => /^segment$/i.test(plain(t.head[0] ?? '')) && t.head.some(h => /^(status|state|stage)$/i.test(plain(h))));
    if (!tables.length) out.push(`no Segments table (| Segment | Cases | Status |, one row per segment: ${segments.join(', ')})`);
    else {
      const state = new Map<string, string>();
      for (const t of tables) { const si = t.head.findIndex(h => /^(status|state|stage)$/i.test(plain(h))); for (const r of t.rows) state.set(plain(r[0] ?? ''), plain(r[si] ?? '')); }
      for (const s of segments) {
        if (!state.has(s)) out.push(`Segments table has no row for ${s}`);
        else if (!/^(done|complete|completed|finished)\b/i.test(state.get(s)!)) out.push(`Segments table: ${s} is 「${state.get(s) || '(empty)'}」, not done`);
      }
    }
  }
  return out;
}

// ---- observations ----

/** What an off-case finding is, so a wrap-up knows what must become of it (run step 5). */
export const OBS_CATEGORIES: Record<string, string> = {
  finding: 'the app does something wrong or unexpected that no row covers: it becomes an eBug draft, or an existing ticket covers it',
  knowledge: 'how the app, the server or the account behaves that no spec states, or an entry of the knowledge the phone confirms or contradicts',
  environment: 'the server content, the account, the phone or a fixture shaped what the run could do',
  tooling: 'the scripts, the automation or a replay list got in the way or were changed',
  spec: 'the spec says nothing or is unclear about what was seen: a question or a new row for the next draft',
};
/** What became of an observation by the end of the wrap-up; each takes a note saying which or why. */
export const OBS_OUTCOMES: Record<string, string> = {
  ebug: 'drafted in this run\'s eBug batch (the ISS id)', ticket: 'an existing ticket covers it (its code)', knowledge: 'parked or filed as knowledge (the inbox or entry id)',
  table: 'a question, row or fixture change for the next draft (which)', fixed: 'fixed during the run (what changed)', none: 'nothing to do (why)',
};
export type Observation = { id: string; category: string; cases: string; segment: string; text: string; outcome: string; note: string };
const OBS_FILE = 'observations.md';
/** The observations of a run. Written by `observe`: `## O-n · <category> · <cases> · <segment>`, the text, an
 *  optional `Evidence:` line and, once settled, `Outcome: <kind> — <note>`. An observation written by hand in an older
 *  form (a bullet, a table row, a heading without a category) is found by its id, with no category. */
export function parseObservations(md: string): Observation[] {
  const out: Observation[] = [], lines = md.split('\n'), starts: { i: number; id: string; head: string }[] = [];
  lines.forEach((l, i) => { const m = /^(?:#{2,4}\s+|[-*]\s+\**|\|\s*)(O-\d+)\b(.*)$/.exec(l); if (m && !starts.some(s => s.id === m[1])) starts.push({ i, id: m[1], head: m[2] }); });
  starts.forEach((s, k) => {
    const body = lines.slice(s.i + 1, starts[k + 1]?.i ?? lines.length), isHead = /^#{2,4}\s/.test(lines[s.i]);
    const parts = isHead ? s.head.split('·').map(x => x.trim()).filter(Boolean) : [], category = OBS_CATEGORIES[parts[0]] ? parts[0] : '';
    const o = /^Outcome:\s*([a-z-]+)\s*(?:[—–:-]\s*)?(.*)$/m.exec(body.join('\n'));
    const text = (isHead ? body.filter(l => !/^(Outcome|Evidence):/.test(l)).join(' ') : s.head.replace(/^[\s*|.:)]+/, '') + ' ' + body.join(' ')).replace(/\s+/g, ' ').trim();
    out.push({ id: s.id, category, cases: category ? parts[1] ?? '' : '', segment: category ? parts[2] ?? '' : '', text, outcome: o?.[1] ?? '', note: o?.[2].trim() ?? '' });
  });
  return out.sort((a, b) => qn(a.id) - qn(b.id));
}
export const loadObservations = (runDir: string) => parseObservations(read(join(runDir, OBS_FILE)));
/** Record an observation under the next O-id. */
export function addObservation(runDir: string, o: { category: string; text: string; cases?: string; segment?: string; evidence?: string[] }): string {
  if (!OBS_CATEGORIES[o.category]) throw new Error(`--as must be one of ${Object.keys(OBS_CATEGORIES).join(', ')}:\n${Object.entries(OBS_CATEGORIES).map(([k, v]) => `  ${k.padEnd(12)} ${v}`).join('\n')}`);
  if (!o.text.trim()) throw new Error('An observation says what was seen.');
  const file = join(runDir, OBS_FILE), was = read(file), id = `O-${Math.max(0, ...parseObservations(was).map(x => qn(x.id))) + 1}`;
  const block = [`## ${id} · ${o.category} · ${o.cases?.trim() || '-'} · ${o.segment?.trim() || '-'}`, o.text.trim(), ...(o.evidence?.length ? [`Evidence: ${o.evidence.join(' ')}`] : [])].join('\n');
  if (!was) writeFileSync(file, `# Observations — ${basename(resolve(runDir))}\n\n${block}\n`); else appendFileSync(file, `${was.endsWith('\n') ? '' : '\n'}\n${block}\n`);
  return id;
}
/** Say what became of an observation. One written by hand takes its category here too (`category`). */
export function settleObservation(runDir: string, id: string, outcome: string, note: string, category?: string): void {
  if (!OBS_OUTCOMES[outcome]) throw new Error(`--outcome must be one of ${Object.keys(OBS_OUTCOMES).join(', ')}:\n${Object.entries(OBS_OUTCOMES).map(([k, v]) => `  ${k.padEnd(10)} ${v}`).join('\n')}`);
  if (!note.trim()) throw new Error(`${outcome} needs a note: ${OBS_OUTCOMES[outcome]}`);
  if (category && !OBS_CATEGORIES[category]) throw new Error(`--as must be one of ${Object.keys(OBS_CATEGORIES).join(', ')}`);
  const file = join(runDir, OBS_FILE), lines = read(file).split('\n'), all = parseObservations(lines.join('\n')), me = all.find(x => x.id === id);
  if (!me) throw new Error(`No ${id} in ${file} (${all.map(x => x.id).join(', ') || 'no observations'})`);
  if (!me.category && !category) throw new Error(`${id} was written by hand and has no category: add --as <${Object.keys(OBS_CATEGORIES).join('|')}>`);
  const at = (x: string) => lines.findIndex(l => new RegExp(`^(?:#{2,4}\\s+|[-*]\\s+\\**|\\|\\s*)${x}\\b`).test(l));
  const a = at(id), next = all[all.findIndex(x => x.id === id) + 1]; let b = next ? at(next.id) : lines.length;
  while (b > a + 1 && !lines[b - 1].trim()) b--;
  const body = lines.slice(a + 1, b).filter(l => !/^Outcome:/.test(l));
  // a hand-written one keeps its words: its heading's first part is taken as the closest case, the rest as a first line
  let keep = [lines[a], ...body];
  if (!me.category && category) {
    const isHead = /^#{2,4}\s/.test(lines[a]), rest = lines[a].replace(/^(?:#{2,4}\s+|[-*]\s+\**|\|\s*)O-\d+[\s*|.:)·]*/, '').trim(), parts = isHead ? rest.split('·').map(x => x.trim()).filter(Boolean) : [];
    keep = [`## ${id} · ${category} · ${isHead && /\b[A-Z]{1,5}-\d+\b/.test(parts[0] ?? '') ? parts.shift() : '-'} · -`, ...(isHead ? (parts.length ? [parts.join(' · ') + '.'] : []) : rest ? [rest] : []), ...body];
  }
  lines.splice(a, b - a, ...keep, `Outcome: ${outcome} — ${note.trim()}`);
  writeFileSync(file, lines.join('\n'));
}
export function checkObservations(obs: Observation[]): string[] {
  const out: string[] = [], no = (f: (o: Observation) => boolean) => obs.filter(f).map(o => o.id);
  const cat = no(o => !o.category), open = no(o => !!o.category && !o.outcome), bad = no(o => !!o.outcome && (!OBS_OUTCOMES[o.outcome] || !o.note));
  if (cat.length) out.push(`${cat.length} observation(s) with no category (${Object.keys(OBS_CATEGORIES).join(', ')}): ${cat.join(', ')} (run-log.ts <run dir> observe <O-n> --as <category> --outcome <kind> "<note>")`);
  if (open.length) out.push(`${open.length} observation(s) with no outcome (${Object.keys(OBS_OUTCOMES).join(', ')}): ${open.join(', ')} (run-log.ts <run dir> observe <O-n> --outcome <kind> "<note>")`);
  if (bad.length) out.push(`${bad.length} observation(s) whose Outcome line is not 「Outcome: <kind> — <note>」: ${bad.join(', ')}`);
  return out;
}

// ---- the run and what belongs to it ----

export type Question = { id: string; state: string; codes: string[]; by: string };
export type Run = { dir: string; name: string; table: string; feature: string; platform: string; rows: Row[]; segments: string[]; phase: string; started: string;
  planFile: string; plan: string; report: string; questions: Question[]; replayLists: Set<string>; waits: Wait[]; waitPlan: WaitPlan; wrapup: Wrapup; time: RunTime | null; observations: Observation[] };

export function loadWrapup(runDir: string): Wrapup {
  try { const w = JSON.parse(read(join(runDir, 'wrapup.json'))); return { steps: w.steps ?? {} }; } catch { return { steps: {} }; }
}
/** Record a wrap-up step. A step not done, or not applicable, says why. */
export function setWrapup(runDir: string, step: string, state: string, note: string): Wrapup {
  if (!/^[a-z][a-z0-9-]*$/.test(step)) throw new Error(`A step is a short name (${WRAPUP_STEPS.map(s => s.id).join(', ')}, or one of your own in the same form): ${step}`);
  if (!WRAPUP_STATES.includes(state)) throw new Error(`State must be one of ${WRAPUP_STATES.join(', ')}`);
  if (state !== 'done' && !note.trim()) throw new Error(`${state} needs a note: what could not be done and why (the refused command, the page not looked at), or why the step does not apply`);
  const w = loadWrapup(runDir); w.steps[step] = { state, note: note.trim(), at: new Date().toISOString() };
  writeFileSync(join(runDir, 'wrapup.json'), JSON.stringify(w, null, 1) + '\n');
  return w;
}

/** The Open questions of a table with their outcome: requirements.md and question-status.json together. */
export function questionList(table: string, feature: string, platform: string): Question[] {
  const settled = readSettled(table), qs = parseQuestions(read(join(table, 'requirements.md'))), asked = qs.map(q => q.id);
  let filed: Record<string, string[]> = {}, answers: Record<string, Answer> = {};
  if (feature) { try { filed = filedQuestions(feature, platform); } catch {} try { answers = readAnswers(feature, platform); } catch {} }
  return [...new Set([...asked, ...Object.keys(settled)])].filter(id => /^Q-\d+$/.test(id)).sort((a, b) => qn(a) - qn(b)).map(id => {
    const s = settled[id], codes = [...new Set([...(s?.codes ?? []), ...(!s || s.state === 'filed' ? filed[id] ?? [] : [])])];
    const q = qs.find(item => item.id === id);
    if (q && isPmQuestion(q)) {
      const { state, reference } = pmStatus(table, q, answers[id], s, filed[id]);
      return { id, state, codes, by: state.startsWith('pm-') ? reference : state === 'answered' ? 'question-answers.json' : s?.by ?? '' };
    }
    return { id, state: s?.state ?? (filed[id]?.length ? 'filed' : answers[id] ? 'answered' : 'open'), codes, by: s?.by ?? (answers[id] && !s ? 'question-answers.json' : '') };
  });
}

export function loadRun(runDir: string, planPath?: string): Run {
  const dir = resolve(runDir), name = basename(dir), table = resolve(dir, '..', '..');
  if (!existsSync(join(dir, 'results.csv'))) throw new Error(`No results.csv in ${runDir}`);
  const m = new RegExp(`^([a-z0-9-]+/[a-z0-9-]+)/(${PLATFORMS.join('|')})$`).exec(relative(LIBRARY, table).replace(/\\/g, '/'));
  const [feature, platform] = m ? [m[1], m[2]] : ['', basename(table)];
  const rows = readRecords(read(join(dir, 'results.csv'))), state = read(join(dir, 'run-state.md'));
  const runsDir = join(dir, '..');
  const planFile = planPath ? resolve(planPath) : runPlanFile(dir) ?? '';
  const replayLists = new Set<string>(), ids = new Set(rows.map(r => r.ID)), rd = join(dir, 'replay');
  for (const f of existsSync(rd) ? readdirSync(rd).filter(f => f.endsWith('.steps')) : []) {
    for (const c of flowCases(read(join(rd, f)))) if (ids.has(c.id)) replayLists.add(c.id);
    if (ids.has(f.replace(/\.steps$/, ''))) replayLists.add(f.replace(/\.steps$/, ''));
  }
  return { dir, name, table, feature, platform, rows, segments: [...new Set(rows.map(r => r.Segment).filter(Boolean))],
    phase: state.match(/^Phases: \S+ (\S+)/m)?.[1] ?? '', started: (state.match(/^Started: (\d{4}-\d\d-\d\d)/m)?.[1] ?? name.match(/^\d{4}-\d\d-\d\d/)?.[0] ?? ''),
    planFile, plan: planFile ? read(planFile) : '', report: read(join(dir, 'report.md')), questions: questionList(table, feature, platform), replayLists,
    waits: loadWaits(dir), waitPlan: readWaitPlan(resolve(ROOT, state.match(/^Phases: (\S+)/m)?.[1] ?? 'none')),
    wrapup: loadWrapup(dir), time: runTime(dir, rows, 15, false), observations: loadObservations(dir) };
}

// ---- the report's tables ----

export const BLOCKS = ['tally', 'carried', 'fails', 'replay', 'waits', 'questions', 'observations', 'time', 'usage', 'wrapup'] as const;
/** Tables that grow while the wrap-up goes on (activity, the ledgers): held to being there, not to matching. */
const MOVING: Block[] = ['time', 'usage'];
export type Block = typeof BLOCKS[number];
const open = (n: string) => `<!-- run-tables:${n} (run-log.ts report-tables: do not edit between the markers) -->`, close = (n: string) => `<!-- /run-tables:${n} -->`;
const table = (head: string[], rows: (string | number)[][]) => [`| ${head.join(' | ')} |`, `|${head.map(() => '---').join('|')}|`, ...rows.map(r => `| ${r.map(c => cell(String(c))).join(' | ')} |`)].join('\n');
/** The first sentence of a result text, for a table cell. A carried case gives what the last run saw. */
export function firstSentence(actual: string, max = 220): string {
  const text = actual.replace(/^Known failure, not run on this build:[\s\S]*?Seen then:\s*/, '').replace(/\s+/g, ' ').trim();
  const s = /^.*?[.!?。](?=\s+(?:[A-Z「]|Step \d)|$)/.exec(text)?.[0] ?? text;
  return s.length > max ? s.slice(0, max - 1).trimEnd() + '…' : s;
}
const carriedBugs = (r: Row) => /not run on this build: (.*?) still open, read (\S+?);/.exec(r.Actual ?? '');
type ReplayRow = { id: string; kind: 'replayed' | 'stopped' | 'by-hand'; step?: string; result: string };
export function replayRows(run: Pick<Run, 'rows' | 'replayLists'>): ReplayRow[] {
  const out: ReplayRow[] = [];
  for (const r of run.rows) {
    if (r.Carried || r.Result === 'Not run') continue;
    const a = r.Actual ?? '', stop = /\bReplay stopped at step (\d+)/i.exec(a);
    if (stop) out.push({ id: r.ID, kind: 'stopped', step: stop[1], result: r.Result });
    else if (/\bReplayed from\b/i.test(a)) out.push({ id: r.ID, kind: 'replayed', result: r.Result });
    else if (run.replayLists.has(r.ID)) out.push({ id: r.ID, kind: 'by-hand', result: r.Result });
  }
  return out;
}

/** The generations of this run that the wait plan gave rows to (phases.json › wait_plan, lib/wait-plan.ts). */
const plannedWaits = (run: Pick<Run, 'rows' | 'waitPlan'>) => run.rows.filter(r => !r.Carried && run.waitPlan.plan.has(r.ID)).map(r => r.ID);

/** Which tables a run's report needs: the ones its records have something for. */
export function neededBlocks(run: Run): Block[] {
  return BLOCKS.filter(b => b === 'carried' ? run.rows.some(r => r.Carried) : b === 'fails' ? run.rows.some(r => ['Fail', 'Blocked'].includes(r.Result))
    : b === 'replay' ? replayRows(run).length > 0 || run.replayLists.size > 0 : b === 'waits' ? run.waits.length > 0 || plannedWaits(run).length > 0 : b === 'questions' ? run.questions.length > 0 : b === 'observations' ? run.observations.length > 0 : true);
}

export function block(run: Run, name: Block): string {
  const rows = run.rows, body: string[] = [];
  if (name === 'tally') {
    const line = (label: string, rs: Row[]) => [label, rs.length, ...RESULTS.map(x => count(rs, x)), rs.filter(r => r.Carried).length];
    const segs = run.segments.length ? run.segments : [];
    body.push(`## Tally (${rows.length} rows${run.phase ? ` of phase ${run.phase}` : ''})`, '',
      table(['Segment', 'Rows', ...RESULTS, 'Carried, not run (in Fail / Blocked)'], [...segs.map(s => line(s, rows.filter(r => r.Segment === s))), line('**Total**', rows)]));
    const by = (res: string) => DISPOSITIONS.map(d => [d, rows.filter(r => r.Result === res && r.Disposition === d).length] as const).filter(([, n]) => n).map(([d, n]) => `${n} ${d}`).join(', ');
    const disp = ['Fail', 'Blocked'].filter(by).map(res => `${res}: ${by(res)}`);
    if (disp.length) body.push('', `By disposition: ${disp.join(' · ')}.`);
  } else if (name === 'carried') {
    const cs = rows.filter(r => r.Carried);
    body.push('## Known failures carried forward (not run on this build)', '', table(['Case', 'Result', 'eBug (status when read)', 'Read', 'Last run in', 'What that run saw'],
      cs.map(r => { const m = carriedBugs(r); return [r.ID, r.Result, m?.[1] ?? r.Carried.split(' · ')[0], m?.[2] ?? '', /last run in (\S+)/.exec(r.Carried)?.[1] ?? '', firstSentence(r.Actual ?? '')]; })));
  } else if (name === 'fails') {
    const order = (r: Row) => (r.Result === 'Fail' ? 0 : 10) + Math.max(0, DISPOSITIONS.indexOf(r.Disposition));
    const fs = rows.filter(r => ['Fail', 'Blocked'].includes(r.Result)).map((r, i) => ({ r, i })).sort((a, b) => order(a.r) - order(b.r) || a.i - b.i).map(x => x.r);
    body.push('## Fail and Blocked, by disposition', '', table(['Result', 'Disposition', 'Case', 'Carried', 'What'], fs.map(r => [r.Result, r.Disposition, r.ID, r.Carried ? 'carried' : '', firstSentence(r.Actual ?? '')])));
  } else if (name === 'replay') {
    const rr = replayRows(run), of = (k: ReplayRow['kind']) => rr.filter(x => x.kind === k);
    const res = (xs: ReplayRow[]) => RESULTS.map(x => [x, xs.filter(y => y.result === x).length] as const).filter(([, n]) => n).map(([x, n]) => `${n} ${x}`).join(', ');
    const line = (label: string, xs: ReplayRow[], show = (x: ReplayRow) => x.id) => [label, xs.length, res(xs), xs.map(show).join(', ')];
    body.push(`## Replay (${run.replayLists.size} rows had a replay list)`, '', table(['What the result says', 'Rows', 'Results', 'Cases'], [
      line('「Replayed from <run>」: played to the end, judged from its screenshots', of('replayed')),
      line('「Replay stopped at step N」: finished by hand', of('stopped'), x => `${x.id} (step ${x.step})`),
      line('Had a list, the result names neither: run by hand', of('by-hand'))]));
  } else if (name === 'waits') {
    // Generations and what was done during them (run step 9, *Use the wait*): the time other rows were worked on
    // inside each recorded generation, against what the plan asked for.
    const done = run.waits.filter(w => w.end !== null), min = (s: number) => (s / 60).toFixed(1), dur = (w: Wait) => (w.end! - w.start) / 1000;
    const total = done.reduce((s, w) => s + dur(w), 0), used = done.reduce((s, w) => s + Math.min(w.usedS, dur(w)), 0);
    const planned = plannedWaits(run), unrec = planned.filter(id => !run.waits.some(w => w.case === id));
    const lines = run.waits.map(w => { const p = run.waitPlan.plan.get(w.case)?.rows ?? [], ran = p.filter(x => w.rows.includes(x));
      return [w.case, w.end === null ? 'no end recorded' : min(dur(w)), w.how || '', w.end === null ? '' : min(Math.min(w.usedS, dur(w))), w.rows.join(', '), p.length ? `${ran.length} of ${p.length}${ran.length < p.length ? ` (not ${p.filter(x => !ran.includes(x)).join(', ')})` : ''}` : 'none planned']; });
    body.push(`## Generation waits (${done.length} recorded: ${min(total)} min, ${min(used)} min of it used for other rows${total ? `, ${Math.round(used / total * 100)}%` : ''})`, '',
      lines.length ? table(['Generation of', 'Minutes', 'How', 'Minutes used', 'Rows worked on meanwhile', 'Planned rows run in it'], lines) : 'No generation was recorded (`run-log.ts <run dir> wait <ID> start|end`).',
      ...(unrec.length ? ['', `Planned but not recorded: ${unrec.join(', ')}.`] : []));
  } else if (name === 'questions') {
    const qs = run.questions, n = (s: string) => qs.filter(q => q.state === s).length, states = [...new Set(qs.map(q => q.state))];
    body.push(`## Open questions (${qs.length}: ${states.map(s => `${n(s)} ${s}`).join(', ')})`, '', table(['Question', 'Outcome', 'eBug', 'Settled by'], qs.map(q => [q.id, q.state, q.codes.join(', '), q.by])));
  } else if (name === 'observations') {
    const obs = run.observations, n = (c: string) => obs.filter(o => o.category === c).length;
    body.push(`## Observations (${obs.length}: ${[...Object.keys(OBS_CATEGORIES).filter(n).map(c => `${n(c)} ${c}`), ...(n('') ? [`${n('')} with no category`] : [])].join(', ')})`, '',
      table(['Observation', 'Category', 'Closest case', 'Segment', 'Outcome', 'What'], obs.map(o => [o.id, o.category || '**none**', o.cases, o.segment, o.outcome ? `${o.outcome}: ${o.note}` : '**open**', firstSentence(o.text, 180)])));
  } else if (name === 'usage') {
    const u = runUsage(run.dir, rows), M = (x: number) => `${(x / 1e6).toFixed(2)} M`, vendors = [...new Set(u.rows.map(r => r.vendor))];
    const sum = (rs: typeof u.rows, label: string, vendor: string) => [label, vendor, [...new Set(rs.flatMap(r => r.models))].join(', '), rs.reduce((s, r) => s + r.messages, 0), ...(['input', 'cacheWrite', 'cacheRead', 'output', 'weighted'] as const).map(k => M(rs.reduce((s, r) => s + r[k], 0)))];
    if (!u.rows.length) body.push('## AI usage', '', `No AI usage is recorded for this run: neither \`tokens.jsonl\` (Claude, kept by the pages server) nor \`${CODEX_LEDGER}\` (Codex, \`run-log.ts <run dir> usage --write\`) holds a message of it.`);
    else body.push('## AI usage', '', table(['Segment', 'Made with', 'Model', 'AI steps', 'Input', 'Cache write', 'Cache read', 'Output', 'Weighted'],
      [...u.rows.map(r => sum([r], r.segment, r.vendor)), ...vendors.map(v => sum(u.rows.filter(r => r.vendor === v), '**Total**', v))]), '',
      `Weighted: input-token equivalents by each model's own price ratios (${MODEL_WEIGHTS.map(w => `${w.vendor} input ${w.input}, cache write ${w.cacheWrite}, cache read ${w.cacheRead}, output ${w.output}`).join('; ')}). A message counts for the segment of the next case recorded after it.${u.assumed.length ? ` Assumed, not set by the team: ${u.assumed.join('; ')}.` : ''}`);
  } else if (name === 'time') {
    const t = run.time;
    if (!t) body.push('## Time', '', 'Not enough activity recorded.');
    else body.push('## Time', '', table(['Segment', 'Test time'], [...[...t.segments].sort(([a], [b]) => run.segments.indexOf(a) - run.segments.indexOf(b)).map(([k, v]) => [k, hm(v)]), ['**Total** (with the time before the first case and after the last)', hm(t.active)]]), '',
      `Wall ${hm(t.wall)} (${new Date(t.from).toISOString().slice(0, 16)}Z → ${new Date(t.to).toISOString().slice(0, 16)}Z) · idle ${hm(t.idle.reduce((s, [a, b]) => s + b - a, 0))} in ${t.idle.length} gap(s) over 15 min (\`run-log.ts time\`).`);
  } else {
    const steps = run.wrapup.steps, ids = [...wrapupSteps(run).map(s => s.id), ...Object.keys(steps).filter(k => !WRAPUP_STEPS.some(s => s.id === k))];
    body.push('## Wrap-up steps', '', table(['Step', 'State', 'Note'], ids.map(id => [id, steps[id] ? (steps[id].state === 'not-done' ? '**not done**' : steps[id].state) : 'not recorded', steps[id]?.note || (WRAPUP_STEPS.find(s => s.id === id)?.what ?? '')])));
  }
  return `${open(name)}\n${body.join('\n')}\n${close(name)}`;
}
export const reportBlocks = (run: Run) => neededBlocks(run).map(b => ({ name: b, text: block(run, b) }));

const blockRe = (n: string) => new RegExp(`<!-- run-tables:${n}\\b[^>]*-->[\\s\\S]*?<!-- /run-tables:${n} -->`);
/** Put the tables into report.md: each existing block is replaced where it stands, the others are added at the end;
 *  a block the run no longer needs is removed. A missing report.md starts with a title and a place for the narrative. */
export function writeBlocks(run: Run): { file: string; replaced: string[]; added: string[]; removed: string[] } {
  const file = join(run.dir, 'report.md'), need = reportBlocks(run), replaced: string[] = [], added: string[] = [], removed: string[] = [];
  let text = run.report || `# ${run.feature || basename(run.table)}${run.platform ? ` (${run.platform})` : ''} — ${run.name} — report\n\n(The narrative: build, phone, server, account; what changed since the last run; findings; eBug drafts; observations; phone state at the end.)\n`;
  for (const b of BLOCKS) {
    const n = need.find(x => x.name === b), re = blockRe(b);
    if (re.test(text)) { text = text.replace(re, () => n?.text ?? ''); (n ? replaced : removed).push(b); }
    else if (n) { text = text.trimEnd() + '\n\n' + n.text + '\n'; added.push(b); }
  }
  writeFileSync(file, text.replace(/\n{3,}/g, '\n\n'));
  return { file, replaced, added, removed };
}

// ---- report.md ----

/** A section of a report by a word of its heading, up to the next heading of the same or a higher level. */
function sectionLike(md: string, re: RegExp): string {
  const lines = md.split('\n'), a = lines.findIndex(l => /^#{2,4} /.test(l) && re.test(l));
  if (a < 0) return '';
  const depth = /^#+/.exec(lines[a])![0].length; let b = lines.findIndex((l, i) => i > a && new RegExp(`^#{1,${depth}} `).test(l)); if (b < 0) b = lines.length;
  return lines.slice(a, b).join('\n');
}
/** Q-ids a text names, 「Q-1 – Q-6」 ranges included. */
export function namedQuestions(text: string): Set<number> {
  const out = new Set<number>();
  for (const m of text.matchAll(/\bQ-(\d+)(?:\s*[–-]\s*Q-(\d+))?/g)) for (let n = +m[1]; n <= +(m[2] ?? m[1]) && n - +m[1] < 200; n++) out.add(n);
  return out;
}
const tableLines = (md: string) => md.split('\n').filter(l => l.trim().startsWith('|'));

/** A hand-written report (a run started before the tables were generated): does it name every item the table would? */
function writtenGap(run: Run, name: Block): string {
  const rep = run.report, rows = run.rows, lines = tableLines(rep);
  if (name === 'tally') {
    const want = { Pass: count(rows, 'Pass'), Fail: count(rows, 'Fail'), Blocked: count(rows, 'Blocked') };
    const byRow = Object.entries(want).every(([k, n]) => lines.some(l => new RegExp(`^\\|\\s*\\**${k}\\**\\s*\\|\\s*\\**${n}\\**\\s*\\|`).test(l.trim())));
    const byCol = mdTables(rep).some(t => {
      const col = (re: RegExp) => t.head.map((h, i) => re.test(h) ? i : -1).filter(i => i >= 0), num = (r: string[], is: number[]) => is.reduce((s, i) => s + (Number(plain(r[i] ?? '')) || 0), 0);
      const p = col(/pass/i), f = col(/fail/i), b = col(/blocked/i);
      return p.length && f.length && b.length && t.rows.some(r => num(r, p) === want.Pass && num(r, f) === want.Fail && num(r, b) === want.Blocked);
    });
    return byRow || byCol ? '' : `no tally table holding the run's totals (${want.Pass} Pass, ${want.Fail} Fail, ${want.Blocked} Blocked)`;
  }
  if (name === 'carried') {
    const miss = rows.filter(r => r.Carried).filter(r => !lines.some(l => l.includes(r.ID) && (r.Carried.match(/\b[A-Z]{2,4}\d{4,8}P\d{4}\b/g) ?? []).every(c => l.includes(c)))).map(r => r.ID);
    return miss.length ? `no carried-failures table naming ${miss.join(', ')} with ${miss.length > 1 ? 'their eBugs' : 'its eBug'}` : '';
  }
  if (name === 'fails') {
    const miss = rows.filter(r => ['Fail', 'Blocked'].includes(r.Result)).filter(r => !lines.some(l => new RegExp(`\\b${r.ID}\\b`).test(l) && l.includes(r.Disposition))).map(r => r.ID);
    return miss.length ? `no table giving the disposition of ${miss.length} failed or blocked case(s): ${miss.join(', ')}` : '';
  }
  if (name === 'questions') {
    const sec = sectionLike(rep, /open questions/i);
    if (!sec) return `no 「## Open questions」 section: ${run.questions.length} question(s) not listed with their outcome (${run.questions[0].id} … ${run.questions.at(-1)!.id})`;
    const named = namedQuestions(sec), miss = run.questions.filter(q => !named.has(qn(q.id))).map(q => q.id);
    return miss.length ? `「## Open questions」 does not list ${miss.join(', ')}` : '';
  }
  if (name === 'time') return /\b\d+\s*h\s*\d+\s*m/i.test(rep) && /token|usage/i.test(rep) ? '' : 'no time (「N h NN m」) and usage figures';
  // observations and usage: asked only of a run under the current rule
  return '';
}

export type Finish = { run: Run; strict: boolean; missing: { part: string; items: string[] }[]; notDone: string[]; notes: string[] };
/** Everything a finished run still lacks. `strict`: hold a run started before TABLES_SINCE to the current rule too. */
export function checkRun(runDir: string, opts: { plan?: string; strict?: boolean } = {}): Finish {
  const run = loadRun(runDir, opts.plan), strict = !!opts.strict || !run.started || run.started >= TABLES_SINCE;
  const missing: Finish['missing'] = [], notes: string[] = [], add = (part: string, items: string[]) => { if (items.length) missing.push({ part, items }); };
  add('results.csv', checkResults(run.rows));
  add(run.planFile ? `run plan (${basename(run.planFile)})` : 'run plan', run.planFile ? checkPlan(run.plan, run.segments, run.phase) : [`no RUN-PLAN*.md beside the run folder names ${run.name} (or pass --plan <file>)`]);

  const rep: string[] = [], regen = `node scripts/run-log.ts ${shown(run.dir)} report-tables --write`;
  if (!run.report.trim()) rep.push(`report.md is missing (${regen}, then write the narrative around the tables)`);
  else {
    const absent: string[] = [], stale: string[] = [];
    for (const b of neededBlocks(run)) {
      const have = blockRe(b).exec(run.report)?.[0];
      if (have) { if (!MOVING.includes(b) && have.trim() !== block(run, b).trim()) stale.push(b); }
      else if (strict) absent.push(b);
      else { const gap = writtenGap(run, b); if (gap) rep.push(gap); }
    }
    for (const b of BLOCKS) if (!neededBlocks(run).includes(b) && blockRe(b).test(run.report)) stale.push(b);
    if (absent.length) rep.push(`no generated table for: ${absent.join(', ')} (${regen})`);
    if (stale.length) rep.push(`table(s) that no longer match the records: ${stale.join(', ')} (${regen})`);
    if (!strict) notes.push(`report.md tables are hand-written: accepted for a run started before ${TABLES_SINCE} when they name every item (--strict holds it to the current rule)`);
  }
  for (const q of run.questions.filter(q => q.state === 'open')) rep.push(`${q.id} has no outcome: settle it in question-status.json (determined, filed, not-reached or to-file; ebugs.md step 1)`);
  add('report.md', rep);

  if (strict) add('observations.md', checkObservations(run.observations));
  else if (checkObservations(run.observations).length) notes.push(`observations.md: ${run.observations.filter(o => !o.category || !o.outcome).length} of ${run.observations.length} observation(s) have no category or outcome: not asked of a run started before ${TABLES_SINCE}`);

  // AI usage: what this computer's Codex sessions show for the run and its ledger does not hold yet; and no usage at all
  const use: string[] = [], runs = new Set([run.name, ...readdirSync(join(run.dir, '..'), { withFileTypes: true }).filter(e => e.isDirectory()).map(e => e.name)]);
  const have = new Set(readLedger(join(run.dir, CODEX_LEDGER)).map(m => m.id)), mine = codexMessagesForRun(run.dir, runs, run.feature || undefined).filter(m => m.whole && !have.has(m.id));
  const sync = `node scripts/run-log.ts ${shown(run.dir)} usage --write`;
  if (mine.length) use.push(`${mine.length} Codex response(s) of this run's workers on this computer are not in ${CODEX_LEDGER} (${sync})`);
  if (strict && !mine.length && !runUsage(run.dir, run.rows).rows.length && run.wrapup.steps.usage?.state !== 'not-done') use.push(`no AI usage is recorded: tokens.jsonl and ${CODEX_LEDGER} hold no message of this run (${sync} on the computer that ran it; Claude's is added by the pages server)`);
  add('AI usage', use);

  const steps = run.wrapup.steps, unrecorded = wrapupSteps(run, !!opts.strict).filter(s => !steps[s.id]);
  // storage recorded done is checked against the run folder: an unzipped log copy its zips can restore is still there
  if (steps.storage?.state === 'done') {
    const left = logPulls(run.dir).filter(p => p.safe), mb = Math.round(left.reduce((n, p) => n + p.bytes, 0) / 1e6);
    if (left.length) add('wrap-up step storage', [`recorded done, but ${left.length} log pull(s) still hold an unzipped copy the zips can restore (${mb} MB): node scripts/runs-storage.ts logs ${run.feature || '<product>/<feature>'} --apply`]);
  }
  if (strict) add('wrap-up steps not recorded in wrapup.json (run-log.ts <run dir> wrapup <step> done | not-done "<what stopped it>" | n/a "<why>")', unrecorded.map(s => `${s.id}: ${s.what}`));
  else if (unrecorded.length) notes.push(`wrapup.json ${existsSync(join(run.dir, 'wrapup.json')) ? `lacks ${unrecorded.map(s => s.id).join(', ')}` : 'is absent'}: not asked of a run started before ${TABLES_SINCE}; a step that could not be done is then only in prose`);
  const notDone = Object.entries(steps).filter(([, s]) => s.state === 'not-done').map(([id, s]) => `${id}: ${s.note}`);
  return { run, strict, missing, notDone, notes };
}

export function printFinish(f: Finish): string {
  const n = f.missing.reduce((s, m) => s + m.items.length, 0), dir = shown(f.run.dir), out: string[] = [];
  out.push(n ? `NOT finished: ${dir} lacks ${n} thing(s)` : `Finished: ${dir} (${f.run.rows.length} cases recorded, run plan, report.md${f.strict ? ' and wrap-up steps' : ''} complete)`);
  for (const m of f.missing) { out.push('', `${m.part}:`); for (const i of m.items) out.push(`  - ${i}`); }
  if (f.notDone.length) { out.push('', `Wrap-up steps recorded as not done (${f.notDone.length}): say each in the reply and in the plan's Status`); for (const i of f.notDone) out.push(`  - ${i}`); }
  if (f.notes.length) { out.push('', 'Notes:'); for (const i of f.notes) out.push(`  - ${i}`); }
  return out.join('\n');
}
