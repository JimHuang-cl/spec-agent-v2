// Whether every table is linked to the Kanban roadmap the right way (user, 2026-12-09: 「make sure in the future there
// wouldn't be any new linking problems」). The Dashboard lists a table under the version its feature's release.json
// gives for that platform (lib/boards.ts › planned), so a table with no entry, an item the roadmap no longer has, or a
// link to a later version than the build under test puts it in the wrong place or nowhere. What went wrong before:
//   - an iOS table never linked (PhotoDirector iOS tables of 2026-11-12: release.json had only `android`);
//   - another platform's titles copied in (AI Mini Drama iOS carried the Android item titles, which the iOS roadmap
//     never lists; each platform is its own feature, 2026-12-08);
//   - an item the sheet rewrote (no longer matched, so the next read left it behind);
//   - a feature split over two items in two versions, linked to the later one while its build came for the earlier
//     (AIGC Watermark iOS: 「Add AIGC (C2PA)…」 in 16.8.6, the visible watermark in 17.0.0; TR for 16.8.6).
// Read by `roadmap.ts <product|all> links`, after every roadmap read, and by check.ts for the table it checks.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { LIBRARY, PLATFORMS, listFeatures, tableDir } from './library.ts';
import { findItem, likeness, roadmapConfig, type Release } from './roadmap.ts';
import { planned, testedVersion } from './boards.ts';

export type LinkProblem = {
  feature: string; platform: string;
  kind: 'no-link' | 'item-missing' | 'no-items' | 'split' | 'tested-earlier' | 'version-moved';
  /** an error leaves the table off the Dashboard or under a version the roadmap does not give it */
  level: 'error' | 'warning';
  text: string;
  /** what to write instead, when one roadmap item fits */
  suggest?: { version: string; items: string[] };
};

const json = (f: string) => { try { return JSON.parse(readFileSync(f, 'utf8')); } catch { return null; } };
const verKey = (v: string) => v.split('.').map(n => n.padStart(6, '0')).join('.');
const titleOf = (feature: string, platform: string) => json(join(tableDir(feature, platform), 'manifest.json'))?.title ?? feature.split('/')[1];

/** The product's releases as releases.json holds them (items kept only for releases within 90 days of their GM). */
export function storedReleases(product: string): Release[] {
  return (json(join(LIBRARY, product, 'releases.json'))?.releases ?? []).map((r: any) => ({ ...r, items: r.items ?? [], trimmed: !r.items }));
}

/** The best roadmap item on this platform for a table that has none: the other platform's items under the same title,
 *  else the item sharing the most words with the table's title and items (at least 2, and no tie). */
function suggestFor(feature: string, platform: string, mine: Release[], rj: any): LinkProblem['suggest'] {
  const others = PLATFORMS.filter(p => p !== platform).flatMap(p => Array.isArray(rj?.[p]?.items) ? rj[p].items.map(String) : []);
  const same = [...new Set(others)].map(t => findItem(t, mine, '')).filter(Boolean) as { rel: Release; item: { title: string } }[];
  const pickOne = (hits: typeof same) => {
    const vs = [...new Set(hits.map(h => h.rel.version))].sort((a, b) => verKey(a).localeCompare(verKey(b)));
    return vs.length ? { version: vs.at(-1)!, items: [...new Set(hits.map(h => h.item.title))] } : undefined;
  };
  if (same.length) return pickOne(same);
  const key = [titleOf(feature, platform), feature.split('/')[1].replace(/-/g, ' '), ...others].join(' ');
  const scored = mine.flatMap(rel => rel.items.map(item => ({ rel, item, l: likeness(key, item.title) }))).filter(x => x.l.shared >= 2)
    .sort((a, b) => b.l.shared - a.l.shared || b.rel.gm.localeCompare(a.rel.gm));
  if (!scored.length || (scored[1] && scored[1].l.shared === scored[0].l.shared && scored[1].item.title !== scored[0].item.title)) return undefined;
  return { version: scored[0].rel.version, items: [scored[0].item.title] };
}

/** Every link problem of one product's tables (or of one table). `rels`: the roadmap as just read; default releases.json. */
export function linkProblems(product: string, only?: { feature: string; platform: string }, rels?: Release[]): LinkProblem[] {
  if (!roadmapConfig(product)) return [];
  const all = rels ?? storedReleases(product), out: LinkProblem[] = [];
  for (const feature of listFeatures().filter(f => f.startsWith(`${product}/`))) {
    if (only && only.feature !== feature) continue;
    const rj = json(join(LIBRARY, feature, 'release.json'));
    for (const platform of PLATFORMS) {
      if (only && only.platform !== platform) continue;
      if (!existsSync(join(tableDir(feature, platform), 'cases.csv'))) continue;
      const mine = all.filter(r => r.platform === platform), at = { feature, platform };
      const link = planned(feature, platform);
      if (!link) {
        const suggest = suggestFor(feature, platform, mine, rj);
        out.push({ ...at, kind: 'no-link', level: 'error', text: `no ${platform} entry in release.json, so the Dashboard cannot place this table${suggest ? `; the ${platform} roadmap has 「${suggest.items.join('」, 「')}」 in ${suggest.version}` : ''}`, suggest });
        continue;
      }
      if (!link.items.length && !rj?.[platform]?.note) { out.push({ ...at, kind: 'no-items', level: 'warning', text: `listed under ${link.version} with no roadmap item (fine only when the ${platform} roadmap has none for it: then say why in a 「note」 beside the version)` }); }
      const hits = link.items.map(t => ({ t, hit: findItem(t, mine, link.version) }));
      for (const h of hits.filter(h => !h.hit)) {
        // an item of a release whose items releases.json no longer keeps (over 90 days past) cannot be checked here
        if ((mine.find(r => r.version === link.version) as any)?.trimmed) continue;
        const near = mine.flatMap(rel => rel.items.map(item => ({ rel, item, l: likeness(h.t, item.title) }))).filter(x => x.l.shared >= 2).sort((a, b) => b.l.shared - a.l.shared)[0];
        out.push({ ...at, kind: 'item-missing', level: 'error', text: `item 「${h.t}」 is not on the ${platform} roadmap${near ? `; closest: 「${near.item.title}」 (${near.rel.version})` : ''}`, ...(near ? { suggest: { version: near.rel.version, items: [near.item.title] } } : {}) });
      }
      const versions = [...new Set(hits.filter(h => h.hit).map(h => h.hit!.rel.version))].sort((a, b) => verKey(a).localeCompare(verKey(b)));
      if (versions.length > 1) out.push({ ...at, kind: 'split', level: 'warning', text: `its items sit in ${versions.join(' and ')}; the Dashboard lists it under ${versions.at(-1)}, so ${versions.slice(0, -1).join(', ')} shows its item without this table` });
      else if (versions.length === 1 && versions[0] !== link.version) out.push({ ...at, kind: 'version-moved', level: 'warning', text: `listed under ${link.version} but the roadmap now has its items in ${versions[0]} (the next roadmap read moves it)` });
      // a build for an earlier version than the link: the table is tested for that version, and the Dashboard should say so
      const tested = testedVersion(feature, platform);
      if (tested && verKey(tested) < verKey(link.version) && mine.some(r => r.version === tested && r.gm >= new Date().toISOString().slice(0, 10)))
        out.push({ ...at, kind: 'tested-earlier', level: 'error', text: `tested on ${tested}, which is still before its GM, but listed under ${link.version}: link the ${tested} roadmap item that this build carries` });
    }
  }
  return out;
}

/** One line per problem, for the scripts' output. */
export const linkLine = (p: LinkProblem) => `  ${p.level === 'error' ? 'ERROR' : 'warn '} ${p.feature} ${p.platform}: ${p.text}`;
