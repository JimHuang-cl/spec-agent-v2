// Crash rates (user, 2026-12-10): the figure that matters most from iDelphiva, the company's analytics connector
// (Athena and GA4 behind eCL sign-in). iDelphiva is an MCP connector of a Claude session, not something this server
// can call: so, like the 「To do」 summaries, an agent with the connector reads the figures and saves them with
// scripts/crash.ts, and the Dashboard's 「Crashes & known bugs」 tab shows what was saved and when (the crash-rate
// skill). Kept on this computer only (~/.spec-agent-v2/crash/<product>.<platform>.json, never committed): what the
// connector returns is what the signed-in person may read.
// A reading is one period's figures, a row per app version (and build, where the source has it). The crash rate of a
// row is `rate` (percent, as the source gives it) or crashes ÷ sessions. Readings are kept newest first, so a row can
// say how it moved since the reading before. Each platform is its own.
// Crash-free users (user, 2026-12-10: "is there a better way to represent the crash rate?"): the share of users with
// no crash, the figure Firebase, Play Console and App Store lead with, is what the page leads with wherever a reading
// carries users and the users a crash reached (`affected_users`), for the whole app (`app`), per version, per day of
// the last weeks (`daily`) and per day since launch for the current and the previous release (`releases`). Crashes ÷
// sessions stays beside it. A version's share of the app's sessions says how much its figure weighs: a version under
// MINOR_SHARE percent of sessions is folded away, so 12 crashes in 290 sessions do not read as the worst problem.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { STATE_HOME } from './legacy-names.ts';
import { LIBRARY, PLATFORMS } from './library.ts';

// (SPEC_AGENT_V2_CRASH_DIR: another folder, for a look at the page with sample figures that never reach the real one)
const DIR = process.env.SPEC_AGENT_V2_CRASH_DIR || join(STATE_HOME, 'crash');
const KEEP = 120;
/** A reading older than this is said to be old on the page and listed by `crash.ts due`. */
export const STALE_DAYS = 7;

export type T = { en: string; zh: string };
export type CrashRow = { version: string; build?: string; sessions?: number; crashes?: number; users?: number; affected_users?: number; rate: number };
/** Counts of one day or of the whole period: sessions, crashes, users and the users a crash reached. */
export type Counts = { sessions?: number; crashes?: number; users?: number; affected_users?: number };
export type Day = Counts & { date: string };
/** One ISO week of the whole app (「2026W49」): the source's own weekly users, not a sum of days. */
export type Week = Counts & { week: string };
export type Release = { version: string; /** the first day of its rollout, '' when it began before the days read */ launched: string; days: Day[] };
/** A version with less than this share (percent) of the app's sessions is minor: folded away on the page. */
export const MINOR_SHARE = 1;
/** A day with fewer users than this is left out of a chart: its percentage is noise. */
export const MIN_DAY_USERS = 1000;
export type CrashReading = {
  read_at: string; by: string;
  period: { from: string; to: string };
  /** where the figures come from, as the connector names it (a table, a GA4 property) */
  source: string;
  /** what counts as a session and as a crash in this source */
  definition?: T;
  rows: CrashRow[];
  /** the whole app in the period (every version, not only the rows) */
  app?: Counts;
  /** the whole app per day, oldest first (the trend) */
  daily?: Day[];
  /** the whole app per full ISO week, oldest first (the year and all-time views of the trend) */
  weekly?: Week[];
  /** the current release, then the one before it (the comparison at the same days since launch), then earlier ones
   *  (the Released versions tab's first 7 and 30 days), per day from launch for 31 days */
  releases?: Release[];
  /** the queries behind it (iDelphiva's query_execution_id and megabytes scanned), to look a figure up again */
  queries?: { id: string; scanned_mb?: number }[];
  note?: T;
};

const idOk = (product: string, platform: string) => /^[a-z0-9-]+$/.test(product) && PLATFORMS.includes(platform) && existsSync(join(LIBRARY, product, 'product.json'));
const fileOf = (product: string, platform: string, dir = DIR) => join(dir, `${product}.${platform}.json`);
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const round = (v: number) => Math.round(v * 1000) / 1000;
/** Crash-free users in percent, or undefined when the counts do not give it. */
export const crashFree = (c: Counts | undefined) => c?.users && c.affected_users != null && c.affected_users <= c.users ? round((1 - c.affected_users / c.users) * 100) : undefined;
const rateOf = (c: Counts | undefined) => c?.sessions && c.crashes != null ? round(c.crashes / c.sessions * 100) : undefined;

export function readCrash(product: string, platform: string, dir = DIR): CrashReading[] {
  if (!idOk(product, platform)) return [];
  try { const j = JSON.parse(readFileSync(fileOf(product, platform, dir), 'utf8')); return Array.isArray(j?.readings) ? j.readings : []; } catch { return []; }
}

/** Check a draft and make the reading of it; throws with every problem named, so the writer fixes them in one go. */
export function checkCrash(draft: any, by: string, now = new Date()): CrashReading {
  const bad: string[] = [], text = (v: any) => typeof v === 'string' ? v.trim() : '';
  const count = (v: any, name: string, i: number) => { if (v == null) return undefined; if (!Number.isFinite(v) || v < 0) { bad.push(`rows[${i}].${name} must be a number of 0 or more`); return undefined; } return Number(v); };
  const both = (v: any, name: string): T | undefined => { if (v == null) return undefined; if (!text(v?.en) || !text(v?.zh)) { bad.push(`${name} needs both languages: { "en": "…", "zh": "…" }`); return undefined; } return { en: text(v.en), zh: text(v.zh) }; };
  const from = text(draft?.period?.from), to = text(draft?.period?.to);
  if (!DAY.test(from) || !DAY.test(to) || from > to) bad.push('period needs { "from": "YYYY-MM-DD", "to": "YYYY-MM-DD" }, from not after to');
  else if (to > new Date(now.getTime() + 86_400_000).toISOString().slice(0, 10)) bad.push('period.to is in the future');
  if (!text(draft?.source)) bad.push('source is missing: the table or property the figures were read from');
  if (!text(by)) bad.push('--by is missing: who read the figures ("Claude", "Codex" or a person)');
  const rows: CrashRow[] = [], seen = new Set<string>();
  if (!Array.isArray(draft?.rows) || !draft.rows.length) bad.push('rows is empty: one row per app version');
  for (const [i, r] of (Array.isArray(draft?.rows) ? draft.rows : []).entries()) {
    const version = text(r?.version), build = text(r?.build);
    if (!/^\d+(\.\d+){1,3}$/.test(version)) bad.push(`rows[${i}].version must be an app version like 17.0.0`);
    const k = `${version}|${build}`; if (seen.has(k)) bad.push(`rows[${i}] repeats ${version}${build ? ` build ${build}` : ''}`); seen.add(k);
    const sessions = count(r?.sessions, 'sessions', i), crashes = count(r?.crashes, 'crashes', i), users = count(r?.users, 'users', i), affected = count(r?.affected_users, 'affected_users', i);
    if (affected != null && (users == null || affected > users)) bad.push(`rows[${i}].affected_users needs "users" and cannot be more than it`);
    let rate = r?.rate == null ? null : Number(r.rate);
    if (rate != null && (!Number.isFinite(rate) || rate < 0 || rate > 100)) { bad.push(`rows[${i}].rate must be a percentage from 0 to 100`); rate = null; }
    if (rate == null && sessions != null && crashes != null) { if (!sessions) bad.push(`rows[${i}] has 0 sessions: leave the row out`); else if (crashes > sessions) bad.push(`rows[${i}] has more crashes than sessions: give "rate" as the source defines it`); else rate = crashes / sessions * 100; }
    else if (rate == null && r?.rate == null) bad.push(`rows[${i}] needs "rate" (percent) or both "sessions" and "crashes"`);
    if (rate != null) rows.push({ version, ...(build ? { build } : {}), ...(sessions != null ? { sessions } : {}), ...(crashes != null ? { crashes } : {}), ...(users != null ? { users } : {}), ...(affected != null ? { affected_users: affected } : {}), rate: round(rate) });
  }
  const counts = (v: any, name: string): Counts => { const c: Counts = {};
    for (const f of ['sessions', 'crashes', 'users', 'affected_users'] as const) { if (v?.[f] == null) continue; if (!Number.isFinite(v[f]) || v[f] < 0) bad.push(`${name}.${f} must be a number of 0 or more`); else c[f] = Number(v[f]); }
    if (c.affected_users != null && (c.users == null || c.affected_users > c.users)) bad.push(`${name}.affected_users needs "users" and cannot be more than it`);
    return c; };
  const days = (v: any, name: string): Day[] => { if (!Array.isArray(v)) { bad.push(`${name} must be a list of days: { "date": "YYYY-MM-DD", "sessions": …, "crashes": …, "users": …, "affected_users": … }`); return []; }
    const got = new Set<string>(), list: Day[] = [];
    for (const [i, d] of v.entries()) { const date = text(d?.date); if (!DAY.test(date) || got.has(date)) { bad.push(`${name}[${i}].date must be a day (YYYY-MM-DD), each once`); continue; } got.add(date);
      const c = counts(d, `${name}[${i}]`); if (!c.sessions && !c.users) { bad.push(`${name}[${i}] has no sessions or users: leave the day out`); continue; } list.push({ date, ...c }); }
    return list.sort((a, b) => a.date.localeCompare(b.date)); };
  const app = draft?.app == null ? undefined : counts(draft.app, 'app');
  const daily = draft?.daily == null ? undefined : days(draft.daily, 'daily');
  if (daily && daily.length > 400) bad.push('daily holds more than 400 days: read the longer past by week (weekly)');
  const weekly: Week[] = [];
  if (draft?.weekly != null) { if (!Array.isArray(draft.weekly)) bad.push('weekly must be a list of weeks: { "week": "2026W49", "sessions": …, "crashes": …, "users": …, "affected_users": … }');
    else { const got = new Set<string>(); for (const [i, w] of draft.weekly.entries()) { const week = text(w?.week); if (!/^\d{4}W(0[1-9]|[1-4]\d|5[0-3])$/.test(week) || got.has(week)) { bad.push(`weekly[${i}].week must be an ISO week like 2026W49, each once`); continue; } got.add(week);
      const c = counts(w, `weekly[${i}]`); if (!c.sessions && !c.users) { bad.push(`weekly[${i}] has no sessions or users: leave the week out`); continue; } weekly.push({ week, ...c }); }
      weekly.sort((a, b) => a.week.localeCompare(b.week)); } }
  const releases: Release[] = [];
  if (draft?.releases != null) { if (!Array.isArray(draft.releases) || draft.releases.length > 8) bad.push('releases is the current release, then the one before it, then earlier ones: at most eight');
    else for (const [i, r] of draft.releases.entries()) { const version = text(r?.version), launched = text(r?.launched);
      if (!/^\d+(\.\d+){1,3}$/.test(version)) bad.push(`releases[${i}].version must be an app version like 17.0.0`);
      if (launched && !DAY.test(launched)) bad.push(`releases[${i}].launched must be a day (YYYY-MM-DD), or "" when the rollout began before the days read`);
      releases.push({ version, launched, days: days(r?.days, `releases[${i}].days`) }); } }
  const definition = both(draft?.definition, 'definition'), note = both(draft?.note, 'note');
  const queries = Array.isArray(draft?.queries) ? draft.queries.filter((q: any) => text(q?.id)).map((q: any) => ({ id: text(q.id), ...(Number.isFinite(q.scanned_mb) ? { scanned_mb: Number(q.scanned_mb) } : {}) })) : [];
  if (bad.length) throw new Error(`The crash reading was not saved:\n${bad.map(b => `  - ${b}`).join('\n')}`);
  return { read_at: now.toISOString(), by: text(by), period: { from, to }, source: text(draft.source), ...(definition ? { definition } : {}), rows, ...(app && Object.keys(app).length ? { app } : {}), ...(daily?.length ? { daily } : {}), ...(weekly.length ? { weekly } : {}), ...(releases.length ? { releases } : {}), ...(queries.length ? { queries } : {}), ...(note ? { note } : {}) };
}

/** Save a checked reading on top; one of the same period and source replaces the earlier one. */
export function saveCrash(product: string, platform: string, reading: CrashReading, dir = DIR): CrashReading[] {
  if (!idOk(product, platform)) throw new Error(`No such product or platform: ${product} ${platform}`);
  const same = (r: CrashReading) => r.period.from === reading.period.from && r.period.to === reading.period.to && r.source === reading.source;
  const readings = [reading, ...readCrash(product, platform, dir).filter(r => !same(r))].sort((a, b) => b.period.to.localeCompare(a.period.to) || b.read_at.localeCompare(a.read_at)).slice(0, KEEP);
  mkdirSync(dir, { recursive: true });
  writeFileSync(fileOf(product, platform, dir), JSON.stringify({ _note: 'Crash rates read from iDelphiva by an agent (scripts/crash.ts, the crash-rate skill). This computer only; never committed.', readings }, null, 1), { mode: 0o600 });
  return readings;
}

const verKey = (v: string) => v.split('.').map(n => n.padStart(6, '0')).join('.');
/** What the page shows: the newest reading, its rows newest version first with how each moved since the reading
 *  before (percentage points), each row's share of the app's sessions and its crash-free users, the version most
 *  users are on (`lead`), the newest release that matters (`current`), the whole app, the daily trend, the two
 *  releases by day since launch, the totals of the rows that carry counts, and whether it is old. */
export function crashView(product: string, platform: string, dir = DIR, now = Date.now()) {
  const all = readCrash(product, platform, dir), latest = all[0] ?? null;
  if (!latest) return null;
  const before = all.find(r => r !== latest && r.period.to < latest.period.to && r.source === latest.source) ?? null;
  const prev = new Map((before?.rows ?? []).map(r => [`${r.version}|${r.build ?? ''}`, r]));
  const counted = latest.rows.filter(r => r.sessions != null && r.crashes != null);
  const sessions = counted.reduce((n, r) => n + r.sessions!, 0), crashes = counted.reduce((n, r) => n + r.crashes!, 0);
  const allSessions = latest.app?.sessions ?? sessions;
  const diff = (a: number | undefined, b: number | undefined) => a != null && b != null ? { change: round(a - b) } : {};
  const rows = [...latest.rows].sort((a, b) => verKey(b.version).localeCompare(verKey(a.version)) || (b.build ?? '').localeCompare(a.build ?? ''))
    .map(r => { const was = prev.get(`${r.version}|${r.build ?? ''}`), free = crashFree(r), share = r.sessions != null && allSessions ? round(r.sessions / allSessions * 100) : undefined;
      return { ...r, ...diff(r.rate, was?.rate), ...(free != null ? { crash_free_users: free, ...(crashFree(was) != null ? { free_change: round(free - crashFree(was)!) } : {}) } : {}),
        ...(share != null ? { share, ...(share < MINOR_SHARE ? { minor: true } : {}) } : {}) }; });
  const total = counted.length && sessions ? { sessions, crashes, rate: round(crashes / sessions * 100), ...(counted.length < rows.length ? { partial: true } : {}) } : null;
  const lead = rows.filter(r => r.sessions != null).sort((a, b) => b.sessions! - a.sessions!)[0] ?? null;
  // the newest release that matters: the one the reading compares, else the highest version with 5% of sessions
  const current = rows.find(r => r.version === latest.releases?.[0]?.version) ?? rows.find(r => (r.share ?? 0) >= 5) ?? null;
  const day = (d: Day) => ({ ...d, rate: rateOf(d), crash_free_users: (d.users ?? 0) >= MIN_DAY_USERS ? crashFree(d) : undefined });
  const app = latest.app ? { ...latest.app, rate: rateOf(latest.app), crash_free_users: crashFree(latest.app), ...diff(crashFree(latest.app), crashFree(before?.app)) } : null;
  const releases = (latest.releases ?? []).map(r => ({ version: r.version, launched: r.launched,
    days: r.launched ? r.days.filter(d => d.date >= r.launched).map(d => ({ n: Math.round((Date.parse(d.date) - Date.parse(r.launched)) / 86_400_000), ...day(d) })).filter(d => d.n <= 30) : [] }));
  // the trend keeps every day and week any reading of this source held (the newest reading wins), so it grows past
  // what one reading carries; a week's Monday is worked out for the chart's axis
  const merged = <K extends 'daily' | 'weekly', V extends Day | Week>(field: K, key: (v: V) => string): V[] => { const m = new Map<string, V>();
    for (const r of [...all].reverse()) if (r.source === latest.source) for (const v of (r[field] ?? []) as unknown as V[]) m.set(key(v), v);
    return [...m.values()].sort((a, b) => key(a).localeCompare(key(b))); };
  const mondayOf = (week: string) => { const y = +week.slice(0, 4), jan4 = Date.UTC(y, 0, 4), w1 = jan4 - ((new Date(jan4).getUTCDay() + 6) % 7) * 86_400_000; return new Date(w1 + (+week.slice(5) - 1) * 7 * 86_400_000).toISOString().slice(0, 10); };
  const daily = merged<'daily', Day>('daily', d => d.date).slice(-400).map(day);
  const weekly = merged<'weekly', Week>('weekly', w => w.week).map(w => ({ ...w, monday: mondayOf(w.week), rate: rateOf(w), crash_free_users: crashFree(w) }));
  return { ...latest, rows, total, app, lead: lead ? lead.version : null, current: current ? current.version : null, daily, weekly, releases,
    before: before ? { period: before.period } : null, readings: all.length,
    stale: now - Date.parse(`${latest.period.to}T23:59:59+08:00`) > (STALE_DAYS + 1) * 86_400_000 };
}

/** Every product and platform with an eCL product or a table: its newest reading, or none. For `crash.ts` and `due`. */
export function crashStatus(dir = DIR, now = Date.now()) {
  const products = (() => { try { return readdirSync(LIBRARY, { withFileTypes: true }).filter(d => d.isDirectory() && existsSync(join(LIBRARY, d.name, 'product.json'))).map(d => d.name).sort(); } catch { return []; } })();
  return products.flatMap(product => { let cfg: any = {}; try { cfg = JSON.parse(readFileSync(join(LIBRARY, product, 'product.json'), 'utf8')); } catch {}
    return PLATFORMS.filter(pl => cfg?.[pl]).map(platform => { const v = crashView(product, platform, dir, now); return { product, platform, reading: v ? { period: v.period, read_at: v.read_at, by: v.by, stale: v.stale, top: v.rows[0] ?? null } : null }; }); });
}
