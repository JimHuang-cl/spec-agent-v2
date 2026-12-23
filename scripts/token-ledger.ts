// Check every run folder's tokens.jsonl against the current attribution rule (run-ledger.ts localRunMessages) and,
// with --apply, remove the lines this machine's transcripts show belong to no session of that run.
// Usage: node scripts/token-ledger.ts [<product>/<feature>] [--apply]
// Exits 1 when a ledger holds such lines and --apply was not given (pr-check.ts runs it before every push).
// Why (2026-12-14): a ledger only ever grew, so sessions an earlier rule gave a run (ones that only saw its folder in
// the git status the app attaches or in a command's output, or a same-named run of another feature) stayed in it for
// good: 18 of 68 ledgers held 168M weighted tokens that were not theirs. The Progress and Design pages now prune the
// ledgers they build (syncTokens `prune`); this covers the runs no page builds any more and a page server still
// running older code. Lines from another computer, or from a session whose main transcript is gone, are kept.
import { readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './lib/library.ts';
import { localKnown, localRunMessages, syncTokens } from './lib/run-ledger.ts';
import { projectTranscripts, type Msg } from './token-usage.ts';

const args = process.argv.slice(2), apply = args.includes('--apply'), only = args.find(a => !a.startsWith('--'));
const W = (m: Msg) => m.input + m.cacheWrite * 1.25 + m.cacheRead * 0.1 + m.output * 5;
const lib = join(ROOT, 'library'), dirs = (d: string) => existsSync(d) ? readdirSync(d, { withFileTypes: true }).filter(e => e.isDirectory()).map(e => e.name) : [];
const byFeature = new Map<string, string[]>();   // feature → run dirs with a ledger
for (const p of dirs(lib)) for (const f of dirs(join(lib, p))) for (const pl of ['ios', 'android', 'pc', 'mac']) {
  const runs = join(lib, p, f, pl, 'runs');
  for (const r of dirs(runs)) if (existsSync(join(runs, r, 'tokens.jsonl'))) (byFeature.get(`${p}/${f}`) ?? byFeature.set(`${p}/${f}`, []).get(`${p}/${f}`)!).push(join(runs, r));
}
const files = projectTranscripts(ROOT), known = localKnown(files);
let n = 0, bad = 0, total = 0, extra = 0;
for (const [feature, runDirs] of byFeature) {
  if (only && feature !== only) continue;
  const names = new Set(runDirs.map(d => d.split('/').at(-1)!)), local = localRunMessages(files, names, feature);
  for (const d of runDirs) {
    n++;
    const file = join(d, 'tokens.jsonl'), mine = local.get(d.split('/').at(-1)!) ?? [], ids = new Set(mine.map(m => m.id));
    const before = syncTokens(file, []), wrong = before.filter(m => known.has(m.id) && !ids.has(m.id));
    const all = before.reduce((s, m) => s + W(m), 0), w = wrong.reduce((s, m) => s + W(m), 0);
    total += all;
    if (!wrong.length) continue;
    bad++; extra += w;
    console.log(`${apply ? '✓ cleaned' : '✗'} ${d.slice(ROOT.length + 1)}: ${wrong.length} of ${before.length} lines (${(w / 1e6).toFixed(1)}M of ${(all / 1e6).toFixed(1)}M weighted) belong to no session of this run`);
    if (apply) syncTokens(file, [], { known, mine });
  }
}
console.log(`\n${n} ledger(s), ${(total / 1e6).toFixed(1)}M weighted; ${bad ? `${bad} held ${(extra / 1e6).toFixed(1)}M of other sessions${apply ? ', removed' : ': node scripts/token-ledger.ts --apply'}` : 'all match the attribution rule'}.`);
process.exit(bad && !apply ? 1 : 0);
