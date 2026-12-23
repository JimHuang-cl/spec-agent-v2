// The brief of one run segment (2026-12-14, the H1 plan's change 1: a shorter briefing): everything the segment's agent
// needs in one text, so it does not read the skill, run.md, the product profile, the whole knowledge brief and the
// whole run plan again in every segment (each agent read 63–112k tokens before its first phone command, and then
// re-read them on every step: scripts/run-compare.ts prints both figures). The brief is cut from the files
// themselves, never rewritten: a rule changed in run.md changes the next brief, and there is no second copy to keep
// in step. What it leaves out is named in its header, with where to read it.
//   rules      run.md: the sections a segment needs (SECTIONS; two more when its rows need them), the platform file
//              whole, and the verdict rules a run uses (VERDICT_RULES of analysis.md)
//   profile    the product's rules for the skill and platform, without the sections that name only analysis or eBug
//              reference files
//   knowledge  the run brief's entries (`knowledge.ts … --for run`): in full when they are the feature's own, are
//              named by ID in the segment's rows, or share two tags with the words of the rows; by title otherwise
//              (`--grep <id>` prints one), so nothing is hidden
//   run        the run plan without its Log, the run's environment and last checkpoint, the fixtures, and the
//              recipes and helpers that exist, each with its opening comment
//   rows       the segment's rows from the table the run was started from, with the result of those already recorded,
//              which of them may run while a generation is in progress (phases.json › while_waiting) and which have a
//              replay list (scripts/replay.ts)
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { basename, join, relative, resolve } from 'node:path';
import { readRecords } from './csv.ts';
import { PLATFORMS, ROOT, platformName, runPlanFile, tableDir } from './library.ts';
import { applicable, loadKnowledge, nowItems, staleness, type Entry } from './knowledge.ts';
import { profileFiles } from './profile.ts';
import { flowCases } from './replay.ts';
import { readWaitPlan } from './wait-plan.ts';

const REFS = join(ROOT, '.claude', 'skills', 'spec-agent-v2', 'references');
/** The sections of run.md every segment gets, and the two only some need. A heading renamed in run.md stops the
 *  build with a message (and scripts/test/segment-brief.test.ts fails), so the list cannot go stale unseen. */
export const SECTIONS = ['What a segment does', 'Tap log and coverage proof', 'Run steps'];
export const FRESH_SECTION = 'Fresh installs', DESIGN_SECTION = 'Design captures';
/** The numbered rules of analysis.md › *Coverage and verdict rules* a run judges by. */
export const VERDICT_SECTION = 'Coverage and verdict rules', VERDICT_RULES = [4, 5, 6, 9];
/** Kinds the run brief gives by title only (lib/knowledge.ts render): the table's rows already carry them. */
const TITLE_KINDS = ['rule', 'risk', 'question', 'term'];

/** One `## heading` section of a Markdown text (the heading may carry more words after the name), up to the next `## `. */
export function section(md: string, heading: string): string {
  const lines = md.split('\n'), a = lines.findIndex(l => l.startsWith('## ') && (l.slice(3).trim() === heading || l.slice(3).startsWith(heading + ' ')));
  if (a < 0) throw new Error(`No section "## ${heading}"`);
  let b = lines.findIndex((l, i) => i > a && l.startsWith('## ')); if (b < 0) b = lines.length;
  return lines.slice(a, b).join('\n').trimEnd();
}

/** The numbered items `N. …` asked for, each up to the next numbered item. */
export function numbered(text: string, nums: number[]): string {
  const lines = text.split('\n'), starts = lines.flatMap((l, i) => { const m = /^(\d+)\. /.exec(l); return m ? [{ n: +m[1], i }] : []; });
  const out: string[] = [];
  for (const n of nums) {
    const k = starts.findIndex(s => s.n === n); if (k < 0) throw new Error(`No rule ${n}`);
    out.push(lines.slice(starts[k].i, starts[k + 1]?.i ?? lines.length).join('\n').trimEnd());
  }
  return out.join('\n');
}

/** A profile text without the `## ` sections whose heading names reference files in backticks and none of them a
 *  run file (`run.md`, `run-<platform>.md`, `mui.md`): analysis and eBug rules, which a segment does not act on. A
 *  section that names no file, or any run file, stays. */
export function trimProfile(text: string): { text: string; dropped: string[] } {
  const out: string[] = [], dropped: string[] = [];
  let skip = false;
  for (const l of text.split('\n')) {
    if (/^#{1,2} /.test(l)) {
      const files = [...l.matchAll(/`([^`]+\.md)`/g)].map(m => m[1]);
      skip = l.startsWith('## ') && files.length > 0 && !files.some(f => /^(run(-[a-z]+)?|mui)\.md$/.test(f));
      if (skip) dropped.push(l.slice(3).trim());
    }
    if (!skip) out.push(l);
  }
  return { text: out.join('\n').replace(/\n{3,}/g, '\n\n').trim(), dropped };
}

/** Which entries of the run brief a segment gets in full: the feature's own, those named by ID in its rows (`text`)
 *  or in `also` (the fixtures, the last checkpoint), and those that share at least two tags with the words of its
 *  rows (one tag is too loose: `credits` or `editor` alone would bring half the product's facts; the checkpoint's
 *  and the fixtures' words are not matched, they name most of the product). The rest, and the kinds the rows
 *  already carry, go by title. */
export function pickKnowledge(entries: Entry[], text: string, also = ''): { full: Entry[]; titles: Entry[] } {
  const t = text.toLowerCase(), ids = `${t}\n${also.toLowerCase()}`;
  const hit = (tag: string) => new RegExp(`(^|[^a-z0-9])${tag.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/[-\s]+/g, '[-\\s]?')}s?([^a-z0-9]|$)`).test(t);
  const full: Entry[] = [], titles: Entry[] = [];
  for (const e of entries) {
    const want = !TITLE_KINDS.includes(e.kind) && (e.scope === 'feature' || ids.includes(e.id.toLowerCase()) || e.tags.filter(hit).length >= 2);
    (want ? full : titles).push(e);
  }
  return { full, titles };
}

const read = (p: string) => existsSync(p) ? readFileSync(p, 'utf8') : '';
/** The comment lines a recipe or helper opens with, as one line. */
const opening = (text: string) => { const out: string[] = []; for (const l of text.split('\n')) { if (l.startsWith('#!')) continue; const m = /^\s*(?:#|\/\/)\s?(.*)$/.exec(l); if (!m) break; out.push(m[1].trim()); } const s = out.join(' ').trim(); return s.length > 320 ? s.slice(0, 320) + '…' : s; };

export type Brief = { feature: string; platform: string; run: string; segment: string; file: string; text: string; rows: number; open: number;
  parts: { name: string; chars: number }[]; knowledge: { full: number; titles: number }; left: string[] };

/** Build the brief of a segment of a run folder (`library/<product>/<feature>/<platform>/runs/<run>`). Without a
 *  segment: the one of the first case still Not run. `plan`: the run plan, else the run's own RUN-PLAN*.md (library.ts runPlanFile) beside the run
 *  folder that names it. */
export function buildBrief(runDir: string, segment?: string, plan?: string): Brief {
  const dir = resolve(runDir), m = new RegExp(`library/([a-z0-9-]+/[a-z0-9-]+)/(${PLATFORMS.join('|')})/runs/([^/]+)$`).exec(dir.replace(/\\/g, '/'));
  if (!m) throw new Error(`Not a run folder of a table (library/<product>/<feature>/<platform>/runs/<run>): ${runDir}`);
  const [, feature, platform, run] = m, product = feature.split('/')[0], table = tableDir(feature, platform), rel = (p: string) => relative(ROOT, p);
  if (!existsSync(join(dir, 'results.csv'))) throw new Error(`No results.csv in ${runDir}: start the run first (run-log.ts <run dir> init …)`);
  const results = readRecords(read(join(dir, 'results.csv')));
  const seg = segment ?? results.find(r => r.Result === 'Not run')?.Segment;
  if (!seg) throw new Error('No case is left Not run: name the segment.');
  const rows = results.filter(r => r.Segment === seg);
  if (!rows.length) throw new Error(`No case of segment ${seg} in results.csv (segments: ${[...new Set(results.map(r => r.Segment || '-'))].join(', ')})`);

  const state = read(join(dir, 'run-state.md'));
  const tablePath = state.match(/^Table: (.+)$/m)?.[1].trim();
  const tableRows = new Map(readRecords(read(tablePath ? resolve(ROOT, tablePath) : join(table, 'cases.csv'))).map(r => [r.ID, r]));
  const parts: { name: string; chars: number }[] = [], left: string[] = [], body: string[] = [];
  const add = (name: string, text: string) => { if (!text.trim()) return; parts.push({ name, chars: text.length }); body.push(text.trim(), ''); };

  // Rules: the sections of run.md a segment needs, the platform file, the verdict rules a run uses.
  const runMd = read(join(REFS, 'run.md')), cut = (h: string) => { try { return section(runMd, h); } catch { throw new Error(`run.md has no section "## ${h}" any more: update SECTIONS in scripts/lib/segment-brief.ts`); } };
  const fresh = rows.some(r => /fresh install/i.test(tableRows.get(r.ID)?.Precondition ?? '')), design = existsSync(join(table, 'design', 'plan.json'));
  const wanted = [...SECTIONS.slice(0, 2), ...(fresh ? [FRESH_SECTION] : []), ...(design ? [DESIGN_SECTION] : []), ...SECTIONS.slice(2)];
  add('run rules', `# Run rules (from references/run.md)\n\n${wanted.map(cut).join('\n\n')}`);
  if (!fresh) left.push(`run.md › ${FRESH_SECTION} (no row of this segment starts with a fresh install)`);
  if (!design) left.push(`run.md › ${DESIGN_SECTION} (this table has no design plan)`);
  left.push('run.md › Phases, rounds and gates · Segments and orchestration · Live run plan, time and usage (the orchestrator\'s)');
  const platformFile = join(REFS, `run-${platform}.md`);
  if (existsSync(platformFile)) add('platform rules', `# ${platformName(platform)} (references/run-${platform}.md, whole)\n\n${read(platformFile).replace(/^# .*\n/, '')}`);
  let verdict: string; try { verdict = numbered(section(read(join(REFS, 'analysis.md')), VERDICT_SECTION), VERDICT_RULES); } catch (e) { throw new Error(`analysis.md › ${VERDICT_SECTION}: ${(e as Error).message}: update VERDICT_RULES in scripts/lib/segment-brief.ts`); }
  add('verdict rules', `# Verdict rules ${VERDICT_RULES.join(', ')} (from references/analysis.md)\n\n${verdict}`);
  left.push(`analysis.md › the other coverage and verdict rules (they shape the table, not a run)`);
  if (rows.some(r => r.Section === 'MUI')) left.push('references/mui.md: READ IT, this segment has MUI rows');

  // Profile: the product's own rules win over the skill's.
  const prof = trimProfile(profileFiles(product, 'spec-agent-v2', platform).map(f => `<!-- ${rel(f)} -->\n${read(f).trim()}`).join('\n\n'));
  add('product profile', prof.text ? `# Product profile (these rules are the product's own; where they differ from the rules above, they win)\n\n${prof.text}` : '');
  if (prof.dropped.length) left.push(`product profile › ${prof.dropped.join(' · ')} (node scripts/profile.ts ${feature} spec-agent-v2 --platform ${platform})`);

  // The run: plan without its Log, environment and last checkpoint, fixtures, recipes and helpers.
  const runsDir = join(dir, '..');
  const planFile = plan ? resolve(plan) : runPlanFile(dir);
  if (planFile && existsSync(planFile)) {
    const text = read(planFile), lines = text.split('\n'), a = lines.findIndex(l => /^## Log\b/.test(l));
    let b = a < 0 ? -1 : lines.findIndex((l, i) => i > a && l.startsWith('## ')); if (a >= 0 && b < 0) b = lines.length;
    add('run plan', `# Run plan (${rel(planFile)}, without its Log)\n\n${(a < 0 ? lines : [...lines.slice(0, a), ...lines.slice(b)]).join('\n').replace(/^# /, '## ').replace(/\n## /g, '\n### ')}`);
    if (a >= 0) left.push(`${rel(planFile)} › Log (earlier segments; append this segment's line there)`);
  } else left.push('the run plan (none beside the run folder names it)');
  const cp = state.lastIndexOf('\n### '), env = state.split('\n## Checkpoints')[0];
  add('run state', `# Run state (${rel(join(dir, 'run-state.md'))})\n\n${env.replace(/^# /, '## ').trim()}\n\n## Last checkpoint\n\n${cp >= 0 ? state.slice(cp).trim().replace(/^### /, '') : 'None yet: this is the run\'s first segment.'}`);
  if (cp >= 0) left.push('run-state.md › the earlier checkpoints');
  const fixtures = read(join(table, 'fixtures.md'));
  add('fixtures', fixtures ? `# What the phone needs (${rel(join(table, 'fixtures.md'))})\n\n${fixtures.replace(/^# .*\n/, '').replace(/\n## /g, '\n### ').trim()}` : '');
  const list = (d: string, keep: (f: string) => boolean) => existsSync(d) ? readdirSync(d).filter(keep).sort().map(f => `- \`${rel(join(d, f))}\`: ${opening(read(join(d, f))) || '(no opening comment)'}`) : [];
  const recipes = list(join(table, 'recipes'), f => f.endsWith('.steps')), tools = list(join(dir, 'tools'), f => !f.startsWith('.'));
  add('recipes and helpers', recipes.length || tools.length ? `# Recipes and helpers that exist (use them; read one before its first use)\n\n${[...recipes, ...tools].join('\n')}` : '');

  // Rows of the segment, as the table the run started from has them.
  const phasesPath = state.match(/^Phases: (\S+)/m)?.[1];
  const wp = readWaitPlan(resolve(ROOT, phasesPath ?? 'none')), whileWaiting = wp.eligible, toRun = (id: string) => rows.some(r => r.ID === id && (r.Result === 'Not run' || r.Result === 'Inconclusive'));
  // rows planned for one generation's wait are named under that generation; the rest only qualify
  const planned = [...wp.plan].filter(([g]) => toRun(g)).map(([g, p]) => ({ g, minutes: p.minutes, rows: p.rows.filter(toRun) })).filter(p => p.rows.length);
  const waitRows = rows.filter(r => whileWaiting.has(r.ID) && toRun(r.ID) && !planned.some(p => p.rows.includes(r.ID))).map(r => r.ID);
  const runLog = `node scripts/run-log.ts ${rel(dir)}`;
  const waitMark = (id: string) => { const p = planned.find(x => x.g === id), q = planned.find(x => x.rows.includes(id));
    return p ? `**Generates, and its wait is planned${p.minutes ? ` (about ${p.minutes} min last run)` : ''}:** right after the Generate press \`${runLog} wait ${id} start left\`, leave the page, run ${p.rows.join(', ')} in that order (stop when they are done; if the result is ready first, finish the row in hand), go back to the result, \`${runLog} wait ${id} end\`, then carry on with this row from its step after the wait and name those rows in its result (run step 9, *Use the wait*).`
      : q ? `**Run during the wait of ${q.g}'s generation**, not before it (run step 9, *Use the wait*).`
      : whileWaiting.has(id) ? 'May run while a generation is in progress (run step 9, *Use the wait*).' : ''; };
  // replay flows (scripts/replay.ts): the flow each row is in and the steps it takes there
  const flowDir = join(dir, 'replay'), inFlow = new Map<string, { file: string; from: number; to: number; first: boolean }>(), flowList: string[] = [];
  for (const f of existsSync(flowDir) ? readdirSync(flowDir).filter(f => f.endsWith('.steps')).sort() : []) {
    const cs = flowCases(read(join(flowDir, f))).filter(c => rows.some(r => r.ID === c.id && r.Result === 'Not run'));
    cs.forEach((c, i) => { if (!inFlow.has(c.id)) inFlow.set(c.id, { file: rel(join(flowDir, f)), from: c.from, to: c.to, first: i === 0 }); });
    if (cs.length) flowList.push(`\`${rel(join(flowDir, f))}\` (${cs.map(c => c.id).join(', ')})`);
  }
  // last routes (lib/replay.ts buildRoute): the rows of this segment that have one
  const routeDir = join(flowDir, 'routes'), routeFiles = existsSync(routeDir) ? readdirSync(routeDir).filter(f => f.endsWith('.md')).sort() : [], routeOf = new Map<string, string>();
  for (const f of routeFiles) for (const m of read(join(routeDir, f)).matchAll(/^## (\S+)$/gm)) if (rows.some(r => r.ID === m[1] && r.Result === 'Not run') && !inFlow.has(m[1])) routeOf.set(m[1], rel(join(routeDir, f)));
  const replayOf = (id: string) => { const x = inFlow.get(id); return !x ? '' : x.first ? `\`do ${x.file}${x.from > 1 ? ` --from ${x.from}` : ''}\` starts its flow` : `steps ${x.from}–${x.to} of \`${x.file}\`, played as the flow goes on`; };
  const open = rows.filter(r => r.Result === 'Not run' || r.Result === 'Inconclusive').length;
  const rowText = rows.map(r => {
    const t = tableRows.get(r.ID) ?? {} as Record<string, string>;
    const recorded = r.Result && r.Result !== 'Not run' ? ` · recorded ${r.Result}${r.Disposition ? ` (${r.Disposition})` : ''}${r.Result === 'Inconclusive' ? ': run it again' : ': do not redo'}` : '';
    const field = (name: string, v?: string) => v?.trim() ? `${name}: ${v.includes('\n') ? '\n' : ''}${v.trim()}` : '';
    const marks = [!recorded ? waitMark(r.ID) : '',
      replayOf(r.ID) && !recorded ? `Replay: ${replayOf(r.ID)} (run step 3, *Replay*).` : '',
      routeOf.has(r.ID) && !recorded ? `Last route: \`${routeOf.get(r.ID)}\` › ${r.ID} (run step 3, *Last route*).` : ''].filter(Boolean).join(' ');
    return [`## ${r.ID} · ${r.Section}${recorded}`, marks, field('Needs', r.Needs), field('Precondition', t.Precondition), field('Action', r.Action || t.Action), field('Expected', r['Expected Result'] || t['Expected Result']),
      field('Notes', t.Notes), recorded && r.Result !== 'Inconclusive' ? field('Seen', (r.Actual ?? '').slice(0, 300)) : ''].filter(Boolean).join('\n');
  }).join('\n\n');

  // Knowledge: in full where the segment's rows touch it, by title otherwise.
  const { shown } = applicable(loadKnowledge(feature).entries, { platform, use: 'run' });
  const { full, titles } = pickKnowledge(shown, rowText, [fixtures, cp >= 0 ? state.slice(cp) : ''].join('\n'));
  const now = nowItems(feature), kn: string[] = [`# Domain knowledge for this segment (${full.length} entries in full, ${titles.length} by title)`, ''];
  if (now.length) kn.push('## Parked, applies now (inbox, not processed yet)', '', ...now.map(i => `- ${i.id} ${i.date} (${i.from}): ${i.text}`), '');
  let kind = '';
  for (const e of full) {
    if (e.kind !== kind) { kind = e.kind; kn.push(`## ${kind}`, ''); }
    const flags = [e.platform !== 'both' ? e.platform : '', e.authority ? `authority ${e.authority}` : '', staleness(e)].filter(Boolean);
    kn.push(`### ${e.id} ${e.title}${flags.length ? ` (${flags.join(', ')})` : ''}`, e.body, '');
  }
  if (titles.length) kn.push(`## By title only (\`node scripts/knowledge.ts ${feature} ${platform} --for run --grep <id>\` prints one: read it before a step it bears on)`, '',
    ...titles.map(e => `- ${e.id} ${e.kind}: ${e.title}${e.platform !== 'both' ? ` (${e.platform})` : ''}`), '');
  if (shown.length || now.length) add('knowledge', kn.join('\n'));
  const replays = rows.filter(r => r.Result === 'Not run' && replayOf(r.ID)).map(r => r.ID);
  const notes = [planned.length ? `Planned waits (the rows named run during that row's generation, in place of sitting through it; every other generation: \`${runLog} wait <ID> start in-place\` after its Generate press and \`… wait <ID> end\` at its result): ${planned.map(p => `${p.g} → ${p.rows.join(', ')}`).join('; ')}.` : '',
    waitRows.length ? `Rows that may run while a generation is in progress: ${waitRows.join(', ')}.` : '', replays.length ? `Replay flows (each plays its rows in the last run's order, run step 3, *Replay*): ${flowList.join('; ')}.` : '',
    routeOf.size ? `Last routes (${routeOf.size} rows with no list: read ${[...new Set(routeOf.values())].map(f => `\`${f}\``).join(', ')} once before the first of them, and play each row's route in stretches, run step 3, *Last route*).` : ''].filter(Boolean).join('\n');
  add('rows', `# The ${rows.length} rows of segment ${seg}${open < rows.length ? ` (${open} still to run)` : ''}\n\n${notes ? notes + '\n\n' : ''}${rowText}`);

  const file = join(dir, 'briefs', `${seg.replace(/[^A-Za-z0-9._-]+/g, '_')}.md`);
  const head = [`# Brief: segment ${seg} of ${rel(dir)}`, '',
    `${feature} on ${platformName(platform)} · ${rows.length} rows, ${open} to run · built ${new Date().toISOString()} by \`node scripts/segment-brief.ts\` from the files named in each part.`,
    'This brief is what the segment reads instead of the skill, run.md, the product profile, the knowledge brief and the run plan (run.md › *What a segment does*).',
    'LINES_HERE', '',
    'Left out, and where it is if a step needs it:', ...left.map(l => `- ${l}`), ''].join('\n');
  // the whole brief is longer than one tool output of either agent: it is read in parts, and says how many lines it has
  const whole = head + '\n' + body.join('\n'), n = whole.split('\n').length;
  const text = whole.replace('LINES_HERE', `**${n} lines: read all of it, in parts of at most 300 lines** (\`sed -n '1,300p' ${rel(file)}\`, then 301–600, to line ${n}). One read of the whole file is cut by the agent's tool; a 「truncated」 note means read again in smaller parts.`);
  return { feature, platform, run: basename(dir), segment: seg, file, text, rows: rows.length, open, parts, knowledge: { full: full.length, titles: titles.length }, left };
}
