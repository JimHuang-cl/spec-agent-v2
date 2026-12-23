// The Cases page's server refuses a Save from a page older than the table (scripts/review.ts), tried on a copy of the
// scripts with a table of its own: review.ts finds the library beside its own folder, so nothing here is written to.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const repo = join(import.meta.dirname, '..', '..');
const COLS = ['ID', 'Section', 'Precondition', 'Action', 'Expected Result', 'Priority', 'Spec Ref', 'Notes'];

test('Save: a page older than the table is refused, and nothing is written', async () => {
  const root = mkdtempSync(join(tmpdir(), 'review-save-')), dir = join(root, 'library', 'zz', 'demo', 'android');
  cpSync(join(repo, 'scripts'), join(root, 'scripts'), { recursive: true }); cpSync(join(repo, 'templates'), join(root, 'templates'), { recursive: true });
  cpSync(join(repo, 'package.json'), join(root, 'package.json')); symlinkSync(join(repo, 'node_modules'), join(root, 'node_modules'), process.platform === 'win32' ? 'junction' : 'dir');
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'cases.csv'), [COLS, ['TC-001', 'S', 'App open', 'Tap', 'Opens', 'P1', 'PM', '']].map(r => r.join(',')).join('\n') + '\n');
  writeFileSync(join(dir, 'manifest.json'), JSON.stringify({ feature: 'zz/demo', platform: 'android', title: 'Demo', version: 1, approved_at: '2026-12-01T00:00:00Z', draft: 'd1', spec_files: [], spec_set_sha256: 'x', cases: 1, history: [] }));
  const port = 4600 + Math.floor(Math.random() * 300);
  // no hub named: a Save here sends nothing anywhere
  const proc = spawn(process.execPath, [join(root, 'scripts', 'review.ts'), 'zz/demo', 'android', '--port', String(port)], { stdio: ['ignore', 'pipe', 'inherit'], env: { ...process.env, SPEC_AGENT_V2_HUB_FILE: join(root, 'no-hub.json') } });
  try {
    const at = await new Promise<string>((ok, no) => { let out = ''; proc.stdout.on('data', b => { out += b; const m = out.match(/http:\/\/127\.0\.0\.1:\d+/); if (m) ok(m[0]); }); proc.on('exit', () => no(new Error('review.ts ended'))); });
    const d = await (await fetch(`${at}/data.json`)).json() as any;
    assert.equal(d.version, 1); assert.match(d.src, /^[0-9a-f]{16}$/);
    const rows = [{ ...Object.fromEntries(COLS.map(c => [c, d.rows[0][c] ?? ''])), Action: 'Tap twice' }];
    const save = async (base?: object) => { const r = await fetch(`${at}/save`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ rows, decisions: [], summary: '', notes: [], ...(base ? { base } : {}) }) }); return { status: r.status, ...(await r.json() as any) }; };
    const before = readFileSync(join(dir, 'cases.csv'), 'utf8');
    // the approved version moved on since the page was opened
    let r = await save({ version: 0, src: d.src });
    assert.deepEqual([r.status, r.stale, r.rows_changed, r.version], [409, true, false, 1]);
    // the rows on disk are not the ones the edits were started on
    writeFileSync(join(dir, 'cases.csv'), before + 'TC-002,S,App open,Swipe,Moves,P2,PM,\n');
    r = await save({ version: 1, src: d.src });
    assert.deepEqual([r.status, r.stale, r.rows_changed], [409, true, true]);
    assert.match(readFileSync(join(dir, 'cases.csv'), 'utf8'), /TC-002/, 'the newer rows are still there');
    assert.equal(JSON.parse(readFileSync(join(dir, 'manifest.json'), 'utf8')).version, 1);
    // a page built from what is on disk saves, and is told what it is now built from
    const now = await (await fetch(`${at}/data.json`)).json() as any;
    r = await save({ version: 1, src: now.src });
    assert.deepEqual([r.status, r.version], [200, 2]); assert.notEqual(r.src, now.src);
    assert.match(readFileSync(join(dir, 'cases.csv'), 'utf8'), /Tap twice/);
    // the same page saves again from what its Save answered; with what it had before, it is refused
    assert.equal((await save({ version: 1, src: now.src })).status, 409);
    assert.equal((await save({ version: 2, src: r.src })).status, 200);
  } finally { proc.kill(); rmSync(root, { recursive: true, force: true }); }
});
