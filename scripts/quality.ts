// Quality after release of a product on one platform (user, 2026-12-11; lib/quality.ts), as the Dashboard's
// 「Released versions」 tab shows it: a row per version of the roadmap with the bugs found before its GM and escaped
// after it, customer-service tickets, hotfixes, DRE, the shares of S1+S2 and of agent-found bugs, crash-free users over
// the first 7 and 30 days and the KPI light. Reading only; the bugs read stay on this computer, the reasons are in git.
// Usage: node scripts/quality.ts <product> <ios|android|pc|mac> [--cached] [--json]     read eCL now (or not) and print the versions
//        node scripts/quality.ts <product> <platform> escapes [<version>]               the escaped bugs, with the reason each has
//        node scripts/quality.ts <product> <platform> tag <BugCode> <case|agent|scope|clear> [--table <product>/<feature>] [--note "…"] --by "<who>"
import { arg, platformName } from './lib/library.ts';
import { qualityView, refreshQuality, setTag } from './lib/quality.ts';

const [product, platform, cmd, a, b] = process.argv.slice(2).filter((x, i, all) => !x.startsWith('--') && !['--table', '--note', '--by'].includes(all[i - 1]));
const fail = (msg: string): never => { console.error(msg); process.exit(1); };
if (!product || !platform) fail('Usage: node scripts/quality.ts <product> <ios|android|pc|mac> [--cached] [--json] | escapes [<version>] | tag <BugCode> <case|agent|scope|clear> [--table <product>/<feature>] [--note "…"] --by "<who>"');

if (cmd === 'tag') {
  if (!a || !b) fail('Usage: node scripts/quality.ts <product> <platform> tag <BugCode> <case|agent|scope|clear> [--table <product>/<feature>] [--note "…"] --by "<who>"');
  if (b !== 'clear' && !arg('by')) fail('--by is missing: who judged it ("Claude", "Codex" or a person).');
  try { setTag(product, platform, a, { reason: b === 'clear' ? '' : b, table: arg('table') ?? '', note: arg('note') ?? '', by: arg('by') ?? '' }); } catch (e) { fail((e as Error).message); }
  console.log(b === 'clear' ? `Cleared the reason of ${a.toUpperCase()}.` : `${a.toUpperCase()}: ${b}${arg('table') ? `, table ${arg('table')}` : ''}. Kept in library/${product}/escapes.${platform}.json.`);
  process.exit(0);
}
if (!process.argv.includes('--cached')) { const s = await refreshQuality(product, platform); if (s.error && !s.at) fail(`Not read: ${s.error}`); if (s.error) console.error(`The last read failed (${s.error}); these are the figures of the read before.`); }
const v = qualityView(product, platform);
if (!v.read) fail(`No reading of ${product} ${platformName(platform)} on this computer yet: run it without --cached.`);
if (process.argv.includes('--json')) console.log(JSON.stringify(v, null, 2));   // no process.exit: a piped reader would get the output cut
else if (cmd === 'escapes') {
  for (const r of v.rows.filter(r => r.released && r.escapes.length && (!a || r.version === a))) {
    console.log(`${r.version} (GM ${r.gm}): ${r.escapes.length} escaped, ${r.escapes_s12} of them S1+S2`);
    for (const e of r.escapes) console.log(`  ${e.code}  S${e.severity ?? '-'}  ${e.created}  ${e.tag ? `${e.tag.reason}${e.tag.table ? ` → ${e.tag.table}` : ''}` : `no reason yet${e.suggest ? ` (its title names ${e.suggest})` : ''}`}  ${e.short.slice(0, 110)}`);
  }
} else {
  const p = (x: number | null, d = 1) => x == null ? '–' : `${x.toFixed(d)}%`;
  console.log(`${v.ecl_product}: ${v.read!.bugs} bugs filed since ${v.read!.since}, read ${new Date(v.read!.at).toISOString().slice(0, 16)}Z${v.read!.complete ? '' : ` (read back to ${v.read!.reached} only)`}`);
  console.log(`KPI thresholds${v.kpi_set ? '' : ' (the review\'s examples; none set in product.json)'}: S1+S2 escaped at most ${v.kpi.escapes_s12_max}${v.kpi.crash_not_below_previous ? '; crash-free users over the first 7 days not below the version before' : ''}${v.kpi.dre_min != null ? `; DRE at least ${v.kpi.dre_min}%` : ''}${v.kpi.crash_free_min != null ? `; crash-free users at least ${v.kpi.crash_free_min}%` : ''}`);
  for (const r of v.rows) console.log(`  ${r.version.padEnd(8)} GM ${r.gm}  ${(r.released ? r.light : 'next').padEnd(5)}  before ${String(r.before).padStart(4)}  escaped ${String(r.after).padStart(3)} (S1+S2 ${r.escapes_s12})  CS ${r.cs}  DRE ${p(r.dre)}  S1+S2 ${p(r.s12_share, 0)}  agent ${p(r.ai_share, 0)}  D+7 ${p(r.d7, 2)}  D+30 ${p(r.d30, 2)}${r.hotfixes.length ? `  hotfix ${r.hotfixes.join(', ')}` : ''}`);
}
