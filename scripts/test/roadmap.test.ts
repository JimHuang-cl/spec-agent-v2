// The Kanban roadmap reader (lib/roadmap.ts): iOS and Android kept apart (user, 2026-12-03).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseRoadmap } from '../lib/roadmap.ts';

const csv = [
  'GM date,OS,Version,Pri.,Category,Description',
  '01/13/27,iOS,17.2,,,',
  ',,,,Feature,iOS item A',
  ',iOS,,,,',                       // an iOS block not scheduled yet
  ',,,,Feature,iOS backlog item',
  '02/24/27,And,17.2,,,',
  ',,,,Feature,Android item B',
  ',iOS,,,,',                       // the same block again, inside the Android release
  ',,,,Feature,iOS item under Android',
  '02/10/27,iOS,17.1,,,',
  ',,,,Feature,iOS item C',
  '07/28/27,iOS,17.1,,,',            // a placeholder row of the same version, no items
  '03/01/27,And,17.3,,,',
  ',iOS/Android,,,Feature,Both OS item',
  ',iOS,,,MX,iOS-only item',
  ',,,,,Pool',
  ',,,,Feature,Pool item',
].join('\n');

test('iOS blocks and items never land in an Android release', () => {
  const rels = parseRoadmap(csv, ['Pool']);
  const get = (p: string, v: string) => rels.find(r => r.platform === p && r.version === v)!;
  assert.deepEqual(get('android', '17.2.0').items.map(i => i.title), ['Android item B']);
  assert.deepEqual(get('ios', '17.2.0').items.map(i => i.title), ['iOS item A']);
  assert.deepEqual(get('android', '17.3.0').items.map(i => i.title), ['Both OS item']);
});

test('a version listed again with no items keeps its GM date', () => {
  const r = parseRoadmap(csv, ['Pool']).find(x => x.platform === 'ios' && x.version === '17.1.0')!;
  assert.equal(r.gm, '2027-02-10');
  assert.deepEqual(r.items.map(i => i.title), ['iOS item C']);
});

// A title the sheet rewrote is still found (user, 2026-12-09), but only when one item alone fits.
import { findItem } from '../lib/roadmap.ts';
const rel = (version: string, gm: string, ...titles: string[]) => ({ platform: 'android', version, gm, items: titles.map(title => ({ category: 'Feature', title })) });

test('an item the sheet renamed is followed', () => {
  const rels = [rel('20.20.0', '2027-01-13', 'Swipe Collage: support Custom & Cutout when adding image', 'Swipe Collage: support animated thumbnails'),
    rel('20.19.0', '2026-11-25', 'Swipe Collage: support Adjustment & Filter in canvas')];
  assert.equal(findItem('Swipe Collage supports Custom & Cutout', rels, '20.20.0')?.item.title, 'Swipe Collage: support Custom & Cutout when adding image');
});

test('a renamed item is not guessed when two items fit, nor from two shared words', () => {
  const rels = [rel('20.19.0', '2027-04-14', 'Batch editing: AI enhance, crop & rotate, adjustments', 'Batch Editing: AI Enhance, Crop/Rotate, Adjustments, Text, Filter, Backgound, Stickers')];
  assert.equal(findItem('Batch Editing Phase 1: AI enhance, crop & rotate, adjustments', rels, ''), null);
  assert.equal(findItem('Swipe Collage supports video', [rel('20.23.0', '2027-05-12', 'Swipe Collage: support animated thumbnails')], ''), null);
});
