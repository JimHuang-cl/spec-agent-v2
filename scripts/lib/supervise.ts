// Keeps a pages server running across changes to its own code (user, 2026-12-18: no quitting and starting again).
// A server holds its script and every lib file it imports in memory, so new code only takes effect in a new process:
// the server ends with RESTART when one of those files changed (`importClosure` says which), and the supervisor that
// started it starts it again a second later with what the old one handed over (its port and run plans:
// `carry`, sent over the IPC channel, given to the next start in SPEC_AGENT_V2_CARRY). Any other end is final and
// becomes the supervisor's own exit code, except that a server which had been up and then fails (new code that does
// not start, a crash) is tried again every RETRY_MS, saying so once, after `onFail` (the hub pulls there, so a fix
// pushed to main is picked up even though the server that does the pulling is down).
// This file is the one piece a running supervisor cannot replace: keep it small. After a change to it, the servers
// started before the change are stopped and started by hand once.
import { spawn, type ChildProcess } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

export const RESTART = 75;
export const SUPERVISED = 'SPEC_AGENT_V2_SUPERVISED', CARRY = 'SPEC_AGENT_V2_CARRY';
const RETRY_MS = 30_000, SETTLED_MS = 10_000;

/** a script and every file it imports, directly or not (relative imports only), as absolute paths */
export function importClosure(entry: string): Set<string> {
  const seen = new Set<string>();
  const walk = (file: string) => {
    if (seen.has(file) || !existsSync(file)) return;
    seen.add(file);
    const text = readFileSync(file, 'utf8');
    // `from './x.ts'`, `import './x.ts'` and `import('./x.ts')`; a match inside a comment only adds a file to watch
    for (const m of text.matchAll(/(?:\bfrom\s*|\bimport\s*\(?\s*)['"](\.{1,2}\/[^'"\n]+)['"]/g)) walk(join(dirname(file), m[1]));
  };
  walk(entry);
  return seen;
}

/** true in a server a supervisor started (also one started by a `hub.ts serve` from before this file) */
export const supervised = () => process.env[SUPERVISED] === '1' || !!process.env.SPEC_AGENT_V2_HUB_SERVE;
/** SPEC_AGENT_V2_SUPERVISED=0: one plain process, as before 2026-12-18 (its own code changing then needs Ctrl+C and a new start) */
export const standalone = () => process.env[SUPERVISED] === '0';
/** what the server before this one handed over; {} on a first start */
export function carried<T extends object>(): Partial<T> { try { return JSON.parse(process.env[CARRY] ?? '{}'); } catch { return {}; } }
/** the server tells its supervisor it is up, and what the next start must keep */
export const handOver = (carry: object) => { try { process.send?.({ spec_agent_v2: 'serving', carry }); } catch { /* the supervisor is gone */ } };

export type Supervise = {
  /** node's arguments: the script and its own */
  args: string[]; cwd?: string; env?: NodeJS.ProcessEnv;
  /** run before every start */
  before?: () => void;
  /** run before each new try after a failed start */
  onFail?: () => void;
  /** called once, when the server first says it is up */
  onServing?: () => void;
  /** called when the supervisor ends, before it exits */
  onEnd?: () => void;
  say?: (line: string) => void; retryMs?: number; exit?: (code: number) => void;
};

/** Start the server and keep it started; does not return while it runs. */
export function supervise(o: Supervise): { child: () => ChildProcess | undefined; stop: (sig?: NodeJS.Signals) => void } {
  const say = o.say ?? (l => console.log(l)), end = (code: number) => { o.onEnd?.(); (o.exit ?? process.exit)(code); };
  let child: ChildProcess | undefined, stopping = false, carry: object = {}, everServed = false, told = false, fails = 0, timer: NodeJS.Timeout | undefined;
  const start = () => {
    timer = undefined; if (stopping) return;
    o.before?.();
    const at = Date.now(); let served = false;
    const c = child = spawn(process.execPath, o.args, { cwd: o.cwd, stdio: ['inherit', 'inherit', 'inherit', 'ipc'],
      env: { ...process.env, ...o.env, [SUPERVISED]: '1', [CARRY]: JSON.stringify(carry) } });
    c.on('message', (m: any) => {
      if (m?.spec_agent_v2 !== 'serving') return;
      carry = m.carry ?? carry; served = true; told = false; fails = 0;
      if (!everServed) { everServed = true; o.onServing?.(); }
    });
    c.on('error', e => { say(`Pages: not started (${e.message}).`); end(1); });
    c.on('exit', (code, signal) => {
      if (child !== c) return;
      child = undefined;
      if (stopping) { end(code ?? 0); return; }
      if (code === RESTART) { say('Pages: starting again with the new code.'); timer = setTimeout(start, 1_000); return; }
      // a clean end, a first start that never came up (a wrong argument, a taken port), or a server that is told to stop
      if (code === 0 || !everServed) { end(code ?? (signal ? 1 : 0)); return; }
      // it had been running: new code that does not start, or a crash. A server that was up for a while starts again at once.
      if (served && Date.now() - at > SETTLED_MS) { say(`Pages: stopped (${signal ?? `exit ${code}`}); starting again.`); timer = setTimeout(start, 1_000); return; }
      if (!told) { told = true; say(`Pages: did not start (${signal ?? `exit ${code}`}, the error is above). Trying again every ${Math.round((o.retryMs ?? RETRY_MS) / 1000)} s until it does; Ctrl+C to stop.`); }
      // the first new try comes soon (files still landing from a pull or a checkout), the later ones every RETRY_MS
      timer = setTimeout(() => { try { o.onFail?.(); } catch { /* the next try says what is wrong */ } start(); }, fails++ ? o.retryMs ?? RETRY_MS : Math.min(3_000, o.retryMs ?? RETRY_MS));
    });
  };
  const stop = (sig: NodeJS.Signals = 'SIGTERM') => { stopping = true; clearTimeout(timer); if (child) { try { child.kill(sig); } catch {} } else end(0); };
  for (const sig of ['SIGINT', 'SIGTERM', 'SIGHUP'] as const) process.on(sig, () => stop(sig));
  start();
  return { child: () => child, stop };
}
