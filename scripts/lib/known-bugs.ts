// Known bugs (user, 2026-12-10/11): the eBug report of a product on one platform for the Dashboard's 「Crashes &
// known bugs」 tab, counted and laid out as the team's weekly eBug report is (CLeBugReporter and its settings, given
// 2026-12-10; a report page of it, given 2026-12-11: "dashboard's ebug report should be similar to this").
//  - current version: the next GM on the roadmap (library/<product>/releases.json, the first whose GM is today or
//    later); its project is the eCL project of the product (product.json › <platform> › ecl_product) whose name
//    carries that version (「Generic v17.0」 for 17.0.0; the report's 「current: 17.0」);
//  - which projects: the team's list where the product has it (product.json › <platform> › ecl_projects, template id
//    → name and the version's start day, copied from the team's configuration); else, inferred from the report page,
//    every project named like the current one (「Generic v…」) of the current major version and the one before, and
//    the current version's start is the day
//    after the last GM of a version outside its project. An inferred list says so in the reading;
//  - open, as the report counts it: valid, severity S1 to S4, and waiting for RD (NewCreated, Resume) or RD working
//    (Assigned, Investigating, Fail, Need Rework), or proposed to postpone (Propose Postpone, QA Propose Postpone),
//    which the report lists apart. A status in no set (fixed and waiting for QA, proposed won't fix…) is in no count;
//  - the report's four groups: Current (in the current version's project), Others (the other projects), and each
//    one's postponed. A bug that is new in the current version is in none of them: in the current project, one
//    filed since the version's start or not moved in from another project; in another project, one filed since that
//    start, not moved in, in a project not older than the current one, and found in that project's own version. A
//    bug whose move could not be read is kept (better an extra bug than a hidden one). The new ones are kept beside
//    the list (「new」) and counted apart, never in a figure;
//  - one point a week, taken on Monday at 08:00 Taipei as the report runs (user, 2026-12-11: "the script snapshots the
//    data every monday morning at 8am (so no need for refresh button), and the data should be the same day as the
//    dot"): the pages server takes it (a server that was off takes it when it next runs, and the point sits on the day
//    it was read). As the report keeps one entry per ISO week (「2026W50」: total, s1_s2, s1_s2_rd, s3_s4,
//    long_open), each read writes the week's point and, beside it, the list as it stood then (the snapshot). A second
//    read in the same week replaces both; an earlier week's stay as they were. The team's own weekly history can be
//    taken in (`importWeekly`): figures only, for the weeks no read made a point. The report's forecast (a straight
//    line from start_s1_s2 to final_s1_s2 over `weeks` weeks from `start_day`) is product.json › <platform> ›
//    ecl_report.
// Read from eCL on request with this computer's token (lib/ebug-status.ts). Kept on this computer only
// (~/.spec-agent-v2/known-bugs/, never committed): the token reads every ticket with no permission filter.
// Reading only: nothing is written to a ticket (AGENTS.md, No comments on existing eBugs).
// Each platform is its own: its own eCL product, version and project, its own readings.
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { STATE_HOME } from './legacy-names.ts';
import { LIBRARY, PLATFORMS } from './library.ts';
import { eclOldStatusLog, eclQuery, eclSearch, token } from './ebug-status.ts';

// (SPEC_AGENT_V2_KNOWN_DIR: another folder, for tests and a look at the page with sample points)
const DIR = process.env.SPEC_AGENT_V2_KNOWN_DIR || join(STATE_HOME, 'known-bugs');
const PAGE = 200, MAX_PAGES = 30, SPACING_MS = 300, FRESH_MS = 60_000, BATCH = 40;
export const LONG_OPEN_DAYS = 90;

export type Group = 'new' | 'rd' | 'postpone';
/** The report's group of a bug: Current, Others, each one's postponed, or new in the current version (in no figure). */
export type Where = 'cur' | 'oth' | 'curp' | 'othp' | 'new';
export type KnownBug = { code: string; status: string; group: Group; severity: number; priority: number | null; version: string; short: string; build: string; created: string; belong: string; tr: string; project: string; rd: string; creator: string; where: Where };
/** The report's weekly figures (postponed ones included in each, as its 「combined」 does). */
export type Figures = { total: number; s1_s2: number; s1_s2_rd: number; s3_s4: number; long_open: number; postpone: number };
/** The version the bugs are of: the next GM on the roadmap, its GM day, and the eBug project found for it ('' when none). */
export type Current = { name: string; gm: string; project: string;
  /** the day the version's cycle began (bugs filed from then on are new in it), and whether the project list and that day were inferred */
  start: string; inferred: boolean };
/** One week's point: when it was read and what the list held then. */
export type Point = { week: string; monday: string; at: number;
  /** the Taipei day the list was read: where the point sits on the chart, so a dot and its data are of the same day (the week's Monday for a week taken from the team's history) */
  day: string; figures: Figures; current: Current;
  /** bugs new in the current version (in no figure), and kept ones whose move could not be read */
  fresh: number; unjudged: number;
  /** taken from the team's own weekly history: figures only, no list */
  imported?: boolean;
  /** false when the page limit stopped the read at tickets created on `reached` */
  complete: boolean; reached: string };
export type Report = { start_s1_s2: number; final_s1_s2: number; weeks: number; start_day: string };
export type KnownReading = Omit<Point, 'figures'> & { ecl_product: string;
  /** every week's point, oldest first, and the report's forecast (null when the product has none) */
  points: Point[]; report: Report | null;
  /** the list of the week asked for (the newest by default) */
  bugs: KnownBug[]; error?: string };

/** The ISO week of a day (YYYY-MM-DD) as the report names it (「2026W50」), and that week's Monday. */
export function weekOf(day: string): { week: string; monday: string } {
  const d = new Date(`${day}T00:00:00Z`), dow = (d.getUTCDay() + 6) % 7, monday = new Date(d.getTime() - dow * 86_400_000), thu = new Date(monday.getTime() + 3 * 86_400_000);
  const first = new Date(Date.UTC(thu.getUTCFullYear(), 0, 4)), w1 = first.getTime() - ((first.getUTCDay() + 6) % 7) * 86_400_000;
  return { week: `${thu.getUTCFullYear()}W${String(1 + Math.round((monday.getTime() - w1) / (7 * 86_400_000))).padStart(2, '0')}`, monday: monday.toISOString().slice(0, 10) };
}
const taipeiDay = (at = Date.now()) => new Date(at + 8 * 3_600_000).toISOString().slice(0, 10);

const norm = (status: string) => status.replace(/[+'\s]/g, '').toLowerCase();
const SETS: [Group, string[]][] = [
  ['new', ['NewCreated', 'Resume']],
  ['rd', ['Assigned', 'Investigating', 'Fail', 'Need Rework']],
  ['postpone', ['Propose Postpone', 'QA Propose Postpone']],
];
const BY_STATUS = new Map(SETS.flatMap(([g, list]) => list.map(s => [norm(s), g] as [string, Group])));
/** The report's status set a status is in, or null when it is in none (not counted as open). */
export const groupOf = (status: string): Group | null => BY_STATUS.get(norm(status)) ?? null;
// eCL stores some statuses with a space and some without: ask for both spellings
const ASKED = [...new Set(SETS.flatMap(([, list]) => list.flatMap(s => [s, s.replace(/\s+/g, '')])))];
/** The app version a Short Description names (「PDR-A 17.0.0 - …」), else ''. */
export const versionOf = (short: string) => short.match(/^\s*[\w-]+\s+v?(\d+(?:\.\d+){1,3})\b/)?.[1] ?? '';
/** 「PHD_Android_Generic 20.19」 → 「20.19」; '' when the name has no version number. */
export const versionInName = (name: string) => name.match(/\d+(?:\.\d+)+/)?.[0] ?? '';
/** True when a project's name carries the app version: 「Generic v17.0」 is 17.0.0's and 17.0.5's, not 17.1.0's. */
export function isOlderVersion(version: string, than: string): boolean {
  if (!version || !than) return false;
  const a = version.split('.').map(Number), b = than.split('.').map(Number);
  for (let i = 0; i < Math.max(a.length, b.length); i++) if ((a[i] ?? 0) !== (b[i] ?? 0)) return (a[i] ?? 0) < (b[i] ?? 0);
  return false;
}

/** The Monday of an ISO week as the report names it (「2026W50」 → 2026-12-07). */
export function mondayOfWeek(week: string): string {
  const y = +week.slice(0, 4), jan4 = Date.UTC(y, 0, 4), w1 = jan4 - ((new Date(jan4).getUTCDay() + 6) % 7) * 86_400_000;
  return new Date(w1 + (+week.slice(5) - 1) * 7 * 86_400_000).toISOString().slice(0, 10);
}
export const projectOf = (name: string, version: string) => { const v = versionInName(name); return !!v && (version === v || version.startsWith(`${v}.`)); };

const idOk = (product: string, platform: string) => /^[a-z0-9-]+$/.test(product) && PLATFORMS.includes(platform);
const readJson = <T>(file: string, or: T): T => { try { return JSON.parse(readFileSync(file, 'utf8')); } catch { return or; } };
const platformJson = (product: string, platform: string): any => idOk(product, platform) ? readJson<any>(join(LIBRARY, product, 'product.json'), {})?.[platform] ?? {} : {};
export const eclProduct = (product: string, platform: string): string => String(platformJson(product, platform).ecl_product ?? '');
/** The report's forecast settings, or null when the product has none. */
export function eclReport(product: string, platform: string): Report | null {
  const r = platformJson(product, platform).ecl_report;
  return r && Number.isFinite(r.start_s1_s2) && Number.isFinite(r.final_s1_s2) && r.weeks > 1 && /^\d{4}-\d{2}-\d{2}$/.test(String(r.start_day)) ? { start_s1_s2: r.start_s1_s2, final_s1_s2: r.final_s1_s2, weeks: r.weeks, start_day: r.start_day } : null;
}
export type Project = { name: string; start: string };
/** The product's eBug projects by template id, `start` as YYYY-MM-DD ('' when not given); {} when it has no list. */
export function eclProjects(product: string, platform: string): Record<string, Project> {
  const out: Record<string, Project> = {};
  for (const [id, p] of Object.entries<any>(platformJson(product, platform).ecl_projects ?? {})) {
    const m = String(p?.start ?? '').match(/^(\d{2}|\d{4})-?(\d{2})-?(\d{2})$/);
    out[id] = { name: String(p?.name ?? ''), start: m ? `${m[1].length === 2 ? '20' : ''}${m[1]}-${m[2]}-${m[3]}` : '' };
  }
  return out;
}
/** The day after the last GM, before `today`, of a version outside the current project: the inferred start of its cycle. */
export function inferredStart(product: string, platform: string, project: string, today: string): string {
  const past = (readJson<any>(join(LIBRARY, product, 'releases.json'), {})?.releases ?? []).filter((r: any) => r?.platform === platform && typeof r.gm === 'string' && r.gm < today && r.version && !projectOf(project, String(r.version))).map((r: any) => r.gm).sort();
  return past.length ? new Date(Date.parse(`${past.at(-1)}T00:00:00Z`) + 86_400_000).toISOString().slice(0, 10) : '';
}
/** The version a product ships next on a platform: the roadmap's first release whose GM is `today` or later. */
export function nextRelease(product: string, platform: string, today: string): { version: string; gm: string } | null {
  if (!idOk(product, platform)) return null;
  const all = readJson<any>(join(LIBRARY, product, 'releases.json'), {})?.releases ?? [];
  const next = all.filter((r: any) => r?.platform === platform && typeof r.gm === 'string' && r.gm >= today && r.version)
    .sort((a: any, b: any) => a.gm.localeCompare(b.gm) || String(a.version).localeCompare(String(b.version), 'en', { numeric: true }))[0];
  return next ? { version: String(next.version), gm: next.gm } : null;
}

type Index = { ecl_product: string; points: Point[]; error?: string };
const idxFile = (product: string, platform: string, dir = DIR) => join(dir, `${product}.${platform}.json`);
const listFile = (product: string, platform: string, week: string, dir = DIR) => join(dir, `${product}.${platform}.${week}.json`);
const writeJson = (file: string, v: unknown, dir: string) => { mkdirSync(dir, { recursive: true }); writeFileSync(file, JSON.stringify(v), { mode: 0o600 }); };
// a point of a rule before 2026-12-11's (no start in `current`) is not this count: it is not shown
const index = (product: string, platform: string, dir = DIR): Index => { const ix = readJson<Index>(idxFile(product, platform, dir), { ecl_product: '', points: [] }); return { ...ix, points: (ix.points ?? []).filter(p => typeof p?.current?.start === 'string').map(p => ({ ...p, day: p.day ?? (p.imported || !p.at ? p.monday : taipeiDay(p.at)) })) }; };
const EMPTY = { week: '', monday: '', at: 0, day: '', complete: false, reached: '', fresh: 0, unjudged: 0, current: { name: '', gm: '', project: '', start: '', inferred: false } };

/** What eCL said: every week's point and the list of one week (the newest by default), or null when nothing was read. */
export function knownBugs(product: string, platform: string, week = '', dir = DIR): KnownReading | null {
  if (!idOk(product, platform)) return null;
  const ix = index(product, platform, dir), points = [...ix.points].sort((a, b) => a.week.localeCompare(b.week));
  const p = points.find(x => x.week === week) ?? points.at(-1);
  if (!p) return ix.error ? { ...EMPTY, ecl_product: ix.ecl_product || eclProduct(product, platform), points: [], report: eclReport(product, platform), bugs: [], error: ix.error } : null;
  const { figures, ...rest } = p;
  return { ...rest, ecl_product: ix.ecl_product, points, report: eclReport(product, platform), bugs: readJson<KnownBug[]>(listFile(product, platform, p.week, dir), []), ...(ix.error ? { error: ix.error } : {}) };
}
/** The hour (Taipei) of a Monday from which the week's snapshot is taken, as the team's report runs: Monday 08:00. */
export const SNAPSHOT_HOUR = 8;
/** True when this week's snapshot is due and not taken: it is Monday 08:00 Taipei or later in the week, and no read
 *  made a point for the week. (A server that was off on Monday takes it when it next runs; the point then sits on
 *  the day it was read, not on the Monday.) */
export function weekDue(product: string, platform: string, dir = DIR, now = Date.now()): boolean {
  if (!eclProduct(product, platform)) return false;
  const t = new Date(now + 8 * 3_600_000), today = t.toISOString().slice(0, 10), { week, monday } = weekOf(today);
  if (today === monday && t.getUTCHours() < SNAPSHOT_HOUR) return false;
  return !index(product, platform, dir).points.some(p => p.week === week && !p.imported);
}
/** Every product and platform with an eCL product name: what the Monday snapshot covers. */
export function snapshotTargets(): { product: string; platform: string }[] {
  let products: string[] = []; try { products = readdirSync(LIBRARY, { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name).sort(); } catch {}
  return products.flatMap(product => PLATFORMS.filter(platform => eclProduct(product, platform)).map(platform => ({ product, platform })));
}

type Row = Omit<KnownBug, 'where'> & { projectId: string };
export function toBug(row: any): Row | null {
  const short = String(row?.ShortDescription ?? ''), status = String(row?.Status ?? ''), group = groupOf(status), sev = Number(row?.EbugSeverity), pri = Number(row?.EbugPriority);
  const code = String(row?.BugCode ?? '').toUpperCase();
  if (!code || !group || !(sev >= 1 && sev <= 4) || row?.IsValid === false) return null;
  return { code, status, group, severity: sev, priority: row?.EbugPriority != null && Number.isFinite(pri) ? pri : null, version: versionOf(short), short, build: String(row?.Build ?? ''), created: String(row?.CreateTime ?? '').slice(0, 10),
    belong: String(row?.BugBelong ?? ''), tr: String(row?.ParentTRCode ?? ''), project: String(row?.TemplateName ?? ''), rd: String(row?.Assignee ?? ''), creator: String(row?.Creator ?? ''), projectId: String(row?.TemplateID ?? '') };
}

const pause = () => new Promise(r => setTimeout(r, SPACING_MS));
const IF3_CODE = /^[A-Za-z]+\d{6}P\d+$/, MOVED = /moved\s+from\s*-/i;
/** Which of these bugs were moved in from another project: true, false, or absent when it could not be read. */
async function movedFrom(bugs: Row[]): Promise<Map<string, boolean>> {
  const out = new Map<string, boolean>(), if3 = bugs.filter(b => IF3_CODE.test(b.code));
  try {
    for (let i = 0; i < if3.length; i += BATCH) {
      const codes = if3.slice(i, i + BATCH).map(b => b.code), moved = new Set<string>();
      for (let page = 1; page <= MAX_PAGES; page++) {
        const rows = await eclQuery('TSR.EbugComments', [{ field: 'BugCode', term: { querys: codes } }], page, PAGE, token(), 'CreateTime', false);
        for (const c of rows) if (c?.IsValid !== false && MOVED.test(String(c?.Comment ?? '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' '))) moved.add(String(c?.BugCode ?? '').toUpperCase());
        if (rows.length < PAGE) break;
      }
      for (const c of codes) out.set(c, moved.has(c));
      await pause();
    }
    // a bug made before IF3: its status history. The 2026-11-12 migration gave each an entry naming its own project
    // under the old id; a move from a project of the same name is not a move.
    for (const b of bugs.filter(b => !IF3_CODE.test(b.code))) {
      const rows = await eclOldStatusLog(b.code); await pause();
      if (!rows.length) continue;
      const own = b.project.trim().toLowerCase();
      out.set(b.code, rows.some(r => String(r?.Status ?? '').trim().toLowerCase() === 'moved from' && (!own || String(r?.GeneralContent ?? '').trim().replace(/^\(\d+\)\s*/, '').toLowerCase() !== own)));
    }
  } catch { /* the rest stay unjudged, so they are kept */ }
  return out;
}
/** Which of these bugs were found in their own project's version (TSR.EbugSearch tests Version but does not return it). */
async function foundInOwnVersion(bugs: Row[]): Promise<Set<string>> {
  const same = new Set<string>(), by = new Map<string, string[]>();
  for (const b of bugs) { const v = versionInName(b.project); if (v) by.set(v, [...(by.get(v) ?? []), b.code]); else same.add(b.code); }
  for (const [version, codes] of by) try {
    for (let i = 0; i < codes.length; i += BATCH) {
      for (const r of await eclSearch([{ field: 'BugCode', term: { querys: codes.slice(i, i + BATCH) } }, { field: 'Version', match: { query: version } }], 1, PAGE)) same.add(String(r?.BugCode ?? '').toUpperCase());
      await pause();
    }
  } catch { for (const c of codes) same.add(c); }   // not checked: stays as judged (new)
  return same;
}

/** The report's rule: which open bugs are new in the current version (in no figure), and how many could not be judged (kept). */
export async function judge(bugs: Row[], cur: { project: string; start: string }, check: { moved?: typeof movedFrom; sameVersion?: typeof foundInOwnVersion } = {}) {
  const inCur = (b: Row) => b.project === cur.project, after = (b: Row) => !!cur.start && !!b.created && b.created >= cur.start, curVersion = versionInName(cur.project);
  // a current-project bug filed since the start and not postponed is new outright; every other one that could be new has its move read
  const fresh = new Set<string>(bugs.filter(b => inCur(b) && after(b) && b.group !== 'postpone').map(b => b.code));
  const ask = bugs.filter(b => !fresh.has(b.code) && (inCur(b) || (after(b) && !isOlderVersion(versionInName(b.project), curVersion))));
  const moved = ask.length ? await (check.moved ?? movedFrom)(ask) : new Map<string, boolean>(), unjudged = ask.filter(b => !moved.has(b.code)).length;
  for (const b of ask.filter(inCur)) if (moved.get(b.code) === false) fresh.add(b.code);
  const candidates = ask.filter(b => !inCur(b) && moved.get(b.code) === false);
  const same = candidates.length ? await (check.sameVersion ?? foundInOwnVersion)(candidates) : new Set<string>();
  for (const b of candidates) if (same.has(b.code)) fresh.add(b.code);
  return { fresh, unjudged };
}

type Opts = { search?: typeof eclSearch; today?: string; /** the version to read, instead of the roadmap's next GM (tests) */ release?: { version: string; gm: string };
  /** the team's project list and the version's start, instead of product.json's and the roadmap's (tests) */ projects?: Record<string, Project>; start?: string;
  moved?: typeof movedFrom; sameVersion?: typeof foundInOwnVersion;
  /** where to keep the reading (a test's own folder; with `search` and no `dir` nothing is kept) */ dir?: string };
const busy = new Map<string, Promise<KnownReading>>();
/** Ask eCL now. One read per product and platform at a time (a second call joins it); a reading under a minute old is
 *  kept. An error keeps the earlier readings and adds the error to them. */
export function refreshKnownBugs(product: string, platform: string, opts: Opts = {}): Promise<KnownReading> {
  const k = `${product}/${platform}`, was = opts.search ? null : knownBugs(product, platform);
  if (was && !was.error && !was.imported && Date.now() - was.at < FRESH_MS) return Promise.resolve(was);
  let run = busy.get(k);
  if (!run) { run = read(product, platform, opts).finally(() => busy.delete(k)); busy.set(k, run); }
  return run;
}
async function read(product: string, platform: string, opts: Opts): Promise<KnownReading> {
  const name = eclProduct(product, platform), search = opts.search ?? eclSearch, keep = !opts.search || !!opts.dir, dir = opts.dir ?? DIR;
  const today = opts.today ?? taipeiDay(), { week, monday } = weekOf(today);
  const failed = (error: string): KnownReading => { if (keep) { const ix = index(product, platform, dir); writeJson(idxFile(product, platform, dir), { ...ix, ecl_product: ix.ecl_product || name, error }, dir); }
    return knownBugs(product, platform, '', dir) ?? { ...EMPTY, ecl_product: name, points: [], report: null, bugs: [], error }; };
  try {
    if (!idOk(product, platform)) throw new Error('No such product or platform.');
    if (!name) throw new Error(`No eCL product name for ${product} ${platform} (library/${product}/product.json › ${platform} › ecl_product).`);
    if (!opts.search && !token()) throw new Error('No eCL token on this computer (ECL_TOKEN or ~/.ecl_token).');
    const rel = opts.release ?? nextRelease(product, platform, today);
    if (!rel) throw new Error(`The roadmap has no coming GM for ${product} ${platform} (library/${product}/releases.json), so there is no current version to read.`);
    const seen = new Map<string, Row>(); let reached = '', complete = false;
    for (let page = 1; page <= MAX_PAGES; page++) {
      const rows = await search([{ field: 'ProductName', match: { query: name } }, { field: 'Status', term: { querys: ASKED } }], page, PAGE);
      for (const row of rows) {
        // `match` is a word search: 「… for Android」 must not take 「… for iOS」 tickets
        if (String(row?.ProductName ?? '') !== name) continue;
        const b = toBug(row); if (!b || seen.has(b.code)) continue;
        seen.set(b.code, b); if (b.created) reached = b.created;
      }
      if (rows.length < PAGE) { complete = true; break; }
      await pause();
    }
    // the version's project: of the projects that hold an open bug, the one whose name carries the version most exactly
    const every = [...seen.values()], project = [...new Set(every.map(b => b.project))].filter(p => projectOf(p, rel.version)).sort((a, b) => versionInName(b).length - versionInName(a).length)[0] ?? '';
    // the report's projects: the team's list, else (inferred) the current major version's and the one before's
    const listed = opts.projects ?? eclProjects(product, platform), hasList = Object.keys(listed).length > 0, major = +rel.version.split('.')[0];
    // (the same line of projects as the current one: 「Generic v16.9」 beside 「Generic v17.0」, not 「Chromebook v16.1.5」)
    const stem = (n: string) => n.replace(versionInName(n), '').replace(/\s+/g, ' ').trim().toLowerCase();
    const inList = (b: Row) => hasList ? !!listed[b.projectId] : (v => !!v && +v.split('.')[0] >= major - 1 && stem(b.project) === stem(project))(versionInName(b.project));
    const curId = every.find(b => b.project === project)?.projectId ?? '', teamStart = hasList ? listed[curId]?.start ?? '' : '';
    const start = opts.start ?? (teamStart || (project ? inferredStart(product, platform, project, today) : '')), inferred = !hasList || !teamStart;
    const all = every.filter(b => inList(b) || b.project === project);
    const { fresh, unjudged } = project ? await judge(all, { project, start }, { moved: opts.moved ?? (opts.search ? async () => new Map() : undefined), sameVersion: opts.sameVersion ?? (opts.search ? async () => new Set() : undefined) }) : { fresh: new Set<string>(), unjudged: 0 };
    const bugs: KnownBug[] = all.map(({ projectId, ...b }) => ({ ...b, where: fresh.has(b.code) ? 'new' : `${b.project === project ? 'cur' : 'oth'}${b.group === 'postpone' ? 'p' : ''}` as Where }));
    const at = Date.now(), point: Point = { week, monday, at, day: today, figures: figuresOf(bugs, Date.parse(`${today}T00:00:00Z`)), current: { name: rel.version, gm: rel.gm, project, start, inferred }, fresh: fresh.size, unjudged, complete, reached: complete ? '' : reached };
    const points = [...index(product, platform, dir).points.filter(p => p.week !== week), point].sort((a, b) => a.week.localeCompare(b.week));
    if (keep) { writeJson(listFile(product, platform, week, dir), bugs, dir); writeJson(idxFile(product, platform, dir), { ecl_product: name, points }, dir); }
    const { figures, ...rest } = point;
    return { ...rest, ecl_product: name, points: keep ? points : [point], report: eclReport(product, platform), bugs };
  } catch (e: any) { return failed(String(e?.message ?? e).slice(0, 200)); }
}

/** Take in the team's own weekly history (its JSON: 「2026W44」 → total, s1_s2, s1_s2_rd, s3_s4, long_open): a point of
 *  figures for every week no read made one. Returns the weeks added. */
export function importWeekly(product: string, platform: string, history: unknown, dir = DIR): string[] {
  if (!idOk(product, platform) || !history || typeof history !== 'object') throw new Error('The history must be the report\'s weekly JSON: { "2026W44": { "total": …, "s1_s2": …, "s1_s2_rd": …, "s3_s4": …, "long_open": … }, … }');
  const ix = index(product, platform, dir), read = new Set(ix.points.filter(p => !p.imported).map(p => p.week)), added: string[] = [];
  const points = ix.points.filter(p => !p.imported);
  for (const [week, v] of Object.entries(history as Record<string, any>)) {
    if (!/^\d{4}W(0[1-9]|[1-4]\d|5[0-3])$/.test(week) || read.has(week)) continue;
    const n = (k: string) => Number.isFinite(v?.[k]) && v[k] >= 0 ? Number(v[k]) : null, s12 = n('s1_s2'), s34 = n('s3_s4');
    if (s12 == null || s34 == null || !(s12 + s34 + (n('long_open') ?? 0))) continue;   // the report pads the weeks it has not reached with zeros
    points.push({ week, monday: mondayOfWeek(week), at: 0, day: mondayOfWeek(week), figures: { total: s12 + s34, s1_s2: s12, s1_s2_rd: n('s1_s2_rd') ?? s12, s3_s4: s34, long_open: n('long_open') ?? 0, postpone: 0 }, current: { name: '', gm: '', project: '', start: '', inferred: false }, fresh: 0, unjudged: 0, complete: true, reached: '', imported: true });
    added.push(week);
  }
  writeJson(idxFile(product, platform, dir), { ecl_product: ix.ecl_product || eclProduct(product, platform), points: points.sort((a, b) => a.week.localeCompare(b.week)) }, dir);
  return added.sort();
}

/** The report's figures of a list: S1+S2 (all, and RD's own), S3+S4, the total, S1+S2 open for over 90 days, and the
 *  ones proposed to postpone (counted in every figure, as the report's 「combined」 does). */
export function figuresOf(bugs: KnownBug[], now = Date.now()): Figures {
  bugs = bugs.filter(b => b.where !== 'new');
  const high = bugs.filter(b => b.severity <= 2), old = new Date(now - LONG_OPEN_DAYS * 86_400_000).toISOString().slice(0, 10);
  return { total: bugs.length, s1_s2: high.length, s1_s2_rd: high.filter(b => b.belong === 'RD').length, s3_s4: bugs.length - high.length, long_open: high.filter(b => b.created && b.created <= old).length, postpone: bugs.filter(b => b.group === 'postpone').length };
}
/** The forecast of a week (its Monday): the report's straight line, or null outside its weeks. */
export function forecastAt(r: Report | null, monday: string): number | null {
  if (!r) return null; const i = Math.round((Date.parse(`${monday}T00:00:00Z`) - Date.parse(`${weekOf(r.start_day).monday}T00:00:00Z`)) / (7 * 86_400_000));
  return i < 0 || i >= r.weeks ? null : Math.trunc(r.start_s1_s2 - (r.start_s1_s2 - r.final_s1_s2) * (i / (r.weeks - 1)));
}
/** The figures a list or a summary needs: the report's, and the list by severity, by status set and by version. */
export function knownFigures(r: KnownReading | null, now = Date.now()) {
  const bugs = (r?.bugs ?? []).filter(b => b.where !== 'new'), count = <T extends string | number>(of: (b: KnownBug) => T) => bugs.reduce((m, b) => { const v = of(b); m[v] = (m[v] ?? 0) + 1; return m; }, {} as Record<T, number>);
  return { ...figuresOf(bugs, now), where: count(b => b.where), severity: count(b => b.severity), group: count(b => b.group), version: count(b => b.version || 'none') };
}
