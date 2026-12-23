// WDA owned by device.ts (2026-12-21, run-ios.md › WDA owned by device.ts).
//
// Why: when the XCUITest driver launches WDA itself it rebuilds or re-signs it and, after ANY failed launch (a locked
// phone, 「Timed out while enabling automation mode」, a revoked or expired build), uninstalls it (driver.js
// quitAndUninstall; no capability turns that off for an xcodebuild launch). When WDA is its developer's only app on
// the phone, iOS drops the trust with it and only someone with the phone's passcode restores it (12-09, 12-18, 12-19).
// So device.ts launches the prebuilt WDA itself (xcodebuild test-without-building on its .xctestrun: installs over the
// one on the phone, never uninstalls, never signs), forwards a local port to it over USB (scripts/wda-forward.ts), and
// hands Appium only `appium:webDriverAgentUrl`: Appium then never builds, signs, installs or uninstalls WDA, and a
// failed launch leaves the phone as it was.
import { spawn, execFileSync } from 'node:child_process';
import { closeSync, existsSync, mkdirSync, openSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import type { WdaBuild } from './wda-build.ts';

export const WDA_LOCAL_PORT = 8200;
export const ownedWdaUrl = (port = WDA_LOCAL_PORT) => `http://127.0.0.1:${port}`;
const STATE = join(process.env.HOME ?? '', '.spec-agent-v2', 'wda');
export const wdaLogFile = (udid: string) => join(STATE, `${udid}.log`);
const FORWARD_SCRIPT = join(import.meta.dirname, '..', 'wda-forward.ts');

function pgrep(pattern: string): number[] {
  try { return execFileSync('pgrep', ['-f', pattern], { encoding: 'utf8' }).trim().split('\n').filter(Boolean).map(Number); } catch { return []; }
}

export async function wdaAlive(port = WDA_LOCAL_PORT): Promise<boolean> {
  try { const r = await fetch(`${ownedWdaUrl(port)}/status`, { signal: AbortSignal.timeout(5000) }); return r.ok; } catch { return false; }
}

// The local port forward to the phone's 8100, started once and kept (it holds no state; a restart keeps it).
export function ensureForward(udid: string, port = WDA_LOCAL_PORT): string {
  if (pgrep(`wda-forward.ts ${udid} ${port}`).length) return `WDA forward 127.0.0.1:${port} running`;
  mkdirSync(STATE, { recursive: true });
  const out = openSync(join(STATE, `forward-${udid}.log`), 'a');
  const p = spawn(process.execPath, [FORWARD_SCRIPT, udid, String(port), '8100'], { detached: true, stdio: ['ignore', out, out] });
  p.unref(); closeSync(out);
  return `WDA forward 127.0.0.1:${port} started (pid ${p.pid})`;
}

export function stopOwnedWda(udid: string) {
  for (const pid of pgrep(`xcodebuild.*${udid}`)) { try { process.kill(pid); } catch {} }
}

function xctestrunOf(b: WdaBuild): string | undefined {
  const products = join(b.dir, 'Build', 'Products');
  const f = existsSync(products) ? readdirSync(products).filter(x => x.endsWith('.xctestrun')).sort().pop() : undefined;
  return f && join(products, f);
}

// What the xcodebuild log says went wrong, as one of the kinds device.ts turns into a BLOCKER.
export type LaunchFailure = { kind: 'untrusted' | 'locked' | 'automation' | 'revoked' | 'expired' | 'failed'; detail: string };
export function failureIn(log: string): LaunchFailure | undefined {
  const line = (re: RegExp) => log.split('\n').find(l => re.test(l))?.trim().slice(0, 240) ?? '';
  if (/not (been explicitly )?trusted/i.test(log)) return { kind: 'untrusted', detail: line(/trusted/i) };
  if (/Timed out while enabling automation mode/i.test(log)) return { kind: 'automation', detail: line(/automation mode/i) };
  if (/0xe8008018|identity used to sign the executable is no longer valid/i.test(log)) return { kind: 'revoked', detail: line(/0xe8008018|no longer valid/i) };
  if (/provisioning profile has expired/i.test(log)) return { kind: 'expired', detail: line(/expired/i) };
  if (/device is locked|unlocked|preparation error|passcode|Failed to allocate RSD/i.test(log)) return { kind: 'locked', detail: line(/locked|unlocked|preparation error|passcode|RSD/i) };
  if (/\*\* TEST EXECUTE FAILED \*\*|Testing failed:/.test(log)) return { kind: 'failed', detail: line(/Testing failed|encountered an error/) };
  return undefined;
}

// Launches the prebuilt WDA on the phone and waits until it answers through the forward. Returns the URL for Appium,
// or the failure read from xcodebuild's log; never uninstalls anything.
export async function launchOwnedWda(udid: string, b: WdaBuild, timeoutMs = 180_000): Promise<{ url: string } | LaunchFailure> {
  const xctestrun = xctestrunOf(b);
  if (!xctestrun) return { kind: 'failed', detail: `${b.dir} holds no .xctestrun (build it with build-for-testing, run-ios.md)` };
  ensureForward(udid);
  stopOwnedWda(udid);
  mkdirSync(STATE, { recursive: true });
  const logFile = wdaLogFile(udid);
  const out = openSync(logFile, 'w');
  const p = spawn('xcodebuild', ['test-without-building', '-xctestrun', xctestrun, '-destination', `id=${udid}`],
    { detached: true, stdio: ['ignore', out, out] });
  p.unref(); closeSync(out);
  let exited = false; p.on('exit', () => { exited = true; });
  const t0 = Date.now();
  while (Date.now() - t0 < timeoutMs) {
    await new Promise(r => setTimeout(r, 2000));
    if (await wdaAlive()) return { url: ownedWdaUrl() };
    const log = existsSync(logFile) && statSync(logFile).size ? readFileSync(logFile, 'utf8') : '';
    const f = failureIn(log);
    if (f || exited) { stopOwnedWda(udid); return f ?? { kind: 'failed', detail: `xcodebuild exited; see ${logFile}` }; }
  }
  stopOwnedWda(udid);
  return { kind: 'failed', detail: `WDA did not answer within ${timeoutMs / 1000} s; see ${logFile}` };
}
