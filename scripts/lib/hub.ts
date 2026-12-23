// The hub (user, 2026-12-11): one computer that hosts the pages for everyone, so the Dashboard there is complete.
//   - Which computer is the hub is that computer's own setting (settings.json › hub, outside the repo): it marks
//     itself with `node scripts/hub.ts on`, and nothing in git can make a computer a hub.
//   - Where the hub is, is committed: hub.json at the repo root holds only its address, so every checkout knows it
//     after a pull. Its pages ask for no passcode unless the hub's owner chose one (user, 2026-12-22); a chosen one is never in git.
//   - Sending files asks a pushing computer for nothing (user, 2026-12-18: no password, no passcode, no file to hand
//     over). One SSH key is committed, hub-key/: every checkout has it after a pull and `hub.ts push` signs in with
//     it. On the hub it is installed limited to scripts/hub-gate.ts, so it only lets rsync write into the hub
//     folder's data (PUSH KEY below). Having the repo is what lets a computer send.
//   - Files are synced with rsync over SSH, not with git (user, 2026-12-11): every working computer sends its library/
//     and at/ folders (cases, results, run screenshots, logs, design boards and captures) straight to the hub with
//     `hub.ts push`, committed or not. A file that is newer on the hub is never replaced, and nothing is deleted there
//     (a run or eBug folder its sender removed is moved aside, `tidy` below).
//   - A push is light or full (user, 2026-12-17: files reach the hub while a run is going, not only at its end).
//     Light: the small files (results, run state, plans, reports, cases, eBug drafts and their images, knowledge) and a
//     480 px copy of each run screenshot (`<run>/.thumbs/`), sent after a recorded case and on a timer. Full: the
//     original screenshots, logs and recordings too, sent at a checkpoint and at the wrap-up. See TIERS.
//   - The hub keeps them in its own folder (hub.json › folder, under the hub account's home), never in a working
//     checkout: a clone of this repo whose library/ and at/ git leaves alone (sparse checkout), so git only keeps the
//     hub's code on origin/main (pullOnce below) and rsync owns the data. The hub's pages server runs from that
//     folder (`hub.ts serve`): network sharing (with the hub's passcode when one is chosen), on the address's port, and it saves nothing.
// SPEC_AGENT_V2_HUB_FILE overrides hub.json's path (tests); the setting follows SPEC_AGENT_V2_SETTINGS.
import { STATE_HOME } from './legacy-names.ts';
import { ROOT } from './library.ts';
import { settingsFile } from './settings.ts';
import { importClosure } from './supervise.ts';
import { execFileSync, spawn } from 'node:child_process';
import { chmodSync, copyFileSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync, statSync, unlinkSync, utimesSync, writeFileSync } from 'node:fs';
import { homedir, hostname, tmpdir, userInfo } from 'node:os';
import { dirname, join, relative, resolve, sep } from 'node:path';

export const DEFAULT_PORT = 4386;
export const hubFile = () => process.env.SPEC_AGENT_V2_HUB_FILE || join(ROOT, 'hub.json');
const json = (f: string): any => { try { return JSON.parse(readFileSync(f, 'utf8')); } catch { return undefined; } };

/** An address as hub.json keeps it: http(s), a host, a port, no path. Undefined when it is not one. */
export function cleanAddress(text: string | undefined): string | undefined {
  if (!text) return undefined;
  try {
    const u = new URL(/^[a-z]+:\/\//i.test(text.trim()) ? text.trim() : `http://${text.trim()}`);
    if (!/^https?:$/.test(u.protocol) || !u.hostname || u.username || u.password) return undefined;
    return `${u.protocol}//${u.hostname}:${u.port || DEFAULT_PORT}/`;
  } catch { return undefined; }
}

/** The hub's address from the committed hub.json; undefined when the repo names no hub. */
export const hubAddress = (): string | undefined => cleanAddress(json(hubFile())?.address);
export const hubPort = (): number | undefined => { const a = hubAddress(); return a ? Number(new URL(a).port) : undefined; };

export const DEFAULT_FOLDER = 'spec-agent-v2-hub';
const cleanFolder = (f: unknown) => typeof f === 'string' && /^[\w.-]+(\/[\w.-]+)*$/.test(f) && !f.split('/').includes('..') ? f : DEFAULT_FOLDER;
const cleanSsh = (s: unknown) => typeof s === 'string' && /^[\w.-]+@[\w.-]+$/.test(s) ? s : undefined;
/** Where the hub keeps everyone's files, as a path under the hub account's home (hub.json › folder). */
export const hubFolderName = (): string => cleanFolder(json(hubFile())?.folder);
/** The same on the hub itself. */
export const hubFolder = (): string => join(homedir(), hubFolderName());
/** The account and host rsync signs in to (hub.json › ssh, `user@host`). */
export const hubSsh = (): string | undefined => cleanSsh(json(hubFile())?.ssh);

/** Write hub.json (a repo file: it reaches the other computers when it is committed and pushed). */
export function writeHubAddress(address: string, ssh?: string): string {
  const a = cleanAddress(address); if (!a) throw new Error(`Not an address: ${address} (expected e.g. http://my-mac.local:${DEFAULT_PORT})`);
  const login = cleanSsh(ssh) ?? (isOwnAddress(a) ? `${userInfo().username}@${new URL(a).hostname}` : hubSsh());
  writeFileSync(hubFile(), JSON.stringify({
    about: 'The computer that hosts the Spec Agent v2 pages for everyone (scripts/hub.ts). address: its pages. ssh and folder: where `hub.ts push` sends files with rsync (the folder is under that account\'s home). A computer is the hub when its own setting says so. No passcode is committed, and the one key that is (hub-key/) can only send files into that folder.',
    address: a, ...(login ? { ssh: login } : {}), folder: hubFolderName(),
  }, null, 2) + '\n');
  return a;
}

/** The address other computers reach this one at: its Bonjour name, which survives a new IP address. */
export function ownAddress(port = DEFAULT_PORT): string {
  let name = '';
  try { if (process.platform === 'darwin') name = execFileSync('scutil', ['--get', 'LocalHostName'], { encoding: 'utf8' }).trim(); } catch {}
  name ||= hostname().replace(/\.local$/i, '');
  return `http://${name}.local:${port}/`;
}
/** Does this address name this computer? (By host name only: an IP address in hub.json is not checked.) */
export function isOwnAddress(address: string | undefined): boolean {
  if (!address) return false;
  const host = new URL(address).hostname.toLowerCase(), own = new URL(ownAddress()).hostname.toLowerCase();
  return host === own || host === hostname().toLowerCase();
}

export type HubSetting = { on: boolean; passcode?: string; since?: string; withPages?: boolean };
/** This computer's own hub setting. */
export function hubSetting(): HubSetting {
  const h = json(settingsFile())?.hub;
  return h && typeof h === 'object' ? { on: h.on === true, passcode: h.passcodeChosen === true && typeof h.passcode === 'string' ? h.passcode : undefined, since: h.since, ...(h.withPages === true ? { withPages: true } : {}) } : { on: false };
}
export const isHub = () => hubSetting().on;

/** Mark (or unmark) this computer as the hub. No passcode unless one is chosen (user, 2026-12-22): a given one is kept
 *  until `null` drops it. One made by the code before that date (no `passcodeChosen`) is not read. */
export function setHub(on: boolean, passcode?: string | null, withPages?: boolean): HubSetting {
  const f = settingsFile(), all = json(f) ?? {}, was = hubSetting(), pages = withPages ?? was.withPages, code = passcode === null ? undefined : passcode ?? was.passcode;
  const next: HubSetting = on
    ? { on: true, ...(code ? { passcode: code } : {}), since: was.on && was.since ? was.since : new Date().toISOString(), ...(pages ? { withPages: true } : {}) }
    : { on: false, ...(code ? { passcode: code } : {}) };
  mkdirSync(dirname(f), { recursive: true });
  writeFileSync(f, JSON.stringify({ ...all, hub: { ...next, ...(next.passcode ? { passcodeChosen: true } : {}) } }, null, 2) + '\n');
  try { chmodSync(f, 0o600); } catch {}   // it may hold a passcode
  return next;
}

// ---- following origin/main ---------------------------------------------------------------------------------------
// The hub shows what was pushed, so it fast-forwards its checkout by itself. It never merges, rebases or discards:
//   - only on the branch that follows origin's default branch, and only a fast-forward;
//   - local commits not yet pushed (ahead) or anything mid-merge: left alone, reported;
//   - local changes to files the new commits also change: git refuses the fast-forward and nothing moves. The one
//     exception is the roadmap's own output (library/<product>/releases.json, library/<product>/<feature>/release.json),
//     which the pages server rewrites from the Kanban sheet every few hours: those are put in a named stash (kept, never
//     dropped) so the hub does not stop following main each time another computer commits its own read.
export type Pull =
  | { state: 'current' }
  | { state: 'updated'; from: string; to: string; commits: number; stashed: string[]; scripts: boolean }
  | { state: 'blocked'; why: string; files?: string[] }
  | { state: 'failed'; why: string };

const ROADMAP_FILE = /^library\/[^/]+\/(releases\.json|[^/]+\/release\.json)$/;

export function pullOnce(cwd = ROOT, branch = 'main'): Pull {
  const git = (...a: string[]) => execFileSync('git', a, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 120_000 }).trim();
  const lines = (s: string) => s.split('\n').filter(Boolean);
  try {
    if (git('rev-parse', '--abbrev-ref', 'HEAD') !== branch) return { state: 'blocked', why: `not on ${branch}` };
    const gitDir = git('rev-parse', '--absolute-git-dir');
    if (['MERGE_HEAD', 'rebase-merge', 'rebase-apply', 'CHERRY_PICK_HEAD'].some(x => existsSync(join(gitDir, x)))) return { state: 'blocked', why: 'a merge or rebase is under way' };
    try { git('fetch', '--quiet', 'origin', branch); } catch (e) { return { state: 'failed', why: `fetch: ${firstLine(e)}` }; }
    const from = git('rev-parse', 'HEAD'), to = git('rev-parse', `origin/${branch}`);
    if (from === to) return { state: 'current' };
    const [ahead, behind] = git('rev-list', '--left-right', '--count', `HEAD...origin/${branch}`).split(/\s+/).map(Number);
    if (!behind) return { state: 'current' };
    if (ahead) return { state: 'blocked', why: `${ahead} local commit${ahead === 1 ? '' : 's'} not pushed` };
    const incoming = new Set(lines(git('diff', '--name-only', `HEAD..origin/${branch}`)));
    const dirty = lines(git('diff', '--name-only', 'HEAD')).filter(f => incoming.has(f));
    const own = dirty.filter(f => !ROADMAP_FILE.test(f)), roadmap = dirty.filter(f => ROADMAP_FILE.test(f));
    if (own.length) return { state: 'blocked', why: 'local changes to files the new commits change', files: own };
    // an untracked file the new commits add would be overwritten: git refuses that itself (caught below)
    if (roadmap.length) git('stash', 'push', '--quiet', '-m', `hub: roadmap files before pull ${new Date().toISOString().slice(0, 10)}`, '--', ...roadmap);
    try { git('merge', '--ff-only', '--quiet', `origin/${branch}`); }
    catch (e) {
      if (roadmap.length) { try { git('stash', 'pop', '--quiet'); } catch {} }
      return { state: 'blocked', why: firstLine(e) };
    }
    // the server's own code: its script and every lib file it imports, as they are after the pull (lib/supervise.ts)
    const server = new Set([...importClosure(join(cwd, 'scripts', 'pages.ts'))].map(f => relative(cwd, f).split(sep).join('/')));
    return { state: 'updated', from, to, commits: behind, stashed: roadmap, scripts: [...incoming].some(f => server.has(f) || f === 'scripts/pages.ts') };
  } catch (e) { return { state: 'failed', why: firstLine(e) }; }
}
const firstLine = (e: unknown) => { const x = e as { stderr?: string; message?: string }; return String(x?.stderr || x?.message || e).split('\n').map(s => s.trim()).find(Boolean) ?? 'unknown error'; };

/** One line for the server's log and `hub.ts`. */
export function pullLine(p: Pull): string {
  if (p.state === 'current') return 'up to date with origin/main';
  if (p.state === 'updated') return `pulled ${p.commits} commit${p.commits === 1 ? '' : 's'} (${p.from.slice(0, 8)} → ${p.to.slice(0, 8)})${p.stashed.length ? `; ${p.stashed.length} roadmap file${p.stashed.length === 1 ? '' : 's'} of this computer kept in git stash` : ''}`;
  return `${p.state === 'blocked' ? 'not pulled' : 'pull failed'}: ${p.why}${p.state === 'blocked' && p.files ? ` (${p.files.slice(0, 5).join(', ')}${p.files.length > 5 ? `, +${p.files.length - 5}` : ''})` : ''}`;
}

// the newest pull, for `hub.ts` to show
const pullFile = () => join(process.env.SPEC_AGENT_V2_SETTINGS ? dirname(settingsFile()) : STATE_HOME, 'hub-pull.json');
export function recordPull(p: Pull) { try { mkdirSync(dirname(pullFile()), { recursive: true }); writeFileSync(pullFile(), JSON.stringify({ at: new Date().toISOString(), ...p }, null, 1)); } catch {} }
export const lastPull = (): (Pull & { at: string }) | undefined => json(pullFile());

// ---- the hub's own folder ----------------------------------------------------------------------------------------
const run = (cwd: string, cmd: string, ...a: string[]) => execFileSync(cmd, a, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 << 20 }).trim();
/** What rsync owns in the hub's folder and git leaves alone there. */
export const SYNCED = ['library', 'at'];

/** Make the hub's folder: a clone of this checkout for the code, with library/ and at/ left out of git's hands.
 *  Returns what it did, one line each; a folder that is already there is only checked. */
export function setupHubFolder(folder = hubFolder(), from = ROOT): string[] {
  const did: string[] = [];
  if (!existsSync(join(folder, '.git'))) {
    if (existsSync(folder) && readdirSync(folder).length) throw new Error(`${folder} exists and is not the hub's folder: move it away or name another folder in hub.json.`);
    mkdirSync(dirname(folder), { recursive: true });
    run(from, 'git', 'clone', '--quiet', '--no-checkout', from, folder);
    did.push(`made ${folder} (a clone for the hub's code)`);
  }
  // follow GitHub, not the working checkout, and follow it again after the repository moved
  try { const want = run(from, 'git', 'remote', 'get-url', 'origin'); if (run(folder, 'git', 'remote', 'get-url', 'origin') !== want) { run(folder, 'git', 'remote', 'set-url', 'origin', want); did.push(`origin is now ${want}`); } } catch {}
  // library/ and at/ stay out of the checkout and git never looks at the files rsync puts there
  run(folder, 'git', 'config', 'sparse.expectFilesOutsideOfPatterns', 'true');
  run(folder, 'git', 'sparse-checkout', 'set', '--no-cone', '/*', ...SYNCED.map(d => `!/${d}/`));
  if (!existsSync(join(folder, 'scripts'))) { run(folder, 'git', 'checkout', '--quiet', 'main'); did.push('checked out the code (main)'); }
  try {
    const ex = join(folder, '.git', 'info', 'exclude'); let t = existsSync(ex) ? readFileSync(ex, 'utf8') : '';
    for (const line of ['/node_modules', '/pushes/', '/state-in/', '/removed/']) if (!t.split('\n').includes(line)) t = `${t.replace(/\n?$/, '\n')}${line}\n`;
    writeFileSync(ex, t);
  } catch {}
  // its own node_modules (the pages keep their caches there), never a link into a working checkout that may move
  const mods = join(folder, 'node_modules');
  let linked = false; try { linked = lstatSync(mods).isSymbolicLink(); } catch {}
  if (linked) { unlinkSync(mods); did.push('node_modules: the link into a working checkout is gone'); }
  if (!existsSync(mods)) { mkdirSync(mods, { recursive: true }); did.push('made its own node_modules (page caches)'); }
  did.push(...hubPackages(folder));
  return did;
}
/** The packages the hub's pages need (2026-12-17: the hub's Cases page did not start, exceljs was never installed in
 *  its folder). Installed with npm from the folder's own package-lock.json when one of package.json's dependencies is
 *  missing or the lock file is newer than the last install; the page caches under node_modules/.cache stay. */
export function hubPackages(folder = hubFolder()): string[] {
  try {
    const deps = Object.keys(json(join(folder, 'package.json'))?.dependencies ?? {}), mods = join(folder, 'node_modules');
    const at = (f: string) => { try { return statSync(f).mtimeMs; } catch { return 0; } };
    if (!deps.length || (deps.every(d => existsSync(join(mods, d, 'package.json'))) && at(join(mods, '.package-lock.json')) >= at(join(folder, 'package-lock.json')))) return [];
    execFileSync(process.platform === 'win32' ? 'npm.cmd' : 'npm', ['install', '--omit=dev', '--no-audit', '--no-fund', '--loglevel=error'], { cwd: folder, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 600_000, shell: process.platform === 'win32' });
    return [`installed the packages its pages need (${deps.join(', ')})`];
  } catch (e) { return [`its packages could not be installed (${firstLine(e)}): in ${folder}, npm install --omit=dev`]; }
}

// ---- PUSH KEY: the shared key a push signs in with ----------------------------------------------------------------
// hub-key/push_ed25519 (+ .pub) is committed (the one exception pr-check.ts makes to "no credentials"). It is safe to
// hold because of how the hub installs it: one line in the hub account's ~/.ssh/authorized_keys, marked KEY_MARK, with
// `restrict` and scripts/hub-gate.ts of the hub's folder as its forced command (see that file for what it lets through).
//   - Pushing computer: the key is copied to the state folder with the 0600 mode ssh insists on (git keeps no modes) and
//     offered beside the computer's own keys, so a computer that ran ssh-copy-id before 2026-12-18 keeps working.
//     A hub seen for the first time is trusted as it answers (accept-new): nobody is asked anything.
//   - Hub: installPushKey writes the line from the hub folder's own copy, so only what is on origin/main is ever
//     installed. `hub.ts on`, `hub.ts key` and the hub's tidy (every 5 minutes) call it; unchanged, it writes nothing.
//   - A new key (someone left, the key leaked): on the hub `node scripts/hub.ts key new`, commit and push. The hub
//     installs it at its next pull and the old key stops working there; other computers send again after their pull.
export const PUSH_KEY = 'hub-key/push_ed25519', KEY_MARK = 'spec-agent-v2-hub-push';
const text = (f: string): string | undefined => { try { return readFileSync(f, 'utf8'); } catch { return undefined; } };
/** The ssh options that offer the repo's key, '' when the checkout has none (or its state folder cannot be named to ssh). */
function pushKeyArg(from = ROOT): string {
  try {
    const want = text(join(from, PUSH_KEY))?.replace(/\r\n/g, '\n');
    if (!want) return '';
    const to = join(stateDir(), 'hub-push-key');
    if (text(to) !== want) { mkdirSync(dirname(to), { recursive: true }); rmSync(to, { force: true }); writeFileSync(to, want, { mode: 0o600 }); }
    chmodSync(to, 0o600);
    // rsync splits its -e string at spaces: a path under the home folder is given as ~/…, which ssh opens itself
    const named = to.startsWith(homedir() + sep) ? `~/${relative(homedir(), to).split(sep).join('/')}` : to;
    return /\s/.test(named) ? '' : ` -i ${named}`;
  } catch { return ''; }
}
/** On the hub: let the repo's key send files, and nothing else. Returns what changed, one line each. */
export function installPushKey(folder = hubFolder(), file = join(homedir(), '.ssh', 'authorized_keys')): string[] {
  const [type, key] = text(join(folder, `${PUSH_KEY}.pub`))?.trim().split(/\s+/) ?? [], gate = join(folder, 'scripts', 'hub-gate.ts');
  if (!type || !key || !/^[\w-]+$/.test(type) || !/^[\w+\/=]+$/.test(key) || !existsSync(gate)) return [];
  if (/["\\\n$`]/.test(process.execPath + gate)) return [`the push key is not installed: a path holds a character authorized_keys cannot carry (${gate})`];
  const line = `command="\\"${process.execPath}\\" --no-warnings \\"${gate}\\"",restrict ${type} ${key} ${KEY_MARK}`;
  try {
    const had = text(file) ?? '', lines = had.split('\n'), mine = lines.filter(l => l.trim().endsWith(` ${KEY_MARK}`));
    if (mine.length === 1 && mine[0] === line) return [];
    const rest = lines.filter(l => !l.trim().endsWith(` ${KEY_MARK}`)).join('\n').replace(/\n*$/, '');
    mkdirSync(dirname(file), { recursive: true, mode: 0o700 });
    writeFileSync(file, `${rest ? `${rest}\n` : ''}${line}\n`, { mode: 0o600 }); chmodSync(file, 0o600);
    return [`${file}: the repo's push key ${mine.length ? 'is replaced by the one now in hub-key/ (the old one no longer works)' : 'may now send files'}, limited to ${gate}`];
  } catch (e) { return [`the push key could not be installed in ${file} (${firstLine(e)})`]; }
}
/** Whether the hub's authorized_keys holds the key that is in a folder's hub-key/ now. */
export function pushKeyInstalled(folder = hubFolder(), file = join(homedir(), '.ssh', 'authorized_keys')): boolean {
  const key = text(join(folder, `${PUSH_KEY}.pub`))?.trim().split(/\s+/)[1];
  return !!key && (text(file) ?? '').split('\n').some(l => l.trim().endsWith(` ${KEY_MARK}`) && l.split(/\s+/).includes(key));
}
/** Make a new key pair in this checkout's hub-key/ (to be committed). The one before is gone from the checkout. */
export function newPushKey(from = ROOT): string {
  const f = join(from, PUSH_KEY);
  mkdirSync(dirname(f), { recursive: true }); rmSync(f, { force: true }); rmSync(`${f}.pub`, { force: true });
  execFileSync('ssh-keygen', ['-q', '-t', 'ed25519', '-N', '', '-C', KEY_MARK, '-f', f], { stdio: ['ignore', 'pipe', 'pipe'] });
  return f;
}
/** A key's fingerprint as ssh-keygen prints it; undefined when there is no key. */
export const pushKeyPrint = (from = ROOT): string | undefined => { try { return execFileSync('ssh-keygen', ['-lf', join(from, `${PUSH_KEY}.pub`)], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim().split(/\s+/)[1]; } catch { return undefined; } };

// ---- sending files to the hub ------------------------------------------------------------------------------------
// rsync -a -u: what the hub lacks or has older, under library/ and at/, git-ignored or not. Left out always: what is
// only this computer's (session and pid files, app builds, caches) and what is built again from other files (EXCLUDE).
const EXCLUDE = ['.DS_Store', 'node_modules/', '__pycache__/', '*.pyc', '.session', '.case', '.window', '.devices.json', '.serial', '.uia2-started',
  'server.log', '*.apk', '*.xapk', '*.aab', '*.ipa', '*_evidence.zip', 'full_logs/', 'upload_filing/', '*_eBug_review_*.html*', 'briefs/', '.live/'];
// TIERS (2026-12-17). light: no original screenshot, recording, log, spec original or other large file; the 480 px
// copies under .thumbs/ and an eBug batch's own images do go. full: everything EXCLUDE does not name.
const MEDIA = ['*.png', '*.jpg', '*.jpeg', '*.heic', '*.gif', '*.mp4', '*.mov', '*.m4a', '*.wav', '*.mp3', '*.zip', '*.pdf', '*.key', '*.pptx', '*.fig'];
const LIGHT = ['--include', '.thumbs/***', '--include', 'ebugs/***', ...[...MEDIA, 'logs/', 'recordings/'].flatMap(x => ['--exclude', x]), '--max-size=4m'];
export type Tier = 'light' | 'full';
export type Push = { ok: boolean; to: string; local: boolean; dryRun: boolean; tier: Tier; files?: number; bytes?: number; error?: string; busy?: boolean;
  thumbs?: number; newer?: string[]; moved?: string[] };

// One push at a time on a computer (a timer, a recorded case and a wrap-up may all ask): the second one is told `busy`.
const stateDir = () => process.env.SPEC_AGENT_V2_SETTINGS ? dirname(settingsFile()) : STATE_HOME;
const lockFile = () => join(stateDir(), 'hub-push.lock');
function lock(): boolean {
  const f = lockFile(); mkdirSync(dirname(f), { recursive: true });
  for (let i = 0; i < 2; i++) {
    try { writeFileSync(f, String(process.pid), { flag: 'wx' }); return true; }
    catch {
      let alive = false; try { const pid = Number(readFileSync(f, 'utf8')); alive = pid > 0 && Date.now() - statSync(f).mtimeMs < 6 * 3_600_000 && (process.kill(pid, 0), true); } catch {}
      if (alive) return false;
      try { unlinkSync(f); } catch {}   // its process is gone: the lock is stale
    }
  }
  return false;
}
const unlock = () => { try { if (readFileSync(lockFile(), 'utf8') === String(process.pid)) unlinkSync(lockFile()); } catch {} };

// PROGRESS (user, 2026-12-17: a push typed in a terminal showed nothing until its last line). With `progress`, rsync
// names each file it sends (-v) and this filter keeps one line on the terminal (the child's fd 3): how many files are
// compared, then the bar below. rsync's own output still reaches the caller for the figures.
// rsync holds its lines back when it writes to a pipe, so `stdbuf -oL` (macOS and Linux have it) makes each line come
// as its file is sent; without it the lines come in blocks. Asked only by a push a person runs in a terminal; a push the pages or a run asks for stays silent.
// BAR (user, 2026-12-17: "a progress bar that moves"). A dry run first lists what will be sent (mode scan: only the
// comparing line); the files' sizes go to a list file, and the real run (mode send) draws a bar weighted by bytes:
// [█████░░░░░] 47%  120/300 files  1.2 GB of 3.4 GB  <file>. rsync -v names a file as it starts, so the bar counts the
// files before it as done.
const PROGRESS = `set -o pipefail; if command -v stdbuf >/dev/null; then stdbuf -oL rsync "$@"; else rsync "$@"; fi | awk -v mode="$MODE" -v list="$LIST" -v cols="$COLS" '
function hb(b) { return b >= 1073741824 ? sprintf("%.1f GB", b / 1073741824) : b >= 1048576 ? sprintf("%.1f MB", b / 1048576) : sprintf("%.0f KB", b / 1024) }
function draw(name,   pct, w, bar, i, info, room) {
  pct = totB > 0 ? doneB / totB : (totN > 0 ? n / totN : 0); if (pct > 1) pct = 1
  w = 24; bar = ""; for (i = 0; i < w; i++) bar = bar (i < int(pct * w + 0.5) ? "\\342\\226\\210" : "\\342\\226\\221")
  info = sprintf("  [%s] %3d%%  %d/%d files  %s of %s", bar, int(pct * 100), n, totN, hb(doneB), hb(totB))
  room = cols - (length(info) - 2 * w) - 2; if (name != "" && room > 12) { if (length(name) > room) name = "..." substr(name, length(name) - room + 4); info = info "  " name }
  printf "\\r\\033[K%s", info > "/dev/fd/3"; fflush("/dev/fd/3")
}
BEGIN { if (cols < 40) cols = 80; if (mode == "send" && list != "") while ((getline line < list) > 0) { t = index(line, "\\t"); sz[substr(line, t + 1)] = substr(line, 1, t - 1) + 0; totN++; totB += substr(line, 1, t - 1) + 0 } }
/^Number of files|^$/ { done = 1 }
!done && /^Transfer starting: / { if (mode == "scan") { printf "\\r\\033[K  comparing %s files with the hub...", $3 > "/dev/fd/3"; fflush("/dev/fd/3") } else draw("") }
mode == "send" && !done && !/\\/$/ && !/^(Transfer starting|sending incremental|building file list)/ { draw($0); n++; doneB += sz[$0]; if (!($0 in sz)) totN++ }
{ print }
END { if (mode == "send") { doneB = totB; draw("") ; printf "\\n" > "/dev/fd/3" } else printf "\\r\\033[K" > "/dev/fd/3" }'`;
/** The files a dry run's verbose output names (no folders, no rsync headers or figures). */
const sentNames = (out: string) => { const names: string[] = []; for (const l of out.split('\n')) { if (/^Number of files/.test(l) || l === '') break; if (!l.endsWith('/') && !/^(Transfer starting|sending incremental|building file list)/.test(l)) names.push(l); } return names; };

/** `scope` narrows the push to one product or feature (`pdr`, `pdr/video-enhance`), `run` to one run folder; without
 *  them, everything. `tier` light sends the small files and the screenshots' small copies (made first), full the rest too. */
export function pushOnce(opt: { scope?: string; run?: string; tier?: Tier; dryRun?: boolean; from?: string; to?: string; check?: boolean; state?: string; progress?: boolean; tokens?: boolean } = {}): Push {
  const from = opt.from ?? ROOT, dryRun = !!opt.dryRun, tier: Tier = opt.tier ?? 'full';
  const local = opt.to !== undefined || isHub(), ssh = hubSsh();
  const to = opt.to ?? (local ? hubFolder() : ssh ? `${ssh}:${hubFolderName()}` : '');
  const fail = (error: string, busy = false): Push => ({ ok: false, to, local, dryRun, tier, error, ...(busy ? { busy } : {}) });
  if (!to) return fail('hub.json names no hub to send to (on the hub: node scripts/hub.ts on).');
  if (local && resolvePath(to) === resolvePath(from)) return fail('this is the hub\'s own folder: files are sent from a working checkout.');
  if (opt.scope && !/^[a-z0-9-]+(\/[a-z0-9-]+)?$/.test(opt.scope)) return fail(`not a product or feature: ${opt.scope}`);
  let runRel: string | undefined;
  if (opt.run) {
    runRel = relative(from, resolve(from, opt.run)).split(sep).join('/');
    if (!RUN_DIR.test(runRel) || !existsSync(join(from, runRel))) return fail(`not a run folder of this checkout: ${opt.run}`);
  }
  // a run's push carries its plan with it (user, 2026-12-17: "at least the plan should be pushed so it shows up"): the
  // run plans beside the run folder and the platform's phases drafts, which a plan written after `init` is otherwise not in
  const plans = (rel: string) => { const runs = dirname(rel), platform = dirname(runs), list = (d: string) => { try { return readdirSync(join(from, d)); } catch { return []; } };
    return [...list(runs).filter(f => /^RUN-PLAN-.*\.md$/.test(f)).map(f => `${runs}/${f}`),
      ...list(`${platform}/drafts`).map(d => `${platform}/drafts/${d}/phases.json`)]; };
  const sources = (runRel ? [`${runRel}/`, ...plans(runRel)] : opt.scope ? [`library/${opt.scope}/`, ...PLATFORM_DIRS.map(p => `at/${p}/${opt.scope}/`)] : SYNCED.map(d => `${d}/`)).filter(d => existsSync(join(from, d)));
  if (!sources.length) return fail(`nothing to send: ${opt.scope ? `library/${opt.scope}` : 'library/'} is not in this checkout.`);
  const sshArgs = local ? [] : ['-z', '-e', `ssh -o BatchMode=yes -o ConnectTimeout=10 -o StrictHostKeyChecking=accept-new${pushKeyArg(from)}`];
  const filters = [...EXCLUDE.flatMap(x => ['--exclude', x]), ...(tier === 'light' ? LIGHT : ['--exclude', '.thumbs/'])];
  const args = ['-a', '-u', '-R', '--stats', ...(dryRun ? ['-n'] : []), ...sshArgs, ...filters];
  const progress = !!opt.progress && process.platform !== 'win32', say = (line: string) => { if (progress) process.stderr.write(`  ${line}\n`); };
  if (!dryRun && !lock()) return fail('another push from this computer is still going; this one was skipped.', true);
  try {
    // the small copies first, for the runs this push covers and that changed in the last day
    if (tier === 'light' && !dryRun) say('making the small copies of new screenshots...');
    const thumbs = tier === 'light' && !dryRun ? recentRuns(from, sources, 24 * 3_600_000).reduce((n, r) => n + makeThumbs(join(from, r)), 0) : 0;
    if (!dryRun && opt.tokens !== false) { const going = recentRuns(from, sources, 24 * 3_600_000); if (going.length) { say('reading the token usage of the runs of the last day...'); topUpTokens(from, going); } }
    if (local) mkdirSync(to, { recursive: true });
    say(`${dryRun ? 'comparing with' : 'sending to'} ${local ? to : `the hub (${to})`}: ${sources.join(' ')}`);
    const run = { cwd: from, encoding: 'utf8' as const, maxBuffer: 256 << 20, timeout: 6 * 3_600_000 };
    const live = (mode: 'scan' | 'send', a: string[], list = '') => execFileSync('bash', ['-c', PROGRESS, 'bash', '-v', ...a, ...sources, `${to}/`],
      { ...run, stdio: ['ignore', 'pipe', 'pipe', 2], env: { ...process.env, MODE: mode, LIST: list, COLS: String(process.stderr.columns ?? 80) } });
    let out: string;
    if (progress && !dryRun) {
      // what will be sent, with each file's size, for the bar
      const names = sentNames(live('scan', [...args, '-n']));
      const tmp = mkdtempSync(join(tmpdir(), 'hub-push-')), list = join(tmp, 'files.tsv');
      writeFileSync(list, names.map(n => { let s = 0; try { s = statSync(join(from, n)).size; } catch {} return `${s}\t${n}\n`; }).join(''));
      try { out = names.length ? live('send', args, list) : execFileSync('rsync', [...args, ...sources, `${to}/`], { ...run, stdio: ['ignore', 'pipe', 'pipe'] }); }
      finally { rmSync(tmp, { recursive: true, force: true }); }
    } else out = progress ? live('scan', args) : execFileSync('rsync', [...args, ...sources, `${to}/`], { ...run, stdio: ['ignore', 'pipe', 'pipe'] });
    const num = (re: RegExp) => { const m = out.match(re); return m ? Number(m[1].replace(/[,.]/g, '')) : undefined; };
    const done: Push = { ok: true, to, local, dryRun, tier, files: num(/Number of (?:regular )?files transferred: ([\d,.]+)/), bytes: num(/Total transferred file size: ([\d,.]+)/), ...(thumbs ? { thumbs } : {}) };
    if (dryRun) return done;
    // what the hub kept because its copy is newer and differs: said, never replaced (another computer sent it later)
    if (opt.check) say('checking for files that are newer on the hub...');
    if (opt.check) try {
      const diff = execFileSync('rsync', ['-n', '-a', '-R', '-i', '--existing', ...sshArgs, ...EXCLUDE.flatMap(x => ['--exclude', x]), ...LIGHT, ...sources, `${to}/`], { cwd: from, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 256 << 20, timeout: 600_000 });
      const newer = diff.split('\n').map(l => l.match(/^[<>]f[.c]s\S*\s+(.+)$/)?.[1]).filter((x): x is string => !!x);
      if (newer.length) done.newer = newer;
    } catch {}
    const sent = noteFolders(from, sources, runRel);
    mark(to, local, sshArgs, runRel ?? opt.scope, done, from, sent);
    if (!local) sendState(to, sshArgs, opt.state);
    else { const moved = tidy(to); if (moved.length) done.moved = moved; }
    return done;
  } catch (e) {
    const err = String((e as { stderr?: string }).stderr || (e as Error).message);
    if (/Permission denied|publickey|password/i.test(err)) return fail(existsSync(join(from, PUSH_KEY)) ? `the hub (${ssh}) does not accept the repo's push key yet. On the hub: node scripts/hub.ts key   (it installs the key that is on origin/main; if this checkout is behind, git pull first)`
      : `the hub refused this computer (${ssh}): this checkout has no push key (hub-key/). git pull, then push again`);
    if (/Host key verification failed/i.test(err)) return fail(`the hub's own SSH key is not the one this computer knew (${ssh}). If the hub was set up again, forget the old one: ssh-keygen -R ${ssh?.split('@')[1]}`);
    if (/Connection refused|timed out|Could not resolve|No route|Network is unreachable/i.test(err)) return fail(`the hub does not answer on SSH (${ssh}): is it on, on this network, with Remote Login turned on?`);
    return fail(err.split('\n').map(x => x.trim()).filter(Boolean).slice(-2).join(' / ') || 'rsync failed');
  } finally { if (!dryRun) unlock(); }
}
const RUN_DIR = /^library\/[a-z0-9-]+\/[a-z0-9-]+\/(ios|android|pc|mac)\/runs\/[^/]+$/;
const dirsOf = (d: string) => { try { return readdirSync(d, { withFileTypes: true }).filter(e => e.isDirectory()).map(e => e.name); } catch { return []; } };
const mtime = (f: string) => { try { return statSync(f).mtimeMs; } catch { return 0; } };
/** The run and eBug batch folders under the sources: `library/<product>/<feature>/<platform>/(runs|ebugs)/<name>`. */
function folders(from: string, sources: string[], kinds = ['runs', 'ebugs']): string[] {
  const out: string[] = [];
  for (const s of sources.map(x => x.replace(/\/$/, ''))) {
    const parts = s.split('/');
    if (parts[0] !== 'library') continue;
    if (parts.length === 6) { if (kinds.includes(parts[4]) && existsSync(join(from, s))) out.push(s); continue; }
    const products = parts[1] ? [parts[1]] : dirsOf(join(from, 'library'));
    for (const p of products) for (const f of parts[2] ? [parts[2]] : dirsOf(join(from, 'library', p))) for (const pl of PLATFORM_DIRS) for (const k of kinds)
      for (const r of dirsOf(join(from, 'library', p, f, pl, k))) out.push(`library/${p}/${f}/${pl}/${k}/${r}`);
  }
  return out;
}
/** Run folders under the sources that recorded something in the last `ms`. */
export const recentRuns = (from: string, sources: string[], ms: number): string[] =>
  folders(from, sources, ['runs']).filter(r => Date.now() - Math.max(mtime(join(from, r, 'results.csv')), mtime(join(from, r, 'run-state.md')), mtime(join(from, r, 'screenshots'))) < ms);

// ---- token usage of the runs being sent (user, 2026-12-18) ------------------------------------------------------
// A run's tokens.jsonl is written from the transcripts of the computer the run's sessions are on, and until now only
// when that computer built the run's Progress page: a run nobody opened Progress for there reached the hub with no
// token usage. So a push first builds Progress once, to a throw-away file, for each table with a run that recorded in
// the last day: the same build, so the ledger holds exactly what the page would count. A table with no run plan, or a
// build that fails, is left as it is; the push goes on.
export function topUpTokens(from: string, runs: string[]): number {
  let n = 0;
  for (const table of new Set(runs.map(r => r.split('/').slice(1, 4).join('/')))) {
    const [product, feature, platform] = table.split('/'), dir = join(from, 'library', product, feature, platform);
    const ls = (d: string) => { try { return readdirSync(d).sort(); } catch { return []; } };
    const md = ls(join(dir, 'runs')).filter(x => /^RUN-PLAN-.*\.md$/.test(x)).at(-1), draft = ls(join(dir, 'drafts')).filter(x => existsSync(join(dir, 'drafts', x, 'phases.json'))).at(-1);
    if (!md || !draft) continue;
    try {
      execFileSync(process.execPath, [join(from, 'scripts', 'plan-page.ts'), `${product}/${feature}`, platform, draft, join(dir, 'runs', md), '--out', join(tmpdir(), `spec-agent-v2-tokens-${process.pid}.html`)], { cwd: from, stdio: 'ignore', timeout: 120_000 });
      n++;
    } catch {}
  }
  try { unlinkSync(join(tmpdir(), `spec-agent-v2-tokens-${process.pid}.html`)); } catch {}
  return n;
}

// ---- the screenshots' small copies -------------------------------------------------------------------------------
// <run>/.thumbs/<path under the run>.jpg, 480 px on the longest side (as lib/thumbs.ts makes for the pages), so a run in
// progress shows its evidence on the hub at about a twentieth of the size; the originals follow at the next full push.
// Made with macOS `sips`, a folder at a time; where it is missing nothing is made and the light push sends none.
const SHOT = /\.(png|jpe?g)$/i;
export const thumbOf = (runDir: string, rel: string) => join(runDir, '.thumbs', rel.replace(SHOT, '.jpg'));
export function makeThumbs(runDir: string): number {
  if (process.platform !== 'darwin') return 0;
  let made = 0;
  const walk = (rel: string) => {
    const todo: string[] = [];
    for (const e of (() => { try { return readdirSync(join(runDir, rel), { withFileTypes: true }); } catch { return []; } })()) {
      const r = rel ? `${rel}/${e.name}` : e.name;
      if (e.isDirectory()) { if (!['.thumbs', 'logs', 'recordings', 'tools', 'briefs', 'design'].includes(e.name)) walk(r); }
      else if (SHOT.test(e.name) && mtime(thumbOf(runDir, r)) < mtime(join(runDir, r))) todo.push(e.name);
    }
    const out = join(runDir, '.thumbs', rel);
    for (let i = 0; i < todo.length; i += 80) {
      const batch = todo.slice(i, i + 80);
      try { mkdirSync(out, { recursive: true }); execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '75', '-Z', '480', ...batch.map(n => join(runDir, rel, n)), '--out', out], { stdio: 'ignore', timeout: 300_000 }); } catch {}
      made += batch.filter(n => existsSync(join(out, n.replace(SHOT, '.jpg')))).length;
    }
  };
  walk('');
  return made;
}

// ---- folders a computer removed ----------------------------------------------------------------------------------
// rsync never deletes on the hub, so a run or eBug batch folder removed on the computer that made it (a stopped run
// taken out, a renamed batch) would stay there for good. Each computer keeps the folders it has sent (hub-sent.json in
// its state folder) and says which of them it no longer has; the hub moves those to <hub folder>/removed/<date>/,
// unless another computer still has the folder. Never a file inside a folder that is still there: the screenshots a
// computer cleared under the newest-run rule stay on the hub, which is where the originals are kept.
type Sent = { folders: Record<string, string>; gone: Record<string, string> };
const sentFile = () => join(stateDir(), 'hub-sent.json');
function noteFolders(from: string, sources: string[], runRel?: string): Sent {
  const s: Sent = { folders: {}, gone: {}, ...(json(sentFile()) ?? {}) }, now = new Date().toISOString();
  const have = new Set(folders(from, sources));
  const inScope = (f: string) => sources.some(src => f.startsWith(src) || `${f}/` === src);
  for (const f of have) { s.folders[f] = now; delete s.gone[f]; }
  if (!runRel) for (const f of Object.keys(s.folders)) if (inScope(f) && !have.has(f) && !existsSync(join(from, f))) { delete s.folders[f]; s.gone[f] = now; }
  try { mkdirSync(dirname(sentFile()), { recursive: true }); writeFileSync(sentFile(), JSON.stringify(s, null, 1)); } catch {}
  return s;
}
/** On the hub: move aside the folders their sender removed and no other computer has. Returns what moved. */
export function tidy(folder = hubFolder()): string[] {
  const lists = (() => { try { return readdirSync(join(folder, 'pushes')).filter(f => f.endsWith('.folders.json')).map(f => ({ who: f, ...(json(join(folder, 'pushes', f)) ?? {}) as Partial<Sent> })); } catch { return []; } })();
  const moved: string[] = [], day = new Date().toISOString().slice(0, 10);
  for (const l of lists) for (const [f, at] of Object.entries(l.gone ?? {})) {
    if (!/^library\/[a-z0-9-]+\/[a-z0-9-]+\/(ios|android|pc|mac)\/(runs|ebugs)\/[^/]+$/.test(f) || !existsSync(join(folder, f))) continue;
    if (lists.some(o => o.who !== l.who && o.folders?.[f])) continue;              // someone else still has it
    if (newestIn(join(folder, f)) > Date.parse(at)) continue;                       // files arrived after it was said gone
    const to = join(folder, 'removed', day, f);
    try { mkdirSync(dirname(to), { recursive: true }); renameSync(join(folder, f), existsSync(to) ? `${to}.${Date.now()}` : to); moved.push(f); } catch {}
  }
  return moved;
}
const newestIn = (dir: string): number => { let n = 0; const walk = (d: string) => { for (const e of (() => { try { return readdirSync(d, { withFileTypes: true }); } catch { return []; } })()) { const p = join(d, e.name); if (e.isDirectory()) walk(p); else n = Math.max(n, mtime(p)); } }; walk(dir); return n; };

// ---- this computer's readings ------------------------------------------------------------------------------------
// What the Dashboard reads from outside the repo is kept per computer (eBug statuses, TR details, crash readings, the
// known-bugs and released-versions snapshots, the customer-support readings and suggestion sheets). A push leaves a copy in <hub folder>/state-in/<computer>/; the hub folds
// them into its own state folder: per bug or TR the newest reading, per snapshot file the newest file. Never the
// settings, a token, a passcode or the To do comments (those are typed on the hub's own pages and stay its own).
const STATE_FILES = ['ebug-status.json', 'tr-cache.json'], STATE_DIRS = ['crash', 'known-bugs', 'quality', 'cs'];
const computer = () => hostname().replace(/\.local$/i, '').replace(/[^\w.-]/g, '-');
function sendState(to: string, sshArgs: string[], state = STATE_HOME) {
  const have = [...STATE_FILES, ...STATE_DIRS.map(d => `${d}/`)].filter(x => existsSync(join(state, x)));
  if (!have.length) return;
  const tmp = mkdtempSync(join(tmpdir(), 'hub-state-'));
  try {
    // through a staging folder so the path on the hub is state-in/<computer>/…
    const stage = join(tmp, 'state-in', computer()); mkdirSync(stage, { recursive: true });
    execFileSync('rsync', ['-a', '--exclude', '.DS_Store', ...have.map(x => join(state, x).replace(/\/$/, '')), `${stage}/`], { stdio: 'ignore', timeout: 120_000 });
    execFileSync('rsync', ['-a', '-u', '-R', ...sshArgs, 'state-in/', `${to}/`], { cwd: tmp, stdio: 'ignore', timeout: 600_000 });
  } catch {} finally { rmSync(tmp, { recursive: true, force: true }); }
}
/** On the hub: fold what the other computers sent into this computer's own state folder. Returns how many files changed. */
export function mergeState(folder = hubFolder(), state = STATE_HOME): number {
  let changed = 0;
  for (const who of dirsOf(join(folder, 'state-in'))) {
    const src = join(folder, 'state-in', who);
    for (const f of STATE_FILES) {
      const theirs = json(join(src, f)); if (!theirs || typeof theirs !== 'object') continue;
      const mine = json(join(state, f)) ?? {}; let any = false;
      for (const [k, v] of Object.entries(theirs as Record<string, { at?: number }>)) if (v && typeof v === 'object' && (v.at ?? 0) > (mine[k]?.at ?? 0)) { mine[k] = v; any = true; }
      if (any) { mkdirSync(state, { recursive: true }); writeFileSync(join(state, f), JSON.stringify(mine, null, 1), { mode: 0o600 }); changed++; }
    }
    for (const d of STATE_DIRS) for (const f of (() => { try { return readdirSync(join(src, d)).filter(x => x.endsWith('.json')); } catch { return []; } })()) {
      const a = join(src, d, f), b = join(state, d, f);
      if (mtime(a) > mtime(b) + 1_000) { mkdirSync(join(state, d), { recursive: true }); copyFileSync(a, b); const at = new Date(mtime(a)); try { utimesSync(b, at, at); chmodSync(b, 0o600); } catch {} changed++; }
    }
  }
  return changed;
}

// ---- asking for a push without waiting for it --------------------------------------------------------------------
// A recorded case, a checkpoint, a Save and the pages server's timer ask; the push runs in its own process, so the
// asker goes on. Nothing happens where there is no hub to send to, in the hub's own folder, or for a folder outside
// this checkout's library (a test's temporary run). `gapMs` spaces the asks of one kind for one scope.
export function kickPush(opt: { scope?: string; run?: string; tier?: Tier; gapMs?: number } = {}): boolean {
  if (process.env.SPEC_AGENT_V2_NO_HUB || !hubAddress() || (!isHub() && !hubSsh())) return false;
  if (resolvePath(ROOT) === resolvePath(hubFolder())) return false;
  let run = opt.run;
  if (run) { run = relative(ROOT, resolve(run)).split(sep).join('/'); if (!RUN_DIR.test(run)) return false; }
  const tier = opt.tier ?? 'light', key = `${tier}:${run ?? opt.scope ?? 'everything'}`.replace(/[^\w.:-]/g, '_');
  const f = join(stateDir(), 'hub-kick.json'), all = json(f) ?? {};
  if (opt.gapMs && Date.now() - (all[key] ?? 0) < opt.gapMs) return false;
  all[key] = Date.now();
  try { mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, JSON.stringify(all)); } catch {}
  const args = [join(ROOT, 'scripts', 'hub.ts'), 'push', ...(run ? ['--run', run] : opt.scope ? [opt.scope] : []), ...(tier === 'light' ? ['--light'] : []), '--quiet'];
  try { spawn(process.execPath, args, { cwd: ROOT, detached: true, stdio: 'ignore' }).unref(); return true; } catch { return false; }
}
/** The feature (`<product>/<feature>`) a run folder belongs to, or undefined. */
export const featureOf = (runDir: string): string | undefined => relative(ROOT, resolve(runDir)).split(sep).join('/').match(/^library\/([a-z0-9-]+\/[a-z0-9-]+)\//)?.[1];
// the newest push this computer made, for `hub.ts` to show (a push asked by kickPush has nowhere else to say it failed)
const lastPushFile = () => join(stateDir(), 'hub-last-push.json');
export function recordPush(p: Push, what: string) { try { const was = json(lastPushFile()) ?? {}; writeFileSync(lastPushFile(), JSON.stringify({ at: new Date().toISOString(), what, line: pushLine(p), ok: p.ok, last_ok: p.ok ? new Date().toISOString() : was.last_ok }, null, 1)); } catch {} }
export const lastPush = (): { at: string; what: string; line: string; ok: boolean; last_ok?: string } | undefined => json(lastPushFile());

const PLATFORM_DIRS = ['ios', 'android', 'pc', 'mac'];
const resolvePath = (p: string) => { try { return execFileSync('/bin/sh', ['-c', 'cd "$1" 2>/dev/null && pwd -P', 'sh', p], { encoding: 'utf8' }).trim() || p; } catch { return p; } };

// who sent what last: one small file per computer in the hub folder's pushes/, for `hub.ts` on the hub; with the runs
// it is in the middle of (a run that recorded a case in the last 20 minutes and still has cases open), and beside it
// the folders it has and the ones it removed (tidy above).
export type Running = { run: string; done: number; total: number; at: string };
function runningNow(from: string): Running[] {
  const out: Running[] = [];
  for (const r of recentRuns(from, ['library/'], 20 * 60_000)) {
    try {
      const rows = readFileSync(join(from, r, 'results.csv'), 'utf8').split(/\r?\n(?=[A-Z]+-\d+,)/).slice(1);
      const open = rows.filter(x => /,(Not run|Inconclusive),/.test(x)).length;
      if (open) out.push({ run: r, done: rows.length - open, total: rows.length, at: new Date(mtime(join(from, r, 'results.csv'))).toISOString() });
    } catch {}
  }
  return out;
}
function mark(to: string, local: boolean, sshArgs: string[], scope: string | undefined, p: Push, from = ROOT, sent?: Sent) {
  const tmp = mkdtempSync(join(tmpdir(), 'hub-push-'));
  try {
    const name = computer();
    mkdirSync(join(tmp, 'pushes'));
    writeFileSync(join(tmp, 'pushes', `${name}.json`), JSON.stringify({ computer: name, at: new Date().toISOString(), scope: scope ?? 'everything', tier: p.tier, files: p.files, bytes: p.bytes, running: runningNow(from) }, null, 1));
    if (sent) writeFileSync(join(tmp, 'pushes', `${name}.folders.json`), JSON.stringify(sent));
    execFileSync('rsync', ['-a', '-R', ...sshArgs, 'pushes/', `${to}/`], { cwd: tmp, stdio: 'ignore', timeout: 60_000 });
  } catch {} finally { rmSync(tmp, { recursive: true, force: true }); }
}
export type PushMark = { computer: string; at: string; scope: string; tier?: Tier; files?: number; bytes?: number; running?: Running[] };
export function pushMarks(folder = hubFolder()): PushMark[] {
  try { return readdirSync(join(folder, 'pushes')).filter(f => f.endsWith('.json') && !f.endsWith('.folders.json')).map(f => json(join(folder, 'pushes', f))).filter(Boolean).sort((a: PushMark, b: PushMark) => b.at.localeCompare(a.at)); } catch { return []; }
}
export const size = (bytes = 0) => bytes >= 1e9 ? `${(bytes / 1e9).toFixed(1)} GB` : bytes >= 1e6 ? `${Math.round(bytes / 1e6)} MB` : `${Math.max(bytes ? 1 : 0, Math.round(bytes / 1e3))} KB`;
export function pushLine(p: Push): string {
  if (!p.ok) return `not sent: ${p.error}`;
  return `${p.dryRun ? 'would send' : 'sent'} ${p.files ?? '?'} file${p.files === 1 ? '' : 's'}${p.bytes !== undefined ? ` (${size(p.bytes)})` : ''} to ${p.local ? p.to : `the hub (${p.to})`}`
    + (p.tier === 'light' ? ', small files and small copies of the screenshots only' : '')
    + (p.newer?.length ? `; ${p.newer.length} file${p.newer.length === 1 ? ' is' : 's are'} newer on the hub and kept as they are there (${p.newer.slice(0, 3).join(', ')}${p.newer.length > 3 ? ', …' : ''})` : '')
    + (p.moved?.length ? `; moved aside on the hub (removed here): ${p.moved.join(', ')}` : '');
}

/** Free space on the disk that holds a folder, in bytes; undefined when it cannot be read. */
export function freeSpace(folder = hubFolder()): number | undefined {
  try { const l = execFileSync('df', ['-k', folder], { encoding: 'utf8' }).trim().split('\n').pop()!.split(/\s+/); const n = Number(l[3]); return Number.isFinite(n) ? n * 1024 : undefined; } catch { return undefined; }
}
