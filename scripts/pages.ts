// One server for the live pages of every table: `/` is the navigation page (choose a product, feature and platform; user,
// 2026-11-06) and each table has Cases (the review page), Progress (the run plan), Results (every run's cases with
// screenshots and reasons), Coverage and Design (the design check) under /<product>/<feature>/<platform>/<page>/, with a
// tab bar on top, so one command (and one address, also over the LAN) opens them all and they link to each other (a row
// on Cases opens …/coverage/#case=TC-012; a case on Coverage opens …/cases/#TC-012). A draft's pages are under
// /<product>/<feature>/<platform>/draft/<id>/<page>/.
// Usage: node scripts/pages.ts [--lan [--passcode <code>]] [--port 4386] [--idle <minutes, default 10; 30 on the hub>]
//        node scripts/pages.ts <product>/<feature> <ios|android|pc|mac> [--draft <id>] [--plan <RUN-PLAN.md>] [--plan-draft <id>] [--lan]
//   With a feature it prints that table's address (and old /cases/-style links go there); the server is the same one.
//   --draft       the draft to review (and to show on the coverage page); without it, the approved table
//   --plan        the run plan; default the newest runs/RUN-PLAN-*.md
//   --plan-draft  the draft whose phases.json the plan uses; default the newest draft that has one
// One server is enough: when one already runs, a second start prints the address and exits (a new --plan is handed over).
// Only what is open runs (user, 2026-11-06): the server itself holds no table. A page's process starts on its first
// visit and stops after IDLE_MS without a request (open pages wake it on their next look; a hidden tab does not look);
// at most MAX_LIVE run at once, the least recently used stops first. What the pages leave on disk is cleared by
// lib/housekeeping.ts at start and daily.
// No restart needed after changes: a change under scripts/ stops the running pages (they start again from the new code
// on the next request; a new run plan or draft is picked up then too); an open page whose own script changed (its
// template or the shared ones: pageCodes) shows the Reload button and reloads by itself once that disturbs nobody
// (cbFresh: back in view, or 30 s with no input; Cases and Design keep the button), the others only read their data again; a change
// under library/<product>/<feature>/ makes open pages ask whether what they show changed, and only then Progress, Results,
// Coverage and Design redraw in place (keeping filters, open items and scroll); Cases does too while nothing on it is
// unsaved (2026-12-21) and offers the Reload button otherwise (unsaved review edits are never lost). A change to this file or a lib file it imports starts this server again by
// itself (user, 2026-12-18; lib/supervise.ts): the first process only keeps the server running, the server ends with
// RESTART once no save or read is under way, and the next one takes over its port and run plans, so open
// pages find it again within seconds and nobody signs in again. Only lib/supervise.ts itself needs Ctrl+C and a new start.
// The Dashboard updates by itself too (user, 2026-12-18): it listens to the same stamps, asks /boards.json?v=<its
// version> (nothing comes back while the list is the same) and redraws in place, the row being read staying where it
// is; its lists are built once for every viewer and kept until a file they come from changes (boardsLists).
// Shared look: scripts/page-shared.css.tpl and page-shared.js.tpl (palette, Taipei times, the usage strip).
// Each page runs as its own server (review.ts, plan-page.ts --serve, results-page.ts --serve, coverage-page.ts --serve) on a loopback port,
// and this one forwards to it, adding the tab bar. --lan binds this server to 0.0.0.0, the children stay on 127.0.0.1;
// other computers enter a passcode first only when one is set (--passcode <code>; lib/passcode.ts). Review Save is only
// accepted from this computer.
import { spawn, spawnSync, type ChildProcess } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, realpathSync, statSync, watch } from 'node:fs';
import { createServer, request } from 'node:http';
import { networkInterfaces } from 'node:os';
import { join, relative, sep } from 'node:path';
import { createGzip, gzip } from 'node:zlib';
import { filedBugs, hasDraft, listBoards, newestPlan, openDrafts } from './lib/boards.ts';
import { addComment, allSummaries, askUpdate, deleteComment, markStep } from './lib/summary.ts';
import { trPending } from './lib/tr-info.ts';
import { housekeeping } from './lib/housekeeping.ts';
import { STATE_HOME } from './lib/legacy-names.ts';
import { LIBRARY, ROOT, PLATFORMS, PLATFORM_RE, arg, platformName, twinPlatform, assertIds, atDir, readManifest, tableDir } from './lib/library.ts';
import { isLocal } from './lib/local.ts';
import { readRegression, setRegression } from './lib/regression.ts';
import { setSkipped } from './lib/skipped.ts';
import { readRecords } from './lib/csv.ts';
import { atBugFigures, atLink as atLinkOf, atReading, refreshAt, refreshSuites, setAtSource, type AtResult, type AtTests } from './lib/at-results.ts';
import { className } from './lib/at-convert.ts';
import { refreshBugs } from './lib/ebug-status.ts';
import { linkedCodes } from './lib/closed-bugs.ts';
import { crashView } from './lib/crash.ts';
import { eclProduct, knownBugs, refreshKnownBugs, snapshotTargets, weekDue } from './lib/known-bugs.ts';
import { token as eclToken } from './lib/ebug-status.ts';
import { markHotfixes, qualityStore, qualityView, refreshQuality, setTag } from './lib/quality.ts';
import { csPlatforms, csStatus, csView, refreshSuggestions, setCorrection } from './lib/cs.ts';
import { markChecked, roadmapChecked, roadmapConfig, updateRoadmap } from './lib/roadmap.ts';
import { autoLinkAll } from './lib/roadmap-links.ts';
import { COOKIE, attempts, hasSession, passcodeMatches, safeNext, sessionOf } from './lib/passcode.ts';
import { THEME_JS, withShared } from './lib/page-shared.ts';
import { rulesData } from './lib/rules.ts';
import { SEAT } from './lib/settings.ts';
import { hubAddress, hubFolder, hubPort, hubSetting, hubSsh, isOwnAddress, kickPush, recentRuns } from './lib/hub.ts';
import { RESTART, SUPERVISED, carried, handOver, importClosure, standalone, supervise, supervised } from './lib/supervise.ts';

const MAX_LIVE = 12;
// The hub (user, 2026-12-11; lib/hub.ts): `--hub`, on the computer that marked itself with `hub.ts on` and from the
// hub's own folder (`hub.ts serve` starts it so), shares on the network (with the hub's passcode when one is set), takes the port of the
// committed address, follows origin/main by itself and saves nothing: it shows the files every computer sent.
// A plain start on the same computer stays that checkout's own server, on the next port.
// One start for both (user, 2026-12-17): `--hub` from a working checkout, or any start on a hub marked `--with-pages`,
// keeps this checkout's own server and starts the hub's beside it (`hub.ts serve`, stopped with this one).
const argv = process.argv.slice(2);
const sameDir = (a: string, b: string) => { try { return realpathSync(a) === realpathSync(b); } catch { return a === b; } };
const inHubFolder = sameDir(ROOT, hubFolder());
const withHub = !inHubFolder && hubSetting().on && (argv.includes('--hub') || !!hubSetting().withPages);
const hubMode = argv.includes('--hub') && inHubFolder ? hubSetting() : { on: false as const, passcode: undefined };
if (argv.includes('--hub') && !hubSetting().on) { console.error('--hub: this computer is not marked as the hub (node scripts/hub.ts on).'); process.exit(2); }
const lan = argv.includes('--lan') || hubMode.on;
// a page's process stops after this long without a request: 10 minutes, and 30 on the hub (2026-12-21), where the
// people looking come and go all day and each new start costs the next visitor about half a second
const IDLE_MS = Number(arg('idle') ?? (hubMode.on ? 30 : 10)) * 60_000;
const [cliFeature, cliPlatform] = argv.filter((a, i) => !a.startsWith('--') && !['--draft', '--plan', '--plan-draft', '--port', '--idle', '--passcode'].includes(argv[i - 1]));
if (cliFeature) assertIds(cliFeature, cliPlatform);

type Ref = { feature: string; platform: string; draft?: string };
const script = (name: string) => join(import.meta.dirname, name);
const base = (r: Ref) => `/${r.feature}/${r.platform}${r.draft ? `/draft/${r.draft}` : ''}`;
// a run plan other than the newest, named on a command line
const plans = new Map<string, { md?: string; draft?: string }>();
const planOf = (r: Ref) => { const auto = newestPlan(r.feature, r.platform), o = plans.get(`${r.feature}|${r.platform}`); return { md: o?.md ?? auto.md, draft: o?.draft ?? auto.draft }; };
if (cliFeature && (arg('plan') || arg('plan-draft'))) plans.set(`${cliFeature}|${cliPlatform}`, { md: arg('plan'), draft: arg('plan-draft') });
// what the server before this one handed over when it ended for new code (lib/supervise.ts): a plan handed to it later wins
type Carry = { port: number; plans: [string, { md?: string; draft?: string }][] };
const carry = carried<Carry>();
for (const [k, v] of carry.plans ?? []) plans.set(k, v);
const cli: Ref | null = cliFeature ? { feature: cliFeature, platform: cliPlatform, draft: arg('draft') } : null;
if (cli?.draft && !hasDraft(cli.feature, cli.platform, cli.draft)) throw new Error(`No draft ${cli.draft} for ${cli.feature} / ${cli.platform}.`);

// The first process of a start only keeps the server running (lib/supervise.ts): it starts this script again as the
// server, and again whenever that one ends for new code. The hub's pages started beside a checkout's (withHub) belong
// to it, so they stay up while this checkout's server is replaced.
if (!supervised() && !standalone()) {
  let hub: ChildProcess | undefined;
  supervise({ args: [script('pages.ts'), ...argv],
    // the hub's own server does the pulling: when it cannot start, pull here so a fix on main still arrives
    onFail: hubMode.on ? () => { spawnSync(process.execPath, [script('hub.ts'), 'pull', '--quiet'], { stdio: 'inherit', timeout: 150_000 }); } : undefined,
    onServing: withHub ? () => {
      hub = spawn(process.execPath, [script('hub.ts'), 'serve'], { stdio: 'inherit', env: { ...process.env, [SUPERVISED]: '' } });
      hub.on('exit', code => { hub = undefined; if (code) console.log(`Hub: its pages stopped (code ${code}); this checkout's pages go on. Start them again: node scripts/hub.ts serve`); });
      hub.on('error', e => console.log(`Hub: its pages were not started (${e.message}).`));
    } : undefined,
    onEnd: () => { try { hub?.kill('SIGTERM'); } catch {} } });
  await new Promise(() => {});
}

type Def = { id: string; path: string; label: string; zh: string; draft?: boolean; argv: (r: Ref) => string[] | null; why?: string };
const withDraft = (r: Ref) => r.draft ? ['--draft', r.draft] : [];
const defs: Def[] = [
  { id: 'review', path: 'cases', label: 'Cases', zh: '案例', draft: true, argv: r => [script('review.ts'), r.feature, r.platform, ...withDraft(r), '--port', '4487'] },
  { id: 'plan', path: 'progress', label: 'Progress', zh: '進度',
    argv: r => { const p = planOf(r); return p.md && p.draft ? [script('plan-page.ts'), r.feature, r.platform, p.draft, p.md, '--serve', '4490'] : null; },
    why: `No run plan: needs a runs/RUN-PLAN-*.md and a draft with phases.json (or --plan and --plan-draft).` },
  { id: 'results', path: 'results', label: 'Results', zh: '結果', argv: r => [script('results-page.ts'), r.feature, r.platform, '--serve', '4492'] },
  { id: 'coverage', path: 'coverage', label: 'Coverage', zh: '覆蓋率', draft: true, argv: r => [script('coverage-page.ts'), r.feature, r.platform, ...withDraft(r), '--serve', '4491'] },
  // the design check (figma skill, references/conformance.md): Figma screens against the app's captures
  { id: 'design', path: 'design', label: 'Design', zh: '設計比對', argv: r => [script('design-page.ts'), r.feature, r.platform, '--serve', '4493'] },
];
// read on every page view: an approved table's version moves on while this server keeps running
const reviewOf = (r: Ref) => r.draft ? ` · draft ${r.draft}` : ` · v${readManifest(r.feature, r.platform)?.version ?? '?'}`;

// A running page. Pages that do not show a draft are the same process for a table and its drafts.
type Child = { key: string; def: Def; ref: Ref; port?: number; proc?: ChildProcess; error?: string; starting?: Promise<void>; used: number };
const children = new Map<string, Child>();
const childOf = (def: Def, ref: Ref) => {
  const key = `${def.id}|${ref.feature}|${ref.platform}|${def.draft ? ref.draft ?? '' : ''}`;
  let c = children.get(key);
  if (!c) children.set(key, c = { key, def, ref: def.draft ? ref : { feature: ref.feature, platform: ref.platform }, used: 0 });
  return c;
};
const live = () => [...children.values()].filter(c => c.proc);
const stopChild = (c: Child) => { const p = c.proc; c.proc = undefined; c.port = undefined; p?.kill(); };

// start a child and read its address from the line it prints (it takes the next free port when one is busy)
function start(c: Child) {
  const args = c.def.argv(c.ref);
  c.error = undefined;
  if (!args) { c.error = c.def.why; return Promise.resolve(); }
  const others = live().sort((a, b) => a.used - b.used);
  while (others.length >= MAX_LIVE) stopChild(others.shift()!);
  return new Promise<void>(done => {
    const proc = spawn(process.execPath, args, { stdio: ['ignore', 'pipe', 'pipe'] });
    c.proc = proc;
    let err = '', out = '';
    // the address line can arrive split over two reads (Windows pipes): read it from what has come so far
    proc.stdout!.on('data', b => { if (c.port) return; out += b; const m = out.match(/http:\/\/127\.0\.0\.1:(\d+)\//); if (m && c.proc === proc) { c.port = +m[1]; out = ''; done(); } });
    proc.stderr!.on('data', b => { err += b; process.stderr.write(`[${c.key}] ${b}`); });
    // stopped on purpose (idle, code change) or replaced: nothing to report, the next request starts it again
    proc.on('exit', code => { if (c.proc !== proc) { done(); return; } c.proc = undefined; const was = c.port; c.port = undefined; c.error = `${c.def.label} ${was ? 'stopped' : 'did not start'} (exit ${code}): ${err.split('\n').map(l => l.trim()).find(l => /^(?:Uncaught )?\w*Error\b/.test(l)) ?? err.trim().split('\n').slice(-3).join(' ')}`; done(); });
  });
}
// a start stopped on purpose before it was up (a scripts change, the oldest of too many) leaves no port and no error:
// start it again once, so the visit that asked for it still gets its page instead of 「Not available.」
const ensure = (c: Child) => { c.used = Date.now(); return c.port ? Promise.resolve() : c.starting ??= (async () => {
  c.error = undefined;
  for (let i = 0; i < 2 && !c.port && !c.error; i++) await start(c);
})().finally(() => { c.starting = undefined; }); };
setInterval(() => { const now = Date.now(); for (const c of live()) if (now - c.used > IDLE_MS) { console.log(`idle: stopped ${c.key}`); stopChild(c); } }, Math.min(60_000, IDLE_MS / 2)).unref();
const stop = () => { for (const c of live()) stopChild(c); };

// what answers on a port: nothing (null), a spec agent v2 server (its /__hub reply) or something else ({})
const hubAt = (port: number, query = '') => new Promise<any>(ok => {
  const r = request({ host: '127.0.0.1', port, path: `/__hub${query}`, timeout: 800 }, up => { let s = ''; up.on('data', x => s += x); up.on('end', () => { try { ok(JSON.parse(s)); } catch { ok({}); } }); });
  r.on('error', () => ok(null)); r.on('timeout', () => { r.destroy(); ok({}); }); r.end();
});
const lanLines = (port: number) => Object.entries(networkInterfaces()).flatMap(([name, ifs]) => (ifs ?? [])
  // one address per network this computer is on (Wi-Fi and Ethernet are often different subnets): the other computer
  // opens the one on its own network; a self-assigned 169.254 address is no network
  .filter(i => i.family === 'IPv4' && !i.internal && !i.address.startsWith('169.254.'))
  .map(i => `  LAN: http://${i.address}:${port}/`.padEnd(36) + ` (${name}, for computers on ${i.cidr ?? i.address})`));
const FIRST_PORT = 4386, LAST_PORT = 4396;
let port = Number(arg('port') ?? carry.port ?? FIRST_PORT);
if (!arg('port') && !carry.port) {
  const ports = Array.from({ length: LAST_PORT - FIRST_PORT + 1 }, (_, i) => FIRST_PORT + i);
  const seen = await Promise.all(ports.map(async p => ({ p, hub: await hubAt(p) })));
  // a server already running here takes over: it is told the run plan, and this start ends
  const found = seen.find(x => (x.hub?.spec_agent_v2 || x.hub?.casebook) && (x.hub.lan || !lan) && !!x.hub.hub_computer === hubMode.on && (x.hub.root ?? ROOT) === ROOT);   // another checkout's server (the hub's folder) is not this one
  if (found) {
    if (cli && (arg('plan') || arg('plan-draft'))) await hubAt(found.p, `?${new URLSearchParams({ feature: cli.feature, platform: cli.platform, plan: arg('plan') ?? '', planDraft: arg('plan-draft') ?? '' })}`);
    console.log(`Spec Agent v2 pages are already running: http://127.0.0.1:${found.p}${cli ? `${base(cli)}/cases/` : '/'}`);
    if (found.hub.lan) { for (const l of lanLines(found.p)) console.log(l); if (found.hub.passcode) console.log(`  Passcode for other computers: ${found.hub.passcode}`); }
    if (arg('passcode') && arg('passcode') !== found.hub.passcode) console.log('  --passcode ignored: the running server keeps its own. Stop it and start again to change it.');
    process.exit(0);
  }
  // the first port nothing answers on: listening alone is not enough, macOS lets 127.0.0.1:<port> sit beside a --lan
  // server's 0.0.0.0:<port> and take this computer's requests from it
  // a working checkout's server leaves the hub's port to the hub
  port = seen.find(x => !x.hub && !(hubSetting().on && !hubMode.on && x.p === hubPort()))?.p ?? port;
  // the hub listens where hub.json says, or the other computers' links to it break
  const want = hubMode.on ? hubPort() ?? FIRST_PORT : port;
  if (want !== port) { if (await hubAt(want)) console.log(`Hub: port ${want} of the committed address is taken by another program; listening on ${port} instead, so ${hubAddress()} will not reach these pages.`); else port = want; }
}
if (arg('passcode') && !lan) console.log('--passcode only applies with --lan: this server is for this computer alone.');
// No passcode unless one is chosen (user, 2026-12-22): --passcode <code>, or on the hub `hub.ts on --passcode <code>`.
const passcode = lan ? arg('passcode') ?? (hubMode.on ? hubMode.passcode : undefined) ?? null : null, session = passcode ? sessionOf(passcode) : '', tries = attempts();
const clean = () => { const { files, bytes } = housekeeping(); if (files) console.log(`Cleared ${files} old page files (${Math.round(bytes / 1e6)} MB).`); };
clean(); setInterval(clean, 24 * 3_600_000).unref();
// The Kanban roadmap is read again by itself (user, 2026-12-02): every product with product.json › roadmap, when its
// last read here is 6 hours old (1 hour after a failed read), checked every 30 minutes; GM dates, items and features'
// versions then follow the sheet without anyone running scripts/roadmap.ts. A change to the files reaches open pages
// like any library change.
let roadmapBusy = false;
const roadmaps = async () => {
  if (roadmapBusy) return; roadmapBusy = true;
  try {
    const seen = roadmapChecked(), products = (() => { try { return readdirSync(LIBRARY, { withFileTypes: true }).filter(d => d.isDirectory() && roadmapConfig(d.name)).map(d => d.name); } catch { return []; } })();
    for (const p of products) {
      const last = seen[p], wait = last?.error ? 3_600_000 : 6 * 3_600_000;
      if (last && Date.now() - Date.parse(last.at) < wait) continue;
      try {
        const r = await updateRoadmap(p); markChecked(p);
        for (const l of autoLinkAll(p)) console.log(`Roadmap ${p}: ${l.feature} ${l.platform} linked to ${l.version}`);
        const moved = r.features.filter(f => f.to).map(f => `${f.feature} ${f.platform} → ${f.to}`);
        if (r.changed || r.features.length) console.log(`Roadmap ${p}: ${[r.changed ? 'releases updated' : '', ...r.added.map(x => `+ ${x}`), ...r.moved, ...moved].filter(Boolean).join('; ')}`);
      } catch (e) { markChecked(p, String((e as Error).message)); console.log(`Roadmap ${p}: not read (${(e as Error).message})`); }
    }
  } finally { roadmapBusy = false; }
};
setTimeout(roadmaps, 5_000).unref(); setInterval(roadmaps, 30 * 60_000).unref();
// The hub follows origin/main (lib/hub.ts › pullOnce: fast-forward only, never a merge or a discard), every 5 minutes,
// in its own process so a slow fetch holds no page up. Pulled files reach open pages like any other change; only a
// new pages.ts, lib/boards.ts or lib/hub.ts needs this server started again, and the log says so.
let pulling = false;
const followMain = () => {
  if (pulling) return; pulling = true;
  const p = spawn(process.execPath, [script('hub.ts'), 'pull', '--quiet'], { stdio: ['ignore', 'pipe', 'pipe'] });
  let out = ''; p.stdout.on('data', x => out += x); p.stderr.on('data', x => out += x);
  p.on('close', () => {
    pulling = false; if (out.trim()) console.log(out.trim());
    // its own code changed: it starts again by itself (restart, below); the watch on scripts/ sees the same files
    if (/the pages server itself changed/.test(out) && supervised()) { restart('a pull changed the server\'s own code'); return; }
    // then what the other computers removed or read (lib/hub.ts › tidy, mergeState)
    const t = spawn(process.execPath, [script('hub.ts'), 'tidy', '--quiet'], { stdio: ['ignore', 'pipe', 'pipe'] });
    let said = ''; t.stdout.on('data', x => said += x); t.on('close', () => { if (said.trim()) console.log(said.trim()); }); t.on('error', () => {});
  });
  p.on('error', e => { pulling = false; console.log(`Hub: pull not run (${e.message})`); });
};
if (hubMode.on) { setTimeout(followMain, 15_000).unref(); setInterval(followMain, 5 * 60_000).unref(); }
// A working checkout sends its files to the hub while its pages are open (user, 2026-12-17; lib/hub.ts › TIERS): every
// 10 minutes the small files of each feature with a run that recorded something since, every hour the small files of
// everything. Each push is its own process and a second one waits its turn; with no hub named nothing is asked.
if (!hubMode.on && !inHubFolder && hubAddress() && (hubSetting().on || hubSsh())) {
  const sendRunning = () => { for (const f of new Set(recentRuns(ROOT, ['library/'], 10 * 60_000).map(r => r.split('/').slice(1, 3).join('/')))) kickPush({ scope: f, tier: 'light', gapMs: 5 * 60_000 }); };
  setInterval(sendRunning, 10 * 60_000).unref();
  setTimeout(() => kickPush({ tier: 'light', gapMs: 50 * 60_000 }), 60_000).unref(); setInterval(() => kickPush({ tier: 'light', gapMs: 50 * 60_000 }), 60 * 60_000).unref();
}
// The Dashboard's reload button beside the Kanban link (user, 2026-12-03): read one product's sheet now, from any
// computer that reached the page (the sheet is read without a sign-in); a second click joins the read under way.
const roadmapReading = new Map<string, Promise<unknown>>();
async function reloadRoadmap(req: import('node:http').IncomingMessage, res: import('node:http').ServerResponse) {
  const json = (status: number, body: unknown) => { res.writeHead(status, { 'content-type': 'application/json', 'cache-control': 'no-store' }); res.end(JSON.stringify(body)); };
  let raw = ''; for await (const c of req) { raw += c; if (raw.length > 1024) break; }
  try {
    const product = String(JSON.parse(raw).product ?? '');
    if (!/^[a-z0-9-]+$/.test(product) || !roadmapConfig(product)) { json(400, { error: `No Kanban roadmap for ${product}` }); return; }
    let run = roadmapReading.get(product);
    if (!run) {
      run = updateRoadmap(product).then(r => { markChecked(product); autoLinkAll(product); return r; }, e => { markChecked(product, String((e as Error).message)); throw e; })
        .finally(() => roadmapReading.delete(product));
      roadmapReading.set(product, run);
    }
    try { await run; } catch (e) { json(502, { ...boardsData(isLocal(req.socket.remoteAddress)), error: (e as Error).message }); return; }
    json(200, boardsData(isLocal(req.socket.remoteAddress)));
  } catch (e: any) { json(400, { error: e?.message ?? String(e) }); }
}

// Live updates (user, 2026-10-29; in place, 2026-11-05). `stamp` changes whenever what a page shows may have changed
// (a file under the feature), `codeStamp` when the scripts did (the pages restarted). They are pushed to the tab bar
// over /__events (one open tab holds the connection and passes them on, so tabs do not use up the browser's six
// connections to this address; where it cannot, e.g. over --lan, the tab bar polls /__stamp every 3 s); on a new stamp
// it asks /<page>/__check whether its page changed (below) and redraws or offers Reload only if so.
// The Dashboard listens too (user, 2026-12-18): `dash` moves with anything its lists are built from (the library, the
// repo's at/ folder, and the readings kept in the state folder: eBug statuses, AT results, TR versions, To do
// summaries), `crash` and `quality` with what its last two tabs fetch on their own.
const started = Date.now(), touched = new Map<string, number>();
let codeStamp = started, dashStamp = started, crashStamp = started, qualityStamp = started;
const stampOf = (feature: string) => touched.get(feature) ?? started;
const listeners = new Set<import('node:http').ServerResponse>();
// `pages` says which page script each kind of page runs (pageCodes, below): a page reloads only when its own moved
// (user, 2026-12-18), not for every scripts change or server restart, after which it only reads its data again.
const stamps = () => JSON.stringify({ code: codeStamp, dash: dashStamp, crash: crashStamp, quality: qualityStamp, pages: pageCodes(), stamps: Object.fromEntries(touched) });
const tell = () => { for (const r of listeners) r.write(`data: ${stamps()}\n\n`); };
setInterval(() => { for (const r of listeners) r.write(': ping\n\n'); }, 30_000).unref();
// Windows (user, 2026-11-09: pages needed a second visit, or backing out and entering again): fs.watch there also fires
// when a file is only read (its last-access time), so a page starting up and reading its own scripts looked like a code
// change and was stopped mid-start, and open pages were told to reload; it also names paths with \. So a name counts
// only when its file was written since this server last saw it (modified or created time moved past the last one
// seen, or past the start), or was removed, and paths are given with /.
const seenAt = new Map<string, number>();
const written = (dir: string) => (name: string) => {
  // creation time too: a file copied in with its old date kept (rsync -a, unzip, cp -p) is new here all the same
  const p = join(dir, name); let m = -1;
  try { const st = statSync(p); m = Math.max(st.mtimeMs, st.birthtimeMs || 0); } catch { /* removed */ }
  const was = seenAt.get(p) ?? started; seenAt.set(p, m);
  return m === -1 ? was !== -1 : m > was;
};
const debounce = (ms: number, dir: string, f: (names: string[]) => void) => { let t: NodeJS.Timeout | undefined, names: string[] = [];
  return (_: string, name: string | Buffer | null) => { if (name) names.push(String(name)); clearTimeout(t); t = setTimeout(() => {
    const n = [...new Set(names)]; names = [];
    const real = n.filter(written(dir)).map(x => x.split(sep).join('/'));
    if (real.length) f(real);
  }, ms); }; };
// This server's own code: the script and every lib file it imports are held in memory, so a change to one of them
// needs a new process (user, 2026-12-18: the list said 2 files and the hub restarted for 3, of the 32 it holds).
const ownFiles = new Set([...importClosure(script('pages.ts'))].map(f => relative(import.meta.dirname, f).split(sep).join('/')));
// End for new code, to be started again by the supervisor, once nothing would be cut off: a Save or another change
// being written (any request but a GET), a roadmap or eCL read, a pull. After 2 minutes it goes anyway.
let writes = 0, restarting = false;
const busyNow = () => writes > 0 || roadmapBusy || snapshotting || pulling;
function restart(why: string) {
  if (restarting) return; restarting = true;
  console.log(`${why}: starting the pages server again with the new code${busyNow() ? ', once the save or read under way is done' : ''}.`);
  const from = Date.now();
  const go = () => { if (busyNow() && Date.now() - from < 120_000) { setTimeout(go, 500); return; } stop(); process.exit(RESTART); };
  setTimeout(go, 300);   // a pull or a checkout writes its files one after the other
}
watch(import.meta.dirname, { recursive: true }, debounce(400, import.meta.dirname, names => {
  const mine = names.filter(n => ownFiles.has(n));
  if (mine.length && !supervised()) { console.log(`${mine[0]} changed: Ctrl+C and start it again to use the new version.`); if (mine.length === names.length) return; }
  console.log(`scripts changed (${[...new Set(names)].slice(0, 3).join(', ')}): stopping the running pages, they start again when asked for`);
  stop(); pageCodesKept = null;
  codeStamp = Date.now(); tell();
  if (mine.length && supervised()) restart(`${mine.slice(0, 3).join(', ')} changed`);
}));
// One watch on the whole library, whichever tables are open. tokens.jsonl is topped up by the Progress page's own
// builds: Progress re-checks every 10 s anyway, and counting it here would make every page re-check after each of them
if (existsSync(LIBRARY)) watch(LIBRARY, { recursive: true }, debounce(1500, LIBRARY, names => {
  const real = names.filter(n => !n.endsWith('tokens.jsonl') && !n.endsWith('.DS_Store'));
  const features = new Set(real.map(n => n.split('/').slice(0, 2).join('/')).filter(f => f.includes('/') && !f.endsWith('/knowledge')));
  if (!features.size) return;
  const now = Date.now(); dashStamp = now;
  // a product's own files (releases.json, the escaped bugs' tags, skipped.json) are read by the last two tabs as well
  if (real.some(n => n.split('/').length === 2)) crashStamp = qualityStamp = now;
  for (const f of features) touched.set(f, now);
  // a new run plan or draft: Progress starts again from it when it is next asked for
  for (const c of live()) if (c.def.id === 'plan' && features.has(c.ref.feature) && c.def.argv(c.ref)?.join(' ') !== c.proc?.spawnargs.slice(1).join(' ')) { console.log(`run plan changed for ${c.ref.feature} / ${c.ref.platform}`); stopChild(c); }
  tell();
}));
// The Cases page's template is outside scripts/ (templates/table.html, read on every view): a change to it is new
// page script for the open Cases pages, and was seen by nothing before 2026-12-21.
const TEMPLATES = join(ROOT, 'templates');
if (existsSync(TEMPLATES)) watch(TEMPLATES, { recursive: true }, debounce(400, TEMPLATES, () => { pageCodesKept = null; codeStamp = Date.now(); tell(); }));
// The AT conversions (at/<platform>/<product>/<feature>/) and the readings kept on this computer were watched by
// nothing (user, 2026-12-18): a new conversion, a Refresh's statuses, a summary an agent wrote or a crash reading
// showed only after a reload. Of the state folder only the files the pages show count: it also holds logs and builds.
const AT_ROOT = join(ROOT, 'at');
if (existsSync(AT_ROOT)) watch(AT_ROOT, { recursive: true }, debounce(1500, AT_ROOT, names => {
  const now = Date.now(); dashStamp = now;
  for (const n of names) { const [, product, feature] = n.split('/'); if (product && feature) touched.set(`${product}/${feature}`, now); }
  tell();
}));
const STATE_SHOWN = /^(?:(ebug-status|at-results|tr-cache|roadmap-checked)\.json|(summary)\/|(crash|known-bugs)\/|(quality|cs)\/)/;
if (existsSync(STATE_HOME)) watch(STATE_HOME, { recursive: true }, (() => {
  const seen = debounce(1500, STATE_HOME, names => {
    const now = Date.now(); let any = false;
    for (const n of names) { const m = STATE_SHOWN.exec(n); if (!m) continue; any = true;
      if (m[1] || m[2]) dashStamp = now; if (m[3]) crashStamp = now; if (m[4]) qualityStamp = now;
      if (m[1] === 'ebug-status') crashStamp = qualityStamp = now;
      // the customer-support readings (lib/cs.ts) are on Released versions and say which platforms the Dashboard lists
      if (m[4] === 'cs') dashStamp = now; }
    if (any) tell();
  });
  // a log line or a pid file is not worth a look at the disk
  return (ev: string, name: string | Buffer | null) => { if (name && STATE_SHOWN.test(String(name).split(sep).join('/'))) seen(ev, name); };
})());
process.on('exit', stop);
for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP'] as const) process.once(s, () => process.exit(0));

// The tab bar goes in right after <body>; window.SPEC_AGENT_V2 tells each page where the others are, so they can link, and
// which language to show. The bar is the same on every page and holds the one language switch (user, 2026-10-28):
// the choice is kept per browser (localStorage spec-agent-v2-lang) and sent to the page as a `spec-agent-v2-lang` event, so the
// pages drop their own switches when served here (their static .html files keep them).
const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
const tx = (en: string, zh: string) => `<span data-en="${esc(en)}" data-zh="${esc(zh)}">${esc(en)}</span>`;
const tabName = (d: Def, r: Ref) => d.id === 'review' ? tx(`${d.label}${reviewOf(r)}`, `${d.zh}${reviewOf(r).replace('draft', '草稿')}`) : tx(d.label, d.zh);
// a tab is a link unless the page cannot open: no run plan yet, or it failed the last time it was started
// (a "no run plan" error left from an earlier visit no longer counts once the plan is there)
const problem = (d: Def, r: Ref) => (d.id === 'plan' && !d.argv(r) ? d.why : undefined) ?? (({ proc, error }) => proc || error === d.why ? undefined : error)(childOf(d, r));
// one tab of the bar: a link, or a greyed-out name when the page cannot open (data-cb-tab: the bar swaps it when that
// changes; not data-t, which the pages use for their own translations)
const tabHtml = (d: Def, r: Ref, current: string) => { const why = problem(d, r); return why
  ? `<span class="off" data-cb-tab="${d.id}" title="${esc(why)}">${tabName(d, r)}</span>`
  : `<a data-cb-tab="${d.id}" href="${base(r)}/${d.path}/"${d.id === current ? ' aria-current="page"' : ''}>${tabName(d, r)}</a>`; };
// the same page on another platform's table: its draft of the same id if it has one, else the approved table, else its newest draft
const otherPlatform = (r: Ref, path: string, p: string) => {
  const draft = r.draft && hasDraft(r.feature, p, r.draft) ? r.draft : readManifest(r.feature, p) ? undefined : openDrafts(r.feature, p).at(-1);
  return draft || readManifest(r.feature, p) ? `${base({ ...r, platform: p, draft })}/${path}/` : ''; };
// iOS | Android (or PC | Mac) beside the language switch, the table's platform lit like the language (user, 2026-11-06):
// the table's own pair always, the other pair only where this feature has a table on it (2026-12-02)
const platformSwitch = (r: Ref, path: string) => {
  const shown = PLATFORMS.filter(p => p === r.platform || p === twinPlatform(r.platform) || otherPlatform(r, path, p));
  return `<span class="cb-lang cb-pf" role="group" aria-label="Platform">${shown.map(p => { const other = p === r.platform ? '' : otherPlatform(r, path, p);
    return p === r.platform ? `<span aria-current="true">${platformName(p)}</span>` : other ? `<a href="${other}">${platformName(p)}</a>` : `<span class="no" title="${esc(`No ${platformName(p)} table`)}">${platformName(p)}</span>`; }).join('')}</span>`; };
const barCss = `<style>
.cb-tabs{display:flex;flex-wrap:wrap;align-items:center;gap:4px 6px;padding:6px 12px;background:#1d2733;color:#c9d3dd;font:500 var(--fs-sm, 13px)/1.4 system-ui,-apple-system,"Segoe UI","PingFang TC",sans-serif;border-bottom:1px solid #2f3b4a;box-sizing:border-box}
.cb-tabs b{font-weight:650;color:#fff}
.cb-tabs .cb-home::before{content:"‹ "}
.cb-tabs .cb-pf a,.cb-tabs .cb-pf span{font-size:var(--fs-xs, 12px);font-weight:600;line-height:1;padding:5px 10px;border-radius:0;color:#c9d3dd}
.cb-tabs .cb-pf a:hover{background:#2c3a4a;color:#fff}
.cb-tabs .cb-pf [aria-current]{background:#3d6fd9;color:#fff}
.cb-tabs .cb-pf .no{opacity:.45;cursor:not-allowed}
.cb-tabs .cb-sep{width:1px;height:18px;background:#3a4a5c;margin:0 6px}
.cb-tabs a,.cb-tabs span.off{padding:4px 12px;border-radius:var(--r-md, 6px);color:#c9d3dd;text-decoration:none}
.cb-tabs a:hover{background:#2c3a4a;color:#fff}
.cb-tabs a[aria-current="page"]{background:#3d6fd9;color:#fff}
.cb-tabs span.off{opacity:.45;cursor:not-allowed}
.cb-tabs a.cb-new{box-shadow:inset 0 0 0 2px #e0a526;color:#fff}
.cb-tabs .cb-note{margin-left:auto;font-size:var(--fs-xs, 12px);opacity:.7}
.cb-tabs .cb-lang{display:inline-flex;border:1px solid #3a4a5c;border-radius:var(--r-md, 6px);overflow:hidden;margin-left:8px}
.cb-tabs .cb-lang button{font-family:inherit;font-size:var(--fs-xs, 12px);font-weight:600;line-height:1;border:0;background:transparent;color:#c9d3dd;padding:5px 10px;cursor:pointer}
.cb-tabs .cb-lang button[aria-pressed="true"]{background:#3d6fd9;color:#fff}
.cb-tabs .cb-upd{font:inherit;font-size:var(--fs-xs, 12px);font-weight:600;border:0;border-radius:var(--r-md, 6px);background:#e0a526;color:#1d2733;padding:4px 10px;cursor:pointer;margin-left:8px}
.cb-tabs .cb-upd[hidden]{display:none}
@media print{.cb-tabs{display:none}}
</style>`;
// Two pieces of page script the tab bar and the Dashboard share.
// QUIET_JS: cbQuiet(f) runs f with every innerHTML write turned into a patch of only the nodes that differ, so a
// redraw in the background keeps scroll, focus, selection, open menus and loaded images (SVG is drawn as before).
// cbKeep(draw, rows) is a redraw nobody asked for (the files changed, a run recorded a result), which must not move
// what is being read (user, 2026-12-18): draw runs inside cbQuiet, the first of `rows` in view is put back where it
// was when rows came or went above it, and every <details> stays as the reader left it. Rows are known by their id,
// else by the first link they hold, else by their text; where the rows scroll inside a box of their own (the Cases
// table), that box is the one put back. An open hover menu is being chosen from: it waits for the choice.
const QUIET_JS = `const cbQuiet=(()=>{const H=Object.getOwnPropertyDescriptor(Element.prototype,'innerHTML'),XH='http://www.w3.org/1999/xhtml';
const same=(o,m)=>o.nodeType===m.nodeType&&(o.nodeType!==1||o.tagName===m.tagName&&o.id===m.id);
const sync=(a,b)=>{let i=0;for(const m of [...b.childNodes]){const o=a.childNodes[i];
  if(!o)a.appendChild(m);else if(same(o,m))patch(o,m);
  else{const k=m.nodeType===1&&m.id?[...a.children].find(x=>x.id===m.id&&x.tagName===m.tagName):null;if(k){a.insertBefore(k,o);patch(k,m)}else a.insertBefore(m,o)}
  i++}while(a.childNodes.length>i)a.lastChild.remove()};
const patch=(o,m)=>{if(o.nodeType!==1){if(o.nodeValue!==m.nodeValue)o.nodeValue=m.nodeValue;return}
  if(o.isEqualNode(m))return;
  for(const x of m.attributes)if(o.getAttribute(x.name)!==x.value)o.setAttribute(x.name,x.value);
  for(const x of [...o.attributes])if(!m.hasAttribute(x.name))o.removeAttribute(x.name);
  const tg=o.tagName;if((tg==='INPUT'||tg==='TEXTAREA')&&o===document.activeElement)return;
  if(tg==='INPUT'){if(o.type==='checkbox'||o.type==='radio')o.checked=m.hasAttribute('checked');else o.value=m.getAttribute('value')??'';return}
  sync(o,m);if(tg==='TEXTAREA')o.value=m.textContent;
  if(tg==='SELECT'){const k=[...o.options].findIndex(x=>x.hasAttribute('selected'));o.selectedIndex=k<0?0:k}};
const morph=(el,h)=>{const t=document.createElement('template');H.set.call(t,h);sync(el,t.content)};
return f=>{Object.defineProperty(Element.prototype,'innerHTML',{configurable:true,get:H.get,set(h){if(this.isConnected&&this.namespaceURI===XH&&this.tagName!=='TEMPLATE')morph(this,String(h));else H.set.call(this,h)}});
  try{return f()}finally{Object.defineProperty(Element.prototype,'innerHTML',H)}}})();
const cbKeep=(draw,rows)=>{if(document.querySelector('.cb-hm')?.getClientRects().length){setTimeout(()=>cbKeep(draw,rows),2000);return}
  const key=e=>e.id?'#'+e.id:e.dataset.k||e.dataset.st||e.querySelector('a[href]')?.getAttribute('href')||(/^(TR|LI|DETAILS)$/.test(e.tagName)?e.tagName+':'+(e.tagName==='DETAILS'?e.querySelector('summary>span')||e.querySelector('summary')||e:e).textContent.trim().slice(0,80):''),all=()=>[...document.querySelectorAll(rows)];
  let box=all()[0]?.parentElement;for(;box&&box!==document.body&&box!==document.documentElement;box=box.parentElement){const o=getComputedStyle(box).overflowY;if((o==='auto'||o==='scroll')&&box.scrollTop>0)break}
  if(box===document.body||box===document.documentElement)box=null;
  const top=box?box.getBoundingClientRect().top:Math.max(0,document.querySelector('.cb-tabs')?.getBoundingClientRect().bottom??0),first=box||scrollY>0?all().find(e=>key(e)&&e.getBoundingClientRect().top>=top):null,k=first&&key(first),y=first?.getBoundingClientRect().top;
  const open=new Map([...document.querySelectorAll('details')].map(d=>[key(d),d.open])),root=document.documentElement,was=root.style.overflowAnchor;root.style.overflowAnchor='none';
  try{cbQuiet(draw);for(const d of document.querySelectorAll('details')){const o=open.get(key(d));if(key(d)&&o!==undefined&&d.open!==o)d.open=o}
    const now=k&&(first.isConnected&&key(first)===k?first:all().find(e=>key(e)===k));if(now){const d=now.getBoundingClientRect().top-y;if(Math.abs(d)>=1){if(box)box.scrollTop+=d;else scrollBy(0,d)}}}
  finally{root.style.overflowAnchor=was}};`;
// LIVE_JS: cbLive(got) calls got with each set of stamps the server sends. One tab per browser holds /__events (a
// Web Lock) and passes each one to the others (BroadcastChannel); the next tab takes over when it closes. Locks need
// a secure context (localhost, not a LAN address): there, /__stamp is asked every 3 s instead.
// The holder lets go when its tab is put to sleep (Edge's sleeping tabs on Windows), frozen or left for the back/forward
// cache, so another open tab takes the connection over, and asks again when it is back (user, 2026-11-09: pages had
// to be left and entered again). A tab put to sleep while still waiting for the lock leaves the queue too (abort), so
// the lock never goes to a tab that cannot open the connection; freeze and resume are fired at document.
// New page script (user, 2026-12-18): cbFresh(busy, show) gives the function to call when this page's own script
// changed on the server. It calls show (the Reload button, where there is one) and reloads by itself once that
// disturbs nobody: when the tab comes back into view, or after 30 s with no pointer, key or scroll, and never while
// busy() says something is unsaved, text is being typed, or a dialog or menu is open. cbReload keeps the scroll
// position across the reload (sessionStorage, read back once on the next load of the same address).
const LIVE_JS = `const cbLive=got=>{if(navigator.locks&&window.BroadcastChannel){const bc=new BroadcastChannel('spec-agent-v2-stamps');bc.onmessage=e=>got(e.data);let es=null,free=null,wait=null;
  const hold=()=>{if(free||wait)return;const ac=new AbortController();wait=ac;navigator.locks.request('spec-agent-v2-events',{signal:ac.signal},()=>new Promise(r=>{wait=null;free=()=>{free=null;es&&es.close();es=null;r()};es=new EventSource('/__events');es.onmessage=e=>{const s=JSON.parse(e.data);bc.postMessage(s);got(s)}})).catch(()=>{if(wait===ac)wait=null})};
  const drop=()=>{if(wait){wait.abort();wait=null}free&&free()};
  addEventListener('pagehide',drop);document.addEventListener('freeze',drop);addEventListener('pageshow',e=>{if(e.persisted)hold()});document.addEventListener('resume',hold);hold()}
else setInterval(async()=>{let s;try{s=await(await fetch('/__stamp',{cache:'no-store'})).json()}catch(e){return}got(s)},3000)};
const cbReload=()=>{try{sessionStorage.setItem('spec-agent-v2-scroll',JSON.stringify({p:location.pathname,y:scrollY,t:Date.now()}))}catch(e){}location.reload()};
try{const k='spec-agent-v2-scroll',j=JSON.parse(sessionStorage.getItem(k)||'null');sessionStorage.removeItem(k);if(j&&j.p===location.pathname&&Date.now()-j.t<15000)addEventListener('load',()=>setTimeout(()=>scrollTo(0,j.y),60))}catch(e){}
const cbFresh=(busy,show)=>{let act=Date.now(),due=0;for(const e of['pointerdown','pointermove','keydown','wheel','scroll','touchstart'])addEventListener(e,()=>{act=Date.now()},{passive:true,capture:true});
  const typing=()=>{const a=document.activeElement;return!!a&&/^(INPUT|TEXTAREA)$/.test(a.tagName)&&!!a.value&&a.type!=='search'},held=()=>busy()||typing()||!!document.querySelector('dialog[open]')||!!document.querySelector('.cb-hm')?.getClientRects().length;
  addEventListener('visibilitychange',()=>{if(due&&!document.hidden&&!held())cbReload()});
  return()=>{if(due)return;due=1;show&&show();setInterval(()=>{if(!document.hidden&&Date.now()-act>30000&&!held())cbReload()},5000)}};`;
const shareNote = () => lan ? tx('Shared on the network', '已在區域網路分享') : tx('This computer only', '僅限本機');
// 「All features」 opens the Dashboard on this table's product and platform (user, 2026-12-01: from PDR iOS it went back
// to the default PDR Android).
// A converted table's agentic pages link to its AT pages (user, 2026-12-01: 「Agentic results」 on the AT pages led here with
// no way back). Not a sixth tab: a link out, shown only once the table has a conversion (at/<platform>/<product>/<feature>/conversion.json).
const atLink = (r: Ref) => existsSync(join(atDir(r.feature, r.platform), 'conversion.json'))
  ? `<span class="cb-sep"></span><a href="/${r.feature}/${r.platform}/at/" title="${esc('The AT pages of this table: checklist, coverage, AT results')}">${tx('AT checklist ↗', 'AT 清單 ↗')}</a>` : '';
const tabBar = (r: Ref, current: string, version = '', gone = false) => {
  const links = Object.fromEntries(defs.filter(d => !problem(d, r)).map(d => [d.id, `${base(r)}/${d.path}/`]));
  const path = defs.find(d => d.id === current)!.path;
  return `${barCss}<nav class="cb-tabs" aria-label="Spec Agent v2 pages"><a class="cb-home" href="/?prod=${encodeURIComponent(r.feature.split('/')[0])}&amp;plat=${encodeURIComponent(r.platform)}">${tx('All features', '全部功能')}</a><b>${esc(r.feature)}</b><span class="cb-sep"></span>${defs.map(d => tabHtml(d, r, current)).join('')}${atLink(r)}<button type="button" class="cb-upd" hidden>${current === 'review' ? tx('Files changed · Reload (unsaved edits are lost)', '檔案已更新 · 重新載入（未儲存的修改會遺失）') : tx('Updated · Reload', '已更新 · 重新載入')}</button><span class="cb-note">${shareNote()}</span>${platformSwitch(r, path)}<span class="cb-lang" role="group" aria-label="Language"><button type="button" data-l="en">English</button><button type="button" data-l="zh">中文</button></span></nav>
<script>(()=>{let l='en';try{if(localStorage.getItem('spec-agent-v2-lang')==='zh')l='zh'}catch(e){}
window.SPEC_AGENT_V2=Object.assign(${JSON.stringify({ pages: links, current })},{lang:l});
const n=document.currentScript.previousElementSibling,b=getComputedStyle(document.body),t=parseFloat(b.paddingTop)||0;
// the pages pad their bodies differently: pull the bar over that padding so it spans the window the same way on each
n.style.margin=\`\${-t}px -\${b.paddingRight} \${t?18:0}px -\${b.paddingLeft}\`;
const show=v=>{n.querySelectorAll('[data-zh]').forEach(e=>e.textContent=e.dataset[v]);n.querySelectorAll('.cb-lang button').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.l===v)))};
show(l);
// live updates: on a newer /__stamp the page asks __check whether what it shows changed, and only then a page that set
// SPEC_AGENT_V2.onData (every page but Cases) gets the new data and redraws in place inside SPEC_AGENT_V2.quiet(), where each
// innerHTML write becomes a patch of only the nodes that differ (filters, open items, scroll, focus and loaded images
// stay; SVG is drawn as before); Cases (unsaved edits) shows the Reload button. New page code (a
// scripts change) shows the button too, and reloads a hidden tab other than Cases.
// this table's place on the navigation page: Recent, and the tab it opens on
try{const k='spec-agent-v2-seen',m=JSON.parse(localStorage.getItem(k)||'{}');m[${JSON.stringify(base(r))}]={path:${JSON.stringify(path)},at:Date.now()};localStorage.setItem(k,JSON.stringify(m))}catch(e){}
const C=SPEC_AGENT_V2,u=n.querySelector('.cb-upd'),cur=${JSON.stringify(current)},F=${JSON.stringify(r.feature)};let d0=${stampOf(r.feature)},c0=${codeStamp},p0=${JSON.stringify(pageCodes()[current] ?? '')},v=${JSON.stringify(version)},gone=${gone},busy=0,again=0,later=0;
const H=Object.getOwnPropertyDescriptor(Element.prototype,'innerHTML');
${QUIET_JS}
C.quiet=cbQuiet;C.keep=cbKeep;
${LIVE_JS}
u.onclick=()=>cbReload();
// Cases and Design hold edits nobody saved yet: they keep the button, unless the page says it has none (C.busy)
const fresh=cbFresh(()=>C.busy?!!C.busy():cur==='review'||cur==='design',()=>{u.hidden=false});
// a hidden tab asks for nothing, so its page process can stop when idle; it catches up when it is shown
C.check=async fresh=>{if(document.hidden){later=1;return}if(busy){again=1;return}busy=1;try{const r=await fetch('__check?v='+encodeURIComponent(v)+(C.onData?'&data=1':'')+(fresh?'&fresh=1':''),{cache:'no-store'});
  if(r.status!==200)return;const j=await r.json();v=j.v;if(gone)return location.reload();if(C.onData){if(C.quiet(()=>C.onData(j.data))===false)u.hidden=false}else u.hidden=false}catch(e){}finally{busy=0;if(again){again=0;C.check()}}};
// the tabs follow the files too: a run plan added (or removed) turns Progress into a link (or back) with no reload
const tabs=async()=>{try{const r=await fetch('__tabs',{cache:'no-store'});if(!r.ok)return;const t=await r.json();
  for(const[id,h]of Object.entries(t)){const o=n.querySelector('[data-cb-tab="'+id+'"]');if(!o||o.outerHTML===h)continue;const x=document.createElement('template');H.set.call(x,h);const e=x.content.firstElementChild;e.querySelectorAll('[data-zh]').forEach(y=>y.textContent=y.dataset[C.lang]);
  // a page that just became available is outlined (like the Reload button), so the change is seen
  if(o.tagName!=='A'&&e.tagName==='A'){e.classList.add('cb-new');e.title=C.lang==='zh'?'已可開啟':'Now available'}o.replaceWith(e)}}catch(e){}};
// this page's own script changed: reload (cbFresh). Other scripts changed or the server started again: only what the
// page shows may differ, so ask
const got=s=>{if(s.pages?s.pages[cur]!==p0:s.code>c0){fresh();return}
  const d=s.stamps[F];if(s.code>c0||d>d0){c0=Math.max(c0,s.code);if(d>d0)d0=d;C.check();tabs()}};
addEventListener('visibilitychange',async()=>{if(document.hidden)return;if(later){later=0;C.check()}try{got(await(await fetch('/__stamp',{cache:'no-store'})).json())}catch(e){}});
// the stamps arrive over the connection one tab holds for all (LIVE_JS, above); a tab that comes back into view also
// reads /__stamp once (the listener above), for what it missed meanwhile
cbLive(got);
n.querySelectorAll('.cb-lang button').forEach(x=>x.onclick=()=>{const v=x.dataset.l;if(v===SPEC_AGENT_V2.lang)return;SPEC_AGENT_V2.lang=v;try{localStorage.setItem('spec-agent-v2-lang',v)}catch(e){}show(v);dispatchEvent(new CustomEvent('spec-agent-v2-lang',{detail:v}))});})();</script>`;
};
// The script each kind of page runs, as a short hash: its template (Cases: templates/table.html), the
// shared styles and script, and the pieces above. Read again after a change under scripts/.
const CODE_FILES: Record<string, string[]> = { review: ['../templates/table.html'],
  plan: ['plan-page.tpl'], results: ['results-page.tpl'], coverage: ['coverage-page.tpl'], design: ['design-page.tpl'], boards: ['boards-page.tpl'], at: ['at-page.tpl'] };
const CODE_SHARED = ['page-shared.css.tpl', 'page-shared.js.tpl', 'hover-menu.js.tpl'];
let pageCodesKept: Record<string, string> | null = null;
function pageCodes() {
  const text = (f: string) => { try { return readFileSync(script(f), 'utf8'); } catch { return ''; } };
  return pageCodesKept ??= Object.fromEntries(Object.entries(CODE_FILES).map(([id, files]) =>
    [id, createHash('sha1').update([...files, ...CODE_SHARED].map(text).join('\0') + THEME_JS + QUIET_JS + LIVE_JS + barCss + (id === 'boards' || id === 'at' ? '' : String(tabBar))).digest('hex').slice(0, 12)]));
}
// What a page shows, for __check: its data.json (pages that redraw in place) or its HTML (the others), less the build time
const versionOf = (text: string) => createHash('sha1').update(text.replace(/"(built_at|generated)":"[^"]*"/g, '')).digest('hex').slice(0, 16);
const fetchChild = (c: Child, path: string) => new Promise<{ status: number; body: string }>((ok, fail) => {
  const r = request({ host: '127.0.0.1', port: c.port, path, headers: { 'x-spec-agent-v2-stamp': String(stampOf(c.ref.feature)) } }, up => {
    const c: Buffer[] = []; up.on('data', x => c.push(x)); up.on('end', () => ok({ status: up.statusCode ?? 0, body: Buffer.concat(c).toString('utf8') }));
  });
  r.on('error', fail); r.end();
});
// one build per page and stamp, shared by every open tab (fresh: Progress's 10 s re-check, for usage from transcripts)
const checks = new Map<string, { stamp: number; job: Promise<{ v: string; body: string }> }>();
const check = (c: Child, data: boolean, fresh: boolean) => {
  const key = `${c.key}|${data}`, was = checks.get(key), stamp = stampOf(c.ref.feature);
  if (!fresh && was?.stamp === stamp) return was.job;
  const job = ensure(c).then(() => { if (!c.port) throw new Error(c.error ?? `${c.def.label} is not running.`); return fetchChild(c, data ? '/data.json' : '/'); })
    .then(r => { if (r.status !== 200) throw new Error(`${c.def.label}: ${r.status}`); return { v: versionOf(r.body), body: r.body }; });
  checks.set(key, { stamp, job }); job.catch(() => checks.delete(key));
  return job;
};
const notAvailable = (c: Child, r: Ref) => `<!doctype html><meta charset="utf-8"><title>${esc(c.def.label)}</title><body style="margin:0;font:var(--fs-md, 15px) system-ui;background:#f4f5f7">${tabBar(r, c.def.id, '', true)}<p style="padding:24px;max-width:80ch">${esc(c.error ?? 'Not available.')}</p></body>`;
// The navigation page. Its data is a few small files per table, read when it is asked for.
// `local`: this computer may mark a table as in regression (AT) from the page (POST /regression)
const refreshing = new Map<string, Promise<Awaited<ReturnType<typeof refreshBugs>>>>();
const atRefreshing = new Map<string, Promise<Awaited<ReturnType<typeof refreshAt>>>>();
// The lists are built once for everyone who asks (user, 2026-12-18: 125 ms of file reads on every view and every 10 s
// look of every open Dashboard, holding all other requests up meanwhile) and kept until a file they are built from
// changes (dashStamp). What no file announces has an age limit instead: a run going quiet and the day turning over,
// 10 s while a run is going (the figures a run counts from zero are read again every 10 s), a minute otherwise.
// While a change is being written from a page (a mark, a comment, a Refresh) nothing is kept: its answer is the new list.
let boardsKept: { at: number; stamp: number; running: boolean; products: ReturnType<typeof listBoards>; summaries: ReturnType<typeof allSummaries> } | null = null;
const boardsLists = () => {
  const now = Date.now(), k = boardsKept;
  if (k && !writes && k.stamp === dashStamp && now - k.at < (k.running ? 10_000 : 60_000)) return k;
  const stamp = dashStamp, products = listBoards();
  return boardsKept = { at: now, stamp, products, summaries: allSummaries(products), running: products.some(pr => (pr.features as any[]).some(f => f.platforms.some((p: any) => p.last?.live))) };
};
const boardsData = (local = false) => { const { products, summaries } = boardsLists(); return { products, cs: csPlatforms(), summaries, local, refreshing: [...refreshing.keys()], atRefreshing: [...atRefreshing.keys()], trPending: trPending(), live: live().length, idleMinutes: IDLE_MS / 60_000 }; };
// what the Dashboard starts from: the version of the list it was drawn with and the stamps of that moment
const boardsJson = (local: boolean) => { const body = JSON.stringify(boardsData(local)); return { body, v: versionOf(body) }; };
const loginPage = (next: string, error = '') => withShared(readFileSync(script('login-page.tpl'), 'utf8')).replace('__NEXT__', () => esc(next)).replace('__HIDE__', error ? '' : ' hidden').replace('__ERROR__', () => esc(error));
const boardsPage = (local: boolean) => { const { body, v } = boardsJson(local);
  return withShared(readFileSync(script('boards-page.tpl'), 'utf8')).replace('/*__BAR_CSS__*/', () => barCss.replace(/<\/?style>/g, ''))
    .replace('/*__LIVE_JS__*/', () => `${QUIET_JS}\n${LIVE_JS}`).replace('__LIVE__', () => JSON.stringify({ v, code: codeStamp, page: pageCodes().boards, dash: dashStamp, crash: crashStamp, quality: qualityStamp }))
    .replace('__NOTE__', () => shareNote()).replace('__DATA__', () => body.replace(/</g, '\\u003c')); };
// The Dashboard's AT buttons (user, 2026-11-25/27): mark a table as in the regression suite ('at'), as not AT-capable
// ('na'), or take the mark off (null) (lib/regression.ts). From this computer only, like Save. (`on` is the older form.)
async function saveRegression(req: import('node:http').IncomingMessage, res: import('node:http').ServerResponse) {
  const json = (status: number, body: unknown) => { res.writeHead(status, { 'content-type': 'application/json', 'cache-control': 'no-store' }); res.end(JSON.stringify(body)); };
  if (!isLocal(req.socket.remoteAddress)) { json(403, { error: 'Only this computer can change a table\'s AT mark.' }); return; }
  let raw = ''; for await (const c of req) { raw += c; if (raw.length > 4096) break; }
  try {
    const body = JSON.parse(raw);
    const state = 'state' in body ? (body.state === 'at' || body.state === 'na' ? body.state : null) : body.on ? 'at' : null;
    setRegression(String(body.feature), String(body.platform), state, { note: String(body.note ?? '').slice(0, 200) });
    json(200, boardsData(true));
  } catch (e: any) { json(400, { error: e?.message ?? String(e) }); }
}
// 「Skip」 on a roadmap item with no table (user, 2026-12-08): the feature gets no cases, it is tested and filed by
// hand, and the To do summaries leave it out (lib/skipped.ts). From this computer only, like the AT mark.
async function saveSkipped(req: import('node:http').IncomingMessage, res: import('node:http').ServerResponse) {
  const json = (status: number, body: unknown) => { res.writeHead(status, { 'content-type': 'application/json', 'cache-control': 'no-store' }); res.end(JSON.stringify(body)); };
  if (!isLocal(req.socket.remoteAddress)) { json(403, { error: 'Only this computer can mark a roadmap item as skipped.' }); return; }
  let raw = ''; for await (const c of req) { raw += c; if (raw.length > 4096) break; }
  try {
    const body = JSON.parse(raw);
    setSkipped(String(body.product ?? ''), String(body.platform ?? ''), String(body.title ?? ''), !!body.on, { note: String(body.note ?? '') });
    json(200, boardsData(true));
  } catch (e: any) { json(400, { error: e?.message ?? String(e) }); }
}

// The 「To do」 tab (user, 2026-12-07): anyone who reached the page may comment under the summary, delete a
// comment of their own browser (this computer: any) and ask for a new summary; the summary itself is written by an
// agent with scripts/summary.ts (lib/summary.ts).
async function summaryPost(req: import('node:http').IncomingMessage, res: import('node:http').ServerResponse, what: 'comment' | 'ask' | 'step') {
  const json = (status: number, body: unknown) => { res.writeHead(status, { 'content-type': 'application/json', 'cache-control': 'no-store' }); res.end(JSON.stringify(body)); };
  let raw = ''; for await (const c of req) { raw += c; if (raw.length > 12_000) break; }
  try {
    const body = JSON.parse(raw), product = String(body.product ?? ''), platform = String(body.platform ?? ''), local = isLocal(req.socket.remoteAddress);
    let extra = {};
    if (what === 'ask') askUpdate(product, platform, body.by);
    else if (what === 'step') markStep(product, platform, body.key, body.mark, body.by);
    else if (body.delete) { const { k, ...gone } = deleteComment(product, platform, String(body.delete), body.token, local); extra = { deleted: gone }; }
    else extra = { added: addComment(product, platform, body).id };
    json(200, { ...boardsData(local), ...extra });
  } catch (e: any) { json(400, { error: e?.message ?? String(e) }); }
}

// The Regression (AT) tab (user, 2026-11-27): 「Link job」 sets where a table's AT runs (at.json, this computer only, like
// the AT mark); 「Refresh AT」 reads the latest Jenkins builds and [AT] eBugs of the tables named (lib/at-results.ts), from
// any computer that reached the page, with this computer's credentials; one read per group at a time.
async function saveAtSource(req: import('node:http').IncomingMessage, res: import('node:http').ServerResponse) {
  const json = (status: number, body: unknown) => { res.writeHead(status, { 'content-type': 'application/json', 'cache-control': 'no-store' }); res.end(JSON.stringify(body)); };
  if (!isLocal(req.socket.remoteAddress)) { json(403, { error: 'Only this computer can link a table\'s Jenkins job.' }); return; }
  let raw = ''; for await (const c of req) { raw += c; if (raw.length > 4096) break; }
  try {
    const body = JSON.parse(raw), feature = String(body.feature), platform = String(body.platform);
    // a URL is the table's own Jenkins job; a bare name is a folder of the product's suite launch
    const v = String(body.jenkins ?? '').trim();
    // (the suite is the one whose last reading has a folder of that name: setAtSource)
    setAtSource(feature, platform, !v ? null : /^https?:\/\//.test(v) ? { jenkins: v } : { folder: v.replace(/^tests[\\/]/, '').replace(/[\\/]+$/, '') });
    if (v) await refreshAt([[feature, platform]]);
    json(200, boardsData(true));
  } catch (e: any) { json(400, { error: e?.message ?? String(e) }); }
}
async function refreshAtResults(req: import('node:http').IncomingMessage, res: import('node:http').ServerResponse) {
  const json = (status: number, body: unknown) => { res.writeHead(status, { 'content-type': 'application/json', 'cache-control': 'no-store' }); res.end(JSON.stringify(body)); };
  let raw = ''; for await (const c of req) { raw += c; if (raw.length > 20_000) break; }
  try {
    const body = JSON.parse(raw), tables: [string, string][] = (body.tables ?? []).slice(0, 60).map(([f, p]: string[]) => { assertIds(f, p); return [f, p]; });
    // a product's own suite (product.json › at): [product, platform]
    const suites: [string, string][] = (body.suites ?? []).slice(0, 8).filter(([pr, pl]: string[]) => /^[a-z0-9-]+$/.test(pr) && (PLATFORMS as readonly string[]).includes(pl));
    const key = String(body.key ?? JSON.stringify([...tables].sort()));
    let run = atRefreshing.get(key);
    if (!run) {
      run = (async () => { const a = await refreshAt(tables), out = { ...a };
        for (const [pr, pl] of suites) { const b = await refreshSuites(pr, pl); out.asked += b.asked; out.read += b.read; out.errors = [...out.errors, ...b.errors]; }
        return out; })().finally(() => atRefreshing.delete(key));
      atRefreshing.set(key, run);
    }
    const done = await run;
    json(200, { ...boardsData(isLocal(req.socket.remoteAddress)), atRefreshed: done });
  } catch (e: any) { json(400, { error: e?.message ?? String(e) }); }
}

// The Dashboard's Refresh button (user, 2026-11-25): ask eCL for the current status of the eBugs filed from the tables
// named (lib/ebug-status.ts; statuses only, kept on this computer), then answer with the list again. Any computer that
// reached the page may ask (user, 2026-11-26); the lookup uses this computer's eCL token, and only statuses leave it.
async function refreshEbugs(req: import('node:http').IncomingMessage, res: import('node:http').ServerResponse) {
  const json = (status: number, body: unknown) => { res.writeHead(status, { 'content-type': 'application/json', 'cache-control': 'no-store' }); res.end(JSON.stringify(body)); };
  let raw = ''; for await (const c of req) { raw += c; if (raw.length > 20_000) break; }
  try {
    const tables: [string, string][] = (JSON.parse(raw).tables ?? []).slice(0, 60);
    // the eBugs the tables filed, and the existing tickets their failed cases are linked to: a case's Fail is counted by
    // what eCL says about its eBugs (lib/closed-bugs.ts), so both are read
    const codes = tables.flatMap(([f, p]) => { assertIds(f, p); return [...filedBugs(f, p).map(b => b.code), ...linkedCodes(f, p)]; });
    // one read per group at a time: a second request for the same tables joins the one under way
    const key = JSON.stringify(tables.map(([f, p]) => [f, p]).sort());
    let run = refreshing.get(key);
    if (!run) { run = refreshBugs(codes).finally(() => refreshing.delete(key)); refreshing.set(key, run); }
    const done = await run;
    json(done.error && !done.read ? 502 : 200, { ...boardsData(isLocal(req.socket.remoteAddress)), refreshed: done, ...(done.error && !done.read ? { error: done.error } : {}) });
  } catch (e: any) { json(400, { error: e?.message ?? String(e) }); }
}

// The Dashboard's 「Crashes & known bugs」 tab (user, 2026-12-10), right of Regression (AT): the crash rates an agent
// read from iDelphiva and saved (lib/crash.ts) and the product's open eBugs read from eCL (lib/known-bugs.ts), for
// one product and platform. Fetched when the tab is opened, not with every view of the Dashboard (a product's known
// bugs are a few hundred rows).
const liveData = (product: string, platform: string, week = '') => ({ product, platform, crash: markHotfixes(product, platform, crashView(product, platform)), ecl_product: eclProduct(product, platform), known: knownBugs(product, platform, week) });
// The Dashboard's 「Released versions」 tab (user, 2026-12-11; lib/quality.ts): the versions' bugs before and after
// their GM, the KPI lights and the open-bug trend, from every bug of the product read from eCL; read again with the
// Monday snapshot, and once when the tab is first opened with nothing read. Why an escaped bug was missed is kept
// in the product's library folder.
// with it, what the customer-support weekly reports say (user, 2026-12-21; lib/cs.ts): readings an agent saved, and the
// suggestion sheet, read again with the Monday snapshot.
// Anyone who reached the page may say why a bug escaped (user, 2026-12-22), like a To do comment; the hub saves nothing.
const mayTag = (req: import('node:http').IncomingMessage) => isLocal(req.socket.remoteAddress) || !hubMode.on;
const qualityData = (product: string, platform: string, req: import('node:http').IncomingMessage) => ({ ...qualityView(product, platform), cs: csView(product, platform), can_set: mayTag(req) });
async function escapeTag(req: import('node:http').IncomingMessage, res: import('node:http').ServerResponse) {
  const json = (status: number, body: unknown) => sendText(req, res, status, { 'content-type': 'application/json', 'cache-control': 'no-store' }, JSON.stringify(body));
  if (!mayTag(req)) { json(403, { error: 'The hub shows what every computer sent and saves nothing. Set this on your team\'s own pages.' }); return; }
  let raw = ''; for await (const c of req) { raw += c; if (raw.length > 4096) break; }
  try {
    const b = JSON.parse(raw), product = String(b.product ?? ''), platform = String(b.platform ?? '');
    // only the fields the page sent change (why it was missed and its table, its source, where its fix went, the version it escaped)
    const given = (k: string) => b[k] == null ? undefined : String(b[k]);
    setTag(product, platform, String(b.code ?? '').trim(), { reason: given('reason'), table: given('table'), source: given('source'), fix: given('fix'), version: given('version'), by: String(b.by ?? '').trim().slice(0, 60) || (isLocal(req.socket.remoteAddress) ? 'Dashboard' : 'someone') });
    json(200, qualityData(product, platform, req));
  } catch (e: any) { json(400, { error: e?.message ?? String(e) }); }
}

// A person's correction of a customer-support issue (its version, its category; user, 2026-12-21): from this computer
// only, kept in the product's library folder like the escaped bugs' tags.
async function csCorrect(req: import('node:http').IncomingMessage, res: import('node:http').ServerResponse) {
  const json = (status: number, body: unknown) => sendText(req, res, status, { 'content-type': 'application/json', 'cache-control': 'no-store' }, JSON.stringify(body));
  if (!isLocal(req.socket.remoteAddress)) { json(403, { error: 'Only this computer can correct a customer-support issue.' }); return; }
  let raw = ''; for await (const c of req) { raw += c; if (raw.length > 4096) break; }
  try {
    const b = JSON.parse(raw), product = String(b.product ?? ''), platform = String(b.platform ?? ''), given = (k: string) => b[k] == null ? undefined : String(b[k]);
    if (!(PLATFORMS as readonly string[]).includes(platform)) throw new Error('No such platform.');
    setCorrection(product, String(b.report ?? ''), String(b.key ?? ''), { version: given('version'), category: given('category') }, 'Dashboard');
    json(200, qualityData(product, platform, req));
  } catch (e: any) { json(400, { error: e?.message ?? String(e) }); }
}

// The eBug report's weekly snapshot (user, 2026-12-11): every Monday from 08:00 Taipei, as the team's report runs, one
// read of eCL per product and platform, one after the other; checked every 10 minutes, so a server started later in
// the week takes the snapshot then. Reading only. Nothing on the page asks eCL: there is no refresh button.
let snapshotting = false;
async function weeklySnapshots() {
  if (snapshotting || !eclToken()) return; snapshotting = true;
  try { for (const { product, platform } of snapshotTargets()) if (weekDue(product, platform)) { await refreshQuality(product, platform).catch(() => {}); const r = await refreshKnownBugs(product, platform); console.log(`eBug snapshot ${product} ${platform}: ${r.error ? `not read (${r.error})` : `${r.bugs.length} bugs, ${r.week}`}`); } }
  catch (e) { console.log(`eBug snapshot: ${(e as Error).message}`); } finally { snapshotting = false; }
}
// The suggestion sheets (user, 2026-12-21; shared by link, so no eCL sign-in is needed): each is read again once its
// copy is a week old, checked every hour; a read that fails keeps the copy and is tried again the next hour.
let sheetsReading = false;
async function weeklySheets() {
  if (sheetsReading) return; sheetsReading = true;
  try { for (const x of csStatus()) if (x.kind === 'sheet' && x.due) await refreshSuggestions(x.product).then(p => console.log(`suggestion sheet ${x.product}: ${p.rows.length} requests`), e => console.log(`suggestion sheet ${x.product}: ${(e as Error).message}`)); }
  finally { sheetsReading = false; }
}
setTimeout(weeklySheets, 40_000).unref(); setInterval(weeklySheets, 60 * 60_000).unref();
setTimeout(weeklySnapshots, 20_000).unref(); setInterval(weeklySnapshots, 10 * 60_000).unref();

// The AT pages of a table (user, 2026-12-01): its converted checklist, how far it covers the chosen cases, and its
// automated results (scripts/at-page.tpl). A page set of its own at /<feature>/<platform>/at/, apart from the agentic
// Cases / Progress / Results / Coverage / Design; read from the table's at/<platform>/<product>/<feature>/ folder on every view, no process of its own.
function atData(ref: Ref, local: boolean) {
  const dir = atDir(ref.feature, ref.platform), j = (f: string) => { try { return JSON.parse(readFileSync(join(dir, f), 'utf8')); } catch { return null; } };
  const m = readManifest(ref.feature, ref.platform), reading = atReading(ref.feature, ref.platform);
  const cases: Record<string, { section: string; priority: string; action: string }> = {};
  try { for (const r of readRecords(readFileSync(join(tableDir(ref.feature, ref.platform), 'cases.csv'), 'utf8'))) if (r.ID) cases[r.ID] = { section: r.Section, priority: r.Priority, action: r.Action.split('\n')[0].slice(0, 160) }; } catch {}
  return { feature: ref.feature, platform: ref.platform, title: m?.title ?? ref.feature.split('/')[1], table_version: m?.version ?? null, dir: `library/${ref.feature}/${ref.platform}/at`,
    flow: j('flow.json'), selection: j('selection.json'), conversion: j('conversion.json'), cases, at: readRegression(ref.feature)[ref.platform] ?? null,
    job: atLinkOf(ref.feature, ref.platform) ?? null, result: reading?.result ?? null, result_error: reading?.error ?? null,
    tests: atTestsOf(j('flow.json'), reading?.tests, reading?.result), tests_error: reading?.tests_error ?? null, bugs: atBugFigures(reading?.bugs, reading?.result), local };
}
// The latest launch's tests on the checklist (user, 2026-12-04): Test_<section>::test_NNN is step NNN of the section
// whose title gives that class name (lib/at-convert.ts className); a test of no section (code not made by the
// at-conversion skill) keeps k = -1 and its own names. Read only for the launch the result counts.
// From an Allure report (user, 2026-12-18): a test's story is its scenario and its title the title of the step that
// checks (one test per check; the action steps before it run inside it), so k and i come from those.
function atTestsOf(flow: { classes?: { title: string; steps?: { title?: string }[] }[] } | null, t: AtTests | undefined, r: AtResult | null | undefined) {
  if (t && r?.allure && t.launch === r.build) {
    const cls = new Map((flow?.classes ?? []).map((c, k) => [c.title, k]));
    return { allure: r.allure, items: t.items.map(x => { const k = cls.get(x.st ?? '') ?? -1, i = k >= 0 ? (flow!.classes![k].steps ?? []).findIndex(s => s.title && s.title === x.d) : -1;
      return { ...x, c: x.c || x.st || '', k: i >= 0 ? k : -1, i }; }), logs_capped: !!t.logs_capped };
  }
  if (!t || !r?.launch || t.launch !== r.launch.id) return null;
  const cls = new Map((flow?.classes ?? []).map((c, k) => [className(c.title), k]));
  return { launch: r.launch, items: t.items.map(x => { const k = cls.get(x.c) ?? -1, m = /^test_(\d+)$/.exec(x.n);
    return { ...x, k, i: k >= 0 && m ? Number(m[1]) - 1 : -1 }; }), logs_capped: !!t.logs_capped };
}
// They update by themselves like the Dashboard (user, 2026-12-18): data.json?v=<the version the page has> answers
// nothing while it is the same, and the page asks when the table's files or the AT readings moved.
const atJson = (ref: Ref, local: boolean) => { const body = JSON.stringify(atData(ref, local)); return { body, v: versionOf(body) }; };
const atPage = (ref: Ref, local: boolean) => { const { body, v } = atJson(ref, local);
  return withShared(readFileSync(script('at-page.tpl'), 'utf8')).replace('/*__BAR_CSS__*/', () => barCss.replace(/<\/?style>/g, ''))
    .replace('/*__LIVE_JS__*/', () => `${QUIET_JS}\n${LIVE_JS}`).replace('__LIVE__', () => JSON.stringify({ v, code: codeStamp, page: pageCodes().at, dash: dashStamp, stamp: stampOf(ref.feature) }))
    .replace('__NOTE__', () => shareNote()).replace('__DATA__', () => body.replace(/</g, '\\u003c')); };

// The Settings page (user, 2026-11-17): this computer's settings (lib/settings.ts), linked only from the navigation
// page's top bar so the table pages stay uncrowded. The seat is a fixed fact, not a setting (user, 2026-12-10: 6.25× only).
const settingsData = (local: boolean) => ({ seat: SEAT, local });
// Settings › Rules and knowledge (user, 2026-12-08): what the agent is told (the rules for every session, the team
// preferences by kind of work, each product's own rules, which files each skill reads per platform) and what it knows
// (the domain knowledge of every scope), read from the repo on every view (lib/rules.ts). It changes nothing.
const rulesPage = () => withShared(readFileSync(script('rules-page.tpl'), 'utf8')).replace('/*__BAR_CSS__*/', () => barCss.replace(/<\/?style>/g, ''))
  .replace('__NOTE__', () => shareNote()).replace('__DATA__', () => JSON.stringify(rulesData()).replace(/</g, '\\u003c'));
const settingsPage = (local: boolean) => withShared(readFileSync(script('settings-page.tpl'), 'utf8')).replace('/*__BAR_CSS__*/', () => barCss.replace(/<\/?style>/g, ''))
  .replace('__NOTE__', () => shareNote()).replace('__DATA__', () => JSON.stringify(settingsData(local)).replace(/</g, '\\u003c'));

// HTML, JSON and other text go out gzipped to a browser that takes it (a page is ~100 KB; it matters over --lan);
// images are compressed already and the event stream must not be buffered
const gz = (req: import('node:http').IncomingMessage) => /\bgzip\b/.test(String(req.headers['accept-encoding'] ?? ''));
const textType = (t: unknown) => /^(text\/(html|plain|css|javascript)|application\/(json|javascript))/.test(String(t ?? ''));
function sendText(req: import('node:http').IncomingMessage, res: import('node:http').ServerResponse, status: number, headers: Record<string, any>, body: string) {
  const h = { ...headers }; delete h['content-length'];
  if (!gz(req) || body.length < 1024) { res.writeHead(status, h); res.end(body); return; }
  // compressed off the server's own thread (2026-12-21): a Dashboard took 6 ms and a Progress page 20 ms of it, during
  // which no other request was answered
  gzip(body, { level: 6 }, (e, out) => {
    if (e) { res.writeHead(status, h); res.end(body); return; }
    res.writeHead(status, { ...h, 'content-encoding': 'gzip', vary: 'accept-encoding' }); res.end(out);
  });
}
const html200 = (res: import('node:http').ServerResponse, status: number) => res.writeHead(status, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' });
const notFound = (req: import('node:http').IncomingMessage, res: import('node:http').ServerResponse, what: string) => sendText(req, res, 404, { 'content-type': 'text/html; charset=utf-8' },
  `<!doctype html><meta charset="utf-8"><title>Not found</title><body style="font:var(--fs-md, 15px) system-ui;padding:24px"><p>${esc(what)}</p><p><a href="/">All features</a></p></body>`);
const BOARD = new RegExp(`^/([a-z0-9-]+/[a-z0-9-]+)/(${PLATFORM_RE})(?:/draft/([\\w.-]+))?(?:/([a-z]+)(/.*)?|/)?$`);
// When a passcode is set, other computers sign in with it; everything but the sign-in itself waits behind it. Local requests skip it.
async function signIn(req: import('node:http').IncomingMessage, res: import('node:http').ServerResponse) {
  const who = String(req.socket.remoteAddress);
  let raw = ''; for await (const c of req) { raw += c; if (raw.length > 2048) break; }
  const form = new URLSearchParams(raw), next = safeNext(form.get('next')), html = { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' };
  if (tries.locked(who)) { sendText(req, res, 429, html, loginPage(next, 'Too many tries. Wait a minute and try again.')); return; }
  if (!passcodeMatches(form.get('passcode') ?? '', passcode!)) { tries.failed(who); sendText(req, res, 401, html, loginPage(next, 'That passcode is not right.')); return; }
  tries.passed(who);
  res.writeHead(303, { location: next, 'set-cookie': `${COOKIE}=${session}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${30 * 86_400}` }); res.end();
}
// One failed request must not take the pages down for everyone: a file read mid-write ends in an error page
const failed = (res: import('node:http').ServerResponse, e: any) => { console.error(e); if (!res.headersSent) res.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' }); res.end(`Spec Agent v2 pages: ${e?.message ?? e}. Reload to try again.`); };
const server = createServer((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') { writes++; res.once('close', () => writes--); }   // restart waits for these
  handle(req, res).catch(e => failed(res, e));
});
const hand = () => handOver({ port, plans: [...plans] } satisfies Carry);
async function handle(req: import('node:http').IncomingMessage, res: import('node:http').ServerResponse) {
  const url = req.url ?? '/';
  if (passcode && !isLocal(req.socket.remoteAddress)) {
    if (url === '/__login' && req.method === 'POST') { await signIn(req, res); return; }
    if (!hasSession(req.headers.cookie, session)) {
      // a page gets the sign-in; what a page fetches in the background gets a plain refusal
      if (req.method === 'GET' && /\btext\/html\b/.test(String(req.headers.accept))) sendText(req, res, 401, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' }, loginPage(safeNext(url)));
      else { res.writeHead(401, { 'content-type': 'text/plain' }); res.end('Passcode needed.'); }
      return;
    }
  }
  if (url === '/' || url.startsWith('/?')) { sendText(req, res, 200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' }, boardsPage(isLocal(req.socket.remoteAddress))); return; }
  // ?v=<the version the page has>: nothing is sent when the list is still that one
  if (url === '/boards.json' || url.startsWith('/boards.json?')) {
    const { body, v } = boardsJson(isLocal(req.socket.remoteAddress));
    if (new URL(url, 'http://x').searchParams.get('v') === v) { res.writeHead(204, { 'cache-control': 'no-store' }); res.end(); return; }
    sendText(req, res, 200, { 'content-type': 'application/json', 'cache-control': 'no-store', 'x-spec-agent-v2-v': v }, body); return;
  }
  if (url === '/regression' && req.method === 'POST') { await saveRegression(req, res); return; }
  if (url === '/skipped' && req.method === 'POST') { await saveSkipped(req, res); return; }
  if (url === '/ebugs/refresh' && req.method === 'POST') { await refreshEbugs(req, res); return; }
  if (url.startsWith('/quality.json')) { const u = new URL(url, 'http://x'), pr = u.searchParams.get('prod') ?? '', pl = u.searchParams.get('plat') ?? '';
    if (!/^[a-z0-9-]+$/.test(pr) || !(PLATFORMS as readonly string[]).includes(pl)) { sendText(req, res, 200, { 'content-type': 'application/json', 'cache-control': 'no-store' }, JSON.stringify({ error: 'No such product or platform.' })); return; }
    if (!qualityStore(pr, pl) && eclProduct(pr, pl) && eclToken()) await refreshQuality(pr, pl).catch(() => {});   // nothing read yet: read once now
    sendText(req, res, 200, { 'content-type': 'application/json', 'cache-control': 'no-store' }, JSON.stringify(qualityData(pr, pl, req))); return; }
  if (url === '/escapes/tag' && req.method === 'POST') { await escapeTag(req, res); return; }
  if (url === '/cs/correct' && req.method === 'POST') { await csCorrect(req, res); return; }
  if (url.startsWith('/live.json')) { const u = new URL(url, 'http://x'), pr = u.searchParams.get('prod') ?? '', pl = u.searchParams.get('plat') ?? '';
    sendText(req, res, 200, { 'content-type': 'application/json', 'cache-control': 'no-store' }, JSON.stringify(/^[a-z0-9-]+$/.test(pr) && (PLATFORMS as readonly string[]).includes(pl) ? (liveData(pr, pl, /^\d{4}W\d{2}$/.test(u.searchParams.get('week') ?? '') ? u.searchParams.get('week')! : '')) : { error: 'No such product or platform.' })); return; }
  if (url === '/roadmap/refresh' && req.method === 'POST') { await reloadRoadmap(req, res); return; }
  if (url === '/summary/comment' && req.method === 'POST') { await summaryPost(req, res, 'comment'); return; }
  if (url === '/summary/ask' && req.method === 'POST') { await summaryPost(req, res, 'ask'); return; }
  if (url === '/summary/step' && req.method === 'POST') { await summaryPost(req, res, 'step'); return; }
  if (url === '/at/source' && req.method === 'POST') { await saveAtSource(req, res); return; }
  if (url === '/at/refresh' && req.method === 'POST') { await refreshAtResults(req, res); return; }
  if (url === '/__stamp') { res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' }); res.end(stamps()); return; }
  if (url === '/__events') {
    res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store', connection: 'keep-alive' });
    res.write(`retry: 3000\ndata: ${stamps()}\n\n`); listeners.add(res); req.on('close', () => listeners.delete(res)); return;
  }
  // a second `pages.ts` asks whether this is a spec agent v2 server, and hands over the run plan it was given
  if (url.startsWith('/__hub')) {
    const q = new URL(url, 'http://x').searchParams, feature = q.get('feature'), platform = q.get('platform');
    if (feature && platform && isLocal(req.socket.remoteAddress)) {
      assertIds(feature, platform); plans.set(`${feature}|${platform}`, { md: q.get('plan') || undefined, draft: q.get('planDraft') || undefined });
      const c = children.get(`plan|${feature}|${platform}|`); if (c) stopChild(c);
      hand();
    }
    res.writeHead(200, { 'content-type': 'application/json' }); res.end(JSON.stringify({ spec_agent_v2: true, lan, hub_computer: hubMode.on, ...(isLocal(req.socket.remoteAddress) ? { root: ROOT } : {}), live: live().map(c => c.key), ...(passcode && isLocal(req.socket.remoteAddress) ? { passcode } : {}) })); return;
  }
  if (url === '/settings' || url === '/settings/') { if (url === '/settings') { res.writeHead(301, { location: '/settings/' }); res.end(); return; } sendText(req, res, 200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' }, settingsPage(isLocal(req.socket.remoteAddress))); return; }
  if (url === '/settings/rules' || url === '/settings/rules/') { if (url === '/settings/rules') { res.writeHead(301, { location: '/settings/rules/' }); res.end(); return; } sendText(req, res, 200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' }, rulesPage()); return; }
  if (url === '/favicon.ico') { res.writeHead(204); res.end(); return; }
  // old addresses, from before there was a table in the path (user, 2026-11-06); /review/ and /plan/ are older names
  const names: Record<string, string> = { review: 'cases', plan: 'progress' };
  const old = url.match(/^\/(cases|progress|results|coverage|design|review|plan)(\/.*)?$/);
  if (old) { res.writeHead(302, { location: cli ? `${base(cli)}/${names[old[1]] ?? old[1]}${old[2] ?? '/'}` : '/' }); res.end(); return; }
  const m = url.match(BOARD);
  if (!m) { notFound(req, res, `Nothing at ${url}.`); return; }
  const ref: Ref = { feature: m[1], platform: m[2], draft: m[3] };
  if (!existsSync(tableDir(ref.feature, ref.platform))) { notFound(req, res, `No table for ${ref.feature} / ${ref.platform}.`); return; }
  if (ref.draft && !hasDraft(ref.feature, ref.platform, ref.draft)) { notFound(req, res, `No draft ${ref.draft} for ${ref.feature} / ${ref.platform}.`); return; }
  // a table nobody approved yet opens on its newest draft
  if (!ref.draft && !readManifest(ref.feature, ref.platform)) {
    const draft = openDrafts(ref.feature, ref.platform).at(-1);
    if (!draft) { notFound(req, res, `No approved table or draft for ${ref.feature} / ${ref.platform}.`); return; }
    res.writeHead(302, { location: `${base({ ...ref, draft })}/${m[4] ?? 'cases'}${m[5] ?? '/'}` }); res.end(); return;
  }
  if (m[4] === 'at' && !ref.draft) {
    if (/^\/(?:coverage\/|results\/)?data\.json(?:\?|$)/.test(m[5] ?? '')) {
      const { body, v } = atJson(ref, isLocal(req.socket.remoteAddress));
      if (new URL(url, 'http://x').searchParams.get('v') === v) { res.writeHead(204, { 'cache-control': 'no-store' }); res.end(); return; }
      sendText(req, res, 200, { 'content-type': 'application/json', 'cache-control': 'no-store', 'x-spec-agent-v2-v': v }, body); return;
    }
    // the AT results view keeps its filter and search in the query (?show=F&q=…)
    if (!/^\/(|coverage\/|results\/)(\?[^#]*)?$/.test(m[5] ?? '')) { res.writeHead(302, { location: `${base(ref)}/at/` }); res.end(); return; }
    sendText(req, res, 200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' }, atPage(ref, isLocal(req.socket.remoteAddress))); return;
  }
  const path = names[m[4]] ?? m[4];
  if (m[4] !== path) { res.writeHead(301, { location: `${base(ref)}/${path}${m[5] ?? '/'}` }); res.end(); return; }
  if (!m[4]) { res.writeHead(302, { location: `${base(ref)}/cases/` }); res.end(); return; }
  const def = defs.find(d => d.path === path);
  if (!def) { notFound(req, res, `No page ${path}.`); return; }
  if (!m[5]) { res.writeHead(301, { location: `${base(ref)}/${path}/` }); res.end(); return; }
  const c = childOf(def, ref);
  if (m[5].startsWith('/__tabs')) { res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' }); res.end(JSON.stringify(Object.fromEntries(defs.map(d => [d.id, tabHtml(d, ref, def.id)])))); return; }
  if (m[5].startsWith('/__check')) {
    const q = new URL(url, 'http://x').searchParams, data = q.has('data');
    c.used = Date.now();
    check(c, data, q.has('fresh')).then(r => {
      if (r.v === q.get('v')) { res.writeHead(204, { 'cache-control': 'no-store' }); res.end(); return; }
      sendText(req, res, 200, { 'content-type': 'application/json', 'cache-control': 'no-store' }, `{"v":${JSON.stringify(r.v)}${data ? `,"data":${r.body}` : ''}}`);
    }, e => { res.writeHead(502, { 'content-type': 'text/plain' }); res.end(String(e?.message ?? e)); });
    return;
  }
  // the child sees every request as local, so the Save rule is enforced here
  if (req.method !== 'GET' && hubMode.on) {
    res.writeHead(403, { 'content-type': 'application/json' }); res.end(JSON.stringify({ error: 'The hub shows the files every computer sent and saves nothing. Save on your own computer\'s pages (node scripts/pages.ts), then send: node scripts/hub.ts push.' })); return;
  }
  if (req.method !== 'GET' && !isLocal(req.socket.remoteAddress)) {
    res.writeHead(403, { 'content-type': 'application/json' }); res.end(JSON.stringify({ error: 'Save works only on the computer running scripts/pages.ts.' })); return;
  }
  await ensure(c);
  if (!c.port) { html200(res, 200); res.end(notAvailable(c, ref)); return; }
  // A page load (GET) that reaches a page process just as it is stopped (a scripts change, idle) is sent once more to
  // the restarted one instead of failing with 502 (Windows, user, 2026-11-09); a Save is never sent twice.
  const forward = (again: boolean): void => {
  const used = c.proc;
  const fwd = request({ host: '127.0.0.1', port: c.port, path: m[5], method: req.method, headers: { ...req.headers, host: `127.0.0.1:${c.port}`, 'x-spec-agent-v2-stamp': String(stampOf(ref.feature)) } }, up => {
    const html = /text\/html/.test(String(up.headers['content-type']));
    if (!html) {
      if (!gz(req) || !textType(up.headers['content-type']) || up.headers['content-encoding']) { res.writeHead(up.statusCode ?? 502, up.headers); up.pipe(res); return; }
      const h = { ...up.headers, 'content-encoding': 'gzip', vary: 'accept-encoding' }; delete h['content-length'];
      res.writeHead(up.statusCode ?? 502, h); up.pipe(createGzip()).pipe(res); return;
    }
    const chunks: Buffer[] = [];
    up.on('data', x => chunks.push(x));
    up.on('end', async () => { try {
      let body = Buffer.concat(chunks).toString('utf8');
      // the version __check will compare with: of the page, or for Cases of its data (it takes data in place, and a
      // page with unsaved edits must not be told the files changed when they did not)
      let v = versionOf(body);
      if (def.id === 'review' && up.statusCode === 200) { try { v = (await check(c, true, false)).v; } catch { /* the page still opens */ } }
      const bar = tabBar(ref, def.id, v);
      // first thing in the body (the plan page is a fragment with no <body> tag: after its <style>)
      body = /<body[^>]*>/i.test(body) ? body.replace(/<body[^>]*>/i, b => b + bar) : body.replace('</style>', b => b + bar);
      // a page opened from another computer cannot save: tell it so before it tries
      if ((def.id === 'review' || def.id === 'design') && !isLocal(req.socket.remoteAddress)) body = body.replace('"save":true', '"save":false');
      sendText(req, res, up.statusCode ?? 200, up.headers, body);
    } catch (e) { failed(res, e); } });
  });
  fwd.on('error', e => {
    // the page broke off after it began: nothing can be resent, so the browser sees a dropped load, not text tacked on
    if (res.headersSent) { res.destroy(); return; }
    // Resend a page load once. Stop the process first only when it is gone: it exited before that was seen, or nothing
    // listens on its port (ECONNREFUSED). A live page that dropped one connection (a reused keep-alive socket closing
    // as it is reused) is asked again as it is, so a Save running on it is never cut off. By process, not port: a
    // restarted page usually gets the same port back, and its other requests failing at that moment must not stop it.
    if (again && req.method === 'GET') {
      const dead = !used || used.exitCode !== null || used.signalCode !== null || (e as NodeJS.ErrnoException).code === 'ECONNREFUSED';
      if (dead && c.proc === used) stopChild(c);
      ensure(c).then(() => { if (c.port) forward(false); else { html200(res, 200); res.end(notAvailable(c, ref)); } }).catch(err => failed(res, err));
      return;
    }
    res.writeHead(502, { 'content-type': 'text/plain' }); res.end(`${def.label}: ${e.message}`);
  });
  if (req.method === 'GET' || req.method === 'HEAD') fwd.end(); else req.pipe(fwd);
  };
  forward(true);
}
const host = lan ? '0.0.0.0' : '127.0.0.1';
// a server taking over from the one before it keeps that port (open pages and the hub's address point at it): it
// waits for the port instead of moving to the next one
let rebinds = 0;
server.on('error', (e: any) => {
  if (e.code === 'EADDRINUSE' && carry.port && rebinds++ < 20) setTimeout(() => server.listen(port, host), 300);
  else if (e.code === 'EADDRINUSE' && port < LAST_PORT) { port++; server.listen(port, host); } else throw e;
});
server.on('listening', () => {
  hand();
  if (carry.port) { console.log(`Spec Agent v2 pages are back with the new code: http://127.0.0.1:${port}/`); return; }
  console.log(`Spec Agent v2 pages: http://127.0.0.1:${port}/  — Ctrl+C to stop`);
  if (cli) console.log(`  ${cli.feature} / ${cli.platform}: http://127.0.0.1:${port}${base(cli)}/cases/`);
  if (!lan) return;
  for (const l of lanLines(port)) console.log(l);
  if (hubMode.on) console.log(`  Hub: this computer hosts the pages for everyone${hubAddress() ? ` at ${hubAddress()}` : ''}${isOwnAddress(hubAddress()) && hubPort() === port ? '' : '   (hub.json does not name this address: node scripts/hub.ts)'}; it follows origin/main every 5 minutes.`);
  console.log(passcode ? `  Passcode for other computers: ${passcode}${arg('passcode') ? '' : '   (kept with this computer\'s hub setting)'}. This computer needs none.`
    : `  No passcode: anyone on the network with the address can open the pages (${hubMode.on ? 'node scripts/hub.ts on --passcode <code>' : '--passcode <code>'} asks for one).`);
  console.log('  The pages travel unencrypted on the network. Review Save is accepted from this computer only.');
});
server.listen(port, host);
// the hub's own pages beside this checkout's (withHub above), for a server with no supervisor (SPEC_AGENT_V2_SUPERVISED=0;
// otherwise the supervisor starts them, above): its lines follow in this terminal, and it stops with this server
if (withHub && standalone()) {
  const h = spawn(process.execPath, [script('hub.ts'), 'serve'], { stdio: 'inherit' });
  process.on('exit', () => { try { h.kill('SIGTERM'); } catch {} });
  h.on('exit', code => { if (code) console.log(`Hub: its pages stopped (code ${code}); this checkout's pages go on. Start them again: node scripts/hub.ts serve`); });
  h.on('error', e => console.log(`Hub: its pages were not started (${e.message}).`));
}
