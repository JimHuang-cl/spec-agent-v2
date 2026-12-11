// The rules and knowledge page's data (scripts/lib/rules.ts), the per-platform profile filter and the brief's uses.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
import { parseRules, ruleGroups, rulesData, skillFiles } from '../lib/rules.ts';
import { profileFiles } from '../lib/profile.ts';
import { USES, USE_ALIAS } from '../lib/knowledge.ts';

test('a rule line gives its title, its date and its text on one line', () => {
  const r = parseRules('Intro.\n\n- **No comments (2026-10-21, until lifted).** Never comment on a ticket;\n  rechecks are listed (overlay rule 6).\n- **Filing account.** Review pages prefill Creator.\n\n### Next\n\ntext');
  assert.deepEqual(r, [{ title: 'No comments', date: '2026-10-21, until lifted', text: 'Never comment on a ticket; rechecks are listed (overlay rule 6).' },
    { title: 'Filing account', date: '', text: 'Review pages prefill Creator.' }]);
});

test('CRLF rules keep paragraph boundaries and populate every-session and topic groups', t => {
  const root = mkdtempSync(join(tmpdir(), 'rules-crlf-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const rule = '- **A rule (2026-12-11).** First line.\r\n  Continued.\r\n\r\nUnrelated paragraph.';
  assert.deepEqual(parseRules(rule), [{ title: 'A rule', date: '2026-12-11', text: 'First line. Continued.' }]);
  writeFileSync(join(root, 'AGENTS.md'), `# Rules\r\n\r\n### Every session\r\n\r\n${rule}\r\n\r\n### Storage and git\r\n\r\n- **Keep files.** Keep evidence.\r\n`);
  mkdirSync(join(root, 'preferences'));
  writeFileSync(join(root, 'preferences', 'pages.md'), `# Team preferences: Pages\r\n\r\nRead before changing pages.\r\n\r\n${rule}\r\n`);
  const groups = ruleGroups(root);
  assert.deepEqual(groups.always.map(g => [g.id, g.rules.length]), [['every', 1], ['git', 1]]);
  assert.equal(groups.topics[0].title, 'Pages');
  assert.equal(groups.topics[0].when, 'changing pages');
});

test('the repo\'s rules: some for every session, the rest one file per kind of work, none lost', () => {
  const { always, topics } = ruleGroups();
  assert.ok(always.find(g => g.id === 'every')!.rules.some(r => r.title === 'No comments on existing eBugs'));
  assert.ok(always.find(g => g.id === 'git')!.rules.length >= 5);
  assert.deepEqual(topics.map(t => t.id), ['analysis', 'at', 'ebugs', 'figma', 'pages', 'qa-reports', 'runs']);
  for (const t of topics) { assert.ok(t.rules.length > 0, t.id); assert.ok(t.when, `${t.id} says when to read it`); assert.ok(t.rules.every(r => r.title && r.text), t.id); }
});

test('a platform asks only for its own profile file', () => {
  const name = (f: string) => basename(f);
  assert.ok(profileFiles('phd', 'at-conversion').map(name).includes('at-conversion.ios.md'));
  assert.ok(profileFiles('phd', 'at-conversion', 'ios').map(name).includes('at-conversion.ios.md'));
  assert.ok(!profileFiles('phd', 'at-conversion', 'android').map(name).includes('at-conversion.ios.md'));
  assert.ok(profileFiles('phd', 'at-conversion', 'android').map(name).includes('preferences.md'));
});

test('skills name their one-platform files; a verify or an AT brief reads what a run reads', () => {
  const spec = skillFiles().find(s => s.skill === 'spec-agent-v2')!;
  assert.deepEqual(spec.files.filter(f => f.platform).map(f => `${f.platform}:${f.file}`).sort(), ['android:references/run-android.md', 'ios:references/run-ios.md']);
  assert.equal(spec.files.find(f => f.file === 'references/run.md')!.platform, null);
  for (const [a, u] of Object.entries(USE_ALIAS)) assert.ok(USES.includes(u), a);
});

test('the page data holds every scope of knowledge once', () => {
  const d = rulesData(), keys = d.knowledge.map(k => `${k.file}#${k.id}`);
  assert.equal(new Set(keys).size, keys.length);
  assert.ok(d.knowledge.some(k => k.scope === 'product') && d.knowledge.some(k => k.scope === 'feature' && k.feature));
  assert.ok(d.products.some(p => p.files.some(f => f.platform === 'ios')));
});
