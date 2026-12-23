// What this repo can do, and what this computer has ready for each (user, 2026-12-02: the `capabilities` skill).
// Reading only: it checks tools, tokens and phones are present, never prints a token, signs in or changes anything.
// Usage:
//   node scripts/capabilities.ts               every capability: Ready, or what is missing on this computer
//   node scripts/capabilities.ts <id>          one capability (ids below: table, pm-questions, run-ios, run-android, ebugs, qr, design,
//                                              figma-data, knowledge, at, dashboard, hub, mui, whats-next, crash, cs, rules, roadmap, upkeep)
//   node scripts/capabilities.ts --json        the same as JSON (for the skill)
// What each capability needs from the person (files, decisions, sign-ins) is in .claude/skills/capabilities/SKILL.md;
// this script only answers "is this computer ready".
// Imported workflows separately list checks that only the current agent session can establish.
import { STATE_HOME } from './lib/legacy-names.ts';
import { PYTHON } from './lib/python.ts';
import { hubAddress, hubFolder, hubSetting, hubSsh } from './lib/hub.ts';
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { homedir, platform } from 'node:os';
import { join } from 'node:path';

const ROOT = join(import.meta.dirname, '..'), HOME = homedir(), mac = platform() === 'darwin';
const has = (cmd: string, args = ['--version']) => { const r = spawnSync(cmd, args, { encoding: 'utf8', timeout: 15_000, shell: platform() === 'win32' }); return r.status === 0 ? (r.stdout || r.stderr || '').trim() : null; };
const file = (...p: string[]) => existsSync(join(...p));

type Check = { id: string; label: string; ok: boolean; detail: string; fix: string };
const checks: Record<string, () => Check> = {
  windows: () => ({ id: 'windows', label: 'Windows desktop host', ok: platform() === 'win32', detail: platform(), fix: 'Use an interactive Windows desktop for this workflow' }),
  creatorDeps: () => { const roots = [ROOT, join(ROOT, '.claude', 'skills', 'ebug-creator')];
    const ok = ['tsx', 'yaml'].every(name => roots.some(root => file(root, 'node_modules', name)));
    return { id: 'creatorDeps', label: 'Creator Node runtime (tsx, yaml)', ok, detail: ok ? 'packages present' : 'skill runtime packages not installed', fix: 'Follow the imported skill sharing guide to set up its package runtime when needed' }; },
  pythonStdlib: () => { const r = spawnSync(PYTHON, ['-I', '-c', 'import sys; print(sys.version_info.major)'], { encoding: 'utf8', timeout: 15_000 });
    const ok = r.status === 0 && r.stdout.trim() === '3';
    return { id: 'pythonStdlib', label: 'Python 3 standard-library runtime', ok, detail: ok ? PYTHON : 'not available', fix: 'Set up Python 3 or SPEC_AGENT_V2_PYTHON (README › Setup 2)' }; },
  ffmpeg: () => { const ok = !!has('ffmpeg', ['-version']) && !!has('ffprobe', ['-version']);
    return { id: 'ffmpeg', label: 'FFmpeg and ffprobe for actual recording', ok, detail: ok ? 'on PATH; capture still needs a live check' : 'not both on PATH', fix: 'Supply a verified local recorder runtime per the recording skill; screenshot-only testing does not need recording' }; },
  node: () => { const [a, b] = process.versions.node.split('.').map(Number); const ok = a > 22 || (a === 22 && b >= 18);
    return { id: 'node', label: 'Node 22.18 or newer', ok, detail: process.versions.node, fix: 'Install Node LTS 22.18+ (README › Setup 2)' }; },
  deps: () => ({ id: 'deps', label: 'npm packages installed', ok: file(ROOT, 'node_modules', 'mupdf'), detail: file(ROOT, 'node_modules') ? 'node_modules present' : 'no node_modules', fix: 'npm install' }),
  python: () => { const result = spawnSync(PYTHON, ['-I', '-c', 'import PIL; print(PIL.__version__)'], { encoding: 'utf8', timeout: 15_000 });
    const pil = result.status === 0 ? result.stdout.trim() : null;
    return { id: 'python', label: 'Python 3 with Pillow', ok: !!pil, detail: pil ? `${PYTHON}, Pillow ${pil}` : `${PYTHON}: Pillow not importable`,
      fix: platform() === 'win32' ? 'py -3 -m venv .venv; .venv\\Scripts\\pip install -r requirements.txt' : 'python3 -m venv .venv && .venv/bin/pip install -r requirements.txt' }; },
  macos: () => ({ id: 'macos', label: 'macOS (spec PDF OCR, iPhone runs)', ok: mac, detail: platform(), fix: 'Run this step on a Mac and pull its committed output' }),
  swift: () => { const v = mac ? has('swift', ['--version']) : null; return { id: 'swift', label: 'swift (Vision OCR of spec boards)', ok: !!v, detail: v ? v.split('\n')[0].slice(0, 60) : 'not found', fix: 'xcode-select --install' }; },
  ecl: () => { const ok = !!process.env.ECL_TOKEN || file(HOME, '.ecl_token');
    return { id: 'ecl', label: 'eCL API token', ok, detail: ok ? (process.env.ECL_TOKEN ? 'ECL_TOKEN set' : '~/.ecl_token present') : 'none', fix: 'Save your token from ecl.cyberlink.com/sso/mgm/tokenPage to ~/.ecl_token (README › Setup 6)' }; },
  figmaMcp: () => { let ok = false; try { const m = JSON.parse(readFileSync(join(ROOT, '.mcp.json'), 'utf8')).mcpServers ?? {}; ok = !!(m['figma-design'] && m['figma-pm']); } catch {}
    return { id: 'figmaMcp', label: 'Figma MCP servers configured (figma-design, figma-pm)', ok, detail: ok ? '.mcp.json lists both; sign-in is checked with whoami in the agent' : '.mcp.json missing them', fix: 'README › Setup 5 (the agent walks you through the sign-ins)' }; },
  atlassianMcp: () => { let ok = false; try { ok = !!(JSON.parse(readFileSync(join(ROOT, '.mcp.json'), 'utf8')).mcpServers ?? {}).atlassian; } catch {}
    return { id: 'atlassianMcp', label: 'Atlassian MCP server configured (Jira tickets)', ok, detail: ok ? '.mcp.json lists it; sign-in is checked in the agent' : '.mcp.json missing it', fix: 'README › Setup 5b (the agent walks you through the sign-in)' }; },
  figmaToken: () => { let src = process.env.FIGMA_TOKEN ? 'FIGMA_TOKEN' : '';
    if (!src && mac && spawnSync('security', ['find-generic-password', '-s', 'com.cyberlink.figma-retrieval'], { stdio: 'ignore' }).status === 0) src = 'keychain item';
    if (!src && file(STATE_HOME, 'figma-token')) src = '~/.spec-agent-v2/figma-token';
    return { id: 'figmaToken', label: 'Figma REST token (full Design data)', ok: !!src, detail: src || 'none', fix: 'README › Setup 5: the Design account\'s personal access token (File content › Read)' }; },
  adb: () => { const v = has('adb', ['devices']); const n = v ? v.split('\n').filter(l => /\tdevice$/.test(l)).length : 0;
    return { id: 'adb', label: 'adb and a connected Android phone', ok: n > 0, detail: v ? `${n} phone(s) connected` : 'adb not found', fix: v ? 'Connect the phone by USB with USB debugging on (README › Setup 4b)' : 'Install Android platform-tools (README › Setup 4b)' }; },
  appium: () => { const v = has('appium', ['--version']) ?? (file(ROOT, 'node_modules', '.bin', 'appium') ? 'local' : null);
    return { id: 'appium', label: 'Appium', ok: !!v, detail: v ?? 'not found', fix: 'npm i -g appium, then the driver (README › Setup 4 / 4b)' }; },
  xcode: () => { const v = mac ? has('xcrun', ['--version']) : null; return { id: 'xcode', label: 'Xcode command line (iPhone runs)', ok: !!v, detail: v ?? 'not found', fix: 'Install Xcode (README › Setup 4)' }; },
  atCreds: () => { const ok = file(ROOT, 'config', 'at-credentials.json') || file(STATE_HOME, 'at-credentials.json') || !!process.env.JENKINS_TOKEN;
    return { id: 'atCreds', label: 'Jenkins / ReportPortal credentials (AT results)', ok, detail: ok ? 'present' : 'none', fix: 'Copy config/at-credentials.example.json to config/at-credentials.json and fill it' }; },
  // the hub (2026-12-17). Reading only: whether the SSH port answers, never a sign-in; the repo's key is tried by the first push
  hubNamed: () => { const a = hubAddress(); return { id: 'hubNamed', label: 'A hub named in hub.json', ok: !!a, detail: a ?? 'none', fix: 'On the computer that is to be the hub: node scripts/hub.ts on, then commit hub.json' }; },
  hubSend: () => {
    const rsync = !!has('rsync', ['--version']), ssh = hubSsh();
    if (hubSetting().on) { const ok = rsync && file(hubFolder(), 'scripts', 'pages.ts'); return { id: 'hubSend', label: 'This computer is the hub: its folder is made', ok, detail: !rsync ? 'rsync not found' : ok ? hubFolder() : `${hubFolder()} not made`, fix: 'node scripts/hub.ts on' }; }
    const host = ssh?.split('@')[1], up = !!host && spawnSync('nc', ['-z', '-G', '3', host, '22'], { stdio: 'ignore', timeout: 8_000 }).status === 0;
    return { id: 'hubSend', label: 'rsync, and the hub answering on SSH', ok: rsync && up, detail: !rsync ? 'rsync not found' : !ssh ? 'hub.json names no SSH account' : up ? `${ssh} answers; pushes sign in with the repo's key (hub-key/)` : `${host} does not answer on port 22`,
      fix: !rsync ? 'Install rsync' : up ? '' : 'Be on the hub\'s network, with Remote Login on there (the push signs in with the repo\'s key, hub-key/; on the hub, node scripts/hub.ts key)' }; },
  hubPages: () => { const a = hubAddress(); const code = a ? (spawnSync('curl', ['-s', '-m', '4', '-o', '/dev/null', '-w', '%{http_code}', new URL('/__hub', a).href], { encoding: 'utf8', timeout: 8_000 }).stdout || '').trim() : '';
    const ok = code === '200' || code === '401';
    return { id: 'hubPages', label: 'The hub\'s pages answering', ok, detail: !a ? 'no hub named' : ok ? `${a}${code === '401' ? ' (asks for the passcode)' : ''}` : `${a} does not answer`, fix: hubSetting().on ? 'node scripts/pages.ts --hub   (or node scripts/hub.ts serve; at login: node scripts/hub.ts autostart on)' : 'Ask the hub\'s owner to start it' }; },
};

// capability → the checks it needs (required) and those that only help (optional)
const CAPS: { id: string; name: string; need: string[]; optional?: string[]; manual?: string[] }[] = [
  { id: 'table', name: 'Test-case table or interactive PM question report from a spec (spec-agent-v2)', need: ['node', 'deps'], optional: ['macos', 'swift', 'figmaMcp', 'atlassianMcp'] },
  { id: 'pm-questions', name: 'Knowledge Center PM questions (offline dry run and legacy review, live access checked separately)', need: ['node'] },
  { id: 'run-android', name: 'Run a table on an Android phone', need: ['node', 'deps', 'adb', 'appium'], optional: ['python'] },
  { id: 'run-ios', name: 'Run a table on the QA iPhone', need: ['node', 'deps', 'macos', 'xcode', 'appium'], optional: ['python'] },
  { id: 'run-comparison', name: 'Render a bilingual management comparison of completed runs', need: ['node'] },
  { id: 'ebugs', name: 'Draft and file eBugs (ebug-draft-generator, ebug-tr-filer)', need: ['node', 'python', 'ecl'] },
  { id: 'qr', name: 'Verify a TR\'s bugs and file its QA Report (qa-report)', need: ['node', 'python', 'ecl', 'adb', 'appium'] },
  { id: 'creator', name: 'Imported drafting and publication workflow (ebug-creator)', need: ['node', 'creatorDeps'], manual: ['Verify current agent browser tools and scoped live access needed by the task; load its product profile'] },
  { id: 'desktop-verify', name: 'Imported desktop fix verification (product-profile verifier)', need: ['windows', 'pythonStdlib'], manual: ['Verify current agent desktop/browser tools, selected app/builds and fixtures; this is not a generic PC table driver'] },
  { id: 'desktop-recording', name: 'Bounded desktop reproduction recording (recording companion)', need: ['node', 'windows', 'ffmpeg'], manual: ['Verify the authorized interactive desktop and actual capture/probe health; installation does not prove recording works'] },
  { id: 'design', name: 'Design check: app against the Design Figma (figma, conformance)', need: ['node', 'python', 'figmaMcp', 'adb', 'appium'], optional: ['figmaToken'] },
  { id: 'figma-data', name: 'Full Design Figma data (figma, source)', need: ['node', 'figmaMcp'], optional: ['figmaToken'] },
  { id: 'mui', name: 'MUI (translation and truncation) phase', need: ['node', 'deps', 'adb', 'appium'], optional: ['ecl'] },
  { id: 'knowledge', name: 'Domain knowledge: add to it, read a brief, check it (domain-knowledge, knowledge.ts)', need: ['node'] },
  { id: 'at', name: 'Convert a table to AT checklist and code; read an AT repo into the AT reference (at-conversion)', need: ['node', 'deps', 'python'], optional: ['atCreds'] },
  { id: 'whats-next', name: 'Refresh the Dashboard\'s To do summary (whats-next)', need: ['node'] },
  { id: 'crash', name: 'Crash rates from iDelphiva, the weekly eBug report and the released versions\' quality, on the Dashboard\'s last two tabs (crash-rate, crash.ts, known-bugs.ts, quality.ts)', need: ['node'], optional: ['ecl'] },
  { id: 'cs', name: 'Weekly customer-support reports read into the released versions\' CS issues and customer concerns; the suggestion sheet (cs-report, cs.ts)', need: ['node'] },
  { id: 'dashboard', name: 'Page servers: Dashboard, each table\'s pages, Settings, Rules and knowledge (pages.ts)', need: ['node', 'deps'], optional: ['ecl', 'atCreds'] },
  { id: 'hub', name: 'The hub: send this computer\'s files to it, or host it (hub.ts, pages.ts --hub)', need: ['node', 'hubNamed', 'hubSend'], optional: ['hubPages'] },
  { id: 'rules', name: 'Rules and product profiles: see them, add one, add a product (AGENTS.md, preferences/, profile.ts)', need: ['node'] },
  { id: 'roadmap', name: 'Roadmap and entry points from the team\'s sheets (roadmap.ts, entry-points.ts); skip a roadmap item (skip.ts)', need: ['node'] },
  { id: 'upkeep', name: 'Upkeep: disk use, checks before a push, skills kept in sync (runs-storage.ts, pr-check.ts, skill-lint.ts)', need: ['node', 'deps'] },
];

const args = process.argv.slice(2), json = args.includes('--json'), want = args.find(a => !a.startsWith('--'));
const caps = want ? CAPS.filter(c => c.id === want) : CAPS;
if (want && !caps.length) { console.error(`No capability "${want}". Ids: ${CAPS.map(c => c.id).join(', ')}`); process.exit(2); }
const cache = new Map<string, Check>(), run = (id: string) => { if (!cache.has(id)) cache.set(id, checks[id]()); return cache.get(id)!; };
const out = caps.map(c => { const need = c.need.map(run), opt = (c.optional ?? []).map(run);
  return { id: c.id, name: c.name, ready: need.every(x => x.ok) && !c.manual?.length, missing: need.filter(x => !x.ok), optional_missing: opt.filter(x => !x.ok), verification_needed: c.manual ?? [] }; });
const products = (() => { try { return readdirSync(join(ROOT, 'library'), { withFileTypes: true }).filter(d => d.isDirectory() && existsSync(join(ROOT, 'library', d.name, 'product.json'))).map(d => d.name); } catch { return []; } })();

if (json) { console.log(JSON.stringify({ products, capabilities: out }, null, 1)); process.exit(0); }
console.log(`Products in this checkout: ${products.join(', ') || 'none'}\n`);
for (const c of out) {
  console.log(`${c.ready ? '✓ Ready  ' : c.missing.length ? '✗ Missing' : '? Verify '}  ${c.name}  [${c.id}]`);
  for (const m of c.missing) console.log(`             needs ${m.label} (${m.detail}) → ${m.fix}`);
  for (const m of c.optional_missing) console.log(`             optional: ${m.label} (${m.detail}) → ${m.fix}`);
  for (const task of c.verification_needed) console.log(`             agent check: ${task}`);
}
