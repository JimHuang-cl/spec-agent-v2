// Product-neutral skills (scripts/skill-lint.ts) and product profiles (scripts/profile.ts).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
import { lintRegressions, listFiles, specificLines, platformLines, platformRegressions, platformMentions, provenanceErrors, skillMentions } from '../lib/skills.ts';
import { productByEcl, profileFiles } from '../lib/profile.ts';
import { listFeatures } from '../lib/library.ts';

test('specificLines finds product, ticket and request mentions, not the frontmatter', () => {
  const text = ['---', 'name: x', 'description: for PowerDirector and others', '---', '# Title',
    'Tap the button once.', 'On PDR-A the prefix differs.', 'See DRA262611P0331 and REQ-038.', 'Read `library/<product>/x`.', 'TR260915-0007 is the example.'].join('\n');
  assert.deepEqual(specificLines(text).map(l => l.line), [7, 8, 10]);
  assert.deepEqual(specificLines(text.replace(/\n/g, '\r\n')), specificLines(text));
});

test('skill inventory uses portable paths and excludes nested Python caches', t => {
  const root = mkdtempSync(join(tmpdir(), 'skills-paths-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  mkdirSync(join(root, 'sample', 'references'), { recursive: true });
  mkdirSync(join(root, 'sample', '__pycache__'));
  writeFileSync(join(root, 'sample', 'SKILL.md'), '# Skill');
  writeFileSync(join(root, 'sample', 'references', 'source.md'), '# Source');
  writeFileSync(join(root, 'sample', '__pycache__', 'cached.md'), 'ignore');
  assert.deepEqual(listFiles(root), ['sample/SKILL.md', 'sample/references/source.md']);
});

test('no skill file holds more product-specific lines than its baseline', () => {
  assert.deepEqual(provenanceErrors(), []);
  assert.deepEqual(lintRegressions(), []);
  assert.deepEqual(platformRegressions(), []);   // one platform's tooling stays out of the shared references (2026-12-08)
});

test('only catalogued unchanged provenance is excluded; new and changed instructions are checked', t => {
  const root = mkdtempSync(join(tmpdir(), 'skill-provenance-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  mkdirSync(join(root, 'sample', 'references'), { recursive: true });
  const receipt = '# Historical receipt\nPowerDirector was observed through adb.\n';
  const file = 'sample/references/acceptance.md', index = join(root, 'provenance.json');
  const sha256 = createHash('sha256').update(receipt).digest('hex');
  writeFileSync(join(root, file), receipt.replace(/\n/g, '\r\n'));
  writeFileSync(index, JSON.stringify({ [file]: { kind: 'receipt', sha256 } }));
  assert.deepEqual(provenanceErrors(root, index), []);
  assert.deepEqual(skillMentions(root, index), {});
  assert.deepEqual(platformMentions(root, index), {});
  writeFileSync(join(root, 'sample', 'references', 'new-rules.md'), 'Use PowerDirector.');
  assert.equal(skillMentions(root, index)['sample/references/new-rules.md'], 1);
  writeFileSync(join(root, file), receipt + 'New procedure.\n');
  assert.match(provenanceErrors(root, index)[0], /content changed/);
  assert.equal(skillMentions(root, index)[file], 1);
  assert.equal(platformMentions(root, index)[file], 1);
});

test('provenance cannot hide a skill entrypoint or traverse outside the skill tree', t => {
  const root = mkdtempSync(join(tmpdir(), 'skill-provenance-invalid-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  mkdirSync(join(root, 'sample'));
  const body = '# Use PowerDirector\n', index = join(root, 'provenance.json');
  writeFileSync(join(root, 'sample', 'SKILL.md'), body);
  const entry = { kind: 'history', sha256: createHash('sha256').update(body).digest('hex') };
  writeFileSync(index, JSON.stringify({ 'sample/SKILL.md': entry, '../outside.md': entry }));
  assert.equal(provenanceErrors(root, index).length, 2);
  assert.equal(skillMentions(root, index)['sample/SKILL.md'], 1);
});

test('profile files: preferences first, then the skill; profile/ is not a feature', () => {
  const files = profileFiles('pdr', 'qa-report').map(f => basename(f));
  assert.deepEqual(files, ['preferences.md', 'qa-report.md']);
  assert.ok(!listFeatures().some(f => f.endsWith('/profile')));
});

test('relocated desktop policies are available only to their product and platform', () => {
  for (const skill of ['ebug-creator', 'powerdirector-bug-verify']) {
    const pc = profileFiles('pdr', skill, 'pc').map(file => basename(file));
    const mobile = profileFiles('pdr', skill, 'android').map(file => basename(file));
    assert.ok(pc.includes(`${skill}.pc.md`));
    assert.ok(!mobile.includes(`${skill}.pc.md`));
    assert.ok(!profileFiles('phd', skill, 'pc').some(file => basename(file) === `${skill}.pc.md`));
  }
  assert.ok(profileFiles('myedit', 'ebug-creator').some(file => basename(file) === 'ebug-creator.md'));
});

test('an eCL product name leads to its product, platform and prefix', () => {
  const p = productByEcl('PowerDirector Mobile for Android');
  assert.equal(p?.id, 'pdr'); assert.equal(p?.platform, 'android'); assert.equal(p?.settings.short_prefix, 'PDR-A');
  assert.equal(productByEcl('No such product'), null);
});

test('a line naming one platform\'s tooling is counted; platform files are exempt by name', () => {
  assert.equal(platformLines('Use `waitfor` for every wait.\nRestart WDA with xcodebuild.\nPress by resource-id.\n').length, 2);
  assert.equal(platformLines('---\ndescription: adb and WDA\n---\nShared text.\n').length, 0);   // frontmatter is exempt
  assert.equal(platformLines('---\r\ndescription: adb and WDA\r\n---\r\nShared text.\r\n').length, 0);
});
