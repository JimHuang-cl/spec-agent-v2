// A failed case whose eBugs are all finished in eCL (user, 2026-12-16: 「Refresh eBugs」 lowered the open eBugs but left
// the Fail count, so a version read as few bugs with many failures). The Dashboard's Pass / Fail and Results › Latest
// results count such a case by what eCL says, without touching its record in results.csv:
//   - every linked eBug is Close (the fix was verified)                       → `fixed`: counted as Pass
//   - every linked eBug is finished and at least one was ruled not a bug (NAB, Cancelled, CreatorClose, Not
//     reproducible), the rest Close                                            → `ruled`: counted as Pass (user, 2026-12-17:
//     「NAB should be pass」; until then out of Fail and counted apart)
//   - any linked eBug Won't fix, Postpone or External issue (the problem stays in the app: 「postpone and won't fix are
//     fail」, user 2026-12-17), still open, not read yet, or no eBug linked    → still Fail
// The rest of eCL's statuses (37 in 2026, read 2026-12-17), confirmed by the user the same day: NewFeature, ProposeNAB,
// every Propose… / QA Propose…, RDResolved, BuildResolved, TRCreated, NeedMoreInfo and the other working states keep the
// case Fail (ProposeNAB until eCL says NAB); Cancelled, CreatorClose and NotReproducible count as Pass as above.
// Only a Fail is settled this way. A Blocked case stays Blocked: nobody has seen it pass.
// Rulings made on the eBug review page count the same way (user, 2026-12-16), read from the batch that holds them:
//   - a draft entry's disposition 「已修正（重驗）」 (fixed and verified again before filing) → `fixed`, for a failure
//     recorded no later than the batch's day
//   - 「不開單（使用者裁示：…）」, 「不開單（user …: not a bug）」, 「撤回」 or a WITHDRAWN entry → `ruled` (Pass, like NAB)
//   - a draft summary-table row that says the question was determined, or 「not a defect」 / 「not an eBug」 /
//     「nothing to file」 → `ruled`
// An entry on hold, or drafted with no eBug and no ruling, is waiting: its cases stay Fail whatever else names them.
// Which eBugs a failed case belongs to: every link the table's batches give (below). A bug closed as fixed, or as not
// reproducible, settles only a failure recorded before eCL closed it (CloseTime): a case that failed again after the
// close is a new failure (the bug came back, or it is another problem) and stays Fail. A ruling (NAB, Won't fix,
// Cancelled) stands whenever it was made. A status read before close times were kept settles nothing until the next
// 「Refresh eBugs」.
// The batches say which eBug a case belongs to in more ways than the two the carry rule reads (user, 2026-12-16: 「I
// thought that I have asked for all failed cases to be linked to a bug」: they were, the reader missed them). Read
// here as well, for the pages only (a run still carries a case only on the links carry-forward.ts reads):
//   - a draft entry filed under a 「Filed as:」 / 「Filed by:」 line, or not filed because filed_bugcodes.json ›
//     dispositions says it repeats an existing ticket (「不開單（重複：<code>…」)
//   - a draft's summary table row: the case IDs in the first cell, and a cell that holds only eBug codes or draft
//     entries (`| TC-154, TC-161 | <code> | …`, `| TC-014 | 19. ISS-…-21 |`), 「duplicate …: <code>」 or 「cited <code>」
//   - dedupe.txt's older forms: `<code> [<status>] <title>` with indented `    TC-412: …` lines under it, the prose
//     form `… (TC-001, TC-082) — <code>`, and `<entry> (TC-201)⇥<code>⇥…`
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { caseBugs, reportStep, type Link } from './carry-forward.ts';
import { bugStatus, isOpenStatus } from './ebug-status.ts';
import { tableDir } from './library.ts';

export const isFixedStatus = (status: string) => ['close', 'closed'].includes(status.trim().toLowerCase());
export type Ruling = { state: 'fixed' | 'ruled' | 'waiting'; entry: string; text: string; day: string };
export type Settled = { state: 'fixed' | 'ruled'; bugs: { code: string; status: string }[]; rulings: { entry: string; text: string }[] };

// eBug codes old and new (DRI261893-0128, DRA262611P0072)
// (three or four letters: a TR number, TR261123-0015, is not one)
const CODE = /\b[A-Z]{3,4}\d{4,8}[P-]\d{4}\b/g, ISS = /\bISS-[A-Z0-9]+-\d+\b/g, CASE = /\b[A-Z]{1,4}-\d{2,4}\b/;
const codesIn = (s: string) => (s.match(CODE) ?? []).map(c => c.toUpperCase());
/** A batch's dispositions by draft entry: filed_bugcodes.json › dispositions and dispositions.json, keyed by the entry
 *  (ISS-…) or by its finding number (F-2), which decisions.md and the drafts' tables pair with the entry. */
function dispositions(read: (f: string) => string, drafts: string[]): Map<string, string> {
  const out = new Map<string, string>(), entryOf = new Map<string, string>();
  for (const t of [read('decisions.md'), ...drafts]) for (const m of t.matchAll(/\b(F-\d+)\b[\s|]+(ISS-[A-Z0-9]+-\d+)/g)) if (!entryOf.has(m[1])) entryOf.set(m[1], m[2]);
  for (const f of ['dispositions.json', 'filed_bugcodes.json']) try { const j = JSON.parse(read(f)), o = f === 'dispositions.json' ? j : j?.dispositions;
    if (o && !Array.isArray(o)) for (const [k, v] of Object.entries(o)) { const iss = /^ISS-/.test(k) ? k : entryOf.get(k); if (iss && typeof v === 'string') out.set(iss, v); } } catch {}
  return out;
}
/** The links one batch gives in the forms carry-forward.ts does not read (the list on top of this file). */
function moreLinks(dir: string, from: string, into: Map<string, Link[]>) {
  const read = (f: string) => { try { return readFileSync(join(dir, f), 'utf8'); } catch { return ''; } };
  const put = (id: string, code: string, role: Link['role'] = 'fail') => { const v = into.get(id) ?? into.set(id, []).get(id)!; if (!v.some(x => x.code === code)) v.push({ code, role, from }); };
  const link = (cases: string, codes: string[]) => { const r = reportStep(cases); for (const code of codes) { for (const id of r.fail) put(id, code); for (const id of r.blocked) put(id, code, 'blocked'); } };
  // a draft entry's eBugs: the one it was filed as, or the existing ticket its disposition says it repeats
  const codeOf = new Map<string, string[]>(), add = (iss: string, codes: string[]) => { if (codes.length) codeOf.set(iss, [...new Set([...(codeOf.get(iss) ?? []), ...codes])]); };
  try { const j = JSON.parse(read('filed_bugcodes.json'));
    for (const b of [...(j?.bugs ?? []), ...(j?.meta?.later_filings ?? [])]) if (b?.bugcode && b?.iss) add(String(b.iss), [String(b.bugcode).toUpperCase()]);
  } catch {}
  const drafts = (() => { try { return readdirSync(dir).filter(f => /drafts.*\.md$/i.test(f)).map(read); } catch { return []; } })();
  for (const [iss, v] of dispositions(read, drafts)) add(iss, codesIn(v));
  for (const text of drafts) for (const p of text.split(/^## /m)) {
    const head = p.split('\n', 1)[0], iss = /^\d+\.\s/.test(head) && !/WITHDRAWN/i.test(head) ? head.match(ISS)?.[0] : undefined;
    if (!iss) continue;
    const top = p.split('\n').slice(1, 8).join('\n');
    add(iss, codesIn(top.match(/\*\*Filed (?:as|by):\*\*[^\n]*/)?.[0] ?? ''));
    const step = top.match(/\*\*Report step:\*\*\s*([^\n·]*)/)?.[1];
    if (step && codeOf.has(iss)) link(step, codeOf.get(iss)!);
  }
  // summary table rows: the cases first, and a cell that is nothing but eBug codes or draft entries, or names a duplicate
  const only = new RegExp(`^(?:(?:\\d+\\.\\s*)?(?:${CODE.source}|${ISS.source})(?:\\s*\\([^)]*\\))?[\\s;,/]*)+$`);
  for (const text of drafts) for (const line of text.split('\n')) {
    if (!line.startsWith('|')) continue;
    const cells = line.split('|').slice(1, -1).map(c => c.trim());
    if (cells.length < 2 || !new RegExp(`^${CASE.source}`).test(cells[0])) continue;
    for (const c of cells.slice(1)) {
      if (only.test(c)) link(cells[0], [...codesIn(c), ...(c.match(ISS) ?? []).flatMap(i => codeOf.get(i) ?? [])]);
      else { const dup = c.match(new RegExp(`(?:duplicate[^|:]*:|\\bcited)\\s*(${CODE.source})`, 'i')); if (dup) link(cells[0], [dup[1].toUpperCase()]); }
    }
  }
  let under: string[] = [];
  for (const l of read('dedupe.txt').split('\n')) {
    const f = l.split('\t');
    if (new RegExp(`^${CODE.source} \\[`).test(l)) under = [...l.matchAll(new RegExp(`(${CODE.source}) \\[`, 'g'))].map(m => m[1].toUpperCase());
    else if (/^\s+[A-Z]{1,4}-\d{2,4}\b/.test(l)) { const id = l.trim().match(CASE)![0]; for (const c of under) put(id, c); }
    else if (f.length >= 2 && new RegExp(`^${CODE.source}$`).test(f[1].trim()) && CASE.test(f[0])) { under = []; link(f[0].replace(ISS, ' ').replace(/^[^(]*\(([^)]*)\).*$/, '$1'), [f[1].trim().toUpperCase()]); }
    else if (!l.startsWith('#') && new RegExp(`—\\s*${CODE.source}(\\s*/\\s*${CODE.source})*\\s*$`).test(l)) { under = []; const at = l.lastIndexOf('—'); for (const id of l.slice(0, at).replace(ISS, ' ').match(new RegExp(CASE.source, 'g')) ?? []) for (const c of codesIn(l.slice(at))) put(id, c); }
    else if (!/^\s/.test(l)) under = [];
  }
}

/** What one batch's review decided about the cases its entries and summary tables name (the list on top of this file). */
function batchRulings(dir: string, batch: string, into: Map<string, Ruling[]>) {
  const read = (f: string) => { try { return readFileSync(join(dir, f), 'utf8'); } catch { return ''; } };
  const day = /^\d{4}-\d\d-\d\d/.test(batch) ? batch.slice(0, 10) : '';
  const put = (id: string, r: Ruling) => { const v = into.get(id) ?? into.set(id, []).get(id)!; if (!v.some(x => x.entry === r.entry && x.state === r.state)) v.push(r); };
  const filed = new Set<string>();
  try { const j = JSON.parse(read('filed_bugcodes.json')); for (const b of [...(j?.bugs ?? []), ...(j?.meta?.later_filings ?? [])]) if (b?.bugcode && b?.iss) filed.add(String(b.iss)); } catch {}
  const drafts = (() => { try { return readdirSync(dir).filter(f => /drafts.*\.md$/i.test(f)).map(read); } catch { return []; } })();
  const said = dispositions(read, drafts);
  for (const text of drafts) for (const p of text.split(/^## /m)) {
    const head = p.split('\n', 1)[0], iss = /^\d+\.\s/.test(head) ? head.match(ISS)?.[0] : undefined;
    if (!iss) continue;
    const top = p.split('\n').slice(1, 8).join('\n'), step = top.match(/\*\*Report step:\*\*\s*([^\n·]*)/)?.[1];
    if (!step) continue;
    const v = said.get(iss) ?? '', hasBug = filed.has(iss) || codesIn(v).length > 0 || codesIn(top.match(/\*\*Filed (?:as|by):\*\*[^\n]*/)?.[0] ?? '').length > 0;
    const state: Ruling['state'] | null = /WITHDRAWN/i.test(head) ? 'ruled' : hasBug ? null : /\bh[oe]ld\b/i.test(v) ? 'waiting' : /^已修正/.test(v) ? 'fixed' : /^(撤回|不開單)/.test(v) ? 'ruled' : 'waiting';
    if (state) for (const id of reportStep(step).fail) put(id, { state, entry: iss, text: /WITHDRAWN/i.test(head) && !v ? 'Withdrawn' : v, day });
  }
  for (const text of drafts) for (const line of text.split('\n')) {
    if (!line.startsWith('|')) continue;
    const cells = line.split('|').slice(1, -1).map(c => c.trim());
    if (cells.length < 2 || !new RegExp(`^${CASE.source}`).test(cells[0])) continue;
    const why = cells.slice(1).find(c => /\bdetermined\b|not a defect|not (?:an? )?e?bugs?\b|nothing to file/i.test(c));
    if (why) for (const id of reportStep(cells[0]).fail) put(id, { state: 'ruled', entry: '', text: why.length > 220 ? `${why.slice(0, 219)}…` : why, day });
  }
}

// a table's links and its eBugs' statuses at filing, kept until a file of its ebugs/ folder changes
const memo = new Map<string, { key: string; links: ReturnType<typeof caseBugs>; filed: Map<string, string>; rulings: Map<string, Ruling[]> }>();
function tableLinks(feature: string, platform: string) {
  const dir = join(tableDir(feature, platform), 'ebugs');
  if (!existsSync(dir)) return null;
  const stamp = (f: string) => { try { const s = statSync(f); return `${f}:${s.mtimeMs}:${s.size}`; } catch { return ''; } };
  const batches = readdirSync(dir).filter(b => !b.startsWith('_')).sort();
  const key = [stamp(dir), ...batches.flatMap(b => { const d = join(dir, b); try { return statSync(d).isDirectory() ? [stamp(d), ...readdirSync(d).filter(f => /drafts.*\.md$/i.test(f) || f === 'dedupe.txt' || f === "decisions.md" || f === 'dispositions.json' || f === 'filed_bugcodes.json').map(f => stamp(join(d, f)))] : [stamp(d)]; } catch { return []; } })].join('|');
  const was = memo.get(dir);
  if (was?.key === key) return was;
  const filed = new Map<string, string>();
  for (const b of batches) try { const j = JSON.parse(readFileSync(join(dir, b, 'filed_bugcodes.json'), 'utf8')); for (const x of [...(j?.bugs ?? []), ...(j?.meta?.later_filings ?? [])]) if (x?.bugcode) filed.set(String(x.bugcode).toUpperCase(), String(x.status ?? '')); } catch {}
  const links = caseBugs(feature, platform);
  for (const b of batches) try { if (statSync(join(dir, b)).isDirectory()) moreLinks(join(dir, b), `ebugs/${b}`, links); } catch {}
  const rulings = new Map<string, Ruling[]>();
  for (const b of batches) try { if (statSync(join(dir, b)).isDirectory()) batchRulings(join(dir, b), b, rulings); } catch {}
  const now = { key, links, filed, rulings };
  memo.set(dir, now);
  return now;
}

/** Every eBug a table's cases are linked to (the existing tickets a run failed again too, which 「Refresh eBugs」 reads
 *  with the ones the table filed). */
export const linkedCodes = (feature: string, platform: string): string[] => [...new Set([...(tableLinks(feature, platform)?.links.values() ?? [])].flatMap(l => l.map(x => x.code)))];

/** For one table: every eBug a case is linked to. */
export function bugsOf(feature: string, platform: string): (id: string) => string[] {
  const t = tableLinks(feature, platform);
  return id => [...new Set((t?.links.get(id) ?? []).map(l => l.code))];
}

// a ruling stands whenever it was made; a fix or 「not reproducible」 only settles a failure recorded before it
const RULED = ['nab', 'cancelled', 'canceled', 'creatorclose'];
// finished in eCL, but the problem stays in the app: the case stays Fail (user, 2026-12-17)
const STAYS_FAIL = ["won't fix", 'wont fix', 'external issue', 'postpone', 'postponed'];
/** For one table: is a Fail record settled by its eBugs and the review's rulings? `at`: when the record was made (its Recorded At, ms). */
export function settledBy(feature: string, platform: string): (id: string, at: number) => Settled | null {
  const t = tableLinks(feature, platform), of = bugsOf(feature, platform);
  if (!t) return () => null;
  return (id, at) => {
    // the day the record was made, in Taipei: 「fixed, verified again」 says nothing about a failure recorded after it
    const day = new Date(at + 8 * 3600_000).toISOString().slice(0, 10);
    const codes = of(id), said = (t.rulings.get(id) ?? []).filter(r => !(r.state === 'fixed' && r.day < day));
    if (!codes.length && !said.length) return null;
    const bugs = codes.map(code => { const now = bugStatus(code); return { code, status: now?.status ?? t.filed.get(code) ?? '', closed: now?.closed ?? 0 }; });
    if (bugs.some(b => STAYS_FAIL.includes(b.status.trim().toLowerCase()))) return null;
    if (bugs.some(b => !b.status || isOpenStatus(b.status) || (!RULED.includes(b.status.trim().toLowerCase()) && !(b.closed > at)))) return null;
    if (said.some(r => r.state === 'waiting')) return null;
    return { state: bugs.every(b => isFixedStatus(b.status)) && said.every(r => r.state === 'fixed') ? 'fixed' : 'ruled', bugs: bugs.map(({ code, status }) => ({ code, status })), rulings: said.map(({ entry, text }) => ({ entry, text })) };
  };
}
