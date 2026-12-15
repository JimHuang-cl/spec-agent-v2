// Quality after release (user, 2026-12-11: every suggestion of the review 「PowerDirector Android Dashboard 加強建議」):
// what the Dashboard's 「Released versions」 tab shows for a product on one platform. One row per version of the
// roadmap, read from eCL's bugs and the saved crash readings:
//  - found before and after its GM (a bug counts for the version its title names, 「PDR-A 16.9.0 - …」; found after the
//    GM day = it escaped the release), the customer-service tickets (the eCL project named 「[CS] …」), the hotfixes
//    that followed (later patch versions of the same minor on the roadmap or in the crash readings), and DRE, the
//    defect removal efficiency: found before ÷ (found before + escaped);
//  - the share of S1+S2 among its bugs, and of the bugs an agent found (「[AIFound]」, 「[AIAgent]」, 「[ATFound]」 in the
//    title) against the ones people found;
//  - crash-free users over the first 7 and 30 days from its launch (lib/crash.ts › releases);
//  - a light from the KPI thresholds (product.json › <platform> › kpi; DEFAULT_KPI where a product sets none): red
//    when a threshold is missed, amber when none is missed but one cannot be judged yet, green when all are met;
//  - why each escaped bug was missed (escapes.<platform>.json in the product's library folder, kept in git: a
//    person's or an agent's judgement, never worked out by the server).
// And the open bugs week by week for the last half year, rebuilt from each bug's create and close times: every bug
// open on that Monday, whatever its status was then (eCL keeps no status history), so it is not the eBug report's
// count and is drawn apart from it.
// The roadmap keeps a version's GM day, not its FCS day, and no hotfix record: both are said on the page.
// Read from eCL on request with this computer's token; kept on this computer only (~/.spec-agent-v2/quality/, never
// committed). Reading only: nothing is written to a ticket. Each platform is its own.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { STATE_HOME } from './legacy-names.ts';
import { LIBRARY, PLATFORMS } from './library.ts';
import { eclSearch, isOpenStatus, token } from './ebug-status.ts';
import { crashFree, crashView } from './crash.ts';
import { eclProduct, versionOf } from './known-bugs.ts';

// (SPEC_AGENT_V2_QUALITY_DIR: another folder, for tests and a look at the page with sample rows)
const DIR = process.env.SPEC_AGENT_V2_QUALITY_DIR || join(STATE_HOME, 'quality');
const PAGE = 200, MAX_PAGES = 40, SPACING_MS = 300, FRESH_MS = 60_000;
/** How far back the bugs are read, and how many weeks the open-bug trend shows. */
export const SINCE_DAYS = 400, TREND_WEEKS = 26;

export type QBug = { code: string; short: string; status: string; severity: number | null; version: string; created: string;
  /** the day it was closed; its create day when eCL gives a closed status and no close time; '' while open */
  closed: string; project: string; creator: string;
  /** found by an agent (title tag), a customer-service ticket (its project), and whether it counts as a defect */
  ai: boolean; cs: boolean; real: boolean };
export type QStore = { at: number; ecl_product: string; since: string; complete: boolean; reached: string; bugs: QBug[]; error?: string };
export type Reason = 'case' | 'agent' | 'scope';
export type Tag = { reason: Reason; table: string; note?: string; by: string; at: string };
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

export function toQBug(row: any): QBug | null {
  const code = String(row?.BugCode ?? '').toUpperCase(), status = String(row?.Status ?? ''), short = String(row?.ShortDescription ?? ''), sev = Number(row?.EbugSeverity);
  if (!code) return null;
  const created = String(row?.CreateTime ?? '').slice(0, 10), project = String(row?.TemplateName ?? '');
  return { code, short, status, severity: sev >= 1 && sev <= 4 ? sev : null, version: versionOf(short), created, closed: isOpenStatus(status) ? '' : String(row?.CloseTime ?? '').slice(0, 10) || created,
    project, creator: String(row?.Creator ?? ''), ai: AI_TAG.test(short), cs: /^\s*\[CS\]/i.test(project), real: row?.IsValid !== false && !NOT_A_DEFECT.test(status.replace(/\s+/g, '').toLowerCase()) };
}

export const qualityStore = (product: string, platform: string, dir = DIR): QStore | null => idOk(product, platform) && existsSync(storeFile(product, platform, dir)) ? readJson<QStore | null>(storeFile(product, platform, dir), null) : null;
const busy = new Map<string, Promise<QStore>>();
/** Read every bug of the product created in the last SINCE_DAYS from eCL, whatever its status. One read at a time per
 *  product and platform; one under a minute old is kept; an error keeps the earlier read and adds the error to it. */
export function refreshQuality(product: string, platform: string, opts: { search?: typeof eclSearch; today?: string; dir?: string } = {}): Promise<QStore> {
  const k = `${product}/${platform}`, was = opts.search ? null : qualityStore(product, platform);
  if (was && !was.error && Date.now() - was.at < FRESH_MS) return Promise.resolve(was);
  let run = busy.get(k);
  if (!run) { run = read(product, platform, opts).finally(() => busy.delete(k)); busy.set(k, run); }
  return run;
}
async function read(product: string, platform: string, opts: { search?: typeof eclSearch; today?: string; dir?: string }): Promise<QStore> {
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
    return save({ at: Date.now(), ecl_product: name, since, complete, reached: complete ? since : reached || since, bugs: [...seen.values()] });
  } catch (e: any) { const was = qualityStore(product, platform, dir); return save({ ...(was ?? { at: 0, ecl_product: name, since, complete: false, reached: since, bugs: [] }), error: String(e?.message ?? e).slice(0, 200) }); }
}

// ---- why an escaped bug was missed: kept in the library, in git
const tagFile = (product: string, platform: string) => join(LIBRARY, product, `escapes.${platform}.json`);
export const REASONS: Reason[] = ['case', 'agent', 'scope'];
export function readTags(product: string, platform: string): Record<string, Tag> { return idOk(product, platform) ? readJson<any>(tagFile(product, platform), {})?.tags ?? {} : {}; }
/** Set, change or (reason '') clear why an escaped bug was missed and which table should have caught it. */
export function setTag(product: string, platform: string, code: string, tag: { reason: string; table?: string; note?: string; by: string }, now = new Date()): Record<string, Tag> {
  if (!idOk(product, platform) || !existsSync(join(LIBRARY, product, 'product.json'))) throw new Error(`No such product or platform: ${product} ${platform}`);
  if (!/^[A-Z0-9-]{6,40}$/i.test(code)) throw new Error('Not an eBug code.');
  if (tag.reason && !REASONS.includes(tag.reason as Reason)) throw new Error(`The reason is one of ${REASONS.join(', ')} (case: no case covered it; agent: a case covered it and the run missed it; scope: outside what the table tests), or empty to clear it.`);
  const table = String(tag.table ?? '').trim();
  if (table && !tablesOf(product, platform).includes(table)) throw new Error(`No table ${table} on ${platform}.`);
  const tags = readTags(product, platform); code = code.toUpperCase();
  if (!tag.reason) delete tags[code]; else tags[code] = { reason: tag.reason as Reason, table, ...(tag.note?.trim() ? { note: tag.note.trim().slice(0, 300) } : {}), by: String(tag.by || 'someone').slice(0, 60), at: now.toISOString() };
  writeFileSync(tagFile(product, platform), `${JSON.stringify({ _note: 'Why each bug that escaped a release was missed (case: no case covered it; agent: a case covered it and the run missed it; scope: outside what the table tests) and the table that should have caught it. Set on the Dashboard\'s Released versions tab or with scripts/quality.ts.', tags: Object.fromEntries(Object.entries(tags).sort()) }, null, 2)}\n`);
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
const minor = (v: string) => v.split('.').slice(0, 2).join('.');

/** What the 「Released versions」 tab shows. */
export function qualityView(product: string, platform: string, opts: { dir?: string; crashDir?: string; now?: number } = {}) {
  const store = qualityStore(product, platform, opts.dir), now = opts.now ?? Date.now(), today = taipeiDay(now);
  const { kpi, set } = kpiOf(product, platform), tags = readTags(product, platform), tables = tablesOf(product, platform);
  const rels: { version: string; gm: string }[] = (readJson<any>(join(LIBRARY, product, 'releases.json'), {})?.releases ?? []).filter((r: any) => r?.platform === platform && r.version && typeof r.gm === 'string').map((r: any) => ({ version: String(r.version), gm: r.gm })).sort((a: any, b: any) => a.gm.localeCompare(b.gm) || verKey(a.version).localeCompare(verKey(b.version)));
  const shown = [...rels.filter(r => r.gm < today), ...rels.filter(r => r.gm >= today).slice(0, 1)];
  const bugs = (store?.bugs ?? []).filter(b => b.real), crash = crashView(product, platform, opts.crashDir, now);
  const crashVersions = [...new Set([...(crash?.rows ?? []).map(r => r.version), ...(crash?.releases ?? []).map(r => r.version)])];
  // crash-free users over the first n days from launch: the days' users with no crash ÷ the days' users
  const window = (version: string, n: number) => { const days = crash?.releases.find(r => r.version === version)?.days ?? []; if (!days.length || Math.max(...days.map(d => d.n)) < n - 1) return null;
    const w = days.filter(d => d.n < n), users = w.reduce((s, d) => s + (d.users ?? 0), 0), hit = w.reduce((s, d) => s + (d.affected_users ?? 0), 0); return crashFree({ users, affected_users: hit }) ?? null; };
  const rows = shown.map((r, i) => {
    const released = r.gm < today, nextGm = rels.find(x => x.gm > r.gm)?.gm ?? '9999-12-31';
    const finds = bugs.filter(b => !b.cs && b.version === r.version), before = finds.filter(b => b.created <= r.gm), after = finds.filter(b => b.created > r.gm);
    const cs = bugs.filter(b => b.cs && (b.version === r.version || (!b.version && released && b.created > r.gm && b.created <= nextGm)));
    const escapes = released ? [...after, ...cs] : [], s12 = escapes.filter(b => (b.severity ?? 9) <= 2).length;
    const hotfixes = [...new Set([...rels.map(x => x.version), ...crashVersions])].filter(v => minor(v) === minor(r.version) && verKey(v) > verKey(r.version) && (rels.find(x => x.version === v)?.gm ?? today) <= today).sort((a, b) => verKey(a).localeCompare(verKey(b)));
    const all = [...finds, ...cs];
    return { version: r.version, gm: r.gm, released, found: all.length, before: before.length, after: after.length, cs: cs.length, escapes_s12: s12, hotfixes,
      dre: released ? pct(before.length, before.length + escapes.length) : null, s12_share: pct(all.filter(b => (b.severity ?? 9) <= 2).length, all.length), ai_share: pct(all.filter(b => b.ai).length, all.length),
      d7: window(r.version, 7), d30: window(r.version, 30),
      escapes: escapes.sort((a, b) => (a.severity ?? 9) - (b.severity ?? 9) || b.created.localeCompare(a.created)).map(b => ({ code: b.code, short: b.short, status: b.status, severity: b.severity, created: b.created, cs: b.cs, ai: b.ai, open: !b.closed, suggest: suggestTable(b.short, tables), tag: tags[b.code] ?? null })) };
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
    .map(d => { const open = bugs.filter(b => !b.cs && b.created <= d && (!b.closed || b.closed > d)); return { monday: d, open: open.length, s12: open.filter(b => (b.severity ?? 9) <= 2).length }; }) : [];
  return { product, platform, ecl_product: eclProduct(product, platform), read: store ? { at: store.at, since: store.since, complete: store.complete, reached: store.reached, bugs: store.bugs.length, ...(store.error ? { error: store.error } : {}) } : null,
    kpi, kpi_set: set, rows: lit.reverse(), trend, tables, crash_source: crash?.source ?? '' };
}
