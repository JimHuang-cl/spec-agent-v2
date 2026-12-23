// Quality after release (user, 2026-12-11: every suggestion of the review 「PowerDirector Android Dashboard 加強建議」):
// what the Dashboard's 「Released versions」 tab shows for a product on one platform. One row per version of the
// roadmap, read from eCL's bugs and the saved crash readings:
//  - found before and after its GM (a bug counts for the version its title names, 「PDR-A 16.9.0 - …」; found after the
//    GM day is listed apart, see ESCAPED below), what users reported (the eCL project named 「[CS] …」, the forum),
//    the hotfixes that followed, and DRE, the defect removal efficiency: found before ÷ (found before + escaped).
//    A hotfix (user, 2026-12-14: "anything that's on the kanban is not a hotfix") is a later patch version of the
//    same minor that is NOT on the roadmap, seen in the crash readings or in HOTFIX_MIN_BUGS eBug titles; it is
//    listed under the roadmap version it followed (the newest one below it);
//  - the share of S1+S2 among its bugs, and of the bugs an agent found (「[AIFound]」, 「[AIAgent]」, 「[ATFound]」 in the
//    title) against the ones people found;
//  - crash-free users over the first 7 and 30 days from its launch (lib/crash.ts › releases);
//  - a light from the KPI thresholds (product.json › <platform> › kpi; DEFAULT_KPI where a product sets none): red
//    when a threshold is missed, amber when none is missed but one cannot be judged yet, green when all are met;
//  - why each escaped bug was missed (escapes.<platform>.json in the product's library folder, kept in git: a
//    person's or an agent's judgement, never worked out by the server).
// What escaped a release (user, 2026-12-16: "不只是 GM 後發的 bug"; each version sums up what leaked, from CS and
// what QA reproduced from the forum; VIP users' reports were a source of their own until 2026-12-18, below): a bug counts as escaped by where it came from, not only by its filing
// day. Its source is read where eCL shows it (the 「[CS] …」 project, a 「_CS:」 or [CS] title; a
// [Forum] title; else QA, when filed after the GM day) and a person corrects it on the page where eCL does not (a
// forum report has no mark of its own), or leaves a bug out (「Not an escape」), or adds one by its code. A customer's
// report escaped a release that was out when it was made (see ESCAPED). A QA bug filed after
// the GM day whose fix went into a build of that same version did not escape: it was fixed before the release.
// ESCAPED = ONE NUMBER (user, 2026-12-22: "count all, maybe it should just be one number?"): every bug found on a
// version after its GM, whoever found it (customer service, the forum, QA), in S1+S2 escaped, DRE and the KPI light.
// Who found it is a detail of the bug (`source`; `cs`, `forum`, `qa` count them), and for QA's own also the kind of
// work and the day most were filed, because one exploration batch can be most of a version's number. (For some hours
// that day only users' reports counted; the user chose the one number.) A customer's report is dated by its CS ticket number, not by the day QA filed the eBug: the numbers run
// company-wide, so a ticket is no newer than the earliest eBug carrying the same or a higher number (`csReported`);
// and it belongs to the version eCL says the customer was on (kept for the bugs of a [CS] project, `customerVersion`),
// else the one its title names or its build belongs to (`buildVersions`), where that was out by then, else the release
// out that day.
// Critical = S1 or S2. Each escaped bug also says where its fix went (user, 2026-12-16: fixed by a hotfix and fixed in
// a later version are listed apart): from eCL's 「Close to build」 (17.0.0.2612151 → 17.0.0; a version off the Kanban
// is a hotfix), else still open, else for a person to say.
// And the open bugs week by week for the last half year, rebuilt from each bug's create and close times: every bug
// open on that Monday, whatever its status was then (eCL keeps no status history), so it is not the eBug report's
// count and is drawn apart from it.
// The roadmap keeps a version's GM day, not its FCS day, and no hotfix record: both are said on the page.
// Read from eCL on request with this computer's token; kept on this computer only (~/.spec-agent-v2/quality/, never
// committed). Reading only: nothing is written to a ticket. Each platform is its own.
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { STATE_HOME } from './legacy-names.ts';
import { LIBRARY, PLATFORMS } from './library.ts';
import { eclQuery, eclSearch, isOpenStatus, token } from './ebug-status.ts';
import { crashFree, crashView } from './crash.ts';
import { eclProduct, versionOf } from './known-bugs.ts';

// (SPEC_AGENT_V2_QUALITY_DIR: another folder, for tests and a look at the page with sample rows)
const DIR = process.env.SPEC_AGENT_V2_QUALITY_DIR || join(STATE_HOME, 'quality');
const PAGE = 200, MAX_PAGES = 40, SPACING_MS = 300, FRESH_MS = 60_000;
/** How far back the bugs are read, and how many weeks the open-bug trend shows. */
export const SINCE_DAYS = 400, TREND_WEEKS = 26;
/** A version off the roadmap named by fewer eBug titles than this is taken for a typo, not a hotfix. */
export const HOTFIX_MIN_BUGS = 3;
/** Where an escaped bug came from: customer service, the forum (reproduced by QA), or QA itself after the GM. VIP is
 *  not a source (user, 2026-12-18: VIP is no longer part of CS, so the tab drops it too): a [VIP] / [VVIP] title tag
 *  says nothing here, the bug is read like any other, and an older mark of 「vip」 counts as not said. 'none' is a person's word that a listed bug is no escape: it stays listed and is in no figure. */
export const SOURCES = ['cs', 'forum', 'qa'] as const;
export type Source = typeof SOURCES[number];
/** Where an escaped bug's fix went: a hotfix of the version it escaped, a later version, or nowhere yet. */
export const FIXES = ['hotfix', 'later', 'open'] as const;
export type Fix = typeof FIXES[number];

export type QBug = { code: string; short: string; status: string; severity: number | null; version: string; created: string;
  /** the day it was closed; its create day when eCL gives a closed status and no close time; '' while open */
  closed: string; project: string; creator: string;
  /** found by an agent (title tag), a customer-service ticket (its project or its title), and whether it counts as a defect */
  ai: boolean; cs: boolean; real: boolean;
  /** taken from the forum (a title tag); the build it was found in and eCL's 「Close to build」
   *  (the build its fix went into, 「17.0.0.2612151」). Absent in a store read before 2026-12-16. */
  forum?: boolean; build?: string; fixed?: string;
  /** the version the customer was on, eCL's own 「Version」 of a bug in a 「[CS] …」 project; '' when it holds none,
   *  absent while not read (the bug search does not return it, so it is read once per bug: `customerVersion`) */
  seen?: string };
export type QStore = { at: number; ecl_product: string; since: string; complete: boolean; reached: string; bugs: QBug[]; error?: string };
export type Reason = 'case' | 'agent' | 'scope';
/** What a person (or an agent) said about one bug: why it was missed and the table that should have caught it, where
 *  it came from when eCL does not show it, where its fix went, and, for a bug added by hand, the version it escaped. */
/** What an agent wrote about what users reported on one version, with the bugs it was written from. */
export type Summary = { en: string; zh: string; codes: string[]; by: string; at: string };
export type Tag = { reason?: Reason; table: string; source?: Source | 'none'; fix?: Fix; version?: string; note?: string; by: string; at: string };
/** The KPI thresholds: S1+S2 bugs that may escape a release, whether crash-free users over the first 7 days must be
 *  no lower than the release before, and optional floors for DRE and for crash-free users (percent). */
export type Kpi = { escapes_s12_max: number; crash_not_below_previous: boolean; dre_min?: number; crash_free_min?: number };
/** The review's two examples (no severe escape; crash-free users no lower than the version before at the same days),
 *  used until the team sets its own in product.json. */
export const DEFAULT_KPI: Kpi = { escapes_s12_max: 0, crash_not_below_previous: true };

const idOk = (product: string, platform: string) => /^[a-z0-9-]+$/.test(product) && PLATFORMS.includes(platform);
const readJson = <T>(file: string, or: T): T => { try { return JSON.parse(readFileSync(file, 'utf8')); } catch { return or; } };
const storeFile = (product: string, platform: string, dir = DIR) => join(dir, `${product}.${platform}.json`);
const taipeiDay = (at = Date.now()) => new Date(at + 8 * 3_600_000).toISOString().slice(0, 10);
const pct = (a: number, b: number) => b ? Math.round(a / b * 1000) / 10 : null;
const NOT_A_DEFECT = /^(cancelled|canceled|nab|notreproducible|newfeature|proposenab)$/;
const AI_TAG = /\[(ai\s?found|ai\s?agent|at\s?found)\]/i;
// customer service files in its own project (「[CS] PowerDirector for Android」) or, where a product has none, in the
// version's project with a 「_CS:」 title; QA marks a customer's report it files itself with [CS],
// one taken from the forum with [Forum]. A tag that carries the ticket's number counts as well (user,
// 2026-12-18: 「PDR-A 17.0.0 - [AIFound][CS003194680] Auto Captions: …」): anything that opens with 「[CS」 and goes on
// with no letter ([CS], [CS003194680], [CS-123], [CS 123]; not [CSV] or [CSS]).
const CS_TITLE = /^\s*_?CS\s*[:：]|\[CS(?![A-Za-z])/i, FORUM_TAG = /\[(forum|u2u|community)\]/i;

export function toQBug(row: any): QBug | null {
  const code = String(row?.BugCode ?? '').toUpperCase(), status = String(row?.Status ?? ''), short = String(row?.ShortDescription ?? ''), sev = Number(row?.EbugSeverity);
  if (!code) return null;
  const created = String(row?.CreateTime ?? '').slice(0, 10), project = String(row?.TemplateName ?? '');
  return { code, short, status, severity: sev >= 1 && sev <= 4 ? sev : null, version: versionOf(short), created, closed: isOpenStatus(status) ? '' : String(row?.CloseTime ?? '').slice(0, 10) || created,
    project, creator: String(row?.Creator ?? ''), ai: AI_TAG.test(short), cs: /^\s*\[CS\]/i.test(project) || CS_TITLE.test(short), forum: FORUM_TAG.test(short),
    build: String(row?.Build ?? ''), fixed: String(row?.CloseToBuild ?? ''), real: row?.IsValid !== false && !NOT_A_DEFECT.test(status.replace(/\s+/g, '').toLowerCase()) };
}

export const qualityStore = (product: string, platform: string, dir = DIR): QStore | null => idOk(product, platform) && existsSync(storeFile(product, platform, dir)) ? readJson<QStore | null>(storeFile(product, platform, dir), null) : null;
const busy = new Map<string, Promise<QStore>>();
/** Read every bug of the product created in the last SINCE_DAYS from eCL, whatever its status. One read at a time per
 *  product and platform; one under a minute old is kept; an error keeps the earlier read and adds the error to it. */
export function refreshQuality(product: string, platform: string, opts: { search?: typeof eclSearch; today?: string; dir?: string; version?: typeof customerVersion } = {}): Promise<QStore> {
  const k = `${product}/${platform}`, was = opts.search ? null : qualityStore(product, platform);
  if (was && !was.error && Date.now() - was.at < FRESH_MS) return Promise.resolve(was);
  let run = busy.get(k);
  if (!run) { run = read(product, platform, opts).finally(() => busy.delete(k)); busy.set(k, run); }
  return run;
}
/** The app version on a bug's own form. In a customer-service project it is the version the customer was on; on QA's own
 *  bugs it is only the build QA tested, so those are not asked. The query takes one code at a time. */
export const customerVersion = async (code: string): Promise<string> => String((await eclQuery('TSR.SP.GetOldEbugData', [{ field: 'BugCode', term: { query: code } }], 1, 1, token(), 'BugCode', false))[0]?.Version ?? '').match(/\d+\.\d+\.\d+/)?.[0] ?? '';
/** Filed for the support team: a 「[CS] …」 project, or their 「_CS:」 title in another one. */
const csProject = (b: QBug) => /^\s*\[CS\]/i.test(b.project) || /^\s*_?CS\s*:/i.test(b.short);
async function read(product: string, platform: string, opts: { search?: typeof eclSearch; today?: string; dir?: string; version?: typeof customerVersion }): Promise<QStore> {
  const name = eclProduct(product, platform), search = opts.search ?? eclSearch, keep = !opts.search || !!opts.dir, dir = opts.dir ?? DIR;
  const since = new Date(Date.parse(`${opts.today ?? taipeiDay()}T00:00:00Z`) - SINCE_DAYS * 86_400_000).toISOString().slice(0, 10);
  const save = (s: QStore) => { if (keep) { mkdirSync(dir, { recursive: true }); writeFileSync(storeFile(product, platform, dir), JSON.stringify(s), { mode: 0o600 }); } return s; };
  try {
    if (!idOk(product, platform)) throw new Error('No such product or platform.');
    if (!name) throw new Error(`No eCL product name for ${product} ${platform} (library/${product}/product.json › ${platform} › ecl_product).`);
    if (!opts.search && !token()) throw new Error('No eCL token on this computer (ECL_TOKEN or ~/.ecl_token).');
    const seen = new Map<string, QBug>(); let reached = '', complete = false;
    for (let page = 1; page <= MAX_PAGES; page++) {
      const rows = await search([{ field: 'ProductName', match: { query: name } }, { field: 'CreateTime', range: { gte: since } }], page, PAGE);
      for (const row of rows) { if (String(row?.ProductName ?? '') !== name) continue; const b = toQBug(row); if (!b || seen.has(b.code)) continue; seen.set(b.code, b); if (b.created) reached = b.created; }
      if (rows.length < PAGE) { complete = true; break; }
      await new Promise(r => setTimeout(r, SPACING_MS));
    }
    // the version each customer was on: read once per bug and kept; one that fails is asked again at the next read
    const had = new Map((qualityStore(product, platform, dir)?.bugs ?? []).map(b => [b.code, b.seen])), ask = opts.version ?? (opts.search ? null : customerVersion), todo: QBug[] = [];
    for (const b of seen.values()) if (csProject(b)) { const v = had.get(b.code); if (v != null) b.seen = v; else todo.push(b); }
    if (ask) { let misses = 0; await Promise.all([0, 1, 2].map(async () => { for (let b = todo.shift(); b && misses < 5; b = todo.shift()) try { b.seen = await ask(b.code); } catch { misses++; } })); }
    return save({ at: Date.now(), ecl_product: name, since, complete, reached: complete ? since : reached || since, bugs: [...seen.values()] });
  } catch (e: any) { const was = qualityStore(product, platform, dir); return save({ ...(was ?? { at: 0, ecl_product: name, since, complete: false, reached: since, bugs: [] }), error: String(e?.message ?? e).slice(0, 200) }); }
}

// ---- why an escaped bug was missed: kept in the library, in git
const tagFile = (product: string, platform: string) => join(LIBRARY, product, `escapes.${platform}.json`);
export const REASONS: Reason[] = ['case', 'agent', 'scope'];
export function readTags(product: string, platform: string): Record<string, Tag> {
  const tags: Record<string, Tag> = idOk(product, platform) ? readJson<any>(tagFile(product, platform), {})?.tags ?? {} : {};
  // a source that is no longer one (「vip」, until 2026-12-18) is read as not said: eCL's reading stands
  for (const t of Object.values(tags)) if (t.source && t.source !== 'none' && !SOURCES.includes(t.source)) delete t.source;
  return tags;
}
/** Whether a user reported it: what the written summaries are about. */
const byUser = (e: { source: string }): boolean => e.source === 'cs' || e.source === 'forum';
/** The written summary of what escaped each version (an agent's, `scripts/quality.ts … summarize`). */
export const readSummaries = (product: string, platform: string): Record<string, Summary> => idOk(product, platform) ? readJson<any>(tagFile(product, platform), {})?.summaries ?? {} : {};
const NOTE = 'What was said about each bug that escaped a release: why it was missed (case: no case covered it; agent: a case covered it and the run missed it; scope: outside what the table tests) and the table that should have caught it; where it came from when eCL does not show it (source: cs, forum, qa = found by QA after the GM, or none = not an escape); where its fix went (fix: hotfix, later, open); and, for a bug added by hand, the version it escaped. summaries: what users reported on each version, written by an agent from the bugs in codes. Set on the Dashboard\'s Released versions tab or with scripts/quality.ts.';
const writeSaid = (product: string, platform: string, tags: Record<string, Tag>, summaries: Record<string, Summary>) => writeFileSync(tagFile(product, platform),
  `${JSON.stringify({ _note: NOTE, ...(Object.keys(summaries).length ? { summaries } : {}), tags: Object.fromEntries(Object.entries(tags).sort()) }, null, 2)}\n`);
/** Save the written summaries of some versions; the others stay. Each is stamped with the bugs users reported on that
 *  version now, so the page can say when newer ones came in since. */
export function saveSummaries(product: string, platform: string, given: Record<string, { en: string; zh: string }>, by: string, now = new Date()): string[] {
  const rows = new Map(qualityView(product, platform).rows.map(r => [r.version, r])), all = { ...readSummaries(product, platform) };
  for (const [version, t] of Object.entries(given)) {
    const row = rows.get(version); if (!row?.released) throw new Error(`${version} is not a released version on the ${platform} roadmap.`);
    const en = String(t?.en ?? '').trim(), zh = String(t?.zh ?? '').trim(); if (!en || !zh || en.length > 700 || zh.length > 700) throw new Error(`${version}: a summary needs "en" and "zh", at most 700 characters each.`);
    all[version] = { en, zh, codes: row.escapes.filter(byUser).map(e => e.code).sort(), by: by.slice(0, 60), at: now.toISOString() };
  }
  writeSaid(product, platform, readTags(product, platform), all); return Object.keys(given);
}
/** The roadmap's versions of a product on one platform, oldest GM first. */
export function roadmapOf(product: string, platform: string): { version: string; gm: string }[] {
  return (readJson<any>(join(LIBRARY, product, 'releases.json'), {})?.releases ?? []).filter((r: any) => r?.platform === platform && r.version && typeof r.gm === 'string').map((r: any) => ({ version: String(r.version), gm: r.gm }))
    .sort((a: any, b: any) => a.gm.localeCompare(b.gm) || verKey(a.version).localeCompare(verKey(b.version)));
}
const isVersion = (v: string) => /^\d+\.\d+\.\d+$/.test(v);
/** The roadmap version a hotfix followed, or '' when the version is no hotfix (user, 2026-12-14 and 2026-12-16: a
 *  version on the Kanban is a planned release, one that is not on it is a hotfix): the newest roadmap version below
 *  it. A version older than everything on the roadmap is from before the roadmap's reach, not a hotfix. */
export const hotfixBase = (version: string, rels: { version: string }[]): string => !isVersion(version) || rels.some(r => r.version === version) ? ''
  : rels.filter(r => verKey(r.version) < verKey(version)).sort((a, b) => verKey(b.version).localeCompare(verKey(a.version)))[0]?.version ?? '';
/** A crash reading with each version that is a hotfix marked with the roadmap version it followed (`hotfix_of`). */
export function markHotfixes<C extends { rows: { version: string }[]; releases?: { version: string }[] } | null>(product: string, platform: string, crash: C): C {
  if (!crash) return crash; const rels = roadmapOf(product, platform), mark = <R extends { version: string }>(r: R) => { const base = hotfixBase(r.version, rels); return base ? { ...r, hotfix_of: base } : r; };
  return { ...crash, rows: crash.rows.map(mark), ...(crash.releases ? { releases: crash.releases.map(mark) } : {}) };
}
/** Set or change what is said about one bug. Only the fields given change; an empty one is cleared, `clear` clears
 *  them all, and a tag with nothing left is removed. `version` (the roadmap version it escaped) adds a bug the page
 *  does not list by itself. */
export function setTag(product: string, platform: string, code: string, tag: { reason?: string; table?: string; source?: string; fix?: string; version?: string; note?: string; clear?: boolean; by: string }, now = new Date()): Record<string, Tag> {
  if (!idOk(product, platform) || !existsSync(join(LIBRARY, product, 'product.json'))) throw new Error(`No such product or platform: ${product} ${platform}`);
  if (!/^[A-Z0-9-]{6,40}$/i.test(code)) throw new Error('Not an eBug code.');
  if (tag.reason && !REASONS.includes(tag.reason as Reason)) throw new Error(`The reason is one of ${REASONS.join(', ')} (case: no case covered it; agent: a case covered it and the run missed it; scope: outside what the table tests), or empty to clear it.`);
  if (tag.source && tag.source !== 'none' && !SOURCES.includes(tag.source as Source)) throw new Error(`The source is one of ${SOURCES.join(', ')} (cs: customer service; forum: seen on the forum and reproduced by QA; qa: found by QA after the GM), none (not an escape), or empty for what eCL shows.`);
  if (tag.fix && !FIXES.includes(tag.fix as Fix)) throw new Error(`The fix is one of ${FIXES.join(', ')} (hotfix: fixed by a hotfix; later: fixed in a later version; open: not fixed yet), or empty for what eCL shows.`);
  if (tag.version && !roadmapOf(product, platform).some(r => r.version === tag.version)) throw new Error(`${tag.version} is not a version on the ${platform} roadmap.`);
  const table = tag.table == null ? undefined : String(tag.table).trim();
  if (table && !tablesOf(product, platform).includes(table)) throw new Error(`No table ${table} on ${platform}.`);
  const tags = readTags(product, platform); code = code.toUpperCase();
  const was: Partial<Tag> = tag.clear ? {} : tags[code] ?? {}, pick = <T>(given: T | undefined, old: T | undefined) => given === undefined ? old : given || undefined;
  const reason = pick(tag.reason as Reason | undefined, was.reason), source = pick(tag.source as Tag['source'], was.source), fix = pick(tag.fix as Fix | undefined, was.fix), version = pick(tag.version, was.version), note = pick(tag.note?.trim().slice(0, 300), was.note);
  // the table belongs to the reason: with no reason it is dropped
  const tbl = reason ? (table ?? was.table ?? '') : '';
  if (!reason && !source && !fix && !version) delete tags[code];
  else tags[code] = { ...(reason ? { reason } : {}), table: tbl, ...(source ? { source } : {}), ...(fix ? { fix } : {}), ...(version ? { version } : {}), ...(note ? { note } : {}), by: String(tag.by || 'someone').slice(0, 60), at: now.toISOString() };
  writeSaid(product, platform, tags, readSummaries(product, platform));
  return tags;
}
/** The product's features with a table on the platform, as <product>/<feature>. */
export function tablesOf(product: string, platform: string): string[] {
  try { return readdirSync(join(LIBRARY, product), { withFileTypes: true }).filter(d => d.isDirectory() && existsSync(join(LIBRARY, product, d.name, platform, 'cases.csv'))).map(d => `${product}/${d.name}`).sort(); } catch { return []; }
}
/** The table a bug's title most plainly names (the feature's words in the title), or ''. A hint for the person tagging it. */
export function suggestTable(short: string, tables: string[]): string {
  const t = short.toLowerCase().replace(/[^a-z0-9]+/g, ' ');
  const scored = tables.map(id => { const words = id.split('/')[1].split('-').filter(w => w.length > 2 && !['and', 'the', 'new', 'for'].includes(w)); return { id, hit: words.filter(w => t.includes(w)).length, of: words.length }; })
    .filter(s => s.of && s.hit / s.of >= 0.6 && s.hit >= Math.min(2, s.of)).sort((a, b) => b.hit - a.hit || a.of - b.of);
  return scored[0]?.id ?? '';
}

const kpiOf = (product: string, platform: string): { kpi: Kpi; set: boolean } => { const k = readJson<any>(join(LIBRARY, product, 'product.json'), {})?.[platform]?.kpi;
  return k && typeof k === 'object' ? { kpi: { ...DEFAULT_KPI, ...Object.fromEntries(Object.entries(k).filter(([n, v]) => ['escapes_s12_max', 'dre_min', 'crash_free_min'].includes(n) ? Number.isFinite(v) : n === 'crash_not_below_previous' && typeof v === 'boolean')) } as Kpi, set: true } : { kpi: DEFAULT_KPI, set: false }; };
const verKey = (v: string) => v.split('.').map(n => n.padStart(6, '0')).join('.');

// ---- which version a build belongs to, and when a customer's ticket was opened
const bare = (b: string | undefined) => (b ?? '').trim().match(/^v?(\d{5,})(?:\(\d+\))?$/)?.[1] ?? '';
/** build number → app version: from eCL's own pairs (「Close to build」 17.0.0.2612151, 20.17.0_v2609301242) first, else the
 *  version most titles of QA's bugs on that build name (two at least, 60% of them). */
export function buildVersions(bugs: QBug[]): Map<string, string> {
  const pairs = new Map<string, Map<string, number>>(), titles = new Map<string, Map<string, number>>();
  const add = (m: typeof pairs, b: string, v: string) => { const o = m.get(b) ?? new Map<string, number>(); o.set(v, (o.get(v) ?? 0) + 1); m.set(b, o); };
  for (const b of bugs) { const p = (b.fixed ?? '').trim().match(/^(\d+\.\d+\.\d+)[._ ]+v?(\d{5,})$/); if (p) add(pairs, p[2], p[1]);
    if (!b.cs && isVersion(b.version) && bare(b.build)) add(titles, bare(b.build), b.version); }
  const top = (o: Map<string, number>, min: number) => { const e = [...o].sort((a, b) => b[1] - a[1]), n = e.reduce((s, x) => s + x[1], 0); return n >= min && e[0][1] / n >= 0.6 ? e[0][0] : ''; };
  const out = new Map<string, string>();
  for (const [b, o] of titles) { const v = top(o, 2); if (v) out.set(b, v); }
  for (const [b, o] of pairs) { const v = top(o, 1); if (v) out.set(b, v); }
  return out;
}
/** A title's customer-service ticket number, 0 when it has none. */
export const csNumber = (short: string): number => Number(short.match(/CS[\s-]?0*(\d{6,9})/i)?.[1] ?? 0);
/** The latest day each CS ticket can have been opened. Ticket numbers rise with time across every product, so a ticket is
 *  no newer than the earliest eBug that carries the same or a higher number. A number that more than ten lower ones
 *  were filed after is a typing mistake and dates nothing. */
export function csReported(bugs: { short: string; created: string }[]): (number: number) => string {
  const at = bugs.map(b => ({ n: csNumber(b.short), day: b.created })).filter(x => x.n && x.day);
  const good = at.filter(x => at.filter(y => y.n < x.n && y.day > x.day).length <= 10);
  return n => good.reduce((m, x) => x.n >= n && (!m || x.day < m) ? x.day : m, '');
}
// every product's bugs kept in the folder: the CS numbers are company-wide, so each product helps to date the others'
const everyStore = (dir = DIR): QBug[] => { try { return readdirSync(dir).filter(f => /^[a-z0-9-]+\.[a-z]+\.json$/.test(f)).flatMap(f => storeOf(join(dir, f))?.bugs ?? []); } catch { return []; } };
const kept = new Map<string, { key: string; store: QStore | null }>();
const storeOf = (file: string): QStore | null => { let key = ''; try { const st = statSync(file); key = `${st.mtimeMs}|${st.size}`; } catch { return null; }
  const was = kept.get(file); if (was?.key === key) return was.store; const store = readJson<QStore | null>(file, null); kept.set(file, { key, store }); return store; };
/** What kind of work a bug QA filed after a GM came from: an exploration batch, server content, or anything else. */
const kindOf = (b: QBug | null): 'explore' | 'content' | 'other' => /AIFound|daily/i.test(b?.project ?? '') ? 'explore' : /content from CMS/i.test(b?.project ?? '') ? 'content' : 'other';

/** What the 「Released versions」 tab shows. */
export function qualityView(product: string, platform: string, opts: { dir?: string; crashDir?: string; now?: number } = {}) {
  const store = qualityStore(product, platform, opts.dir), now = opts.now ?? Date.now(), today = taipeiDay(now);
  const { kpi, set } = kpiOf(product, platform), tags = readTags(product, platform), tables = tablesOf(product, platform);
  const rels = roadmapOf(product, platform), gmOf = new Map(rels.map(r => [r.version, r.gm]));
  const shown = [...rels.filter(r => r.gm < today), ...rels.filter(r => r.gm >= today).slice(0, 1)];
  const every = store?.bugs ?? [], bugs = every.filter(b => b.real), crash = crashView(product, platform, opts.crashDir, now);
  const autoSource = (b: QBug): Source => b.cs ? 'cs' : b.forum ? 'forum' : 'qa';
  // hotfixes: versions off the roadmap (a version on the Kanban is a planned release), seen by users or named by eBugs
  const titled = new Map<string, number>(); for (const b of bugs) if (b.version && autoSource(b) === 'qa') titled.set(b.version, (titled.get(b.version) ?? 0) + 1);
  const offRoadmap = [...new Set([...(crash?.rows ?? []).map(r => r.version), ...(crash?.releases ?? []).map(r => r.version), ...[...titled].filter(([, n]) => n >= HOTFIX_MIN_BUGS).map(([v]) => v)])].filter(v => hotfixBase(v, rels));
  // the release that was out on a day: the newest GM before it (the lowest version, where two share a GM day)
  const outOn = (day: string) => { const out = rels.filter(r => r.gm < day && r.gm < today), gm = out.at(-1)?.gm; return out.find(r => r.gm === gm)?.version ?? ''; };
  // the version a bug's fix went into, from eCL's 「Close to build」 (「17.0.0.2612151」)
  // or a build number alone, matched to its version
  const builds = buildVersions(every), fixedIn = (b: QBug) => (b.fixed ?? '').trim().match(/^(\d+\.\d+\.\d+)/)?.[1] ?? builds.get(bare(b.fixed)) ?? '';
  const byNumber = csReported(everyStore(opts.dir));
  /** the day a customer's report existed by: its ticket's day where that is earlier than the eBug's */
  const reportedBy = (b: QBug) => { const n = csNumber(b.short), d = n ? byNumber(n) : ''; return d && d < b.created ? d : b.created; };
  // which release each bug escaped, if any. A person's word comes first (a version given by hand; 「Not an escape」
  // keeps it listed where it was). A customer's report escaped the version eCL says the customer was on (a
  // hotfix counts for the version it followed; one older than the roadmap is on no row), else the version its title
  // names or its build belongs to, where that was out by the day it was reported, else the newest one out then. A QA bug escaped the version its title names when it was filed after that GM day, unless its fix
  // went into a build of that same version (fixed before the release).
  const escapedFrom = (b: QBug, source: Source): string => {
    if (source !== 'qa' && b.seen) { const v = gmOf.has(b.seen) ? b.seen : hotfixBase(b.seen, rels); if (v ? gmOf.get(v)! < today : verKey(b.seen) < verKey(rels[0]?.version ?? '')) return v; }
    if (source !== 'qa') { const day = reportedBy(b), out = (v: string) => { const base = gmOf.has(v) ? v : hotfixBase(v, rels); return base && gmOf.get(base)! < day && gmOf.get(base)! < today ? base : ''; };
      return out(b.version) || out(builds.get(bare(b.build)) ?? '') || outOn(day); }
    const gm = gmOf.get(b.version); if (!gm || gm >= today || b.created <= gm) return '';
    const fv = fixedIn(b); return fv && verKey(fv) <= verKey(b.version) ? '' : b.version;
  };
  type Esc = { bug: QBug | null; code: string; source: Source | 'none'; source_auto: Source | ''; tag: Tag | null };
  const byVersion = new Map<string, Esc[]>(), escaped = new Set<string>(), put = (v: string, e: Esc) => { byVersion.set(v, [...(byVersion.get(v) ?? []), e]); escaped.add(e.code); };
  for (const b of bugs) { const tag = tags[b.code] ?? null, auto = autoSource(b), source = tag?.source ?? auto;
    const v = tag?.version || escapedFrom(b, source === 'none' ? auto : source); if (v) put(v, { bug: b, code: b.code, source, source_auto: auto, tag }); }
  // added by hand: a bug the rules above do not list (rejected in eCL, older than the read, or another product's)
  for (const [code, tag] of Object.entries(tags)) if (tag.version && !escaped.has(code)) { const b = every.find(x => x.code === code) ?? null; put(tag.version, { bug: b, code, source: tag.source ?? (b ? autoSource(b) : 'qa'), source_auto: b ? autoSource(b) : '', tag }); }
  // one customer report filed twice (the same title but for its ticket number) counts once: the one with the number stays
  const bareTitle = (b: QBug) => b.short.replace(/CS[\s-]?\d{6,9}/gi, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim().toLowerCase();
  for (const [v, list] of byVersion) { const seen = new Set<string>();
    byVersion.set(v, [...list].sort((x, y) => Number(!!y.tag) - Number(!!x.tag) || Number(!!csNumber(y.bug?.short ?? '')) - Number(!!csNumber(x.bug?.short ?? ''))).filter(e => {
      if (!e.bug || (e.source !== 'cs' && e.source !== 'forum') || e.tag) return true; const t = bareTitle(e.bug); if (seen.has(t)) return false; seen.add(t); return true; })); }
  const said = readSummaries(product, platform);
  // crash-free users over the first n days from launch: the days' users with no crash ÷ the days' users
  const window = (version: string, n: number) => { const days = crash?.releases.find(r => r.version === version)?.days ?? []; if (!days.length || Math.max(...days.map(d => d.n)) < n - 1) return null;
    const w = days.filter(d => d.n < n), users = w.reduce((s, d) => s + (d.users ?? 0), 0), hit = w.reduce((s, d) => s + (d.affected_users ?? 0), 0); return crashFree({ users, affected_users: hit }) ?? null; };
  const rows = shown.map(r => {
    const released = r.gm < today, crit = (b: { severity: number | null }) => (b.severity ?? 9) <= 2;
    // where the fix went: a person's word, else eCL's 「Close to build」 (a version off the roadmap is a hotfix), else open
    const fixOf = (e: Esc): { fix: Fix | ''; fix_version: string; fix_auto: boolean } => { const fv = e.bug ? fixedIn(e.bug) : '', auto: Fix | '' = fv ? (hotfixBase(fv, rels) ? 'hotfix' : verKey(fv) > verKey(r.version) ? 'later' : '') : e.bug && !e.bug.closed ? 'open' : '';
      return e.tag?.fix ? { fix: e.tag.fix, fix_version: e.tag.fix === auto ? fv : '', fix_auto: false } : { fix: auto, fix_version: auto && auto !== 'open' ? fv : '', fix_auto: !!auto }; };
    const list = (released ? byVersion.get(r.version) ?? [] : []).map(e => ({ code: e.code, short: e.bug?.short ?? '', status: e.bug?.status ?? '', severity: e.bug?.severity ?? null, created: e.bug?.created ?? '', cs: e.source === 'cs', ai: !!e.bug?.ai, open: e.bug ? !e.bug.closed : false,
      source: e.source, source_auto: e.source_auto, counted: e.source !== 'none', reported: e.bug && e.source !== 'qa' && reportedBy(e.bug) < e.bug.created ? reportedBy(e.bug) : '', kind: kindOf(e.bug), added: !!e.tag?.version, missing: !e.bug, ...fixOf(e), suggest: e.bug ? suggestTable(e.bug.short, tables) : '', tag: e.tag }))
      .sort((a, b) => Number(b.counted) - Number(a.counted) || (a.severity ?? 9) - (b.severity ?? 9) || b.created.localeCompare(a.created));
    const escapes = list.filter(e => e.counted), own = list.filter(e => e.source === 'qa'), n = (src: Source) => list.filter(e => e.source === src).length;
    // found before its release: QA's bugs of this version that did not escape it
    const finds = bugs.filter(b => b.version === r.version && autoSource(b) === 'qa' && !escaped.has(b.code));
    const hard = escapes.filter(crit), fixed = (f: Fix | '') => hard.filter(e => e.fix === f).length;
    const all = [...finds, ...escapes], days = new Map<string, number>(); for (const e of own) if (e.created) days.set(e.created, (days.get(e.created) ?? 0) + 1);
    const busy = [...days].sort((a, b) => b[1] - a[1])[0], sum = said[r.version];
    return { version: r.version, gm: r.gm, released, found: all.length, before: finds.length, qa: own.length, qa_kinds: { explore: own.filter(e => e.kind === 'explore').length, content: own.filter(e => e.kind === 'content').length, other: own.filter(e => e.kind === 'other').length },
      // the day most of them were filed, when that is most of them: one batch, not a stream of findings
      qa_batch: busy && busy[1] >= 5 && busy[1] / own.length >= 0.5 ? { day: busy[0], n: busy[1] } : null,
      summary: sum ? { en: sum.en, zh: sum.zh, by: sum.by, at: sum.at, newer: escapes.filter(e => byUser(e) && !sum.codes.includes(e.code)).length } : null, cs: n('cs'), forum: n('forum'), escaped: escapes.length, escapes_s12: escapes.filter(crit).length,
      // the critical (S1+S2) ones, by where their fix went
      crit_hotfix: fixed('hotfix'), crit_later: fixed('later'), crit_open: fixed('open'), crit_unsaid: fixed(''),
      hotfixes: offRoadmap.filter(v => hotfixBase(v, rels) === r.version).sort((a, b) => verKey(a).localeCompare(verKey(b))),
      // nothing found before its GM under its number: no share to work out
      dre: released && finds.length ? pct(finds.length, finds.length + escapes.length) : null, s12_share: pct(all.filter(crit).length, all.length), ai_share: pct(all.filter(b => b.ai).length, all.length),
      d7: window(r.version, 7), d30: window(r.version, 30), escapes: list };
  });
  // the light of each released version: every threshold met, missed, or not yet to be judged
  const lit = rows.map((r, i) => { if (!r.released) return { ...r, light: 'none' as const, checks: [] as { kpi: string; met: boolean | null; value: number | null; limit: number | null }[] };
    const prev = rows.slice(0, i).reverse().find(x => x.released && x.d7 != null), checks: { kpi: string; met: boolean | null; value: number | null; limit: number | null }[] = [
      { kpi: 'escapes_s12', met: store ? r.escapes_s12 <= kpi.escapes_s12_max : null, value: store ? r.escapes_s12 : null, limit: kpi.escapes_s12_max },
      ...(kpi.crash_not_below_previous ? [{ kpi: 'crash_vs_previous', met: r.d7 != null && prev?.d7 != null ? r.d7 >= prev.d7 : null, value: r.d7, limit: prev?.d7 ?? null }] : []),
      ...(kpi.dre_min != null ? [{ kpi: 'dre', met: r.dre != null ? r.dre >= kpi.dre_min : null, value: r.dre, limit: kpi.dre_min }] : []),
      ...(kpi.crash_free_min != null ? [{ kpi: 'crash_free', met: r.d7 != null ? r.d7 >= kpi.crash_free_min : null, value: r.d7, limit: kpi.crash_free_min }] : [])];
    return { ...r, checks, light: checks.some(c => c.met === false) ? 'red' as const : checks.some(c => c.met == null) ? 'amber' as const : 'green' as const }; });
  // the open bugs on each of the last Mondays, by create and close time
  const monday = (d: string) => { const t = new Date(`${d}T00:00:00Z`); return new Date(t.getTime() - ((t.getUTCDay() + 6) % 7) * 86_400_000).toISOString().slice(0, 10); };
  const last = monday(today), trend = store ? Array.from({ length: TREND_WEEKS }, (_, i) => new Date(Date.parse(`${last}T00:00:00Z`) - (TREND_WEEKS - 1 - i) * 7 * 86_400_000).toISOString().slice(0, 10)).filter(d => d >= store.reached)
    .map(d => { const open = bugs.filter(b => !/^\s*\[CS\]/i.test(b.project) && b.created <= d && (!b.closed || b.closed > d)); return { monday: d, open: open.length, s12: open.filter(b => (b.severity ?? 9) <= 2).length }; }) : [];
  return { product, platform, ecl_product: eclProduct(product, platform), read: store ? { at: store.at, since: store.since, complete: store.complete, reached: store.reached, bugs: store.bugs.length, ...(store.error ? { error: store.error } : {}) } : null,
    kpi, kpi_set: set, rows: lit.reverse(), trend, tables, versions: rels.filter(r => r.gm < today).map(r => r.version).reverse(), has_fix_builds: every.some(b => b.fixed != null), crash_source: crash?.source ?? '' };
}
