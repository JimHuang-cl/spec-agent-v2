// The hub's gate for the shared push key (user, 2026-12-18: no password or passcode on a pushing computer).
// The key in hub-key/ is committed, so everyone with the repo holds it. On the hub it is installed with this script as
// its forced command (lib/hub.ts › installPushKey), so the key can do one thing: let rsync RECEIVE files into the hub's
// data folders. No shell, no reading a file back, no writing to the hub's code or anywhere else on the computer.
//   1. The command sshd was asked to run (SSH_ORIGINAL_COMMAND) must be `rsync --server <options> . <the hub folder>`,
//      never `--sender`, with only the options a push uses (ALLOWED).
//   2. On macOS rsync then runs inside a sandbox that may write only under WRITABLE of the hub folder, so a file list
//      naming scripts/ or .git/, or a link that points out of the folder, changes nothing.
// A hub that is not a Mac has rule 1 only (said by `hub.ts key`).
// Run by sshd as:  <node> <hub folder>/scripts/hub-gate.ts     (never typed by anyone)
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, realpathSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';

/** What a pushing computer may write in the hub's folder (lib/hub.ts: SYNCED, mark, sendState). */
export const WRITABLE = ['library', 'at', 'pushes', 'state-in'];
// long options an rsync client sends to a receiving server for the pushes lib/hub.ts makes: rsync 3 sends most of
// them as one cluster of letters, macOS's own rsync (openrsync) one by one and some by their long name
const ALLOWED = /^--(relative|dirs|recursive|links|perms|times|group|owner|devices|specials|update|compress|verbose|dry-run|ignore-non-existing|omit-dir-times|executability|max-size=[\w.]+|min-size=[\w.]+|existing|ignore-existing|partial|inplace|numeric-ids|size-only|stats|mkpath|new-compress|old-compress|no-[a-z-]+|(log|out)-format=[%\w]+|(info|debug)=[\w,]+|timeout=\d+|contimeout=\d+|modify-window=-?\d+|compress-level=\d+|(compress|checksum)-choice=\w+|iconv=[\w.,-]+|protocol=\d+)$/;

/** The rsync arguments to run for a command, or why it is refused. `folder` is the hub's folder, `home` where a
 *  relative path starts (sshd runs the command in the account's home). */
export function gate(command: string, folder: string, home = homedir()): { args: string[] } | { refused: string } {
  if (!command) return { refused: 'this key only sends files (node scripts/hub.ts push); it opens no shell' };
  if (!/^[\w@%+=:,.\/ -]+$/.test(command)) return { refused: 'characters a push never sends' };
  const [bin, server, ...rest] = command.trim().split(/ +/);
  if (bin !== 'rsync' || server !== '--server') return { refused: 'only rsync sending files to the hub is allowed' };
  const dot = rest.indexOf('.');
  if (dot < 0 || rest.length !== dot + 2) return { refused: 'one destination, the hub\'s folder, is allowed' };
  for (const o of rest.slice(0, dot)) {
    if (o === '--sender') return { refused: 'reading files from the hub is not allowed' };
    if (/^-[A-Za-z]/.test(o)) { if (!/^-[A-Za-z.]+$/.test(o) || o.split('e')[0].includes('K')) return { refused: `option ${o}` }; continue; }
    if (!ALLOWED.test(o)) return { refused: `option ${o}` };
  }
  const real = (p: string) => { try { return realpathSync(p); } catch { return resolve(p); } };
  if (real(resolve(home, rest[dot + 1])) !== real(folder)) return { refused: `files go to ${folder} only` };
  return { args: [server, ...rest.slice(0, dot), '.', real(folder)] };
}

/** The macOS sandbox profile: everything but writing and the network, and writing only under the data folders. */
export function profile(folder: string): string {
  const q = (p: string) => `"${p.replace(/[\\"]/g, '\\$&')}"`;
  return `(version 1)(allow default)(deny network*)(deny file-write*)(allow file-write* (literal "/dev/null") ${WRITABLE.map(d => `(subpath ${q(join(folder, d))})`).join(' ')})`;
}
export const SANDBOX = '/usr/bin/sandbox-exec';
export const sandboxed = () => process.platform === 'darwin' && existsSync(SANDBOX);

if (import.meta.main) {
  const folder = realpathSync(resolve(dirname(new URL(import.meta.url).pathname), '..'));
  const g = gate(process.env.SSH_ORIGINAL_COMMAND ?? '', folder);
  if ('refused' in g) { process.stderr.write(`spec-agent-v2 hub: refused (${g.refused}).\n`); process.exit(126); }
  for (const d of WRITABLE) mkdirSync(join(folder, d), { recursive: true });
  const r = sandboxed() ? spawnSync(SANDBOX, ['-p', profile(folder), 'rsync', ...g.args], { stdio: 'inherit' }) : spawnSync('rsync', g.args, { stdio: 'inherit' });
  process.exit(r.status ?? 1);
}
