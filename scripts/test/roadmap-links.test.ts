// Which roadmap items a table is linked to by itself (lib/roadmap-links.ts › sureItems; user, 2026-12-22).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sureItems } from '../lib/roadmap-links.ts';

const rel = (version: string, gm: string, ...titles: string[]) => ({ platform: 'android', version, gm, items: titles.map(title => ({ category: 'Feature', title })) }) as any;
const P = 'AI Song Maker using Tune3 (Portrait)', L = 'AI Song Maker using Tune3 (Landscape)';

test('items that differ only in a bracket are one feature', () => {
  assert.deepEqual(sureItems('ai-song-maker', [], [rel('17.1.0', '2027-01-13', P, L, 'Song export')]), { version: '17.1.0', items: [P, L] });
});
test('the Jira tickets name the items', () => {
  assert.deepEqual(sureItems('other-name', [L], [rel('17.1.0', '2027-01-13', P, L)]), { version: '17.1.0', items: [L] });
});
test('anything unsure is left alone', () => {
  assert.equal(sureItems('ai-song-maker', [], [rel('17.1.0', '2027-01-13', P, 'Song Maker sharing')]), undefined);
  assert.equal(sureItems('ai-song-maker', [], [rel('17.1.0', '2027-01-13', P), rel('17.2.0', '2027-02-24', L)]), undefined);
  assert.equal(sureItems('song', [], [rel('17.1.0', '2027-01-13', P)]), undefined);
  assert.equal(sureItems('ai-photo-maker', [], [rel('17.1.0', '2027-01-13', P)]), undefined);
});
