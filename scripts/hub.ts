// The hub: the one computer that hosts the pages for everyone, and that every computer sends its files to
// (user, 2026-12-11; lib/hub.ts has the rules).
// On any computer:
//   node scripts/hub.ts                         the hub the repo names, whether it answers, and this computer's part
//   node scripts/hub.ts push [<product>[/<feature>] | --run <run dir>] [--light] [--dry-run] [--quiet]
//                                               send this checkout's library/ and at/ to the hub with rsync over SSH
//                                               (cases, results, screenshots, logs, design files; committed or not).
//                                               --light: the small files and 480 px copies of the screenshots only
//                                               (what a run sends after each recorded case); --quiet: say nothing
//                                               unless it fails for a new reason (the asks made in the background)
// On the computer that is to be the hub:
//   node scripts/hub.ts on [--passcode <code> | --no-passcode] [--with-pages | --no-pages]
//                                               mark it (its own setting), make the hub's folder, write hub.json.
//                                               --with-pages: every `node scripts/pages.ts` on this computer also
//                                               starts the hub's pages (one start for both); --no-pages undoes it
//   node scripts/hub.ts serve                   start the hub's pages from that folder (network; a passcode only if one is set);
//                                               starts them again by itself when a pull changed the server's own code
//   node scripts/hub.ts autostart [on|off]      start the hub's pages at login and keep the computer awake for them
//                                               (a LaunchAgent of this account; with no word: whether it is set)
//   node scripts/hub.ts tidy [--quiet]          move aside folders their sender removed, fold in the readings the
//                                               other computers sent (the hub's server does both every 5 minutes)
//   node scripts/hub.ts key [new]               the shared key pushes sign in with (hub-key/): whether the hub accepts
//                                               it, installing it there if not; `new` makes another pair to commit
//   node scripts/hub.ts off                     stop being the hub (the folder and its files stay)
//   node scripts/hub.ts address [<url>]         write hub.json again with this computer's address (or the one given)
//   node scripts/hub.ts pull [--quiet]          fast-forward this checkout's code to origin/main (the hub's server does it)
import { ROOT, arg } from './lib/library.ts';
import { DEFAULT_PORT, PUSH_KEY, SYNCED, freeSpace, hubAddress, hubFile, hubFolder, hubPort, hubSetting, hubSsh, installPushKey, isOwnAddress, lastPull, newPushKey, pushKeyInstalled, pushKeyPrint, lastPush, mergeState, ownAddress, pullLine, pullOnce, pushLine, pushMarks, pushOnce,
  recordPull, recordPush, setHub, setupHubFolder, hubPackages, size, tidy, writeHubAddress } from './lib/hub.ts';
import { settingsFile } from './lib/settings.ts';
import { execFileSync, spawn, spawnSync } from 'node:child_process';
import { supervise, supervised } from './lib/supervise.ts';
import { existsSync, mkdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { STATE_HOME } from './lib/legacy-names.ts';
import { join, relative } from 'node:path';

const [cmd, value] = process.argv.slice(2).filter((a, i, all) => !a.startsWith('--') && all[i - 1] !== '--passcode' && all[i - 1] !== '--run');
const has = (flag: string) => process.argv.includes(flag);

const answers = async (address: string): Promise<string> => {
  try {
    const r = await fetch(new URL('/__hub', address), { signal: AbortSignal.timeout(3_000) });
    if (r.status === 401) return 'its pages answer (they ask for the passcode)';
    const j: any = r.ok ? await r.json().catch(() => ({})) : {};
    return j.spec_agent_v2 ? (j.hub_computer ? 'its pages answer' : 'pages answer there, but not the hub\'s: on the hub, node scripts/hub.ts serve') : `something else answers there (HTTP ${r.status})`;
  } catch { return 'its pages do not answer from this computer (on the hub: node scripts/hub.ts serve)'; }
};
// A first copy of this checkout's files into the hub's folder without using disk: APFS clones (cp -c), which keep
// each file's time. Only when both are on one volume; otherwise `hub.ts push` copies them.
function seed(folder: string): string[] {
  const did: string[] = [];
  for (const d of SYNCED) {
    const from = join(ROOT, d), to = join(folder, d);
    if (!existsSync(from) || existsSync(to)) continue;
    if (process.platform === 'darwin' && statSync(ROOT).dev === statSync(folder).dev) { execFileSync('cp', ['-Rcp', from, to], { stdio: 'inherit' }); did.push(`${d}/: this checkout's files cloned in (no extra disk used)`); }
  }
  return did;
}

// Start at login (macOS): a LaunchAgent of this account that runs `hub.ts serve` from the hub's own folder under
// `caffeinate -is`, so the computer does not sleep while it serves. Its output goes to the state folder.
const AGENT = 'com.spec-agent-v2.hub', agentFile = () => join(homedir(), 'Library', 'LaunchAgents', `${AGENT}.plist`);
const xml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
function agentPlist(folder: string): string {
  const args = ['/usr/bin/caffeinate', '-is', process.execPath, join(folder, 'scripts', 'hub.ts'), 'serve'], log = join(STATE_HOME, 'hub-serve.log');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">\n<plist version="1.0"><dict>\n`
    + `<key>Label</key><string>${AGENT}</string>\n<key>ProgramArguments</key><array>${args.map(a => `<string>${xml(a)}</string>`).join('')}</array>\n`
    + `<key>WorkingDirectory</key><string>${xml(folder)}</string>\n<key>RunAtLoad</key><true/>\n<key>KeepAlive</key><dict><key>SuccessfulExit</key><false/></dict>\n`
    + `<key>StandardOutPath</key><string>${xml(log)}</string>\n<key>StandardErrorPath</key><string>${xml(log)}</string>\n</dict></plist>\n`;
}
const launchctl = (...a: string[]) => { try { execFileSync('launchctl', a, { stdio: ['ignore', 'pipe', 'pipe'] }); return true; } catch { return false; } };

if (!cmd) {
  const a = hubAddress(), s = hubSetting();
  console.log(`Hub (hub.json, committed): ${!a ? 'none named. On the computer that is to be the hub: node scripts/hub.ts on' : `${a}${isOwnAddress(a) ? ' (this computer)' : ''}`}`);
  if (a) console.log(`  ${await answers(a)}`);
  if (a && !s.on) console.log(`  Files go to ${hubSsh() ?? '(no ssh account in hub.json)'} with: node scripts/hub.ts push   (${existsSync(join(ROOT, PUSH_KEY)) ? 'signed in with the repo\'s own key, hub-key/: nothing to set up' : 'this checkout has no push key yet: git pull'})`);
  console.log(`This computer: ${s.on ? `is the hub (since ${s.since?.slice(0, 10) ?? '?'}); ${s.passcode ? `passcode for other computers: ${s.passcode}` : 'no passcode (node scripts/hub.ts on --passcode <code> sets one)'}` : 'is not the hub'}   (${settingsFile()})`);
  if (s.on) {
    if (!isOwnAddress(a)) console.log(`  hub.json does not name this computer (${ownAddress(hubPort() ?? DEFAULT_PORT)}): node scripts/hub.ts address, then commit hub.json.`);
    const f = hubFolder();
    console.log(`  Folder: ${f}${existsSync(join(f, '.git')) ? '' : '   (not made yet: node scripts/hub.ts on)'}`);
    const p = lastPull(); if (p) console.log(`  Code: last pull ${p.at.slice(0, 16).replace('T', ' ')} UTC, ${pullLine(p)}`);
    const free = freeSpace(existsSync(f) ? f : homedir());
    if (free !== undefined) console.log(`  Disk: ${size(free)} free${free < 20e9 ? '   (under 20 GB: the originals of old runs are the first thing to move off this disk)' : ''}`);
    console.log(`  Push key (hub-key/): ${!existsSync(join(f, PUSH_KEY + '.pub')) ? 'not in the hub\'s folder yet (it comes with the next pull of origin/main)' : pushKeyInstalled(f) ? 'accepted here, limited to sending files into the folder' : 'not installed: node scripts/hub.ts key'}`);
    console.log(`  Starts with pages.ts: ${s.withPages ? 'yes' : 'no (node scripts/hub.ts on --with-pages)'}; at login: ${existsSync(agentFile()) ? 'yes' : 'no (node scripts/hub.ts autostart on)'}`);
    const marks = pushMarks(f);
    console.log(marks.length ? '  Files last sent by:' : '  No computer has sent files yet.');
    for (const m of marks) for (const r of m.running ?? []) console.log(`    running on ${m.computer}: ${r.run.replace(/^library\//, '')}, ${r.done} of ${r.total} cases recorded, last at ${r.at.slice(0, 16).replace('T', ' ')} UTC`);
    for (const m of marks) console.log(`    ${m.computer.padEnd(24)} ${m.at.slice(0, 16).replace('T', ' ')} UTC   ${m.scope}${m.files !== undefined ? `, ${m.files} file${m.files === 1 ? '' : 's'}${m.bytes ? ` (${size(m.bytes)})` : ''}` : ''}`);
  } else if (isOwnAddress(a)) console.log('  hub.json names this computer, but it is not marked as the hub: node scripts/hub.ts on');
  const lp = lastPush();
  if (lp) console.log(`Last push from this checkout: ${lp.at.slice(0, 16).replace('T', ' ')} UTC, ${lp.what}: ${lp.line}${!lp.ok && lp.last_ok ? `   (last one that arrived: ${lp.last_ok.slice(0, 16).replace('T', ' ')} UTC)` : ''}`);
} else if (cmd === 'on') {
  const s = setHub(true, has('--no-passcode') ? null : arg('passcode'), has('--with-pages') ? true : has('--no-pages') ? false : undefined);
  if (!isOwnAddress(hubAddress())) { writeHubAddress(ownAddress(hubPort() ?? DEFAULT_PORT)); console.log(`${relative(process.cwd(), hubFile())}: now names this computer (${hubAddress()}, files to ${hubSsh()}). Commit and push it.`); }
  else if (!hubSsh()) { writeHubAddress(hubAddress()!); console.log(`${relative(process.cwd(), hubFile())}: added where files are sent (${hubSsh()}). Commit and push it.`); }
  const folder = hubFolder();
  for (const l of [...setupHubFolder(folder), ...seed(folder), ...installPushKey(folder)]) console.log(`  ${l}`);
  console.log(`This computer is the hub. Folder: ${folder}. ${s.passcode ? `Passcode for other computers: ${s.passcode}   (--no-passcode drops it)` : 'No passcode: anyone on the network with the address can open its pages (--passcode <code> sets one).'}`);
  console.log(`Other computers send files over SSH: turn on Remote Login here (System Settings › General › Sharing). They sign in with the repo's own key (hub-key/)${pushKeyInstalled(folder) ? ', which this computer now accepts for sending files only' : existsSync(join(ROOT, PUSH_KEY)) ? ': commit and push it, and this computer accepts it after its next pull' : ': make it with node scripts/hub.ts key new'}; nothing is typed on them.`);
  console.log(s.withPages ? 'The hub\'s pages start with every node scripts/pages.ts on this computer.' : 'Start the hub\'s pages: node scripts/hub.ts serve   (or with this checkout\'s own pages: node scripts/pages.ts --hub; always so: node scripts/hub.ts on --with-pages)');
} else if (cmd === 'off') {
  setHub(false);
  console.log(`This computer is no longer the hub; stop its pages (Ctrl+C where hub.ts serve runs). ${hubFolder()} and its files stay.`);
  if (isOwnAddress(hubAddress())) console.log(`hub.json still names it (${hubAddress()}): on the new hub, node scripts/hub.ts on, and commit hub.json.`);
} else if (cmd === 'address') {
  const a = writeHubAddress(value ?? ownAddress(hubPort() ?? DEFAULT_PORT));
  console.log(`${relative(process.cwd(), hubFile()) || hubFile()}: ${a}${hubSsh() ? `, files to ${hubSsh()}` : ''}\nCommit and push it: every checkout knows the hub after its next pull.`);
} else if (cmd === 'pull') {
  // --quiet (the server's own calls): say only what is new, not the same refusal every 5 minutes
  const before = lastPull(), p = pullOnce(), quiet = process.argv.includes('--quiet'); recordPull(p);
  if (!quiet || (p.state !== 'current' && (p.state === 'updated' || !before || pullLine(before) !== pullLine(p)))) console.log(`Hub: ${pullLine(p)}`);
  if (p.state === 'updated' && p.scripts) console.log(supervised() ? 'Hub: the pages server itself changed; it starts again by itself.' : 'Hub: the pages server itself changed; if it is running it starts again by itself (started with SPEC_AGENT_V2_SUPERVISED=0: stop it and start it again).');
} else if (cmd === 'push') {
  const quiet = has('--quiet'), run = arg('run'), dryRun = has('--dry-run');
  const p = pushOnce({ scope: run ? undefined : value, run, tier: has('--light') ? 'light' : 'full', dryRun, check: !quiet, progress: !quiet && !!process.stderr.isTTY });
  const before = lastPush(), what = `${run ?? value ?? 'everything'}${has('--light') ? ' (light)' : ''}`;
  if (!dryRun && !p.busy) recordPush(p, what);
  // in the background a failure is said once, not at every recorded case
  if (!quiet || (!p.ok && !p.busy && before?.line !== pushLine(p))) console.log(`Hub: ${pushLine(p)}`);
  if (!p.ok && !quiet) process.exit(1);
} else if (cmd === 'tidy') {
  if (!hubSetting().on) { console.error('This computer is not marked as the hub: node scripts/hub.ts on'); process.exit(2); }
  const moved = tidy(), merged = mergeState();
  for (const l of installPushKey()) console.log(`Hub: ${l}`);   // the key a pull brought (lib/hub.ts › PUSH KEY)
  if (moved.length) console.log(`Hub: moved aside (removed by the computer that sent them, kept in ${join(hubFolder(), 'removed')}): ${moved.join(', ')}`);
  if (merged) console.log(`Hub: ${merged} reading${merged === 1 ? '' : 's'} from other computers folded in (eBug statuses, TR details, crash and known-bug readings).`);
  if (!moved.length && !merged && !has('--quiet')) console.log('Hub: nothing to tidy.');
} else if (cmd === 'key') {
  const on = hubSetting().on, sandbox = process.platform === 'darwin' && existsSync('/usr/bin/sandbox-exec');
  if (value === 'new') {
    if (!on) { console.error('A new push key is made on the hub: there, node scripts/hub.ts key new'); process.exit(2); }
    newPushKey();
    console.log(`${PUSH_KEY} and ${PUSH_KEY}.pub: a new key (${pushKeyPrint()}). Commit and push both. The hub installs it at its next pull (within 5 minutes while its pages run) and the old key stops working there; other computers send again after their own git pull.`);
  } else if (value) { console.error('Usage: node scripts/hub.ts key [new]'); process.exit(2); }
  else {
    const print = pushKeyPrint();
    console.log(`Push key (${PUSH_KEY}, committed): ${print ?? 'none in this checkout' + (on ? ': node scripts/hub.ts key new, then commit and push' : ': git pull')}`);
    if (on) {
      const f = hubFolder(), there = pushKeyPrint(f);
      for (const l of installPushKey(f)) console.log(`  ${l}`);
      console.log(`  The hub's folder has ${!there ? 'no key yet (it comes with the next pull of origin/main)' : there === print ? 'the same key' : `another key (${there}): what is on origin/main is what the hub accepts`}; ${pushKeyInstalled(f) ? `it is accepted for sending files into ${f} only${sandbox ? '' : ' (checked by scripts/hub-gate.ts; without the macOS sandbox, a sender could also write the folder\'s code)'}` : 'it is not installed'}.`);
    } else if (print) console.log('  node scripts/hub.ts push signs in with it; on the hub, node scripts/hub.ts key shows whether it is accepted.');
  }
} else if (cmd === 'autostart') {
  if (process.platform !== 'darwin') { console.error('autostart is for macOS (a LaunchAgent); on another system start `node scripts/hub.ts serve` from its own service manager.'); process.exit(2); }
  const f = agentFile(), uid = process.getuid!();
  if (!value) console.log(existsSync(f) ? `The hub's pages start at login (${f}).` : 'The hub\'s pages do not start at login: node scripts/hub.ts autostart on');
  else if (value === 'on') {
    if (!hubSetting().on) { console.error('This computer is not marked as the hub: node scripts/hub.ts on'); process.exit(2); }
    const folder = hubFolder();
    if (!existsSync(join(folder, 'scripts', 'hub.ts'))) { console.error(`${folder} is not made yet: node scripts/hub.ts on`); process.exit(2); }
    mkdirSync(join(homedir(), 'Library', 'LaunchAgents'), { recursive: true }); mkdirSync(STATE_HOME, { recursive: true });
    launchctl('bootout', `gui/${uid}/${AGENT}`);
    writeFileSync(f, agentPlist(folder));
    const up = launchctl('bootstrap', `gui/${uid}`, f);
    console.log(`${f} written. ${up ? 'The hub\'s pages are starting now and will start at every login' : 'It could not be loaded now (launchctl); it starts at the next login'}; output: ${join(STATE_HOME, 'hub-serve.log')}`);
    console.log('Stop a hub you started by hand first (Ctrl+C where hub.ts serve or pages.ts --hub runs): only one can hold the port.');
  } else if (value === 'off') {
    launchctl('bootout', `gui/${uid}/${AGENT}`); rmSync(f, { force: true });
    console.log('The hub\'s pages no longer start at login, and the ones it started are stopped.');
  } else { console.error('Usage: node scripts/hub.ts autostart [on|off]'); process.exit(2); }
} else if (cmd === 'serve') {
  if (!hubSetting().on) { console.error('This computer is not marked as the hub: node scripts/hub.ts on'); process.exit(2); }
  const folder = hubFolder();
  if (!existsSync(join(folder, 'scripts', 'pages.ts'))) { console.error(`${folder} is not made yet: node scripts/hub.ts on`); process.exit(2); }
  // the server ends with RESTART when its own code changed in a pull and is started again; when the new code does not
  // start, pull and try again (lib/supervise.ts): the server that does the pulling is the one that is down
  supervise({ args: [join(folder, 'scripts', 'pages.ts'), '--hub', ...process.argv.slice(3)], cwd: folder, env: { SPEC_AGENT_V2_HUB_SERVE: '1' },
    before: () => { for (const l of hubPackages(folder)) console.log(`Hub: ${l}`); },   // also after a pull changed what the pages need
    onFail: () => { spawnSync(process.execPath, [join(folder, 'scripts', 'hub.ts'), 'pull', '--quiet'], { cwd: folder, stdio: 'inherit', timeout: 150_000 }); },
    say: l => console.log(l.replace(/^Pages:/, 'Hub: its pages')) });
} else { console.error('Usage: node scripts/hub.ts [push [<product>[/<feature>] | --run <run dir>] [--light] [--dry-run] | on [--passcode <code> | --no-passcode] [--with-pages] | serve | autostart [on|off] | tidy | key [new] | off | address [<url>] | pull]'); process.exit(2); }
