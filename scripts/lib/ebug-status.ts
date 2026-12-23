// The current status of eBugs the spec agent v2 filed, read from eCL on request (user, 2026-11-25: the Dashboard shows the
// bugs still open beside the ones filed, with a Refresh button). One IF3 REST query per bug code (TSR.EbugSearch,
// BugCode term; the endpoint takes no list of codes) with the filing token (ECL_TOKEN, else ~/.ecl_token; never
// logged). Only the status is kept, on this computer (~/.spec-agent-v2/ebug-status.json, never committed): the token reads
// every ticket with no permission filter. Reading only: nothing is written to a ticket (AGENTS.md, No comments on
// existing eBugs).
import { STATE_HOME } from './legacy-names.ts';
import { mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const CACHE = join(STATE_HOME, 'ebug-status.json');
const BASE = process.env.ECL_BASE ?? 'https://ecl.cyberlink.com';
// Statuses that mean the bug is finished (ebug-tr-filer ecl_query.py CLOSED); everything else is still open
const CLOSED = new Set(['close', 'closed', 'cancelled', 'canceled', 'nab', "won't fix", 'wont fix', 'notreproducible', 'creatorclose', 'external issue']);
export const isOpenStatus = (status: string) => !CLOSED.has(status.trim().toLowerCase());

// closed: when eCL says the bug was closed (CloseTime, Taipei), 0 while it is open
type Entry = { status: string; at: number; closed?: number };
let cache: Record<string, Entry> | null = null;
// read again when the file changed: each page is its own server, and Results must see what the Dashboard's refresh read
let cacheAt = -1, reading = false;
const stamp = () => { try { return statSync(CACHE).mtimeMs; } catch { return 0; } };
const load = (): Record<string, Entry> => { const at = reading ? cacheAt : stamp(); if (!cache || at !== cacheAt) { cacheAt = at; try { cache = JSON.parse(readFileSync(CACHE, 'utf8')); } catch { cache = {}; } } return cache!; };
const save = () => { try { mkdirSync(STATE_HOME, { recursive: true }); writeFileSync(CACHE, JSON.stringify(cache, null, 1), { mode: 0o600 }); cacheAt = stamp(); } catch {} };
export function token(): string {
  const env = (process.env.ECL_TOKEN ?? '').trim();
  if (env) return env;
  try { return readFileSync(join(homedir(), '.ecl_token'), 'utf8').trim(); } catch { return ''; }
}

/** What eCL said about a bug the last time it was asked, or null. */
export const bugStatus = (code: string): Entry | null => load()[code] ?? null;

const wait = (ms: number) => new Promise(r => setTimeout(r, ms));
// eCL's query endpoints share one rate bucket (about 25 calls in a burst), and a 429 (refused before processing) waits
// and tries again, as ecl_if3.py does. So the bugs are read by code prefix (user, 2026-11-26: a refresh took too long at
// one call per bug): BugCode `match` is a substring search, and a product's tickets of one version share everything but
// their last four digits (DRA262611P0072), so one page of 200 answers a whole group in about a second.
const SPACING_MS = 300, BACKOFF_MS = 15_000, TRIES = 4, FRESH_MS = 60_000, PAGE = 200, PAGES = 10;
const search = (condition: object, pageIndex: number, pageSize: number, t: string) => eclSearch([{ field: 'BugCode', ...condition }], pageIndex, pageSize, t);
/** One page of an IF3 query model (TSR.EbugSearch, TSR.EbugComments…) for any conditions; a 429 waits and tries again. Reading only. */
export async function eclQuery(model: string, conditions: object[], pageIndex: number, pageSize: number, t = token(), sortBy = 'CreateTime', isDesc = true): Promise<any[]> {
  if (!t) throw new Error('No eCL token on this computer (ECL_TOKEN or ~/.ecl_token).');
  for (let attempt = 0; ; attempt++) {
    const r = await fetch(`${BASE}/IF3/tsr/api/public/Query/${model}`, {
      method: 'POST', signal: AbortSignal.timeout(30_000), redirect: 'error',
      headers: { Authorization: `Bearer ${t}`, 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ queryModel: model, pageIndex, pageSize, conditions, sortBy, isDesc }),
    });
    if (r.status === 429 && attempt < TRIES - 1) { await wait(BACKOFF_MS * (attempt + 1)); continue; }
    if (!r.ok) throw new Error(r.status === 429 ? 'eCL is rate limiting (HTTP 429); try again in a minute' : `eCL answered HTTP ${r.status}`);
    const body: any = await r.json();
    return body?.results ?? body?.data?.results ?? [];
  }
}
/** One page of TSR.EbugSearch (newest first). */
export const eclSearch = (conditions: object[], pageIndex: number, pageSize: number, t = token()): Promise<any[]> => eclQuery('TSR.EbugSearch', conditions, pageIndex, pageSize, t);
/** The status history of an eBug made before IF3 (what its old page listed); [] when it has none. Reading only. */
export async function eclOldStatusLog(code: string, t = token()): Promise<any[]> {
  if (!t) throw new Error('No eCL token on this computer (ECL_TOKEN or ~/.ecl_token).');
  for (let attempt = 0; ; attempt++) {
    const r = await fetch(`${BASE}/api/TSR/ebug/GetOldStatusLog?BugCode=${encodeURIComponent(code)}`, { method: 'POST', signal: AbortSignal.timeout(30_000), redirect: 'error',
      headers: { Authorization: `Bearer ${t}`, 'Content-Type': 'application/json' }, body: '{}' });
    if (r.status === 429 && attempt < TRIES - 1) { await wait(BACKOFF_MS * (attempt + 1)); continue; }
    if (!r.ok) throw new Error(`eCL answered HTTP ${r.status}`);
    const rows: any = await r.json();
    if (!Array.isArray(rows)) throw new Error('unexpected status history');
    return rows;
  }
}
const keepRow = (row: any, want: Set<string>) => { const code = String(row?.BugCode ?? '').toUpperCase(); if (want.delete(code)) { const c = String(row.CloseTime ?? ''); load()[code] = { status: String(row.Status ?? ''), at: Date.now(), closed: c ? Date.parse(/[zZ]|[+-]\d\d:?\d\d$/.test(c) ? c : `${c}+08:00`) || 0 : 0 }; return 1; } return 0; };
/** Every wanted bug under one code prefix, newest first, a page at a time until all are found; returns how many were read. */
async function fetchPrefix(prefix: string, want: Set<string>, t: string): Promise<number> {
  let read = 0;
  for (let page = 1; want.size && page <= PAGES; page++) {
    const rows = await search({ match: { query: prefix } }, page, PAGE, t);
    for (const row of rows) read += keepRow(row, want);
    if (rows.length < PAGE) break;
    await wait(SPACING_MS);
  }
  // one the pages did not hold (older than they reach) is asked for by its own code
  for (const code of [...want]) { await wait(SPACING_MS); for (const row of await search({ term: { query: code } }, 1, 5, t)) read += keepRow(row, want); }
  return read;
}

let busy: Promise<unknown> | null = null;
/** Ask eCL for these bugs' statuses now: by code prefix; one read within the last minute
 *  is kept. One refresh runs at a time, and it stops at the first error (what was read is kept). */
export async function refreshBugs(codes: string[]): Promise<{ asked: number; read: number; fresh: number; error?: string }> {
  const t = token(), all = [...new Set(codes)];
  if (!t) return { asked: all.length, read: 0, fresh: 0, error: 'No eCL token on this computer (ECL_TOKEN or ~/.ecl_token).' };
  while (busy) await busy.catch(() => {});
  const list = all.map(x => x.toUpperCase()).filter(x => Date.now() - (load()[x]?.at ?? 0) > FRESH_MS);
  const groups = new Map<string, Set<string>>();
  for (const x of list) { const k = x.slice(0, -4); groups.set(k, (groups.get(k) ?? new Set()).add(x)); }
  let read = 0, error = '';
  const run = (async () => { for (const [prefix, want] of groups) { try { read += await fetchPrefix(prefix, want, t); } catch (e) { error = String((e as Error).message ?? e).slice(0, 120); break; } await wait(SPACING_MS); } })();
  busy = run; reading = true;   // what this read holds is not dropped for the file before it is saved
  try { await run; } finally { busy = null; save(); reading = false; }
  return { asked: all.length, read, fresh: all.length - list.length, ...(error ? { error } : {}) };
}
