// The Regression (AT) tab's Jenkins reader (lib/at-results.ts) against a stand-in Jenkins and ReportPortal: an Allure
// build, a ReportPortal launch linked from the build description, and a plain JUnit report.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { folderShare, pytestTally, readAllureTests, readJenkins } from '../lib/at-results.ts';

test('AT results: Allure, ReportPortal and JUnit builds are counted and linked to their report', async () => {
  const seen: string[] = [];
  const server = createServer((req, res) => {
    const p = (req.url ?? '').split('?')[0], B = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    seen.push(`${p} ${(req.headers.authorization ?? '-').split(' ')[0]}`);
    const routes: Record<string, unknown> = {
      '/job/a/api/json': { builds: [{ number: 44, building: true, result: null }, { number: 43, result: 'ABORTED' }, { number: 42, result: 'UNSTABLE' }] },
      '/job/a/42/api/json': { number: 42, url: `${B}/job/a/42/`, result: 'UNSTABLE', timestamp: 0, actions: [{ urlName: 'allure' }] },
      '/job/a/42/allure/widgets/summary.json': { statistic: { failed: 3, broken: 2, skipped: 1, passed: 40, unknown: 1, total: 47 } },
      '/job/rp/api/json': { builds: [{ number: 7, result: 'SUCCESS' }] },
      '/job/rp/7/api/json': { number: 7, url: `${B}/job/rp/7/`, result: 'SUCCESS', timestamp: 0, description: `<a href="${B}/ui/#qa/launches/all/77">RP</a>`, actions: [] },
      '/api/v1/qa/launch/77': { id: 77, statistics: { executions: { total: 20, passed: 16, failed: 1, skipped: 1 } } },
      '/job/j/api/json': { builds: [{ number: 4, result: 'NOT_BUILT' }, { number: 3, result: 'FAILURE' }] },
      '/job/j/3/api/json': { number: 3, url: `${B}/job/j/3/`, result: 'FAILURE', timestamp: 0, actions: [] },
      '/job/aborted/api/json': { builds: [{ number: 9, result: 'ABORTED' }] },
      '/job/j/3/testReport/api/json': { totalCount: 10, failCount: 2, skipCount: 1 },
    };
    if (p.endsWith('/consoleText')) { res.end('nothing linked'); return; }
    if (!(p in routes)) { res.writeHead(404); res.end('{}'); return; }
    res.writeHead(200, { 'content-type': 'application/json' }); res.end(JSON.stringify(routes[p]));
  });
  await new Promise<void>(ok => server.listen(0, '127.0.0.1', ok));
  const B = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  process.env.JENKINS_USER = 'u'; process.env.JENKINS_TOKEN = 't'; process.env.RP_TOKEN = 'r';
  try {
    const a = await readJenkins({ jenkins: `${B}/job/a` });
    assert.deepEqual([a.kind, a.total, a.pass, a.fail, a.blocked, a.skip, a.report], ['allure', 47, 40, 3, 3, 1, `${B}/job/a/42/allure/`]);
    const rp = await readJenkins({ jenkins: `${B}/job/rp` });
    assert.deepEqual([rp.kind, rp.total, rp.pass, rp.fail, rp.blocked, rp.skip, rp.report], ['reportportal', 20, 16, 1, 2, 1, `${B}/ui/#qa/launches/all/77`]);
    const j = await readJenkins({ jenkins: `${B}/job/j` });
    assert.deepEqual([j.kind, j.total, j.pass, j.fail, j.blocked, j.skip, j.build], ['junit', 10, 7, 2, null, 1, 3]);
    await assert.rejects(readJenkins({ jenkins: `${B}/job/none` }), /not a Jenkins job/);
    await assert.rejects(readJenkins({ jenkins: `${B}/job/aborted` }), /No finished build/);
    // Jenkins gets the Jenkins sign-in, ReportPortal its own token
    assert.ok(seen.includes('/job/a/42/api/json Basic') && seen.includes('/api/v1/qa/launch/77 Bearer'));
  } finally { server.close(); }
});

test('AT results: an Allure report gives each suite, its sub-suites as folders and a table\'s own stories (2026-12-18)', async () => {
  const leaf = (uid: string, name: string, status: string) => ({ uid, name, status, time: { duration: 5 } });
  const server = createServer((req, res) => {
    const p = (req.url ?? '').split('?')[0], B = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    const routes: Record<string, unknown> = {
      // the build lists no Allure action, and its console holds a pytest summary of a part of the run
      '/job/al/api/json': { builds: [{ number: 9, building: true, result: null }, { number: 8, result: 'UNSTABLE' }] },
      '/job/al/8/api/json': { number: 8, url: `${B}/job/al/8/`, result: 'UNSTABLE', timestamp: 0, actions: [{ parameters: [{ name: 'data', value: '{"build":{"build":"App: 20.19.5.v202612081552"}}' }] }, {}] },
      '/job/al/8/allure/widgets/summary.json': { statistic: { failed: 2, broken: 1, skipped: 1, passed: 4, unknown: 0, total: 8 } },
      '/job/al/8/allure/data/suites.json': { children: [
        { name: 'Suite GAI', uid: 'S1', children: [
          { name: 'G01', uid: 'F1', children: [leaf('t1', 'Old check [UUID: 1-2]', 'passed'), leaf('t2', 'Open panel', 'failed'), leaf('t3', 'Close panel', 'skipped')] },
          { name: 'G02', uid: 'F2', children: [leaf('t4', 'Only', 'passed')] }] },
        { name: 'Suite Editor', uid: 'S2', children: [{ name: '06', uid: 'F3', children: [leaf('t5', 'A', 'passed'), leaf('t6', 'B', 'broken'), leaf('t7', 'C', 'failed')] }] },
        { name: 'TestInit', uid: 'S3', children: [leaf('t8', 'init', 'passed')] }] },
      '/job/al/8/allure/data/behaviors.json': { children: [{ name: 'Feature', children: [
        { name: 'Theirs', children: [leaf('t1', '', 'passed')] }, { name: 'Mine', children: [leaf('t2', '', 'failed'), leaf('t3', '', 'skipped')] }] }] },
      '/job/al/8/allure/data/test-cases/t2.json': { fullName: 'pkg.Test_G01#test_G01_mine_open_panel', statusMessage: 'AssertionError: Panel is not shown, see DRA262612P0001\nassert False',
        extra: { history: { items: [{ status: 'passed' }, { status: 'broken' }] } } },
      '/job/al/8/allure/data/test-cases/t3.json': { fullName: '.Test_G01#test_G01_mine_close_panel' },
    };
    if (p.endsWith('/consoleText')) { res.end('= 1 failed, 1 passed in 3.00s ='); return; }
    if (!(p in routes)) { res.writeHead(404); res.end('{}'); return; }
    res.writeHead(200, { 'content-type': 'application/json' }); res.end(JSON.stringify(routes[p]));
  });
  await new Promise<void>(ok => server.listen(0, '127.0.0.1', ok));
  const B = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  try {
    // with no source named the report is found all the same (not the console's summary), and the version is read
    const all = await readJenkins({ jenkins: `${B}/job/al` });
    assert.deepEqual([all.kind, all.build, all.version, all.total, all.pass, all.fail, all.blocked, all.skip, all.report], ['allure', 8, '20.19.5', 8, 4, 2, 1, 1, `${B}/job/al/8/allure/`]);
    assert.deepEqual(Object.keys(all.folders ?? {}), ['G01', 'G02', '06']);
    // one Allure suite of it: its own tests, its sub-suites, its node in the report
    const g = await readJenkins({ jenkins: `${B}/job/al`, source: 'allure', allure_suite: 'Suite GAI' });
    assert.deepEqual([g.total, g.pass, g.fail, g.blocked, g.skip, g.report], [4, 2, 1, 0, 1, `${B}/job/al/8/allure/#suites/S1`]);
    assert.deepEqual(Object.keys(g.folders!), ['G01', 'G02']);
    assert.deepEqual(g.folders!.G01.stories, { Theirs: { total: 1, pass: 1, fail: 0, skip: 0, blocked: 0 }, Mine: { total: 2, pass: 0, fail: 1, skip: 1, blocked: 0 } });
    const e = await readJenkins({ jenkins: `${B}/job/al`, source: 'allure', allure_suite: 'Suite Editor' });
    assert.deepEqual([e.total, e.pass, e.fail, e.blocked, e.skip], [3, 1, 1, 1, 0]);
    await assert.rejects(readJenkins({ jenkins: `${B}/job/al`, source: 'allure', allure_suite: 'Nope' }), /no suite "Nope"/);
    // a table in a sub-suite it shares: its own stories only; in one of its own: the whole of it; not there yet: null
    const mine = folderShare(g.folders!.G01, ['Mine', 'Not merged yet'])!;
    assert.deepEqual([mine.tally.total, mine.tally.pass, mine.tally.fail, mine.tally.skip, mine.stories], [2, 0, 1, 1, ['Mine']]);
    assert.equal(folderShare(g.folders!.G01, ['Mine', 'Theirs'])!.stories, undefined);
    assert.equal(folderShare(g.folders!.G01, ['Elsewhere']), null);
    assert.equal(folderShare({ id: 5, total: 9, pass: 9, fail: 0, skip: 0 }, ['Mine'])!.tally.total, 9);
    // its tests one by one: class and method, title, story, message, eBug code and history
    const t = await readAllureTests(g, 'G01', ['Mine']);
    assert.deepEqual(t.items.map(x => [x.c, x.n, x.d, x.st, x.s, x.h ?? '', x.msg ?? '', (x.bugs ?? []).join()]), [
      ['Test_G01', 'test_G01_mine_open_panel', 'Open panel', 'Mine', 'F', 'PB', 'AssertionError: Panel is not shown, see DRA262612P0001', 'DRA262612P0001'],
      ['Test_G01', 'test_G01_mine_close_panel', 'Close panel', 'Mine', 'S', '', '', '']]);
    assert.equal(t.launch, 8);
    assert.deepEqual((await readAllureTests(g, 'G01', undefined)).items.map(x => x.d), ['Old check', 'Open panel', 'Close panel']);
  } finally { server.close(); }
});

test('AT results: the pytest summary of the largest run in a console is counted', () => {
  const text = 'stuff\n= 383 failed, 2912 passed, 2283 skipped, 4 deselected, 1 xfailed, 744 warnings, 2 errors in 32760.12s (9:06:00) =\nmore\n============= 2 failed, 2 passed, 7 warnings in 185.40s (0:03:05) =============\n';
  assert.deepEqual(pytestTally(text), { total: 5581, pass: 2912, fail: 383, blocked: 2, skip: 2284 });
  assert.equal(pytestTally('no summary here'), null);
});
