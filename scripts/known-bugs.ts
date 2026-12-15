// The eBug report of a product on one platform (user, 2026-12-10/11), counted as the team's weekly eBug report is
// (lib/known-bugs.ts): the open bugs of the current version's project and of the other recent projects, each one's
// postponed apart, without the bugs new in the current version; as the Dashboard's last tab shows it.
// Each read writes this week's point and the list as it stands (the snapshot); earlier weeks stay as they were.
// Reading only; the readings stay on this computer.
// Usage: node scripts/known-bugs.ts <product> <ios|android|pc|mac> [--json]            read eCL now and print the figures
//        node scripts/known-bugs.ts all snapshot                                       the Monday snapshot of every product, where this week's is due
//        node scripts/known-bugs.ts <product> <platform> import <weekly.json>          take in the team's own weekly history
//        node scripts/known-bugs.ts <product> <platform> --cached [--json]             the last reading, without asking eCL
import { platformName } from './lib/library.ts';
import { readFileSync } from 'node:fs';
import { importWeekly, knownBugs, knownFigures, refreshKnownBugs, snapshotTargets, weekDue } from './lib/known-bugs.ts';

const [product, platform, cmd, file] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const fail = (msg: string): never => { console.error(msg); process.exit(1); };
if (!product || !platform) fail('Usage: node scripts/known-bugs.ts <product> <ios|android|pc|mac> [--cached] [--json] | import <weekly.json>');

// the team's own weekly history (the report's JSON: 「2026W44」 → total, s1_s2, s1_s2_rd, s3_s4, long_open): a point of
// figures for every week no read here made one, so the lines reach back as far as the report's do
if (cmd === 'import') {
  if (!file) fail('Usage: node scripts/known-bugs.ts <product> <platform> import <weekly.json>');
  const added = importWeekly(product, platform, JSON.parse(readFileSync(file, 'utf8')));
  console.log(added.length ? `Took in ${added.length} week(s) of ${product} ${platformName(platform)} from the team's history: ${added[0]} to ${added.at(-1)}. Weeks read here keep their own point.` : 'No week was taken in: every week of the file is empty or already has a point read here.');
  process.exit(0);
}
// the Monday snapshot by hand or from a scheduler: every product and platform whose week has no point yet
if (product === 'all' && platform === 'snapshot') {
  for (const t of snapshotTargets()) { if (!weekDue(t.product, t.platform)) { console.log(`${t.product} ${t.platform}: this week's snapshot is taken, or not due before Monday 08:00.`); continue; }
    const r = await refreshKnownBugs(t.product, t.platform); console.log(`${t.product} ${t.platform}: ${r.error ? `not read (${r.error})` : `${r.bugs.length} bugs, ${r.week}, read ${r.day}`}`); }
  process.exit(0);
}
const r = process.argv.includes('--cached') ? knownBugs(product, platform) : await refreshKnownBugs(product, platform);
if (!r) fail(`No reading of ${product} ${platformName(platform)} on this computer yet: run it without --cached.`);
if (r!.error && !r!.at) fail(`Not read: ${r!.error}`);
const f = knownFigures(r);
const asJson = process.argv.includes('--json');
if (asJson) console.log(JSON.stringify({ ...r, figures: f }, null, 2));   // no process.exit: a piped reader would get the output cut
const list = (o: Record<string, number>, name: (k: string) => string) => Object.entries(o).sort((a, b) => a[0].localeCompare(b[0], 'en', { numeric: true })).map(([k, n]) => `${name(k)} ${n}`).join(' · ') || '–';
if (!asJson) {
const w = f.where as Record<string, number>;
console.log(`${r!.ecl_product}, week ${r!.week} (${r!.points.length} ${r!.points.length === 1 ? 'point' : 'points'} kept) · current: ${r!.current.name} (GM ${r!.current.gm})${r!.current.project ? `, project 「${r!.current.project}」, counted from ${r!.current.start || '?'}` : ': no project named for this version holds an open bug'}${r!.current.inferred ? ' · project list and start inferred (the team\'s list is not in product.json)' : ''}${r!.complete ? '' : ` (read back to ${r!.reached} only)`} · read ${new Date(r!.at).toISOString().slice(0, 16)}Z`);
console.log(`  S1+S2 (RD only) ${f.s1_s2_rd} · S1+S2 ${f.s1_s2} · over 3 months ${f.long_open} · S1+S2+S3+S4 ${f.total} · S3+S4 ${f.s3_s4}`);
console.log(`  Current ${w.cur ?? 0} · Others ${w.oth ?? 0} · Current_postpone ${w.curp ?? 0} · Others_postpone ${w.othp ?? 0} · new in ${r!.current.name}, in no figure: ${r!.fresh}${r!.unjudged ? ` · ${r!.unjudged} kept without their move read` : ''}`);
console.log(`  severity: ${list(f.severity as Record<string, number>, k => `S${k}`)}`);
console.log(`  standing: ${list(f.group, k => ({ new: 'waiting for RD', rd: 'RD working', postpone: 'proposed to postpone' } as Record<string, string>)[k] ?? k)}`);
console.log(`  version:  ${list(f.version, k => k === 'none' ? 'no version' : k)}`);
}
if (r!.error) console.error(`The last read failed (${r!.error}); these are the figures of the read before.`);
