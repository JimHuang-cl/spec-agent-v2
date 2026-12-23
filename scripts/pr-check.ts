// Check a branch before pushing it or opening a PR (README › Before you push or open a PR).
// Usage: node scripts/pr-check.ts [--base origin/main] [--no-fetch]
// Compares HEAD with the base branch and exits 1 on a blocker: merge conflicts, files .gitignore keeps local, large
// files, likely secrets, an approved table both sides changed, request IDs main already uses, folders outside the
// library layout, .codex/skills edited without .claude/skills, cases.csv changed without a review-page Save, or a page
// that breaks the shared component rules (scripts/page-lint.ts), or a run token ledger holding other sessions'
// messages (scripts/token-ledger.ts).
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { PLATFORM_RE, arg, ROOT } from './lib/library.ts';
import { containsCredential } from './lib/git-secrets.ts';

const base = arg('base', process.argv) ?? 'origin/main';
const git = (...a: string[]) => execFileSync('git', a, { cwd: ROOT, encoding: 'utf8', maxBuffer: 256 << 20 });
const tryGit = (...a: string[]) => { try { return git(...a); } catch (e: any) { return e.stdout ?? ''; } };
const lines = (s: string) => s.split('\n').filter(Boolean);

if (!process.argv.includes('--no-fetch')) {
  try { git('fetch', '--quiet', base.split('/')[0], base.split('/').slice(1).join('/')); }
  catch { console.log(`! Could not fetch ${base}; checking against the local copy.`); }
}

const blockers: string[] = [];
const warnings: string[] = [];
const mergeBase = git('merge-base', base, 'HEAD').trim();
const paths = (s: string) => s.split('\0').filter(Boolean);
const changed = paths(git('diff', '--name-only', '-z', '--diff-filter=AMR', mergeBase, 'HEAD'));
const touched = paths(git('diff', '--name-only', '-z', mergeBase, 'HEAD'));
const mainChanged = new Set(paths(git('diff', '--name-only', '-z', mergeBase, base)));

// 1. Up to date with main, no conflicts
const behind = Number(git('rev-list', '--count', `HEAD..${base}`).trim());
if (behind) {
  const tree = tryGit('merge-tree', '--write-tree', '--name-only', '--no-messages', base, 'HEAD');
  const conflicts = lines(tree).slice(1);
  if (conflicts.length) blockers.push(`Conflicts with ${base} in ${conflicts.length} file(s); rebase on it first:\n    ${conflicts.join('\n    ')}`);
  else warnings.push(`${behind} commit(s) behind ${base}; rebase before opening the PR.`);
}

// 2. Files .gitignore keeps local (force-added) and large files
let ignored: string[] = [];
if (changed.length) {
  try {
    // Pass all paths through stdin: a large import exceeds Windows' command-line limit. NUL delimiters also
    // preserve spaces and non-ASCII filenames without Git's display quoting.
    ignored = paths(execFileSync('git', ['check-ignore', '--no-index', '--stdin', '-z'], {
      cwd: ROOT, encoding: 'utf8', input: changed.join('\0') + '\0', maxBuffer: 256 << 20,
    }));
  } catch (e: any) {
    if (e.status !== 1) blockers.push('Could not check ignored files; fix the Git check before pushing.');
  }
}
if (ignored.length) blockers.push(`Files .gitignore keeps local (images, spec originals, logs, review pages…) were committed:\n    ${ignored.join('\n    ')}`);
const LARGE = 5 << 20;
for (const f of changed) {
  const size = Number(tryGit('cat-file', '-s', `HEAD:${f}`).trim() || 0);
  if (size > LARGE) blockers.push(`${f} is ${(size / 1048576).toFixed(1)} MB (over 5 MB); keep it local or summarise it.`);
}

// 3. Likely secrets in added lines
let file = '';
for (const l of lines(git('diff', '-U0', mergeBase, 'HEAD'))) {
  if (l.startsWith('+++ ')) file = l.slice(6);
  else if (l.startsWith('+') && containsCredential(l)) blockers.push(`Possible credential in ${file}: ${l.slice(1, 120).trim()}`);
}

// 4. Approved tables: both sides changed one, or cases.csv changed without a Save
const tables = new Set(touched.filter(f => new RegExp(`^library/[^/]+/[^/]+/(${PLATFORM_RE})/(cases\\.csv|manifest\\.json)$`).test(f)).map(f => f.replace(/\/[^/]+$/, '')));
for (const t of tables) {
  if (mainChanged.has(`${t}/manifest.json`) || mainChanged.has(`${t}/cases.csv`)) {
    const v = (ref: string) => { try { return JSON.parse(git('show', `${ref}:${t}/manifest.json`)).version; } catch { return '?'; } };
    blockers.push(`${t}: ${base} approved v${v(base)} of this table after the branch started (the branch has v${v('HEAD')}). Take ${base}'s cases.csv and manifest.json, rebuild the draft on it and Save it again on the review page (it becomes v${Number(v(base)) + 1}).`);
  }
  if (touched.includes(`${t}/cases.csv`) && !touched.includes(`${t}/manifest.json`))
    blockers.push(`${t}/cases.csv changed without manifest.json: approved tables change only through the review page's Save.`);
}

// 5. Request IDs main already uses
for (const f of touched.filter(f => f.endsWith('/requests.md'))) {
  const ids = (ref: string) => { try { return new Map(lines(git('show', `${ref}:${f}`)).filter(l => /^\| REQ-\d+ /.test(l)).map(l => [l.split('|')[1].trim(), l])); } catch { return new Map<string, string>(); } };
  const mine = ids('HEAD'), theirs = ids(base), before = ids(mergeBase);
  for (const [id, row] of mine) if (!before.has(id) && theirs.has(id) && theirs.get(id) !== row)
    blockers.push(`${f}: ${id} is already used on ${base} for another request; renumber yours after the last ID there.`);
}

// 6. Library layout: library/<product>/<feature>/…, a knowledge/ folder or the product's profile/
const products = new Set(lines(git('ls-tree', '-d', '--name-only', `${base}:library`)));
for (const f of changed.filter(f => f.startsWith('library/'))) {
  const [, product, second, third] = f.split('/');
  if (!third) continue;                                   // library/<product>/product.json and the like
  if (second === 'knowledge' || product === 'knowledge' || second === 'profile') continue;
  const featureFiles = lines(tryGit('ls-tree', '--name-only', `HEAD:library/${product}/${second}`));
  if (!featureFiles.some(n => ['ios', 'android', 'specs'].includes(n)))
    blockers.push(`library/${product}/${second}/ is not a feature (no ios/, android/ or specs/) nor knowledge/ or profile/; product facts go in library/${product}/knowledge/ (domain-knowledge skill), the product's own rules in library/${product}/profile/.`);
  if (!products.has(product)) warnings.push(`New product folder library/${product}/; check it is the product's agreed slug.`);
}

// 7. Skills edited in .codex only
const codexOnly = touched.filter(f => f.startsWith('.codex/skills/') && !touched.includes(f.replace(/^\.codex/, '.claude')));
if (codexOnly.length) blockers.push(`.codex/skills changed without .claude/skills (edit .claude/skills, then node scripts/sync-skills.ts):\n    ${codexOnly.join('\n    ')}`);

const uniq = (a: string[]) => [...new Set(a)];
// every page held to the shared components (user, 2026-12-03; scripts/page-lint.ts)
try { execFileSync(process.execPath, [join(ROOT, 'scripts', 'page-lint.ts')], { cwd: ROOT, encoding: 'utf8' }); }
catch (e: any) { blockers.push(`Pages break the shared component rules (node scripts/page-lint.ts):\n    ${String(e.stderr ?? '').trim().split('\n').join('\n    ')}`); }
// every run's token ledger holds only its own sessions (2026-12-14; scripts/token-ledger.ts)
try { execFileSync(process.execPath, [join(ROOT, 'scripts', 'token-ledger.ts')], { cwd: ROOT, encoding: 'utf8' }); }
catch (e: any) { blockers.push(`Run token ledgers hold other sessions' messages (node scripts/token-ledger.ts --apply, then commit them):\n    ${String(e.stdout ?? '').trim().split('\n').filter(l => l.startsWith('✗')).join('\n    ')}`); }
for (const b of uniq(blockers)) console.log(`✗ ${b}`);
for (const w of uniq(warnings)) console.log(`! ${w}`);
console.log(blockers.length ? `\n${uniq(blockers).length} blocker(s): fix them before pushing.` : `\nReady to push (${changed.length} file(s) against ${base}).`);
process.exit(blockers.length ? 1 : 0);
