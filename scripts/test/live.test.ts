// The Dashboard's 「Crashes & known bugs」 tab: what a crash reading must hold and how it is shown (lib/crash.ts),
// and which eBugs count as known and where each stands (lib/known-bugs.ts).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { checkCrash, crashView, saveCrash } from '../lib/crash.ts';
import { hotfixBase, markHotfixes, qualityView, refreshQuality, suggestTable, toQBug } from '../lib/quality.ts';
import { forecastAt, groupOf, importWeekly, isOlderVersion, knownBugs, knownFigures, nextRelease, projectOf, refreshKnownBugs, versionOf, weekDue, weekOf } from '../lib/known-bugs.ts';

const now = new Date('2026-12-10T04:00:00Z');
const draft = (over: object = {}) => ({ period: { from: '2026-12-03', to: '2026-12-09' }, source: 'test.table', rows: [{ version: '17.0.0', sessions: 1000, crashes: 10 }], ...over });

test('a crash rate is crashes ÷ sessions, or the rate the source gives', () => {
  const r = checkCrash(draft({ rows: [{ version: '17.0.0', sessions: 175463, crashes: 1656, users: 56923 }, { version: '16.9.0', rate: 0.5 }] }), 'Claude', now);
  assert.equal(r.rows[0].rate, 0.944);
  assert.deepEqual(r.rows[1], { version: '16.9.0', rate: 0.5 });
  assert.equal(r.by, 'Claude');
});

test('a draft is refused with every problem named', () => {
  assert.throws(() => checkCrash({ period: { from: '2026-12-09', to: '2026-12-03' }, rows: [{ version: 'latest', sessions: 5, crashes: 9 }, { version: '1.0' }] }, '', now),
    (e: Error) => ['period needs', 'source is missing', '--by is missing', 'rows[0].version', 'more crashes than sessions', 'rows[1] needs "rate"'].every(s => e.message.includes(s)));
  assert.throws(() => checkCrash(draft({ period: { from: '2026-12-20', to: '2026-12-25' } }), 'Claude', now), /in the future/);
  assert.throws(() => checkCrash(draft({ note: { en: 'only English' } }), 'Claude', now), /both languages/);
});

test('the page shows the newest reading, newest version first, with the change since the reading before', () => {
  const dir = mkdtempSync(join(tmpdir(), 'crash-'));
  saveCrash('pdr', 'android', checkCrash(draft({ period: { from: '2026-11-26', to: '2026-12-02' }, rows: [{ version: '17.0.0', sessions: 1000, crashes: 8 }, { version: '16.9.0', rate: 0.6 }] }), 'Claude', now), dir);
  saveCrash('pdr', 'android', checkCrash(draft({ rows: [{ version: '16.9.0', rate: 0.6 }, { version: '17.0.0', sessions: 1000, crashes: 10 }, { version: '17.1.0', rate: 2 }] }), 'Claude', now), dir);
  const v = crashView('pdr', 'android', dir, now.getTime())!;
  assert.deepEqual(v.rows.map(r => [r.version, r.rate, r.change]), [['17.1.0', 2, undefined], ['17.0.0', 1, 0.2], ['16.9.0', 0.6, 0]]);
  assert.deepEqual(v.total, { sessions: 1000, crashes: 10, rate: 1, partial: true });
  assert.equal(v.before?.period.to, '2026-12-02');
  assert.equal(v.stale, false);
  assert.equal(crashView('pdr', 'android', dir, now.getTime() + 10 * 86_400_000)!.stale, true);
  // the same period and source saved again replaces the reading, never doubles it
  assert.equal(saveCrash('pdr', 'android', checkCrash(draft(), 'Codex', now), dir).length, 2);
  // each platform is its own
  assert.equal(crashView('pdr', 'ios', dir), null);
});

test('crash-free users, share of sessions, the version most users are on, and the releases by day since launch', () => {
  const dir = mkdtempSync(join(tmpdir(), 'crash-'));
  const d = (date: string, users: number, affected_users: number) => ({ date, sessions: users * 2, crashes: affected_users * 2, users, affected_users });
  saveCrash('pdr', 'android', checkCrash(draft({ rows: [{ version: '17.0.0', sessions: 2400, crashes: 12, users: 1000, affected_users: 5 }, { version: '16.9.0', sessions: 7000, crashes: 14, users: 4000, affected_users: 8 }, { version: '16.3.0', sessions: 50, crashes: 5, users: 20, affected_users: 2 }],
    app: { sessions: 10000, crashes: 40, users: 5000, affected_users: 20 }, daily: [d('2026-12-09', 3000, 6), d('2026-12-08', 500, 1)],
    releases: [{ version: '17.0.0', launched: '2026-12-08', days: [d('2026-12-07', 20, 0), d('2026-12-08', 1000, 4), d('2026-12-09', 2000, 4)] }, { version: '16.9.0', launched: '', days: [d('2026-11-01', 4000, 8)] }] }), 'Claude', now), dir);
  const v = crashView('pdr', 'android', dir, now.getTime())!;
  assert.deepEqual([v.app!.crash_free_users, v.app!.rate, v.lead, v.current], [99.6, 0.4, '16.9.0', '17.0.0']);
  assert.deepEqual(v.rows.map(r => [r.version, r.share, r.crash_free_users, r.minor]), [['17.0.0', 24, 99.5, undefined], ['16.9.0', 70, 99.8, undefined], ['16.3.0', 0.5, 90, true]]);
  // a day under 1,000 users has no percentage; days are oldest first
  assert.deepEqual(v.daily.map(x => [x.date, x.crash_free_users]), [['2026-12-08', undefined], ['2026-12-09', 99.8]]);
  // a release's days count from its launch; one that began before the days read has none to compare
  assert.deepEqual(v.releases.map(r => [r.version, r.days.map(x => [x.n, x.crash_free_users])]), [['17.0.0', [[0, 99.6], [1, 99.8]]], ['16.9.0', []]]);
  // the trend keeps the days and weeks of every reading of the source: an earlier reading's stay, the newest wins
  saveCrash('pdr', 'android', checkCrash(draft({ period: { from: '2026-12-04', to: '2026-12-10' }, daily: [d('2026-12-09', 3000, 30), d('2026-12-10', 2000, 2)], weekly: [{ week: '2026W49', sessions: 10, crashes: 1, users: 5000, affected_users: 50 }] }), 'Claude', now), dir);
  const w = crashView('pdr', 'android', dir, now.getTime())!;
  assert.deepEqual(w.daily.map(x => [x.date, x.crash_free_users]), [['2026-12-08', undefined], ['2026-12-09', 99], ['2026-12-10', 99.9]]);
  assert.deepEqual(w.weekly.map(x => [x.week, x.monday, x.crash_free_users]), [['2026W49', '2026-11-30', 99]]);
  assert.throws(() => checkCrash(draft({ rows: [{ version: '17.0.0', sessions: 10, crashes: 1, users: 5, affected_users: 9 }], app: { users: 5, affected_users: 9 }, daily: [{ date: 'soon' }], releases: Array.from({ length: 9 }, () => ({})) }), 'Claude', now),
    (e: Error) => ['rows[0].affected_users', 'app.affected_users', 'daily[0].date', 'at most eight'].every(x => e.message.includes(x)));
});

test('where an open eBug stands, and the version its title names', () => {
  assert.deepEqual(['NewCreated', 'Resume', 'Assigned', 'Investigating', 'Fail', 'Need Rework', 'Need+Rework', 'Propose Postpone', 'QA Propose Postpone', 'RDResolved', 'QANeedRework', 'QA Propose Wont Fix', 'Postpone', 'Close'].map(groupOf),
    ['new', 'new', 'rd', 'rd', 'rd', 'rd', 'rd', 'postpone', 'postpone', null, null, null, null, null]);
  assert.equal(versionOf('PDR-A 17.0.0 - [AIAgent] Reel Creator: no reel'), '17.0.0');
  assert.equal(versionOf('[AT Found] crash on launch'), '');
});

test('the eBug report: open statuses, S1 to S4, the report\'s projects, each ticket once', async () => {
  assert.deepEqual([projectOf('Generic v17.0', '17.0.0'), projectOf('Generic v17.0', '17.0.5'), projectOf('Generic v17.0', '17.1.0'), projectOf('Generic v1', '17.0.0'), projectOf('AIFound eBugs pool', '17.0.0')], [true, true, false, false, false]);
  assert.deepEqual(nextRelease('pdr', 'android', '2099-01-01'), null);
  const row = (BugCode: string, Status: string, over: object = {}) => ({ BugCode, Status, ProductName: 'PowerDirector Mobile for Android', ShortDescription: `PDR-A 16.9.0 - ${BugCode}`, EbugSeverity: 2, EbugPriority: 2, CreateTime: '2026-11-01T10:00:00', Build: '1', BugBelong: 'RD', ParentTRCode: 'TR1', TemplateID: 1, TemplateName: 'Generic v17.0', Assignee: 'RD_ONE', Creator: 'QA_ONE', ...over });
  const rows = [row('A1', 'Assigned', { EbugSeverity: 1 }), row('A2', 'Close'), row('A3', 'RDResolved'), row('A1', 'Assigned'), row('B1', 'Assigned', { ProductName: 'PowerDirector Mobile for iOS' }), row('A4', 'NewCreated', { IsValid: false }),
    row('A5', 'QA Propose Postpone', { ShortDescription: 'no version here', EbugSeverity: 3, BugBelong: 'QA' }), row('A6', 'NewCreated', { EbugSeverity: 5 }), row('A7', 'Resume', { CreateTime: '2026-06-01T10:00:00', BugBelong: 'QA' }),
    row('O1', 'NewCreated', { TemplateName: 'Generic v16.9' }), row('O2', 'Propose Postpone', { TemplateName: 'Generic v16.8', EbugSeverity: 4 }),
    row('X1', 'Assigned', { TemplateName: 'Chromebook v16.1.5' }), row('X2', 'Assigned', { TemplateName: 'Generic v15.9' }), row('X3', 'Assigned', { TemplateName: 'AIFound eBugs pool' })];
  // no team list: the projects named like the current one, of this major version and the one before
  const r = await refreshKnownBugs('pdr', 'android', { search: async (_c, page) => page === 1 ? rows : [], release: { version: '17.0.0', gm: '2026-12-16' }, start: '2026-12-03', today: '2026-12-10',
    moved: async bugs => new Map(bugs.map(b => [b.code, true] as [string, boolean])) });
  assert.equal(r.error, undefined);
  assert.deepEqual(r.bugs.map(b => [b.code, b.where]), [['A1', 'cur'], ['A5', 'curp'], ['A7', 'cur'], ['O1', 'oth'], ['O2', 'othp']]);
  assert.deepEqual([r.current, r.fresh, r.complete], [{ name: '17.0.0', gm: '2026-12-16', project: 'Generic v17.0', start: '2026-12-03', inferred: true }, 0, true]);
  assert.deepEqual([r.bugs[0].rd, r.bugs[0].priority, r.bugs[0].creator], ['RD_ONE', 2, 'QA_ONE']);
  // the report's figures: postponed ones are counted in each, and RD's own is by who the bug belongs to
  assert.deepEqual(knownFigures(r, Date.parse('2026-12-10')), { total: 5, s1_s2: 3, s1_s2_rd: 2, s3_s4: 2, long_open: 1, postpone: 2, where: { cur: 2, curp: 1, oth: 1, othp: 1 }, severity: { 1: 1, 2: 2, 3: 1, 4: 1 }, group: { rd: 1, postpone: 2, new: 2 }, version: { '16.9.0': 4, none: 1 } });
  // a version with no project of its own holding an open bug counts none, and says which version it looked for
  const none = await refreshKnownBugs('pdr', 'android', { search: async (_c, page) => page === 1 ? rows : [], release: { version: '18.0.0', gm: '2027-01-01' }, start: '2026-12-03' });
  assert.deepEqual([none.bugs.filter(b => b.where === 'cur').length, none.current.project], [0, '']);
});

test('the eBug report: bugs new in the current version are in no figure, by the team\'s rule', async () => {
  const projects = { '10': { name: '16.8.0', start: '2026-10-01' }, '11': { name: '16.9.0', start: '2026-11-05' }, '12': { name: '17.0.0', start: '2026-12-20' } };
  assert.equal(isOlderVersion('16.8', '16.9.0'), true); assert.equal(isOlderVersion('16.9', '16.9.0'), false);
  const row = (BugCode: string, TemplateID: number, TemplateName: string, CreateTime: string, Status = 'Assigned') => ({ BugCode, Status, ProductName: 'PowerDirector Mobile for Android', ShortDescription: BugCode, EbugSeverity: 2, CreateTime, TemplateID, TemplateName });
  const rows = [
    row('C1', 11, 'Generic 16.9', '2026-11-20T00:00:00'),   // current project, filed in the cycle: new
    row('C2', 11, 'Generic 16.9', '2026-10-20T00:00:00'),   // current project, older, moved in: Current
    row('C3', 11, 'Generic 16.9', '2026-10-21T00:00:00'),   // current project, older, not moved: new
    row('C4', 11, 'Generic 16.9', '2026-11-21T00:00:00', 'Propose Postpone'),   // current project, postponed, moved in: Current_postpone whatever its date
    row('O1', 10, 'Generic 16.8', '2026-11-25T00:00:00'),   // older project: Others whatever its date
    row('N1', 12, 'Generic 17.0', '2026-11-25T00:00:00'),   // newer project, filed in the cycle, found in 17.0: new
    row('N2', 12, 'Generic 17.0', '2026-11-26T00:00:00'),   // same, but found in another version: Others
    row('N3', 12, 'Generic 17.0', '2026-11-27T00:00:00'),   // same, but moved in: Others
    row('N4', 12, 'Generic 17.0', '2026-11-28T00:00:00'),   // move could not be read: kept
    row('N5', 12, 'Generic 17.0', '2026-09-01T00:00:00'),   // filed before the cycle: Others
    row('X1', 99, 'Generic 16.7', '2026-09-01T00:00:00'),   // a project outside the team's list: not counted
  ];
  const r = await refreshKnownBugs('pdr', 'android', { search: async (_c, page) => page === 1 ? rows : [], projects, release: { version: '16.9.0', gm: '2026-12-15' }, today: '2026-12-10',
    moved: async bugs => new Map(bugs.filter(b => b.code !== 'N4').map(b => [b.code, ['C2', 'C4', 'N3'].includes(b.code)] as [string, boolean])),
    sameVersion: async bugs => new Set(bugs.map(b => b.code).filter(c => c !== 'N2')) });
  assert.deepEqual(Object.fromEntries(r.bugs.map(b => [b.code, b.where])), { C1: 'new', C2: 'cur', C3: 'new', C4: 'curp', O1: 'oth', N1: 'new', N2: 'oth', N3: 'oth', N4: 'oth', N5: 'oth' });
  // the team's list gives the version's start: nothing is inferred
  assert.deepEqual([r.current.start, r.current.inferred, r.fresh, r.unjudged, r.points[0].figures.total], ['2026-11-05', false, 3, 1, 7]);
});

test('known bugs: one point a week with the list as it stood, as the team\'s report keeps them', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'known-'));
  assert.deepEqual([weekOf('2026-12-10'), weekOf('2026-12-13'), weekOf('2027-01-01'), weekOf('2024-12-30')], [{ week: '2026W50', monday: '2026-12-07' }, { week: '2026W50', monday: '2026-12-07' }, { week: '2026W53', monday: '2026-12-28' }, { week: '2025W01', monday: '2024-12-30' }]);
  const row = (BugCode: string, sev = 2) => ({ BugCode, Status: 'Assigned', ProductName: 'PowerDirector Mobile for Android', ShortDescription: BugCode, EbugSeverity: sev, CreateTime: '2026-06-01T00:00:00', BugBelong: 'RD', TemplateID: 1, TemplateName: 'Generic v17.0' });
  const read = (codes: string[], today: string) => refreshKnownBugs('pdr', 'android', { search: async (_c, page) => page === 1 ? codes.map(c => row(c)) : [], release: { version: '17.0.0', gm: '2026-12-16' }, start: '2026-12-03', moved: async bugs => new Map(bugs.map(b => [b.code, true] as [string, boolean])), today, dir });
  await read(['A1', 'A2', 'A3'], '2026-12-03');
  await read(['A1', 'A2'], '2026-12-08');
  const r = await read(['A1'], '2026-12-10');   // the same week again: its point and its list are replaced
  assert.deepEqual(r.points.map(p => [p.week, p.figures.s1_s2, p.figures.long_open]), [['2026W49', 3, 3], ['2026W50', 1, 1]]);
  assert.deepEqual(knownBugs('pdr', 'android', '', dir)!.bugs.map(b => b.code), ['A1']);
  // an earlier week's list is the snapshot kept with its point
  const old = knownBugs('pdr', 'android', '2026W49', dir)!;
  assert.deepEqual([old.week, old.bugs.map(b => b.code)], ['2026W49', ['A1', 'A2', 'A3']]);
  // the snapshot is due from Monday 08:00 Taipei, once a week; a point sits on the day its data was read
  assert.equal(weekDue('pdr', 'android', dir, Date.parse('2026-12-12T00:00:00+08:00')), false);
  assert.equal(weekDue('pdr', 'android', dir, Date.parse('2026-12-14T07:59:00+08:00')), false);
  assert.equal(weekDue('pdr', 'android', dir, Date.parse('2026-12-14T08:00:00+08:00')), true);
  assert.equal(weekDue('pdr', 'android', dir, Date.parse('2026-12-17T15:00:00+08:00')), true);
  assert.deepEqual(r.points.map(p => [p.week, p.monday, p.day]), [['2026W49', '2026-11-30', '2026-12-03'], ['2026W50', '2026-12-07', '2026-12-10']]);
  // the team's own weekly history fills the weeks no read made a point for; a week read here keeps its own
  assert.deepEqual(importWeekly('pdr', 'android', { '2026W47': { total: 79, s1_s2: 33, s1_s2_rd: 30, s3_s4: 46, long_open: 5 }, '2026W49': { total: 1, s1_s2: 1, s1_s2_rd: 1, s3_s4: 0, long_open: 0 }, '2026W51': { total: 0, s1_s2: 0, s1_s2_rd: 0, s3_s4: 0, long_open: 0 }, note: 'x' }, dir), ['2026W47']);
  const h = knownBugs('pdr', 'android', '', dir)!;
  assert.deepEqual(h.points.map(p => [p.week, p.monday, p.figures.s1_s2, !!p.imported]), [['2026W47', '2026-11-16', 33, true], ['2026W49', '2026-11-30', 3, false], ['2026W50', '2026-12-07', 1, false]]);
  assert.deepEqual([h.week, h.bugs.length], ['2026W50', 1]);
  // the report's forecast: a straight line over its weeks, whole numbers, nothing outside them
  const rep = { start_s1_s2: 40, final_s1_s2: 30, weeks: 11, start_day: '2026-11-30' };
  assert.deepEqual(['2026-11-23', '2026-11-30', '2026-12-07', '2027-02-08', '2027-02-15'].map(d => forecastAt(rep, d)), [null, 40, 39, 30, null]);
});

test('released versions: before and after GM, DRE, shares, the KPI light, and the open bugs by create and close time', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'quality-'));
  assert.equal(suggestTable('PDR-A 16.9.0 - [AIAgent] AI Video Enhance: thumbnail shown first', ['pdr/video-enhance', 'pdr/ai-mini-drama']), 'pdr/video-enhance');
  assert.equal(suggestTable('PDR-A 16.9.0 - Timeline: preview freezes', ['pdr/video-enhance', 'pdr/ai-mini-drama']), '');
  const row = (BugCode: string, version: string, CreateTime: string, over: object = {}) => ({ BugCode, Status: 'Close', ProductName: 'PowerDirector Mobile for Android', ShortDescription: `PDR-A ${version} - ${BugCode}`, EbugSeverity: 2, CreateTime: `${CreateTime}T10:00:00`, CloseTime: '2026-12-09T10:00:00', TemplateName: 'Generic v16.9', Creator: 'QA_ONE', ...over });
  const rows = [row('A1', '16.9.0', '2026-11-20'), row('A2', '16.9.0', '2026-11-25', { ShortDescription: 'PDR-A 16.9.0 - [AIFound] A2', EbugSeverity: 3 }), row('A3', '16.9.0', '2026-12-05', { Status: 'Assigned', CloseTime: null }),
    row('A4', '16.9.0', '2026-12-06', { Status: 'NAB' }), row('A5', '16.9.0', '2026-12-07', { IsValid: false }), row('C1', '16.9.0', '2026-12-08', { TemplateName: '[CS] PowerDirector for Android', EbugSeverity: 3, Status: 'NewCreated', CloseTime: null }),
    row('B1', '16.8.0', '2026-10-30'), row('Z1', '16.9.0', '2026-11-21', { ProductName: 'PowerDirector Mobile for iOS' })];
  const s = await refreshQuality('pdr', 'android', { search: async (_c, page) => page === 1 ? rows : [], today: '2026-12-11', dir });
  assert.deepEqual([s.bugs.length, s.complete], [7, true]);
  const v = qualityView('pdr', 'android', { dir, crashDir: mkdtempSync(join(tmpdir(), 'nocrash-')), now: Date.parse('2026-12-11T04:00:00Z') });
  const r = v.rows.find(x => x.version === '16.9.0')!;
  // a rejected or invalid ticket is no defect; a customer-service ticket escaped; so did a bug QA filed after the GM day (one number, 2026-12-22)
  assert.deepEqual([r.released, r.before, r.escaped, r.qa, r.cs, r.escapes_s12, r.dre, r.s12_share, r.ai_share], [true, 2, 2, 1, 1, 1, 50, 50, 25]);
  assert.deepEqual(r.escapes.map(e => [e.code, e.cs, e.open]), [['A3', false, true], ['C1', true, true]]);
  // one S1+S2 escaped: that threshold is missed; the next version is not judged
  assert.deepEqual([r.light, r.checks.find(c => c.kpi === 'escapes_s12')!.met, v.rows[0].released, v.rows[0].light, v.kpi_set], ['red', false, false, 'none', false]);
  // open on a Monday = filed by then and not yet closed
  assert.deepEqual(v.trend.slice(-2), [{ monday: '2026-11-30', open: 3, s12: 2 }, { monday: '2026-12-07', open: 4, s12: 3 }]);
});

test('a CS tag with its ticket number is still the tag (2026-12-18)', () => {
  const q = (ShortDescription: string) => { const b = toQBug({ BugCode: 'X1', Status: 'Assigned', ShortDescription, TemplateName: 'Generic v17.0' })!; return [b.cs, 'vip' in b, b.ai]; };
  assert.deepEqual(q('PDR-A 17.0.0 - [AIFound][CS003194680] Auto Captions: Network warning'), [true, false, true]);
  assert.deepEqual(q('PDR-A 17.0.0 - [AIFound][UX][CS003196273] Timeline: No frame counter'), [true, false, true]);
  assert.deepEqual(q('PDR-A 17.0.0 - [CS] Export fails'), [true, false, false]);
  assert.deepEqual(q('PDR-A 17.0.0 - [cs-12345] Export fails'), [true, false, false]);
  assert.deepEqual(q('PDR-A 17.0.0 - [VVIP] Crash on launch'), [false, false, false]);   // VIP is no source (2026-12-18)
  assert.deepEqual(q('PDR-A 17.0.0 - [CSV] Import: a comma in a title'), [false, false, false]);
});

test('released versions: what escaped by where it came from, and where each critical fix went (2026-12-16)', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'quality-'));
  const row = (BugCode: string, ShortDescription: string, CreateTime: string, over: object = {}) => ({ BugCode, Status: 'Close', ProductName: 'PowerDirector Mobile for Android', ShortDescription, EbugSeverity: 2, CreateTime: `${CreateTime}T10:00:00`, CloseTime: '2026-12-09T10:00:00', TemplateName: 'Generic v16.8', Creator: 'QA_ONE', ...over });
  const rows = [
    // a forum report, titled with the version being tested: it escaped the release that was out; fixed by a hotfix
    row('F1', 'PDR-A 16.9.0 - [Forum] F1', '2026-11-10', { EbugSeverity: 1, CloseToBuild: '16.8.2.2611201' }),
    // a [VVIP] title is no source (2026-12-18): read as a QA bug of the version it names, here not out yet, so no escape
    row('V1', 'PDR-A 16.9.0 - [VVIP] V1', '2026-11-10', { EbugSeverity: 1, CloseToBuild: '16.8.2.2611201' }),
    // customer service filing in the version's project: escaped, fixed in a later Kanban version
    row('C2', '_CS: PDRA export fails CS0001', '2026-11-08', { CloseToBuild: '16.9.0.2611251' }),
    // QA after the GM day: one fixed in a build of the same version (it did not escape), one still open
    row('Q1', 'PDR-A 16.8.0 - Q1', '2026-11-07', { CloseToBuild: '16.8.0.2611071' }), row('Q2', 'PDR-A 16.8.0 - Q2', '2026-11-08', { Status: 'Assigned', CloseTime: null })];
  await refreshQuality('pdr', 'android', { search: async (_c, page) => page === 1 ? rows : [], today: '2026-12-11', dir });
  const v = qualityView('pdr', 'android', { dir, crashDir: mkdtempSync(join(tmpdir(), 'nocrash-')), now: Date.parse('2026-12-11T04:00:00Z') });
  const r = v.rows.find(x => x.version === '16.8.0')!;
  assert.deepEqual([r.before, r.escaped, r.cs, 'vip' in r, r.forum, r.qa, r.escapes_s12], [1, 3, 1, false, 1, 1, 3]);
  assert.deepEqual([r.crit_hotfix, r.crit_later, r.crit_open, r.crit_unsaid], [1, 1, 1, 0]);
  assert.deepEqual(r.escapes.map(e => [e.code, e.source, e.fix, e.fix_version]), [['F1', 'forum', 'hotfix', '16.8.2'], ['C2', 'cs', 'later', '16.9.0'], ['Q2', 'qa', 'open', '']]);
  // a version off the Kanban is a hotfix of the Kanban version before it; one on it, or older than all of it, is not
  const rels = [{ version: '16.8.0' }, { version: '16.8.1' }, { version: '16.9.0' }];
  assert.deepEqual(['16.8.2', '16.8.1', '16.7.9', 'beta'].map(x => hotfixBase(x, rels)), ['16.8.1', '', '', '']);
  assert.deepEqual(markHotfixes('pdr', 'android', { rows: [{ version: '16.8.2' }, { version: '16.8.1' }] }).rows, [{ version: '16.8.2', hotfix_of: '16.8.1' }, { version: '16.8.1' }]);
});

test('a customer\'s report counts for the version the customer was on, else the one out when its ticket was opened (2026-12-22)', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'quality-'));
  const row = (BugCode: string, ShortDescription: string, CreateTime: string, over: object = {}) => ({ BugCode, Status: 'Close', ProductName: 'PowerDirector Mobile for Android', ShortDescription, EbugSeverity: 2, CreateTime: `${CreateTime}T10:00:00`, CloseTime: '2026-12-20T10:00:00', TemplateName: 'Generic v17.0', Creator: 'QA_ONE', ...over });
  const rows = [
    // eCL holds the version: a hotfix counts for the version it followed
    row('K1', '_CS: PDRA export fails CS003210000', '2026-11-20', { TemplateName: '[CS] PowerDirector for Android' }),
    // filed late while 17.0.0 was tested; a higher ticket number was filed on 11-10, so it was reported by then (16.8.0 was out)
    row('K2', 'PDR-A 17.0.0 - [CS003200000] Captions', '2026-12-18'), row('K3', 'PDR-A 16.8.1 - [CS003200500] Audio', '2026-11-10'),
    // the same report filed twice counts once
    row('K4', '_CS: PDRA same words CS003211000', '2026-11-20'), row('K5', '_CS: PDRA same words', '2026-11-21'),
    // the fix is a build number alone; other titles name that build's version
    row('K6', '_CS: PDRA fixed by a bare build CS003212000', '2026-11-20', { CloseToBuild: '2612101' }), row('T1', 'PDR-A 17.0.0 - T1', '2026-12-10', { Build: '2612101' }), row('T2', 'PDR-A 17.0.0 - T2', '2026-12-10', { Build: '2612101' })];
  const asked: string[] = [], version = async (code: string) => { asked.push(code); return code === 'K1' ? '16.7.4' : ''; };
  const read = () => refreshQuality('pdr', 'android', { search: async (_c, page) => page === 1 ? rows : [], today: '2026-12-21', dir, version });
  await read(); await read();
  assert.deepEqual(asked.sort(), ['K1', 'K4', 'K5', 'K6']);   // only the support team's own bugs, once each
  const v = qualityView('pdr', 'android', { dir, crashDir: mkdtempSync(join(tmpdir(), 'nocrash-')), now: Date.parse('2026-12-21T04:00:00Z') });
  const where = Object.fromEntries(v.rows.flatMap(r => r.escapes.filter(e => e.counted).map(e => [e.code, r.version])));
  assert.deepEqual([where.K1, where.K2, where.K4 && !where.K5], ['16.7.0', '16.8.0', true]);
  const k6 = v.rows.flatMap(r => r.escapes).find(e => e.code === 'K6')!; assert.deepEqual([k6.fix, k6.fix_version], ['later', '17.0.0']);
});
