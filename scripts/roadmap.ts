// The Kanban roadmap of a product, read from its Google Sheet (user, 2026-12-02; lib/roadmap.ts says how the sheet is
// read). Writes library/<product>/releases.json (GM dates and items) and moves each feature's release.json to the
// version the roadmap now lists its items under, renaming items the sheet renamed. The pages server runs the same read
// by itself every few hours, so this is for reading it now or checking what would change.
// Usage:
//   node scripts/roadmap.ts <product|all> fetch [--dry-run]   read the sheet; --dry-run prints the changes only
//   node scripts/roadmap.ts <product> show [ios|android|pc|mac] the releases still before their GM, with their items
//   node scripts/roadmap.ts <product|all> links               every table's link to the roadmap (lib/roadmap-links.ts):
//                                                              tables with no link, items the roadmap lacks, a build
//                                                              tested for an earlier version; exit 1 on an error.
//                                                              A fetch prints the same list after the read.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { LIBRARY } from './lib/library.ts';
import { markChecked, roadmapConfig, updateRoadmap } from './lib/roadmap.ts';
import { autoLinkAll, linkLine, linkProblems } from './lib/roadmap-links.ts';

const [who, verb = 'fetch', plat] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const dry = process.argv.includes('--dry-run');
if (!who || !['fetch', 'show', 'links'].includes(verb)) { console.error('Usage: node scripts/roadmap.ts <product|all> fetch [--dry-run] | <product|all> links | <product> show [platform]'); process.exit(2); }
const products = who === 'all' ? readdirSync(LIBRARY, { withFileTypes: true }).filter(d => d.isDirectory() && roadmapConfig(d.name)).map(d => d.name) : [who];
if (!products.length || products.some(p => !roadmapConfig(p))) { console.error(`No roadmap in library/${products.find(p => !roadmapConfig(p)) ?? '<product>'}/product.json (roadmap.sheet_id, gid).`); process.exit(1); }

if (verb === 'show') {
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Taipei' }).format(new Date());
  const rels = JSON.parse(readFileSync(join(LIBRARY, who, 'releases.json'), 'utf8')).releases.filter((r: any) => r.gm >= today && (!plat || r.platform === plat));
  for (const r of rels) { console.log(`${r.platform} ${r.version}  GM ${r.gm}`); for (const i of r.items ?? []) console.log(`   ${i.priority ? `P${i.priority} ` : ''}[${i.category}] ${i.title}`); }
  process.exit(0);
}

if (verb === 'links') {
  let errors = 0;
  for (const product of products) {
    const list = linkProblems(product); errors += list.filter(p => p.level === 'error').length;
    console.log(`${product}: ${list.length ? `${list.length} link ${list.length === 1 ? 'problem' : 'problems'}` : 'every table linked'}`);
    for (const p of list) { console.log(linkLine(p)); if (p.suggest) console.log(`        → "${p.platform}": { "version": "${p.suggest.version}", "items": ${JSON.stringify(p.suggest.items)} }`); }
  }
  process.exit(errors ? 1 : 0);
}

let failed = false;
for (const product of products) {
  try {
    const r = await updateRoadmap(product, { dry });
    if (!dry) markChecked(product);
    console.log(`${product}: ${r.releases} releases${r.changed ? (dry ? ' (would change releases.json)' : ' (releases.json updated)') : ', releases.json unchanged'}`);
    for (const x of r.added) console.log(`  + ${x}`);
    for (const x of r.moved) console.log(`  ~ ${x}`);
    for (const x of r.removed) console.log(`  - ${x} (no longer on the roadmap)`);
    for (const f of r.features) {
      if (f.to) console.log(`  ${f.feature} ${f.platform}: ${f.from || '(none)'} → ${f.to}${dry ? ' (dry run)' : ''}`);
      for (const [a, b] of f.renamed) console.log(`  ${f.feature} ${f.platform}: item renamed 「${a}」 → 「${b}」`);
      for (const m of f.missing) console.log(`  ${f.feature} ${f.platform}: item not on the roadmap: 「${m}」 (left as it is)`);
    }
    if (!dry) for (const l of autoLinkAll(product)) console.log(`  ${l.feature} ${l.platform}: linked to ${l.version} 「${l.items.join('」, 「')}」`);
    const links = dry ? [] : linkProblems(product);
    if (links.length) { console.log(`  link problems (roadmap.ts ${product} links):`); for (const p of links) console.log(linkLine(p)); }
  } catch (e) { failed = true; if (!dry) markChecked(product, String((e as Error).message)); console.error(`${product}: ${(e as Error).message}`); }
}
process.exit(failed ? 1 : 0);
