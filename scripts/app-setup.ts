// App setup on the real QA iPhone through the run's Appium session (the one device.ts started).
// Adapted from the AT_PDRi automation suite (TestFlight install, first-launch dialogs, credits page), taking only
// the steps the spec agent v2 needs. Never run that suite itself: it can buy credits and consume generations.
// Usage: node scripts/app-setup.ts <run dir> <command> [args]
//   build                         installed the app version and build (from WDA listApps)
//   reinstall <version> <build>   uninstall the app, install exactly <version> (<build>) from TestFlight's
//                                 Previous Builds, wait until installed, check the build, open the app.
//                                 --check-only: keep the app, just confirm TestFlight still offers that build
//   install <version> <build>     the same without the uninstall: TestFlight installs the build over the app that
//                                 is there (its data kept), for a phone the app must never be uninstalled on
//   first-launch                  clear first-launch screens until the Launcher shows: TestFlight build notes
//                                 (Continue), tracking (Ask App Not to Track), GDPR (Get Started), photo access
//                                 (Allow Full Access), IAP page (close), notifications (Allow)
//   server                        print the backend label shown on the Launcher (expect "Developer Server")
//   credits                       open AI Magic › credit pill › Credits page and print the balance
//   claim-daily                   on the Credits page, tap Claim for the complimentary daily credits (free)
//   topup --confirm [--need auto|<N>] [--segment <id>] [--wait <minutes>]
//                                 buy sandbox credit packs (2000 each). Taps Purchase only when Apple's sheet says "You
//                                 will not be charged". --need buys as many packs as it takes to reach N (auto: what the
//                                 run's open rows need, lib/credits.ts), none when the balance covers it, and records the
//                                 check; without it, one pack. When Apple asks for the account's password it waits for
//                                 the user to answer on the phone (--wait, 10 minutes by default) and goes on; exit 3
//                                 when nobody does. It never types one.
//   pink-switch "<name>" on|off   with a Pink › Tweaks list open (the feature's menu in feature.json `pink.menu`), scroll the small panel to
//                                 the named switch, set it, and read its value back
//   devserver                     ⋯ debug page: Write Log ON and 「Use developer server:」 ON (alert › OK), relaunch,
//                                 clear the intro pages, check the Launcher says 「Developer Server」
//   fresh <version> <build> [--tier Free|Pro|Pro+|System]
//                                 the whole fresh-install setup of one case: reinstall › first-launch › devserver ›
//                                 Pink Log stage timings ON › tier › Launcher screenshot (pull logs before it)
//   pull-logs [name]              from any screen: back out to the Launcher (tapping 「Leave anyway」 if asked — only
//                                 use when nothing is generating), reveal the debug overlay if needed, ⋯ › Send logs
//                                 via..., pull them with device.ts logs, close the share sheet, return to the Launcher.
//                                 Then slice them per case: node scripts/log-slice.ts <run dir> <pull dir>
// Every command prints what it saw; screenshots go to <run dir>/screenshots/setup-*.png.
import './lib/legacy-names.ts';
import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { packsFor, recordCheck, runNeed } from './lib/credits.ts';
import { configForRunDir, productValue } from './lib/feature-config.ts';

// Settings come from SPEC_AGENT_V2_<name>; the older PDR_<name> spellings still work.
const env = (k: string, old = k) => process.env[`SPEC_AGENT_V2_${k}`] ?? process.env[`PDR_${old}`];
const BASE = process.env.APPIUM_URL ?? 'http://127.0.0.1:4723';
const TF = 'com.apple.TestFlight';
const [runDir, cmd, ...rest] = process.argv.slice(2);
if (!runDir || !cmd) { console.error('Usage: node scripts/app-setup.ts <run dir> build|install|reinstall|first-launch|server|devserver|fresh|credits|claim-daily|topup|pink-switch|pull-logs'); process.exit(2); }
const APP = env('APP_BUNDLE', 'BUNDLE') ?? productValue(runDir, p => p.ios?.bundle_id, 'APP_BUNDLE');
const APP_NAME = env('APP_NAME') ?? productValue(runDir, p => p.ios?.testflight_name ?? p.name, 'APP_NAME');   // as TestFlight lists it
const sid = readFileSync(join(runDir, '.session'), 'utf8').trim();
// Every command leaves a time stamp; run-log.ts `time` uses them to tell test time from idle waits.
try { appendFileSync(join(runDir, 'activity.log'), `${new Date().toISOString()} ${cmd} ${rest.join(' ').slice(0, 80)}\n`); } catch {}
const sleep = (s: number) => new Promise(r => setTimeout(r, s * 1000));

async function call(method: string, path: string, body?: unknown, timeout = 300_000) {
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), timeout);
  const r = await fetch(`${BASE}/session/${sid}${path}`, { method, headers: { 'content-type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body), signal: ctl.signal });
  clearTimeout(t);
  const j: any = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`HTTP ${r.status}: ${String(j?.value?.message ?? '').slice(0, 300)}`);
  return j.value;
}
const mobile = (script: string, args: unknown = {}) => call('POST', '/execute/sync', { script: `mobile: ${script}`, args: [args] });
const elId = (v: any) => (v ? Object.values(v)[0] as string : null);
async function find(pred: string): Promise<string | null> {
  try { return elId(await call('POST', '/element', { using: '-ios predicate string', value: pred }, 30_000)); } catch { return null; }
}
async function findAll(pred: string): Promise<string[]> {
  try { return (await call('POST', '/elements', { using: '-ios predicate string', value: pred }, 30_000)).map(elId); } catch { return []; }
}
async function findX(xpath: string): Promise<string | null> {
  try { return elId(await call('POST', '/element', { using: 'xpath', value: xpath }, 60_000)); } catch { return null; }
}
const rect = async (id: string) => call('GET', `/element/${id}/rect`);
const attr = async (id: string, a: string) => call('GET', `/element/${id}/attribute/${a}`).catch(() => null);
const click = async (id: string) => call('POST', `/element/${id}/click`, {});
async function waitFor(pred: string, secs: number): Promise<string | null> {
  const end = Date.now() + secs * 1000;
  while (Date.now() < end) { const e = await find(pred); if (e) return e; await sleep(1); }
  return null;
}
async function tapIf(pred: string, label: string): Promise<boolean> {
  const e = await find(pred); if (!e) return false;
  await click(e); console.log(`  tapped ${label}`); await sleep(1.5); return true;
}
async function shot(name: string) {
  const dir = join(runDir, 'screenshots'); mkdirSync(dir, { recursive: true });
  const p = join(dir, `setup-${name}.png`); writeFileSync(p, Buffer.from(await call('GET', '/screenshot'), 'base64')); return p;
}
const swipeUp = () => mobile('swipe', { direction: 'up' }).catch(() => {});
async function installed(): Promise<{ version?: string; build?: string } | null> {
  const apps = await mobile('listApps', { applicationType: 'User' });
  const a = apps?.[APP]; return a ? { version: a.CFBundleShortVersionString, build: a.CFBundleVersion } : null;
}
const onScreen = async (id: string) => { const r = await rect(id); return r.y > 0 && r.y < 900 && r.height > 0; };

const pointer = (actions: unknown[]) => call('POST', '/actions', { actions: [{ type: 'pointer', id: 'f', parameters: { pointerType: 'touch' }, actions }] });
// From any screen: back out to the Launcher (tapping 「Leave anyway」 if asked — only when nothing is generating), reveal
// the debug overlay if needed and open the ⋯ debug page.
async function openDebugPage() {
  const onLauncher = async () => !!(await find('name == "launchpadViewController.UILabel.serverTypeLabel" OR name == "launcher.button.settings"'));
  for (let i = 0; i < 10 && !(await onLauncher()); i++) {
    if (await tapIf('type == "XCUIElementTypeButton" AND (label == "Leave anyway" OR label == "Leave")', 'Leave anyway')) continue;
    const back = await find('type == "XCUIElementTypeButton" AND (name ENDSWITH ".UIButton.back" OR name ENDSWITH ".UIButton.backButton" OR name ENDSWITH ".button.back" OR name ENDSWITH ".UIButton.btnBack" OR name == "header.closeButton")');
    if (back) { await click(back); await sleep(1.5); continue; }
    if (!(await tapIf('name == "launcher.UIButton.homeButton"', 'Home'))) { await mobile('activateApp', { bundleId: APP }); await sleep(2); }
  }
  if (!(await onLauncher())) { console.log(await shot('pull-logs-lost')); throw new Error('Could not get back to the Launcher'); }
  await tapIf('name == "launcher.UIButton.homeButton"', 'Home');
  for (let i = 0; i < 2; i++) await pointer([{ type: 'pointerMove', duration: 0, x: 210, y: 300 }, { type: 'pointerDown', button: 0 }, { type: 'pause', duration: 100 }, { type: 'pointerMove', duration: 300, x: 210, y: 800 }, { type: 'pointerUp', button: 0 }]);
  await sleep(1);
  let dbg = await find('name == "launchpadViewController.UIButton.debugSettingBtn"');
  if (!dbg) {
    const acts: unknown[] = [{ type: 'pointerMove', duration: 0, x: 267, y: 95 }];
    for (let i = 0; i < 10; i++) acts.push({ type: 'pointerDown', button: 0 }, { type: 'pause', duration: 40 }, { type: 'pointerUp', button: 0 }, { type: 'pause', duration: 90 });
    await pointer(acts); await sleep(1.5);
    await tapIf('label == "Allow Full Access"', 'Allow Full Access (photos)');
    dbg = await find('name == "launchpadViewController.UIButton.debugSettingBtn"');
  }
  if (!dbg) { console.log(await shot('pull-logs-no-debug')); throw new Error('Debug ⋯ button not revealed (burst 267,95 on the Launcher top)'); }
  await click(dbg); await sleep(2);
}

const LAUNCHER = 'name == "launcher.button.settings" OR (name == "launcher.UIButton.homeButton" AND value == "1")';

const PACK = 2000, MAX_PACKS = 5;
const BALANCE = 'name == "creditsHomePage.UILabel.remainingCredits"';
async function readBalance(): Promise<number> {
  const e = await find(BALANCE), t = e ? String(await attr(e, 'label') ?? '').replace(/[,\s]/g, '') : '';
  return /^\d+$/.test(t) ? Number(t) : NaN;
}
/** Bring the app to the front, open AI Magic › credit pill › Credits (unless it is showing) and read the balance. */
async function openCredits(): Promise<number> {
  await mobile('activateApp', { bundleId: APP });
  if (!(await waitFor(`${BALANCE} OR ${LAUNCHER} OR name == "launcher.UIButton.homeButton"`, 20))) {   // a start-up page is in the way
    const { execFileSync } = await import('node:child_process');
    execFileSync('node', [join(import.meta.dirname, 'app-setup.ts'), runDir, 'first-launch'], { stdio: 'inherit' });
  }
  if (!(await find(BALANCE))) {
    if (!(await find(LAUNCHER))) await tapIf('name == "launcher.UIButton.homeButton"', 'Home');
    await tapIf('name == "launcher.button.aiMagic"', 'AI Magic'); await sleep(1);
    if (!(await tapIf('name == "launcher.button.creditEntry" OR name == "creditEntry.UIView.background"', 'credit pill')))
      throw new Error('Credit pill not found on AI Magic');
    await sleep(2);
  }
  await waitFor(BALANCE, 15);
  return readBalance();
}
/** Apple wants the account's password or verification: only a person answers that. Wait for them (--wait minutes, 10 by
 *  default; true once the prompt is gone), else exit 3 with the prompt left on the phone. Nothing is ever typed here. */
async function waitAtPassword(): Promise<boolean> {
  const asks = () => find('type == "XCUIElementTypeSecureTextField" OR (type == "XCUIElementTypeAlert" AND label CONTAINS "Apple Account Verification")');
  if (!(await asks())) return false;
  const wi = rest.indexOf('--wait'), mins = wi >= 0 ? Number(rest[wi + 1]) : 10;
  console.log(await shot('topup-password'));
  console.log(`WAITING: Apple asks for the account's password. The user answers it on the phone (never the agent); up to ${mins} min.`);
  for (const end = Date.now() + mins * 60_000; Date.now() < end;) {
    await sleep(3);
    // the page source can miss the sheet for a moment while it is being confirmed: gone means gone twice
    if (!(await asks())) { await sleep(2); if (!(await asks())) { console.log('  the prompt was answered or closed'); return true; } }
  }
  console.log('STOP: nobody answered the prompt; it is still on the phone. Answer it, then run this command again.');
  process.exit(3);
}
/** Buy one sandbox pack from the Credits page; the new balance. Purchase is tapped only on Apple's no-charge sheet. */
async function buyPack(before: number): Promise<number> {
  if (!(await tapIf('name == "creditsHomePage.UIButton.purchase"', 'Buy More'))) throw new Error('Buy More not found');
  await sleep(3);
  const label = await waitFor(`name == "subscribePlanRadioButton.UILabel.label" AND label == "${PACK}"`, 10);
  if (!label) throw new Error(`No ${PACK}-credit pack listed`);
  const lr = await rect(label);
  for (const c of await findAll('name == "subscribePlanButtonType.SubscribePlanRadioButton.button"')) {
    const cr = await rect(c);
    if (cr.x <= lr.x && lr.x <= cr.x + cr.width && cr.y <= lr.y && lr.y <= cr.y + cr.height) { await mobile('tap', { x: cr.x + cr.width / 2, y: cr.y + cr.height / 2 }); break; }
  }
  await sleep(1);
  const get = await find('name == "creditsIAPVC.UIButton.confirm"');
  const getText = get ? String(await attr(get, 'label')) : '';
  if (!getText.includes(`Get ${PACK} Credits`)) throw new Error(`${PACK} pack not selected (button reads ${getText})`);
  await click(get!);
  for (let end = Date.now() + 60_000; !(await find('name == "payment-sheet"')); await sleep(1)) {
    if (await waitAtPassword()) end = Date.now() + 60_000;
    if (Date.now() > end) { console.log(await shot('topup-no-sheet')); throw new Error('Apple payment sheet did not appear (relaunch the app; a second purchase in one session spins)'); }
  }
  if (!(await find('label CONTAINS "You will not be charged"'))) { console.log(await shot('topup-not-sandbox')); throw new Error('Sheet does not say "You will not be charged": not tapping Purchase'); }
  console.log('  sandbox sheet confirmed', await shot('topup-sheet'));
  if (!(await tapIf('type == "XCUIElementTypeButton" AND name == "footer" AND label == "Purchase"', 'Purchase'))) throw new Error('Purchase button not found on the sheet');
  for (let end = Date.now() + 60_000; !(await find('type == "XCUIElementTypeAlert" AND label CONTAINS "all set"')); await sleep(2)) {
    if (await waitAtPassword()) end = Date.now() + 60_000;
    // Never tried again here: the purchase may have gone through, so the balance is read first.
    if (Date.now() > end) { console.log(await shot('topup-no-result')); throw new Error('Neither "You\'re all set" nor an account prompt within 60 s: read `credits` before buying again'); }
  }
  await tapIf('type == "XCUIElementTypeButton" AND name == "OK"', 'OK');
  let after = NaN;
  for (const end = Date.now() + 30_000; Date.now() < end; await sleep(2)) { after = await readBalance(); if (after > before) break; }
  console.log(`balance ${before} → ${after} (expected +${PACK})`);
  if (!(after >= before + PACK)) { console.log(await shot('topup-balance')); throw new Error(`The balance did not rise by ${PACK}: check the credit history before buying again`); }
  return after;
}

switch (cmd) {
  case 'build': console.log(JSON.stringify(await installed())); break;

  case 'install':
  case 'reinstall': {
    const [version, build] = rest;
    if (!version || !build) throw new Error(`${cmd} <version> <build>, e.g. ${cmd} 16.9.0 189631`);
    const keep = cmd === 'install';   // install over the app that is there: nothing is uninstalled
    const checkOnly = !keep && rest.includes('--check-only');
    // AGENTS.md (user, 2026-10-29): the app cannot be installed again for now, so uninstalling it is off unless the
    // user lifts that rule and the brief sets SPEC_AGENT_V2_ALLOW_REINSTALL=1.
    if (!keep && !checkOnly && process.env.SPEC_AGENT_V2_ALLOW_REINSTALL !== '1') throw new Error(`Refusing to uninstall ${APP_NAME}: it cannot be installed again for now (AGENTS.md, "Never uninstall PowerDirector"). Record fresh-install cases Blocked --as test-data.`);
    console.log('before:', JSON.stringify(await installed()));
    if (!keep && !checkOnly) {
      if (await mobile('isAppInstalled', { bundleId: APP })) { await mobile('removeApp', { bundleId: APP }); await sleep(3); }
      if (await mobile('isAppInstalled', { bundleId: APP })) throw new Error(`${APP_NAME} is still installed after removeApp`);
      console.log('uninstalled');
    }
    await mobile('terminateApp', { bundleId: TF }).catch(() => {}); await sleep(2);
    await mobile('activateApp', { bundleId: TF }); await sleep(5);
    await tapIf('name == "Allow" OR label == "Allow"', 'Allow (TestFlight notifications)');
    await tapIf('name == "Not Now" OR label == "Not Now"', 'Not Now (TestFlight sign-in)');
    const cell = await waitFor(`type == "XCUIElementTypeCell" AND (name CONTAINS "${APP_NAME}" OR label CONTAINS "${APP_NAME}")`, 20)
      ?? await waitFor(`name BEGINSWITH "${APP_NAME}" OR label BEGINSWITH "${APP_NAME}"`, 5);
    if (!cell) { console.log(await shot('tf-no-app')); throw new Error(`${APP_NAME} not listed in TestFlight`); }
    await click(cell); await sleep(3);
    const prev = await waitFor('name == "Previous Builds" OR label == "Previous Builds"', 30);
    if (!prev) { console.log(await shot('tf-no-previous')); throw new Error('Previous Builds not shown'); }
    await click(prev); await sleep(3);
    let v = await find(`name == "${version}" OR label == "${version}"`);
    for (let i = 0; !v && i < 10; i++) { await swipeUp(); await sleep(1); v = await find(`name == "${version}" OR label == "${version}"`); }
    if (!v) { console.log(await shot('tf-no-version')); throw new Error(`Version ${version} not in Previous Builds`); }
    await click(v); await sleep(2);
    let tapped = false;
    for (let i = 0; !tapped && i <= 10; i++) {
      if (i) { await swipeUp(); await sleep(1); }
      const txt = await find(`name CONTAINS "${build}" OR label CONTAINS "${build}"`);
      if (!txt || !(await onScreen(txt))) continue;
      if (checkOnly) { tapped = true; console.log(`TestFlight offers ${version} (${build})`, await shot('tf-check')); break; }
      for (const xp of [`//XCUIElementTypeOther[contains(@name, "${build}")]/following-sibling::XCUIElementTypeButton[@name="Install"]`,
        `//XCUIElementTypeOther[contains(@name, "${build}")]/following-sibling::XCUIElementTypeOther//XCUIElementTypeButton[@name="Install"]`,
        `//XCUIElementTypeCell[.//*[contains(@name, "${build}")]]//XCUIElementTypeButton[@name="Install"]`]) {
        const b = await findX(xp);
        if (b && await onScreen(b)) { await click(b); tapped = true; console.log(`  tapped Install for ${version} (${build})`); break; }
      }
    }
    if (checkOnly) { await mobile('activateApp', { bundleId: APP }); if (!tapped) throw new Error(`${version} (${build}) not offered in TestFlight`); break; }
    if (!tapped) { console.log(await shot('tf-no-build')); throw new Error(`Install for ${version} (${build}) not found — the build may have expired in TestFlight`); }
    await sleep(2);
    if (await find('name == "Install Older Build?" AND type == "XCUIElementTypeAlert"'))
      await tapIf('name == "Install" AND type == "XCUIElementTypeButton"', 'Install (older build warning)');
    const end = Date.now() + 600_000; let done = false;
    while (Date.now() < end) {
      const busy = await find('name == "Installing" OR label == "Installing" OR name == "Cancel Download" OR label == "Cancel Download"');
      if (!busy && await mobile('isAppInstalled', { bundleId: APP }) && (!keep || (await installed())?.build === build)) { done = true; break; }
      process.stdout.write('.'); await sleep(10);
    }
    console.log('');
    if (!done) { console.log(await shot('tf-timeout')); throw new Error('Install did not finish within 10 minutes'); }
    const now = await installed();
    console.log('installed:', JSON.stringify(now));
    if (now?.version !== version || now?.build !== build) throw new Error(`Installed ${now?.version} (${now?.build}), expected ${version} (${build})`);
    await mobile('activateApp', { bundleId: APP }); await sleep(5);
    console.log(`${APP_NAME} opened; next: first-launch`);
    break;
  }

  case 'first-launch': {
    await mobile('activateApp', { bundleId: APP }); await sleep(3);
    const steps: [string, string][] = [
      ['(name == "Continue" AND label == "Continue" AND type == "XCUIElementTypeButton")', 'Continue (TestFlight build notes)'],
      ['label == "Ask App Not to Track"', 'Ask App Not to Track'],
      ['(name == "Get Started" AND type == "XCUIElementTypeButton") OR name == "gDPRPrivacyPolicy.GDPRButton.acceptButton"', 'Get Started (GDPR)'],
      ['label == "Allow Full Access" OR label == "Allow Access to All Photos"', 'Allow Full Access (photos)'],
      ['name == "btn back iap n" OR name == "iap btn back n" OR name == "btn material panel cancel n" OR name == "IAP.button.back" OR name == "vIPBenefitsVC.UIButton.back" OR name == "vIPBenefitsVC.UIButton.backButton" OR name CONTAINS "InterstitialVC.UIButton.close"', 'close (IAP page)'],
      ['label == "Allow" AND type == "XCUIElementTypeButton"', 'Allow (notifications)'],
      ['name == "btn cancel shadow"', 'close (feature intro page)'],
    ];
    let home = false;
    for (let round = 0; round < 15 && !home; round++) {
      let acted = false;
      for (const [pred, label] of steps) if (await tapIf(pred, label)) { acted = true; break; }
      home = !!(await find(LAUNCHER));
      if (!acted && !home) await sleep(2);
    }
    console.log(await shot('first-launch-end'));
    if (!home) throw new Error('Launcher not reached; see the screenshot');
    console.log('on the Launcher');
    break;
  }

  case 'server': {
    const els = await findAll('name CONTAINS "serverTypeLabel" OR label CONTAINS "Server"');
    const labels = (await Promise.all(els.map(e => attr(e, 'label')))).filter(Boolean);
    console.log(labels.length ? labels.join(' | ') : 'no server label visible (open the Launcher, scrolled to the top)');
    break;
  }

  case 'credits': case 'claim-daily': case 'topup': {
    const before = await openCredits();
    console.log('balance:', before);
    if (cmd === 'credits') break;
    if (cmd === 'claim-daily') {
      if (!(await tapIf('name == "creditsHomePage.UIButton.claim" OR name == "freeCreditsClaimDialog.UIButton.claim"', 'Claim'))) { console.log('no Claim button (already claimed today?)'); break; }
      await sleep(3); console.log('balance after claim:', await readBalance(), await shot('claim-daily'));
      break;
    }
    if (!Number.isFinite(before)) throw new Error('Could not read the balance: nothing bought');
    // --need: buy as many packs as the rows still to run call for, none when the balance covers them.
    const ni = rest.indexOf('--need'), si = rest.indexOf('--segment'), segment = si >= 0 ? rest[si + 1] : undefined;
    const needArg = ni >= 0 ? rest[ni + 1] : undefined;
    if (ni >= 0 && needArg !== 'auto' && !/^\d+$/.test(needArg ?? '')) throw new Error('--need auto|<credits>');
    const need = needArg === undefined ? null : needArg === 'auto' ? runNeed(runDir, segment).need : Number(needArg);
    const packs = need === null ? 1 : packsFor(before, need, PACK);
    if (need !== null) console.log(`need ${need}: ${packs ? `${packs} pack(s) of ${PACK} to buy` : 'the balance covers it'}`);
    if (packs > MAX_PACKS) throw new Error(`${packs} packs needed, more than ${MAX_PACKS} in one go: check the figures in phases.json › "credits"`);
    if (packs && !rest.includes('--confirm')) throw new Error('topup buys only with --confirm');
    const wi = rest.indexOf('--wait');
    if (wi >= 0 && !(Number(rest[wi + 1]) >= 0)) throw new Error('--wait <minutes>');
    let now = before;
    for (let i = 0; i < packs; i++) {
      // a second purchase in one app session spins, and an earlier command may have made the first: relaunch every time
      await mobile('terminateApp', { bundleId: APP }); await sleep(2);
      now = await openCredits();
      if (!Number.isFinite(now)) throw new Error('Could not read the balance after the relaunch: nothing more bought');
      now = await buyPack(now);
    }
    if (need !== null) {
      recordCheck(runDir, now, need, segment);
      if (now < need) throw new Error(`Balance ${now} is still under ${need}`);
      console.log(`enough: ${now} for ${need}`);
    }
    break;
  }
  case 'pink-switch': {
    const [name, want] = rest; if (!name || !['on', 'off'].includes(want)) throw new Error('pink-switch "<name>" on|off');
    const pred = `type == "XCUIElementTypeSwitch" AND name == "${name.replace(/"/g, '\\"')}"`;
    let sw: string | null = null;
    for (const dir of [-1, 1]) {                       // first scroll down the list, then back up
      for (let i = 0; i < 25 && !sw; i++) {
        const e = await find(pred); if (e && String(await attr(e, 'visible')) === 'true') { sw = e; break; }
        const [y1, y2] = dir < 0 ? [290, 170] : [160, 280];   // W3C pointer drag; mobile: dragFromTo doesn't scroll this panel
        await call('POST', '/actions', { actions: [{ type: 'pointer', id: 'f', parameters: { pointerType: 'touch' }, actions: [
          { type: 'pointerMove', duration: 0, x: 200, y: y1 }, { type: 'pointerDown', button: 0 }, { type: 'pause', duration: 120 },
          { type: 'pointerMove', duration: 300, x: 200, y: y2 }, { type: 'pointerUp', button: 0 }] }] }); await sleep(0.6);
      }
      if (sw) break;
    }
    if (!sw) throw new Error(`Switch "${name}" not found in the open Tweaks list`);
    const now = String(await attr(sw, 'value')) === '1';
    if (now !== (want === 'on')) { const r = await rect(sw); await mobile('tap', { x: r.x + r.width / 2, y: r.y + r.height / 2 }); await sleep(1); }
    const after = String(await attr(sw, 'value'));
    console.log(`${name}: ${now ? 'on' : 'off'} → ${after === '1' ? 'on' : 'off'}`);
    if ((after === '1') !== (want === 'on')) throw new Error(`${name} did not change`);
    break;
  }
  case 'pull-logs': {
    await openDebugPage();
    let send: string | null = null;
    for (let i = 0; i < 15 && !send; i++) {
      const e = await find('name == "Send logs via..." AND type == "XCUIElementTypeStaticText"');
      if (e && String(await attr(e, 'visible')) === 'true') { send = e; break; }
      await pointer([{ type: 'pointerMove', duration: 0, x: 200, y: 750 }, { type: 'pointerDown', button: 0 }, { type: 'pause', duration: 100 }, { type: 'pointerMove', duration: 300, x: 200, y: 250 }, { type: 'pointerUp', button: 0 }]); await sleep(0.5);
    }
    if (!send) throw new Error('「Send logs via...」 not found on the debug page');
    const wl = await find('type == "XCUIElementTypeSwitch" AND name == "Write Log:"');
    if (wl && String(await attr(wl, 'value')) !== '1') console.log('WARNING: Write Log is OFF — logs are incomplete; turn it on');
    const r = await rect(send); await mobile('tap', { x: r.x + 60, y: r.y + r.height / 2 }); console.log('  tapped Send logs via...');
    await waitFor('name == "header.closeButton"', 20); await sleep(2);
    const { execFileSync } = await import('node:child_process');
    const outTxt = execFileSync('node', [join(import.meta.dirname, 'device.ts'), runDir, 'logs', ...(rest[0] ? [rest[0]] : [])], { encoding: 'utf8', maxBuffer: 64 << 20 });
    console.log(outTxt.split('\n').slice(0, 3).join('\n'));
    await tapIf('name == "header.closeButton"', 'Close (share sheet, nothing sent)');
    await tapIf('name == "debugViewController.UIButton.btnBack"', 'back to the Launcher');
    break;
  }
  case 'devserver': {
    // ⋯ debug page: Write Log ON, 「Use developer server:」 ON (its 「Server Changed」 alert › OK), then relaunch, clear the
    // intro pages and read the Launcher's server label.
    await openDebugPage();
    const findSwitch = async (prefix: string) => {
      // The search only scrolls down, and 「Use developer server:」 sits above 「Write Log:」, so start every search from
      // the top of the page (fixed 2026-10-20: the second search began below its switch and never found it).
      for (let i = 0; i < 4; i++) { await pointer([{ type: 'pointerMove', duration: 0, x: 200, y: 250 }, { type: 'pointerDown', button: 0 }, { type: 'pause', duration: 50 }, { type: 'pointerMove', duration: 150, x: 200, y: 800 }, { type: 'pointerUp', button: 0 }]); await sleep(0.3); }
      await sleep(0.8);
      for (let i = 0; i < 15; i++) {
        const e = await find(`type == "XCUIElementTypeSwitch" AND (name BEGINSWITH "${prefix}" OR label BEGINSWITH "${prefix}")`);
        if (e && String(await attr(e, 'visible')) === 'true' && await onScreen(e)) return e;
        await pointer([{ type: 'pointerMove', duration: 0, x: 200, y: 750 }, { type: 'pointerDown', button: 0 }, { type: 'pause', duration: 100 }, { type: 'pointerMove', duration: 300, x: 200, y: 450 }, { type: 'pointerUp', button: 0 }]); await sleep(0.5);
      }
      console.log(await shot(`no-switch-${prefix.replace(/\W+/g, '-')}`)); throw new Error(`Switch 「${prefix}…」 not found on the debug page`);
    };
    const ensureOn = async (prefix: string) => {
      const e = await findSwitch(prefix);
      if (String(await attr(e, 'value')) === '1') { console.log(`  ${prefix}: already ON`); return false; }
      const r = await rect(e); await mobile('tap', { x: r.x + r.width / 2, y: r.y + r.height / 2 }); await sleep(1.5);
      console.log(`  ${prefix}: turned ON`); return true;
    };
    await ensureOn('Write Log');
    const changed = await ensureOn('Use developer server');
    if (changed) {
      if (!(await waitFor('label == "Server Changed" OR name == "Server Changed"', 5))) console.log('  (no 「Server Changed」 alert seen)');
      await tapIf('type == "XCUIElementTypeButton" AND label == "OK"', 'OK (Server Changed)');
    }
    console.log(await shot('devserver-debug-page'));
    await tapIf('name == "debugViewController.UIButton.btnBack"', 'back to the Launcher');
    if (changed) {
      await mobile('terminateApp', { bundleId: APP }); await sleep(2); await mobile('activateApp', { bundleId: APP }); await sleep(5);
      const { execFileSync } = await import('node:child_process');
      execFileSync('node', [join(import.meta.dirname, 'app-setup.ts'), runDir, 'first-launch'], { stdio: 'inherit' });
    }
    const els = await findAll('name CONTAINS "serverTypeLabel" OR label CONTAINS "Server"');
    const labels = (await Promise.all(els.map(e => attr(e, 'label')))).filter(Boolean);
    console.log(`server label: ${labels.join(' | ') || '?'}`);
    if (!labels.some(l => /Developer Server/.test(String(l)))) throw new Error('Launcher does not show 「Developer Server」');
    break;
  }
  case 'fresh': {
    // One fresh-install case setup: reinstall <version> <build> › first-launch › devserver (Write Log, Developer
    // Server, relaunch) › the feature's Pink menu switches (feature.json `pink`, e.g. Log stage timings) ON › optional
    // tier › Launcher screenshot.
    // Pull the logs BEFORE this (a reinstall wipes them) and note what the reinstall removed in the checkpoint.
    const [version, build] = rest; const ti = rest.indexOf('--tier'); const tier = ti >= 0 ? rest[ti + 1] : '';
    if (!version || !build) throw new Error('fresh <version> <build> [--tier Free|Pro|Pro+|System]');
    const { execFileSync } = await import('node:child_process');
    const step = (script: string, ...a: string[]) => { console.log(`— ${script} ${a.join(' ')}`); execFileSync('node', [join(import.meta.dirname, script), runDir, ...a], { stdio: 'inherit' }); };
    step('app-setup.ts', 'reinstall', version, build);
    step('app-setup.ts', 'first-launch');
    step('app-setup.ts', 'devserver');
    // The photo-access alert can arrive after devserver's relaunch (P9 setup 2026-10-22: it blocked pink open).
    step('device.ts', 'do', 'wait 3 ;; tapif Allow Full Access');
    const { pink } = configForRunDir(runDir);
    if (pink?.freshInstallOn.length) step('device.ts', 'do', [`pink open "${pink.menu}"`, ...pink.freshInstallOn.map(n => `pink set "${n}" on`), 'pink close'].join(' ;; '));
    else console.log('— no Pink switches for this feature (feature.json `pink`)');
    if (tier) step('device.ts', 'pink', 'tier', tier);
    const now = await installed();
    if (now?.version !== version || now?.build !== build) throw new Error(`Installed ${now?.version} (${now?.build}), expected ${version} (${build})`);
    console.log(`fresh install ready: ${version} (${build}), Developer Server, Write Log + Log stage timings ON${tier ? `, tier ${tier}` : ''}`, await shot('fresh-launcher'));
    break;
  }
  default: console.error(`Unknown command ${cmd}`); process.exit(2);
}
