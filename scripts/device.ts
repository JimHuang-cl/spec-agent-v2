// Minimal Appium (W3C WebDriver) client for running cases on the real QA iPhone through Appium + WebDriverAgent.
// Usage: node scripts/device.ts <run dir> <command> [args]
//   start [udid]              create a session (noReset) and remember it in <run dir>/.session (+ .udid, .wda-started).
//                             WDA owned here (2026-12-21, lib/wda-own.ts): the prebuilt WDA is launched by device.ts and
//                             Appium gets only appium:webDriverAgentUrl, so it never builds, signs or uninstalls WDA and a
//                             failed launch keeps the phone's trust (SPEC_AGENT_V2_WDA_APPIUM=1: the old Appium launch)
//   restart [udid] [--force]  end the session, stop this phone's xcodebuild (the WDA process) and start a fresh one,
//                             then bring the app back to the front; run it at every segment start so one WDA never
//                             serves many hours. A live WDA younger than 3 h is kept (the app is only brought back to
//                             the front); --force restarts it anyway. Under the old Appium launch a failed restart
//                             made Appium uninstall WDA and the phone dropped its trust (2026-12-09 18:54); with WDA owned
//                             by device.ts (below) a failed restart uninstalls nothing.
//                             WDA stays installed: uninstalling it (useNewWDA) drops that trust too.
//   install-wda [path]        install the WDA build `start` launches (or the .app / derived data folder given) with
//                             devicectl and leave it installed, so the phone keeps a developer certificate it trusts
// Trust anchor (2026-12-21, lib/wda-build.ts ensureAnchor): start and install-wda also install <team prefix>.TrustAnchor
// (WDA's IntegrationApp signed by the WDA build's team, built once into DerivedData/TrustAnchor-<team>), never launched
// or uninstalled, so the developer keeps an app on the phone when Appium uninstalls WDA after a failed launch and the
// trust survives; status reports whether it is there.
// WDA build (2026-12-18, lib/wda-build.ts): start, install-wda and status pick the same DerivedData/WebDriverAgent-*
// build: SPEC_AGENT_V2_WDA_DERIVED if set, else of the builds whose certificate is not revoked or expired and whose
// profile is live, the one whose bundle is on the phone, else the newest. An uninstallable build is refused (BLOCKER,
// exit 75) before Appium sees it, since its failed install makes Appium uninstall the phone's WDA and lose the trust.
//   status                    Appium status, whether the stored session is alive, how long WDA has been up and when the
//                             newest WDA build's provisioning profile expires (a free team profile lasts 7 days)
// WDA recovery (2026-10-27): a command that fails because WDA is gone (socket hang up, connection refused, dead
// session) restarts WDA once, re-activates the app and retries. When the phone is locked or Xcode holds a
// "preparation error" the restart cannot work: the script prints BLOCKER and exits 75 (unlock the phone, replug USB).
//   design SCREEN [--part N] [--anyway "<why>"] [NOTE]
//                             design check (figma skill, references/conformance.md): the screenshot and page source of the
//                             Figma screen SCREEN (node id) now on the phone, refused when it is not in the frame's state
//                             (dark or light, keyboard up or down; --anyway keeps it with the reason), to
//                             screenshots/design/<id>.png/.xml, logged in
//                             design/captures.jsonl with the case running (`case ID`) and the window size
//   shot NAME [--settle]      save <run dir>/screenshots/NAME.png (device pixels); --settle waits first until the
//                             screen holds still (replay lists)
//   look NAME [NAME…] [--crop Y1-Y2] [--h PX]
//                             one small JPEG of those screenshots side by side (cropped to rows Y1–Y2, PX high, default
//                             900) → screenshots/look/<names>.jpg: read it in place of the full PNGs (lib/look.ts)
//   els [filter]              visible accessible elements: type | name | label | value | x,y,w,h (points)
//   tap X Y | hold X Y [s]    tap / long-press at points (every press is logged to taps.jsonl, see logTap); [--on A|B]
//                             presses only when the element under the spot (type, name, label) contains A or B
//   case ID | case -          name the case now running for the tap log (taps.jsonl) and the action log
//                             (actions.jsonl: every action that succeeded, whole, with the element it hit), or clear it
//   page ID,ID,… [--timeout s]  the screen is the page a press was done on last time (a replay flow's check)
//                             With a design plan it also arms the automatic design captures (lib/design-watch.ts): the
//                             page sources this script reads anyway are matched against the Design screens still to
//                             capture, and a match is saved as `design` would (one `design: captured …` line)
//   burst X Y [n]             n rapid taps (default 10) in one touch action, e.g. to reveal the in-app debug overlay
//   id NAME | lbl TEXT        tap element by accessibility id / first visible element whose name or label contains TEXT
//   drag X1 Y1 X2 Y2 [ms]     finger drag
//   scrollto TEXT [X TOP BOTTOM]  scroll the list under column X until the element whose name or label is exactly TEXT
//                             (any type: StaticText, Switch, Cell…) sits between TOP and BOTTOM, then print its line;
//                             exits 1 when both ends of the list are reached without it. Half-viewport steps, so no row
//                             is skipped. Pink panel: scrollto "Trip image moderation" 210 110 300
//   type TEXT                 type into the focused element
//   hidekb                    dismiss the software keyboard
//   clear NAME                clear the text of the element with accessibility id NAME
//   setval NAME TEXT          clear then set the element's text in one call (fast for long strings)
//   launch [--lang en|zh-Hant|ja] | terminate
//                             (re)activate / terminate the app; --lang relaunches it in that language through
//                             launch arguments (no iOS Settings change)
//   appearance [light|dark]   read or set Light/Dark mode (restore dark after a Light-mode case)
//   texts [NAME]              the visible on-screen strings only (labels of text, buttons, cells; ids and empty labels
//                             dropped, duplicates merged), top to bottom; with NAME also screenshots/NAME.png + NAME.txt.
//                             For text/language passes (rule 7): one compact read per screen instead of `els`.
//   source                    print the page source XML
//   wait SECONDS              sleep (keeps the session alive with a status call)
//   waitfor "A|B" [--gone] [--timeout S] [--every S]
//                             poll quietly (2–3 s a round) until any text is visible (or, --gone, none is); prints the
//                             elapsed seconds once. Use it instead of repeated `els` while something generates, and list
//                             the failure texts too so a failure ends the wait. Exits 1 with a screenshot on timeout.
//   tapif TEXT                tap the element named/labelled TEXT if it is visible, otherwise do nothing
//   expect "A|B" | expect-not "A|B"   fail unless one is visible / if any is (stops a recipe on a failure text)
//   pink open ["<group>"] | set "<row>" <on|off|option> | tap "<row>" | show | close | tier Free|Pro|Pro+|System
//                             Pink debug tweaks in one call each, from the Launcher (see the case for details); set and
//                             tier read the row back and save screenshots/pink-<row>-<time>.png
//   do <file.steps> [args…] | do "cmd ;; cmd ;; …"
//                             run many commands as one call (recipes: library/<product>/<feature>/<platform>/recipes/*.steps,
//                             "$1".."$9" from args, "?" before a line = may fail); stops at the first failure with a
//                             screenshot and the visible elements
//   logs [ID]                 pull the app's tmp/ folder (holds Logs.zip after ⋯ › Send logs via...) to
//                             <run dir>/logs/<ID>-<YYYYMMDD-HHMMSS>/ (just the time stamp without ID), unzip it and print the
//                             summary of the feature's log files (feature.json: failures, toasts, stage timings, credit lines). Logs stay in the run folder.
//   ledger [ID]               on Mine › Credits › Details: read the visible ledger rows (feature, time, ±credits, e.g.
//                             「Generation failed, credits returned +60」) into <run dir>/ledger/<ID>-<time>.json and print them
// The Appium server and WebDriverAgent are shared services: this script never stops them, and `stop` only
// deletes the session this run created.
import { appendFileSync, closeSync, existsSync, mkdirSync, openSync, readSync, readdirSync, readFileSync, statSync, unlinkSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { configForRunDir, productValue } from './lib/feature-config.ts';
import { look } from './lib/look.ts';
import { BLOCKER, env, iosActionEl, iosPageIds, logAction, logActivity, onMatches, pageMatch, runRecipe, sleep, stamp, takeOn, webdriver, type ActionEl } from './lib/device-common.ts';
import { armWatch, saveCapture, settledCapture, stateMismatch, waitStill, watchSource } from './lib/design-watch.ts';
import { appiumServersLine, ensureAppium } from './lib/appium-server.ts';
import { launchOwnedWda, stopOwnedWda, wdaLogFile, type LaunchFailure } from './lib/wda-own.ts';
import { chooseWdaBuild, ensureAnchor, profileLine, readWdaBuild, refusedLines, type WdaChoice } from './lib/wda-build.ts';

const BASE = process.env.APPIUM_URL ?? 'http://127.0.0.1:4723';
const [runDir, cmd, ...rest] = process.argv.slice(2);
if (!runDir || !cmd) { console.error('Usage: node scripts/device.ts <run dir> <command> [args]'); process.exit(2); }
const BUNDLE = env('APP_BUNDLE', 'BUNDLE') ?? productValue(runDir, p => p.ios?.bundle_id, 'APP_BUNDLE');
mkdirSync(runDir, { recursive: true });
const SID = join(runDir, '.session');
const UDID_FILE = join(runDir, '.udid'), WDA_FILE = join(runDir, '.wda-started');
// xcodebuild code 70 behind these texts means the phone must be unlocked (or replugged) before WDA can launch.
const LOCKED = /unlocked|preparation error|passcode|Failed to allocate RSD|device is locked|xcodebuild failed with code 70/i;
const WDA_GONE = /socket hang up|ECONNREFUSED|Connection was refused|invalid session id|terminated or not started|WDA is not listening|Could not proxy command/i;
logActivity(runDir, cmd, rest);

const { call, sid, s, mobile, pointer } = webdriver(BASE, SID);
const esc = (t: string) => t.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
const exactPred = (t: string) => `visible == 1 AND (name == "${esc(t)}" OR label == "${esc(t)}")`;
const visibleIds = async (pred: string): Promise<string[]> =>
  ((await s('POST', '/elements', { using: '-ios predicate string', value: pred })).value as object[]).map(v => Object.values(v)[0] as string);
const visibleContaining = async (t: string) =>
  (await visibleIds(`visible == 1 AND (name CONTAINS "${esc(t)}" OR label CONTAINS "${esc(t)}" OR value CONTAINS "${esc(t)}")`))[0];
// Lookup by a unique accessibility id without `visible == 1` (that predicate makes WDA compute visibility for the whole
// tree: ~4 s a query on the QA iPhone, against ~0.6 s without it); on-screen is then checked from the frame.
const byName = async (name: string) => {
  for (const id of await visibleIds(`name == "${esc(name)}"`)) {
    const r = (await s('GET', `/element/${id}/rect`)).value; if (r.width > 0 && r.height > 0 && r.y < 932 && r.y + r.height > 0) return id;
  }
  return undefined;
};
const waitIds = async (pred: string, secs: number) => { const end = Date.now() + secs * 1000;
  while (Date.now() < end) { const e = (await visibleIds(pred))[0]; if (e) return e; await sleep(0.5); } return undefined; };
// Automatic design captures (lib/design-watch.ts): while `case ID` has armed a watch, every page source read here is
// checked for a Design screen still to capture (the screenshot is taken only on a match).
const watching = () => existsSync(join(runDir, '.design-watch.json'));
async function watch(xml: string, png?: string) {
  const line = await watchSource(runDir, xml, async () => Buffer.from(png ?? (await s('GET', '/screenshot')).value, 'base64'), async () => (await s('GET', '/window/rect')).value,
    png ? undefined : async () => (await s('GET', '/source')).value, async () => /XCUIElementTypeKeyboard\b/.test(xml));
  if (line) console.log(line);
}
const pageSource = async (): Promise<string> => { const xml: string = (await s('GET', '/source')).value; if (watching()) await watch(xml); return xml; };
const clickExact = async (t: string) => { const e = (await visibleIds(exactPred(t)))[0]; if (!e) throw new Error(`"${t}" not visible`); await s('POST', `/element/${e}/click`, {}); };
async function describe(id: string) {
  const [label, r] = await Promise.all([s('GET', `/element/${id}/attribute/label`).then(x => x.value).catch(() => ''), s('GET', `/element/${id}/rect`).then(x => x.value).catch(() => null)]);
  return `${String(label ?? '').slice(0, 120)}${r ? ` | ${r.x},${r.y},${r.width},${r.height}` : ''}`;
}
function blocker(why: string, fix = 'Unlock the iPhone and leave it on the home screen; if that is not enough, unplug and replug the USB cable.'): never {
  console.error(`BLOCKER (device): ${why}\n${fix} Then: node scripts/device.ts <run dir> restart`);
  process.exit(BLOCKER);
}
// The WDA build device.ts launches (lib/wda-build.ts chooses it the same way for start, install-wda and status) and its
// provisioning profile: a free (personal) team profile lasts 7 days, and once it expires WDA no longer launches
// (run-ios.md › The WDA profile lasts 7 days).
let wdaChoice: WdaChoice | undefined;
const storedUdid = () => existsSync(UDID_FILE) ? readFileSync(UDID_FILE, 'utf8').trim() : env('UDID');
function chosenWda(udid = storedUdid()): WdaChoice { return wdaChoice ??= chooseWdaBuild(udid); }
function wdaProfileLine(): string {
  try {
    const c = chosenWda();
    if (!c.build) return `WDA build: none usable (${c.why})${c.refused.length ? '\n' + refusedLines(c) : ''}`;
    return profileLine(c.build) + (c.warn ? `\nWDA WARNING: ${c.warn}` : '');
  } catch (e) { return `WDA profile: not read (${String(e).slice(0, 80)})`; }
}
// A launch device.ts made itself failed: nothing was uninstalled, so the phone keeps WDA and its trust (lib/wda-own.ts).
function ownedBlocker(f: LaunchFailure): never {
  const log = ` (xcodebuild log: ${wdaLogFile(storedUdid() ?? '')})`;
  switch (f.kind) {
    case 'untrusted': blocker(`WDA cannot launch: the phone does not trust the developer certificate. ${f.detail}`, 'On the iPhone: Settings › General › VPN & Device Management › the Developer App certificate › Trust (passcode).');
    case 'automation': blocker(`WDA cannot launch: 「Timed out while enabling automation mode」. The phone was locked or asleep, or is showing a prompt to allow UI automation.${log}`, 'Unlock the iPhone; if it asks to enable UI Automation, allow it with the passcode.');
    case 'locked': blocker(`WDA cannot launch: the phone is locked or Xcode holds a "preparation error". ${f.detail}${log}`);
    case 'revoked': case 'expired': blocker(`WDA cannot launch: ${f.detail}. Nothing was uninstalled.${log}`, REBUILD_FIX);
    default: blocker(`WDA cannot launch: ${f.detail}${log}. Nothing was uninstalled from the phone.`);
  }
}
const REBUILD_FIX = 'Rebuild WDA with a signing account whose certificate is valid (run-ios.md › The WDA profile lasts 7 days, the xcodebuild build-for-testing command), or set SPEC_AGENT_V2_WDA_DERIVED to a build that is. Nothing was installed or uninstalled on the phone.';
// The last lines of the Appium server log, when APPIUM_LOG points at it (xcodebuild's own reason for code 70).
// Without APPIUM_LOG, the log of the shared server on APPIUM_URL's port (lib/appium-server.ts writes it there).
function appiumTail() { try { const f = process.env.APPIUM_LOG ?? join(process.env.HOME ?? '', 'Library/Logs', `appium-android-${new URL(BASE).port || '4723'}.log`); if (!existsSync(f)) return ''; const size = statSync(f).size, n = Math.min(size, 200_000), b = Buffer.alloc(n), fd = openSync(f, 'r'); try { readSync(fd, b, 0, n, size - n); } finally { closeSync(fd); } return b.toString('utf8'); } catch { return ''; } }
// Run another command without its own output (for composite commands).
async function quiet(c: string, a: string[]) { const o = console.log; console.log = () => {}; try { return await run(c, a); } finally { console.log = o; } }

// The XML of one element and everything inside it (first element whose name is NAME), or '' if absent.
function subtree(xml: string, name: string) {
  const start = xml.search(new RegExp(`<XCUIElementType\\w+ [^>]*name="${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`));
  if (start < 0) return '';
  let depth = 0;
  for (const m of xml.slice(start).matchAll(/<(\/?)XCUIElementType\w+[^>]*?(\/?)>/g)) {
    if (m[1]) depth--; else if (!m[2]) depth++;
    if (depth === 0) return xml.slice(start, start + m.index! + m[0].length);
  }
  return xml.slice(start);
}

// Tap log (REQ-038): every press on the app goes to <run dir>/taps.jsonl with the element hit, the case running (from
// <run dir>/.case, set by `case <ID>`; else coverage-page.ts attributes it by time) and a small screenshot taken just
// before the press, with the tap point, as the proof that the Figma control was pressed. TAP_LOG=0 turns it off.
type El = { type: string; name: string; label: string; value: string; x: number; y: number; w: number; h: number };
function elsAt(xml: string, x: number, y: number): El | undefined {
  const hits: El[] = [];
  for (const m of xml.matchAll(/<XCUIElementType(\w+)([^>]*)>/g)) {
    const a = Object.fromEntries([...m[2].matchAll(/(\w+)="([^"]*)"/g)].map(v => [v[1], v[2]]));
    if (a.visible !== 'true' || /^(Application|Window|Keyboard)$/.test(m[1])) continue;
    const e = { type: m[1], name: a.name ?? '', label: a.label ?? '', value: (a.value ?? '').slice(0, 60), x: +a.x, y: +a.y, w: +a.width, h: +a.height };
    if (x >= e.x && x <= e.x + e.w && y >= e.y && y <= e.y + e.h && (e.name || e.label)) hits.push(e);
  }
  const TAPPABLE = /^(Button|Cell|TextField|SecureTextField|TextView|Switch|Slider|Link|Image|SegmentedControl|Tab|Key|SearchField)$/;
  hits.sort((a, b) => Number(TAPPABLE.test(b.type)) - Number(TAPPABLE.test(a.type)) || a.w * a.h - b.w * b.h);
  return hits[0];
}
let tapSeq = 0;
// actions.jsonl (2026-12-21), as device-android.ts keeps it: every press, gesture, text entry, wait and check that
// succeeded, with its whole arguments, the case running, the element it hit and, for a coordinate press, the
// identifiers on screen just before it (`page`). It is what a replay list is made from (lib/replay.ts) and what the
// AT conversion reads first; taps.jsonl stays as the coverage proof. SPEC_AGENT_V2_NO_ACTION_LOG=1 turns it off.
const RECORDED = new Set(['tap', 'hold', 'burst', 'id', 'lbl', 'tapif', 'drag', 'pinch', 'scrollto', 'type', 'clear', 'setval', 'hidekb',
  'launch', 'activate', 'terminate', 'waitfor', 'expect', 'expect-not']);
let hitEl: ActionEl | undefined, hitNote: string | undefined, prePage: string[] | undefined;
async function logTap(cmd: string, at: { x: number; y: number } | null, el?: El, shotXml?: { png?: string }) {
  hitEl = el ? iosActionEl(el) : undefined;
  if (!el && at) hitNote = 'no element under the spot in the page source';
  if (process.env.TAP_LOG === '0') return;
  try {
    const t = new Date().toISOString(), n = `${stamp()}-${String(++tapSeq).padStart(2, '0')}`;
    let shot = '';
    if (shotXml?.png) {
      const dir = join(runDir, 'screenshots', 'taps'); mkdirSync(dir, { recursive: true });
      const png = join(dir, `${n}.png`), jpg = join(dir, `${n}.jpg`);
      writeFileSync(png, Buffer.from(shotXml.png, 'base64'));
      try { execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '60', '-Z', '640', png, '--out', jpg], { stdio: 'ignore' }); unlinkSync(png); shot = `screenshots/taps/${n}.jpg`; }
      catch { shot = `screenshots/taps/${n}.png`; }
    }
    const kase = existsSync(join(runDir, '.case')) ? readFileSync(join(runDir, '.case'), 'utf8').trim() : '';
    // window size in points, once per run folder, to scale tap points onto the Figma frame (375 pt wide)
    const wf = join(runDir, '.window');
    if (!existsSync(wf)) { const r = (await s('GET', '/window/rect')).value; writeFileSync(wf, `${r.width}x${r.height}`); }
    const win = readFileSync(wf, 'utf8').trim();
    appendFileSync(join(runDir, 'taps.jsonl'), JSON.stringify({ t, cmd, case: kase, x: at?.x, y: at?.y, win, el, shot }) + '\n');
  } catch {}
}
// Element and screenshot before a coordinate press (one source + one screenshot request, in parallel).
async function beforePress(x: number, y: number) {
  if (process.env.TAP_LOG === '0') { if (watching()) await pageSource().catch(() => ''); return { el: undefined, png: undefined }; }
  const [xml, png] = await Promise.all([s('GET', '/source').then(r => r.value as string).catch(() => ''), s('GET', '/screenshot').then(r => r.value as string).catch(() => undefined)]);
  if (xml && watching()) await watch(xml, png);
  if (xml) prePage = iosPageIds(xml);
  return { el: xml ? elsAt(xml, x, y) : undefined, png };
}
// `--on A|B` on a coordinate press: press only when the element under the spot (type, name, label) contains A or B;
// the source is read before every press anyway (TAP_LOG=0 reads it here), so the check costs no time.
async function guardedPress(x: number, y: number, on?: string) {
  const b = await beforePress(x, y);
  if (on === undefined) return b;
  const el = b.el ?? elsAt(await pageSource().catch(() => ''), x, y);
  if (!onMatches(on, [el?.type, el?.name, el?.label, el?.value]))
    throw new Error(`not pressed: the spot ${x},${y} holds ${el ? [el.type, el.name, el.label].filter(Boolean).join(' | ') : 'nothing'}, not "${on}"`);
  return b;
}
async function beforeElement(id: string) {
  if (process.env.TAP_LOG === '0') { if (watching()) await pageSource().catch(() => ''); return { el: undefined, png: undefined, at: null }; }
  const [type, name, label, r, png] = await Promise.all(['type', 'name', 'label'].map(k => s('GET', `/element/${id}/attribute/${k}`).then(v => String(v.value ?? '')).catch(() => ''))
    .concat([s('GET', `/element/${id}/rect`).then(v => v.value).catch(() => null), s('GET', '/screenshot').then(v => v.value).catch(() => undefined)] as any[]));
  const rect = r as unknown as { x: number; y: number; width: number; height: number } | null;
  if (watching()) { const xml: string = await s('GET', '/source').then(v => v.value).catch(() => ''); if (xml) await watch(xml, png as string | undefined); }
  const el: El | undefined = rect ? { type: String(type).replace('XCUIElementType', ''), name, label, value: '', x: rect.x, y: rect.y, w: rect.width, h: rect.height } : undefined;
  return { el, png, at: rect ? { x: Math.round(rect.x + rect.width / 2), y: Math.round(rect.y + rect.height / 2) } : null };
}

function parseEls(xml: string, filter?: string) {
  const out: string[] = [];
  for (const m of xml.matchAll(/<(XCUIElementType\w+)([^>]*)>/g)) {
    const a = Object.fromEntries([...m[2].matchAll(/(\w+)="([^"]*)"/g)].map(x => [x[1], x[2]]));
    if (a.visible !== 'true') continue;
    const name = a.name ?? '', label = a.label ?? '', value = a.value ?? '';
    if (!name && !label && !value) continue;
    const line = `${m[1].replace('XCUIElementType', '')} | ${name} | ${label} | ${value} | ${a.x},${a.y},${a.width},${a.height}`;
    if (!filter || line.toLowerCase().includes(filter.toLowerCase())) out.push(line.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#10;/g, ' '));
  }
  return out;
}

// One automatic WDA restart per command when WDA has gone away; start / restart / stop / status are never retried.
async function runRecovering(c: string, a: string[]) {
  const record = <T,>(r: T) => { if (RECORDED.has(c)) logAction(runDir, c, a, hitEl, hitNote, prePage); hitEl = hitNote = prePage = undefined; return r; };
  hitEl = hitNote = prePage = undefined;
  try { return record(await run(c, a)); }
  catch (e: any) {
    hitEl = hitNote = prePage = undefined;
    const msg = String(e?.message ?? e);
    if (['start', 'restart', 'stop', 'status'].includes(c) || !WDA_GONE.test(msg) || !existsSync(UDID_FILE)) throw e;
    console.error(`WDA gone (${msg.slice(0, 120)}); restarting it once and retrying "${c}"`);
    logActivity(runDir, 'restart', [`(auto, after: ${msg.slice(0, 60)})`]);
    await run('restart', []);
    return record(await run(c, a));
  }
}
async function run(cmd: string, rest: string[]): Promise<string | void> {
switch (cmd) {
  case 'start': {
    const udid = (rest[0] && !rest[0].startsWith('--') ? rest[0] : undefined) ?? (existsSync(UDID_FILE) ? readFileSync(UDID_FILE, 'utf8').trim() : undefined) ?? env('UDID');
    if (!udid) throw new Error('Pass the device UDID (xcrun xctrace list devices) or set SPEC_AGENT_V2_UDID.');
    // Refuse an uninstallable WDA build before Appium sees it: its failed install would make Appium uninstall the WDA
    // that is on the phone, and the phone would drop its trust in that developer (2026-12-18, lib/wda-build.ts).
    // The shared iOS Appium server on BASE's port (2026-12-21): started here when none answers, as device-android.ts
    // does, so a run never stops on 「fetch failed」 because nobody had started Appium by hand.
    await ensureAppium(BASE, { label: 'Appium (iOS)', ping: ms => call('GET', '/status', undefined, ms).then(() => true, () => false),
      log: join(process.env.HOME ?? '', 'Library/Logs', `appium-android-${new URL(BASE).port || '4723'}.log`) });
    const preinstalled = env('WDA_PREINSTALLED') === '1';
    const choice = preinstalled ? undefined : chosenWda(udid);
    if (choice && !choice.build && (choice.refused.length || env('WDA_DERIVED')))
      blocker(`WDA not launched: ${choice.why}.\n${refusedLines(choice)}`, REBUILD_FIX);
    const wda = choice?.build;
    if (wda) console.error(`WDA build ${wda.dir.split('/').pop()} (${wda.bundle}, ${wda.teamName}): ${choice!.why}${choice!.warn ? `\nWDA WARNING: ${choice!.warn}` : ''}`);
    // A second app of the same team on the phone, so an uninstall of WDA never costs the trust (2026-12-21).
    if (wda) console.error(ensureAnchor(udid, wda));
    // WDA owned by device.ts (2026-12-21, lib/wda-own.ts): launch the prebuilt WDA here and give Appium only its URL, so
    // Appium never builds, signs, installs or uninstalls it. SPEC_AGENT_V2_WDA_APPIUM=1 lets Appium launch it as before.
    if (wda?.xctestrun && !preinstalled && env('WDA_APPIUM') !== '1') {
      const l = await launchOwnedWda(udid, wda);
      if ('kind' in l) ownedBlocker(l);
      let r;
      try {
        r = await call('POST', '/session', { capabilities: { alwaysMatch: { platformName: 'iOS', 'appium:automationName': 'XCUITest',
          'appium:udid': udid, 'appium:noReset': true, 'appium:newCommandTimeout': 7200, 'appium:webDriverAgentUrl': l.url } } }, 300_000);
      } catch (e) { stopOwnedWda(udid); throw e; }
      writeFileSync(SID, r.value.sessionId); writeFileSync(UDID_FILE, udid); writeFileSync(WDA_FILE, new Date().toISOString());
      console.log('session', r.value.sessionId, `(WDA launched by device.ts at ${l.url}; Appium never uninstalls it)`);
      console.log(wdaProfileLine());
      break;
    }
    const caps = { platformName: 'iOS', 'appium:automationName': 'XCUITest', 'appium:udid': udid, 'appium:noReset': true,
      'appium:newCommandTimeout': 7200, 'appium:wdaLaunchTimeout': 180000, 'appium:wdaConnectionTimeout': 180000,
      // WDA signing (the QA team's, as the AT_PDRi suite uses it); without it a rebuild fails with "requires a development team".
      // The chosen prebuilt build's own team and bundle, so Appium launches and looks for the WDA that is installed.
      'appium:xcodeOrgId': env('WDA_TEAM') ?? wda?.team ?? 'LR55RBG94F', 'appium:xcodeSigningId': 'Apple Development',
      'appium:updatedWDABundleId': env('WDA_BUNDLE') ?? wda?.bundle ?? 'com.cyberlinkqa1-4.WebDriverAgentRunner',
      'appium:showXcodeLog': true,
      // lets xcodebuild renew the 7-day team profile through the account signed in to Xcode instead of failing on it
      'appium:allowProvisioningUpdates': true,
      // SPEC_AGENT_V2_WDA_PREINSTALLED=1 launches the WDA already on the phone through devicectl (no xcodebuild, never uninstalled),
      // but on iOS 26.2 with this WDA build it never listened on 8100 (10/27), so xcodebuild stays the default. Appium
      // uninstalls WDA after a failed xcodebuild launch; then `install-wda` and the user trusts the certificate again.
      ...(preinstalled ? { 'appium:usePreinstalledWDA': true } : {}),
      // Since Xcode 27 the WDA project's own deployment target (12.0) no longer builds, so Appium's own build fails with
      // code 65 (2026-12-14). When the run-ios.md rebuild (IPHONEOS_DEPLOYMENT_TARGET=15.0) is in its derived data,
      // launch that build (test-without-building) instead of letting Appium build it again. lib/wda-build.ts picks it.
      ...(wda ? { 'appium:usePrebuiltWDA': true, 'appium:derivedDataPath': wda.dir } : {}) };
    let r;
    try { r = await call('POST', '/session', { capabilities: { alwaysMatch: caps } }, 900_000); }
    catch (e: any) {
      const m = String(e?.message ?? e) + appiumTail();
      if (/not (been explicitly )?trusted/i.test(m)) blocker('WDA cannot launch: the phone does not trust the developer certificate (after a failed launch Appium uninstalls WDA, and removing the last app of that developer drops the trust). On the iPhone: Settings › General › VPN & Device Management › the Developer App certificate › Trust, and enter the passcode. ' + wdaProfileLine());
      if (LOCKED.test(m)) blocker('WDA cannot launch (xcodebuild code 70): the phone is locked, or Xcode still holds a "preparation error" from an earlier lock.');
      if (/0xe8008018|-402620392|identity used to sign the executable is no longer valid/i.test(m)) blocker('WDA could not be installed: the phone says the identity that signed it is no longer valid (its certificate was revoked, usually by another Mac signing in to Xcode with the same Apple ID). Appium has uninstalled the WDA on the phone, so the next WDA needs the phone to trust its developer once. ' + wdaProfileLine(), REBUILD_FIX.replace(' Nothing was installed or uninstalled on the phone.', ''));
      if (/xcodebuild failed with code 6\d/.test(m)) blocker('WDA cannot launch (xcodebuild code 65): usually the phone no longer trusts the developer certificate (Settings › General › VPN & Device Management › Developer App › Trust), or the phone is locked. Set APPIUM_LOG to the Appium server log to see which.');
      throw e;
    }
    writeFileSync(SID, r.value.sessionId); writeFileSync(UDID_FILE, udid); writeFileSync(WDA_FILE, new Date().toISOString());
    console.log('session', r.value.sessionId);
    console.log(wdaProfileLine());
    break;
  }
  case 'install-wda': {
    const udid = storedUdid();
    // The same build `start` launches (lib/wda-build.ts); a path names an .app or a derived data folder instead.
    let app: string | undefined;
    if (rest[0]) {
      const b = rest[0].endsWith('.app') ? undefined : readWdaBuild(rest[0]);
      if (b?.problem) blocker(`WDA not installed: ${rest[0]}: ${b.problem}.`, REBUILD_FIX);
      app = b?.app ?? rest[0];
    } else {
      const c = chosenWda(udid);
      if (!c.build) blocker(`WDA not installed: ${c.why}.\n${refusedLines(c)}`, REBUILD_FIX);
      app = c.build.app;
      console.log(`WDA build ${c.build.dir.split('/').pop()} (${c.build.bundle}, ${c.build.teamName}): ${c.why}`);
    }
    if (!app || !existsSync(app)) throw new Error(`No WebDriverAgentRunner-Runner.app at ${app}`);
    // devicectl wants its own device identifier; map the UDID through `devicectl list devices`.
    let dev = udid ?? '';
    try {
      const out = join(runDir, '.devices.json');
      execFileSync('xcrun', ['devicectl', 'list', 'devices', '--json-output', out], { stdio: 'ignore' });
      const d = JSON.parse(readFileSync(out, 'utf8')).result.devices.find((x: any) => x.hardwareProperties?.udid === udid);
      if (d) dev = d.identifier;
    } catch {}
    execFileSync('xcrun', ['devicectl', 'device', 'install', 'app', '--device', dev, app], { stdio: 'inherit' });
    { const b = rest[0] ? readWdaBuild(rest[0].replace(/\/Build\/Products\/.*$/, '')) : chosenWda(udid).build; if (b) console.log(ensureAnchor(dev, b)); }
    console.log(`installed ${app} — if the phone asks, trust the Developer App certificate (Settings › General › VPN & Device Management)`);
    break;
  }
  case 'restart': {
    // A fresh WDA process: P9 lost its run when one WDA had served 18.5 h and ~22,000 searches (2026-10-23 09:57).
    const force = rest.includes('--force'), pos = rest.filter(a => !a.startsWith('--'));
    const udid = pos[0] ?? (existsSync(UDID_FILE) ? readFileSync(UDID_FILE, 'utf8').trim() : env('UDID'));
    // Keep a live, young WDA (2026-12-10): every restart rebuilds and reinstalls WDA, and one failed launch makes
    // Appium uninstall it, which costs the phone's trust (the user re-trusts with the passcode).
    const ageH = existsSync(WDA_FILE) ? (Date.now() - Date.parse(readFileSync(WDA_FILE, 'utf8'))) / 3_600_000 : Infinity;
    if (!force && !pos[0] && existsSync(SID) && ageH < 3 && await s('GET', '/window/rect').then(() => true, () => false)) {
      await mobile('activateApp', { bundleId: BUNDLE }).catch(() => {});
      console.log(`WDA kept: session alive, started ${ageH.toFixed(1)} h ago (restarted after 3 h, or with --force); the app brought to the front`);
      console.log(wdaProfileLine());
      break;
    }
    if (existsSync(SID)) await call('DELETE', `/session/${sid()}`).catch(() => {});
    if (udid) { try { execFileSync('pkill', ['-f', `xcodebuild.*${udid}`]); } catch {} await sleep(3); }
    await run('start', udid ? [udid] : []);
    await mobile('activateApp', { bundleId: BUNDLE }).catch(() => {});
    console.log('WDA restarted; the app brought to the front');
    break;
  }
  case 'status': {
    console.log(JSON.stringify((await call('GET', '/status')).value));
    console.log(appiumServersLine());
    if (existsSync(SID)) { try { await s('GET', '/window/rect'); console.log('session alive', sid()); } catch (e) { console.log('session not alive:', String(e).slice(0, 200)); } }
    if (existsSync(WDA_FILE)) { const h = (Date.now() - Date.parse(readFileSync(WDA_FILE, 'utf8'))) / 3_600_000; console.log(`WDA started ${h.toFixed(1)} h ago${h > 3 ? ' — run `restart` at the next segment start' : ''}`); }
    console.log(wdaProfileLine());
    { const b = chosenWda().build; if (b) console.log(ensureAnchor(storedUdid(), b, { checkOnly: true })); }
    break;
  }
  case 'design': {
    if (!rest[0]) { console.error('design SCREEN: the Figma screen id (design/plan.json)'); process.exit(2); }
    // --part 2, 3…: the same screen scrolled down (a frame taller than the phone); its texts count for copy and missing
    const pi = rest.indexOf('--part'), part = pi > 0 ? Number(rest[pi + 1]) : 1, words = rest.slice(1).filter((_, i) => pi < 0 || (i + 1 !== pi && i + 1 !== pi + 1));
    // the screenshot and page source of one moment (lib/design-watch.ts settledCapture), in the frame's state: dark or
    // light and the keyboard as Figma draws them, else refused (--anyway "<why>" keeps it, with the reason)
    const ai = words.indexOf('--anyway'), anyway = ai >= 0 ? words.splice(ai, 2)[1] ?? 'yes' : '';
    const one = await settledCapture(async () => (await s('GET', '/source')).value, async () => Buffer.from((await s('GET', '/screenshot')).value, 'base64'));
    const kb = await (async () => /XCUIElementTypeKeyboard\b/.test((await s('GET', '/source')).value))().catch(() => null);
    const off = part > 1 ? [] : stateMismatch(runDir, rest[0], one.png, kb);
    if (off.length && !anyway) { console.error(`not captured: ${rest[0]} is not in its frame's state: ${off.join('; ')}`); process.exit(1); }
    const { kase, png } = saveCapture(runDir, rest[0], { part, note: words.join(' '), png: one.png, xml: one.xml, win: (await s('GET', '/window/rect')).value,
      extra: { ...(one.unsettled ? { unsettled: true } : {}), ...(kb !== null ? { keyboard: kb } : {}), ...(anyway ? { anyway, off } : {}) } });
    console.log(`captured ${rest[0]}${kase ? ` (${kase})` : ''} → ${png}${one.unsettled ? ' — the screen kept changing: wait until it is still and capture again' : ''}`);
    break;
  }
  case 'shot': {
    const dir = join(runDir, 'screenshots'); mkdirSync(dir, { recursive: true });
    const p = join(dir, `${rest[0]}.png`);
    if (rest.includes('--settle') && !(await waitStill(async () => (await s('GET', '/source')).value).catch(() => true)))
      console.log('(the screen kept changing: this screenshot may show it moving)');
    writeFileSync(p, Buffer.from((await s('GET', '/screenshot')).value, 'base64'));
    console.log(p);
    return p;
  }
  case 'look': console.log(look(runDir, rest)); break;
  case 'els': console.log(parseEls(await pageSource(), rest[0]).join('\n')); break;
  case 'source': console.log(await pageSource()); break;
  case 'texts': {
    const xml = await pageSource(); const seen = new Set<string>(); const rows: [number, string][] = [];
    const dec = (t: string) => t.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#10;/g, ' ⏎ ');
    for (const m of xml.matchAll(/<XCUIElementType(\w+)([^>]*)>/g)) {
      const a = Object.fromEntries([...m[2].matchAll(/(\w+)="([^"]*)"/g)].map(x => [x[1], x[2]]));
      if (a.visible !== 'true' || /^(Application|Window|Other|ScrollView|CollectionView|Table|Key|Keyboard)$/.test(m[1])) continue;
      for (const t of [a.label, m[1] === 'TextView' || m[1] === 'TextField' ? a.value : '']) {
        // Skip ids (dotted identifiers) and duplicates; keep the type so buttons can be told from text.
        if (!t || /^[\w-]+(\.[\w-]+)+$/.test(t) || seen.has(t)) continue; seen.add(t);
        rows.push([+a.y, `${m[1] === 'StaticText' ? '' : `[${m[1]}] `}${dec(t)}`]);
      }
    }
    const out = rows.sort((x, y) => x[0] - y[0]).map(r => r[1]).join('\n'); console.log(out);
    if (rest[0]) { mkdirSync(join(runDir, 'screenshots'), { recursive: true });
      writeFileSync(join(runDir, 'screenshots', `${rest[0]}.txt`), out + '\n');
      writeFileSync(join(runDir, 'screenshots', `${rest[0]}.png`), Buffer.from((await s('GET', '/screenshot')).value, 'base64'));
      console.log(`→ screenshots/${rest[0]}.png/.txt`); }
    break;
  }
  case 'tap': { const { args: r, on } = takeOn(rest); const [x, y] = [+r[0], +r[1]]; const b = await guardedPress(x, y, on);
    await mobile('tap', { x, y }); await logTap('tap', { x, y }, b.el, b); console.log('tapped', x, y, b.el ? `(${b.el.type} ${b.el.label || b.el.name})` : ''); break; }
  case 'burst': {
    const [x, y] = rest.map(Number); const n = +(rest[2] ?? 10); const acts: unknown[] = [{ type: 'pointerMove', duration: 0, x, y }];
    for (let i = 0; i < n; i++) acts.push({ type: 'pointerDown', button: 0 }, { type: 'pause', duration: 40 }, { type: 'pointerUp', button: 0 }, { type: 'pause', duration: 90 });
    const b = await beforePress(x, y); await pointer(acts); await logTap('burst', { x, y }, b.el, b); console.log('burst', n, x, y); break;
  }
  case 'hold': { const { args: r, on } = takeOn(rest); const [x, y] = [+r[0], +r[1]];
    // Seconds, at most 30 (2026-12-21): `hold x y 2000` held for 33 min and kept WDA busy; a restart then risks the trust.
    const dur = +(r[2] ?? 1.5);
    if (!(dur > 0 && dur <= 30)) throw new Error(`hold duration is in seconds (0–30), got ${r[2]}: did you mean ${dur >= 100 ? dur / 1000 : dur}?`);
    const b = await guardedPress(x, y, on);
    await mobile('touchAndHold', { x, y, duration: dur }); await logTap('hold', { x, y }, b.el, b); console.log('held'); break; }
  case 'case': {
    // case <ID>: the case now running, so the tap log names it; `case -` clears it
    if (!rest[0] || rest[0] === '-') { try { unlinkSync(join(runDir, '.case')); } catch {} console.log('case cleared'); }
    else { writeFileSync(join(runDir, '.case'), rest[0]); console.log('case', rest[0]); }
    // design plan: report the screens the last row passed without, then watch this row's (lib/design-watch.ts)
    for (const l of armWatch(runDir, rest[0] && rest[0] !== '-' ? rest[0] : null)) console.log(l);
    break;
  }
  case 'drag': {
    const [x1, y1, x2, y2, ms] = rest.map(Number);
    await pointer([{ type: 'pointerMove', duration: 0, x: x1, y: y1 }, { type: 'pointerDown', button: 0 }, { type: 'pause', duration: 120 },
      { type: 'pointerMove', duration: ms || 500, x: x2, y: y2 }, { type: 'pointerUp', button: 0 }]);
    console.log('dragged'); break;
  }
  case 'pinch': {
    // pinch X Y FROM TO [ms]: two fingers on a horizontal line through (X, Y), FROM → TO points apart (TO > FROM zooms in).
    const [x, y, from, to, ms] = rest.map(Number);
    const finger = (id: string, sign: number) => ({ type: 'pointer', id, parameters: { pointerType: 'touch' }, actions: [
      { type: 'pointerMove', duration: 0, x: x + sign * from / 2, y }, { type: 'pointerDown', button: 0 }, { type: 'pause', duration: 100 },
      { type: 'pointerMove', duration: ms || 800, x: x + sign * to / 2, y }, { type: 'pointerUp', button: 0 }] });
    await s('POST', '/actions', { actions: [finger('f1', -1), finger('f2', 1)] });
    console.log('pinched', from, '→', to); break;
  }
  case 'scrollto': {
    // Read the frame from the source itself (never from a column of `els` output) and steer by where the element is.
    const [text, X, TOP, BOTTOM] = [rest[0], +(rest[1] ?? 210), +(rest[2] ?? 120), +(rest[3] ?? 780)];
    if (!text) throw new Error('scrollto TEXT [X TOP BOTTOM]');
    // Drags start and end well inside the band (15 % margins): a drag that starts on a header or bar above/below
    // the list does not scroll it. Travel is 70 % of the band, so every row passes through the band at least once.
    const lo = Math.round(TOP + (BOTTOM - TOP) * 0.15), hi = Math.round(BOTTOM - (BOTTOM - TOP) * 0.15);
    const find = (xml: string) => [...xml.matchAll(/<(XCUIElementType\w+)([^>]*)>/g)]
      .map(m => ({ type: m[1].replace('XCUIElementType', ''), a: Object.fromEntries([...m[2].matchAll(/(\w+)="([^"]*)"/g)].map(x => [x[1], x[2]])) }))
      .filter(e => { const d = (t?: string) => (t ?? '').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'); return d(e.a.name) === text || d(e.a.label) === text; })
      .map(e => ({ ...e, cy: +e.a.y + +e.a.height / 2 }));
    const drag = (dy: number) => pointer([{ type: 'pointerMove', duration: 0, x: X, y: dy > 0 ? lo : hi },
      { type: 'pointerDown', button: 0 }, { type: 'pause', duration: 120 },
      { type: 'pointerMove', duration: 600, x: X, y: dy > 0 ? hi : lo }, { type: 'pause', duration: 150 }, { type: 'pointerUp', button: 0 }]);
    let dir = -1, ends = 0, prev = '';
    for (let i = 0; i < 60; i++) {
      const xml = await pageSource();
      const hits = find(xml);
      // Prefer a Switch when a row's text and its switch share the name (Pink 「Fail every call (ignores number)」).
      const inBand = hits.filter(h => h.a.visible === 'true' && h.cy >= TOP && h.cy <= BOTTOM);
      const ok = inBand.find(h => h.type === 'Switch') ?? inBand[0];
      if (ok) { const line = `${ok.type} | ${ok.a.name ?? ''} | ${ok.a.label ?? ''} | ${ok.a.value ?? ''} | ${ok.a.x},${ok.a.y},${ok.a.width},${ok.a.height}`; console.log(line); return line; }
      // A visible hit outside the band: nudge toward it. Off-screen hits are ignored on purpose — table views keep
      // recycled cells in the source with stale frames (seen: Pink row at y=-346 while it was really further down).
      // Otherwise sweep down to the end of the list, then up to the other end.
      const vis = hits.find(h => h.a.visible === 'true');
      if (vis) dir = vis.cy > BOTTOM ? -1 : 1;
      const sig = parseEls(xml).join('\n');
      if (sig === prev) { ends++; if (ends >= 2) break; dir = -dir; }
      prev = sig;
      await drag(dir); // dir -1: finger moves up, content moves up (reveals rows below)
      await new Promise(r => setTimeout(r, 350));
    }
    throw new Error(`scrollto: "${text}" not found between y ${TOP}-${BOTTOM} after sweeping both ends`);
  }
  case 'id': {
    const e = await s('POST', '/element', { using: 'accessibility id', value: rest.join(' ') }); const id = Object.values(e.value)[0] as string;
    const b = await beforeElement(id);
    await s('POST', `/element/${id}/click`, {}); await logTap('id', b.at, b.el, b); console.log('clicked id', rest.join(' ')); break;
  }
  case 'lbl': {
    const t = rest.join(' ').replace(/"/g, '\\"');
    const e = await s('POST', '/element', { using: '-ios predicate string', value: `visible == 1 AND (name CONTAINS "${t}" OR label CONTAINS "${t}")` });
    const id = Object.values(e.value)[0] as string; const b = await beforeElement(id);
    await s('POST', `/element/${id}/click`, {}); await logTap('lbl', b.at, b.el, b); console.log('clicked', rest.join(' ')); break;
  }
  case 'clear': case 'setval': {
    const e = await s('POST', '/element', { using: 'accessibility id', value: rest[0] }); const id = Object.values(e.value)[0] as string;
    const b = await beforeElement(id);
    await s('POST', `/element/${id}/clear`, {});
    if (cmd === 'setval') await s('POST', `/element/${id}/value`, { text: rest.slice(1).join(' ') });
    await logTap(cmd, b.at, b.el, b); console.log(cmd, rest[0]); break;
  }
  // dismissing the keyboard closes the input it served (inputs need a dismiss step, REQ-038)
  case 'hidekb': await s('POST', '/appium/device/hide_keyboard', {}); await logTap('hidekb', null); console.log('keyboard hidden'); break;
  case 'type': await mobile('keys', { keys: [...rest.join(' ')] }); await logTap('type', null); console.log('typed'); break;
  case 'launch': {
    // launch [--lang en|zh-Hant|ja …]: with --lang, relaunch the app with -AppleLanguages/-AppleLocale launch
    // arguments, so the app runs in that language without touching iOS Settings (lasts until the next plain launch).
    const li = rest.indexOf('--lang');
    // A plain launch relaunches with no launch arguments, so an app started with --lang returns to the device
    // language (activateApp alone kept the old -AppleLanguages process running; fixed 2026-10-20).
    if (li < 0) {
      await mobile('terminateApp', { bundleId: BUNDLE }).catch(() => {});
      await mobile('launchApp', { bundleId: BUNDLE });
      console.log('launched (device language)'); break;
    }
    // a full code (zh-Hant-TW, pt-BR, es-MX: the MUI list in product.json) gives its language and region (user, 2026-11-24)
    const lang = rest[li + 1]; const parts = lang.split('-'); const region = parts.slice(1).find(p => /^[A-Z]{2}$/.test(p));
    const locale = ({ en: 'en_US', 'zh-Hant': 'zh_TW', 'zh-Hans': 'zh_CN', ja: 'ja_JP' } as Record<string, string>)[lang] ?? (region ? `${parts[0]}_${region}` : lang.replace('-', '_'));
    await mobile('terminateApp', { bundleId: BUNDLE }).catch(() => {});
    await mobile('launchApp', { bundleId: BUNDLE, arguments: ['-AppleLanguages', `(${lang})`, '-AppleLocale', locale] });
    console.log(`launched in ${lang} (${locale})`); break;
  }
  case 'appearance': {
    // appearance [light|dark]: read or set the system appearance (Light/Dark mode) through XCUITest.
    if (rest[0]) await mobile('setAppearance', { style: rest[0] });
    console.log(JSON.stringify((await mobile('getAppearance')).value)); break;
  }
  case 'terminate': await mobile('terminateApp', { bundleId: BUNDLE }); console.log('terminated'); break;
  case 'appstate': console.log(JSON.stringify((await mobile('queryAppState', { bundleId: BUNDLE })).value)); break;
  case 'wait': case 'sleep': { const sec = +(rest[0] ?? 5); await new Promise(r => setTimeout(r, sec * 1000)); await s('GET', '/window/rect').catch(() => {}); console.log('waited', sec); break; }
  case 'logs': {
    // The app writes tmp/Logs.zip when ⋯ (debug settings) › General › 「Send logs via...」 is tapped (Write Log must be ON).
    // Pull the folder instead of sending the logs anywhere, then cancel the share sheet.
    const name = [rest[0], stamp()].filter(Boolean).join('-');
    const dir = join(runDir, 'logs', name); mkdirSync(dir, { recursive: true });
    const r = await mobile('pullFolder', { remotePath: `@${BUNDLE}/tmp/` });
    const zip = join(dir, 'tmp.zip'); writeFileSync(zip, Buffer.from(r.value, 'base64'));
    execFileSync('ditto', ['-x', '-k', zip, dir]);
    const walk = (d: string): string[] => readdirSync(d).flatMap(f => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
    for (const z of walk(dir).filter(f => /Logs\d*\.zip$/.test(f))) execFileSync('ditto', ['-x', '-k', z, join(dir, 'unzipped')]);
    const { logs } = configForRunDir(runDir);
    const txt = walk(dir).filter(f => logs.files.test(f));
    console.log(`pulled → ${dir}; ${txt.length} log files matching ${logs.files}`);
    for (const f of txt) {
      const lines = readFileSync(f, 'utf8').split('\n');
      const pick = (re: RegExp | null) => re ? lines.filter(l => re.test(l)) : [];
      const fails = pick(logs.failure), toasts = pick(logs.toast), perf = pick(logs.timing), credit = pick(logs.credit);
      console.log(`\n${f}\n  ${lines.length} lines · ${fails.length} failure · ${toasts.length} toast · ${perf.length} timing · ${credit.length} credit lines`);
      for (const l of [...fails.slice(-15), ...toasts.slice(-10), ...credit.slice(-15)]) console.log('  ' + l.slice(0, 300));
    }
    break;
  }
  case 'ledger': {
    // Rows as { time, credits, feature, product }, newest first, only the ones on screen (scroll for older rows).
    const xml: string = (await s('GET', '/source')).value; const rowsOut: Record<string, string>[] = [];
    const parts = xml.split(/(?=<XCUIElementType\w+ [^>]*name="creditsDetailPage\.CreditDetailsCellView\.cell")/).slice(1);
    for (const part of parts) {
      if (!/^<XCUIElementType\w+ [^>]*visible="true"/.test(part)) continue;
      const texts = [...part.slice(0, 4000).matchAll(/<XCUIElementTypeStaticText [^>]*?(?:name|label)="([^"]*)"/g)]
        .map(m => m[1].replace(/&amp;/g, '&').replace(/&quot;/g, '"')).filter(t => !t.startsWith('creditsDetailPage.'));
      const time = texts.find(t => /^\d{4}-\d\d-\d\d \d\d:\d\d/.test(t)) ?? '';
      const credits = texts.find(t => /^[+-]\d+$/.test(t)) ?? '';
      const product = texts.find(t => /PowerDirector|PhotoDirector|MyEdit|\(iOS\)|\(Android\)/.test(t)) ?? '';
      const feature = texts.filter(t => ![time, credits, product].includes(t)).join(' · ');
      if (time || credits) rowsOut.push({ time, credits, feature, product });
    }
    const dir = join(runDir, 'ledger'); mkdirSync(dir, { recursive: true });
    const p = join(dir, `${[rest[0], stamp()].filter(Boolean).join('-')}.json`);
    writeFileSync(p, JSON.stringify(rowsOut, null, 1));
    console.log(`${rowsOut.length} visible ledger rows → ${p}`);
    for (const r of rowsOut) console.log(`  ${r.time}  ${r.credits.padStart(5)}  ${r.feature}  (${r.product})`);
    console.log('Shared account: rows from other devices appear too; match rows to this run by time and amount.');
    break;
  }
  case 'stop': if (existsSync(SID)) { await call('DELETE', `/session/${sid()}`).catch(() => {}); console.log('session deleted'); } break;
  case 'waitfor': {
    // waitfor "A|B|C" [--gone] [--timeout S] [--every S]: poll quietly until any of the texts is visible (name, label
    // or value contains it; accessibility ids count), or with --gone until none is. Prints one line with the elapsed
    // seconds, which is also the stage timing for the wait-rule cases. Pass the failure texts too ("Here's your
    // drama|Couldn't create video|Try again") so a failure ends the wait instead of the timeout.
    const a = [...rest]; const take = (n: string) => { const i = a.indexOf(n); return i < 0 ? undefined : a.splice(i, 2)[1]; };
    const gi = a.indexOf('--gone'); const gone = gi >= 0; if (gone) a.splice(gi, 1);
    const timeout = Number(take('--timeout') ?? 600), every = Number(take('--every') ?? 3);
    const alts = a.join(' ').split('|').map(t => t.trim()).filter(Boolean);
    if (!alts.length) throw new Error('waitfor "TEXT[|TEXT…]" [--gone] [--timeout S] [--every S]');
    const t0 = Date.now(); const secs = () => Math.round((Date.now() - t0) / 1000);
    for (;;) {
      let hit = '';
      for (const t of alts) { const e = await visibleContaining(t); if (e) { hit = `${t} | ${await describe(e)}`; break; } }
      if (!gone && hit) { const l = `found after ${secs()} s: ${hit}`; console.log(l); if (watching()) await pageSource().catch(() => ''); return l; }
      if (gone && !hit) { const l = `gone after ${secs()} s: ${alts.join(' | ')}`; console.log(l); return l; }
      if (Date.now() - t0 > timeout * 1000) {
        const p = await quiet('shot', [`waitfor-timeout-${stamp()}`]);
        throw new Error(`waitfor: ${gone ? 'still visible' : 'none of'} "${alts.join('|')}" after ${secs()} s (screenshot ${p})`);
      }
      await new Promise(r => setTimeout(r, every * 1000));
    }
  }
  case 'expect': case 'expect-not': {
    // expect "A|B": fail unless one is visible now; expect-not "A|B": fail if any is (e.g. after a waitfor that also
    // accepted failure texts, so a recipe stops on the failure).
    const alts = rest.join(' ').split('|').map(t => t.trim()).filter(Boolean); let hit = '';
    for (const t of alts) if (await visibleContaining(t)) { hit = t; break; }
    if (cmd === 'expect' && !hit) throw new Error(`expect: none of "${alts.join('|')}" is visible`);
    if (cmd === 'expect-not' && hit) throw new Error(`expect-not: "${hit}" is visible`);
    console.log(`${cmd} ok${hit ? `: ${hit}` : ''}`); return;
  }
  case 'page': {
    // page <id,id,…> [--timeout s]: the screen is the page an action was done on last time (a replay flow's check
    // before each press, lib/replay.ts); waits up to 6 s for it, then fails and nothing after it is pressed.
    const ti = rest.indexOf('--timeout'), limit = ti >= 0 ? Number(rest[ti + 1]) || 6 : 6, want = (rest[0] ?? '').split(',').filter(Boolean);
    let m = pageMatch(want, []);
    for (const end = Date.now() + limit * 1000; ;) {
      m = pageMatch(want, iosPageIds((await s('GET', '/source')).value));
      if (m.ok || Date.now() >= end) break; await sleep(0.5);
    }
    if (!m.ok) throw new Error(`a page the last run did not have here: ${m.missing.length} of its ${want.length} ids are missing (${m.missing.slice(0, 8).join(', ')}${m.missing.length > 8 ? ', …' : ''}); `
      + `on screen now and not then: ${m.extra.slice(0, 12).join(', ') || 'nothing'}${m.extra.length > 12 ? ', …' : ''}`);
    console.log(`page ok (${want.length - m.missing.length}/${want.length} ids)`); return;
  }
  case 'tapif': {
    // tapif TEXT: tap the visible element whose name or label is exactly TEXT (else contains it); skip if absent.
    const t = rest.join(' ');
    const e = (await visibleIds(exactPred(t)))[0] ?? await visibleContaining(t);
    if (!e) { hitNote = 'not present, nothing tapped'; console.log(`not present: ${t}`); return; }
    const b = await beforeElement(e);
    await s('POST', `/element/${e}/click`, {}); await logTap('tapif', b.at, b.el, b); console.log(`tapped ${t}`); return;
  }
  case 'pink': {
    // Pink debug tweaks in one call each (from the Launcher; the panel's list band is X 210, TOP 110, BOTTOM 300):
    //   pink open ["<group>"]        close any Pink panel, reveal the overlay, ☰ Tweaks, then open the group
    //   pink set "<row>" <value>     Switch rows: on|off. Value rows: tap the row, pick the option (exact name, else the
    //                                option that starts with it, e.g. System), then read the row back
    //   pink tap "<row>"             tap an action row, e.g. 「Use up today's chats」
    //   pink show                    every row and value of the open group (for read-backs and checkpoints)
    //   pink close                   Dismiss and close the overlay
    //   pink tier Free|Pro|Pro+|System   [0] IAP › status, read back, close
    // Every set/tap/tier saves screenshots/pink-<row>-<time>.png and prints the read-back line.
    const [sub, ...pa] = rest;
    const T0 = Date.now(); const tr = (m: string) => { if (process.env.PINK_TRACE) console.error(`  [${((Date.now() - T0) / 1000).toFixed(1)} s] ${m}`); };
    // The panel moves with the Pink bubble (P1: y 60–330; later y 171–442), so the list band comes from the panel's
    // own frame each time: below its 45-pt navigation bar, above its Dismiss bar.
    let band = ['210', '110', '300'];
    const setBand = async () => {
      const c = await byName('debug.UIView.mainContainer'); if (!c) return;
      const r = (await s('GET', `/element/${c}/rect`)).value;
      band = [String(Math.round(r.x + r.width / 2)), String(Math.round(r.y + 48)), String(Math.round(r.y + r.height - 40))];
    };
    const drag = (from: number, to: number, ms: number) => quiet('drag', [band[0], String(from), band[0], String(to), String(ms)]);
    const [, bTop, bBot] = [0, 1, 2].map(i => () => Number(band[i]));
    // Flick the open list to its top so searches run top-down: a row hidden under the title bar is marked invisible,
    // and scrollto would otherwise sweep the whole list down and back up before finding it (minutes on this phone).
    const toTop = async () => {
      const lo = bTop() + Math.round((bBot() - bTop()) * 0.15), hi = bBot() - Math.round((bBot() - bTop()) * 0.15);
      for (let i = 0; i < 3; i++) await drag(lo, hi, 120);
      await sleep(1);
    };
    const close = async () => {
      for (const id of ['Dismiss', 'debug.UIButton.close', 'shortcutDemo.UIButton.backButton']) {
        const e = await byName(id);
        if (e) { await s('POST', `/element/${e}/click`, {}); await sleep(0.8); }
      }
    };
    const open = async (group?: string) => {
      await close();
      const home = await byName('launcher.UIButton.homeButton');
      if (!home) throw new Error('pink: not on the Launcher (no Home tab visible); back out of the current page first');
      await s('POST', `/element/${home}/click`, {}); await sleep(0.8);
      // The bubble and its panel can be dragged, and a drag that starts on them moves them (P1 found them at 37,95,
      // later at 13,171 and 24,82). So tap the bubble where it is, and scroll the Launcher only when the overlay has to
      // be revealed, with drags that start below the panel.
      let tw = await byName('debug.UIButton.tweaks');
      if (!tw) {
        if (!(await byName('debug.UIImageView.mode'))) {
          for (let i = 0; i < 2; i++) await quiet('drag', ['210', '560', '210', '900', '300']);
          await quiet('burst', ['267', '95', '10']); await sleep(1.5);
        }
        // A tap right after the panel closes can be swallowed by its closing animation: wait, tap, and tap once more
        // only if the panel still has not opened after 3 s.
        await sleep(1);
        for (let attempt = 0; attempt < 2 && !tw; attempt++) {
          const b = await byName('debug.UIImageView.mode');
          if (b) { const r = (await s('GET', `/element/${b}/rect`)).value; await mobile('tap', { x: r.x + r.width / 2, y: r.y + r.height / 2 }); }
          for (let k = 0; k < 6 && !(tw = await byName('debug.UIButton.tweaks')); k++) await sleep(0.5);
        }
      }
      if (!tw) { const p = await quiet('shot', [`pink-open-failed-${stamp()}`]); throw new Error(`pink: ☰ Tweaks button not found after revealing the overlay (screenshot ${p})`); }
      await s('POST', `/element/${tw}/click`, {});
      let dis; for (let k = 0; k < 10 && !(dis = await byName('Dismiss')); k++) await sleep(0.6);
      if (!dis) throw new Error('pink: Tweaks list did not open');
      await setBand();
      if (group) { await toTop(); await quiet('scrollto', [group, ...band]); await clickExact(group); await sleep(1.2); }
      console.log(`Pink open${group ? ` › ${group}` : ''}`);
    };
    let atTop = false;
    const rowLine = async (row: string) => {
      if (!atTop) { await toTop(); atTop = true; }
      const l = await quiet('scrollto', [row, ...band]) as string;
      const [type, , , value, frame] = l.split(' | '); const [x, y, w, h] = frame.split(',').map(Number);
      return { type, value, x, y, w, h };
    };
    const rowValue = async (row: string) => {
      const r = await rowLine(row);
      if (r.type === 'Switch') return { ...r, shown: r.value === '1' ? 'on' : 'off' };
      const xml: string = subtree((await s('GET', '/source')).value, 'debug.UIView.mainContainer');
      const shown = parseEls(xml).map(l => l.split(' | ')).filter(f => { const [ex, ey, , eh] = f[4].split(',').map(Number);
        const cy = ey + eh / 2; return cy >= r.y - 6 && cy <= r.y + r.h + 6 && ex > r.x + 10 && f[2] !== row && f[1] !== row; })
        .map(f => f[2] || f[1] || f[3]).filter(t => t && !/^[\w.-]+\.[\w.-]+$/.test(t));
      return { ...r, shown: [...new Set(shown)].join(' ') || '?' };
    };
    const evidence = async (row: string) => quiet('shot', [`pink-${row.replace(/[^\w]+/g, '-').replace(/^-|-$/g, '').toLowerCase()}-${stamp()}`]);
    if (sub === 'open') { await open(pa.join(' ') || undefined); return; }
    await setBand();
    if (sub === 'close') { await close(); console.log('Pink closed'); return; }
    if (sub === 'tap') { const row = pa.join(' '); const r = await rowLine(row); await mobile('tap', { x: r.x + r.w / 2, y: r.y + r.h / 2 }); await sleep(1); console.log(`tapped ${row} (${await evidence(row)})`); return; }
    if (sub === 'set' || sub === 'tier') {
      if (sub === 'tier') await open('[0] IAP');
      const [row, want] = sub === 'tier' ? ['status', pa.join(' ')] : [pa[0], pa.slice(1).join(' ')];
      if (!row || !want) throw new Error('pink set "<row>" <on|off|option>  /  pink tier Free|Pro|Pro+|System');
      tr('find row'); const r = await rowLine(row); tr('row found');
      if (r.type === 'Switch') {
        if (!['on', 'off'].includes(want)) throw new Error(`${row} is a switch: use on or off`);
        if ((r.value === '1') !== (want === 'on')) { await mobile('tap', { x: r.x + r.w / 2, y: r.y + r.h / 2 }); await sleep(1); }
      } else {
        await mobile('tap', { x: r.x + r.w / 2, y: r.y + r.h / 2 }); await sleep(1.5);
        let opt = await byName(want);
        if (!opt) { try { await quiet('scrollto', [want, ...band]); opt = (await visibleIds(exactPred(want)))[0]; } catch {} }
        if (!opt) opt = (await visibleIds(`visible == 1 AND type == "XCUIElementTypeStaticText" AND (label BEGINSWITH[c] "${esc(want)}" OR name BEGINSWITH[c] "${esc(want)}")`))[0];
        if (!opt) { const p = await quiet('shot', [`pink-no-option-${stamp()}`]); throw new Error(`pink: option "${want}" not in the ${row} list (screenshot ${p})`); }
        tr('option found'); await s('POST', `/element/${opt}/click`, {}); await sleep(1.5);
        // Picking an option pops back by itself; only go back if the list is still open.
        if (!(await byName(row))) { const b = await byName('BackButton'); if (b) { await s('POST', `/element/${b}/click`, {}); await sleep(1); } }
      }
      tr('read back'); const v = await rowValue(row); const p = await evidence(row); tr('done');
      const ok = r.type === 'Switch' ? v.shown === want : v.shown.toLowerCase().startsWith(want.toLowerCase());
      console.log(`${row} = ${v.shown}${ok ? '' : `  (WANTED ${want})`}  ${p}`);
      if (sub === 'tier') await close();
      if (!ok) throw new Error(`pink: ${row} reads "${v.shown}", wanted "${want}"`);
      return;
    }
    if (sub === 'show') {
      // Sweep the open group top to bottom; each row is the elements sharing one line in the band: a Switch gives
      // on/off, otherwise the leftmost text is the row and the texts to its right are its value.
      const isId = (t: string) => /^[\w.\[\]-]+\.[\w.-]+$/.test(t) && !t.includes(' ');
      const title = (pa.join(' ') || '').trim();
      const lo = bTop() + Math.round((bBot() - bTop()) * 0.15), hi = bBot() - Math.round((bBot() - bTop()) * 0.15);
      await toTop();
      const rows = new Map<string, string>();
      for (let i = 0, prev = ''; i < 20; i++) {
        const els = parseEls(subtree((await s('GET', '/source')).value, 'debug.UIView.mainContainer')); const sig = els.join('\n'); if (sig === prev) break; prev = sig;
        const items = els.map(l => l.split(' | ')).map(f => { const [x, y, w, h] = f[4].split(',').map(Number); return { type: f[0], name: f[1], label: f[2], value: f[3], x, cy: y + h / 2 }; })
          .filter(e => e.cy >= bTop() && e.cy <= bBot() && ['StaticText', 'Switch', 'Button', 'TextField'].includes(e.type))
          .map(e => e.type === 'TextField' ? { ...e, label: e.value } : e)   // option rows show their value in a TextField
          .filter(e => { const t = e.label || e.name; return t && !isId(t) && !/scroll bar|^Dismiss$|^Back$|^Tweaks$|^Reset$|^isLocationAt|^[A-Z]{2}: (true|false)$/.test(t) && t !== title; });
        const lines: (typeof items)[] = [];
        for (const e of items.sort((a, b) => a.cy - b.cy)) { const l = lines.find(g => Math.abs(g[0].cy - e.cy) < 10); if (l) l.push(e); else lines.push([e]); }
        for (const l of lines) {
          l.sort((a, b) => a.x - b.x);
          const sw = l.find(e => e.type === 'Switch');
          const key = sw ? (sw.name || sw.label) : (l[0].label || l[0].name);
          const val = sw ? (sw.value === '1' ? 'on' : 'off') : [...new Set(l.slice(1).map(e => e.label || e.name))].filter(v => v !== key).join(' ');
          if (!rows.has(key) || (!rows.get(key) && val)) rows.set(key, val);
        }
        await drag(hi, lo, 500); await sleep(0.3);
      }
      for (const [k, v] of rows) console.log(`${k}${v ? ` = ${v}` : ''}`);
      return;
    }
    throw new Error('pink open|set|tap|show|close|tier');
  }
  default: throw new Error(`Unknown command ${cmd}`);
}
}
// `do`: run a recipe (a .steps file, one device.ts command per line, "$1".."$9" filled from the extra arguments) or an
// inline list ("tap 1 2 ;; waitfor X ;; shot Y") as ONE call. A line starting with "?" may fail without stopping the
// recipe. On the first real failure it prints the step, saves a screenshot and the visible elements, and exits 1.
// Recipes for a feature live in library/<product>/<feature>/<platform>/recipes/.
try {
  if (cmd === 'do') await runRecipe(runDir, rest, runRecovering, async () => [
    `  screenshot ${await quiet('shot', [`do-fail-${stamp()}`]).catch(() => '?')}`,
    ...parseEls(await (async () => (await s('GET', '/source')).value as string)().catch(() => '')).slice(0, 40)]);
  else await runRecovering(cmd, rest);
} catch (e: any) { console.error(String(e?.message ?? e)); process.exit(1); }

