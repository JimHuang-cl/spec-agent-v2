// The stretches of commands a run sent again and again that no recipe of the table holds (lib/replay.ts repeats; the
// rule: spec-agent-v2/references/run.md step 3 › *Scripts over hand-driving*, "a sequence needed a second time becomes
// a recipe", and the wrap-up step `recipes`). A row run by hand costs an AI step per command the agent has to find;
// a recipe is one call. It reads the run's actions.jsonl and costs no AI usage.
// Usage: node scripts/recipes.ts <run dir> [--min-cases N] [--all]     list the repeats (the 12 largest; --all: every one)
//        node scripts/recipes.ts <run dir> --write <n> <name>          write repeat <n> of that list as a draft recipe,
//                                                                      <table>/recipes/<name>.steps, from the first row that sent it
// A draft is that row's own commands: before its first use, read it, put `$1`… where a row's own value stands (a
// screenshot prefix, a model, a prompt), and say in its comment where it starts and ends.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { PLATFORMS, ROOT, arg } from './lib/library.ts';
import { caseLogs, repeats } from './lib/replay.ts';

const argv = process.argv.slice(2), wi = argv.indexOf('--write'), skip = new Set([argv.indexOf('--min-cases') + 1 || -1, wi >= 0 ? wi + 1 : -1, wi >= 0 ? wi + 2 : -1]);
const pos = argv.filter((a, i) => !a.startsWith('--') && !skip.has(i));
const dir = resolve(pos[0] ?? ''), m = new RegExp(`library/[a-z0-9-]+/[a-z0-9-]+/(${PLATFORMS.join('|')})/runs/([^/]+)$`).exec(dir.replace(/\\/g, '/'));
if (!pos[0] || !m || !existsSync(join(dir, 'activity.log'))) { console.error('Usage: node scripts/recipes.ts <run dir> [--min-cases N] [--all] | <run dir> --write <n> <name>'); process.exit(2); }
if (!existsSync(join(dir, 'actions.jsonl'))) { console.log(`0 repeats: ${relative(ROOT, dir)} has no actions.jsonl (its commands were not recorded whole), so nothing can be read from it.`); process.exit(0); }
const recipeDir = join(dir, '..', '..', 'recipes'), have = existsSync(recipeDir) ? readdirSync(recipeDir).filter(f => f.endsWith('.steps')) : [];
const found = repeats(caseLogs(dir), have.map(f => readFileSync(join(recipeDir, f), 'utf8')), 4, Number(arg('min-cases')) || 3);

if (wi >= 0) {
  const n = Number(argv[wi + 1]), name = (argv[wi + 2] ?? '').replace(/\.steps$/, ''), r = found[n - 1];
  if (!r || !/^[a-z0-9][a-z0-9-]*$/.test(name)) { console.error(`--write <n> <name>: n is 1–${found.length} of the list, name is lower-case letters, digits and hyphens.`); process.exit(2); }
  const file = join(recipeDir, `${name}.steps`); if (existsSync(file)) { console.error(`${relative(ROOT, file)} exists: pick another name, or edit that recipe.`); process.exit(2); }
  mkdirSync(recipeDir, { recursive: true });
  writeFileSync(file, [`# DRAFT, not yet played on a phone: ${r.tokens.length} commands that ${r.cases.length} rows of ${m[2]} sent in this order`,
    `# (${r.cases.slice(0, 12).join(', ')}${r.cases.length > 12 ? ', …' : ''}), as ${r.sample.id} sent them. Written by scripts/recipes.ts.`,
    '# Before its first use: say here where it starts and ends, and put $1… where a row\'s own value stands.',
    ...r.sample.steps, ''].join('\n'));
  console.log(`Wrote ${relative(ROOT, file)} (${r.sample.steps.length} commands, from ${r.sample.id}). Read it and finish its comment before its first use.`);
  process.exit(0);
}
const shown = argv.includes('--all') ? found : found.slice(0, 12);
console.log(`${found.length} repeat${found.length === 1 ? '' : 's'} in ${relative(ROOT, dir)}: stretches of 4 or more commands that 3 or more rows sent in the same order and no recipe holds (${have.length} recipe${have.length === 1 ? '' : 's'} in ${relative(ROOT, recipeDir)}/).`);
shown.forEach((r, i) => console.log(`\n${i + 1}. ${r.tokens.length} commands × ${r.cases.length} rows (${r.cases.slice(0, 10).join(', ')}${r.cases.length > 10 ? ', …' : ''}), as ${r.sample.id} sent them:\n${r.sample.steps.map(s => `     ${s}`).join('\n')}`));
if (found.length > shown.length) console.log(`\n… and ${found.length - shown.length} smaller ones (--all).`);
if (found.length) console.log(`\nEach is a recipe (\`--write <n> <name>\` drafts it), part of one, or left with the reason in the wrap-up note: \`run-log.ts <run dir> wrapup recipes done "<what was written, what was left and why>"\`.`);
