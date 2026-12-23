import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DESIGN_SECTION, FRESH_SECTION, SECTIONS, VERDICT_RULES, VERDICT_SECTION, numbered, pickKnowledge, section, trimProfile } from '../lib/segment-brief.ts';
import type { Entry } from '../lib/knowledge.ts';

const REFS = join(import.meta.dirname, '..', '..', '.claude', 'skills', 'spec-agent-v2', 'references');

test('the sections and rules a brief is cut from exist in the skill', () => {
  const run = readFileSync(join(REFS, 'run.md'), 'utf8');
  for (const h of [...SECTIONS, FRESH_SECTION, DESIGN_SECTION]) assert.ok(section(run, h).length > 200, h);
  const rules = numbered(section(readFileSync(join(REFS, 'analysis.md'), 'utf8'), VERDICT_SECTION), VERDICT_RULES);
  for (const n of VERDICT_RULES) assert.match(rules, new RegExp(`^${n}\\. \\*\\*`, 'm'));
  // what every segment must be told, whatever else is trimmed
  const brief = SECTIONS.map(h => section(run, h)).join('\n').replace(/\s+/g, ' ');   // the files wrap their lines
  for (const must of ['checkpoint', 'Never mark Pass on prior evidence', 'Refund check', 'BLOCKER (device)', 'at most 10 lines', 'never type a password']) assert.ok(brief.includes(must), must);
});

test('section stops at the next heading; numbered takes whole items', () => {
  const md = '# T\n\n## One (note)\na\n### sub\nb\n\n## Two\n1. x\n   more\n2. y\n3. z\n';
  assert.equal(section(md, 'One'), '## One (note)\na\n### sub\nb');
  assert.equal(numbered(section(md, 'Two'), [1, 3]), '1. x\n   more\n3. z');
  assert.throws(() => section(md, 'Three')); assert.throws(() => numbered(md, [9]));
});

test('trimProfile drops only sections that name no run file', () => {
  const p = '# Standing rules\nnever uninstall\n\n# Skill\n\n## Analysis (`analysis.md`)\nx\n### Feature\ny\n\n## Runs (`run.md`)\nkeep\n\n## Other platform (`run-android.md`)\nkeep too\n\n## eBugs (`ebugs.md`)\nz\n\n## No file named\nstays\n';
  const r = trimProfile(p);
  assert.deepEqual(r.dropped, ['Analysis (`analysis.md`)', 'eBugs (`ebugs.md`)']);
  for (const keep of ['never uninstall', 'keep', 'keep too', 'stays']) assert.ok(r.text.includes(keep), keep);
  assert.ok(!r.text.includes('### Feature') && !/\bz\b/.test(r.text));
});

test('pickKnowledge: the feature\'s own, named ids and two shared tags in full; the rest by title', () => {
  const e = (id: string, kind: string, scope: Entry['scope'], tags: string[]): Entry => ({ id, title: id, scope, file: '', line: 0, kind, platform: 'both', use: ['run'], tags, status: 'current', aka: [], body: 'body' });
  const entries = [e('KF-001', 'quirk', 'feature', ['x']), e('KP-010', 'fact', 'product', ['credits']), e('KP-011', 'fact', 'product', ['credits', 'recent-task']),
    e('KP-012', 'howto', 'product', ['other']), e('KP-013', 'rule', 'product', ['credits', 'recent-task']), e('KP-014', 'fact', 'product', ['other']), e('KP-015', 'quirk', 'product', ['editor', 'timeline'])];
  const r = pickKnowledge(entries, 'Open Recent Task and read the credits. See KP-012.', 'checkpoint: editor timeline, KP-014');
  assert.deepEqual(r.full.map(x => x.id), ['KF-001', 'KP-011', 'KP-012', 'KP-014']);   // KP-014 named in the checkpoint; KP-015's tags are only there
  assert.deepEqual(r.titles.map(x => x.id), ['KP-010', 'KP-013', 'KP-015']);          // one tag, a rule kind, tags outside the rows
});
