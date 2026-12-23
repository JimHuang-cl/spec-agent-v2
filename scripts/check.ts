// Validate a draft (or the approved table) before review.
// Usage: node scripts/check.ts <product>/<feature> <ios|android|pc|mac> [--draft <id>]
// Besides the table itself it checks the analysis coverage (skill: "Coverage passes", "Standing inputs"):
// - every Design flow arrow in specs/<set>/extracted/arrows.json has a requirement in requirements.md;
// - a requirement is covered by a row's Spec Ref, or by "Walked by: TC-…" naming an active row;
// - every open "table" entry of library/<product>/<feature>/requests.md for this platform is cited in requirements.md;
// - the "Job states", "Exit × stage" and "Error classes" grids in requirements.md have no empty cell and name only
//   existing, active rows (the last two from 2026-10-22, REQ-030);
// - every dated frame in specs/<set>/extracted/figma-frames.json says where it was read (REQ-030); a PDF-only analysis
//   (extracted/figma-pending.json, 2026-10-30) is a warning naming the Figma reads still owed;
// - a draft traces every annotation block (annotation-trace.json) and has the "Hidden clauses" and "Variants" grids
//   for the requirements that need them (user, 2026-10-22, REQ-032);
import { existsSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { CHANGES, COLUMNS, ROOT, arg, assertIds, draftsDir, featureDir, readManifest, readTable, tableDir } from './lib/library.ts';
import { parseCsv } from './lib/csv.ts';
import { isPmQuestion, parseQuestions, readAnswers, readSettled } from './lib/questions.ts';
import { pmProblems } from './lib/pm-questions.ts';
import { linkBlocks } from './lib/links.ts';
import { lintRegressions, skillDiffs, platformRegressions, provenanceErrors } from './lib/skills.ts';
import { KB_ID, applicable, knowledgeHash, loadKnowledge } from './lib/knowledge.ts';
import { linkProblems } from './lib/roadmap-links.ts';

const [feature, platform] = process.argv.slice(2);
if (!feature || !platform) { console.error('Usage: node scripts/check.ts <product>/<feature> <ios|android|pc|mac> [--draft <id>]'); process.exit(2); }
assertIds(feature, platform);
const draft = arg('draft');
const dir = draft ? join(draftsDir(feature, platform), draft) : tableDir(feature, platform);
const csv = join(dir, draft ? 'draft.csv' : 'cases.csv');
const errors: string[] = [], warnings: string[] = [];
if (!existsSync(csv)) { console.error(`Missing ${csv}`); process.exit(1); }
const header = parseCsv(readFileSync(csv, 'utf8'))[0].map(h => h.trim());
for (const c of COLUMNS) if (!header.includes(c)) errors.push(`Missing column "${c}"`);
const rows = readTable(csv);
const reqPath = join(dir, 'requirements.md');
const reqText = existsSync(reqPath) ? readFileSync(reqPath, 'utf8') : null;
const questions = parseQuestions(reqText ?? '');
const reqIds = reqText ? new Set(reqText.match(/\bR-\d{3,}\b/g) ?? []) : null;
if (!reqIds) warnings.push('No requirements.md next to the table; Spec Ref cannot be checked.');
const seen = new Set<string>();
rows.forEach((r, i) => {
  const at = `row ${i + 2}${r.ID ? ` (${r.ID})` : ''}`;
  if (!r.ID) errors.push(`${at}: empty ID`);
  else if (seen.has(r.ID)) errors.push(`${at}: duplicate ID`);
  seen.add(r.ID);
  if (r.Change === 'removed') return;
  if (!r.Action) errors.push(`${at}: empty Action`);
  if (!r['Expected Result']) errors.push(`${at}: empty Expected Result`);
  if (!r.Section) warnings.push(`${at}: empty Section`);
  if (r.Priority && !/^P[1-3]$/.test(r.Priority)) warnings.push(`${at}: Priority should be P1, P2 or P3`);
  for (const f of ['Precondition', 'Action', 'Expected Result']) {
    // Numbered runs anywhere; in Action also chained steps ("…, then …", "Tap X. Tap Y.", "Tap X; tap Y"); in Precondition chained "then".
    const lines = (r[f] ?? '').split('\n').map(l => l.replace(/^\s*\d+[.)]\s+/, '').replace(/\([^()]*\)|「[^」]*」|"[^"]*"/g, '…').replace(/\b(e\.g|i\.e|etc)\./gi, '$1'));
    const runs = (l: string) => /(^|\s)\d+[.)]\s.*\s\d+[.)]\s/.test(l)
      || (f !== 'Expected Result' && /\bthen\b/i.test(l))
      || (f === 'Action' && /[.;]\s+(?:[A-Z「]|tap\b|open\b|go\b|send\b|type\b|select\b|swipe\b|scroll\b|press\b)/.test(l));
    if (lines.some(runs)) warnings.push(`${at}: ${f} runs several steps together on one line; put each step on its own numbered line (formats.md, one step per line)`);
  }
  // One item per line in Precondition and Expected Result (user, 2026-11-12): no top-level ";" and no two sentences on
  // one line. A cell laid out as a header line ("…:") with a list under it, or an Expected Result numbered by step, is left as it is.
  for (const f of ['Precondition', 'Expected Result']) {
    const cell = (r[f] ?? '').trim();
    const raw = cell.split('\n').map(l => l.trim()).filter(Boolean);
    if (raw.some(l => /:$/.test(l)) || (f === 'Expected Result' && raw.some(l => /^\d+[.)]\s/.test(l)))) continue;
    let masked = raw.map(l => l.replace(/^\d+[.)]\s+/, '')).join('\n');
    for (let prev = ''; prev !== masked;) { prev = masked; masked = masked.replace(/\([^()]*\)|\[[^[\]]*\]|「[^「」]*」|"[^"\n]*"|`[^`\n]*`/g, '…'); }
    const joined = masked.replace(/\b(e\.g|i\.e|etc|vs|approx|No|Fig|min|max|sec|cf)\./gi, '$1').split('\n')
      .some(l => l.includes(';') || /[^.][.!?]\s+[A-Z「]/.test(l));
    if (joined) warnings.push(`${at}: ${f} joins several items on one line (";" or two sentences); put each on its own line (formats.md, one item per line)`);
  }
  // MUI rows (user, 2026-11-25): their long Expected Result is numbered line by line, not only broken into lines (mui.md §2)
  if (r.Section === 'MUI') {
    const lines = (r['Expected Result'] ?? '').split('\n').map(l => l.trim()).filter(Boolean);
    if (lines.length > 1 && lines.some(l => !/^\d+[.)]\s/.test(l))) warnings.push(`${at}: MUI Expected Result has unnumbered lines; number every line (mui.md, Numbered lines)`);
  }
  if (!r['Spec Ref']) errors.push(`${at}: empty Spec Ref (every case must trace to a requirement)`);
  else if (reqIds) for (const id of r['Spec Ref'].match(/\bR-\d{3,}\b/g) ?? []) if (!reqIds.has(id)) errors.push(`${at}: Spec Ref ${id} is not in requirements.md`);
  if (draft && r.Change && !CHANGES.includes(r.Change)) errors.push(`${at}: Change must be one of ${CHANGES.join(', ')}`);
});
const active = new Set(rows.filter(r => r.Change !== 'removed').map(r => r.ID));
const tcRefs = (s: string) => {
  const out: string[] = [];
  for (const m of s.matchAll(/\bTC-(\d{3,})(?:\s*[–-]\s*TC-(\d{3,}))?/g)) {
    const a = +m[1], b = m[2] ? +m[2] : a;
    for (let n = a; n <= b; n++) out.push(`TC-${String(n).padStart(m[1].length, '0')}`);
  }
  return out;
};

if (reqText && reqIds) {
  // Requirements covered by a Spec Ref or by "Walked by: TC-…".
  const used = new Set(rows.filter(r => r.Change !== 'removed').flatMap(r => r['Spec Ref']?.match(/\bR-\d{3,}\b/g) ?? []));
  for (const line of reqText.split('\n')) {
    const id = line.match(/^- (R-\d{3,})\b/)?.[1];
    const walked = line.match(/Walked by: ([^.]*)/)?.[1];
    if (!id || !walked) continue;
    const by = tcRefs(walked);
    if (!by.length) errors.push(`${id}: "Walked by" names no case`);
    for (const tc of by) if (!active.has(tc)) errors.push(`${id}: walked by ${tc}, which is not an active row`);
    if (by.some(tc => active.has(tc))) used.add(id);
  }
  const unused = [...reqIds].filter(id => !used.has(id) && !new RegExp(`^- ${id}\\b.*NOT TESTABLE`, 'm').test(reqText));
  if (unused.length) warnings.push(`Requirements with no case: ${unused.join(', ')} (fine only if each is marked not testable in requirements.md)`);
  // Device questions are observed by a row (user, 2026-11-25): the next run then reaches it and can determine or file
  // it. One no row can observe (an unread spec file) ends "No row: <why>".
  // A row observes a question when the question names it, or names a requirement an active row cites. Questions already
  // settled (answered, filed as an eBug or determined by a run: question-answers.json, question-status.json) are not held to it.
  const answered = readAnswers(feature, platform), settledQ = readSettled(tableDir(feature, platform));
  errors.push(...pmProblems(questions, rows));
  const unobserved = questions.filter(q => !isPmQuestion(q) && !/\bNo row:/i.test(q.text) && !answered[q.id] && !['determined', 'filed'].includes(settledQ[q.id]?.state ?? '')
    && !tcRefs(q.text).some(tc => active.has(tc)) && !(q.text.match(/\bR-\d{3,}\b/g) ?? []).some(id => used.has(id))).map(q => q.id);
  if (unobserved.length) warnings.push(`Open questions no row observes: ${unobserved.join(', ')}; add a row that records what the app does on each and name its TC id in the question, or end the question "No row: <why none can exist>" (analysis.md, Open questions)`);

  // Flow arrows of the spec set.
  const specFolder = draft
    ? JSON.parse(readFileSync(join(dir, 'spec.json'), 'utf8')).spec_folder
    : readManifest(feature, platform)?.spec_folder;
  const arrowsPath = specFolder ? join(featureDir(feature), specFolder, 'extracted', 'arrows.json') : '';
  if (arrowsPath && existsSync(arrowsPath)) {
    const arrows: { arrow: string; not_flow?: string }[] = JSON.parse(readFileSync(arrowsPath, 'utf8')).arrows;
    const missing = arrows.filter(a => !a.not_flow && !reqText.includes(`flow arrow ${a.arrow} `)).map(a => a.arrow);
    if (missing.length) errors.push(`Flow arrows with no requirement (${missing.length}): ${missing.join(', ')}`);
  } else warnings.push(`No arrows.json for ${specFolder ?? 'this spec set'}: flow-arrow coverage not checked (coverage pass 1 writes it)`);

  // Request ledger.
  const ledgerPath = join(featureDir(feature), 'requests.md');
  if (existsSync(ledgerPath)) {
    for (const line of readFileSync(ledgerPath, 'utf8').split('\n')) {
      const cells = line.split('|').map(c => c.trim());
      if (!/^REQ-\d{3,}$/.test(cells[1] ?? '')) continue;
      const [, id, , , , kind, plat, status] = cells;
      if (kind !== 'table' || /^superseded/i.test(status) || !(plat === 'both' || plat === platform)) continue;
      if (/not started/i.test(status)) continue;
      if (!new RegExp(`\\b${id}\\b`).test(reqText)) errors.push(`Request ${id} (table, ${plat}) is not cited in requirements.md`);
    }
  } else warnings.push(`No library/${feature}/requests.md: request ledger not checked`);

  // Coverage grids: Job states (pass 2), Exit × stage (pass 8) and Error classes (pass 2), REQ-030.
  const checkGrid = (name: string, required: boolean) => {
    const esc = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const grid = reqText.match(new RegExp(`\\n#+ ${esc}\\n[\\s\\S]*?\\n(\\|[^\\n]*\\n(?:\\|[^\\n]*\\n?)+)`))?.[1];
    if (!grid) { (required ? errors : warnings).push(`No "${name}" grid in requirements.md`); return; }
    const [head, , ...body] = grid.trim().split('\n').map(l => l.split('|').slice(1, -1).map(c => c.trim()));
    for (const r of body) r.forEach((cell, i) => {
      if (!cell) errors.push(`${name}: empty cell "${r[0]}" × "${head[i]}" (name the rows, or n/a with the reason)`);
      for (const tc of tcRefs(cell)) if (!active.has(tc)) errors.push(`${name}: "${r[0]}" × "${head[i]}" names ${tc}, which is not an active row`);
    });
  };
  checkGrid('Job states', false);
  checkGrid('Exit × stage', false);
  checkGrid('Error classes', false);

  // Figma dated frames (Reading the spec, step 8): each one says where it was read.
  const figmaPath = specFolder ? join(featureDir(feature), specFolder, 'extracted', 'figma-frames.json') : '';
  const pendingPath = specFolder ? join(featureDir(feature), specFolder, 'extracted', 'figma-pending.json') : '';
  if (pendingPath && existsSync(pendingPath)) {
    // PDF-only analysis (Reading the spec, "No Figma access"): the Figma reads are owed, not skipped
    const p: { since?: string; reason?: string; owed?: string[] } = JSON.parse(readFileSync(pendingPath, 'utf8'));
    warnings.push(`PDF-only analysis since ${p.since ?? '?'} (${p.reason ?? 'no Figma access'}): Figma reads owed: ${(p.owed ?? []).join(', ') || 'steps 8 and 10'} (figma-pending.json)`);
    // The other platform's Figma is not read for this one: each platform is its own feature (SKILL.md step 0, 2026-12-08)
  } else if (figmaPath && existsSync(figmaPath)) {
    const frames: { label: string; read?: string }[] = JSON.parse(readFileSync(figmaPath, 'utf8')).frames ?? [];
    const unread = frames.filter(f => !f.read?.trim()).map(f => f.label);
    if (unread.length) errors.push(`Figma dated frames not read yet: ${unread.join(', ')} (figma-frames.json)`);
  } else warnings.push(`No figma-frames.json for ${specFolder ?? 'this spec set'}: Figma dated frames not compared with the PDF (Reading the spec, step 8)`);

  // Control trace (REQ-038): every tappable control of the Figma inventory is pressed by a row; inputs are also dismissed.
  const invPath = specFolder ? join(featureDir(feature), specFolder, 'extracted', 'inventory.json') : '';
  const tracePath = join(dir, 'control-trace.json');
  if (invPath && existsSync(invPath)) {
    if (!existsSync(tracePath)) (draft ? errors : warnings).push(`No control-trace.json: run node scripts/controls.ts ${feature} ${platform}${draft ? ` --draft ${draft}` : ''} and trace every control (REQ-038)`);
    else {
      const entries: { group: string; kind: string; name: string; label: string; press: string; dismiss?: string }[] = JSON.parse(readFileSync(tracePath, 'utf8')).entries;
      const untraced = entries.filter(e => !e.press?.trim());
      if (untraced.length) (draft ? errors : warnings).push(`Controls with no pressing row (${untraced.length} of ${entries.length}): ${untraced.slice(0, 8).map(e => `${e.group} ${e.name}${e.label ? ` 「${e.label.slice(0, 20)}」` : ''}`).join(', ')}${untraced.length > 8 ? ', …' : ''}`);
      const noDismiss = entries.filter(e => e.kind === 'input' && e.press?.trim() && !/^n\/a:/.test(e.press) && !e.dismiss?.trim());
      if (noDismiss.length) (draft ? errors : warnings).push(`Inputs with no dismissing row (${noDismiss.length}): ${noDismiss.slice(0, 8).map(e => e.group).join(', ')}`);
      for (const e of entries) for (const f of ['press', 'dismiss'] as const) {
        const v = e[f]?.trim() ?? '';
        if (!v || /^n\/a:\s*\S/.test(v)) continue;
        const tcs = tcRefs(v);
        if (!tcs.length) errors.push(`Control ${e.group}: ${f} must be TC-… or n/a: <why> (got "${v.slice(0, 40)}")`);
        for (const tc of tcs) if (!active.has(tc)) errors.push(`Control ${e.group}: ${f} names ${tc}, which is not an active row`);
      }
    }
  }
}

// Analysis passes that find spec rules on their own (user, 2026-10-22, REQ-032), for drafts:
// - annotation-trace.json (scripts/annotations.ts): every annotation block on the spec boards is traced;
// - "Hidden clauses" grid (pass 9): every requirement with a clause the screen does not show names how it is observed
//   and the rows that check it;
// - "Variants" grid (pass 10): a rule stated for several tiers / models / languages has a row per variant.
const HIDDEN = /\b(not run|does not run|doesn't run|reruns?|only (?:the )?failed|submit(?:ted|s)?|upload(?:ed|s)?|is sent|are sent|only the cropped|server[- ]?(?:side|configured|set)|backend|remote[- ]?config(?:ured)?|Firebase|STT|TTS|speech-to-text|kept on the device|stored on|cached|analytics)\b/i;
const TIERS = /\b(Free|Pro\+|Pro|Premium)(?![\w+])/g;
const VARIANT = /\b(?:each|every|per|all) (?:tier|language|model)s?\b|\bENU, CHT\b|\bBest \/ Standard \/ Fast\b/i;
if (draft && reqText) {
  const specFolder = JSON.parse(readFileSync(join(dir, 'spec.json'), 'utf8')).spec_folder;
  const reqLines = [...reqText.matchAll(/^- (R-\d{3,})\b(.*)$/gm)].map(m => ({ id: m[1], text: m[2] }))
    .filter(r => !/NOT TESTABLE/.test(r.text) && !/flow arrow/.test(r.text));
  const qIds = new Set(reqText.match(/\bQ-A?\d+\b/g) ?? []);

  if (existsSync(join(featureDir(feature), specFolder, 'extracted', 'boards'))) {
    const tracePath = join(dir, 'annotation-trace.json');
    if (!existsSync(tracePath)) errors.push(`No annotation-trace.json: run node scripts/annotations.ts ${feature} ${platform} --draft ${draft} and trace every block (REQ-032)`);
    else {
      const blocks: { id: string; trace: string }[] = JSON.parse(readFileSync(tracePath, 'utf8')).blocks;
      // every item of a linked table (extracted/links.json) is a block of its own (REQ-058)
      const lost = linkBlocks(join(featureDir(feature), specFolder, 'extracted')).filter(lb => !blocks.some(b => b.id === lb.id)).map(lb => lb.id);
      if (lost.length) errors.push(`Linked-table items missing from annotation-trace.json (${lost.length}): ${lost.slice(0, 5).join(', ')}; rerun node scripts/annotations.ts ${feature} ${platform} --draft ${draft}`);
      const untraced = blocks.filter(b => !b.trace?.trim()).map(b => b.id);
      if (untraced.length) errors.push(`Annotation blocks not traced (${untraced.length} of ${blocks.length}): ${untraced.slice(0, 10).join(', ')}${untraced.length > 10 ? ', …' : ''}`);
      for (const b of blocks) {
        const t = b.trace?.trim() ?? '';
        if (!t) continue;
        if (/^NEW\b/.test(t)) { errors.push(`Annotation ${b.id}: still "NEW"; write the requirement and trace the block to it`); continue; }
        if (/^(label|ui|older|held):\s*\S/.test(t)) continue;
        const rs = t.match(/\bR-\d{3,}\b/g) ?? [], qs = t.match(/\bQ-A?\d+\b/g) ?? [];
        if (!rs.length && !qs.length) errors.push(`Annotation ${b.id}: trace must be R-…, Q-n, label: / ui: / older: / held: <why> (got "${t.slice(0, 40)}")`);
        for (const r of rs) if (!reqIds?.has(r)) errors.push(`Annotation ${b.id}: ${r} is not in requirements.md`);
        for (const q of qs) if (!qIds.has(q)) errors.push(`Annotation ${b.id}: ${q} is not in requirements.md`);
      }
    }
  }

  const gridRows = (name: string) => {
    const g = reqText.match(new RegExp(`\\n#+ ${name}\\n[\\s\\S]*?\\n(\\|[^\\n]*\\n(?:\\|[^\\n]*\\n?)+)`))?.[1];
    return g ? g.trim().split('\n').slice(2).map(l => l.split('|').slice(1, -1).map(c => c.trim())) : null;
  };
  const hidden = reqLines.filter(r => HIDDEN.test(r.text));
  const hg = gridRows('Hidden clauses');
  if (hidden.length && !hg) errors.push(`No "Hidden clauses" grid in requirements.md (pass 9); it must list ${hidden.map(r => r.id).join(', ')}`);
  if (hg) {
    for (const r of hidden) if (!hg.some(c => c[0] === r.id)) errors.push(`Hidden clauses: ${r.id} is missing (its text names a clause the screen may not show)`);
    for (const [id, clause, evidence, by] of hg) {
      if (!clause || !evidence || !by) { errors.push(`Hidden clauses: ${id} needs the clause, how it is observed and the rows`); continue; }
      const tcs = tcRefs(by);
      if (!tcs.length && !/^n\/a \(/.test(by)) errors.push(`Hidden clauses: ${id} names no row`);
      for (const tc of tcs) if (!active.has(tc)) errors.push(`Hidden clauses: ${id} names ${tc}, which is not an active row`);
    }
  }
  const variants = reqLines.filter(r => new Set(r.text.match(TIERS) ?? []).size >= 2 || VARIANT.test(r.text));
  const vg = gridRows('Variants');
  if (variants.length && !vg) errors.push(`No "Variants" grid in requirements.md (pass 10); it must list ${variants.map(r => r.id).join(', ')}`);
  if (vg) {
    for (const r of variants) {
      const mine = vg.filter(c => c[0] === r.id);
      const need = Math.max(2, new Set(r.text.match(TIERS) ?? []).size);
      if (!mine.length) errors.push(`Variants: ${r.id} is missing (it states a rule for several tiers, models or languages)`);
      else if (mine.length < need && !mine.some(c => /^n\/a \(/.test(c[2] ?? ''))) errors.push(`Variants: ${r.id} lists ${mine.length} variant(s), needs ${need} (one line per variant)`);
    }
    for (const [id, variant, by] of vg) {
      if (!variant || !by) { errors.push(`Variants: ${id} needs the variant and its rows`); continue; }
      const tcs = tcRefs(by);
      if (!tcs.length && !/^n\/a \(/.test(by)) errors.push(`Variants: ${id} × ${variant} names no row`);
      for (const tc of tcs) if (!active.has(tc)) errors.push(`Variants: ${id} × ${variant} names ${tc}, which is not an active row`);
    }
  }
  // "Repeated screens" grid (pass 10, user 2026-11-27): a board drawing two or more screens with the same name (dark /
  // light, landscape, update copies) has a line per name saying what differs and the rows that check each copy, or
  // `same: <why>` / `older: <why>`; Screen `*` with same: / older: covers a whole board of flow repeats. Christmas v2
  // read one of two 「IAP_year」 frames and missed the light-mode card (DRA262611P0331).
  const invFile = join(featureDir(feature), specFolder, 'extracted', 'inventory.json');
  if (existsSync(invFile)) {
    const screens: { board: string; name: string }[] = JSON.parse(readFileSync(invFile, 'utf8')).screens ?? [];
    const counts = new Map<string, { board: string; name: string; n: number }>();
    for (const s of screens) {
      const k = `${s.board}\u0000${s.name}`;
      const c = counts.get(k) ?? { board: s.board, name: s.name, n: 0 };
      c.n++; counts.set(k, c);
    }
    const repeated = [...counts.values()].filter(c => c.n > 1);
    const rg = gridRows('Repeated screens');
    const SKIP = /^(same|older):\s*\S/;
    if (repeated.length && !rg) errors.push(`No "Repeated screens" grid in requirements.md (pass 10): ${repeated.length} screen name(s) are drawn more than once on a board, e.g. ${repeated.slice(0, 4).map(c => `${c.board} 「${c.name}」 ×${c.n}`).join(', ')}`);
    if (rg) {
      const missing = repeated.filter(c => !rg.some(([b, s, , by]) => b === c.board && (s === c.name || (s === '*' && SKIP.test(by ?? '')))));
      if (missing.length) errors.push(`Repeated screens: ${missing.length} not listed: ${missing.slice(0, 8).map(c => `${c.board} 「${c.name}」 ×${c.n}`).join(', ')}${missing.length > 8 ? ', …' : ''}`);
      for (const [board, screen, differs, by] of rg) {
        const v = by?.trim() ?? '';
        if (SKIP.test(v)) continue;
        if (screen === '*') { errors.push(`Repeated screens: ${board} * must be same: or older: <why>`); continue; }
        if (!differs) errors.push(`Repeated screens: ${board} 「${screen}」 needs what differs between the copies`);
        const tcs = tcRefs(v);
        if (!tcs.length) errors.push(`Repeated screens: ${board} 「${screen}」 must name rows (TC-…) or same: / older: <why>`);
        for (const tc of tcs) if (!active.has(tc)) errors.push(`Repeated screens: ${board} 「${screen}」 names ${tc}, which is not an active row`);
      }
    }
  }
  // "Combinations" grid (pass 10, user 2026-11-10, REQ-008): when the user can choose two or more settings that change
  // what the feature makes, every combination of their values is a row. The grid's `- Setting <name>: a, b, c` lines
  // give the values; every combination (`name=value · name=value …`, in the settings' order) names its rows or
  // `n/a (<why>)` (a combination the spec says cannot be chosen).
  const settingNames = new Set([...(vg ?? []).map(c => c[1]?.match(/^\s*([^=]+?)\s*=/)?.[1]?.trim().toLowerCase()).filter(Boolean)]);
  const combText = reqText.match(/\n#+ Combinations\n([\s\S]*?)(?=\n#+ |\s*$)/)?.[1];
  // Variant names that are not settings the user chooses together (the room a rule holds in, the account tier, the
  // entry, the appearance) are declared `- Not combined: a, b (<why>)` in the grid; only the rest need the cross
  // product (2026-11-11, phd/batch-editing REQ-011).
  const notCombined = new Set([...(combText ?? '').matchAll(/^- Not combined:\s*([^(\n]+?)\s*\(([^)\n]+)\)\s*$/gm)].flatMap(m => m[1].split(',').map(s => s.trim().toLowerCase())));
  for (const n of notCombined) settingNames.delete(n);
  if (combText && /^- Not combined:/m.test(combText) && !notCombined.size) errors.push('Combinations: write "- Not combined: a, b (<why>)", with the reason in brackets');
  if (settingNames.size >= 2 && !/^- Setting /m.test(combText ?? '')) errors.push(`No "Combinations" grid in requirements.md (pass 10): the Variants grid lists the settings ${[...settingNames].join(', ')}, so every combination of their values needs its row (or declare the ones not chosen together: "- Not combined: a, b (<why>)")`);
  if (combText && /^- Setting /m.test(combText)) {
    const settings = [...combText.matchAll(/^- Setting ([^:]+):\s*(.+)$/gm)].map(m => ({ name: m[1].trim(), values: m[2].split(',').map(v => v.trim()).filter(Boolean) }));
    if (settings.length < 2) errors.push('Combinations: list each setting as "- Setting <name>: a, b, c" (two or more settings)');
    const key = (s: string) => s.split('·').map(p => p.trim().replace(/\s*=\s*/, '=').toLowerCase()).join(' · ');
    const lines = new Map<string, string>();
    for (const l of combText.split('\n').filter(l => /^\|/.test(l)).slice(2)) {
      const [combo, by] = l.split('|').slice(1, -1).map(c => c.trim());
      if (combo) lines.set(key(combo), by ?? '');
    }
    let combos: string[][] = [[]];
    for (const s of settings) combos = combos.flatMap(c => s.values.map(v => [...c, `${s.name}=${v}`]));
    const missing: string[] = [];
    if (settings.length >= 2) for (const c of combos) {
      const by = lines.get(key(c.join(' · ')));
      if (by === undefined) { missing.push(c.join(' · ')); continue; }
      const tcs = tcRefs(by);
      if (!tcs.length && !/^n\/a \(/.test(by)) errors.push(`Combinations: ${c.join(' · ')} names no row`);
      for (const tc of tcs) if (!active.has(tc)) errors.push(`Combinations: ${c.join(' · ')} names ${tc}, which is not an active row`);
    }
    if (missing.length) errors.push(`Combinations: ${missing.length} of ${combos.length} combination(s) missing, e.g. ${missing.slice(0, 3).join('; ')}`);
  }
}

// Domain knowledge (user, 2026-11-03, domain-knowledge skill): every [KB: K…] citation resolves to a current entry,
// every applicable spec/team rule is cited or listed n/a in "Domain rules", and the draft read the current brief.
{
  const kb = loadKnowledge(feature);
  for (const p of kb.problems) warnings.push(`Knowledge: ${p} (node scripts/knowledge.ts ${feature} --check)`);
  const byId = new Map(kb.entries.map(e => [e.id, e]));
  const { shown } = applicable(kb.entries, { platform, use: 'analysis' });
  if (reqText) {
    for (const id of new Set(reqText.match(KB_ID) ?? [])) {
      const e = byId.get(id);
      if (!e) errors.push(`requirements.md cites ${id}, which is not a knowledge entry for ${feature}`);
      else if (e.status !== 'current') errors.push(`requirements.md cites ${id}, which is ${e.status}`);
    }
    const uncited = shown.filter(e => e.kind === 'rule' && e.authority !== 'observed' && !new RegExp(`\\b${e.id}\\b`).test(reqText));
    if (uncited.length) (draft ? errors : warnings).push(`Domain rules not cited in requirements.md (cite [KB: …] or list n/a under "Domain rules"): ${uncited.map(e => `${e.id} ${e.title}`).join(', ')}`);
  }
  if (draft && kb.entries.length) {
    const snap = join(dir, 'knowledge.md');
    const was = existsSync(snap) ? readFileSync(snap, 'utf8').match(/knowledge hash: (\w+)/)?.[1] : undefined;
    if (!existsSync(snap)) warnings.push(`No knowledge.md in the draft: node scripts/knowledge.ts ${feature} ${platform} --for analysis --out ${relative(ROOT, snap)}, then read it (Standing inputs 6)`);
    else if (was !== knowledgeHash(shown)) warnings.push(`Domain knowledge changed since the draft wrote knowledge.md: re-run knowledge.ts --out and re-read the changed entries`);
  }
}

const skillDrift = skillDiffs();
for (const error of provenanceErrors()) warnings.push(`Skill provenance: ${error}`);
if (skillDrift.length) warnings.push(`.codex/skills differs from .claude/skills (${skillDrift.length} file(s), e.g. ${skillDrift[0]}): run node scripts/sync-skills.ts`);
// Product-neutral skills (user, 2026-12-01): a skill file gained product, feature or ticket mentions
const skillSpecific = lintRegressions();
// Platform-neutral shared references (user, 2026-12-08): a shared skill file gained one platform's tooling
const skillPlatform = platformRegressions();
if (skillPlatform.length) warnings.push(`${skillPlatform.length} shared skill file(s) hold more of one platform's tooling than their baseline (e.g. ${skillPlatform[0].file}): move it to the skill's -ios.md / -android.md file (node scripts/skill-lint.ts)`);
if (skillSpecific.length) warnings.push(`${skillSpecific.length} skill file(s) name a product, feature or ticket beyond their baseline (e.g. ${skillSpecific[0].file}): move it to library/<product>/profile/ (node scripts/skill-lint.ts)`);

// The table's link to the Kanban roadmap (user, 2026-12-09): a table the Dashboard cannot place, or places under the
// wrong version, is reported on every check (lib/roadmap-links.ts; fix in the feature's release.json, then
// node scripts/roadmap.ts <product> links). A first draft counts too (user, 2026-12-22): the
// Dashboard lists it.
try {
  for (const p of linkProblems(feature.split('/')[0], { feature, platform }))
    warnings.push(`Roadmap link (${p.kind}): ${p.text}${p.suggest ? ` → release.json "${platform}": { "version": "${p.suggest.version}", "items": ${JSON.stringify(p.suggest.items)} }` : ''}`);
} catch (e) { warnings.push(`Roadmap link not checked: ${(e as Error).message}`); }

const pm = questions.filter(isPmQuestion).map(q => q.id);
console.log(JSON.stringify({ table: csv, rows: rows.length, errors, warnings,
  ...(pm.length ? { pm_questions: pm, pm_preview: `node scripts/kc-pm.ts ${feature} ${platform}${draft ? ' --draft ' + draft : ''}` } : {}),
}, null, 2));
process.exit(errors.length ? 1 : 0);
