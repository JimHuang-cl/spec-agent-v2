// The Dashboard's 「To do」 tab (user, 2026-12-07): per product and platform, a summary of what is to be done
// next for the agentic versions still under way and for the AT side, written by an agent (Claude or Codex), with
// comments from anyone who can open the pages.
//
// The server cannot write the summary itself, so it is split in two:
//   facts    what the library says right now (this file, no agent): each version under way with its tables' figures,
//            (not past its GM, with a table or a draft; the next GM always), the converted tables' latest AT build, the product's suite. Numbers on the page always come from here.
//   summary  what an agent wrote from those facts: library/<product>/summary.<platform>.json (committed), stamped with
//            the facts it was written from. When today's facts differ, the page says the summary is out of date and
//            lists what changed, and `node scripts/summary.ts due` lists it for the next agent session.
// What readers leave under a summary (comments, 「Ask for an update」, a step marked done or not relevant) is this
// computer's own: ~/.spec-agent-v2/summary/<product>.<platform>.json, never in git (2026-12-07: written by the pages
// server at any moment, it kept the working tree changed and reached other computers only by a push). The next
// summary is written with it in view on the computer that serves the pages, and records which comments it read.
import { createHash, randomBytes } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { readRecords } from './csv.ts';
import { LIBRARY, PLATFORMS, platformName, tableDir, writeJson } from './library.ts';
import { listBoards } from './boards.ts';
import { atReading } from './at-results.ts';
import { taipeiToday } from './regression.ts';
import { STATE_HOME } from './legacy-names.ts';
import { skipOf, type Skip } from './skipped.ts';

export type T = { en: string; zh: string };
export const WHO = ['QA', 'Agent', 'PM', 'RD', 'Design'] as const;
/** Where a step's link opens: a page of the table it names, or its AT pages. */
export const LINKS = ['cases', 'progress', 'results', 'coverage', 'design', 'at', 'at-results'] as const;
/** When a step is for (user, 2026-12-08: the tab tells a reader the tasks to plan or do now): `now` = can start today;
 *  `plan` = to be scheduled, done by the date in `by` (YYYY-MM-DD). Summaries saved before then have no `when`: now. */
export const WHEN = ['now', 'plan'] as const;
/** `owner` (user, 2026-12-16: a step names who does it, 「Reel Creator: Ethan / Allen」): the person or people, by the
 *  name the team uses; `who` stays the kind of work it waits on. `gm` (same day: the tab holds what blocks the GM and
 *  must be handled first): true when the version cannot reach its GM with the step undone. Summaries saved before
 *  then have neither: the page shows the role, and the Do now / Plan groups. */
export type Step = { do: T; why?: T; who: typeof WHO[number]; owner?: string; gm?: boolean; when?: typeof WHEN[number]; by?: string; feature?: string; link?: typeof LINKS[number] };
export type Summary = {
  product: string; platform: string; written_at: string; by: string; fingerprint: string; facts: Facts;
  /** ids of the readers' comments on this computer when it was saved: the ones it was written with in view */
  comments_read?: string[];
  agentic: { headline: T; versions: { version: string; status: T; next: Step[] }[] };
  at: { headline: T; next: Step[] };
};
export type Comment = { id: string; at: string; by: string; text: string; on: string; k?: string };
/** A reader's word on one step of the summary shown: done, or not relevant. Kept for that summary only. */
export type Mark = { mark: 'done' | 'na'; by: string; at: string };
export type Thread = { asked: { at: string; by: string } | null; comments: Comment[]; marks_on?: string; marks?: Record<string, Mark> };

type Pair = { open: number; filed: number };
export type TableFacts = {
  feature: string; title: string; cases: number; ran: number; pass: number; fail: number; blocked: number; not_run: number;
  last_run: string; tested_on: string; running: boolean; drafts: number; questions_open: number; answers_to_apply: number; notes_open: number;
  bugs: Pair; design_bugs: Pair; mui_bugs: Pair; mui: 'due' | 'run' | 'none'; design: 'due' | 'none' | { screens: number; differs: number; unreviewed: number };
  at: 'waiting' | 'to-confirm' | 'not-capable'; blocked_why: { n: number; why: string }[];
  /** who tests this table on this platform: the names given by hand (feature.json › owners › <platform>;
   *  `summary.ts … owner`), else the people who filed its eBugs. The names a step about it carries; empty when the
   *  table has neither. Not part of the fingerprint. */
  owners?: string[];
};
export type VersionFacts = { version: string; gm: string; stage: 'next' | 'later' | 'past' | 'none'; ongoing: boolean; days_to_gm?: number; uncovered_items: string[];
  /** roadmap items with no table that the team skips: tested by hand, filed by hand (lib/skipped.ts). Not work for the agent, never in `uncovered_items`. */
  skipped_items?: string[]; tables: TableFacts[] };
export type AtTableFacts = {
  feature: string; title: string; version: string; state: 'in-at' | 'to-confirm'; linked: boolean; error: string; owners?: string[];
  build: number; build_on: string; tests: number; pass: number; fail: number; skip: number; bugs_open: number;
  checklist: { steps: number; todo: number; cases_chosen: number; left_out: number; not_ready: number } | null;
  agentic_fail: number; failures: { test: string; step: string; msg: string; bugs: string[] }[];
};
export type Facts = {
  product: string; product_name: string; platform: string; today?: string;
  /** who takes a QA step no table's owner covers (user, 2026-12-22): product.json › qa_owner › <platform>. Not in the fingerprint. */
  qa_owner?: string;
  versions: VersionFacts[];
  /** `results_owner` (user, 2026-12-17): who looks after the AT code's run results of this product on this platform
   *  (product.json › at › results_owner › <platform>); an AT step about what the runs show is theirs. Not in the fingerprint. */
  at: { results_owner?: string; tables: AtTableFacts[]; suite: { name: string; build: number; build_on: string; version: string; tests: number; pass: number; fail: number; skip: number; launch: { name: string; tests: number; pass: number; fail: number; blocked: number; skip: number }; worst: { folder: string; fail: number; tests: number }[] } | null; candidates: { feature: string; title: string; version: string; cases: number; fail: number; blocked: number; owners?: string[] }[] };
};

const verKey = (v: string) => v.split('.').map(n => n.padStart(6, '0')).join('.');
const json = (file: string) => { try { return JSON.parse(readFileSync(file, 'utf8')); } catch { return null; } };
const memo = new Map<string, { key: string; value: unknown }>();
// (kept per file, not per reader: `read` must return the same thing for every caller, so pick a platform's part outside it)
function byFile<V>(file: string, read: () => V): V | null {
  let st; try { st = statSync(file); } catch { return null; }
  const key = `${st.mtimeMs}|${st.size}`, was = memo.get(file);
  if (was?.key === key) return was.value as V;
  const value = read(); memo.set(file, { key, value }); return value;
}

/** The name the team uses for an eCL login: library/people.json › names where it has one (「ALLENCW_CHEN」: 「Allen」),
 *  else the login's first part (「ETHAN_HSU」 → 「Ethan」). */
export function personName(login: string): string {
  const file = join(LIBRARY, 'people.json'), named = byFile(file, () => json(file)?.names)?.[login.toUpperCase()];
  const first = login.split(/[_.\s]/)[0] ?? '';
  return text(named, 30) || (first ? first[0].toUpperCase() + first.slice(1).toLowerCase() : '');
}
/** Who filed the table's eBugs (user, 2026-12-16: the eBug filing of a run says who owns the table): the Creator of
 *  every ticket in its batches' filed_bugcodes.json, the one with the most tickets first. */
export function filersOf(feature: string, platform: string): string[] {
  const dir = join(tableDir(feature, platform), 'ebugs'), n = new Map<string, number>();
  let batches: string[] = []; try { batches = readdirSync(dir).sort(); } catch { return []; }
  for (const b of batches) { const file = join(dir, b, 'filed_bugcodes.json'), who = byFile(file, () => { const j = json(file);
      return [...(j?.bugs ?? []), ...(j?.meta?.later_filings ?? [])].filter((x: any) => x?.bugcode).map((x: any) => String(x.creator || j?.meta?.creator || '').trim()).filter(Boolean); }) ?? [];
    for (const w of who) n.set(w, (n.get(w) ?? 0) + 1); }
  return [...new Set([...n].sort((a, b) => b[1] - a[1]).map(([login]) => personName(login)).filter(Boolean))].slice(0, 4);
}
/** Who tests a table on one platform, and how that is known: the names given by hand (feature.json › owners ›
 *  <platform>; they win), else the people who filed its eBugs, else nobody yet. */
export function ownersFrom(feature: string, platform: string): { names: string[]; from: 'named' | 'filed' | 'none' } {
  const file = join(LIBRARY, feature, 'feature.json'), o = byFile(file, () => json(file))?.owners?.[platform];
  const named = Array.isArray(o) ? o.map(n => text(n, 30)).filter(Boolean) : [];
  if (named.length) return { names: named, from: 'named' };
  const filed = filersOf(feature, platform); return { names: filed, from: filed.length ? 'filed' : 'none' };
}
export const ownersOf = (feature: string, platform: string): string[] => ownersFrom(feature, platform).names;
/** Name who tests a table on one platform (kept in git, in the feature's feature.json); no names clears it. */
export function setOwners(feature: string, platform: string, names: string[]): string[] {
  if (!/^[a-z0-9-]+\/[a-z0-9-]+$/.test(feature) || !PLATFORMS.includes(platform) || !existsSync(tableDir(feature, platform))) throw new Error(`No table ${feature} on ${platform}`);
  const file = join(LIBRARY, feature, 'feature.json'), cur = json(file) ?? {}, clean = [...new Set(names.map(n => text(n, 30)).filter(Boolean))].slice(0, 6);
  const owners = { ...(cur.owners ?? {}) }; if (clean.length) owners[platform] = clean; else delete owners[platform];
  const { owners: _was, ...rest } = cur; writeJson(file, { ...rest, ...(Object.keys(owners).length ? { owners } : {}) });
  return clean;
}

/** Who takes the QA steps of a product on one platform that no table's owner covers (user, 2026-12-22): product.json ›
 *  qa_owner › <platform>; '' when the product names nobody, and the step then says 「QA」. */
export function qaOwner(product: string, platform: string): string {
  const file = join(LIBRARY, product, 'product.json');
  return text(byFile(file, () => json(file))?.qa_owner?.[platform], 30);
}

/** Who looks after the AT code's run results of a product on one platform (user, 2026-12-17: a To do step about the
 *  code's running results, many fails and skips, goes to that product and platform's AT owner): product.json › at ›
 *  results_owner › <platform>; '' when the product names nobody. */
export function atResultsOwner(product: string, platform: string): string {
  const file = join(LIBRARY, product, 'product.json');
  return text(byFile(file, () => json(file))?.at?.results_owner?.[platform], 30);
}

/** Why the table's cases are blocked: each case at its newest result, the blocked ones grouped by the first sentence
 *  recorded, the three largest groups. */
function blockedWhy(feature: string, platform: string): { n: number; why: string }[] {
  const dir = join(tableDir(feature, platform), 'runs'), best = new Map<string, { at: number; result: string; why: string }>();
  let names: string[] = []; try { names = readdirSync(dir).sort(); } catch { return []; }
  for (const n of names) {
    if (n.startsWith('_')) continue;
    const c = join(dir, n, 'results.csv');
    const recs = byFile(c, () => readRecords(readFileSync(c, 'utf8')).filter(r => r.ID && r.Section !== 'MUI' && r.Result && !/^not run/i.test(r.Result))
      .map(r => ({ id: r.ID, at: Date.parse(r['Recorded At']) || 0, result: r.Result, why: String(r.Actual ?? '').split(/(?<=[.。])\s|\n/)[0].trim().slice(0, 160) }))) ?? [];
    for (const r of recs) if ((best.get(r.id)?.at ?? -1) <= r.at) best.set(r.id, r);
  }
  // cases stopped by the same earlier case (「Upstream TC-019: …」) are one group, shown with its first wording
  const groups = new Map<string, { n: number; why: string }>();
  for (const r of best.values()) if (/^block/i.test(r.result) && r.why) { const k = r.why.match(/^Upstream TC-\d+/)?.[0] ?? r.why, g = groups.get(k) ?? { n: 0, why: r.why }; g.n++; groups.set(k, g); }
  return [...groups.values()].sort((a, b) => b.n - a.n).slice(0, 3);
}

/** What the library says right now about one product on one platform. `products`: listBoards() when already read. */
export function summaryFacts(product: string, platform: string, products: any[] = listBoards()): Facts | null {
  const pr = products.find(p => p.id === product); if (!pr) return null;
  const tables: { f: any; p: any }[] = pr.features.flatMap((f: any) => f.platforms.filter((p: any) => p.platform === platform).map((p: any) => ({ f, p })));
  if (!tables.length) return null;
  const today = taipeiToday(), rels: any[] = (pr.releases ?? []).filter((r: any) => r.platform === platform), relOf = (v: string) => rels.find(r => r.version === v);
  const upcoming = rels.filter(r => r.gm >= today).sort((a, b) => a.gm.localeCompare(b.gm) || verKey(a.version).localeCompare(verKey(b.version)));
  const next = upcoming[0]?.version ?? '';
  const stageOf = (v: string): VersionFacts['stage'] => v === 'none' ? 'none' : v === next ? 'next' : relOf(v)?.gm ? (relOf(v).gm < today ? 'past' : 'later') : next && verKey(v) > verKey(next) ? 'later' : 'past';
  const isAt = (p: any) => !!(p.version && p.at && p.at.state !== 'na'), awaiting = (p: any) => !!(p.conversion && p.version && !p.at);
  const vOf = (x: { p: any }) => x.p.app || 'none';
  const agentic = tables.filter(x => x.p.version && !isAt(x.p)), drafted = tables.filter(x => !x.p.version);
  const tableFacts = ({ f, p }: { f: any; p: any }): TableFacts => {
    const l = p.latest ?? { pass: 0, fail: 0, blocked: 0 }, cases = p.cases ?? 0;
    return { feature: f.id, title: f.title, cases, ran: p.ran_cases ?? 0, pass: l.pass, fail: l.fail, blocked: l.blocked, not_run: Math.max(0, cases - (p.ran_cases ?? 0)),
      last_run: p.tested?.date ?? p.last?.at?.slice(0, 10) ?? '', tested_on: p.ran ?? '', running: !!p.last?.live, drafts: p.drafts.length,
      questions_open: p.waiting?.questions ?? 0, answers_to_apply: p.waiting?.answers ?? 0, notes_open: p.waiting?.notes ?? 0,
      bugs: p.bugs.fn, design_bugs: p.bugs.ui, mui_bugs: p.bugs.mui, mui: p.mui?.due ? 'due' : p.mui ? 'run' : 'none',
      design: p.design?.due ? 'due' : p.design ? { screens: p.design.screens, differs: p.design.differs, unreviewed: p.design.unreviewed } : 'none',
      at: awaiting(p) ? 'to-confirm' : p.at?.state === 'na' ? 'not-capable' : 'waiting', blocked_why: l.blocked ? blockedWhy(f.id, platform) : [], owners: ownersOf(f.id, platform) };
  };
  // Versions under way (user, 2026-12-07): those still before their GM (or not on the roadmap yet) that have a table
  // or at least a draft, and the next GM whatever it holds. A version past its GM is done here, and a later one with
  // roadmap items but no table or draft is not being prepared yet (no cases, usually no build): neither is summarised.
  // Upcoming versions run by their GM date (the next first), then those the roadmap does not date.
  const covered = new Set(tables.flatMap(x => x.p.items ?? []).map((t: string) => t.trim().toLowerCase()));
  const skips: Skip[] = pr.skipped?.[platform] ?? [];
  // The next GM is always listed (user, 2026-12-07): the Dashboard opens on it, so it gets a card with its roadmap items
  // even before it has a table. Each product and platform is its own: only this platform's roadmap and tables count.
  const vers = [...new Set([...(next ? [next] : []), ...[...agentic, ...drafted].map(vOf)])].filter(v => stageOf(v) !== 'past');
  const RANK = { next: 0, later: 1, past: 2, none: 3 };
  const versions = vers.map((version): VersionFacts => {
    const stage = stageOf(version), list = agentic.filter(x => vOf(x) === version).map(tableFacts).sort((a, b) => a.title.localeCompare(b.title));
    const gm = relOf(version)?.gm ?? '', noTable: string[] = stage === 'next' || stage === 'later' ? (relOf(version)?.items ?? []).filter((it: any) => !covered.has(String(it.title).trim().toLowerCase())).map((it: any) => String(it.title)) : [];
    // skipped items (user, 2026-12-08): no table by decision, tested and filed by hand; kept out of the items to cover
    const uncovered = noTable.filter(t => !skipOf(skips, t)), skipped = noTable.filter(t => skipOf(skips, t));
    return { version, gm, stage, ongoing: true, ...(gm && gm >= today ? { days_to_gm: Math.round((Date.parse(gm) - Date.parse(today)) / 86_400_000) } : {}), uncovered_items: uncovered, ...(skipped.length ? { skipped_items: skipped } : {}), tables: list };
  }).sort((a, b) => RANK[a.stage] - RANK[b.stage] || (a.stage === 'past' || a.stage === 'none' ? verKey(b.version).localeCompare(verKey(a.version)) : (a.gm || '9999').localeCompare(b.gm || '9999') || verKey(a.version).localeCompare(verKey(b.version))));
  // a feature with only a draft (never saved) waits for its review: listed with its version as a table of 0 cases
  for (const x of drafted) versions.find(g => g.version === vOf(x))?.tables.push({ ...tableFacts(x), cases: 0, not_run: 0 });

  const atTables = tables.filter(x => isAt(x.p) || awaiting(x.p)).map(({ f, p }): AtTableFacts => {
    const r = p.at_result, c = p.conversion, tests = atReading(f.id, platform)?.tests?.items ?? [];
    return { feature: f.id, title: f.title, version: p.app || '', owners: ownersOf(f.id, platform), state: isAt(p) ? 'in-at' : 'to-confirm', linked: !!p.at_job, error: r ? '' : String(p.at_error ?? ''),
      build: r?.build ?? 0, build_on: r?.when?.slice(0, 10) ?? '', tests: r?.total ?? 0, pass: r?.pass ?? 0, fail: r?.fail ?? 0, skip: r?.skip ?? 0, bugs_open: p.at_bugs?.open ?? 0,
      checklist: c ? { steps: c.steps ?? 0, todo: c.code?.todo ?? 0, cases_chosen: c.cases?.chosen ?? 0, left_out: c.cases?.left_out ?? 0, not_ready: c.cases?.not_ready ?? 0 } : null,
      agentic_fail: p.latest?.fail ?? 0,
      failures: tests.filter(t => t.s === 'F').slice(0, 8).map(t => ({ test: `${t.c}::${t.n}`, step: String(t.d ?? '').slice(0, 140), msg: String(t.msg ?? '').split('\n')[0].slice(0, 160), bugs: t.bugs ?? [] })) };
  }).sort((a, b) => a.title.localeCompare(b.title));
  // several suites of one job (its Allure suites, each a line of its own) are one suite here: their figures added up
  const sus = (pr.at_suites ?? []).filter((x: any) => x.platform === platform && x.result);
  const su = sus.length > 1 ? (() => { const add = (k: string, of = (x: any) => x.result) => sus.reduce((a: number, x: any) => a + (of(x)?.[k] ?? 0), 0), all = (x: any) => x.result.launch_all ?? x.result;
    return { name: sus.map((x: any) => x.name).join(' + '), result: { ...sus[0].result, total: add('total'), pass: add('pass'), fail: add('fail'), skip: add('skip'), blocked: add('blocked'),
      launch_all: { total: add('total', all), pass: add('pass', all), fail: add('fail', all), skip: add('skip', all), blocked: add('blocked', all) },
      folders: Object.assign({}, ...sus.map((x: any) => x.result.folders ?? {})), excluded: sus.flatMap((x: any) => x.result.excluded ?? []) } }; })() : sus[0];
  const sr = su?.result;
  const suite = sr ? { name: su.name, build: sr.build, build_on: sr.when?.slice(0, 10) ?? '', version: sr.version ?? '', tests: sr.total, pass: sr.pass, fail: sr.fail, skip: sr.skip,
    // `tests`…`skip` are the suite's own tests (the converted tables' folders left out: they are `tables`); `launch` is the
    // whole launch, converted tables included, the 「Total」 ReportPortal shows (user, 2026-12-07)
    launch: (a => ({ name: String(sr.launch?.name ?? ''), tests: a.total, pass: a.pass, fail: a.fail, blocked: a.blocked ?? 0, skip: a.skip }))(sr.launch_all ?? sr),
    worst: Object.entries<any>(sr.folders ?? {}).filter(([folder]) => !(sr.excluded ?? []).some((e: any) => e.folder === folder)).map(([folder, x]) => ({ folder, fail: x.fail, tests: x.total })).filter(x => x.fail).sort((a, b) => b.fail - a.fail).slice(0, 5) } : null;
  // ready for its conversion: every case run, nothing going, still 「Waiting」
  // (a table of a version past its GM is still a candidate: AT is where it goes next)
  const candidates = agentic.filter(({ p }) => !p.at && !p.conversion && (p.cases ?? 0) > 0 && p.ran_cases >= p.cases && !p.last?.live)
    .map(({ f, p }) => ({ feature: f.id, title: f.title, version: p.app || '', owners: ownersOf(f.id, platform), cases: p.cases, fail: p.latest?.fail ?? 0, blocked: p.latest?.blocked ?? 0 })).sort((a, b) => a.title.localeCompare(b.title));
  const resultsOwner = atResultsOwner(product, platform), qa = qaOwner(product, platform);
  return { product, product_name: pr.name, platform, today, ...(qa ? { qa_owner: qa } : {}), versions, at: { ...(resultsOwner ? { results_owner: resultsOwner } : {}), tables: atTables, suite, candidates } };
}

/** The facts without what moves by the calendar alone (today, the days left), hashed: a summary is out of date when
 *  this differs from the one it was written from. */
/** The part of the facts that changes what is to be done next (2026-12-07). The page marks a summary out of date only
 *  when this differs: a run recorded, an eBug filed or closed, a question asked or answered, a table or draft added, a
 *  new AT build, a GM moved. What drifts by itself is left out (a run going, the day, which tests failed, titles), so
 *  「Figures changed since」 is not on the page most of the time; the figures shown are always today's either way. */
function significant(f: Facts) {
  const pair = (p?: Pair) => [p?.open ?? 0, p?.filed ?? 0];
  return {
    versions: f.versions.map(v => ({ version: v.version, stage: v.stage, gm: v.gm, uncovered: v.uncovered_items.length,
      tables: v.tables.map(t => ({ feature: t.feature, cases: t.cases, ran: t.ran, pass: t.pass, fail: t.fail, blocked: t.blocked, drafts: t.drafts, questions: t.questions_open, answers: t.answers_to_apply,
        bugs: pair(t.bugs), design_bugs: pair(t.design_bugs), mui_bugs: pair(t.mui_bugs), mui: t.mui, design: typeof t.design === 'string' ? t.design : [t.design.differs, t.design.unreviewed], at: t.at })) })),
    at: { tables: f.at.tables.map(t => ({ feature: t.feature, state: t.state, linked: t.linked, error: !!t.error, build: t.build, tests: t.tests, pass: t.pass, fail: t.fail, skip: t.skip, bugs_open: t.bugs_open, todo: t.checklist?.todo ?? 0 })),
      suite: f.at.suite ? { build: f.at.suite.build, tests: f.at.suite.launch?.tests ?? f.at.suite.tests, pass: f.at.suite.launch?.pass ?? f.at.suite.pass, fail: f.at.suite.launch?.fail ?? f.at.suite.fail } : null,
      candidates: f.at.candidates.map(c => c.feature) },
  };
}
export function fingerprint(f: Facts): string {
  return createHash('sha256').update(JSON.stringify(significant(f))).digest('hex').slice(0, 16);
}
/** Out of date: the facts it was written from differ from today's in what matters. Both sides are fingerprinted
 *  now, so a change to what counts never makes every saved summary look out of date. */
export const isStale = (s: Summary, facts: Facts) => fingerprint(s.facts) !== fingerprint(facts);

/** What changed between the facts a summary was written from and today's, one short line each (both languages). */
export function changesSince(was: Facts, now: Facts): T[] {
  const out: T[] = [], say = (en: string, zh: string) => out.push({ en, zh });
  const flat = (f: Facts) => new Map(f.versions.flatMap(v => v.tables.map(t => [t.feature, { v, t }] as const)));
  const a = flat(was), b = flat(now);
  for (const v of now.versions) { const o = was.versions.find(x => x.version === v.version);
    if (!o) say(`${v.version} is new on the list`, `${v.version} 新列入`);
    else { if (o.stage !== v.stage) say(`${v.version} is now ${v.stage === 'past' ? 'past its GM' : v.stage === 'next' ? 'the next GM' : v.stage}`, `${v.version} 現為${v.stage === 'past' ? '已過 GM' : v.stage === 'next' ? '下一個 GM' : v.stage}`);
      if (o.gm !== v.gm) say(`${v.version} GM moved ${o.gm || '–'} → ${v.gm || '–'}`, `${v.version} GM 由 ${o.gm || '–'} 改為 ${v.gm || '–'}`);
      // an item marked skipped leaves the items without a table: said as what it is, not as one fewer to cover
      const sk = (v.skipped_items?.length ?? 0) - (o.skipped_items?.length ?? 0);
      if (sk) say(`${v.version}: ${Math.abs(sk)} roadmap ${Math.abs(sk) === 1 ? 'item' : 'items'} ${sk > 0 ? 'marked skipped (tested by hand)' : 'no longer skipped'}`, `${v.version}：${Math.abs(sk)} 個路線圖項目${sk > 0 ? '標為略過（手動測試）' : '不再略過'}`);
      const d = v.uncovered_items.length - o.uncovered_items.length + sk; if (d) say(`${v.version}: ${Math.abs(d)} ${d > 0 ? 'more' : 'fewer'} roadmap ${Math.abs(d) === 1 ? 'item' : 'items'} without a table`, `${v.version}：尚無表格的路線圖項目${d > 0 ? '增加' : '減少'} ${Math.abs(d)} 項`); } }
  for (const [id, { v, t }] of b) { const o = a.get(id);
    if (!o) { say(`${t.title}: new table under ${v.version}`, `${t.title}：${v.version} 的新表格`); continue; }
    const bits: [string, string][] = [], n = (k: 'cases' | 'ran' | 'pass' | 'fail' | 'blocked' | 'drafts' | 'questions_open' | 'answers_to_apply', en: string, zh: string) => { if (o.t[k] !== t[k]) bits.push([`${en} ${o.t[k]} → ${t[k]}`, `${zh} ${o.t[k]} → ${t[k]}`]); };
    if (o.v.version !== v.version) bits.push([`moved ${o.v.version} → ${v.version}`, `由 ${o.v.version} 移至 ${v.version}`]);
    n('cases', 'cases', '案例'); n('ran', 'run', '已執行'); n('pass', 'pass', '通過'); n('fail', 'fail', '失敗'); n('blocked', 'blocked', '受阻'); n('drafts', 'drafts', '草稿'); n('questions_open', 'PM questions', 'PM 待答問題'); n('answers_to_apply', 'answers to apply', '待套用回答');
    for (const [k, en, zh] of [['bugs', 'open eBugs', '未結 eBug'], ['design_bugs', 'open Design bugs', '未結設計 bug'], ['mui_bugs', 'open MUI bugs', '未結 MUI bug']] as const) if (o.t[k].open !== t[k].open || o.t[k].filed !== t[k].filed) bits.push([`${en} ${o.t[k].open}/${o.t[k].filed} → ${t[k].open}/${t[k].filed}`, `${zh} ${o.t[k].open}/${o.t[k].filed} → ${t[k].open}/${t[k].filed}`]);
    if (o.t.running !== t.running) bits.push(t.running ? ['a run is going', '執行中'] : ['its run stopped', '執行已停止']);
    if (o.t.at !== t.at) bits.push([`AT: ${o.t.at} → ${t.at}`, `AT：${o.t.at} → ${t.at}`]);
    if (bits.length) say(`${t.title}: ${bits.map(x => x[0]).join(', ')}`, `${t.title}：${bits.map(x => x[1]).join('、')}`);
  }
  for (const [id, { t }] of a) if (!b.has(id)) say(`${t.title}: no longer under Agentic runs`, `${t.title}：已不在「Agent 執行」`);
  const at = (f: Facts) => new Map(f.at.tables.map(t => [t.feature, t]));
  const x = at(was), y = at(now);
  for (const [id, t] of y) { const o = x.get(id);
    if (!o) { say(`AT · ${t.title}: now on the AT side`, `AT・${t.title}：已進入 AT`); continue; }
    const bits: [string, string][] = [];
    if (o.state !== t.state) bits.push(['confirmed', '已確認']);
    if (o.build !== t.build) bits.push([`new build #${t.build}`, `新建置 #${t.build}`]);
    if (o.pass !== t.pass || o.fail !== t.fail || o.skip !== t.skip) bits.push([`pass ${o.pass} → ${t.pass}, fail ${o.fail} → ${t.fail}, skipped ${o.skip} → ${t.skip}`, `通過 ${o.pass} → ${t.pass}、失敗 ${o.fail} → ${t.fail}、略過 ${o.skip} → ${t.skip}`]);
    if (o.bugs_open !== t.bugs_open) bits.push([`open [AT Found] eBugs ${o.bugs_open} → ${t.bugs_open}`, `未結 [AT Found] eBug ${o.bugs_open} → ${t.bugs_open}`]);
    if (o.linked !== t.linked || o.error !== t.error) bits.push(['its results link changed', '結果連結有變']);
    if (bits.length) say(`AT · ${t.title}: ${bits.map(b => b[0]).join(', ')}`, `AT・${t.title}：${bits.map(b => b[1]).join('、')}`);
  }
  for (const [id, t] of x) if (!y.has(id)) say(`AT · ${t.title}: no longer on the AT side`, `AT・${t.title}：已不在 AT`);
  const s0 = was.at.suite, s1 = now.at.suite;
  if (s1 && (!s0 || s0.build !== s1.build)) say(`AT · ${s1.name}: new build #${s1.build} (${s1.fail} failed of ${s1.tests})`, `AT・${s1.name}：新建置 #${s1.build}（${s1.tests} 個測試、${s1.fail} 個失敗）`);
  const c0 = new Set(was.at.candidates.map(c => c.feature));
  for (const c of now.at.candidates) if (!c0.has(c.feature)) say(`AT · ${c.title}: fully run, ready for its conversion`, `AT・${c.title}：已全部執行，可轉成 AT`);
  if (!out.length) say('Small changes in the figures', '數字有小幅變動');
  return out;
}

// ---- files
const SAFE = /^[a-z0-9-]+$/;
const ok = (product: string, platform: string) => { if (!SAFE.test(product) || !PLATFORMS.includes(platform) || !existsSync(join(LIBRARY, product))) throw new Error(`No such product and platform: ${product} ${platform}`); };
export const summaryFile = (product: string, platform: string) => join(LIBRARY, product, `summary.${platform}.json`);
export const threadFile = (product: string, platform: string) => join(STATE_HOME, 'summary', `${product}.${platform}.json`);
const writeThread = (product: string, platform: string, t: Thread) => { mkdirSync(join(STATE_HOME, 'summary'), { recursive: true }); writeJson(threadFile(product, platform), t); };
/** A step's key within one summary: its card (a version, or 「at」) and its English title. */
export const stepKey = (scope: string, s: Step) => createHash('sha256').update(`${scope}|${s.do.en}`).digest('hex').slice(0, 10);
export const readSummary = (product: string, platform: string): Summary | null => byFile(summaryFile(product, platform), () => json(summaryFile(product, platform)));
export function readThread(product: string, platform: string): Thread {
  const t = byFile(threadFile(product, platform), () => json(threadFile(product, platform))) as Thread | null;
  return { asked: t?.asked ?? null, comments: Array.isArray(t?.comments) ? t!.comments : [], ...(t?.marks_on ? { marks_on: t.marks_on, marks: t.marks ?? {} } : {}) };
}

const text = (v: unknown, max: number) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
const both = (v: any, what: string, max: number): T => {
  const t = { en: text(v?.en, max), zh: text(v?.zh, max) };
  if (!t.en || !t.zh) throw new Error(`${what}: needs both "en" and "zh"`);
  return t;
};
/** `strict` (a draft being saved, 2026-12-16): every step names its `owner`, and a version's step says whether it
 *  blocks the GM (`gm`; the AT side has no GM). */
export const checkSteps = (list: unknown, what: string, features: Set<string>, today = taipeiToday(), strict: false | 'version' | 'at' = false): Step[] => {
  if (!Array.isArray(list)) throw new Error(`${what}: "next" must be a list`);
  if (list.length > 12) throw new Error(`${what}: at most 12 steps (${list.length}); keep the ones that matter next`);
  return list.map((s: any, i): Step => {
    const at = `${what} step ${i + 1}`;
    if (!WHO.includes(s?.who)) throw new Error(`${at}: "who" is one of ${WHO.join(', ')}`);
    if (s.feature != null && !features.has(s.feature)) throw new Error(`${at}: "${s.feature}" is not a feature in the facts`);
    if (s.link != null && (!LINKS.includes(s.link) || !s.feature)) throw new Error(`${at}: "link" is one of ${LINKS.join(', ')} and needs "feature"`);
    if (!WHEN.includes(s.when)) throw new Error(`${at}: "when" is "now" (can start today) or "plan" (to be scheduled, with "by")`);
    if (s.when === 'now' && s.by != null) throw new Error(`${at}: a "now" step has no "by"; a step with a date to meet is "plan"`);
    if (s.when === 'plan' && (!/^\d{4}-\d\d-\d\d$/.test(String(s.by ?? '')) || isNaN(Date.parse(s.by)))) throw new Error(`${at}: a "plan" step needs "by", the date it must be done by (YYYY-MM-DD)`);
    if (s.when === 'plan' && s.by < today) throw new Error(`${at}: "by" ${s.by} is already past; a step that is late is "now"`);
    const owner = text(s.owner, 60);
    if (strict && !owner) throw new Error(`${at}: "owner" is missing: the person or people who do it, by name (the table's "owners" in the facts; the PM, RD or designer the files name); the team's name only when the files name nobody`);
    if (s.gm != null && typeof s.gm !== 'boolean') throw new Error(`${at}: "gm" is true (the version cannot reach its GM with this undone) or false`);
    if (strict === 'version' && s.gm == null) throw new Error(`${at}: "gm" is missing: true when the version cannot reach its GM with this undone, false when it can wait`);
    if (strict === 'at' && s.gm != null) throw new Error(`${at}: an AT step has no "gm" (the AT side is not tied to a version)`);
    return { do: both(s.do, `${at} "do"`, 400), ...(s.why ? { why: both(s.why, `${at} "why"`, 500) } : {}), who: s.who, ...(owner ? { owner } : {}), ...(s.gm != null ? { gm: s.gm } : {}), when: s.when, ...(s.when === 'plan' ? { by: s.by } : {}), ...(s.feature ? { feature: s.feature } : {}), ...(s.link ? { link: s.link } : {}) };
  });
};

/** Check an agent's draft against today's facts and save it as the summary. The draft holds `agentic` and `at` only;
 *  the rest (when, the facts it was written from) is stamped here. Clears a reader's 「Ask for an update」. */
export function saveSummary(product: string, platform: string, draft: any, by: string): Summary {
  ok(product, platform);
  const facts = summaryFacts(product, platform); if (!facts) throw new Error(`${product} has no table on ${platformName(platform)}`);
  // 「Up to date」 must mean the facts the writer read (2026-12-07): the draft names the fingerprint `facts` printed, and
  // a draft written from facts that have moved on since is sent back rather than stamped with the newer ones
  const from = String(draft?.written_from ?? '');
  if (!from) throw new Error('the draft needs "written_from": the "fingerprint" that `facts` printed when you read them');
  if (from !== fingerprint(facts)) throw new Error('the facts changed since this draft was written (a result, an eBug, a build or the roadmap moved): run `facts` again, revise the draft where they differ (`current.changes_since` lists what moved), set "written_from" to the new fingerprint and save');
  const features = new Set([...facts.versions.flatMap(v => v.tables.map(t => t.feature)), ...facts.at.tables.map(t => t.feature), ...facts.at.candidates.map(c => c.feature)]);
  const known = new Set(facts.versions.map(v => v.version)), seen = new Set<string>();
  if (!Array.isArray(draft?.agentic?.versions)) throw new Error('"agentic.versions" must be a list');
  const versions = draft.agentic.versions.map((v: any) => {
    const version = String(v?.version ?? '');
    if (!known.has(version)) throw new Error(`agentic: version "${version}" is not in the facts (${[...known].join(', ')})`);
    if (seen.has(version)) throw new Error(`agentic: version ${version} is listed twice`); seen.add(version);
    return { version, status: both(v.status, `agentic ${version} "status"`, 900), next: checkSteps(v.next, `agentic ${version}`, features, undefined, 'version') };
  });
  const missing = facts.versions.filter(v => v.ongoing && !seen.has(v.version)).map(v => v.version);
  if (missing.length) throw new Error(`agentic: every version under way needs an entry; missing ${missing.join(', ')}`);
  const atNext = checkSteps(draft?.at?.next, 'at', features, undefined, 'at'), ro = facts.at.results_owner;
  // plain words and a name (user, 2026-12-22): a step for 「QA」 goes to the product's named person, and nobody outside
  // the AT repo can read a folder code
  const said: [string, Step[]][] = [...versions.map((v: { version: string; next: Step[] }): [string, Step[]] => [v.version, v.next]), ['at', atNext]];
  for (const [where, list] of said) list.forEach((st, i) => {
    if (facts.qa_owner && String(st.owner).split(/\s*[\/,、，]\s*/).some(n => n.toUpperCase() === 'QA')) throw new Error(`${where} step ${i + 1}: "owner" says QA; ${facts.qa_owner} takes the QA steps no table's owner covers on this platform ("qa_owner" in the facts)`);
    const code = [st.do.en, st.do.zh, st.why?.en, st.why?.zh].join(' ').match(/\b\d\d_\d\d_\d\d\b/)?.[0]; if (code) throw new Error(`${where} step ${i + 1}: "${code}" is an AT folder code nobody outside the AT repo can read: say what the folder tests`);
  });
  // the code's run results have their own owner (user, 2026-12-17): a step that opens the AT results is theirs
  if (ro) atNext.forEach((st, i) => { if (st.link === 'at-results' && !String(st.owner ?? '').split(/\s*[\/,、，]\s*/).some(n => n.toLowerCase() === ro.toLowerCase()))
    throw new Error(`at step ${i + 1}: a step about the AT code's run results (failed or skipped tests of a build; it links "at-results") is owned by ${ro}, who looks after them for this product and platform ("at.results_owner" in the facts), not "${st.owner}"; when the step is not about the run results, link the page it is about`); });
  const t = readThread(product, platform);
  const s: Summary = { product, platform, written_at: new Date().toISOString(), by: text(by, 60) || 'Agent', fingerprint: fingerprint(facts), facts, comments_read: t.comments.map(c => c.id),
    agentic: { headline: both(draft.agentic.headline, 'agentic "headline"', 600), versions },
    at: { headline: both(draft?.at?.headline, 'at "headline"', 600), next: atNext } };
  writeJson(summaryFile(product, platform), s);
  // the request is answered, and the marks were on the steps of the summary this one replaces
  if (t.asked || t.marks_on) writeThread(product, platform, { asked: null, comments: t.comments });
  return s;
}

// ---- comments (anyone who can open the pages; user, 2026-12-07)
const keyOf = (token: string) => createHash('sha256').update(token).digest('hex').slice(0, 20);
const goodToken = (t: unknown): t is string => typeof t === 'string' && /^[\w-]{16,80}$/.test(t);
/** Add a comment. `token`: the browser's own secret, kept (hashed) so only that browser, or this computer, can delete it. */
export function addComment(product: string, platform: string, body: { by?: unknown; text?: unknown; token?: unknown; restore?: any }): Comment {
  ok(product, platform);
  const t = readThread(product, platform), words = String(body.text ?? '').replace(/\r/g, '').replace(/\n{3,}/g, '\n\n').trim().slice(0, 2000);
  if (!words) throw new Error('The comment is empty.');
  if (!goodToken(body.token)) throw new Error('This browser could not sign the comment; reload the page.');
  if (t.comments.length >= 500) throw new Error('This thread is full (500 comments).');
  // an undone delete puts the comment back as it was (same id and time), for the browser that wrote it
  const r = body.restore, back = r && /^[\w-]{6,40}$/.test(String(r.id)) && !t.comments.some(c => c.id === r.id) && !Number.isNaN(Date.parse(r.at));
  const c: Comment = { id: back ? String(r.id) : randomBytes(6).toString('hex'), at: back ? new Date(r.at).toISOString() : new Date().toISOString(), by: text(body.by, 60), text: words,
    on: back && typeof r.on === 'string' ? r.on.slice(0, 40) : readSummary(product, platform)?.written_at ?? '', k: keyOf(body.token) };
  writeThread(product, platform, { ...t, comments: [...t.comments, c].sort((a, b) => a.at.localeCompare(b.at)) });
  return c;
}
export function deleteComment(product: string, platform: string, id: string, token: unknown, local: boolean): Comment {
  ok(product, platform);
  const t = readThread(product, platform), c = t.comments.find(x => x.id === id);
  if (!c) throw new Error('That comment is already gone.');
  if (!local && !(goodToken(token) && c.k === keyOf(token))) throw new Error('Only the browser that wrote a comment, or the computer running the pages, can delete it.');
  writeThread(product, platform, { ...t, comments: t.comments.filter(x => x.id !== id) });
  return c;
}
/** A reader asks for a new summary: kept until one is saved, and listed by `summary.ts due`. */
export function askUpdate(product: string, platform: string, by: unknown) {
  ok(product, platform);
  const t = readThread(product, platform);
  writeThread(product, platform, { ...t, asked: { at: new Date().toISOString(), by: text(by, 60) } });
}
/** The marks that belong to the summary now shown, with each step they are on. */
export function stepMarks(product: string, platform: string) {
  const s = readSummary(product, platform), t = readThread(product, platform); if (!s) return [];
  const marks = t.marks_on === s.written_at ? t.marks ?? {} : {};
  const all = [...s.agentic.versions.flatMap(v => v.next.map(x => ({ scope: v.version, step: x }))), ...s.at.next.map(x => ({ scope: 'at', step: x }))];
  return all.map(x => ({ ...x, key: stepKey(x.scope, x.step), mark: marks[stepKey(x.scope, x.step)] })).filter(x => x.mark) as { scope: string; step: Step; key: string; mark: Mark }[];
}
/** A reader marks a step of the summary shown as done or not relevant (or takes the mark back): anyone who can open the
 *  pages, signed with their name. Information for the next summary; the summary itself is not changed. */
export function markStep(product: string, platform: string, key: unknown, mark: unknown, by: unknown) {
  ok(product, platform);
  const s = readSummary(product, platform); if (!s) throw new Error('There is no summary to mark yet.');
  const keys = new Set([...s.agentic.versions.flatMap(v => v.next.map(x => stepKey(v.version, x))), ...s.at.next.map(x => stepKey('at', x))]);
  if (typeof key !== 'string' || !keys.has(key)) throw new Error('That step is not in the summary now shown; reload the page.');
  if (mark !== 'done' && mark !== 'na' && mark !== '') throw new Error('A step is marked done, not relevant, or unmarked.');
  const t = readThread(product, platform), marks = t.marks_on === s.written_at ? { ...t.marks } : {};
  if (mark) marks[key] = { mark, by: text(by, 60), at: new Date().toISOString() }; else delete marks[key];
  writeThread(product, platform, { asked: t.asked, comments: t.comments, marks_on: s.written_at, marks });
}

/** What the page shows for one product and platform: the summary, whether today's facts still match it, the thread. */
export function summaryView(product: string, platform: string, products?: any[]) {
  const facts = summaryFacts(product, platform, products); if (!facts) return null;
  const s = readSummary(product, platform), t = readThread(product, platform), stale = !!s && isStale(s, facts);
  // each step carries its key and a reader's mark; each comment says whether the summary shown was written with it in
  // view (a summary from before 2026-12-07 has no list: then whatever is older than it)
  const marks = s && t.marks_on === s.written_at ? t.marks ?? {} : {}, keyed = (scope: string, list: Step[]) => list.map(x => { const key = stepKey(scope, x); return { ...x, key, ...(marks[key] ? { mark: marks[key] } : {}) }; });
  const read = (c: Comment) => !!s && (s.comments_read ? s.comments_read.includes(c.id) : c.at < s.written_at);
  return { facts, summary: s ? { written_at: s.written_at, by: s.by, agentic: { ...s.agentic, versions: s.agentic.versions.map(v => ({ ...v, next: keyed(v.version, v.next) })) }, at: { ...s.at, next: keyed('at', s.at.next) } } : null,
    stale, changes: stale ? changesSince(s!.facts, facts).slice(0, 40) : [],
    asked: t.asked, comments: t.comments.map(({ k, ...c }) => ({ ...c, read: read(c) })) };
}
/** Every product and platform with tables, for the Dashboard's data. */
export function allSummaries(products: any[] = listBoards()) {
  const out: Record<string, Record<string, NonNullable<ReturnType<typeof summaryView>>>> = {};
  for (const pr of products) for (const pl of PLATFORMS) { const v = summaryView(pr.id, pl, products); if (v) (out[pr.id] ??= {})[pl] = v; }
  return out;
}
/** Summaries to write: none yet, out of date, asked for by a reader, or commented on since it was written. */
export function dueSummaries(products: any[] = listBoards()) {
  return Object.entries(allSummaries(products)).flatMap(([product, byPlat]) => Object.entries(byPlat).map(([platform, v]) => {
    const newComments = v.comments.filter(c => !c.read).length;
    const why = [!v.summary ? 'not written yet' : '', v.stale ? `out of date (${v.changes.length} ${v.changes.length === 1 ? 'change' : 'changes'})` : '', v.asked ? `asked by ${v.asked.by || 'a reader'} ${v.asked.at.slice(0, 10)}` : '', v.summary && newComments ? `${newComments} new ${newComments === 1 ? 'comment' : 'comments'}` : ''].filter(Boolean);
    return { product, platform, why, ongoing: v.facts.versions.filter(x => x.ongoing).map(x => x.version) };
  })).filter(x => x.why.length);
}
