// Draft 20261221-200000 (REQ-060, second part, from v10): the visible watermark is not part of iOS testing either
// (user, 2026-12-21, asked whether the AI-label and dialog rows should stay: 「Remove them too」). v10 (draft 20261221-190000)
// already took out the switch; the first pass below finds nothing left to do on v10 and is kept only so the script
// reads the same as that draft's.
// Rebuilds draft.csv from the approved iOS table: rows that test the switch, its ⓘ sheet, or a result made with the
// switch On are removed; the 「switch is Off」 precondition and other switch wording are taken out of the rows that stay.
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readRecords, writeRecords } from '../../../../../../scripts/lib/csv.ts';

const DIR = dirname(fileURLToPath(import.meta.url));
const TABLE = join(DIR, '..', '..');
const RULE = 'REQ-060';
const rows = readRecords(readFileSync(join(TABLE, 'cases.csv'), 'utf8').replace(/^\uFEFF/, ''));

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

// --- Second pass (user, 2026-12-21, 「Remove them too」): the visible watermark is not part of iOS testing either.
// Rows that only check the AI label, the 「AIGC Watermark」 dialogs or 「Don’t show again」 are removed (the MUI walk
// now reads only those dialogs, so MUI goes too); rows that also check something else keep that and lose the label lines.
const VIS = 'the visible watermark (AI label, 「AIGC Watermark」 dialogs) is not tested on iOS';
const LABEL = /AI label|\blabel\b|AIGC dialog|「AIGC Watermark」|Don’t show again|The rest of the video is unchanged|AIGC watermark/;
const VIS_SECTIONS = new Set(['Watermark artwork and placement', 'Export dialog', 'MUI']);
const VIS_REMOVE = new Set(['TC-054', 'TC-055', 'TC-126']); // music dialog, its Cancel, its 「Don’t show again」
const stepRefs = (line: string): number[] => {
  const m = /^Steps? ([\d,–\- ]+):/.exec(line); if (!m) return [];
  const ns: number[] = [];
  for (const part of m[1].split(/,\s*/)) { const [a, b] = part.split(/[–-]/).map(s => +s.trim()); if (b) for (let i = a; i <= b; i++) ns.push(i); else if (a) ns.push(a); }
  return ns;
};
for (const r of out) {
  if (r.Change === 'removed') continue;
  const exp = r['Expected Result'].split('\n');
  const keep = exp.filter(l => !LABEL.test(l));
  if (r.ID === 'TC-014') {
    r.Action = r.Action.replace('(answer the AIGC dialog with 「Generate」)', '(tap 「Generate」 in the AIGC dialog if one shows)');
    r.Change = 'modified'; r['Change Reason'] = `${RULE}: ${VIS}: the dialog step reads 「if one shows」; the row checks the spoken clip, so it stays`;
    continue;
  }
  if (VIS_SECTIONS.has(r.Section) || VIS_REMOVE.has(r.ID) || (keep.length === 0 && exp.length)
      || /music 「AIGC Watermark」 dialog open from this entry/.test(r.Precondition)) {
    r.Change = 'removed';
    r['Change Reason'] = `${RULE}: ${VIS}`;
    continue;
  }
  const before = JSON.stringify(r);
  // Precondition lines that set up a dialog state.
  const pre = r.Precondition.split('\n');
  const preKeep = pre.filter(l => !/dialog has never been silenced|「Don’t show again」|AIGC dialog/.test(l));
  if (preKeep.length !== pre.length) r.Precondition = renumber(preKeep);
  if (keep.length !== exp.length) {
    // Drop the frame grab, which only looks for the label, unless a kept line still reads it.
    let acts = r.Action.split('\n');
    const used = new Set(keep.flatMap(stepRefs));
    const numbered = acts.every(l => /^\d+\.\s/.test(l));
    const drop = new Set<number>();
    acts.forEach((l, i) => { if (/Grab frames of the file/.test(l) && !used.has(i + 1)) drop.add(i + 1); });
    let exps = keep;
    if (numbered && drop.size) {
      const map = new Map<number, number>(); let n = 0;
      acts.forEach((_l, i) => { if (!drop.has(i + 1)) map.set(i + 1, ++n); });
      acts = acts.filter((_l, i) => !drop.has(i + 1));
      const remap = (s: string) => s.replace(/\b(Steps?|steps?) (\d+)(?:([–-])(\d+))?/g, (all, w, a, d, b) => {
        const A = map.get(+a); const B = b ? map.get(+b) : undefined;
        return A === undefined ? all : `${w} ${A}${b ? `${d}${B ?? b}` : ''}`;
      });
      exps = exps.map(remap);
      r.Notes = remap(r.Notes);
      r.Action = renumber(acts);
    }
    r['Expected Result'] = exps.join('\n');
  }
  r.Action = r.Action
    .replace('Tap 「Export」 in the AIGC dialog', 'Tap 「Export」 in the AIGC dialog if one shows')
    .replace('Tap 「Generate」 in the AIGC dialog (checkbox left unticked)', 'Tap 「Generate」 in the AIGC dialog if one shows')
    .replace('if shown if one shows', 'if one shows').replace('if one shows if one shows', 'if one shows');
  if (r.Notes === 'A label would show here if the rule were broken.') r.Notes = '';
  r.Notes = r.Notes.replace(/\s*One-way order: runs before TC-12[67] \([^)]*\)\./, '').replace('Q-10 for step 3. ', '').trim();
  if (r.ID === 'TC-056') {
    r.Precondition = 'AI Music Generator open with a description typed';
    r.Action = '1. Tap 「Generate for ◆ 6」\n2. Tap 「Generate」 in the AIGC dialog if one shows';
    r['Expected Result'] = 'The popup 「Generating...」 with a percentage and 「Go to My AI Music」 appears';
  }
  if (r.ID === 'TC-060') r.Action = r.Action.replace('5. Grab frames of the file at 0.0 s, 1.9 s and 2.1 s on the computer (ffmpeg)', '5. Play the file from the start on the computer');
  if (JSON.stringify(r) !== before) {
    r['Change Reason'] = r.Change === 'modified' ? `${r['Change Reason']}; ${VIS}: label checks taken out` : `${RULE}: ${VIS}: label checks taken out`;
    r.Change = 'modified';
  }
}

// The timeline groups' first rows (removed: they only checked the preview label) set up the project the next rows use.
for (const first of ['TC-063', 'TC-066', 'TC-069', 'TC-072', 'TC-075']) {
  const i = out.findIndex(r => r.ID === first);
  const next = out.slice(i + 1).find(r => r.Change !== 'removed' && r.Section === out[i].Section);
  if (!next || out[i].Change !== 'removed') continue;
  const lines = next.Precondition.split('\n');
  const j = lines.findIndex(l => /The same project with /.test(l));
  if (j < 0) continue;
  lines[j] = lines[j].replace(/The same project with [^\n]*/, out[i].Precondition);
  next.Precondition = lines.length > 1 ? lines.join('\n') : lines[0];
  next.Notes = [next.Notes, out[i].Notes.replace(/Q-10: [^.]*\.\s*/, '').replace('the rows after it in this group use the same project', 'the rows after it in this group use this project')].filter(Boolean).join(' ');
  if (next.Change === 'unchanged') { next.Change = 'modified'; next['Change Reason'] = `${RULE}: ${VIS}`; }
  next['Change Reason'] += `; takes over the project set-up of ${first} (removed)`;
}
for (const r of out) if (r.Change !== 'removed') r.Notes = r.Notes.replace('is TC-069 – TC-071, whose', 'is TC-070, whose');

// Every removed row now counts as gone for checklists, requirements and the control trace.
for (const r of out) if (r.Change === 'removed') REMOVED_SINGLE.add(r.ID);
for (const r of out) {
  if (r.Change === 'removed' || !r.Notes.startsWith('Checklist:')) continue;
  const was = r.Notes;
  r.Notes = r.Notes.replace(/\(([^)]*)\)/, (_m, list: string) => `(${list.split(', ').filter(id => !REMOVED_SINGLE.has(id)).join(', ')})`);
  if (r.Notes !== was && r.Change === 'unchanged') { r.Change = 'modified'; r['Change Reason'] = `${RULE}: removed rows taken out of the checklist`; }
}

const cols =['ID', 'Section', 'Precondition', 'Action', 'Expected Result', 'Priority', 'Spec Ref', 'Notes', 'Change', 'Change Reason'];
writeFileSync(join(DIR, 'draft.csv'), '\uFEFF' + writeRecords(cols, out));
const n = (c: string) => out.filter(r => r.Change === c).length;
console.log(`rows ${out.length}: removed ${n('removed')}, modified ${n('modified')}, unchanged ${n('unchanged')}`);

// --- requirements.md and control-trace.json, from the approved v10 copies
const NT = ' — NOT TESTABLE: the visible watermark (AI label, 「AIGC Watermark」 dialogs) is not part of iOS testing (REQ-060)';
const OUT_REQ = ['R-012', 'R-013', 'R-014', 'R-015', 'R-016', 'R-018', 'R-019', 'R-021', 'R-024', 'R-025', 'R-027', 'R-028',
  'R-030', 'R-035', 'R-037', 'R-038', 'R-040', 'R-041', 'R-042', 'R-043', 'R-045', 'R-046', 'R-057', 'R-058'];
const NA = 'n/a (visible watermark not tested on iOS, REQ-060)';
const gone = [...REMOVED_SINGLE];
const dropIds = (cell: string) => {
  const ids = cell.split(/,\s*/).filter(x => x && !gone.includes(x.trim()));
  return ids.length ? ids.join(', ') : NA;
};
// Kept rows no longer cite the requirements that left.
for (const r of out) {
  if (r.Change === 'removed') continue;
  const was = r['Spec Ref'];
  const [refs, ...rest] = was.split(';');
  const left = refs.split(/,\s*/).map(x => x.trim()).filter(x => x && !OUT_REQ.includes(x));
  if (!left.length) continue; // a row whose every requirement left keeps its refs (none expected)
  r['Spec Ref'] = [left.join(', '), ...rest.map(x => x.trim())].filter(Boolean).join('; ');
  if (r['Spec Ref'] !== was && r.Change === 'unchanged') { r.Change = 'modified'; r['Change Reason'] = `${RULE}: ${VIS}: its requirements taken out of Spec Ref`; }
}
writeFileSync(join(DIR, 'draft.csv'), '\uFEFF' + writeRecords(cols, out));

let req = readFileSync(join(TABLE, 'requirements.md'), 'utf8');
const intro = `Draft 20261221-200000 [Req: REQ-060]: the visible watermark is not part of iOS testing either (user, 2026-12-21:
「Remove them too」, of the rows that check the AI label and the 「AIGC Watermark」 dialogs). Removed: the label artwork and
placement rows, every row that only checks the label on a saved, shared or exported result or in a preview, the music and
export dialogs with 「Don’t show again」 (TC-054, TC-055, TC-083, TC-084, TC-126, TC-127 and the entries' dialog Cancel rows),
and the MUI rows (they walked only those dialogs). Rows that also check something else (credits, where a result lands,
C2PA, the spoken clip) keep that and lose the label lines and the frame grab; a dialog step reads 「if one shows」.
The label and dialog requirements are marked not testable.

## Settings entry`;
req = req.replace(/\n## Settings entry/, '\n' + intro);
req = req.split('\n').map(line => {
  const m = /^- (R-\d{3}) /.exec(line);
  if (m && OUT_REQ.includes(m[1]) && !line.includes('NOT TESTABLE'))
    return line.replace(/ Walked by[^.]*\. Walked by: [^.]*\.$/, '').replace(/ Walked by: [^.]*\.$/, '') + NT;
  if (line.startsWith('|') && gone.some(id => line.includes(id))) {
    const cells = line.split('|');
    const last = cells.length - 2;
    if (/TC-/.test(cells[last])) cells[last] = ' ' + dropIds(cells[last].trim()) + ' ';
    for (let i = 1; i < last; i++) {
      const had = /TC-/.test(cells[i]);
      cells[i] = cells[i].replace(/(?:,\s*)?\b(TC-\d{3})\b/g, (all, id) => gone.includes(id) ? '' : all).replace(/^\s*,\s*/, ' ');
      if (had && !cells[i].trim()) cells[i] = ' ' + NA + ' ';
    }
    return cells.join('|');
  }
  return line;
}).join('\n');
const NOROW = 'No row: the visible watermark is not part of iOS testing (REQ-060).';
req = req.split('\n').map(l => {
  const m = /^- (Q-\d+) /.exec(l);
  if (!m) return l;
  if (['Q-3', 'Q-4', 'Q-7', 'Q-8', 'Q-9', 'Q-10', 'Q-19', 'Q-20'].includes(m[1]))
    return l.replace(/\s*Rows: [^\n]*$/, '').replace(/ TC-126 ticks[^.]*\.[^.]*\./, '').replace(/ TC-082 \(switch Off\)[^.]*\./, '').replace(/ \(TC-126, TC-127\)/, '') + ' ' + NOROW;
  if (m[1] === 'Q-14') return l.replace(' (TC-009 – TC-013)', '');
  return l;
}).join('\n');
writeFileSync(join(DIR, 'requirements.md'), req);

const trace = JSON.parse(readFileSync(join(TABLE, 'control-trace.json'), 'utf8'));
for (const e of trace.entries) {
  if (typeof e.press !== 'string' || !/TC-/.test(e.press)) continue;
  const left = e.press.split(/,\s*/).filter((id: string) => !gone.includes(id));
  if (left.length) e.press = left.join(', ');
  else { e.press = 'n/a: the visible watermark (AI label, 「AIGC Watermark」 dialogs) is not part of iOS testing (REQ-060)'; e.how = 'n/a'; }
}
writeFileSync(join(DIR, 'control-trace.json'), JSON.stringify(trace, null, 2) + '\n');
