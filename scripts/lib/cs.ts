// Customer-support readings (user, 2026-12-21): what customers hit after a version went out, and what they ask about
// most whatever the version, for the Dashboard's 「Released versions」 tab. Two sources:
//  - the weekly reports the customer-support team sends per product family (support tickets and store reviews,
//    already grouped into concerns and written as prose). A script cannot read a mailbox or judge prose, so, like the
//    crash rates, an agent reads the week's report and saves it here as a reading (scripts/cs.ts, the cs-report
//    skill); the page shows what was saved, from which report and when;
//  - the team's suggestion sheet (feature requests counted per week), shared by link, which this file reads itself.
// A reading is one report of one week for one product. A report often covers several platforms at once (Android and
// iOS, PC and Mac): each item says its platform, or 'all' when the report does not tell them apart, and such an item
// is shown once as combined, never copied to each platform. Counts keep the report's own unit (tickets, cases,
// inquiries); a week with no reading is missing, never zero.
// What is critical is the support team's call, not worked out here: an item is `flagged` when the report raises it
// in its summary, watch or incident part. An item belongs to a version only when the report names that version; a
// general concern is never given to the newest version by its date. How an issue moves (new, worsening, ongoing,
// improving) comes from what the report says, else from the count of the reading before; an issue the newest report
// no longer mentions is 「awaiting update」, not resolved: only the report (or a person) says resolved.
// What a person corrects (user, 2026-12-21: QA can correct an issue's version and category) is a judgement, kept in
// git like the escaped bugs' tags: library/<product>/cs-corrections.json, per report and issue key, applied to that
// issue in every week. The readings themselves are never changed by a correction.
// Kept on this computer only (~/.spec-agent-v2/cs/<product>.json, never committed): the reports are internal mail.
// Readings hold concerns and counts, never a customer's name, address or ticket number (checkCs refuses them).
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseCsv } from './csv.ts';
import { STATE_HOME } from './legacy-names.ts';
import { LIBRARY, PLATFORMS } from './library.ts';

// (SPEC_AGENT_V2_CS_DIR: another folder, for tests and for a look at the page with sample figures)
const DIR = process.env.SPEC_AGENT_V2_CS_DIR || join(STATE_HOME, 'cs');
const KEEP = 160;
/** An issue the newest report no longer mentions stays listed as awaiting an update for this many weeks. */
export const AWAIT_WEEKS = 8;
/** The weeks of history an item carries on the page. */
export const HISTORY_WEEKS = 12;
/** The suggestion sheet is read again when its copy is older than this many days. */
export const SHEET_STALE_DAYS = 7;

export type T = { en: string; zh: string };
export const CATEGORIES = ['issue', 'purchase', 'howto', 'service', 'suggestion', 'other'] as const;
export const TRENDS = ['new', 'worsening', 'ongoing', 'improving', 'resolved'] as const;
export const UNITS = ['tickets', 'cases', 'inquiries'] as const;
export type Category = typeof CATEGORIES[number];
export type Trend = typeof TRENDS[number];
export type Unit = typeof UNITS[number];
/** cs: support tickets, cases or inquiries (the reading's unit); store: store reviews; customers: distinct people,
 *  where the report counts them apart. */
export type Counts = { cs?: number; store?: number; customers?: number };
export type CsItem = {
  /** the issue's name across weeks, e.g. 「export-stops-storage」: the same issue keeps its key in every reading */
  key: string;
  title: T; summary?: T;
  /** one of the reading's platforms, or 'all' when the report does not tell them apart */
  platform: string;
  /** the app versions the report ties the issue to; empty when it names none */
  versions: string[];
  /** introduced: the report says the version brought it; affects: an older problem still seen on it */
  relation?: 'introduced' | 'affects';
  /** raised in the report's summary, watch or incident part: the support team's own call */
  flagged: boolean;
  category: Category;
  counts: Counts;
  /** the counts the report itself gives for the week before, when no reading of that week is saved */
  before?: Counts;
  /** the cs count per platform, for an item of platform 'all' whose report gives the split */
  split?: Record<string, number>;
  /** the share of the report's base, in percent, as the report gives it */
  share?: number;
  /** how the report says it is moving */
  said?: Trend;
  /** the support team's own status words, e.g. 「Urgent: RD」 */
  cs_status?: string;
  ebugs?: string[];
  /** where the fix stands: the version it is in, and whether that version has reached users */
  fix?: { version?: string; with_users?: boolean };
};
export type Totals = Counts & { platform: string };
export type CsReading = {
  read_at: string; by: string;
  /** the report's id in product.json › cs › reports */
  report: string;
  /** the report's own week, 「2026W50」 */
  week: string;
  period: { from: string; to: string };
  /** the report's title as sent */
  source: string;
  platforms: string[];
  unit: Unit;
  /** everything the report counted that week, per platform or 'all' */
  totals?: Totals[];
  items: CsItem[];
  note?: T;
};
export type ReportConfig = { id: string; subject: string; platforms: string[]; unit: Unit;
  /** what the report covers, in words, where naming its platforms would mislead (「all environments」) */
  scope?: T };
export type SheetConfig = { sheet_id: string; gid: string; platforms: string[]; url?: string };
export type CsConfig = { reports: ReportConfig[]; suggestions: SheetConfig | null };

const DAY = /^\d{4}-\d{2}-\d{2}$/, WEEK = /^\d{4}W(0[1-9]|[1-4]\d|5[0-3])$/, VERSION = /^\d+(\.\d+){1,3}$/, KEY = /^[a-z0-9]+(-[a-z0-9]+)*$/;
// a customer's address or a support ticket number has no place in a reading
const PRIVATE = /[\w.+-]+@[\w-]+\.[\w.-]+|\bCS\d{6,}\b/i;
const productOk = (product: string) => /^[a-z0-9-]+$/.test(product) && existsSync(join(LIBRARY, product, 'product.json'));
const fileOf = (product: string, dir = DIR) => join(dir, `${product}.json`);
const sheetFile = (product: string, dir = DIR) => join(dir, `${product}.suggestions.json`);
const verKey = (v: string) => v.split('.').map(n => n.padStart(6, '0')).join('.');
const readJson = (path: string): any => { try { return JSON.parse(readFileSync(path, 'utf8')); } catch { return null; } };

/** The ISO week of a day in Taipei, 「2026W50」. */
export function isoWeek(ms: number): string {
  const [y, m, d] = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Taipei' }).format(new Date(ms)).split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, d)); t.setUTCDate(t.getUTCDate() + 4 - (t.getUTCDay() || 7));   // the week's Thursday
  const week = Math.ceil(((t.getTime() - Date.UTC(t.getUTCFullYear(), 0, 1)) / 86_400_000 + 1) / 7);
  return `${t.getUTCFullYear()}W${String(week).padStart(2, '0')}`;
}
/** A report is sent some days after its week ends, and each team's weeks run a little differently: so whether the
 *  next one is due is told from the report's own last period, never from the calendar week. */
export const GRACE_DAYS = 6;
/** The week after a report's own week label (「2026W52」 → 「2026W53」 in a year that has one, else 「2027W01」). */
export function nextWeek(week: string): string {
  const y = +week.slice(0, 4), n = +week.slice(5) + 1, last = +isoWeek(Date.UTC(y, 11, 28, 4)).slice(5);
  return n > last ? `${y + 1}W01` : `${y}W${String(n).padStart(2, '0')}`;
}
/** Whether the report after `latest` should be in by now: its period ends 7 days after the last one's, and it is
 *  due once GRACE_DAYS more have passed (Taipei days). With no reading at all a report is due. */
export function reportDue(latest: Pick<CsReading, 'week' | 'period'> | null | undefined, now = Date.now()): { due: boolean; next_week: string | null; due_from: string | null } {
  if (!latest) return { due: true, next_week: null, due_from: null };
  const from = new Date(Date.parse(`${latest.period.to}T00:00:00Z`) + (7 + GRACE_DAYS + 1) * 86_400_000).toISOString().slice(0, 10);
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Taipei' }).format(new Date(now));
  return { due: today >= from, next_week: nextWeek(latest.week), due_from: from };
}

/** What the product's product.json says about its support reports and suggestion sheet. */
export function csConfig(product: string): CsConfig {
  const cs = productOk(product) ? readJson(join(LIBRARY, product, 'product.json'))?.cs : null;
  const plats = (v: any) => (Array.isArray(v) ? v : []).filter((p: any) => PLATFORMS.includes(p));
  const reports: ReportConfig[] = (Array.isArray(cs?.reports) ? cs.reports : [])
    .filter((r: any) => KEY.test(String(r?.id ?? '')) && String(r?.subject ?? '').trim() && plats(r?.platforms).length && UNITS.includes(r?.unit))
    .map((r: any) => ({ id: String(r.id), subject: String(r.subject).trim(), platforms: plats(r.platforms), unit: r.unit,
      ...(String(r.scope?.en ?? '').trim() && String(r.scope?.zh ?? '').trim() ? { scope: { en: String(r.scope.en).trim(), zh: String(r.scope.zh).trim() } } : {}) }));
  const s = cs?.suggestions;
  const suggestions = s && /^[\w-]{20,}$/.test(String(s.sheet_id ?? '')) && /^\d+$/.test(String(s.gid ?? '')) && plats(s.platforms).length
    ? { sheet_id: String(s.sheet_id), gid: String(s.gid), platforms: plats(s.platforms), ...(s.url ? { url: String(s.url) } : {}) } : null;
  return { reports, suggestions };
}

export function readCs(product: string, dir = DIR): CsReading[] {
  if (!productOk(product)) return [];
  const j = readJson(fileOf(product, dir)); return Array.isArray(j?.readings) ? j.readings : [];
}

/** Check a draft against its report's settings and make the reading of it; throws with every problem named. */
export function checkCs(draft: any, by: string, report: ReportConfig, now = new Date()): CsReading {
  const bad: string[] = [], text = (v: any) => typeof v === 'string' ? v.trim() : '';
  const both = (v: any, name: string, need = false): T | undefined => {
    if (v == null) { if (need) bad.push(`${name} is missing: { "en": "…", "zh": "…" }`); return undefined; }
    if (!text(v?.en) || !text(v?.zh)) { bad.push(`${name} needs both languages: { "en": "…", "zh": "…" }`); return undefined; }
    if (PRIVATE.test(v.en) || PRIVATE.test(v.zh)) bad.push(`${name} holds an e-mail address or a support ticket number: leave customers' details out`);
    return { en: text(v.en), zh: text(v.zh) }; };
  const counts = (v: any, name: string, fields: readonly string[] = ['cs', 'store', 'customers']): Counts => { const c: Record<string, number> = {};
    if (v != null && typeof v !== 'object') { bad.push(`${name} must be an object of counts`); return c; }
    for (const [k, n] of Object.entries(v ?? {})) { if (n == null) continue;
      if (!fields.includes(k)) bad.push(`${name}.${k} is not a count (use ${fields.join(', ')})`);
      else if (!Number.isInteger(n) || (n as number) < 0) bad.push(`${name}.${k} must be a whole number of 0 or more`); else c[k] = n as number; }
    return c; };
  const week = text(draft?.week), from = text(draft?.period?.from), to = text(draft?.period?.to);
  if (!WEEK.test(week)) bad.push('week must be the report\'s own week like 2026W50');
  if (!DAY.test(from) || !DAY.test(to) || from > to) bad.push('period needs { "from": "YYYY-MM-DD", "to": "YYYY-MM-DD" }, from not after to');
  else if (to > new Date(now.getTime() + 86_400_000).toISOString().slice(0, 10)) bad.push('period.to is in the future');
  if (!text(draft?.source)) bad.push('source is missing: the report\'s title as it was sent');
  if (!text(by)) bad.push('--by is missing: who read the report ("Claude", "Codex" or a person)');
  const places = [...report.platforms, 'all'];
  const totals: Totals[] = [];
  for (const [i, t] of (Array.isArray(draft?.totals) ? draft.totals : []).entries()) {
    if (!places.includes(t?.platform)) { bad.push(`totals[${i}].platform must be one of ${places.join(', ')}`); continue; }
    const { platform, ...rest } = t; totals.push({ platform, ...counts(rest, `totals[${i}]`) });
  }
  const items: CsItem[] = [], seen = new Set<string>();
  if (!Array.isArray(draft?.items) || !draft.items.length) bad.push('items is empty: one item per concern the report names');
  for (const [i, it] of (Array.isArray(draft?.items) ? draft.items : []).entries()) {
    const at = `items[${i}]`, key = text(it?.key);
    if (!KEY.test(key)) bad.push(`${at}.key must be lower-case words joined by hyphens, the same in every week (see "cs.ts <product> keys")`);
    else if (seen.has(key)) bad.push(`${at}.key repeats "${key}": one item per issue in a reading`);
    seen.add(key);
    const title = both(it?.title, `${at}.title`, true), summary = both(it?.summary, `${at}.summary`);
    if (!places.includes(it?.platform)) bad.push(`${at}.platform must be one of ${places.join(', ')} ("all" when the report does not tell them apart)`);
    const versions = Array.isArray(it?.versions) ? [...new Set<string>(it.versions.map(text))] : null;
    if (!versions) bad.push(`${at}.versions must be a list: the versions the report names, [] when it names none`);
    else for (const v of versions) if (!VERSION.test(v)) bad.push(`${at}.versions holds "${v}": an app version like 16.9.0`);
    if (typeof it?.flagged !== 'boolean') bad.push(`${at}.flagged must be true or false: whether the report raises it in its summary, watch or incident part`);
    if (!CATEGORIES.includes(it?.category)) bad.push(`${at}.category must be one of ${CATEGORIES.join(', ')}`);
    if (it?.relation != null && !['introduced', 'affects'].includes(it.relation)) bad.push(`${at}.relation is "introduced" or "affects"`);
    if (it?.relation != null && versions && !versions.length) bad.push(`${at}.relation needs a version`);
    if (it?.said != null && !TRENDS.includes(it.said)) bad.push(`${at}.said must be one of ${TRENDS.join(', ')}: only what the report says`);
    const share = it?.share == null ? undefined : Number(it.share);
    if (share != null && (!Number.isFinite(share) || share < 0 || share > 100)) bad.push(`${at}.share must be a percentage from 0 to 100`);
    const split = it?.split == null ? undefined : counts(it.split, `${at}.split`, report.platforms) as Record<string, number>;
    if (split && it?.platform !== 'all') bad.push(`${at}.split is for an item of platform "all"`);
    const status = text(it?.cs_status); if (PRIVATE.test(status)) bad.push(`${at}.cs_status holds an e-mail address or a support ticket number`);
    const ebugs = Array.isArray(it?.ebugs) ? [...new Set<string>(it.ebugs.map(text).filter(Boolean))] : [];
    for (const e of ebugs) if (!/^[A-Za-z0-9][\w-]{3,24}$/.test(e) || PRIVATE.test(e)) bad.push(`${at}.ebugs holds "${e}": an eBug code as the report cites it (one word)`);
    const fixV = text(it?.fix?.version); if (fixV && !VERSION.test(fixV)) bad.push(`${at}.fix.version must be an app version`);
    if (it?.fix?.with_users != null && typeof it.fix.with_users !== 'boolean') bad.push(`${at}.fix.with_users must be true or false`);
    const fix = it?.fix ? { ...(fixV ? { version: fixV } : {}), ...(typeof it.fix.with_users === 'boolean' ? { with_users: it.fix.with_users } : {}) } : undefined;
    const c = counts(it?.counts, `${at}.counts`), before = it?.before == null ? undefined : counts(it.before, `${at}.before`, ['cs', 'store']);
    if (title && versions && CATEGORIES.includes(it?.category) && places.includes(it?.platform))
      items.push({ key, title, ...(summary ? { summary } : {}), platform: it.platform, versions: versions.sort((a, b) => verKey(b).localeCompare(verKey(a))), ...(it.relation ? { relation: it.relation } : {}),
        flagged: it.flagged === true, category: it.category, counts: c, ...(before && Object.keys(before).length ? { before } : {}), ...(split && Object.keys(split).length ? { split } : {}),
        ...(share != null ? { share } : {}), ...(it.said ? { said: it.said } : {}), ...(status ? { cs_status: status } : {}), ...(ebugs.length ? { ebugs } : {}), ...(fix && Object.keys(fix).length ? { fix } : {}) });
  }
  const note = both(draft?.note, 'note');
  if (bad.length) throw new Error(`The CS reading was not saved:\n${bad.map(b => `  - ${b}`).join('\n')}`);
  return { read_at: now.toISOString(), by: text(by), report: report.id, week, period: { from, to }, source: text(draft.source), platforms: report.platforms, unit: report.unit,
    ...(totals.length ? { totals } : {}), items, ...(note ? { note } : {}) };
}

/** Save a checked reading; one of the same report and week replaces the earlier one, so reading a report again
 *  never counts it twice. */
export function saveCs(product: string, reading: CsReading, dir = DIR): CsReading[] {
  if (!productOk(product)) throw new Error(`No such product: ${product}`);
  const readings = [reading, ...readCs(product, dir).filter(r => !(r.report === reading.report && r.week === reading.week))]
    .sort((a, b) => b.week.localeCompare(a.week) || a.report.localeCompare(b.report)).slice(0, KEEP);
  mkdirSync(dir, { recursive: true });
  writeFileSync(fileOf(product, dir), JSON.stringify({ _note: 'Weekly customer-support reports read by an agent (scripts/cs.ts, the cs-report skill). This computer only; never committed.', readings }, null, 1), { mode: 0o600 });
  return readings;
}

/** What a person said about one issue, over what the report says: the versions it belongs to ([] = none) and its
 *  category. A field left out follows the report. */
export type Correction = { versions?: string[]; category?: Category; by: string; at: string };
export type Corrections = Record<string, Record<string, Correction>>;
const fixFile = (product: string) => join(LIBRARY, product, 'cs-corrections.json');
export function readCorrections(product: string, file = fixFile(product)): Corrections {
  const r = readJson(file)?.reports; return r && typeof r === 'object' ? r : {};
}
/** Record or take back a correction. `version`: an app version, "none" (tied to no version) or "auto" (as the report
 *  says); `category`: one of CATEGORIES or "auto". Only the fields given change. */
export function setCorrection(product: string, report: string, key: string, change: { version?: string; category?: string }, by: string, opts: { file?: string; dir?: string; now?: Date; config?: CsConfig } = {}): Corrections {
  if (!productOk(product)) throw new Error(`No such product: ${product}`);
  if (!(opts.config ?? csConfig(product)).reports.some(r => r.id === report)) throw new Error(`${product} has no report "${report}"`);
  if (!csKeys(product, report, opts.dir ?? DIR).some(k => k.key === key)) throw new Error(`No issue "${key}" is saved for ${product} ${report} (see "cs.ts ${product} keys ${report}")`);
  if (!String(by ?? '').trim()) throw new Error('Who corrects it is missing (--by)');
  const file = opts.file ?? fixFile(product), all = readCorrections(product, file), cur: Partial<Correction> = { ...(all[report]?.[key] ?? {}) };
  if (change.version != null) { const v = change.version.trim();
    if (v === 'auto') delete cur.versions; else if (v === 'none') cur.versions = []; else if (VERSION.test(v)) cur.versions = [v];
    else throw new Error(`The version is an app version like 16.9.0, "none" (tied to no version) or "auto" (as the report says), not "${v}"`); }
  if (change.category != null) { const c = change.category.trim();
    if (c === 'auto') delete cur.category; else if ((CATEGORIES as readonly string[]).includes(c)) cur.category = c as Category;
    else throw new Error(`The category is one of ${CATEGORIES.join(', ')} or "auto" (as the report says), not "${c}"`); }
  all[report] ??= {};
  if (cur.versions == null && cur.category == null) delete all[report][key];
  else all[report][key] = { ...(cur.versions ? { versions: cur.versions } : {}), ...(cur.category ? { category: cur.category } : {}), by: String(by).trim(), at: (opts.now ?? new Date()).toISOString() };
  if (!Object.keys(all[report]).length) delete all[report];
  const sorted = Object.fromEntries(Object.keys(all).sort().map(r => [r, Object.fromEntries(Object.keys(all[r]).sort().map(k => [k, all[r][k]]))]));
  // the last correction taken back: no file is left behind, and none is made for nothing
  if (!Object.keys(sorted).length) { if (existsSync(file)) rmSync(file); return sorted; }
  writeFileSync(file, `${JSON.stringify({ _note: 'What a person corrected about an issue of the weekly customer-support reports, over what the report says: the versions it belongs to ([] = none) and its category (the Dashboard\'s Released versions tab, or scripts/cs.ts <product> correct). Per report and issue key; it applies to that issue in every week.', reports: sorted }, null, 1)}\n`);
  return sorted;
}

/** The platforms each product has customer-support data for: the Released versions tab offers these even where the
 *  product has no table on them. */
export function csPlatforms(): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  try { for (const d of readdirSync(LIBRARY, { withFileTypes: true })) { if (!d.isDirectory() || !productOk(d.name)) continue;
    const cfg = csConfig(d.name), pl = PLATFORMS.filter(p => cfg.reports.some(r => r.platforms.includes(p)) || cfg.suggestions?.platforms.includes(p));
    if (pl.length) out[d.name] = pl; } } catch {}
  return out;
}

/** The issue keys saved so far for a report, newest first: the reader reuses a key for the same issue. */
export function csKeys(product: string, report: string, dir = DIR) {
  const seen = new Map<string, { key: string; title: string; last_week: string; versions: string[] }>();
  for (const r of readCs(product, dir)) if (r.report === report) for (const it of r.items) if (!seen.has(it.key)) seen.set(it.key, { key: it.key, title: it.title.en, last_week: r.week, versions: it.versions });
  return [...seen.values()];
}

const weeksBetween = (a: string, b: string) => Math.abs((+a.slice(0, 4) - +b.slice(0, 4)) * 52 + (+a.slice(5) - +b.slice(5)));   // near enough for a few weeks
// what an item is ranked and compared by: its tickets and reviews, else the customers where a report counts only those
const total = (c: Counts | undefined) => !c ? null : c.cs != null || c.store != null ? (c.cs ?? 0) + (c.store ?? 0) : c.customers ?? null;

/** What the page shows for one product and platform: per report its newest reading; the issues tied to a version,
 *  under each version; the concerns tied to none, ranked, the flagged ones also as incidents; and the suggestion
 *  sheet's rows where the product has one for this platform. Null when nothing is saved or set up. */
export function csView(product: string, platform: string, opts: { dir?: string; now?: number; fixes?: Corrections; config?: CsConfig } = {}) {
  const dir = opts.dir ?? DIR, now = opts.now ?? Date.now(), cfg = opts.config ?? csConfig(product), fixes = opts.fixes ?? readCorrections(product);
  // a person's correction stands over the report in every week; what the report said stays beside it
  const fixed = (r: CsReading) => ({ ...r, items: r.items.map(it => { const c = fixes[r.report]?.[it.key]; if (!c) return it;
    const { relation, ...rest } = it, v = c.versions ?? it.versions;
    return { ...rest, ...(relation && v.length ? { relation } : {}), versions: v, category: c.category ?? it.category,
      corrected: { ...(c.versions ? { versions: it.versions } : {}), ...(c.category ? { category: it.category } : {}), by: c.by } }; }) });
  const all = readCs(product, dir).filter(r => r.platforms.includes(platform)).map(fixed);
  const here = (it: CsItem) => it.platform === platform || it.platform === 'all';
  type Shown = CsItem & { corrected?: { versions?: string[]; category?: Category; by: string }; report: string; week: string; unit: Unit; level: 'critical' | 'watch'; combined: boolean; own?: number;
    trend: Trend | 'awaiting' | null; was: Counts | null; first_week: string; history: ({ week: string } & Counts)[] };
  // the concerns tied to no version, summed over the weeks read of the last 4 and 12 (a week not read is missing, not 0)
  // Tickets and reviews add up over weeks; customers do not (the same customer can write in two weeks), so a period
  // keeps the highest week's customers and its week instead.
  type Sum = { key: string; report: string; unit: Unit; title: T; category: Category; flagged: boolean; combined: boolean; counts: { cs?: number; store?: number }; peak?: { customers: number; week: string }; own?: number; in_weeks: number };
  const periods: Record<'w4' | 'w12', { of: number; weeks: string[]; items: Sum[] }> = { w4: { of: 4, weeks: [], items: [] }, w12: { of: 12, weeks: [], items: [] } };
  const reports = [], issues: Shown[] = [];
  for (const rc of cfg.reports.filter(r => r.platforms.includes(platform))) {
    const mine = all.filter(r => r.report === rc.id), latest = mine[0];
    const next = reportDue(latest, now);
    reports.push({ id: rc.id, subject: rc.subject, unit: rc.unit, platforms: rc.platforms, combined: rc.platforms.length > 1, scope: rc.scope ?? null,
      latest: latest ? { week: latest.week, period: latest.period, source: latest.source, read_at: latest.read_at, by: latest.by, totals: (latest.totals ?? []).filter(t => t.platform === platform || t.platform === 'all'), note: latest.note ?? null } : null,
      weeks: mine.map(r => r.week), stale: next.due, next_week: next.next_week });
    if (!latest) continue;
    const before = mine[1] ?? null;
    for (const p of Object.values(periods)) { const span = mine.filter(r => weeksBetween(latest.week, r.week) < p.of), sums = new Map<string, Sum>(), split = new Map<string, number>();
      p.weeks = [...new Set([...p.weeks, ...span.map(r => r.week)])].sort();
      for (const r of span) for (const it of r.items) { if (!(it.platform === platform || it.platform === 'all') || it.versions.length) continue;
        const own = it.platform === 'all' ? it.split?.[platform] : undefined;
        const s = sums.get(it.key) ?? { key: it.key, report: rc.id, unit: rc.unit, title: it.title, category: it.category, flagged: false, combined: it.platform === 'all' && rc.platforms.length > 1, counts: {}, in_weeks: 0 };
        for (const k of ['cs', 'store'] as const) if (it.counts[k] != null) s.counts[k] = (s.counts[k] ?? 0) + it.counts[k]!;
        if (it.counts.customers != null && it.counts.customers > (s.peak?.customers ?? -1)) s.peak = { customers: it.counts.customers, week: r.week };
        if (own != null) { s.own = (s.own ?? 0) + own; split.set(it.key, (split.get(it.key) ?? 0) + 1); }
        s.flagged ||= it.flagged; s.in_weeks++; sums.set(it.key, s); }
      // this platform's own share only where every week summed gave it: a part of the weeks is not the platform's figure
      for (const s of sums.values()) if (s.own != null && split.get(s.key) !== s.in_weeks) delete s.own;
      p.items.push(...sums.values()); }
    const find = (r: CsReading | null, key: string) => r?.items.find(x => x.key === key && here(x)) ?? null;
    const shown = (it: CsItem, r: CsReading, trend: Shown['trend'], was: Counts | null): Shown => {
      const seenIn = mine.filter(x => find(x, it.key));
      return { ...it, report: rc.id, week: r.week, unit: rc.unit, level: it.flagged ? 'critical' : 'watch', combined: it.platform === 'all' && rc.platforms.length > 1,
        ...(it.platform === 'all' && it.split?.[platform] != null ? { own: it.split[platform] } : {}), trend, was,
        first_week: seenIn.at(-1)?.week ?? r.week,
        history: seenIn.slice(0, HISTORY_WEEKS).reverse().map(x => { const c = find(x, it.key)!.counts; return { week: x.week, ...c }; }) }; };
    for (const it of latest.items.filter(here)) {
      const prev = find(before, it.key), was = prev?.counts ?? it.before ?? null, a = total(it.counts), b = total(was ?? undefined);
      const trend: Shown['trend'] = it.said ?? (!before && !it.before ? null : !prev && !it.before ? 'new' : a == null || b == null ? 'ongoing' : a > b ? 'worsening' : a < b ? 'improving' : 'ongoing');
      issues.push(shown(it, latest, trend, was));
    }
    // raised in an earlier report, not mentioned in the newest, never said to be resolved: awaiting an update
    const gone = new Set(latest.items.filter(here).map(it => it.key));
    for (const r of mine.slice(1)) { if (weeksBetween(latest.week, r.week) > AWAIT_WEEKS) break;
      for (const it of r.items.filter(here)) { if (gone.has(it.key)) continue; gone.add(it.key);
        if (it.flagged && it.said !== 'resolved') issues.push(shown(it, r, 'awaiting', null)); } }
  }
  const rank = (a: Shown, b: Shown) => Number(b.level === 'critical') - Number(a.level === 'critical') || Number(a.trend === 'awaiting') - Number(b.trend === 'awaiting') || (total(b.counts) ?? -1) - (total(a.counts) ?? -1) || a.key.localeCompare(b.key);
  // an issue the report ties to several versions counts for each, and is listed in full once, under the newest of
  // them (its versions are kept newest first); under the others a line points there (`under`)
  const byVersion = new Map<string, (Shown & { under: string | null })[]>();
  for (const it of issues) { const newest = [...it.versions].sort((a, b) => verKey(b).localeCompare(verKey(a)))[0];
    for (const v of it.versions) byVersion.set(v, [...(byVersion.get(v) ?? []), { ...it, under: v === newest ? null : newest }]); }
  const versions = [...byVersion].sort((a, b) => verKey(b[0]).localeCompare(verKey(a[0]))).map(([version, list]) => ({ version, issues: list.sort(rank),
    critical: list.filter(x => x.level === 'critical').length }));
  const concerns = issues.filter(it => !it.versions.length).sort((a, b) => Number(a.trend === 'awaiting') - Number(b.trend === 'awaiting') || (total(b.counts) ?? -1) - (total(a.counts) ?? -1) || a.key.localeCompare(b.key));
  const suggestions = cfg.suggestions?.platforms.includes(platform) ? suggestionsView(product, { dir, now }) : null;
  if (!reports.length && !cfg.suggestions?.platforms.includes(platform)) return null;
  const weigh = (x: Sum) => total(x.counts) ?? x.peak?.customers ?? -1;
  for (const p of Object.values(periods)) p.items.sort((a, b) => weigh(b) - weigh(a) || b.in_weeks - a.in_weeks || a.key.localeCompare(b.key));
  return { product, platform, reports, versions, incidents: concerns.filter(it => it.level === 'critical'), concerns, periods, suggestions };
}

/** Every product with support reports or a suggestion sheet set up: each report's newest week and whether one is
 *  due, and the sheet's last read. For `cs.ts` and `cs.ts due`. */
export function csStatus(dir = DIR, now = Date.now()) {
  const products = (() => { try { return readdirSync(LIBRARY, { withFileTypes: true }).filter(d => d.isDirectory() && existsSync(join(LIBRARY, d.name, 'product.json'))).map(d => d.name).sort(); } catch { return []; } })();
  return products.flatMap(product => { const cfg = csConfig(product), readings = readCs(product, dir), sheet = cfg.suggestions ? readJson(sheetFile(product, dir)) : null;
    return [...cfg.reports.map(r => { const latest = readings.find(x => x.report === r.id); const next = reportDue(latest, now);
        return { product, kind: 'report' as const, id: r.id, subject: r.subject, platforms: r.platforms,
        week: latest?.week ?? null, read_at: latest?.read_at ?? null, by: latest?.by ?? null, expected: next.next_week, due: next.due }; }),
      ...(cfg.suggestions ? [{ product, kind: 'sheet' as const, id: 'suggestions', subject: 'suggestion sheet', platforms: cfg.suggestions.platforms,
        week: sheet?.latest_week ?? null, read_at: sheet?.read_at ?? null, by: null, expected: null as string | null, due: !sheet?.read_at || now - Date.parse(sheet.read_at) > SHEET_STALE_DAYS * 86_400_000 }] : [])]; });
}

// ---- the suggestion sheet ----------------------------------------------------------------------------------------
// One row per request; a column per week (「WK02」; 「24' WK01」 where a year is named) holding that week's count,
// then 「Cumulative」, 「eBug Code」, 「Status」 and 「Est. release time」. Columns are found by their header, so the sheet
// gaining a week each week changes nothing here.
export type Suggestion = { title: string; cumulative: number | null; weeks: Record<string, number>; ebug?: string; status?: string; est?: string };
/** The weekly counts kept per row: the newest weeks of the sheet. */
export const SHEET_WEEKS = 26;

export function parseSuggestions(csv: string): { weeks: string[]; rows: Suggestion[] } {
  const [head, ...body] = parseCsv(csv);
  if (!head?.length) throw new Error('suggestion sheet: no header row');
  const norm = (s: string) => String(s ?? '').replace(/\s+/g, ' ').trim().toLowerCase();
  const col = (re: RegExp) => head.findIndex(h => re.test(norm(h)));
  const cum = col(/^cumulative/), ebug = col(/^ebug code/), status = col(/^status/), est = col(/^est\. release/);
  if (cum < 0) throw new Error('suggestion sheet: no 「Cumulative」 column (the sheet\'s layout changed?)');
  // The header names a year only where someone wrote it (「25'WK01」), and older weeks sit out of order in places. So
  // only the newest run is read: back from the last week column while the week numbers keep falling (a year's
  // WK01 follows WK52 or WK53); a week the sheet has no column for stays missing. Its year is the last one named plus the WK01 columns after that.
  const wk = head.map((h, i) => { const m = /^(?:(\d{2})'\s*)?wk\s*(\d{1,2})$/.exec(norm(h)); return m ? { i, year: m[1] ? 2000 + +m[1] : 0, n: +m[2] } : null; }).filter(x => x != null);
  const named = wk.findLastIndex(w => w.year);
  let year = named < 0 ? 0 : wk[named].year + wk.slice(named + 1).filter(w => w.n === 1).length;
  const weekCols: { i: number; week: string }[] = [];
  for (let k = wk.length - 1; k >= 0 && year; k--) {
    const next = wk[k + 1];
    if (next && !(wk[k].n < next.n || (next.n === 1 && wk[k].n >= 52))) break;
    if (next?.n === 1) year--;
    weekCols.unshift({ i: wk[k].i, week: `${year}W${String(wk[k].n).padStart(2, '0')}` });
  }
  const kept = weekCols.slice(-SHEET_WEEKS), cell = (r: string[], i: number) => i < 0 ? '' : String(r[i] ?? '').replace(/\s+/g, ' ').trim();
  const num = (s: string) => /^\d+$/.test(s) ? +s : null;
  const rows: Suggestion[] = [];
  for (const r of body) { const title = cell(r, 0); if (!title) continue;
    const weeks: Record<string, number> = {}; for (const w of kept) { const n = num(cell(r, w.i)); if (n) weeks[w.week] = n; }
    rows.push({ title, cumulative: num(cell(r, cum)), weeks, ...(cell(r, ebug) ? { ebug: cell(r, ebug) } : {}), ...(cell(r, status) ? { status: cell(r, status) } : {}), ...(cell(r, est) ? { est: cell(r, est) } : {}) }); }
  return { weeks: kept.map(w => w.week), rows };
}

export async function fetchSuggestionsCsv(cfg: SheetConfig): Promise<string> {
  const res = await fetch(`https://docs.google.com/spreadsheets/d/${cfg.sheet_id}/export?format=csv&gid=${cfg.gid}`, { signal: AbortSignal.timeout(30_000) });
  if (!res.ok) throw new Error(`suggestion sheet: HTTP ${res.status}`);
  const text = await res.text();
  if (/^\s*<!doctype html/i.test(text)) throw new Error('suggestion sheet: a sign-in page came back instead of the CSV (the sheet is no longer shared by link?)');
  return text;
}

/** Read the product's suggestion sheet and keep it; the last good copy stays when the read fails. */
export async function refreshSuggestions(product: string, dir = DIR, now = new Date()) {
  const cfg = csConfig(product).suggestions; if (!cfg) throw new Error(`${product} has no suggestion sheet (product.json › cs › suggestions)`);
  const parsed = parseSuggestions(await fetchSuggestionsCsv(cfg));
  if (!parsed.rows.length) throw new Error('suggestion sheet: no rows read; the earlier copy is kept');
  mkdirSync(dir, { recursive: true });
  writeFileSync(sheetFile(product, dir), JSON.stringify({ _note: 'The suggestion sheet as last read (scripts/cs.ts <product> sheet). This computer only; never committed.', read_at: now.toISOString(), latest_week: parsed.weeks.at(-1) ?? null, ...parsed }, null, 1), { mode: 0o600 });
  return parsed;
}

/** The sheet's rows as the page ranks them: cumulative, the newest week, the last 4 and the last 12 weeks. */
export function suggestionsView(product: string, opts: { dir?: string; now?: number } = {}) {
  const cfg = csConfig(product).suggestions, j = cfg ? readJson(sheetFile(product, opts.dir ?? DIR)) : null;
  if (!cfg || !Array.isArray(j?.rows)) return cfg ? { read_at: null, latest_week: null, url: cfg.url ?? null, platforms: cfg.platforms, stale: true, rows: [] } : null;
  const weeks: string[] = j.weeks ?? [], sum = (r: Suggestion, n: number) => weeks.slice(-n).reduce((t, w) => t + (r.weeks?.[w] ?? 0), 0);
  const rows = (j.rows as Suggestion[]).map(r => ({ title: r.title, cumulative: r.cumulative, week: sum(r, 1), w4: sum(r, 4), w12: sum(r, 12), ...(r.ebug ? { ebug: r.ebug } : {}), ...(r.status ? { status: r.status } : {}), ...(r.est ? { est: r.est } : {}) }))
    .sort((a, b) => (b.cumulative ?? -1) - (a.cumulative ?? -1) || a.title.localeCompare(b.title));
  return { read_at: j.read_at as string, latest_week: (j.latest_week ?? null) as string | null, url: cfg.url ?? null, platforms: cfg.platforms,
    stale: (opts.now ?? Date.now()) - Date.parse(j.read_at) > SHEET_STALE_DAYS * 86_400_000, rows };
}
