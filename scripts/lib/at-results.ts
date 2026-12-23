// AT (automated test) results of the tables in the regression suite, read from Jenkins (user, 2026-11-27): the Dashboard's
// Regression (AT) tab shows each table's latest completed Jenkins build as Pass / Fail / Blocked / Skipped, its [AT]
// eBugs, and a link to the build's own report (Allure or ReportPortal).
//
// Where a table's AT runs: library/<product>/<feature>/at.json, committed (no credentials in it):
//   { "<platform>": { "jenkins": "<job URL>",
//                     "source"?: "allure" | "reportportal" | "junit",          (unset: Allure when the build has an
//                                                                                 Allure report, else ReportPortal when
//                                                                                 configured or linked, else JUnit)
//                     "reportportal"?: { "url": "<RP origin>", "project": "<project>", "launch"?: "<launch name>" },
//                     "ebugs"?: "<words every [AT] eBug's Short Description holds>" } }   (unset: the table's title)
// Set it with `node scripts/regression.ts <feature> <platform> --jenkins <job URL> …` or the Dashboard's 「Link job」.
//
// Linked by itself (user, 2026-12-04): a converted table with no link whose AT code has one tests folder
// (at/<platform>/<product>/<feature>/code/tests/<folder>, the at-conversion skill's output) is linked at a refresh to the suite folder of
// exactly that name, when the product's suite launch has one; never by a similar name (KP-138). Unlinking writes
// { "auto": false }, which keeps it unlinked.
//
// Allure suites (user, 2026-12-18: PhotoDirector Android's SFT job): a product whose suite reports to Allure on Jenkins
// names the job once and its Allure suites under it,
//   "at": { "<platform>": [ { "id": …, "jenkins": "<job URL>", "source": "allure",
//                            "suites": [ { "id": "gai", "name": …, "allure_suite": "SFT Scenario GAI" }, … ] } ] }
// and each of those is a line of its own (readSuites). The build's report gives the figures: its suite tree
// (allure/data/suites.json: suite › sub-suite › tests) is the suite's folders, one per sub-suite (the scenario file's
// id), and its behaviours (allure/data/behaviors.json) give each test's story. A converted table is the sub-suite its
// one scenario file names (@allure.sub_suite), counted by the stories that are its checklist's scenarios (flow.json
// classes): a table whose blocks were merged into a file the team already had shares its sub-suite with their tests,
// and only its own stories are its figures.
//
// Credentials stay on this computer: config/at-credentials.json in the repo folder (git-ignored; copy
// config/at-credentials.example.json), else ~/.spec-agent-v2/at-credentials.json
//   { "jenkins": { "<origin>": { "user": "…", "token": "<API token>" } }, "reportportal": { "<origin>": { "token": "…" } } }
// else JENKINS_USER + JENKINS_TOKEN and RP_TOKEN. Never logged, never sent anywhere but their own origin.
//
// What was read is kept on this computer (~/.spec-agent-v2/at-results.json), like the eBug statuses: reading only, nothing is
// written to Jenkins, ReportPortal or eCL.
//
// Mapping: Allure passed / failed / broken / skipped (+ unknown) → Pass / Fail / Blocked / Skipped (a broken test stopped
// on an error before its check, so its case was not judged); ReportPortal executions passed / failed / skipped, and what
// is left of the total (interrupted) → Blocked; JUnit pass / fail / skip (no Blocked).
import { STATE_HOME } from './legacy-names.ts';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { LIBRARY, assertIds, atDir, readManifest, tableDir, writeJson } from './library.ts';
import { eclSearch, isOpenStatus, token as eclToken } from './ebug-status.ts';

export type AtSource = { auto?: false; jenkins?: string; suite?: string; folder?: string; allure_suite?: string; source?: 'allure' | 'reportportal' | 'junit' | 'pytest'; reportportal?: { url?: string; project?: string; launch?: string }; ebugs?: string };
export type AtResult = { build: number; build_url: string; when: string; status: string; kind: 'allure' | 'reportportal' | 'junit' | 'pytest'; total: number; pass: number; fail: number; blocked: number | null; skip: number; report: string;
  version?: string; note?: string; warn?: string; report_kind?: 'reportportal';
  // a ReportPortal launch: where it is, and each top-level folder of its tests (tests/<folder>) counted on its own
  launch?: { url: string; project: string; id: number; name: string }; folders?: Record<string, AtFolder>; folder?: string;
  // an Allure report: where it is and, for one Allure suite of it, the suite's name and node; `stories` on a table's
  // result are the stories counted (its own scenarios in a sub-suite it shares)
  allure?: { url: string; suite?: string; uid?: string }; stories?: string[] };
type Tally = { total: number; pass: number; fail: number; skip: number; blocked?: number };
/** One folder of a suite: a ReportPortal top-level folder (id: its item), or an Allure sub-suite (id: its node; blocked:
 *  its broken tests; stories: its tests counted per story, '' for a test with none). */
export type AtFolder = Tally & { id: number | string; stories?: Record<string, Tally> };
export type AtBug = { code: string; status: string; short: string; created?: string; build?: string };
// The tag the team's AT filings carry is 「[AT Found]」 (eCL, e.g. 「PDR-A 16.3.5 - [AT Found] VIP Benefits: …」); 「[AT]」
// is kept for older or shorter filings (user, 2026-12-02: the Dashboard read 0 while 70 [AT Found] tickets existed).
export const AT_TAG = /\[AT(?: Found)?\]/i;
/** The AT eBugs as the Dashboard counts them (user, 2026-12-02): this run's (filed since the latest build started) of
 *  every [AT Found] ticket still open, with the totals kept for the tooltip. */
export function atBugFigures(bugs: AtBug[] | undefined, result: AtResult | null | undefined) {
  if (!bugs) return null;
  const since = result?.when ? Date.parse(result.when) : NaN, tw = (t?: string) => t ? Date.parse(/[zZ]|[+-]\d\d:\d\d$/.test(t) ? t : `${t}+08:00`) : NaN;
  const list = bugs.map(b => ({ ...b, open: isOpenStatus(b.status), run: Number.isFinite(since) && tw(b.created) >= since }));
  return { filed: list.length, open: list.filter(b => b.open).length, run: Number.isFinite(since) ? list.filter(b => b.run).length : null, since: result?.when ?? null, list };
}
/** One test of the latest launch (ReportPortal, user 2026-12-04): its class and name (Test_<section>::test_NNN, the
 *  at-conversion skill's names), P / F / S (skipped: pytest-dependency skips every step after a failure) / B (stopped),
 *  its docstring (d), how long it took, a failure's assertion lines and the eBug codes its code names (「# Fails on …: <code>」), and its
 *  status in the older launches of the same name, newest first (h, up to 9). From an Allure report: the class and method
 *  of its full name, its title (d) and story (st), its node (id) and the report's own history. */
export type AtTest = { c: string; n: string; d?: string; st?: string; s: 'P' | 'F' | 'S' | 'B'; id: number | string; path: string; ms?: number; msg?: string; bugs?: string[]; h?: string };
export type AtTests = { launch: number; scope: string; at: number; items: AtTest[]; logs_capped?: boolean };
type Entry = { at: number; result?: AtResult; error?: string; bugs?: AtBug[]; bugs_at?: number; bugs_error?: string; tests?: AtTests; tests_error?: string };

const HOME = STATE_HOME, CACHE = join(HOME, 'at-results.json');
const CREDS = [join(import.meta.dirname, '..', '..', 'config', 'at-credentials.json'), join(HOME, 'at-credentials.json')];
const fileOf = (feature: string) => join(LIBRARY, feature, 'at.json');
const SOURCES = ['allure', 'reportportal', 'junit', 'pytest'] as const;

export function readAtSources(feature: string): Record<string, AtSource> {
  try { return existsSync(fileOf(feature)) ? JSON.parse(readFileSync(fileOf(feature), 'utf8')) : {}; } catch { return {}; }
}
const cleanUrl = (u: string) => { const x = new URL(u.trim()); if (!/^https?:$/.test(x.protocol)) throw new Error('Jenkins and ReportPortal take an http(s) URL'); x.hash = ''; x.search = ''; return x.toString().replace(/\/+$/, ''); };

/** The table's link, if it has one (an entry of only { auto: false } is none). */
export function atLink(feature: string, platform: string): AtSource | undefined {
  const s = readAtSources(feature)[platform]; return s?.folder || s?.jenkins ? s : undefined;
}
/** The one tests folder of the table's converted AT code (at/<platform>/<product>/<feature>/code/tests/<folder>), or null. */
export function convertedTestsFolder(feature: string, platform: string): string | null {
  const dir = join(atDir(feature, platform), 'code', 'tests');
  try {
    const f = readdirSync(dir, { withFileTypes: true }).filter(d => d.isDirectory() && /^[\w.-]+$/.test(d.name) && !d.name.startsWith('_') && !d.name.startsWith('.'));
    return f.length === 1 ? f[0].name : null;
  } catch { return null; }
}

/** The scenario file of a table converted for a suite of scenario files (code/<suite's tests folder>/test_*.py): the
 *  suite and the sub-suite its one file names (@allure.sub_suite("<id>")), or null. */
function convertedScenario(feature: string, platform: string): { suite: string; folder: string } | null {
  const product = feature.split('/')[0];
  let entries: any[] = []; try { entries = JSON.parse(readFileSync(join(LIBRARY, product, 'product.json'), 'utf8'))?.at?.[platform] ?? []; } catch {}
  const found: { suite: string; folder: string }[] = [];
  for (const e of Array.isArray(entries) ? entries : []) for (const su of Array.isArray(e?.suites) ? e.suites : []) {
    if (!su?.id || !su?.tests) continue;
    const dir = join(atDir(feature, platform), 'code', String(su.tests));
    let files: string[] = []; try { files = readdirSync(dir).filter(f => /^test_.+\.py$/.test(f)); } catch { continue; }
    for (const f of files) for (const m of readFileSync(join(dir, f), 'utf8').matchAll(/^@allure\.sub_suite\(\s*["']([\w.-]+)["']\s*\)/gm)) found.push({ suite: String(su.id), folder: m[1] });
  }
  return found.length === 1 ? found[0] : null;
}
/** Where a converted table's tests are in its product's suite: the suite and the folder, or null. */
export function convertedLink(feature: string, platform: string): { suite: string; folder: string } | null {
  const folder = convertedTestsFolder(feature, platform);
  return folder ? { suite: 'core', folder } : convertedScenario(feature, platform);
}
/** The scenarios of the table's converted checklist (flow.json classes): the stories of its tests in an Allure report. */
function tableStories(feature: string, platform: string): string[] {
  try { return (JSON.parse(readFileSync(join(atDir(feature, platform), 'flow.json'), 'utf8'))?.classes ?? []).map((c: any) => String(c?.title ?? '')).filter(Boolean); } catch { return []; }
}
const addTally = (a: Tally, b: Tally): Tally => ({ total: a.total + b.total, pass: a.pass + b.pass, fail: a.fail + b.fail, skip: a.skip + b.skip, blocked: (a.blocked ?? 0) + (b.blocked ?? 0) });
/** A table's share of a suite folder: the whole folder, or (an Allure sub-suite, a table with scenarios) the tests of
 *  its own stories; null when the folder has none of them (its code is not in the suite yet). */
export function folderShare(f: AtFolder, stories: string[]): { tally: Tally; stories?: string[] } | null {
  if (!f.stories || !stories.length) return { tally: f };
  const mine = stories.filter(s => f.stories![s]);
  if (!mine.length) return null;
  return { tally: mine.reduce((a, s) => addTally(a, f.stories![s]), { total: 0, pass: 0, fail: 0, skip: 0, blocked: 0 } as Tally), ...(Object.keys(f.stories).some(s => !stories.includes(s)) ? { stories: mine } : {}) };
}

/** Where the table's AT runs; null removes it (and keeps it from being linked by itself). */
export function setAtSource(feature: string, platform: string, src: Partial<AtSource> | null): AtSource | null {
  assertIds(feature, platform);
  if (!existsSync(tableDir(feature, platform))) throw new Error(`No ${platform} table for ${feature}`);
  const all = readAtSources(feature);
  if (!src) { if (convertedLink(feature, platform)) all[platform] = { auto: false }; else delete all[platform]; }
  else {
    // the table's tests as one folder of the product's suite (product.json › at): no job of its own
    if (src.folder) {
      if (!/^[\w.-]+$/.test(src.folder)) throw new Error('A suite folder is a name like ai_video_upscaler');
      // the suite: the one named, else the product's suite whose last reading has the folder, else the core suite
      const product = feature.split('/')[0], suite = src.suite ?? readSuites(product, platform).find(x => load()[suiteKey(product, platform, x.id)]?.result?.folders?.[src.folder!])?.id ?? 'core';
      all[platform] = { suite, folder: src.folder, ...(src.ebugs ?? all[platform]?.ebugs ? { ebugs: (src.ebugs ?? all[platform]!.ebugs)!.trim() } : {}) };
      writeJson(fileOf(feature), all); return all[platform];
    }
    const was = all[platform], jenkins = src.jenkins ? cleanUrl(src.jenkins) : was?.jenkins;
    if (!jenkins) throw new Error('A Jenkins job URL (…/job/<name>) or a suite folder is needed');
    if (src.source && !SOURCES.includes(src.source)) throw new Error(`source is one of ${SOURCES.join(', ')}`);
    const rp = { ...was?.reportportal, ...src.reportportal };
    if (rp.url) rp.url = cleanUrl(rp.url);
    all[platform] = { jenkins, ...(src.source ?? was?.source ? { source: src.source ?? was!.source } : {}),
      ...(Object.values(rp).some(Boolean) ? { reportportal: Object.fromEntries(Object.entries(rp).filter(([, v]) => v)) } : {}),
      ...(src.ebugs ?? was?.ebugs ? { ebugs: (src.ebugs ?? was!.ebugs)!.trim() } : {}) };
  }
  if (Object.keys(all).length) writeJson(fileOf(feature), all); else rmSync(fileOf(feature), { force: true });
  return all[platform] ?? null;
}

// ---- this computer's reading
let cache: Record<string, Entry> | null = null;
const load = () => cache ??= (() => { try { return JSON.parse(readFileSync(CACHE, 'utf8')) ?? {}; } catch { return {}; } })();
const save = () => { try { mkdirSync(HOME, { recursive: true }); writeFileSync(CACHE, JSON.stringify(load(), null, 1), { mode: 0o600 }); } catch {} };
const key = (feature: string, platform: string) => `${feature}|${platform}`;
/** What Jenkins and eCL said about the table at the last refresh, or null. */
export const atReading = (feature: string, platform: string): Entry | null => load()[key(feature, platform)] ?? null;

function creds(kind: 'jenkins' | 'reportportal', url: string): { user?: string; token?: string } {
  const origin = new URL(url).origin;
  for (const f of CREDS) {
    let file: any = {}; try { file = JSON.parse(readFileSync(f, 'utf8')); } catch { continue; }
    const c = file?.[kind]?.[origin] ?? file?.[kind]?.[origin + '/'];
    if (c?.token && !/^<.*>$/.test(c.token) && !/PASTE/.test(c.token)) return c;   // a template's placeholder is no key
  }
  return kind === 'jenkins' ? { user: process.env.JENKINS_USER, token: process.env.JENKINS_TOKEN } : { token: process.env.RP_TOKEN };
}
async function get(url: string, kind: 'jenkins' | 'reportportal', as: 'json' | 'text' = 'json'): Promise<any> {
  const c = creds(kind, url), headers: Record<string, string> = { Accept: as === 'json' ? 'application/json' : 'text/plain' };
  if (kind === 'jenkins' && c.user && c.token) headers.Authorization = `Basic ${Buffer.from(`${c.user}:${c.token}`).toString('base64')}`;
  if (kind === 'reportportal' && c.token) headers.Authorization = `Bearer ${c.token}`;
  const r = await fetch(url, { headers, signal: AbortSignal.timeout(30_000), redirect: 'follow' });
  if (!r.ok) {
    const who = kind === 'jenkins' ? 'Jenkins' : 'ReportPortal', path = new URL(url).pathname;
    throw Object.assign(new Error(r.status === 401 || r.status === 403 ? `${who} refused the sign-in (HTTP ${r.status}); set this computer's ${kind === 'jenkins' ? 'user and API token' : 'API key'} in config/at-credentials.json` : `${who} answered HTTP ${r.status} for ${path}`), { status: r.status });
  }
  if (as === 'text') { const t = await r.text(); return t.length > 20_000_000 ? t.slice(-20_000_000) : t; }
  return r.json();
}
const n = (x: unknown) => Number(x) || 0;
// a ReportPortal launch page: <origin>/ui/#<project>/launches/<filter>/<id>
const RP_LINK = /(https?:\/\/[^\s"'<>]+?)\/ui\/#([\w.-]+)\/launches\/[\w.-]+\/(\d+)/g;

type RpPart = Pick<AtResult, 'total' | 'pass' | 'fail' | 'blocked' | 'skip' | 'report' | 'launch' | 'folders'>;
async function reportPortal(src: AtSource, build: any, consoleText: () => Promise<string>): Promise<RpPart | null> {
  // the launch this build reported to: a link in its description, else in its console, else the newest launch by name
  let link = [...String(build.description ?? '').matchAll(RP_LINK)].at(-1);
  if (!link) link = [...(await consoleText()).matchAll(RP_LINK)].at(-1);
  const url = src.reportportal?.url ?? link?.[1], project = src.reportportal?.project ?? link?.[2];
  if (!url || !project) return null;
  let launch: any;
  if (link && (!src.reportportal?.project || link[2] === project)) launch = await get(`${url}/api/v1/${encodeURIComponent(project)}/launch/${link[3]}`, 'reportportal');
  else if (src.reportportal?.launch) {
    // the launch of this build: by name, started while the build ran; else the one described as the build's
    // short description; none (the build stopped before its tests) leaves the build to its console
    const list: any[] = (await get(`${url}/api/v1/${encodeURIComponent(project)}/launch?filter.eq.name=${encodeURIComponent(src.reportportal.launch)}&page.sort=startTime%2Cdesc&page.size=10`, 'reportportal'))?.content ?? [];
    const from = n(build.timestamp) - 60_000, to = n(build.timestamp) + (n(build.duration) || 86_400_000) + 60_000, t = (l: any) => typeof l.startTime === 'number' ? l.startTime : Date.parse(l.startTime);
    const said = (build.actions ?? []).flatMap((a: any) => a?.parameters ?? []).map((p: any) => { try { return JSON.parse(p.value)?.build?.short_description ?? ''; } catch { return ''; } }).find(Boolean) ?? '';
    launch = list.find(l => t(l) >= from && t(l) <= to) ?? (said ? list.find(l => (l.description ?? '').trim() === said.trim()) : undefined);
  }
  if (!launch) return null;
  const e = launch.statistics?.executions ?? {}, total = n(e.total), pass = n(e.passed), fail = n(e.failed), skip = n(e.skipped);
  // each top-level folder of the launch (pytest-reportportal: one SUITE per tests/<folder>), for tables linked to one
  const folders: NonNullable<AtResult['folders']> = {};
  for (let page = 1; page <= 5; page++) {
    const r = await get(`${url}/api/v1/${encodeURIComponent(project)}/item?filter.eq.launchId=${launch.id}&filter.level.path=1&page.size=300&page.page=${page}`, 'reportportal').catch(() => null);
    if (!r) break;
    for (const i of r?.content ?? []) { const x = i.statistics?.executions ?? {}; folders[String(i.name)] = { id: n(i.id), total: n(x.total), pass: n(x.passed), fail: n(x.failed), skip: n(x.skipped) }; }
    if (page >= n(r?.page?.totalPages)) break;
  }
  return { total, pass, fail, skip, blocked: Math.max(0, total - pass - fail - skip), report: `${url}/ui/#${project}/launches/all/${launch.id}`, launch: { url, project, id: n(launch.id), name: String(launch.name ?? '') + (launch.number ? ` #${launch.number}` : '') }, folders };
}

// ---- an Allure report on Jenkins (<build>/allure/)
type Leaf = { uid: string; name: string; status: string; ms: number };
type AllureTree = { suites: { name: string; uid: string; leaves: Leaf[]; folders: { name: string; uid: string; leaves: Leaf[] }[] }[]; story: Map<string, string> };
const trees = new Map<string, { at: number; tree: Promise<AllureTree> }>();
const leafTally = (l: Leaf[]): Required<Tally> => { const c = (...s: string[]) => l.filter(x => s.includes(x.status)).length; const pass = c('passed'), fail = c('failed'), skip = c('skipped'); return { total: l.length, pass, fail, skip, blocked: l.length - pass - fail - skip }; };
/** The report's tests by suite and sub-suite, and each test's story. One read serves every line of the build (kept a minute). */
function allureTree(report: string): Promise<AllureTree> {
  const was = trees.get(report); if (was && Date.now() - was.at < 60_000) return was.tree;
  const leaves = (x: any): Leaf[] => Array.isArray(x?.children) ? x.children.flatMap(leaves) : x?.uid ? [{ uid: String(x.uid), name: String(x.name ?? ''), status: String(x.status ?? ''), ms: n(x.time?.duration) }] : [];
  const tree = (async () => {
    const [su, be] = await Promise.all([get(`${report}data/suites.json`, 'jenkins'), get(`${report}data/behaviors.json`, 'jenkins').catch(() => null)]);
    const story = new Map<string, string>();
    // behaviours: (epic ›) feature › story › test; a test straight under a feature has no story
    const walk = (x: any, depth: number) => { for (const k of x?.children ?? []) { if (Array.isArray(k?.children)) walk(k, depth + 1); else if (k?.uid && depth >= 2) story.set(String(k.uid), String(x.name ?? '')); } };
    walk(be, 0);
    const suites = (su?.children ?? []).filter((x: any) => Array.isArray(x?.children)).map((x: any) => ({ name: String(x.name ?? ''), uid: String(x.uid ?? ''), leaves: leaves(x),
      folders: x.children.filter((k: any) => Array.isArray(k?.children)).map((k: any) => ({ name: String(k.name ?? ''), uid: String(k.uid ?? ''), leaves: leaves(k) })) }));
    return { suites, story };
  })();
  trees.set(report, { at: Date.now(), tree }); tree.catch(() => trees.delete(report));
  return tree;
}
/** The folders of an Allure report (or of one suite of it): one per sub-suite, each with its tests per story. */
async function allureFolders(report: string, suite?: string): Promise<{ tally?: Required<Tally>; uid?: string; folders: Record<string, AtFolder> } | null> {
  const t = await allureTree(report), list = suite ? t.suites.filter(x => x.name === suite) : t.suites;
  if (suite && !list.length) throw new Error(`The Allure report has no suite "${suite}" (suites: ${t.suites.map(x => x.name).join(', ')})`);
  const folders: Record<string, AtFolder> = {};
  for (const s of list) for (const f of s.folders) {
    const by = new Map<string, Leaf[]>(); for (const l of f.leaves) { const k = t.story.get(l.uid) ?? ''; by.set(k, [...(by.get(k) ?? []), l]); }
    folders[f.name] = { id: f.uid, ...leafTally(f.leaves), stories: Object.fromEntries([...by].map(([k, l]) => [k, leafTally(l)])) };
  }
  return { ...(suite ? { tally: leafTally(list.flatMap(x => x.leaves)), uid: list[0].uid } : {}), folders };
}
const ALLURE_STAT = (x: unknown): AtTest['s'] => x === 'passed' ? 'P' : x === 'failed' ? 'F' : x === 'skipped' ? 'S' : 'B';
const MAX_CASES = 600;
/** The tests of one sub-suite of an Allure report (of the stories named, when given), each read from its own file
 *  (data/test-cases/<uid>.json): class and method, message, and the report's history of it, newest first. */
export async function readAllureTests(r: AtResult, folder: string, stories: string[] | undefined): Promise<AtTests> {
  const report = r.allure!.url, t = await allureTree(report);
  const f = t.suites.filter(x => !r.allure!.suite || x.name === r.allure!.suite).flatMap(x => x.folders).find(x => x.name === folder);
  if (!f) throw new Error(`No sub-suite "${folder}" in the Allure report`);
  const leaves = f.leaves.filter(l => !stories || stories.includes(t.story.get(l.uid) ?? ''));
  const items: AtTest[] = leaves.map(l => ({ c: '', n: l.name, d: l.name.replace(/\s*\[UUID:[^\]]*\]\s*$/, ''), ...(t.story.get(l.uid) ? { st: t.story.get(l.uid) } : {}), s: ALLURE_STAT(l.status), id: l.uid, path: f.uid, ...(l.ms ? { ms: l.ms } : {}) }));
  const some = items.slice(0, MAX_CASES);
  for (let k = 0; k < some.length; k += 8) await Promise.all(some.slice(k, k + 8).map(async x => {
    const c = await get(`${report}data/test-cases/${encodeURIComponent(String(x.id))}.json`, 'jenkins').catch(() => null); if (!c) return;
    const m = /^(?:.*\.)?([^.#]+)#(.+)$/.exec(String(c.fullName ?? '')); if (m) { x.c = m[1]; x.n = m[2]; }
    const h = (c.extra?.history?.items ?? []).slice(0, 9).map((i: any) => ALLURE_STAT(i?.status)).join(''); if (h) x.h = h;
    if (x.s === 'F' || x.s === 'B') {
      const msg = String(c.statusMessage ?? '').split('\n').map(v => v.trimEnd()).filter(v => v.trim() && !/^assert (?:False|None)$/.test(v.trim())).join('\n').trim();
      if (msg) x.msg = msg.slice(0, 600);
      const bugs = [...new Set(`${c.statusMessage ?? ''}\n${c.statusTrace ?? ''}`.match(BUG_CODE) ?? [])]; if (bugs.length) x.bugs = bugs;
    }
  }));
  return { launch: r.build, scope: `${folder}${stories ? `|${stories.join('|')}` : ''}`, at: Date.now(), items, ...(items.length > MAX_CASES ? { logs_capped: true } : {}) };
}

const STAT = (x: unknown): AtTest['s'] => x === 'PASSED' ? 'P' : x === 'FAILED' ? 'F' : x === 'SKIPPED' ? 'S' : 'B';
const when = (v: unknown) => typeof v === 'number' ? v : Date.parse(String(v ?? ''));
// an eBug code as the team writes them (DRA262611P0115)
const BUG_CODE = /\b[A-Z]{2,5}\d{6}[A-Z]\d{4}\b/g;
const MAX_LOGS = 60;
/** Every test of a ReportPortal launch (or of one top-level folder of it) with its last launches of the same name:
 *  the history endpoint gives each test's item in this launch and the 9 before it in one read (300 a page). Failed
 *  tests get their ERROR log read (at most MAX_LOGS) for the assertion lines and the eBug codes the code names. */
export async function readTests(launch: NonNullable<AtResult['launch']>, folderId: number | null, scope: string): Promise<AtTests> {
  const base = `${launch.url}/api/v1/${encodeURIComponent(launch.project)}`;
  const filter = `filter.eq.launchId=${launch.id}${folderId ? `&filter.under.path=${folderId}` : ''}&filter.eq.hasChildren=false`;
  const items: AtTest[] = [];
  for (let page = 1; page <= 20; page++) {
    const x = await get(`${base}/item/history?${filter}&historyDepth=10&page.size=300&page.page=${page}`, 'reportportal');
    for (const g of x?.content ?? []) {
      const res: any[] = g?.resources ?? [], now = res.find(i => n(i.launchId) === launch.id);
      if (!now) continue;
      const older = res.filter(i => i !== now && n(i.launchId) < launch.id).sort((a, b) => n(b.launchId) - n(a.launchId));
      const t0 = when(now.startTime), t1 = when(now.endTime);
      items.push({ c: String(now.pathNames?.itemPaths?.at(-1)?.name ?? ''), n: String(now.name ?? ''), s: STAT(now.status), id: n(now.id), path: String(now.path ?? ''), ...(now.description ? { d: String(now.description).slice(0, 200) } : {}),
        ...(t1 > t0 ? { ms: t1 - t0 } : {}), ...(older.length ? { h: older.map(i => STAT(i.status)).join('') } : {}) });
    }
    if (page >= n(x?.page?.totalPages)) break;
  }
  const fails = items.filter(t => t.s === 'F');
  for (let k = 0; k < Math.min(fails.length, MAX_LOGS); k += 4) await Promise.all(fails.slice(k, Math.min(k + 4, MAX_LOGS)).map(async t => {
    const l = await get(`${base}/log?filter.eq.item=${t.id}&filter.gte.level=ERROR&page.size=20`, 'reportportal').catch(() => null);
    const text: string = (l?.content ?? []).map((x: any) => String(x?.message ?? '')).join('\n');
    // the assertion lines without pytest's rewriting (「assert False」, 「+  where False = <bound method …>」)
    const e = text.split('\n').filter(x => /^E\s/.test(x)).map(x => x.replace(/^E\s+/, '')).filter(x => !/^\+\s/.test(x) && !/^assert (?:False|None)$/.test(x)).join('\n').trim();
    const msg = e || text.split('\n').find(x => x.trim() && !/^Test failed:/.test(x))?.trim() || '';
    if (msg) t.msg = msg.slice(0, 600);
    const bugs = [...new Set(text.match(BUG_CODE) ?? [])]; if (bugs.length) t.bugs = bugs;
  }));
  return { launch: launch.id, scope, at: Date.now(), items, ...(fails.length > MAX_LOGS ? { logs_capped: true } : {}) };
}
/** The tests of an entry's result, read again only when the launch or the folder changed. */
async function withTests(e: Entry, folderId: number | string | null) {
  const r = e.result;
  // an Allure sub-suite (a table's folder): from the build's report, read again only for another build or other stories
  if (r?.allure && r.folder) {
    const scope = `${r.folder}${r.stories ? `|${r.stories.join('|')}` : ''}`;
    if (e.tests?.launch === r.build && e.tests.scope === scope && !e.tests_error) return;
    try { e.tests = await readAllureTests(r, r.folder, r.stories); delete e.tests_error; }
    catch (err: any) { e.tests_error = String(err?.message ?? err).slice(0, 200); }
    return;
  }
  const scope = r?.folder ?? '';
  if (!r?.launch || r.kind !== 'reportportal' && !r.folder) { delete e.tests; delete e.tests_error; return; }
  if (e.tests?.launch === r.launch.id && e.tests.scope === scope && !e.tests_error) return;
  try { e.tests = await readTests(r.launch, typeof folderId === 'number' ? folderId : null, scope); delete e.tests_error; }
  catch (err: any) { e.tests_error = String(err?.message ?? err).slice(0, 200); }
}

// pytest's closing line: "= 383 failed, 2912 passed, 2283 skipped, 4 deselected, 1 xfailed, 744 warnings, 2 errors in 32760.12s (9:06:00) ="
const PYTEST_SUMMARY = /^=+ ((?:\d+ [a-z]+(?:, )?)+) in [\d.]+s(?: \([\d:]+\))? =+\s*$/gm;
/** The pytest run of a console (user, 2026-11-27: PDR Android's AT runs pytest in Jenkins with no report on Jenkins
 *  itself): the closing line of the largest run in the build (SFT also runs a small PERF launch after it).
 *  passed and xpassed → Pass, failed → Fail, errors → Blocked (the test stopped before its check), skipped and xfailed →
 *  Skipped; deselected and warnings are not tests run. */
export function pytestTally(text: string): { total: number; pass: number; fail: number; blocked: number; skip: number } | null {
  let best: ReturnType<typeof pytestTally> = null;
  for (const m of text.matchAll(PYTEST_SUMMARY)) {
    const c: Record<string, number> = {};
    for (const [, k, w] of m[1].matchAll(/(\d+) ([a-z]+)/g)) c[w.replace(/s$/, '')] = Number(k);
    const pass = (c.passed ?? 0) + (c.xpassed ?? 0), fail = c.failed ?? 0, blocked = c.error ?? 0, skip = (c.skipped ?? 0) + (c.xfailed ?? 0);
    const t = { total: pass + fail + blocked + skip, pass, fail, blocked, skip };
    if (!best || t.total > best.total) best = t;
  }
  return best;
}
// the app version a build tested, from its parameters ("16.9.0.2611251", "20.19.5.v202612081552"); a daily build names only its number
const versionOf = (build: any) => {
  for (const a of build.actions ?? []) for (const p of a?.parameters ?? []) { const m = String(p?.value ?? '').match(/\b(\d+\.\d+\.\d+)\.v?\d{5,}\b/); if (m) return m[1]; }
  return undefined;
};

/** The build a reading counts: the newest that ran to its end (user, 2026-12-03). Jenkins' lastCompletedBuild also
 *  counts an aborted build, so the job's recent builds are read and building, ABORTED and NOT_BUILT ones skipped; a
 *  FAILURE stays (failed tests, or an install that failed, with its reason). */
export function pickFinishedBuild(builds: { number?: number; result?: string | null; building?: boolean }[]): number | null {
  const b = builds.find(x => !x.building && x.result && !['ABORTED', 'NOT_BUILT'].includes(String(x.result)));
  return b?.number ?? null;
}

/** The latest finished build of the table's Jenkins job, counted from its report. */
export async function readJenkins(src: AtSource): Promise<AtResult> {
  if (!src.jenkins) throw new Error('No Jenkins job');
  const job = await get(`${src.jenkins}/api/json?tree=builds[number,result,building]{0,50}`, 'jenkins').catch((e: any) => {
    throw e.status === 404 ? new Error('The URL is not a Jenkins job') : e;
  });
  const number = pickFinishedBuild(job?.builds ?? []);
  if (number == null) throw new Error((job?.builds ?? []).length ? 'No finished build among the job\'s last 50 (all aborted or still running)' : 'The Jenkins job has no build yet');
  const build = await get(`${src.jenkins.replace(/\/$/, '')}/${number}/api/json?tree=number,url,result,timestamp,duration,description,actions[_class,urlName,parameters[name,value]]`, 'jenkins');
  const url = String(build.url ?? `${src.jenkins}/${build.number}/`).replace(/\/?$/, '/');
  const version = versionOf(build), base = { build: n(build.number), build_url: url, when: new Date(n(build.timestamp)).toISOString(), status: String(build.result ?? ''), ...(version ? { version } : {}) };
  let text: Promise<string> | null = null, rpWarn = '';
  const rpCfg = src.reportportal?.url && src.reportportal?.project ? src.reportportal : null;
  const viaRp = <T extends AtResult>(r: T): T => rpWarn && rpCfg ? { ...r, warn: `ReportPortal not read (${rpWarn}); figures from the console`, report: `${rpCfg.url}/ui/#${rpCfg.project}/launches/all`, report_kind: 'reportportal' } : r;
  const consoleText = () => text ??= get(`${url}consoleText`, 'jenkins', 'text').catch(() => '');
  const hasAllure = (build.actions ?? []).some((a: any) => a?.urlName === 'allure' || /allure/i.test(a?._class ?? ''));
  // Allure is asked for even when the build does not announce it (a pipeline that publishes the report itself lists
  // no Allure action): a build without the report answers 404 and the next source counts
  const order = src.source ? [src.source] : ['allure', 'reportportal', 'junit', 'pytest'] as const;
  for (const kind of order) {
    if (kind === 'allure') {
      const sum = await get(`${url}allure/widgets/summary.json`, 'jenkins').catch((e: any) => !src.source && !hasAllure && e.status === 404 ? null : Promise.reject(e));
      if (!sum) continue;
      const s = sum.statistic ?? {}, report = `${url}allure/`;
      const whole = { total: n(s.total), pass: n(s.passed), fail: n(s.failed), blocked: n(s.broken) + n(s.unknown), skip: n(s.skipped) };
      // its sub-suites as folders; one Allure suite of the report (a suite line of its own) counts only its tests
      const parts = await allureFolders(report, src.allure_suite).catch((e: any) => { if (src.allure_suite) throw e; return null; });
      return { ...base, kind, ...(parts?.tally ?? whole), report: parts?.uid ? `${report}#suites/${parts.uid}` : report, allure: { url: report, ...(src.allure_suite ? { suite: src.allure_suite, uid: parts?.uid } : {}) },
        ...(parts && Object.keys(parts.folders).length ? { folders: parts.folders } : {}) };
    }
    if (kind === 'reportportal') {
      // configured but not readable (no token on this computer): the next source counts, the report still links the
      // launches, and the reading says why
      const rp = await reportPortal(src, { ...build, url }, consoleText).catch((e: any) => { if (src.source) throw e; rpWarn = e.message; return null; });
      if (rp) return { ...base, kind, ...rp };
      if (rpWarn) continue;
      if (src.source) throw new Error('No ReportPortal launch found: link it in the build description or console, or set reportportal.url, project and launch in at.json');
      continue;
    }
    if (kind === 'pytest') {
      const t = pytestTally(await consoleText());
      if (t) return viaRp({ ...base, kind, ...t, report: `${url}console` });
      // a build that stopped before its tests (an install failure): no tests, and the reason it gave
      const why = (await consoleText()).match(/^(?:ERROR: .+|.*Failed to install APK.+|.*Installation failed.+)$/m)?.[0].replace(/^ERROR:\s*/, '').slice(0, 160);
      if (why || base.status === 'FAILURE') return { ...base, kind, total: 0, pass: 0, fail: 0, blocked: 0, skip: 0, report: `${url}console`, note: why || `Build ${base.status.toLowerCase()} before any test ran` };
      throw new Error('The build has no Allure report, ReportPortal launch, JUnit report or pytest summary');
    }
    const t = await get(`${url}testReport/api/json?tree=totalCount,passCount,failCount,skipCount`, 'jenkins').catch((e: any) => e.status === 404 ? null : Promise.reject(e));
    if (!t) { if (src.source) throw new Error('The build has no JUnit test report'); continue; }
    const fail = n(t.failCount), skip = n(t.skipCount), total = n(t.totalCount) || n(t.passCount) + fail + skip;
    return viaRp({ ...base, kind: 'junit' as const, total, pass: t.passCount != null ? n(t.passCount) : total - fail - skip, fail, blocked: null, skip, report: `${url}testReport/` });
  }
  throw new Error('No report found');
}

/** The [AT Found] eBugs of a table: eCL tickets of the product's platform whose Short Description carries [AT Found]
 *  (or [AT]) and the table's words (at.json `ebugs`, else its title). Reading only. */
export async function readAtBugs(feature: string, platform: string, words: string): Promise<AtBug[]> {
  const product = (() => { try { return JSON.parse(readFileSync(join(LIBRARY, feature.split('/')[0], 'product.json'), 'utf8'))?.[platform]?.ecl_product ?? ''; } catch { return ''; } })();
  const want = words.toLowerCase().split(/\s+/).filter(Boolean), out = new Map<string, AtBug>();
  // eCL's match drops the brackets, so the search asks for the words and the tag is checked here
  for (let page = 1; page <= 5; page++) {
    const rows = await eclSearch([{ field: 'ShortDescription', match: { query: words || 'AT Found' } }, ...(product ? [{ field: 'ProductName', match: { query: product } }] : [])], page, 200);
    for (const r of rows) {
      const short = String(r?.ShortDescription ?? ''), low = short.toLowerCase();
      if (!AT_TAG.test(short) || !want.every(w => low.includes(w)) || (product && r?.ProductName && r.ProductName !== product)) continue;
      out.set(String(r.BugCode), { code: String(r.BugCode), status: String(r.Status ?? ''), short, created: r.CreateTime ? String(r.CreateTime) : undefined, build: r.Build ? String(r.Build) : undefined });
    }
    if (rows.length < 200) break;
    await new Promise(r => setTimeout(r, 300));
  }
  return [...out.values()];
}

/** A converted table with no link: link it to the suite folder named exactly as its AT code's tests folder, when the
 *  suite's latest launch has that folder (user, 2026-12-04). Writes at.json as 「Link AT results」 would. */
async function autoLink(feature: string, platform: string): Promise<AtSource | null> {
  const link = convertedLink(feature, platform); if (!link) return null;
  const folder = link.folder, product = feature.split('/')[0], suite = readSuites(product, platform).find(x => x.id === link.suite); if (!suite) return null;
  const sk = suiteKey(product, platform, suite.id), was = load()[sk];
  if (!was?.result || Date.now() - was.at > 300_000) await readSuite(product, platform, suite, []);
  // the folder is in the latest build, and (a sub-suite shared with other tests) so is one of the table's scenarios
  const f = load()[sk]?.result?.folders?.[folder];
  if (!f || !folderShare(f, tableStories(feature, platform))) return null;
  return setAtSource(feature, platform, { folder, suite: suite.id });
}

let busy: Promise<unknown> | null = null;
/** Read the tables' latest builds (and their [AT] eBugs) now; one refresh at a time, each table's error kept with it. */
export async function refreshAt(tables: [string, string][]): Promise<{ asked: number; read: number; errors: string[] }> {
  while (busy) await busy.catch(() => {});
  let read = 0; const errors: string[] = [];
  const run = (async () => {
    for (const [feature, platform] of tables) {
      assertIds(feature, platform);
      let src: AtSource | undefined = readAtSources(feature)[platform];
      const k = key(feature, platform), e: Entry = { ...load()[k], at: Date.now() };
      if (!src) src = await autoLink(feature, platform) ?? undefined;
      if (src?.folder) {
        // a folder of the product's suite: its latest reading (read again when older than 5 minutes)
        const want = src.suite ?? 'core', product = feature.split('/')[0], suite = readSuites(product, platform).find(x => x.id === want);
        const sk = suiteKey(product, platform, suite?.id ?? ''), was = load()[sk];
        if (suite && (!was?.result || Date.now() - was.at > 300_000)) await readSuite(product, platform, suite, []);
        const r = load()[sk]?.result, folder = src.folder, f = r?.folders?.[folder], share = f ? folderShare(f, tableStories(feature, platform)) : null;
        if (!suite) { e.error = `No suite "${want}" in ${product}/product.json › at.${platform}`; delete e.result; }
        else if (!r) { e.error = load()[sk]?.error ?? 'The suite was not read'; delete e.result; }
        else if (!f) { e.error = r.folders ? `No folder "${folder}" in ${r.launch?.name ?? 'the launch'} (folders: ${Object.keys(r.folders).join(', ')})` : `The suite's results have no folders: ${r.warn?.replace(/; figures from the console$/, '') ?? 'ReportPortal not read'}`; delete e.result; }
        else if (!share) { e.error = `None of the table's scenarios is in ${folder} of Jenkins #${r.build} yet (its stories: ${Object.keys(f.stories ?? {}).filter(Boolean).join(', ') || 'none'})`; delete e.result; }
        else { const c = share.tally;
          e.result = { ...r, folders: undefined, folder, stories: share.stories, total: c.total, pass: c.pass, fail: c.fail, skip: c.skip, blocked: Math.max(0, c.total - c.pass - c.fail - c.skip),
            report: r.launch ? `${r.launch.url}/ui/#${r.launch.project}/launches/all/${r.launch.id}/${f.id}` : r.allure ? `${r.allure.url}#suites/${f.id}` : r.report, note: undefined, warn: undefined };
          delete e.error; read++; await withTests(e, f.id); }
        if (e.error) errors.push(`${feature} ${platform}: ${e.error}`);
      } else if (src?.jenkins) {
        try { e.result = await readJenkins(src); delete e.error; read++; await withTests(e, null); }
        catch (err: any) { e.error = String(err?.message ?? err).slice(0, 200); errors.push(`${feature} ${platform}: ${e.error}`); }
      } else { delete e.result; delete e.tests; e.error = src?.auto === false ? 'Unlinked' : 'No Jenkins job linked'; }
      if (eclToken()) {
        const words = src?.ebugs || readManifest(feature, platform)?.title || feature.split('/')[1].replace(/-/g, ' ');
        try { e.bugs = await readAtBugs(feature, platform, words); e.bugs_at = Date.now(); delete e.bugs_error; }
        catch (err: any) { e.bugs_error = String(err?.message ?? err).slice(0, 200); }
      }
      load()[k] = e;
    }
  })();
  busy = run;
  try { await run; } finally { busy = null; save(); }
  return { asked: tables.length, read, errors };
}

// ---- The product's own AT suite (user, 2026-11-27): every case already automated, one line of its own on the
// Regression (AT) tab, named 「Core AT suite」. It lives in library/<product>/product.json:
//   "at": { "<platform>": [ { "id": "core", "name": "Core AT suite", "jenkins": "<the SFT job running the whole suite>" } ] }
// The job's latest build gives the figures and the report. Only the SFT results are shown (user, 2026-12-03): BFT and
// other jobs of the suite are not listed.
export type AtSuite = AtSource & { id: string; name: string; jenkins: string };
/** The product's suites on a platform. A job that reports several Allure suites (its entry's `suites`, each with an
 *  `allure_suite`) is one suite per Allure suite, under that sub-entry's id; else the entry itself. */
export function readSuites(product: string, platform: string): AtSuite[] {
  try {
    const v = JSON.parse(readFileSync(join(LIBRARY, product, 'product.json'), 'utf8'))?.at?.[platform];
    return (Array.isArray(v) ? v.filter((x: any) => x?.id && x?.jenkins) : []).flatMap((x: any): AtSuite[] => {
      const parts = (Array.isArray(x.suites) ? x.suites : []).filter((su: any) => su?.id && su?.allure_suite);
      return parts.length ? parts.map((su: any) => ({ id: String(su.id), name: String(su.name ?? su.allure_suite), jenkins: x.jenkins, source: 'allure' as const, allure_suite: String(su.allure_suite), ...(su.ebugs ?? x.ebugs ? { ebugs: su.ebugs ?? x.ebugs } : {}) })) : [x];
    });
  } catch { return []; }
}
const suiteKey = (product: string, platform: string, id: string, label = '') => `suite|${product}|${platform}|${id}${label ? `|${label}` : ''}`;
/** A suite as the Dashboard shows it: its latest build (this computer's last reading). */
export function suiteOf(product: string, platform: string, s: AtSuite) {
  const r: Entry | undefined = load()[suiteKey(product, platform, s.id)];
  const bugs = atBugFigures(r?.bugs, r?.result);
  return { id: s.id, name: s.name, platform, job: s.jenkins, ...(s.allure_suite ? { part: s.allure_suite } : {}), result: r?.result ?? null, error: r?.error ?? null, read: r?.at ?? 0, bugs };
}
/** Read the product's suites on this platform now (one refresh at a time with the tables'). */
export async function refreshSuites(product: string, platform: string): Promise<{ asked: number; read: number; errors: string[] }> {
  while (busy) await busy.catch(() => {});
  let read = 0, asked = 0; const errors: string[] = [];
  // several Allure suites of one job share the job's [AT] eBugs: counted on the first of them only
  const jobs = new Set<string>();
  const run = (async () => { for (const s of readSuites(product, platform)) {
    const r = await readSuite(product, platform, s, errors, !jobs.has(s.jenkins)); jobs.add(s.jenkins); asked += r.asked; read += r.read;
  } })();
  busy = run;
  try { await run; } finally { busy = null; save(); }
  return { asked, read, errors };
}
/** One suite: its job (with its ReportPortal folders) and its [AT] eBugs. */
async function readSuite(product: string, platform: string, s: AtSuite, errors: string[], bugs: boolean | null = null): Promise<{ asked: number; read: number }> {
  let read = 0, asked = 0;
  const one = async (k: string, src: AtSource, name: string) => {
    asked++; const e: Entry = { ...load()[k], at: Date.now() };
    try { e.result = await readJenkins(src); delete e.error; read++; }
    catch (err: any) { e.error = String(err?.message ?? err).slice(0, 200); errors.push(`${name}: ${e.error}`); }
    load()[k] = e;
  };
  {
    await one(suiteKey(product, platform, s.id), s, s.name);
    // its [AT] eBugs: every [AT] ticket of the product on this platform (or those holding the suite's `ebugs` words)
    // bugs null: a read for a table's folder, the suite's eBugs left as they were
    if (bugs === false) { const e = load()[suiteKey(product, platform, s.id)]!; delete e.bugs; delete e.bugs_at; delete e.bugs_error; }
    else if (bugs !== null && eclToken()) { const e = load()[suiteKey(product, platform, s.id)]!;
      try { e.bugs = await readAtBugs(`${product}/_`, platform, s.ebugs ?? ''); e.bugs_at = Date.now(); delete e.bugs_error; } catch (err: any) { e.bugs_error = String(err?.message ?? err).slice(0, 200); } }
  }
  save();
  return { asked, read };
}
