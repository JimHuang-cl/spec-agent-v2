// The Kanban roadmap, read straight from its Google Sheet (user, 2026-12-02): every release's GM date per platform and
// its roadmap items, written to library/<product>/releases.json, and each feature's release.json moved to where the
// roadmap now puts its items. The sheet is readable without a sign-in through its CSV export, which also holds the
// rows the sheet's own view hides (the iOS rows of PDRM Roadmap).
//
// The sheet is named in library/<product>/product.json › roadmap: sheet_id, tab, gid, and `stop` (labels that end the
// last release's items: PDRM 「Pool」, PhDM 「TBD」). Columns are found by the header row (GM date, OS, Version,
// Pri./Priority, Category, Description). A release row has a GM date, an OS and a version; the rows under it with a
// category and a description are its items, until the next release row or a stop label. A row with only a label
// (「AI mini drama - internal 1」) is skipped. A release without a version yet (a GM date only) is left out.
// iOS and Android apart (user, 2026-12-03): a row with only an OS (「iOS」, no GM date, no version) starts a block of that
// OS that is not scheduled yet: its items are left out, never added to the release above it (PDRM put ~30 iOS items
// under Android 17.2 that way). An item with its own OS (「iOS/Android」, 「Android」) goes only to a release of an OS it
// names. A version listed again with no items under it (PDRM iOS 「17.1」 placeholders on later dates) keeps its GM date.
import { STATE_HOME } from './legacy-names.ts';
import { mkdirSync, readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { parseCsv } from './csv.ts';
import { LIBRARY } from './library.ts';

export type RoadmapConfig = { sheet_id: string; tab: string; gid: string; stop?: string[] };
export type Item = { priority?: string; category: string; title: string };
export type Release = { platform: string; version: string; gm: string; items: Item[] };

const STATE = STATE_HOME, CHECKED = join(STATE, 'roadmap-checked.json');
const json = (f: string) => { try { return JSON.parse(readFileSync(f, 'utf8')); } catch { return null; } };

export function roadmapConfig(product: string): RoadmapConfig | null {
  const r = json(join(LIBRARY, product, 'product.json'))?.roadmap;
  return r?.sheet_id && r?.gid ? r : null;
}

const clean = (s: string) => s.replace(/[​‌‍﻿]/g, '').replace(/\s+/g, ' ').trim();
/** a title compared case-, space- and zero-width-insensitively */
export const norm = (s: string) => clean(s).toLowerCase();
const platformOf = (os: string) => /^and/i.test(os.trim()) ? 'android' : /^ios/i.test(os.trim()) ? 'ios' : /^(pc|win)/i.test(os.trim()) ? 'pc' : /^mac/i.test(os.trim()) ? 'mac' : '';
/** every OS a cell names: 「iOS/Android」 → ios, android */
const platformsOf = (os: string) => [...new Set(os.split(/[\/,&+]|\band\b(?!roid)/i).map(platformOf).filter(Boolean))];
const versionOf = (v: string) => { const m = v.trim().match(/^v?(\d+)\.(\d+)(?:\.(\d+))?$/i); return m ? `${m[1]}.${m[2]}.${m[3] ?? '0'}` : ''; };
const dateOf = (d: string) => { const m = d.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{2}|\d{4})$/); if (!m) return ''; const y = m[3].length === 2 ? `20${m[3]}` : m[3]; return `${y}-${m[1].padStart(2, '0')}-${m[2].padStart(2, '0')}`; };

/** The releases of one roadmap tab, from its CSV export. */
export function parseRoadmap(csv: string, stop: string[] = []): Release[] {
  const rows = parseCsv(csv), stops = new Set(stop.map(norm));
  const head = rows.findIndex(r => r.some(c => /^gm date$/i.test(clean(c))) && r.some(c => /^description$/i.test(clean(c))));
  if (head < 0) throw new Error('no header row (GM date … Description) in the roadmap tab');
  const h = rows[head].map(c => norm(c)), col = (...names: string[]) => h.findIndex(c => names.includes(c));
  const C = { gm: col('gm date'), os: col('os'), ver: col('version'), pri: col('pri.', 'priority'), cat: col('category'), desc: col('description') };
  if ([C.gm, C.os, C.ver, C.cat, C.desc].some(i => i < 0)) throw new Error(`roadmap header lacks a column: ${JSON.stringify(C)}`);
  const byKey = new Map<string, Release>();
  let cur: Release | null = null, laterGm = '';
  rows.forEach((r, i) => {
    if (i === head) return;
    const at = (k: number) => k >= 0 ? clean(r[k] ?? '') : '';
    const gm = dateOf(at(C.gm)), platform = platformOf(at(C.os));
    const pri = at(C.pri), cat = at(C.cat), title = at(C.desc);
    if (gm && platform) {   // a release row (the header row sits mid-sheet on PDRM, so rows above it count too)
      const version = versionOf(at(C.ver));
      laterGm = '';
      if (!version) { cur = null; return; }
      const key = `${platform}|${version}`, was = byKey.get(key);
      // a version listed twice (PDRM 16.7.5 on 10/07 and 10/29): the later GM date once items sit under it, the items of both
      if (was) { cur = was; laterGm = gm > was.gm ? gm : ''; return; }
      cur = { platform, version, gm, items: [] }; byKey.set(key, cur); return;
    }
    // an OS with no date and no item (「iOS」): a block of that OS not scheduled yet, apart from the release above
    if (platform && !title) { cur = null; laterGm = ''; return; }
    const shown = [pri, cat, title].filter(Boolean);
    if (shown.length === 1 && stops.has(norm(shown[0]))) { cur = null; return; }
    if (!cur || !cat || !title) return;
    const own: string[] = platformsOf(at(C.os));
    if (own.length && !own.includes(cur.platform)) return;   // an item of the other OS
    if (laterGm) { cur.gm = laterGm; laterGm = ''; }
    if (!cur.items.some(x => norm(x.title) === norm(title))) cur.items.push({ ...(pri ? { priority: pri } : {}), category: cat, title });
  });
  return [...byKey.values()].sort((a, b) => a.platform.localeCompare(b.platform) || a.gm.localeCompare(b.gm) || a.version.localeCompare(b.version, 'en', { numeric: true }));
}

export async function fetchRoadmapCsv(cfg: RoadmapConfig): Promise<string> {
  const res = await fetch(`https://docs.google.com/spreadsheets/d/${cfg.sheet_id}/export?format=csv&gid=${cfg.gid}`, { signal: AbortSignal.timeout(30_000) });
  if (!res.ok) throw new Error(`roadmap sheet: HTTP ${res.status}`);
  const text = await res.text();
  if (/^\s*<!doctype html/i.test(text)) throw new Error('roadmap sheet: a sign-in page came back instead of the CSV (the sheet is no longer shared by link?)');
  return text;
}

const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Taipei' }).format(new Date());
const daysAgo = (d: number) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Taipei' }).format(new Date(Date.now() - d * 86_400_000));
/** Items are kept for releases whose GM is at most ITEM_DAYS past (older ones keep only their date), and releases
 *  whose GM is more than KEEP_DAYS past are left out (a table tested on one is placed by its version number). */
const ITEM_DAYS = 90, KEEP_DAYS = 365;

/** The words of a title that tell items apart: lower case, plural s dropped, filler and short words left out. */
const FILLER = new Set('the a an of in to for and with add adds support supports new as on by from use using all more is be can into'.split(' '));
export const wordsOf = (s: string) => new Set((norm(s).match(/[\p{L}\p{N}]+/gu) ?? []).map(w => w.replace(/(?<=..)s$/, '')).filter(w => w.length > 2 && !FILLER.has(w)));
/** How alike two titles are: the shared words, and the share of the shorter title's words they make. */
export function likeness(a: string, b: string): { shared: number; share: number } {
  const x = wordsOf(a), y = wordsOf(b), shared = [...x].filter(w => y.has(w)).length;
  return { shared, share: shared / Math.max(1, Math.min(x.size, y.size)) };
}
/** A renamed item (user, 2026-12-09): the sheet rewrote the title (「Swipe Collage supports Custom & Cutout」 →
 *  「Swipe Collage: support Custom & Cutout when adding image」), so neither starts with the other. Taken only when one
 *  item alone shares at least 3 words and 3/4 of the shorter title's words, and no other item comes as close. */
const RENAMED = (l: { shared: number; share: number }) => l.shared >= 3 && l.share >= 0.75;

/** A feature item matched to the roadmap: the same title, else one that starts with the other (a title the sheet
 *  later lengthened, 「… [Portrait] (Also support 雲控)」), when only one release item does, else one renamed item
 *  (RENAMED, above). */
export function findItem(title: string, rels: Release[], prefer: string): { rel: Release; item: Item } | null {
  const n = norm(title), all = rels.flatMap(rel => rel.items.map(item => ({ rel, item })));
  const pick = (hits: typeof all) => hits.find(h => h.rel.version === prefer) ?? hits.sort((a, b) => b.rel.gm.localeCompare(a.rel.gm))[0] ?? null;
  const exact = all.filter(h => norm(h.item.title) === n);
  if (exact.length) return pick(exact);
  if (n.length < 12) return null;
  const near = all.filter(h => { const m = norm(h.item.title); return m.startsWith(n) || n.startsWith(m) && m.length >= 12; });
  const titles = new Set(near.map(h => norm(h.item.title)));
  if (titles.size === 1) return pick(near);
  if (titles.size) return null;
  const scored = all.map(h => ({ h, l: likeness(title, h.item.title) })).filter(x => RENAMED(x.l));
  const best = new Set(scored.map(x => norm(x.h.item.title)));
  return best.size === 1 ? pick(scored.map(x => x.h)) : null;
}

export type FeatureChange = { feature: string; platform: string; from?: string; to?: string; renamed: [string, string][]; missing: string[] };
export type RoadmapResult = { product: string; changed: boolean; releases: number; added: string[]; moved: string[]; removed: string[]; features: FeatureChange[] };

/** Read the roadmap and write releases.json and the features' release.json; `dry` writes nothing. */
export async function updateRoadmap(product: string, { dry = false, csv }: { dry?: boolean; csv?: string } = {}): Promise<RoadmapResult> {
  const cfg = roadmapConfig(product);
  if (!cfg) throw new Error(`${product}: no roadmap in product.json`);
  const rels = parseRoadmap(csv ?? await fetchRoadmapCsv(cfg), cfg.stop ?? []);
  const file = join(LIBRARY, product, 'releases.json'), old = json(file) ?? {}, oldRels: any[] = old.releases ?? [];
  const keep = daysAgo(ITEM_DAYS), oldest = daysAgo(KEEP_DAYS);
  const out = rels.filter(r => r.gm >= oldest).map(r => ({ platform: r.platform, version: r.version, gm: r.gm, ...(r.gm >= keep && r.items.length ? { items: r.items } : {}) }));
  const key = (r: any) => `${r.platform} ${r.version}`;
  const added = out.filter(r => !oldRels.some(o => key(o) === key(r))).map(r => `${key(r)} (GM ${r.gm}${r.items?.length ? `, ${r.items.length} items` : ''})`);
  const moved = out.filter(r => oldRels.some(o => key(o) === key(r) && o.gm !== r.gm)).map(r => `${key(r)}: GM ${oldRels.find(o => key(o) === key(r)).gm} → ${r.gm}`);
  const removed = oldRels.filter(o => !out.some(r => key(r) === key(o))).map(key);
  const changed = JSON.stringify(oldRels) !== JSON.stringify(out);
  if (changed && !dry) writeFileSync(file, JSON.stringify({
    _note: 'The GM date of each app version per platform and its roadmap items (priority, category, title as on the sheet), read from the Kanban roadmap by scripts/roadmap.ts (user, 2026-12-02; the pages server re-reads it every few hours). Items are kept for releases whose GM is at most 90 days past, releases up to a year past. Do not edit by hand: the next read replaces it.',
    source: `Kanban App Compiled Roadmap (Google Sheets ${cfg.sheet_id})`, tab: cfg.tab, read: today(), releases: out }, null, 1) + '\n');

  // each feature's release.json: its items' titles as on the sheet now, and the version the roadmap now lists them under
  const features: FeatureChange[] = [];
  for (const f of readdirSync(join(LIBRARY, product), { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name).sort()) {
    const rf = join(LIBRARY, product, f, 'release.json'); if (!existsSync(rf)) continue;
    const rj = json(rf); if (!rj) continue;
    let touched = false;
    for (const [platform, v] of Object.entries<any>(rj)) {
      if (!v || typeof v !== 'object' || !Array.isArray(v.items) || !v.items.length) continue;
      const mine = rels.filter(r => r.platform === platform), cur = versionOf(String(v.version ?? ''));
      const hits = v.items.map((t: string) => ({ t, hit: findItem(t, mine, cur) }));
      const renamed: [string, string][] = hits.filter((h: any) => h.hit && h.hit.item.title !== h.t).map((h: any) => [h.t, h.hit.item.title]);
      const missing: string[] = hits.filter((h: any) => !h.hit).map((h: any) => h.t);
      const versions = [...new Set(hits.filter((h: any) => h.hit).map((h: any) => h.hit.rel.version))] as string[];
      // all its items in one release: the feature goes there; split over releases, the latest one it is in
      const to = versions.length === 1 ? versions[0] : versions.length ? versions.sort((a, b) => a.localeCompare(b, 'en', { numeric: true })).at(-1)! : '';
      const move = to && to !== cur;
      if (!renamed.length && !missing.length && !move) continue;
      features.push({ feature: f, platform, ...(move ? { from: cur, to } : {}), renamed, missing });
      if (renamed.length || move) { touched = true; v.items = hits.map((h: any) => h.hit?.item.title ?? h.t); if (move) v.version = to; }
    }
    if (touched && !dry) { rj.read = today(); writeFileSync(rf, JSON.stringify(rj, null, 2) + '\n'); }
  }
  return { product, changed, releases: out.length, added, moved, removed, features };
}

/** When each product's roadmap was last read on this computer (kept outside the repo, so a check that changes
 *  nothing changes no file). */
export function roadmapChecked(): Record<string, { at: string; error?: string }> { return json(CHECKED) ?? {}; }
export function markChecked(product: string, error?: string) {
  const all = roadmapChecked(); all[product] = { at: new Date().toISOString(), ...(error ? { error } : {}) };
  try { mkdirSync(STATE, { recursive: true }); writeFileSync(CHECKED, JSON.stringify(all, null, 1)); } catch {}
}
