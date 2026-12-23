// The supervisor that keeps a pages server running across changes to its own code (lib/supervise.ts).
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import { test } from 'node:test';
import { RESTART, importClosure, supervise } from '../lib/supervise.ts';

const scripts = join(import.meta.dirname, '..');

test('importClosure: a script and everything it imports, however the import is written', () => {
  const dir = mkdtempSync(join(tmpdir(), 'supervise-closure-'));
  mkdirSync(join(dir, 'lib'));
  writeFileSync(join(dir, 'main.ts'), `import { a } from './lib/a.ts';\nimport {\n  b,\n} from "./lib/b.ts";\nimport './lib/side.ts';\nconst c = await import('./lib/c.ts');\nimport { x } from 'node:fs';\n`);
  writeFileSync(join(dir, 'lib', 'a.ts'), `export { d } from './d.ts';\nimport { main } from '../main.ts';\n`);   // a cycle ends
  for (const f of ['b', 'c', 'd', 'side', 'unused']) writeFileSync(join(dir, 'lib', `${f}.ts`), 'export {};\n');
  assert.deepEqual([...importClosure(join(dir, 'main.ts'))].map(f => relative(dir, f).replaceAll('\\', '/')).sort(), ['lib/a.ts', 'lib/b.ts', 'lib/c.ts', 'lib/d.ts', 'lib/side.ts', 'main.ts']);
  rmSync(dir, { recursive: true });
});

test('the pages server restarts for every lib file it holds, and only those', () => {
  const own = new Set([...importClosure(join(scripts, 'pages.ts'))].map(f => relative(scripts, f).replaceAll('\\', '/')));
  // what it imports by name, and what those import in turn
  for (const f of ['pages.ts', 'lib/boards.ts', 'lib/hub.ts', 'lib/quality.ts', 'lib/summary.ts', 'lib/known-bugs.ts', 'lib/supervise.ts', 'lib/csv.ts']) assert.ok(own.has(f), `${f} is held in memory by the server`);
  // each page is its own process, started again on its next visit; templates are read on every view
  for (const f of ['review.ts', 'results-page.ts', 'plan-page.ts', 'boards-page.tpl']) assert.ok(!own.has(f), `${f} needs no restart of the server`);
});

// a stand-in server: what it does at each start is read from a file, one word per start
const fake = (dir: string, plan: string[]) => {
  writeFileSync(join(dir, 'plan.txt'), plan.join('\n'));
  writeFileSync(join(dir, 'server.mjs'), `
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
const plan = readFileSync(${JSON.stringify(join(dir, 'plan.txt'))}, 'utf8').split('\\n'), [step, ...rest] = plan;
writeFileSync(${JSON.stringify(join(dir, 'plan.txt'))}, rest.join('\\n'));
const carry = JSON.parse(process.env.SPEC_AGENT_V2_CARRY ?? '{}');
appendFileSync(${JSON.stringify(join(dir, 'log.txt'))}, step + ' ' + process.env.SPEC_AGENT_V2_SUPERVISED + ' ' + JSON.stringify(carry) + '\\n');
if (step === 'broken') process.exit(1);
process.send({ spec_agent_v2: 'serving', carry: { port: 4999, n: (carry.n ?? 0) + 1 } });
setTimeout(() => process.exit(step === 'restart' ? ${RESTART} : step === 'crash' ? 3 : 0), 50);
`);
  return join(dir, 'server.mjs');
};
const run = (plan: string[], extra: Partial<Parameters<typeof supervise>[0]> = {}) => new Promise<{ code: number; log: string[]; said: string[] }>(done => {
  const dir = mkdtempSync(join(tmpdir(), 'supervise-')), said: string[] = [];
  supervise({ args: [fake(dir, plan)], say: l => said.push(l), retryMs: 80, ...extra,
    exit: code => { const log = readFileSync(join(dir, 'log.txt'), 'utf8').trim().split('\n'); rmSync(dir, { recursive: true }); done({ code, log, said }); } });
});

test('supervise: a server that ends for new code is started again with what it handed over', async () => {
  const r = await run(['restart', 'restart', 'done']);
  assert.equal(r.code, 0);
  assert.deepEqual(r.log, ['restart 1 {}', 'restart 1 {"port":4999,"n":1}', 'done 1 {"port":4999,"n":2}']);
  assert.equal(r.said.filter(l => /starting again with the new code/.test(l)).length, 2);
});

test('supervise: new code that does not start is tried again, said once, after onFail', async () => {
  let pulls = 0;
  const r = await run(['restart', 'broken', 'broken', 'done'], { onFail: () => { pulls++; } });
  assert.equal(r.code, 0);
  assert.deepEqual(r.log.map(l => l.split(' ')[0]), ['restart', 'broken', 'broken', 'done']);
  assert.equal(r.log.at(-1), 'done 1 {"port":4999,"n":1}', 'what was handed over is kept across the failed starts');
  assert.equal(pulls, 2);
  assert.equal(r.said.filter(l => /did not start/.test(l)).length, 1);
});

test('supervise: a first start that fails is final, with its exit code', async () => {
  const r = await run(['broken', 'done']);
  assert.equal(r.code, 1);
  assert.deepEqual(r.log.map(l => l.split(' ')[0]), ['broken']);
});

test('the Dashboard template holds every marker the server fills, and the live pieces it calls', () => {
  const tpl0 = readFileSync(join(scripts, 'boards-page.tpl'), 'utf8'), tpl = tpl0, server = readFileSync(join(scripts, 'pages.ts'), 'utf8');
  for (const m of ['/*__LIVE_JS__*/', '__LIVE__', '__DATA__', '__NOTE__', '/*__BAR_CSS__*/']) for (const tpl of [tpl0, readFileSync(join(scripts, 'at-page.tpl'), 'utf8')]) {
    assert.equal(tpl.split(m).length - 1, 1, `${m} is in the template once`);
    assert.ok(server.includes(`'${m}'`), `${m} is filled by pages.ts`);
  }
  // the two shared pieces are defined once, in pages.ts, and used by the tab bar and the Dashboard
  for (const f of ['cbKeep', 'cbLive', 'cbFresh']) { assert.ok(tpl.includes(`${f}(`), `the Dashboard calls ${f}`); assert.equal(server.split(`const ${f}=`).length - 1, 1); }
});
