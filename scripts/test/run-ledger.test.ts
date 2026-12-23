import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { syncTokens } from '../lib/run-ledger.ts';

const msg = (id: string, input = 1) => ({ id, ts: '2000-01-01T00:00:00Z', t: 0, model: 'm', input, cacheWrite: 0, cacheRead: 0, output: 0 });
const line = (id: string) => JSON.stringify({ id, ts: '2000-01-01T00:00:00Z', model: 'm', input: 1, cacheWrite: 0, cacheRead: 0, output: 0 });

test('a ledger keeps to the current rule: local lines the run no longer owns go, other computers\' lines stay', () => {
  const file = join(mkdtempSync(join(tmpdir(), 'ledger-')), 'tokens.jsonl');
  // own: this run's session; other: a session an earlier rule gave it; remote: another computer's line
  writeFileSync(file, [line('own'), line('other'), line('remote')].join('\n') + '\n');
  const known = new Set(['own', 'other', 'new']);
  const out = syncTokens(file, [msg('new')], { known, mine: [msg('own'), msg('new')] });
  assert.deepEqual(out.map(m => m.id).sort(), ['new', 'own', 'remote']);
  assert.deepEqual(readFileSync(file, 'utf8').trim().split('\n').map(l => JSON.parse(l).id).sort(), ['new', 'own', 'remote']);
  // without prune nothing is removed (append only)
  writeFileSync(file, line('other') + '\n');
  assert.deepEqual(syncTokens(file, []).map(m => m.id), ['other']);
});
