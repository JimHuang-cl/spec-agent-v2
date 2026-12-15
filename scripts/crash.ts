// Crash rates for the Dashboard's 「Crashes & known bugs」 tab (user, 2026-12-10). The figures come from iDelphiva,
// an MCP connector of the agent's session (not something a script can call): the agent reads them there and saves
// them here (the crash-rate skill). Kept on this computer only (lib/crash.ts).
// Usage: node scripts/crash.ts                                  every product and platform: its newest reading, or none
//        node scripts/crash.ts due                              those with no reading, or one older than a week
//        node scripts/crash.ts <product> <platform> show        the newest reading as the page shows it (JSON)
//        node scripts/crash.ts <product> <platform> template    the draft to fill in
//        node scripts/crash.ts <product> <platform> save <draft.json> --by "Claude"
import { readFileSync } from 'node:fs';
import { arg, platformName } from './lib/library.ts';
import { STALE_DAYS, checkCrash, crashStatus, crashView, saveCrash } from './lib/crash.ts';

const [product, platform, cmd, file] = process.argv.slice(2).filter((a, i, all) => !a.startsWith('--') && all[i - 1] !== '--by');
const fail = (msg: string): never => { console.error(msg); process.exit(1); };
const pct = (v: number) => `${v < 10 ? v.toFixed(2) : v.toFixed(1)}%`;

try {
  if (!product || product === 'due') {
    const all = crashStatus().filter(x => product !== 'due' || !x.reading || x.reading.stale);
    for (const x of all) {
      const r = x.reading;
      console.log(`${x.product} ${platformName(x.platform)}: ${!r ? 'no crash reading yet' : `${r.top ? `${r.top.version} ${pct(r.top.rate)}` : 'no rows'} · ${r.period.from} → ${r.period.to} · read ${r.read_at.slice(0, 10)} by ${r.by}${r.stale ? ` · over ${STALE_DAYS} days old` : ''}`}`);
    }
    if (product === 'due' && !all.length) console.log('Every crash reading is under a week old.');
    process.exit(0);
  }
  if (cmd === 'template') {
    console.log(JSON.stringify({ period: { from: 'YYYY-MM-DD', to: 'YYYY-MM-DD' }, source: 'iDelphiva · <database.table or GA4 property>',
      definition: { en: 'Crash rate = crashes ÷ sessions; a session is …, a crash is …', zh: '當機率 = 當機次數 ÷ 工作階段數；工作階段為…，當機為…' },
      rows: [{ version: '17.0.0', build: '', sessions: 0, crashes: 0, users: 0, affected_users: 0 }, { version: '16.9.0', rate: 0.0 }],
      app: { sessions: 0, crashes: 0, users: 0, affected_users: 0 },
      daily: [{ date: 'YYYY-MM-DD', sessions: 0, crashes: 0, users: 0, affected_users: 0 }],
      weekly: [{ week: '2026W49', sessions: 0, crashes: 0, users: 0, affected_users: 0 }],
      releases: [{ version: '17.0.0', launched: 'YYYY-MM-DD', days: [{ date: 'YYYY-MM-DD', sessions: 0, crashes: 0, users: 0, affected_users: 0 }] }, { version: '16.9.0', launched: 'YYYY-MM-DD', days: [] }],
      queries: [{ id: '<query_execution_id>', scanned_mb: 0 }], note: { en: '', zh: '' } }, null, 2));
    process.exit(0);
  }
  if (cmd === 'show') console.log(JSON.stringify(crashView(product, platform), null, 2));   // no process.exit: a piped reader would get the output cut
  else if (cmd === 'save') {
    if (!file) fail('Usage: node scripts/crash.ts <product> <platform> save <draft.json> --by "Claude"');
    const draft = JSON.parse(readFileSync(file, 'utf8'));
    // an empty note or definition in a filled-in template is no note
    for (const k of ['note', 'definition']) if (draft[k] && !String(draft[k].en ?? '').trim() && !String(draft[k].zh ?? '').trim()) delete draft[k];
    const reading = checkCrash(draft, arg('by') ?? '');
    const n = saveCrash(product, platform, reading).length, v = crashView(product, platform)!;
    console.log(`Saved the crash reading of ${product} ${platformName(platform)}, ${reading.period.from} → ${reading.period.to}: ${v.rows.map(r => `${r.version}${r.build ? ` (${r.build})` : ''} ${pct(r.rate)}`).join(', ')}. ${n} ${n === 1 ? 'reading' : 'readings'} kept on this computer. Dashboard: ?prod=${product}&plat=${platform}&tab=live`);
  }
  else fail('Usage: node scripts/crash.ts [due] | <product> <platform> show | template | save <draft.json> --by "<who>"');
} catch (e: any) { fail(e?.message ?? String(e)); }
