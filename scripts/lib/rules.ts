// What the agent is told and what it knows, gathered for one page (user, 2026-12-08: 「a place in the dashboard that
// allows the user to see them in a well organized manner」): the pages server's Settings › Rules and knowledge
// (scripts/rules-page.tpl). Read from the repo on every view, nothing stored:
//   - the rules for every session (AGENTS.md › Every session, Storage and git);
//   - the team preferences by kind of work (preferences/<topic>.md);
//   - each product's own rules (library/<product>/profile/: preferences.md, <skill>.md, <skill>.<platform>.md);
//   - which files each skill reads on every platform and which on one only (.claude/skills/, by file name);
//   - the domain knowledge of every scope (library/knowledge, library/<product>/knowledge,
//     library/<product>/<feature>/knowledge), with each product's open inbox items.
// Pure reading: the page changes nothing.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { basename, join, relative } from 'node:path';
import { LIBRARY, PLATFORMS, ROOT, listFeatures, readManifest } from './library.ts';
import { loadKnowledge, readInbox, staleness, entryPlatforms, type Entry } from './knowledge.ts';
import { productJson, products, profileDir } from './profile.ts';
import { CLAUDE_SKILLS, listFiles } from './skills.ts';

export type Rule = { title: string; date: string; text: string };
export type RuleGroup = { id: string; title: string; when?: string; file: string; rules: Rule[] };

/** The one-line rules of a Markdown text: `- **Title (2026-12-08).** what to do (where the full rule is)`. */
export function parseRules(md: string): Rule[] {
  md = md.replace(/\r\n/g, '\n');
  const out: Rule[] = [];
  for (const b of md.split(/^(?=- \*\*)/m)) {
    const m = /^- \*\*([\s\S]+?)\*\*\s*([\s\S]*)$/.exec(b.trimEnd()); if (!m) continue;
    const head = m[1].replace(/\s+/g, ' ').replace(/\.$/, ''), d = /\s*\(([^()]*\d{4}-\d{2}-\d{2}[^()]*)\)$/.exec(head);
    // a rule ends where the next heading or paragraph starts
    const text = m[2].split(/\n(?=#|\n)/)[0].replace(/\n\s+/g, ' ').trim();
    out.push({ title: d ? head.slice(0, d.index) : head, date: d ? d[1] : '', text });
  }
  return out;
}
const read = (p: string) => { try { return readFileSync(p, 'utf8').replace(/\r\n/g, '\n'); } catch { return ''; } };
const section = (md: string, heading: string) => { const i = md.indexOf(`\n### ${heading}\n`); if (i < 0) return ''; const rest = md.slice(i + heading.length + 6), j = rest.search(/\n##+ /); return j < 0 ? rest : rest.slice(0, j); };

/** The rules every session reads, then one group per kind of work. */
export function ruleGroups(root = ROOT): { always: RuleGroup[]; topics: RuleGroup[] } {
  const agents = read(join(root, 'AGENTS.md'));
  const always = [['Every session', 'every'], ['Storage and git', 'git']].map(([h, id]) => ({ id, title: h, file: 'AGENTS.md', rules: parseRules(section(agents, h)) })).filter(g => g.rules.length);
  const dir = join(root, 'preferences');
  const topics = (existsSync(dir) ? readdirSync(dir).filter(f => f.endsWith('.md')).sort() : []).map(f => {
    const md = read(join(dir, f));
    return { id: f.replace(/\.md$/, ''), title: /^# Team preferences: (.+)$/m.exec(md)?.[1] ?? f, when: /^Read before ([^.]+)\./m.exec(md)?.[1] ?? '', file: `preferences/${f}`, rules: parseRules(md) };
  });
  return { always, topics };
}

export type ProfileFile = { file: string; skill: string; platform: string | null; bytes: number; text: string };
/** Each product's own rules: its standing preferences as rules, and its file for each skill (one platform's marked). */
export function productRules(): { id: string; name: string; rules: Rule[]; files: ProfileFile[] }[] {
  return products().map(id => {
    const dir = profileDir(id), all = existsSync(dir) ? readdirSync(dir).filter(f => f.endsWith('.md')).sort() : [];
    const files = all.filter(f => f !== 'preferences.md').map(f => { const p = f.split('.'), text = read(join(dir, f));
      return { file: relative(ROOT, join(dir, f)), skill: p[0], platform: p.length === 3 && PLATFORMS.includes(p[1]) ? p[1] : null, bytes: Buffer.byteLength(text), text }; });
    return { id, name: String(productJson(id)?.name ?? id), rules: parseRules(read(join(dir, 'preferences.md'))), files };
  });
}

export type SkillFile = { file: string; bytes: number; platform: string | null };
/** What each skill is made of: the files every run of it may read, and the ones only one platform's run reads
 *  (named <topic>-<platform>.md). HISTORY.md is provenance, never read to do the work, so it is left out. */
export function skillFiles(): { skill: string; files: SkillFile[] }[] {
  const by = new Map<string, SkillFile[]>();
  for (const f of listFiles(CLAUDE_SKILLS).filter(f => f.endsWith('.md') && !f.endsWith('HISTORY.md'))) {
    const skill = f.split('/')[0], p = /-(ios|android|pc|mac)\.md$/.exec(f)?.[1] ?? null;
    by.set(skill, [...(by.get(skill) ?? []), { file: f.split('/').slice(1).join('/'), bytes: statSync(join(CLAUDE_SKILLS, f)).size, platform: p }]);
  }
  return [...by].map(([skill, files]) => ({ skill, files }));
}

export type KnowledgeItem = { id: string; title: string; scope: string; product: string; feature: string; featureTitle: string; file: string; kind: string; platforms: string[];
  use: string[]; tags: string[]; authority: string; source: string; verified: string; status: string; stale: string; body: string };
/** Every knowledge entry of every scope, once each, with where it applies and whether it is current. */
export function knowledgeItems(today = new Date()): { items: KnowledgeItem[]; inbox: { product: string; id: string; date: string; from: string; about: string; text: string }[] } {
  const seen = new Set<string>(), items: KnowledgeItem[] = [];
  const add = (e: Entry, product: string, feature: string) => {
    const key = `${e.file}#${e.id}`; if (seen.has(key)) return; seen.add(key);
    const f = e.scope === 'feature' ? feature : '';
    items.push({ id: e.id, title: e.title, scope: e.scope, product: e.scope === 'company' ? '' : product, feature: f, featureTitle: f ? titleOf(`${product}/${f}`) : '', file: relative(ROOT, e.file), kind: e.kind,
      platforms: entryPlatforms(e.platform), use: e.use, tags: e.tags, authority: e.authority ?? '', source: e.source ?? '', verified: e.verified ?? '', status: e.status, stale: e.status === 'current' ? staleness(e, today) : '', body: e.body });
  };
  for (const p of products()) for (const e of loadKnowledge(p).entries) add(e, p, '');
  for (const id of listFeatures()) { const [p, f] = id.split('/'); if (existsSync(join(LIBRARY, p, f, 'knowledge'))) for (const e of loadKnowledge(id).entries) add(e, p, f); }
  const inbox = products().flatMap(p => readInbox(p).filter(i => !i.done).map(i => ({ product: p, id: i.id, date: i.date, from: i.from, about: i.about, text: i.text })));
  return { items, inbox };
}
const titles = new Map<string, string>();
function titleOf(feature: string): string {
  if (!titles.has(feature)) { let t = ''; for (const p of PLATFORMS) { try { t = readManifest(feature, p)?.title ?? ''; } catch {} if (t) break; } titles.set(feature, t || basename(feature)); }
  return titles.get(feature)!;
}

/** Everything the page shows. */
export function rulesData() {
  const { always, topics } = ruleGroups(), k = knowledgeItems();
  return { always, topics, products: productRules(), skills: skillFiles(), knowledge: k.items, inbox: k.inbox, platforms: PLATFORMS,
    product_names: Object.fromEntries(products().map(p => [p, String(productJson(p)?.name ?? p)])) };
}
