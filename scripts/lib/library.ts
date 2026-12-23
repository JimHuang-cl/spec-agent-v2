// Paths, columns and manifest handling for the approved-table library.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readRecords, writeRecords } from './csv.ts';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const LIBRARY = join(ROOT, 'library');

/** Columns of an approved table, in order. */
export const COLUMNS = ['ID', 'Section', 'Precondition', 'Action', 'Expected Result', 'Priority', 'Spec Ref', 'Notes'];
/** Extra columns a draft may carry while it is under review. They are never stored in the approved table. */
export const DRAFT_COLUMNS = [...COLUMNS, 'Change', 'Change Reason'];
export const CHANGES = ['new', 'modified', 'removed', 'unchanged'];
// Platforms a table can be for (user, 2026-12-02): the mobile apps (ios, android) and the desktop apps (pc = Windows,
// mac = macOS). Mobile and desktop are two pairs: a feature's two mobile tables read one spec state, and so do its two
// desktop tables (`twinPlatform`).
export const PLATFORMS = ['ios', 'android', 'pc', 'mac'];
export const MOBILE = ['ios', 'android'], DESKTOP = ['pc', 'mac'];
const NAMES: Record<string, string> = { ios: 'iOS', android: 'Android', pc: 'PC', mac: 'Mac' };
/** The platform as people write it: iOS, Android, PC, Mac. */
export const platformName = (p: string) => NAMES[p] ?? p;
/** The other platform of the same pair: ios ↔ android, pc ↔ mac. */
export const twinPlatform = (p: string) => ({ ios: 'android', android: 'ios', pc: 'mac', mac: 'pc' } as Record<string, string>)[p] ?? p;
/** Regex alternation of the platform folder names (ios|android|pc|mac), to put in a group. */
export const PLATFORM_RE = PLATFORMS.join('|');
// Folders under library/ and library/<product>/ that are not a product or a feature: domain knowledge and the product profile.
export const RESERVED = ['knowledge', 'profile'];

export type SpecFile = { name: string; sha256: string; bytes: number };
export type HistoryEntry = { version: number; approved_at: string; spec_set_sha256: string; draft: string; cases: number; csv: string; requirements: string };
export type Manifest = {
  feature: string; platform: string; title: string;
  version: number; approved_at: string; draft: string;
  spec_folder?: string; spec_files: SpecFile[]; spec_set_sha256: string;
  cases: number; history: HistoryEntry[];
};

// A feature id is <product>/<feature>, both kebab-case (user, 2026-10-29): library/pdr/ai-mini-drama.
const ID = /^[a-z0-9]+(-[a-z0-9]+)*\/[a-z0-9]+(-[a-z0-9]+)*$/;

/** Every feature in the library as <product>/<feature>. */
export function listFeatures(): string[] {
  if (!existsSync(LIBRARY)) return [];
  // knowledge/ (CyberLink-wide under library/, per product under library/<product>/) and profile/ are not a product or feature
  const dirs = (d: string) => readdirSync(d).filter(f => !f.startsWith('.') && !RESERVED.includes(f) && statSync(join(d, f)).isDirectory());
  return dirs(LIBRARY).flatMap(product => dirs(join(LIBRARY, product)).map(f => `${product}/${f}`)).sort();
}

export function assertIds(feature: string, platform: string) {
  if (!ID.test(feature ?? '')) {
    const near = listFeatures().filter(f => f.endsWith(`/${feature}`));
    throw new Error(`Feature id must be <product>/<feature>, for example pdr/ai-mini-drama (got "${feature}").${near.length ? ` Did you mean ${near.join(' or ')}?` : ''}`);
  }
  if (!PLATFORMS.includes(platform)) throw new Error(`Platform must be one of ${PLATFORMS.join(', ')} (got "${platform}").`);
}

export const productOf = (feature: string) => feature.split('/')[0];
export const productDir = (feature: string) => join(LIBRARY, productOf(feature));
export const featureDir = (feature: string) => join(LIBRARY, feature);
export const tableDir = (feature: string, platform: string) => join(LIBRARY, feature, platform);
export const draftsDir = (feature: string, platform: string) => join(tableDir(feature, platform), 'drafts');
/** A table's AT conversion (at-conversion skill, scripts/at.ts): at/<platform>/<product>/<feature>/ at the repo root,
 *  apart from the library (user, 2026-12-04; the product in the path, user, 2026-12-18). */
export const atDir = (feature: string, platform: string) => join(ROOT, 'at', platform, productOf(feature), feature.split('/').slice(1).join('/'));

export function sha256File(path: string): string {
  return createHash('sha256').update(readFileSync(path)).digest('hex');
}

export function specFiles(paths: string[]): SpecFile[] {
  return paths.map(p => {
    if (!existsSync(p)) throw new Error(`Spec file not found: ${p}`);
    return { name: basename(p), sha256: sha256File(p), bytes: statSync(p).size };
  }).sort((a, b) => a.sha256.localeCompare(b.sha256));
}

/** One hash for the whole set of spec files, independent of their order and file names. */
export function specSetHash(files: SpecFile[]): string {
  return createHash('sha256').update(files.map(f => f.sha256).sort().join('\n')).digest('hex');
}

export function readManifest(feature: string, platform: string): Manifest | null {
  const p = join(tableDir(feature, platform), 'manifest.json');
  return existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : null;
}

export function writeJson(path: string, data: unknown) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, JSON.stringify(data, null, 2) + '\n');
}

// Large generated lists (inventory, control trace, overrides): one record per line keeps the file small and its git
// diffs line-sized; nested objects (e.g. inventory "files") stay on one line each.
export function writeJsonRows(path: string, data: Record<string, unknown>) {
  mkdirSync(dirname(path), { recursive: true });
  const keys = Object.keys(data).filter(k => data[k] !== undefined); // as JSON.stringify: undefined keys are left out
  const body = keys.map((k, i) => {
    const v = data[k], comma = i < keys.length - 1 ? ',' : '';
    if (Array.isArray(v) && v.length) return `  ${JSON.stringify(k)}: [\n${v.map(x => `    ${JSON.stringify(x)}`).join(',\n')}\n  ]${comma}`;
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      const sub = Object.entries(v as Record<string, unknown>).filter(([, sv]) => sv !== undefined);
      return `  ${JSON.stringify(k)}: {\n${sub.map(([sk, sv], j) => `    ${JSON.stringify(sk)}: ${JSON.stringify(sv)}${j < sub.length - 1 ? ',' : ''}`).join('\n')}\n  }${comma}`;
    }
    return `  ${JSON.stringify(k)}: ${JSON.stringify(v)}${comma}`;
  });
  writeFileSync(path, `{\n${body.join('\n')}\n}\n`);
}

export function readTable(path: string) {
  return readRecords(readFileSync(path, 'utf8'));
}

export function writeTable(path: string, columns: string[], rows: Record<string, string>[]) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, writeRecords(columns, rows));
}

export function stamp(d = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
}

export function arg(name: string, argv = process.argv): string | undefined {
  const i = argv.indexOf(`--${name}`);
  return i >= 0 ? argv[i + 1] : undefined;
}

/** The run plan of a run folder: the RUN-PLAN*.md beside it whose `Run folder:` line names it, else the oldest that
 *  names it. A later run's plan names the runs it follows (a recheck names the full run it rechecks), so the newest
 *  plan that names a run is often another run's (2026-12-15: a brief or a check of R4 took the recheck's plan). */
export function runPlanFile(runDir: string): string | undefined {
  const dir = resolve(runDir), runs = dirname(dir), name = basename(dir), text = (f: string) => { try { return readFileSync(f, 'utf8'); } catch { return ''; } };
  const plans = (existsSync(runs) ? readdirSync(runs) : []).filter(f => /^RUN-PLAN.*\.md$/.test(f)).sort().map(f => join(runs, f)).filter(f => text(f).includes(name));
  const esc = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return plans.find(f => new RegExp(`^Run folder:.*${esc}`, 'm').test(text(f))) ?? plans[0];
}
