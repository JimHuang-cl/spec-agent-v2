// Customer-support readings (lib/cs.ts; user, 2026-12-21): what the Released versions tab shows of the weekly
// support reports and the suggestion sheet.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { checkCs, csKeys, csPlatforms, csView, isoWeek, nextWeek, parseSuggestions, readCorrections, reportDue, saveCs, setCorrection, type CsConfig, type ReportConfig } from '../lib/cs.ts';
import { LIBRARY, PLATFORMS } from '../lib/library.ts';

// The tests bring their own report settings and name no product: readings are filed under whichever product folder the
// library has first (a reading needs one), in a temporary folder.
const REPORT: ReportConfig = { id: 'test-weekly', subject: 'Weekly Report', platforms: ['android', 'ios'], unit: 'tickets' };
const WIDE: ReportConfig = { id: 'wide-weekly', subject: 'Wide Report', platforms: ['pc', 'mac'], unit: 'inquiries', scope: { en: 'all environments', zh: '所有環境' } };
const CONFIG: CsConfig = { reports: [REPORT, WIDE], suggestions: null };
const PRODUCT = readdirSync(LIBRARY).filter(d => existsSync(join(LIBRARY, d, 'product.json'))).sort()[0];
const NOW = new Date('2026-12-21T04:00:00Z'), T = (en: string) => ({ en, zh: en });
const item = (key: string, over: Record<string, unknown> = {}) => ({ key, title: T(key), platform: 'android', versions: [], flagged: false, category: 'issue', counts: {}, ...over });
const draft = (week: string, items: unknown[], over: Record<string, unknown> = {}) => ({ week, period: { from: '2026-12-06', to: '2026-12-12' }, source: `Weekly Report ${week}`, items, ...over });
const dir = () => mkdtempSync(join(tmpdir(), 'cs-test-'));
const save = (d: string, week: string, items: unknown[], over = {}, report = REPORT) => saveCs(PRODUCT, checkCs(draft(week, items, over), 'test', report, NOW), d);
const view = (d: string, platform = 'android', now = NOW) => csView(PRODUCT, platform, { dir: d, now: now.getTime(), fixes: {}, config: CONFIG })!;

test('an ISO week in Taipei; the next report is due by its own last period, not by the calendar', () => {
  assert.equal(isoWeek(Date.parse('2026-12-07T00:00:00+08:00')), '2026W50');
  assert.equal(isoWeek(Date.parse('2026-12-13T23:00:00+08:00')), '2026W50');
  assert.equal(isoWeek(Date.parse('2027-01-01T12:00:00+08:00')), '2026W53');
  assert.deepEqual(['2026W50', '2026W52', '2026W53', '2025W52'].map(nextWeek), ['2026W51', '2026W53', '2027W01', '2026W01']);
  const last = { week: '2026W49', period: { from: '2026-12-05', to: '2026-12-11' } };
  // its next week ends 12-18; with six days' grace it is due from 12-25
  assert.deepEqual(reportDue(last, Date.parse('2026-12-24T23:00:00+08:00')), { due: false, next_week: '2026W50', due_from: '2026-12-25' });
  assert.equal(reportDue(last, Date.parse('2026-12-25T00:30:00+08:00')).due, true);
  assert.deepEqual(reportDue(null, NOW.getTime()), { due: true, next_week: null, due_from: null });
});

test('a draft names every problem at once and keeps customers\' details out', () => {
  assert.throws(() => checkCs(draft('WK50', [item('Bad Key', { platform: 'pc', versions: ['sixteen'], flagged: 'yes', category: 'bug', counts: { tickets: 3 } }),
    item('mail', { title: T('Refund for someone@example.com') }), item('ticket', { title: T('x'), summary: T('See CS003218601') })]), '', REPORT, NOW),
    (e: Error) => ['week must be', '--by is missing', 'items[0].key', 'items[0].platform', 'holds "sixteen"', 'items[0].flagged', 'items[0].category', 'counts.tickets is not a count',
      'items[1].title holds an e-mail address', 'items[2].summary holds an e-mail address or a support ticket number'].every(s => e.message.includes(s)));
  assert.throws(() => checkCs(draft('2026W50', [item('a'), item('a')]), 'test', REPORT, NOW), /repeats "a"/);
  assert.throws(() => checkCs(draft('2026W50', [item('a', { relation: 'introduced' })]), 'test', REPORT, NOW), /relation needs a version/);
});

test('an issue is listed under the version the report names, never under the newest by date', () => {
  const d = dir();
  save(d, '2026W50', [item('export-stops', { versions: ['16.9.0'], relation: 'introduced', flagged: true, counts: { cs: 8, store: 2 }, said: 'new' }),
    item('paid-status-lost', { versions: ['16.9.0'], counts: { cs: 3 }, before: { cs: 6 } }),
    item('subscription-complaints', { category: 'purchase', counts: { store: 9 } })]);
  const v = view(d);
  assert.deepEqual(v.versions.map(x => [x.version, x.critical, x.issues.map(i => `${i.key}:${i.level}:${i.trend}`)]), [['16.9.0', 1, ['export-stops:critical:new', 'paid-status-lost:watch:improving']]]);
  assert.deepEqual(v.versions[0].issues[0].counts, { cs: 8, store: 2 });   // tickets and reviews stay apart
  assert.deepEqual(v.concerns.map(i => i.key), ['subscription-complaints']);
  assert.equal(v.incidents.length, 0);
});

test('an incident with no version is raised above the ranking', () => {
  const d = dir();
  save(d, '2026W50', [item('ai-job-stuck', { flagged: true, counts: { cs: 6 }, cs_status: 'Urgent: RD' }), item('restore-purchase', { category: 'purchase', counts: { cs: 9 } })]);
  const v = view(d);
  assert.deepEqual(v.incidents.map(i => i.key), ['ai-job-stuck']);
  assert.deepEqual(v.concerns.map(i => i.key), ['restore-purchase', 'ai-job-stuck']);
  assert.equal(v.versions.length, 0);
});

test('how an issue moves: from the reading before, unless the report says', () => {
  const d = dir();
  save(d, '2026W49', [item('a', { counts: { cs: 6 } }), item('b', { counts: { cs: 2 } }), item('c', { counts: { cs: 4 } }), item('gone', { flagged: true, counts: { cs: 5 } }), item('done', { flagged: true, said: 'resolved' }), item('quiet', { counts: { cs: 1 } })],
    { period: { from: '2026-11-29', to: '2026-12-05' } });
  save(d, '2026W50', [item('a', { counts: { cs: 3 } }), item('b', { counts: { cs: 5 } }), item('c', { counts: { cs: 4 } }), item('fresh', { counts: { cs: 1 } }), item('said', { counts: { cs: 9 }, said: 'improving' })]);
  const trend = Object.fromEntries(view(d).concerns.map(i => [i.key, i.trend]));
  // a flagged issue the newest report no longer mentions awaits an update; one said resolved, or never flagged, drops out
  assert.deepEqual(trend, { said: 'improving', b: 'worsening', c: 'ongoing', a: 'improving', fresh: 'new', gone: 'awaiting' });
  const a = view(d).concerns.find(i => i.key === 'a')!;
  assert.deepEqual(a.history, [{ week: '2026W49', cs: 6 }, { week: '2026W50', cs: 3 }]);
  assert.equal(a.first_week, '2026W49');
  assert.deepEqual(csKeys(PRODUCT, REPORT.id, d).map(k => k.key).sort(), ['a', 'b', 'c', 'done', 'fresh', 'gone', 'quiet', 'said']);
});

test('the first reading of a report says no trend it cannot know', () => {
  const d = dir(); save(d, '2026W50', [item('a', { counts: { cs: 3 } })]);
  assert.equal(view(d).concerns[0].trend, null);
});

test('a combined item is shown once per platform with that platform\'s own count, another platform\'s item not at all', () => {
  const d = dir();
  save(d, '2026W50', [item('ai-credits', { platform: 'all', counts: { cs: 60 }, split: { android: 43, ios: 17 } }), item('audio-import', { platform: 'ios', versions: ['16.7.5'], flagged: true, counts: { cs: 23, store: 3 }, ebugs: ['DRI261889P0001'], fix: { with_users: false } })],
    { totals: [{ platform: 'all', cs: 218 }, { platform: 'android', cs: 110, store: 88 }, { platform: 'ios', cs: 98, store: 15 }] });
  const and = view(d), ios = view(d, 'ios');
  assert.deepEqual(and.concerns.map(i => [i.key, i.combined, i.own]), [['ai-credits', true, 43]]);
  assert.equal(and.versions.length, 0);
  assert.deepEqual(ios.concerns.map(i => i.own), [17]);
  assert.deepEqual(ios.versions.map(x => [x.version, x.issues[0].fix, x.issues[0].ebugs]), [['16.7.5', { with_users: false }, ['DRI261889P0001']]]);
  assert.deepEqual(and.reports[0].latest!.totals.map(t => t.platform), ['all', 'android']);
  assert.deepEqual(view(d, 'pc').reports.map(r => r.id), ['wide-weekly']);
});

test('reading the same report again replaces its week; a week never read stays missing', () => {
  const d = dir();
  save(d, '2026W48', [item('a', { counts: { cs: 1 } })], { period: { from: '2026-11-22', to: '2026-11-28' } });
  assert.deepEqual([view(d).reports[0].stale, view(d).reports[0].next_week], [true, '2026W49']);   // 11-28 was three weeks ago
  save(d, '2026W50', [item('a', { counts: { cs: 8 } })]);
  const all = save(d, '2026W50', [item('a', { counts: { cs: 9 } })]);
  assert.deepEqual(all.map(r => r.week), ['2026W50', '2026W48']);
  const v = view(d);
  assert.equal(v.reports[0].stale, false);
  assert.deepEqual(v.reports[0].weeks, ['2026W50', '2026W48']);   // 2026W49 was never read: missing, not zero
  assert.deepEqual(v.concerns[0].history, [{ week: '2026W48', cs: 1 }, { week: '2026W50', cs: 9 }]);
});

test('the suggestion sheet: columns by header, only the newest in-order run of weeks', () => {
  const head = ['Suggestions', 'Before 2025', "25'WK01", 'WK02', 'WK51', 'WK52', 'WK01', 'WK02', 'WK50', 'WK49', 'WK03', 'WK04', 'WK06', 'Cumulative', 'eBug Code', 'Competitor\n(A, B)', 'Status', 'Est. release time'];
  const csv = [head.map(h => `"${h}"`).join(','), 'Support 8K,5,1,,,,,,7,7,,2,1,16,VDE250101-0001,X,In Plan,Jun. 2027', ',,,,,,,,,,,,,,,,,', '"Bring back, please",,,,,,,,,,3,,,3,,,,'].join('\n');
  const p = parseSuggestions(csv);
  // WK49 and WK50 sit out of order after the new year's WK02: the run stops there; WK05 has no column and stays missing
  assert.deepEqual(p.weeks, ['2026W03', '2026W04', '2026W06']);
  assert.deepEqual(p.rows, [{ title: 'Support 8K', cumulative: 16, weeks: { '2026W04': 2, '2026W06': 1 }, ebug: 'VDE250101-0001', status: 'In Plan', est: 'Jun. 2027' },
    { title: 'Bring back, please', cumulative: 3, weeks: { '2026W03': 3 } }]);
  const over = parseSuggestions(["Feature,25'WK52,WK53,WK01,WK02,Cumulative", 'A,1,2,3,4,10'].join('\n'));
  assert.deepEqual(over.rows[0].weeks, { '2025W52': 1, '2025W53': 2, '2026W01': 3, '2026W02': 4 });
  assert.throws(() => parseSuggestions('Feature,WK01\nA,1'), /Cumulative/);
});

test('a person\'s correction stands over the report in every week, and can be taken back', () => {
  const d = dir(), file = join(d, 'fixes.json');
  save(d, '2026W49', [item('crash', { counts: { store: 2 } })], { period: { from: '2026-11-29', to: '2026-12-05' } });
  save(d, '2026W50', [item('crash', { counts: { store: 3 } }), item('export-stops', { versions: ['16.9.0'], relation: 'introduced', flagged: true, counts: { cs: 8 } })]);
  const fix = (key: string, change: { version?: string; category?: string }) => setCorrection(PRODUCT, REPORT.id, key, change, 'QA', { file, dir: d, now: NOW, config: CONFIG });
  const seen = () => csView(PRODUCT, 'android', { dir: d, now: NOW.getTime(), fixes: readCorrections(PRODUCT, file), config: CONFIG })!;
  fix('crash', { version: '16.9.0', category: 'service' });
  let v = seen();
  assert.deepEqual(v.versions[0].issues.map(i => [i.key, i.category, i.trend, i.corrected]), [['export-stops', 'issue', 'new', undefined], ['crash', 'service', 'worsening', { versions: [], category: 'issue', by: 'QA' }]]);
  assert.equal(v.concerns.length, 0);
  fix('export-stops', { version: 'none' });
  v = seen();
  assert.deepEqual(v.incidents.map(i => [i.key, i.relation, i.corrected?.versions]), [['export-stops', undefined, ['16.9.0']]]);   // no version, so no relation to one
  fix('crash', { version: 'auto', category: 'auto' }); fix('export-stops', { version: 'auto' });
  assert.deepEqual(readCorrections(PRODUCT, file), {});
  assert.equal(existsSync(file), false);   // the last correction taken back leaves no empty file
  assert.deepEqual(seen().versions.map(x => x.issues.map(i => i.key)), [['export-stops']]);
  assert.throws(() => fix('nobody', { version: 'none' }), /No issue "nobody"/);
  assert.throws(() => fix('crash', { version: 'newest' }), /app version like/);
  assert.throws(() => fix('crash', { category: 'bug' }), /category is one of/);
  assert.throws(() => setCorrection(PRODUCT, REPORT.id, 'crash', { version: 'none' }, '', { file, dir: d, config: CONFIG }), /--by/);
  assert.throws(() => setCorrection(PRODUCT, 'no-such-report', 'crash', { version: 'none' }, 'QA', { file, dir: d, config: CONFIG }), /has no report/);
});

test('a period sums the weeks read, never a week that is missing, and leaves out what is tied to a version', () => {
  const d = dir();
  save(d, '2026W40', [item('old', { counts: { cs: 50 } })], { period: { from: '2026-09-27', to: '2026-10-03' } });
  save(d, '2026W48', [item('refund', { platform: 'all', category: 'purchase', counts: { cs: 10 }, split: { android: 6, ios: 4 } }), item('gone', { flagged: true, counts: { cs: 4, store: 1 } })], { period: { from: '2026-11-22', to: '2026-11-28' } });
  save(d, '2026W50', [item('refund', { platform: 'all', category: 'purchase', counts: { cs: 25 }, split: { android: 19, ios: 3 } }), item('export-stops', { versions: ['16.9.0'], counts: { cs: 8 } }), item('ios-only', { platform: 'ios', counts: { cs: 9 } })]);
  const p = view(d).periods;
  assert.deepEqual([p.w4.weeks, p.w12.weeks], [['2026W48', '2026W50'], ['2026W40', '2026W48', '2026W50']]);   // 2026W49 was never read
  assert.deepEqual(p.w4.items.map(i => [i.key, i.counts, i.own, i.in_weeks, i.flagged, i.combined]), [['refund', { cs: 35 }, 25, 2, false, true], ['gone', { cs: 4, store: 1 }, undefined, 1, true, false]]);
  assert.deepEqual(p.w12.items.map(i => i.key), ['old', 'refund', 'gone']);
});

test('the platforms a product has customer-support data for are real platforms', () => {
  for (const [product, list] of Object.entries(csPlatforms())) { assert.ok(existsSync(join(LIBRARY, product, 'product.json')), product); assert.ok(list.length && list.every(p => PLATFORMS.includes(p)), product); }
});

test('an issue on several versions counts for each and is listed in full once, under the newest', () => {
  const d = dir();
  save(d, '2026W50', [item('slow', { versions: ['16.8.0', '16.9.0'], flagged: true, counts: { cs: 12 } }), item('only-old', { versions: ['16.8.0'], counts: { cs: 2 } })]);
  const v = view(d).versions;
  assert.deepEqual(v.map(x => [x.version, x.critical, x.issues.map(i => [i.key, i.under])]), [['16.9.0', 1, [['slow', null]]], ['16.8.0', 1, [['slow', '16.9.0'], ['only-old', null]]]]);
});

test('customers are never summed over weeks: a period keeps the highest week', () => {
  const d = dir(), wide = (week: string, to: string, items: unknown[]) => save(d, week, items, { period: { from: to, to } }, WIDE);
  wide('2026W48', '2026-11-27', [item('lag', { platform: 'all', counts: { customers: 12 } }), item('crash', { platform: 'all', counts: { customers: 5 } })]);
  wide('2026W49', '2026-12-04', [item('lag', { platform: 'all', counts: { customers: 8 } }), item('server', { platform: 'all', counts: { customers: 9 } })]);
  const v = view(d, 'pc'), p = v.periods.w4;
  assert.deepEqual(p.items.map(i => [i.key, i.counts, i.peak, i.in_weeks]), [['lag', {}, { customers: 12, week: '2026W48' }, 2], ['server', {}, { customers: 9, week: '2026W49' }, 1], ['crash', {}, { customers: 5, week: '2026W48' }, 1]]);
  assert.deepEqual(v.reports[0].scope, { en: 'all environments', zh: '所有環境' });   // the report's own word for what it covers
});
