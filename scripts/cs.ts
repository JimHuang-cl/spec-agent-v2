// Customer-support readings for the Dashboard's 「Released versions」 tab (user, 2026-12-21). The weekly reports of
// the customer-support team are mail written as prose: an agent reads the week's report and saves it here (the
// cs-report skill). The suggestion sheet is shared by link, so this script reads it itself. Kept on this computer
// only (lib/cs.ts).
// Usage: node scripts/cs.ts                                   every report and sheet set up: its newest week, or none
//        node scripts/cs.ts due                               the reports with a week missing, the sheets not read for a week
//        node scripts/cs.ts <product> show <platform>         what the page shows for that platform (JSON)
//        node scripts/cs.ts <product> keys <report>           the issue keys saved so far, to reuse for the same issue
//        node scripts/cs.ts <product> template <report>       the draft to fill in
//        node scripts/cs.ts <product> save <report> <draft.json> --by "Claude"
//        node scripts/cs.ts <product> sheet                   read the product's suggestion sheet again
//        node scripts/cs.ts <product> correct <report> <key> [--version <x.y.z|none|auto>] [--category <c|auto>] --by "<who>"
//                                                             what a person says over the report, kept in git
import { readFileSync } from 'node:fs';
import { arg, platformName } from './lib/library.ts';
import { CATEGORIES, TRENDS, checkCs, csConfig, csKeys, csStatus, csView, refreshSuggestions, saveCs, setCorrection } from './lib/cs.ts';

const [product, cmd, a1, a2] = process.argv.slice(2).filter((a, i, all) => !a.startsWith('--') && !['--by', '--version', '--category'].includes(all[i - 1]));
const fail = (msg: string): never => { console.error(msg); process.exit(1); };
const plats = (p: string[]) => p.map(platformName).join(' + ');
const USAGE = 'Usage: node scripts/cs.ts [due] | <product> show <platform> | keys <report> | template <report> | save <report> <draft.json> --by "<who>" | sheet | correct <report> <key> [--version <x.y.z|none|auto>] [--category <c|auto>] --by "<who>"';

try {
  if (!product || product === 'due') {
    const all = csStatus().filter(x => product !== 'due' || x.due);
    for (const x of all) console.log(x.kind === 'sheet'
      ? `${x.product} ${plats(x.platforms)} · suggestion sheet: ${x.read_at ? `read ${x.read_at.slice(0, 10)}, up to ${x.week ?? 'no week'}${x.due ? ' · over a week old: node scripts/cs.ts ' + x.product + ' sheet' : ''}` : `not read yet: node scripts/cs.ts ${x.product} sheet`}`
      : `${x.product} ${plats(x.platforms)} · ${x.id} (「${x.subject}」): ${x.week ? `newest ${x.week}, read ${x.read_at!.slice(0, 10)} by ${x.by}` : 'no reading yet'}${x.due ? (x.expected ? ` · ${x.expected} should be in by now` : ' · due') : ''}`);
    if (!all.length) console.log(product === 'due' ? 'No CS report is due yet and every suggestion sheet is under a week old.' : 'No product has CS reports set up (product.json › cs).');
    process.exit(0);
  }
  const cfg = csConfig(product);
  const reportOf = (id: string) => cfg.reports.find(r => r.id === id) ?? fail(`${product} has no report "${id ?? ''}". Its reports (product.json › cs › reports): ${cfg.reports.map(r => r.id).join(', ') || 'none'}`);
  if (cmd === 'show') { if (!a1) fail(USAGE); console.log(JSON.stringify(csView(product, a1), null, 2)); }   // no process.exit: a piped reader would get the output cut
  else if (cmd === 'keys') { const r = reportOf(a1); const keys = csKeys(product, r.id);
    console.log(keys.length ? keys.map(k => `${k.key}  ·  ${k.title}  ·  last ${k.last_week}${k.versions.length ? `  ·  ${k.versions.join(', ')}` : ''}`).join('\n') : `No issue saved yet for ${product} ${r.id}: every key is new.`); }
  else if (cmd === 'template') { const r = reportOf(a1);
    console.log(JSON.stringify({ week: '2026W50', period: { from: 'YYYY-MM-DD', to: 'YYYY-MM-DD' }, source: `<the report's title as sent, e.g. ${r.subject} …>`,
      totals: [{ platform: 'all', cs: 0, store: 0 }, ...r.platforms.map(p => ({ platform: p, cs: 0, store: 0 }))],
      items: [{ key: 'lower-case-words', title: { en: '', zh: '' }, summary: { en: '', zh: '' }, platform: `${r.platforms.join(' | ')} | all`, versions: ['16.9.0'], relation: 'introduced | affects',
        flagged: true, category: CATEGORIES.join(' | '), counts: { cs: 0, store: 0, customers: 0 }, before: { cs: 0 }, split: Object.fromEntries(r.platforms.map(p => [p, 0])), share: 0.0,
        said: TRENDS.join(' | '), cs_status: '', ebugs: [], fix: { version: '', with_users: false } }],
      note: { en: '', zh: '' } }, null, 2));
    console.log(`\n// ${r.id}: counts are ${r.unit}; platforms ${r.platforms.join(', ')}. Leave out every field the report does not give (only key, title, platform, versions, flagged, category and counts are needed).`); }
  else if (cmd === 'save') {
    const r = reportOf(a1); if (!a2) fail(USAGE);
    const draft = JSON.parse(readFileSync(a2, 'utf8'));
    if (draft.note && !String(draft.note.en ?? '').trim() && !String(draft.note.zh ?? '').trim()) delete draft.note;
    const reading = checkCs(draft, arg('by') ?? '', r);
    const n = saveCs(product, reading).filter(x => x.report === r.id).length, flagged = reading.items.filter(i => i.flagged), versioned = reading.items.filter(i => i.versions.length);
    console.log(`Saved ${product} ${r.id} ${reading.week} (${reading.period.from} → ${reading.period.to}): ${reading.items.length} concerns, ${flagged.length} raised by CS, ${versioned.length} tied to a version (${[...new Set(versioned.flatMap(i => i.versions))].join(', ') || 'none'}). ${n} ${n === 1 ? 'week' : 'weeks'} of this report kept on this computer.`);
  }
  else if (cmd === 'sheet') { const p = await refreshSuggestions(product); console.log(`Read the suggestion sheet of ${product}: ${p.rows.length} requests, weekly counts for ${p.weeks[0] ?? '-'} → ${p.weeks.at(-1) ?? '-'}.`); }
  else if (cmd === 'correct') { const r = reportOf(a1); if (!a2 || (arg('version') == null && arg('category') == null)) fail(USAGE);
    const all = setCorrection(product, r.id, a2, { version: arg('version'), category: arg('category') }, arg('by') ?? ''), c = all[r.id]?.[a2];
    console.log(c ? `${product} ${r.id} ${a2}: ${c.versions ? `version ${c.versions.join(', ') || 'none'}` : 'version as the report says'}, ${c.category ? `category ${c.category}` : 'category as the report says'} (library/${product}/cs-corrections.json).` : `${product} ${r.id} ${a2}: as the report says again.`); }
  else fail(USAGE);
} catch (e: any) { fail(e?.message ?? String(e)); }
