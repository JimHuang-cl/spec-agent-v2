// The skills are written once under .claude/skills/ and mirrored to .codex/skills/ (Codex reads that folder).
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, relative, sep } from 'node:path';

export const CLAUDE_SKILLS = '.claude/skills';
export const CODEX_SKILLS = '.codex/skills';
const IGNORED = /(^|\/)(\.DS_Store|__pycache__)(\/|$)|\.(orig|pyc)$/;

export function listFiles(root: string): string[] {
  if (!existsSync(root)) return [];
  const out: string[] = [];
  const walk = (dir: string) => {
    for (const name of readdirSync(dir)) {
      const p = join(dir, name);
      const rel = relative(root, p).split(sep).join('/');
      if (IGNORED.test(rel)) continue;
      if (statSync(p).isDirectory()) walk(p); else out.push(rel);
    }
  };
  walk(root);
  return out.sort();
}

// Paths (relative to the skills folder) that differ between the two copies, with why.
export function skillDiffs(): string[] {
  const src = listFiles(CLAUDE_SKILLS), dst = new Set(listFiles(CODEX_SKILLS));
  const out: string[] = [];
  for (const f of src) {
    if (!dst.has(f)) out.push(`${f} (missing in ${CODEX_SKILLS})`);
    else if (!readFileSync(join(CLAUDE_SKILLS, f)).equals(readFileSync(join(CODEX_SKILLS, f)))) out.push(`${f} (differs)`);
    dst.delete(f);
  }
  for (const f of dst) out.push(`${f} (only in ${CODEX_SKILLS})`);
  return out;
}

// Product-neutral skills (user, 2026-12-01): a skill file names no product, feature, ticket or request; what one
// product does differently lives in library/<product>/profile/ (lib/profile.ts). The lint counts the lines that still
// do, per file, against a committed baseline that may only go down (scripts/skill-lint.ts).
export const LINT_BASELINE = 'scripts/skill-lint-baseline.json';
const SPECIFIC = [
  /\b(PowerDirector|PhotoDirector|Promeo|MyEdit)\b/,          // product names
  /\b(PDR|PHD)(-[AIi])?\b|\b(pdr|phd)\//,                      // their short names and library ids
  /\b(DR[AI]|PH[AI])\d{6}(P\d+)?\b|\bP0\d{3}\b/,               // eBug codes
  /\b(TR|QR)\d{6}-\d{4}\b/,                                    // Testing Requests and QA Reports
  /\bREQ-\d+\b|\bK[PF]-\d+\b/,                                 // a feature's request ledger, product and feature knowledge
];
const isSpecific = (line: string) => SPECIFIC.some(re => re.test(line));

// Imported packages retain historical receipts/examples verbatim. Only explicitly catalogued, unchanged artifacts
// are provenance rather than instructions. New files and changed artifacts remain subject to both neutrality checks.
export const PROVENANCE_INDEX = 'scripts/skill-provenance.json';
type Provenance = { kind: 'history' | 'receipt' | 'example'; sha256: string };
const provenanceIndex = (file: string): Record<string, Provenance> => existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {};
const textHash = (file: string) => createHash('sha256').update(readFileSync(file, 'utf8').replace(/\r\n/g, '\n')).digest('hex');
const validProvenance = (file: string, entry: Provenance) =>
  !!entry && typeof entry === 'object' &&
  !file.split('/').some(p => !p || p === '.' || p === '..' || p.includes('\\') || p.includes(':')) &&
  file.endsWith('.md') && file.toLowerCase() !== 'skill.md' && !file.toLowerCase().endsWith('/skill.md') &&
  ['history', 'receipt', 'example'].includes(entry.kind) && /^[a-f0-9]{64}$/.test(entry.sha256);

export function provenanceErrors(root = CLAUDE_SKILLS, indexFile = PROVENANCE_INDEX): string[] {
  return Object.entries(provenanceIndex(indexFile)).flatMap(([file, entry]) => {
    if (!validProvenance(file, entry)) return [`${file}: invalid provenance entry (skill entrypoints cannot be exempted)`];
    const path = join(root, file);
    if (!existsSync(path)) return [`${file}: provenance file missing`];
    return textHash(path) === entry.sha256 ? [] : [`${file}: provenance content changed; review its classification`];
  });
}

/** Markdown that can supply current instructions; provenance is excluded only while its recorded content matches. */
export function instructionFiles(root = CLAUDE_SKILLS, indexFile = PROVENANCE_INDEX): string[] {
  const provenance = provenanceIndex(indexFile);
  return listFiles(root).filter(file => {
    if (!file.endsWith('.md') || file.endsWith('HISTORY.md')) return false;
    const entry = provenance[file];
    return !entry || !validProvenance(file, entry) || textHash(join(root, file)) !== entry.sha256;
  });
}

/** The product-specific lines of one skill Markdown text; the frontmatter (name, trigger description) is exempt. */
export function specificLines(text: string): { line: number; text: string }[] {
  const lines = text.replace(/\r\n/g, '\n').split('\n');
  let start = 0;
  if (lines[0] === '---') { const end = lines.indexOf('---', 1); if (end > 0) start = end + 1; }
  const out: { line: number; text: string }[] = [];
  for (let i = start; i < lines.length; i++) if (isSpecific(lines[i])) out.push({ line: i + 1, text: lines[i] });
  return out;
}

/** Product-specific line count per skill Markdown file (relative to .claude/skills), files with none left out. */
export function skillMentions(root = CLAUDE_SKILLS, indexFile = PROVENANCE_INDEX): Record<string, number> {
  const out: Record<string, number> = {};
  // HISTORY.md is a skill's provenance log (who asked, which batch showed it), not instructions: not checked
  for (const f of instructionFiles(root, indexFile)) {
    const n = specificLines(readFileSync(join(root, f), 'utf8')).length;
    if (n) out[f] = n;
  }
  return out;
}

/** Files whose count rose above the baseline (a new file's baseline is 0). */
export function lintRegressions(): { file: string; now: number; allowed: number }[] {
  const base: Record<string, number> = existsSync(LINT_BASELINE) ? JSON.parse(readFileSync(LINT_BASELINE, 'utf8')) : {};
  return Object.entries(skillMentions()).filter(([f, n]) => n > (base[f] ?? 0)).map(([file, now]) => ({ file, now, allowed: base[file] ?? 0 }));
}

// Platform-neutral shared references (user, 2026-12-08): a skill's shared files hold what is true on every platform,
// and one platform's device detail lives in that platform's own file (run-ios.md, code-android.md …), so a run reads
// only its platform. The lint counts, per shared file, the lines that name one platform's tooling, against a
// committed baseline that may only go down: new platform detail goes in the platform's file.
export const PLATFORM_BASELINE = 'scripts/skill-platform-baseline.json';
const PLATFORM_FILE = /-(ios|android|pc|mac)\.md$/;
const PLATFORM_ONLY = [
  /\b(WebDriverAgent|WDA|xcodebuild|xcrun|devicectl|TestFlight|XCUIElementType\w*|XCUITest|provisioning profile)\b/,   // iOS
  /\b(adb|UiAutomator2?|logcat|resource-id|content-desc|FLAG_SECURE)\b|\.apk\b|\bAPK\b/,                                // Android
];
export const isPlatformFile = (file: string) => PLATFORM_FILE.test(file);
export function platformLines(text: string): { line: number; text: string }[] {
  const lines = text.replace(/\r\n/g, '\n').split('\n'); let start = 0;
  if (lines[0] === '---') { const end = lines.indexOf('---', 1); if (end > 0) start = end + 1; }
  const out: { line: number; text: string }[] = [];
  for (let i = start; i < lines.length; i++) if (PLATFORM_ONLY.some(re => re.test(lines[i]))) out.push({ line: i + 1, text: lines[i] });
  return out;
}
/** One-platform line count per shared skill Markdown file; platform files and HISTORY.md are not counted. */
export function platformMentions(root = CLAUDE_SKILLS, indexFile = PROVENANCE_INDEX): Record<string, number> {
  const out: Record<string, number> = {};
  for (const f of instructionFiles(root, indexFile).filter(f => !isPlatformFile(f))) {
    const n = platformLines(readFileSync(join(root, f), 'utf8')).length;
    if (n) out[f] = n;
  }
  return out;
}
export function platformRegressions(): { file: string; now: number; allowed: number }[] {
  const base: Record<string, number> = existsSync(PLATFORM_BASELINE) ? JSON.parse(readFileSync(PLATFORM_BASELINE, 'utf8')) : {};
  return Object.entries(platformMentions()).filter(([f, n]) => n > (base[f] ?? 0)).map(([file, now]) => ({ file, now, allowed: base[file] ?? 0 }));
}
