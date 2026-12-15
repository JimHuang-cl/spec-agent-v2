// What device.ts (iOS, WebDriverAgent) and device-android.ts (UiAutomator2) share: settings, time stamps, the W3C
// WebDriver client for the run's stored session, and the `do` recipe runner. Platform behaviour stays in each script.
import './legacy-names.ts';
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

// device.ts exit code for a phone the agent cannot fix (locked, unplugged, untrusted certificate).
export const BLOCKER = 75;
// Settings come from SPEC_AGENT_V2_<name>; the older PDR_<name> spellings still work.
export const env = (k: string, old = k) => process.env[`SPEC_AGENT_V2_${k}`] ?? process.env[`PDR_${old}`];
export const stamp = () => { const d = new Date(), p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`; };
export const sleep = (sec: number) => new Promise(r => setTimeout(r, sec * 1000));
// Splits a recipe line into words, keeping "quoted" and 'quoted' strings whole.
export const tokens = (l: string) => [...l.matchAll(/"([^"]*)"|'([^']*)'|(\S+)/g)].map(m => m[1] ?? m[2] ?? m[3]);

// Every command leaves a time stamp; run-log.ts `time` uses them to tell test time from idle waits.
export function logActivity(runDir: string, cmd: string, args: string[]) {
  try { appendFileSync(join(runDir, 'activity.log'), `${new Date().toISOString()} ${cmd} ${args.join(' ').slice(0, 80)}\n`); } catch {}
}

// What a run did on the phone, one JSON line per action in <run dir>/actions.jsonl, for the conversion to automated tests
// (at-conversion skill, scripts/at.ts): the case running (`case ID`), the command with its whole arguments, and the
// element it pressed or found as the page source had it (resource-id, text, content-desc, class, frame; `of` / `index`
// when several elements share the id; `label` = the first text inside an element that has none; `click` = the clickable
// element around a tapped spot). activity.log keeps only the first 80 characters and no element. Recording never fails
// a command; SPEC_AGENT_V2_NO_ACTION_LOG=1 turns it off.
export type ActionEl = { id?: string; text?: string; desc?: string; cls?: string; box?: number[]; of?: number; index?: number; label?: string; flags?: string; click?: ActionEl };
export function logAction(runDir: string, cmd: string, args: string[], el?: ActionEl, note?: string) {
  if (process.env.SPEC_AGENT_V2_NO_ACTION_LOG) return;
  try {
    let kase = ''; try { kase = readFileSync(join(runDir, '.case'), 'utf8').trim(); } catch {}
    const trim = (e?: ActionEl): ActionEl | undefined => e && Object.fromEntries(Object.entries(e).filter(([, v]) => v !== '' && v !== undefined).map(([k, v]) => [k, k === 'click' ? trim(v as ActionEl) : v]));
    appendFileSync(join(runDir, 'actions.jsonl'), JSON.stringify({ at: new Date().toISOString(), ...(kase ? { case: kase } : {}), cmd, args, ...(el ? { el: trim(el) } : {}), ...(note ? { note } : {}) }) + '\n');
  } catch {}
}

// W3C WebDriver calls against the Appium server at `base`, for the session id stored in `sidFile`.
export function webdriver(base: string, sidFile: string) {
  async function call(method: string, path: string, body?: unknown, timeout = 300_000) {
    const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), timeout);
    const r = await fetch(base + path, { method, headers: { 'content-type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body), signal: ctl.signal });
    clearTimeout(t);
    const j: any = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(`HTTP ${r.status}: ${j?.value?.error ?? ''} ${String(j?.value?.message ?? '').slice(0, 400)}`);
    return j;
  }
  const sid = () => readFileSync(sidFile, 'utf8').trim();
  const s = (method: string, path: string, body?: unknown) => call(method, `/session/${sid()}${path}`, body);
  const mobile = (script: string, args: unknown = {}) => s('POST', '/execute/sync', { script: `mobile: ${script}`, args: [args] });
  const pointer = (actions: unknown[]) => s('POST', '/actions', { actions: [{ type: 'pointer', id: 'f', parameters: { pointerType: 'touch' }, actions }] });
  return { call, sid, s, mobile, pointer };
}

// `--on A|B` on a coordinate press: the element under the spot (its id, text, content-desc / label, class, or the
// clickable element around it) must contain one of them, case ignored.
export function onMatches(want: string, fields: (string | undefined)[]) {
  const hay = fields.filter(Boolean).map(f => f!.toLowerCase());
  return want.split('|').map(w => w.trim().toLowerCase()).filter(Boolean).some(w => hay.some(h => h.includes(w)));
}
// Splits `--on VALUE` off a command's arguments.
export function takeOn(rest: string[]): { args: string[]; on?: string } {
  const i = rest.indexOf('--on'); if (i < 0) return { args: rest };
  return { args: [...rest.slice(0, i), ...rest.slice(i + 2)], on: rest[i + 1] };
}
// `do <file.steps> [args…]` or `do "cmd ;; cmd ;; …"`: runs each line through `step`, "$1".."$9" from args, "?" before
// a line = may fail. On the first failure it prints the step and what `onFail` returns (screenshot, visible elements)
// and exits 1.
export async function runRecipe(runDir: string, rest: string[], step: (c: string, a: string[]) => Promise<unknown>, onFail: () => Promise<string[]>) {
  const file = rest[0] && existsSync(rest[0]) ? rest[0] : '';
  const vars = file ? rest.slice(1) : [];
  const text = file ? readFileSync(file, 'utf8') : rest.join(' ').split(';;').join('\n');
  const lines = text.split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('#'))
    .map(l => l.replace(/\$(\d)/g, (_, n) => vars[Number(n) - 1] ?? ''));
  for (const [i, raw] of lines.entries()) {
    const optional = raw.startsWith('?'); const line = optional ? raw.slice(1).trim() : raw;
    const [c, ...a] = tokens(line);
    logActivity(runDir, c, a);
    try { await step(c, a); }
    catch (e: any) {
      if (optional) { console.log(`  (step ${i + 1} skipped: ${String(e?.message ?? e).slice(0, 160)})`); continue; }
      console.error(`✗ step ${i + 1}/${lines.length}: ${line}\n  ${String(e?.message ?? e).slice(0, 400)}`);
      for (const l of await onFail()) console.error(l);
      process.exit(1);
    }
  }
  console.log(`✓ ${lines.length} steps${file ? ` (${file})` : ''}`);
}
