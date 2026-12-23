// Quality after release of a product on one platform (user, 2026-12-11; lib/quality.ts), as the Dashboard's
// 「Released versions」 tab shows it: a row per version of the roadmap with the bugs found before its GM, the ones
// found after it (escaped: by customer service, the forum or QA), where each critical one's fix went, hotfixes, DRE, the shares of S1+S2 and of agent-found bugs, crash-free users over
// the first 7 and 30 days and the KPI light. Reading only; the bugs read stay on this computer, the reasons are in git.
// Usage: node scripts/quality.ts <product> <ios|android|pc|mac> [--cached] [--json]     read eCL now (or not) and print the versions
//        node scripts/quality.ts <product> <platform> escapes [<version>]               the escaped bugs, with the reason each has, and the written summary
//        node scripts/quality.ts <product> <platform> due                               the versions whose written summary is missing or older than their newest report
//        node scripts/quality.ts <product> <platform> summarize <draft.json> --by "<who>"   save summaries: { "<version>": { "en": "…", "zh": "…" } }, what users reported
//                                 on that version in two or three plain sentences; kept in git (escapes.<platform>.json › summaries)
//        node scripts/quality.ts <product> <platform> tag <BugCode> <case|agent|scope|clear> [--table <product>/<feature>] [--note "…"] --by "<who>"
//        node scripts/quality.ts <product> <platform> mark <BugCode> [--source <cs|forum|qa|none|auto>] [--fix <hotfix|later|open|auto>] [--version <x.y.z>|none] --by "<who>"
//                                 where an escaped bug came from and where its fix went, when eCL does not show it (auto: back to
//                                 what eCL shows); --version adds a bug the list lacks to the version it escaped (none: takes it off)
import { readFileSync } from 'node:fs';
import { arg, platformName } from './lib/library.ts';
import { qualityView, refreshQuality, saveSummaries, setTag } from './lib/quality.ts';

const [product, platform, cmd, a, b] = process.argv.slice(2).filter((x, i, all) => !x.startsWith('--') && !['--table', '--note', '--by', '--source', '--fix', '--version'].includes(all[i - 1]));
const fail = (msg: string): never => { console.error(msg); process.exit(1); };
if (!product || !platform) fail('Usage: node scripts/quality.ts <product> <ios|android|pc|mac> [--cached] [--json] | escapes [<version>] | tag <BugCode> <case|agent|scope|clear> [--table <product>/<feature>] [--note "…"] --by "<who>" | mark <BugCode> [--source <cs|forum|qa|none|auto>] [--fix <hotfix|later|open|auto>] [--version <x.y.z>|none] --by "<who>"');

if (cmd === 'tag') {
  if (!a || !b) fail('Usage: node scripts/quality.ts <product> <platform> tag <BugCode> <case|agent|scope|clear> [--table <product>/<feature>] [--note "…"] --by "<who>"');
  if (b !== 'clear' && !arg('by')) fail('--by is missing: who judged it ("Claude", "Codex" or a person).');
  try { setTag(product, platform, a, { reason: b === 'clear' ? '' : b, table: arg('table') ?? '', note: arg('note') ?? '', by: arg('by') ?? 'someone' }); } catch (e) { fail((e as Error).message); }
  console.log(b === 'clear' ? `Cleared the reason of ${a.toUpperCase()}.` : `${a.toUpperCase()}: ${b}${arg('table') ? `, table ${arg('table')}` : ''}. Kept in library/${product}/escapes.${platform}.json.`);
  process.exit(0);
}
if (cmd === 'mark') {
  const back = (v: string | undefined, off: string) => v == null ? undefined : v === off ? '' : v;
  const patch = { source: back(arg('source'), 'auto'), fix: back(arg('fix'), 'auto'), version: back(arg('version'), 'none') };
  if (!a || Object.values(patch).every(v => v === undefined)) fail('Usage: node scripts/quality.ts <product> <platform> mark <BugCode> [--source <cs|forum|qa|none|auto>] [--fix <hotfix|later|open|auto>] [--version <x.y.z>|none] --by "<who>"');
  if (!arg('by')) fail('--by is missing: who says so ("Claude", "Codex" or a person).');
  try { const t = setTag(product, platform, a, { ...patch, by: arg('by')! })[a.toUpperCase()]; console.log(t ? `${a.toUpperCase()}: ${[t.source && `source ${t.source}`, t.fix && `fix ${t.fix}`, t.version && `escaped ${t.version}`, t.reason && `reason ${t.reason}`].filter(Boolean).join(', ')}. Kept in library/${product}/escapes.${platform}.json.` : `${a.toUpperCase()}: nothing is said about it any more.`); } catch (e) { fail((e as Error).message); }
  process.exit(0);
}
if (cmd === 'summarize') {
  if (!a || !arg('by')) fail('Usage: node scripts/quality.ts <product> <platform> summarize <draft.json> --by "<who>"');
  try { console.log(`Saved the summary of ${saveSummaries(product, platform, JSON.parse(readFileSync(a, 'utf8')), arg('by')!).join(', ')} in library/${product}/escapes.${platform}.json.`); } catch (e) { fail((e as Error).message); }
  process.exit(0);
}
if (!process.argv.includes('--cached')) { const s = await refreshQuality(product, platform); if (s.error && !s.at) fail(`Not read: ${s.error}`); if (s.error) console.error(`The last read failed (${s.error}); these are the figures of the read before.`); }
const v = qualityView(product, platform);
if (!v.read) fail(`No reading of ${product} ${platformName(platform)} on this computer yet: run it without --cached.`);
if (process.argv.includes('--json')) console.log(JSON.stringify(v, null, 2));   // no process.exit: a piped reader would get the output cut
else if (cmd === 'due') {
  const due = v.rows.filter(r => r.cs + r.forum && (!r.summary || r.summary.newer));
  console.log(due.length ? due.map(r => `${r.version}: ${r.cs + r.forum} reported by users, ${r.summary ? `${r.summary.newer} since the summary was written` : 'no summary yet'}`).join('\n') : 'Every version users reported a bug on has an up-to-date summary.');
} else if (cmd === 'escapes') {
  for (const r of v.rows.filter(r => r.released && r.escapes.length && (!a || r.version === a))) {
    console.log(`${r.version} (GM ${r.gm}): ${r.escaped} escaped (CS ${r.cs}, forum ${r.forum}, QA ${r.qa}); S1+S2 escaped ${r.escapes_s12}: ${r.crit_hotfix} fixed by a hotfix, ${r.crit_later} in a later version, ${r.crit_open} not fixed, ${r.crit_unsaid} not said`);
    if (r.summary) console.log(`  Users reported: ${r.summary.en}${r.summary.newer ? ` (${r.summary.newer} reported since)` : ''}`);
    for (const e of r.escapes) console.log(`  ${e.code}  S${e.severity ?? '-'}  ${e.created || '-'.repeat(10)}  ${(e.source === 'qa' ? 'QA after GM' : e.source === 'none' ? 'left out' : e.source).padEnd(11)}  ${(e.fix ? `${e.fix}${e.fix_version ? ` ${e.fix_version}` : ''}` : 'fix not said').padEnd(15)}  ${e.tag?.reason ? `${e.tag.reason}${e.tag.table ? ` → ${e.tag.table}` : ''}` : `no reason yet${e.suggest ? ` (its title names ${e.suggest})` : ''}`}  ${e.short.slice(0, 110)}`);
  }
} else {
  const p = (x: number | null, d = 1) => x == null ? '–' : `${x.toFixed(d)}%`;
  console.log(`${v.ecl_product}: ${v.read!.bugs} bugs filed since ${v.read!.since}, read ${new Date(v.read!.at).toISOString().slice(0, 16)}Z${v.read!.complete ? '' : ` (read back to ${v.read!.reached} only)`}`);
  console.log(`KPI thresholds${v.kpi_set ? '' : ' (the review\'s examples; none set in product.json)'}: S1+S2 escaped at most ${v.kpi.escapes_s12_max}${v.kpi.crash_not_below_previous ? '; crash-free users over the first 7 days not below the version before' : ''}${v.kpi.dre_min != null ? `; DRE at least ${v.kpi.dre_min}%` : ''}${v.kpi.crash_free_min != null ? `; crash-free users at least ${v.kpi.crash_free_min}%` : ''}`);
  for (const r of v.rows) console.log(`  ${r.version.padEnd(8)} GM ${r.gm}  ${(r.released ? r.light : 'next').padEnd(5)}  before ${String(r.before).padStart(4)}  escaped ${String(r.escaped).padStart(3)} (CS ${r.cs}, forum ${r.forum}, QA ${r.qa}; S1+S2 ${r.escapes_s12}: hotfix ${r.crit_hotfix}, later ${r.crit_later}, open ${r.crit_open})  DRE ${p(r.dre)}  S1+S2 ${p(r.s12_share, 0)}  agent ${p(r.ai_share, 0)}  D+7 ${p(r.d7, 2)}  D+30 ${p(r.d30, 2)}${r.hotfixes.length ? `  hotfix ${r.hotfixes.join(', ')}` : ''}`);
}
