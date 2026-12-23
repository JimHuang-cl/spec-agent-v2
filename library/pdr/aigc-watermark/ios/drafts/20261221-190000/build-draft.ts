// Draft 20261221-190000 (REQ-060): the 「Remove AIGC Watermark」 switch is not part of iOS testing (user, 2026-12-21:
// 「there should be no watermark switch rows as it's not part of the iOS testing at all」).
// Rebuilds draft.csv from the approved iOS table: rows that test the switch, its ⓘ sheet, or a result made with the
// switch On are removed; the 「switch is Off」 precondition and other switch wording are taken out of the rows that stay.
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readRecords, writeRecords } from '../../../../../../scripts/lib/csv.ts';

const DIR = dirname(fileURLToPath(import.meta.url));
const TABLE = join(DIR, '..', '..');
const RULE = 'REQ-060';
const rows = readRecords(readFileSync(join(TABLE, 'history', 'v9.csv'), 'utf8').replace(/^\uFEFF/, ''));

const OFF = /^(\d+\.\s*)?Menu › Settings › 「Remove AIGC Watermark」 is Off$/;
const ON = /「Remove AIGC Watermark」 is On/;
const REMOVE = new Set(['TC-001', 'TC-002', 'TC-003', 'TC-004', 'TC-005', 'TC-006', 'TC-007', 'TC-008',
  'TC-085', 'TC-086', 'TC-087']);
const REMOVED_SINGLE = new Set([...REMOVE, ...rows.filter(r => ON.test(r.Precondition)).map(r => r.ID)]);
const why =(id: string, r: Record<string, string>) =>
  /^TC-00[1-8]$/.test(id) ? `${RULE}: the 「Remove AIGC Watermark」 switch and its ⓘ sheet are not tested on iOS`
  : ON.test(r.Precondition) ? `${RULE}: needs the switch On, which is not tested on iOS`
  : `${RULE}: turns the switch or needs a save made with it On; the switch is not tested on iOS`;

// Renumber a list of 「N. 」 lines; a single line keeps no number.
function renumber(lines: string[]): string {
  const bare = lines.map(l => l.replace(/^\d+\.\s*/, ''));
  if (bare.length === 1) return bare[0];
  return bare.map((l, i) => `${i + 1}. ${l}`).join('\n');
}

const out: Record<string, string>[] = [];
for (const r of rows) {
  r.Change = 'unchanged'; r['Change Reason'] = '';
  if (REMOVE.has(r.ID) || ON.test(r.Precondition)) {
    out.push(Object.assign(r, { Change: 'removed', 'Change Reason': why(r.ID, r) }));
    continue;
  }
  const before = JSON.stringify(r);
  const reasons: string[] = [];

  // Precondition: drop the 「switch is Off」 line.
  const pre = r.Precondition.split('\n');
  if (pre.some(l => OFF.test(l.trim()))) {
    r.Precondition = renumber(pre.filter(l => !OFF.test(l.trim())));
    reasons.push('the 「switch is Off」 precondition is dropped');
  }
  // Notes that explain the row by the switch.
  if (r.Notes === 'The switch is Off so a label would show if the rule were broken.')
    r.Notes = 'A label would show here if the rule were broken.';

  if (r.ID === 'TC-082') {
    r.Precondition = 'An Image to Video result that was never saved (a new result), opened with 「Full Editor」 (no other change)';
    r.Notes = 'Q-19: the PM says only that the timeline shows no watermark; the export is assumed to add it. The result must not have been saved first: its timeline clip can be the gallery file with the label already burned in (Android R3), and the export\'s own label then cannot be told from the clip\'s.';
  }
  if (r.ID === 'TC-154') {
    r.Precondition = '1. The file TC-064 exported (AI Text to Speech project) on the computer\n2. The file TC-070 exported (AI Anime project) on the computer';
    r.Action = '1. Read the Content Credentials of the TC-064 file (c2patool <file>)\n2. Read the Content Credentials of the TC-070 file';
    r['Expected Result'] = 'Steps 1–2: each file carries one valid C2PA manifest, signed by CyberLink\nSteps 1–2: the manifest marks the content as containing AI (record its digitalSourceType), has one action and no ingredient';
    r.Notes = r.Notes.replace('the files TC-064, TC-070 and TC-065 produced', 'the files TC-064 and TC-070 produced');
    reasons.push('the switch On export (TC-065, removed) is no longer compared');
  }
  // Checklists name removed rows one by one: drop those IDs (ranges stay; they just hold fewer rows now).
  if (r.Notes.startsWith('Checklist:'))
    r.Notes = r.Notes.replace(/\(([^)]*)\)/, (_m, list: string) => `(${list.split(', ').filter(id => !REMOVED_SINGLE.has(id)).join(', ')})`);
  r.Notes = r.Notes.replace('(editor preview, export Off and On)', '(editor preview, export)');
  r['Expected Result'] = r['Expected Result'].replace('the Settings row\'s ⓘ and switch and the dialogs\' checkbox', 'the dialogs\' checkbox');
  if (r.ID === 'TC-182')
    r.Precondition = r.Precondition.replace(' (made with the switch Off, not saved)', ' (not saved)');

  if (r.Section === 'MUI') {
    // The walk no longer opens the Settings row or its ⓘ sheet.
    const act = r.Action.split('\n').filter(l => !/「Remove AIGC Watermark」 row|Tap the ⓘ beside the row|Tap 「Got it」|^1\. Open Home › ☰ Menu$/.test(l));
    r.Action = renumber(act);
    const exp = r['Expected Result'].split('\n')
      .filter(l => !/^\d+\. (The Settings row keeps|Settings row:|Info sheet:)/.test(l))
      .map(l => l
        .replace('(AIGC Watermark, Remove AIGC Watermark, Don’t show again)', '(AIGC Watermark, Don’t show again)')
        .replace('Longest strings first: the info sheet body, the two dialog bodies, 「Remove AIGC Watermark」 in the Settings row', 'Longest strings first: the two dialog bodies')
        .replace(/, sheet, checkbox/, ', checkbox'));
    r['Expected Result'] = renumber(exp);
    reasons.push('the walk no longer reads the Settings row and its ⓘ sheet');
  }

  if (JSON.stringify(r) !== before) {
    r.Change = 'modified';
    r['Change Reason'] = `${RULE}: switch not tested on iOS${reasons.length ? `; ${reasons.join('; ')}` : '; switch wording taken out'}`;
  }
  out.push(r);
}

const cols =['ID', 'Section', 'Precondition', 'Action', 'Expected Result', 'Priority', 'Spec Ref', 'Notes', 'Change', 'Change Reason'];
writeFileSync(join(DIR, 'draft.csv'), '\uFEFF' + writeRecords(cols, out));
const n = (c: string) => out.filter(r => r.Change === c).length;
console.log(`rows ${out.length}: removed ${n('removed')}, modified ${n('modified')}, unchanged ${n('unchanged')}`);

// --- requirements.md and control-trace.json, from the approved table's and the v9 draft's copies
const NT = ' — NOT TESTABLE: the 「Remove AIGC Watermark」 switch is not part of iOS testing (REQ-060)';
const OUT_REQ = ['R-001', 'R-002', 'R-003', 'R-004', 'R-005', 'R-006', 'R-007', 'R-008', 'R-009', 'R-010', 'R-011',
  'R-020', 'R-031', 'R-047', 'R-048', 'R-049'];
const NA = 'n/a (switch not tested on iOS, REQ-060)';
const gone = [...REMOVED_SINGLE];
const dropIds = (cell: string) => {
  const ids = cell.split(/,\s*/).filter(x => x && !gone.includes(x.trim()));
  return ids.length ? ids.join(', ') : NA;
};
let req = readFileSync(join(TABLE, 'history', 'v9-requirements.md'), 'utf8');
const intro = `Draft 20261221-190000 [Req: REQ-060]: the 「Remove AIGC Watermark」 switch is not part of iOS testing (user, 2026-12-21:
「there should be no watermark switch rows as it's not part of the iOS testing at all」). The Settings row, its ⓘ sheet and
every row that turns the switch or needs it On are removed (TC-001 – TC-008, the 23 switch-On rows, TC-085 – TC-087); the
「switch is Off」 precondition is dropped from the rows that stay, and the MUI walk no longer reads the Settings row or the
sheet. The switch requirements are marked not testable. Removed rows' IDs are not reused.

## Settings entry`;
req = req.replace(/\n## Settings entry/, '\n' + intro);
req = req.split('\n').map(line => {
  const m = /^- (R-\d{3}) /.exec(line);
  if (m && OUT_REQ.includes(m[1]) && !line.includes('NOT TESTABLE'))
    return line.replace(/ Walked by[^.]*\. Walked by: [^.]*\.$/, '').replace(/ Walked by: [^.]*\.$/, '') + NT;
  // Table rows whose last cell lists cases.
  if (line.startsWith('|') && gone.some(id => line.includes(id))) {
    const cells = line.split('|');
    const last = cells.length - 2;
    if (/^\s*TC-/.test(cells[last])) {
      const left = dropIds(cells[last].trim());
      // The Repeated screens grid takes rows or same: / older: only; the Settings menu copies differ, for this table,
      // only in the switch row, which iOS does not test.
      cells[last] = ' ' + (left === NA && /\| menu \|/.test(line) ? 'same: the copies differ only in the 「Remove AIGC Watermark」 row, which is not part of iOS testing (REQ-060)' : left) + ' ';
    }
    for (let i = 1; i < last; i++) cells[i] = cells[i].replace(/(?:,\s*)?\b(TC-\d{3})\b/g, (all, id) => gone.includes(id) ? '' : all);
    return cells.join('|');
  }
  return line;
}).join('\n');
req = req
  .replace(/(- Q-1 [^\n]*?)(\s*Rows: [^\n]*)?$/m, (_a, q) => `${q.replace(/\s*Rows:.*$/, '')} No row: the switch is not part of iOS testing (REQ-060).`)
  .replace(/(- Q-2 [^\n]*?)\s*Rows: TC-006\./, '$1 No row: the switch is not part of iOS testing (REQ-060).')
  .replace('R-031. Rows: TC-062.', 'R-031. No row: the switch is not part of iOS testing (REQ-060).')
  .replace('(Android: not offered, KP-117)', '(Android: not offered in 2611251)');
writeFileSync(join(DIR, 'requirements.md'), req);

const trace = JSON.parse(readFileSync(join(DIR, '..', '20261207-160000', 'control-trace.json'), 'utf8'));
for (const e of trace.entries) {
  if (typeof e.press !== 'string' || !/TC-/.test(e.press)) continue;
  const left = e.press.split(/,\s*/).filter((id: string) => !gone.includes(id));
  if (left.length) e.press = left.join(', ');
  else { e.press = 'n/a: the 「Remove AIGC Watermark」 switch and its ⓘ sheet are not part of iOS testing (REQ-060)'; e.how = 'n/a'; }
}
writeFileSync(join(DIR, 'control-trace.json'), JSON.stringify(trace, null, 2) + '\n');
