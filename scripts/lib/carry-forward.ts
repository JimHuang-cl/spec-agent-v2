// Known failures carried forward (2026-12-14, the H1 plan's change 2: do not re-run known failures). On a repeat run
// a case that failed last time on a defect whose eBug is still open is not run again: it keeps its result, marked as
// carried, and runs again once the bug is marked fixed (in 13 repeat runs, 19 of 100 cases failed the same way as the
// run before and took 29 % of the phone time). `run-log.ts <run dir> carry` applies it; the rule is
// spec-agent-v2/references/run.md › *Known failures carried forward*.
// A case is carried only when every one of these holds; anything else runs:
//   - it is still Not run in this run
//   - its latest record in an earlier run folder of the table is Fail or Blocked with disposition `defect`
//   - its Action and Expected Result are the same as in that record (a changed row is a new check)
//   - it is linked to at least one eBug (caseBugs), and eCL, read now, gives every linked eBug a status in NOT_FIXED
// Where a case's eBugs come from: the table's eBug batches. A batch's drafts name each entry's rows (`**Report
// step:** TC-018 (TC-019, TC-020 Blocked behind it)`) and its filed_bugcodes.json gives the entry's bug code; its
// dedupe.txt names the open tickets a run failed again (`<code><tab><title><tab>TC-016, TC-070`); and
// `<table>/ebugs/case-bugs.json` (`{ "TC-016": ["DRA…"] }`) holds links written by hand where a batch says it
// another way. A case with no link is never carried.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { readRecords } from './csv.ts';
import { tableDir } from './library.ts';

/** eCL statuses that mean nothing was fixed yet, lower case. Anything else runs the case: a fix in code review or in
 *  verification may be in the build under test, a closed ticket was ruled on, an unknown status is not trusted. */
export const NOT_FIXED = ['newcreated', 'assigned', 'bugneedreview', 'postpone'];
export const notFixed = (status: string | undefined) => !!status && NOT_FIXED.includes(status.trim().toLowerCase());

export const BUG_CODE = /\b[A-Z]{2,4}\d{4,8}P\d{4}\b/g;
const CASE_ID = /\b[A-Z]{1,4}-\d{2,4}\b/g;
export type Link = { code: string; role: 'fail' | 'blocked'; from: string };
type Links = Map<string, Link[]>;
const put = (m: Links, id: string, l: Link) => { const v = m.get(id) ?? m.set(id, []).get(id)!; if (!v.some(x => x.code === l.code)) v.push(l); };

/** The rows a draft entry's `Report step` names: those outside brackets failed, those inside are blocked behind them. */
export function reportStep(text: string): { fail: string[]; blocked: string[] } {
  const inside = [...text.matchAll(/\(([^)]*)\)/g)].flatMap(m => m[1].match(CASE_ID) ?? []);
  return { fail: text.replace(/\([^)]*\)/g, ' ').match(CASE_ID) ?? [], blocked: inside };
}

/** The case → eBug links one batch folder gives (its drafts with filed_bugcodes.json, and its dedupe.txt). */
export function batchLinks(dir: string, from: string, into: Links = new Map()): Links {
  const read = (f: string) => { try { return readFileSync(join(dir, f), 'utf8'); } catch { return ''; } };
  const codeOf = new Map<string, string>();
  try { const j = JSON.parse(read('filed_bugcodes.json')); for (const b of [...(j?.bugs ?? []), ...(j?.meta?.later_filings ?? [])]) if (b?.bugcode && b?.iss) codeOf.set(String(b.iss), String(b.bugcode).toUpperCase()); } catch {}
  if (codeOf.size) for (const f of readdirSync(dir).filter(f => /drafts.*\.md$/i.test(f)))
    for (const m of read(f).matchAll(/^## \d+\. (ISS-[A-Z0-9]+-\d+)[^\n]*\n+\*\*Report step:\*\* ([^\n·]*)/gm)) {
      const code = codeOf.get(m[1]); if (!code) continue;
      const r = reportStep(m[2]);
      for (const id of r.fail) put(into, id, { code, role: 'fail', from });
      for (const id of r.blocked) put(into, id, { code, role: 'blocked', from });
    }
  for (const line of read('dedupe.txt').split('\n')) {
    const [code, , cases] = line.split('\t');
    if (!cases || !new RegExp(`^${BUG_CODE.source}$`).test(code.trim())) continue;
    for (const id of cases.match(CASE_ID) ?? []) put(into, id, { code: code.trim().toUpperCase(), role: 'fail', from });
  }
  return into;
}

/** Every case → eBug link of a table: its batches (`keep` picks which, by folder name) and the hand-written file. */
export function caseBugs(feature: string, platform: string, keep: (batch: string) => boolean = () => true): Links {
  const dir = join(tableDir(feature, platform), 'ebugs'), out: Links = new Map();
  if (!existsSync(dir)) return out;
  for (const b of readdirSync(dir).filter(b => !b.startsWith('_') && statSync(join(dir, b)).isDirectory() && keep(b)).sort()) batchLinks(join(dir, b), `ebugs/${b}`, out);
  try { for (const [id, codes] of Object.entries(JSON.parse(readFileSync(join(dir, 'case-bugs.json'), 'utf8')) as Record<string, string[]>)) for (const c of codes) put(out, id, { code: String(c).toUpperCase(), role: 'fail', from: 'ebugs/case-bugs.json' }); } catch {}
  return out;
}

export type Prev = { row: Record<string, string>; run: string };
/** The latest record of every case in the table's earlier run folders (any kind of run: a recheck that passed a case
 *  counts), by Recorded At. `before`: only records made before this time. */
export function previousResults(runsDir: string, exclude: string, before = Infinity): Map<string, Prev> {
  const out = new Map<string, Prev>();
  if (!existsSync(runsDir)) return out;
  for (const d of readdirSync(runsDir).filter(d => d !== exclude && !d.startsWith('_')).sort()) {
    const f = join(runsDir, d, 'results.csv'); if (!existsSync(f)) continue;
    for (const row of readRecords(readFileSync(f, 'utf8'))) {
      const t = Date.parse(row['Recorded At']); if (!t || t >= before || row.Result === 'Not run') continue;
      const o = out.get(row.ID); if (!o || t >= Date.parse(o.row['Recorded At'])) out.set(row.ID, { row, run: d });
    }
  }
  return out;
}

const same = (a = '', b = '') => a.replace(/\s+/g, ' ').trim() === b.replace(/\s+/g, ' ').trim();
/** The run a carried record was last really run in: carried records name it, so a chain of carries keeps the first. */
export const lastRun = (p: Prev) => /last run in (\S+)/.exec(p.row.Carried ?? '')?.[1] ?? p.run;

export type Decision = { id: string; carry: boolean; why: string; codes: string[]; prev?: Prev };
/** For every case still Not run: carry it or run it, and why. `status`: what eCL says about a bug code now. */
export function decide(rows: Record<string, string>[], prev: Map<string, Prev>, links: Links, status: (code: string) => string | undefined): Decision[] {
  const out: Decision[] = [];
  for (const r of rows) {
    if (r.Result !== 'Not run') continue;
    const p = prev.get(r.ID), codes = (links.get(r.ID) ?? []).map(l => l.code);
    const no = (why: string) => out.push({ id: r.ID, carry: false, why, codes, prev: p });
    if (!p) { no('no earlier record'); continue; }
    if (!((p.row.Result === 'Fail' || p.row.Result === 'Blocked') && p.row.Disposition === 'defect')) { no(`last record ${p.row.Result}${p.row.Disposition ? ` (${p.row.Disposition})` : ''}`); continue; }
    if (!same(p.row.Action, r.Action) || !same(p.row['Expected Result'], r['Expected Result'])) { no('the row changed since its last record'); continue; }
    if (!codes.length) { no('failed last time, but no eBug is linked to it'); continue; }
    const fixed = codes.filter(c => !notFixed(status(c)));
    if (fixed.length) { no(fixed.map(c => `${c} is ${status(c) || 'not read'}`).join(', ')); continue; }
    out.push({ id: r.ID, carry: true, why: codes.map(c => `${c} ${status(c)}`).join(', '), codes, prev: p });
  }
  return out;
}

/** What a carried case's record says: the result and disposition it keeps, its Actual text and its Carried mark. */
export function carriedRecord(d: Decision, status: (code: string) => string | undefined, today: string) {
  const p = d.prev!, run = lastRun(p), bugs = d.codes.map(c => `${c} (${status(c)})`).join(', ');
  const seen = (p.row.Actual ?? '').replace(/^Known failure, not run on this build:[\s\S]*?Seen then: /, '');
  return { Result: p.row.Result, Disposition: 'defect', Evidence: '',
    Actual: `Known failure, not run on this build: ${bugs} still open, read ${today}; last run in ${run}. Seen then: ${seen}`,
    Carried: `${d.codes.join(' ')} · last run in ${run}` };
}
