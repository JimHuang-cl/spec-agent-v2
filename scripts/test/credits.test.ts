import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { creditNeed, creditWarning, lastCheck, packsFor, recordCheck } from '../lib/credits.ts';

const row = (ID: string, Segment: string, Needs = 'credits', Result = 'Not run') => ({ ID, Segment, Needs, Result });

test('the need counts open credit rows: own figure, else the segment once, else the default', () => {
  const rows = [row('A', 's1'), row('B', 's1', 'credits c2pa-tool'), row('C', 's2'), row('D', 's2', '', 'Not run'), row('E', 's3', 'credits', 'Pass'), row('F', 's2', 'credits', 'Inconclusive')];
  assert.deepEqual(creditNeed(rows, { s1: 100, s3: 999, F: 366 }), { rows: 4, spend: 516, need: 645, guessed: ['C'] });
  assert.equal(creditNeed(rows, { default: 10 }, 's1').spend, 20);
  assert.equal(creditNeed(rows, { D: 7, default: 0 }, 's2').spend, 7);
  assert.equal(creditNeed([row('A', 's1', 'credits', 'Pass')]).need, 0);
});

test('packs: none when the balance covers the need, else enough to reach it', () => {
  assert.equal(packsFor(500, 500, 2000), 0); assert.equal(packsFor(499, 500, 2000), 1);
  assert.equal(packsFor(0, 2000, 2000), 1); assert.equal(packsFor(0, 2001, 2000), 2);
});

test('a run is warned about until a check says the balance is enough', () => {
  const dir = mkdtempSync(join(tmpdir(), 'credits-'));
  const start = (d: string) => writeFileSync(join(dir, 'run-state.md'), `# Run state\n\nStarted: ${d}\n`);
  writeFileSync(join(dir, 'results.csv'), 'ID,Segment,Needs,Result\nA,s1,credits,Not run\n');
  start('2026-12-22T01:00:00Z'); assert.equal(creditWarning(dir), null);      // a run already under way is left alone
  start('2026-12-23T01:00:00Z'); assert.match(creditWarning(dir)!, /NOT CHECKED.*about 63/);
  recordCheck(dir, 10, 63); assert.match(creditWarning(dir)!, /SHORT \(10 of 63/);
  recordCheck(dir, 2010, 63); assert.equal(creditWarning(dir), null); assert.equal(lastCheck(dir)!.balance, 2010);
});
