// A local preview is the default. Network access requires --check or --send Q-n.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { filedQuestions, openDrafts } from './lib/boards.ts';
import { clientError, interactive, pmPreview, type Target } from './lib/kc-client.ts';
import { assertIds, draftsDir, listFeatures, PLATFORMS, platformName, productOf, tableDir } from './lib/library.ts';
import { confirmUnsent, linkPm, pmProblems, pmStatus, reservePm } from './lib/pm-questions.ts';
import { productJson, type PlatformSettings } from './lib/profile.ts';
import { isPmQuestion, parseQuestions, pmText, readAnswers, readSettled } from './lib/questions.ts';

const usage = 'node scripts/kc-pm.ts [<product>/<feature> <platform> [--draft <id>]] --dry-run\n' +
  'node scripts/kc-pm.ts <product>/<feature> <platform> [--draft <id>] [--check | --send Q-n | --link Q-n <number> | --confirm-unsent Q-n] [--it-sha256 <verified fingerprint>]';

export function options(argv: string[]) {
  const [feature, platform, ...args] = argv;
  assertIds(feature, platform);
  let draft = '', pin: string | undefined, id = '', number = '', mode = 'preview';
  while (args.length) {
    const arg = args.shift();
    if (arg === '--draft' && !draft && /^[\w-]+$/.test(args[0] ?? '') && !args[0].startsWith('-')) draft = args.shift()!;
    else if (arg === '--it-sha256' && !pin && /^[\da-f:]+$/i.test(args[0] ?? '')) pin = args.shift();
    else if (mode === 'preview' && (arg === '--send' || arg === '--link' || arg === '--check' || arg === '--confirm-unsent')) {
      mode = arg.slice(2);
      if (mode !== 'check') {
        id = args.shift() ?? '';
        if (!/^Q-\d+$/.test(id)) throw new Error(usage);
      }
      if (mode === 'link') {
        number = args.shift() ?? '';
        if (!/^[1-9]\d*$/.test(number)) throw new Error(usage);
      }
    } else throw new Error(usage);
  }
  return { feature, platform, draft, pin, id, number, mode };
}

export function projectId(feature: string, platform: string): string {
  const config = productJson(productOf(feature))?.[platform] as PlatformSettings | undefined;
  return config?.kc_project ?? '';
}

function source(feature: string, platform: string, draft: string) {
  const table = tableDir(feature, platform);
  const dir = draft ? join(draftsDir(feature, platform), draft) : table;
  const qs = parseQuestions(readFileSync(join(dir, 'requirements.md'), 'utf8'));
  const errors = pmProblems(qs, []);
  if (errors.length) throw new Error(errors.join('\n'));
  const answers = readAnswers(feature, platform), settled = readSettled(table), filed = filedQuestions(feature, platform);
  const tagged = qs.filter(isPmQuestion).map(q => ({
    q, ...pmStatus(table, q, answers[q.id], settled[q.id], filed[q.id]),
  }));
  return { qs, tagged, answers, settled, filed };
}

export function queue(feature: string, platform: string, draft = '') {
  return source(feature, platform, draft).tagged;
}

export function questionText(feature: string, platform: string, text: string) {
  return '[' + feature + ' · ' + platformName(platform) + '] ' + text;
}

// An unmarked question can be a device check, an access issue or an old decision. It cannot become
// an outgoing request by running this inventory. The live queue alone selects [PM] questions.
function previewTable(feature: string, platform: string, draft: string) {
  const { qs, tagged, answers, settled, filed } = source(feature, platform, draft);
  const project = projectId(feature, platform);
  const previews = tagged.filter(item => item.state === 'pm-pending' && project).map(({ q }) => ({
    id: q.id, tool: 'ask_question', arguments: pmPreview(questionText(feature, platform, pmText(q))),
  }));
  const review = qs.filter(q => !isPmQuestion(q) && !answers[q.id] && !filed[q.id]?.length &&
    !['determined', 'filed'].includes(settled[q.id]?.state ?? ''))
    .map(q => ({ id: q.id, state: settled[q.id]?.state ?? 'open', localText: q.text }));
  const held = tagged.filter(x => x.state !== 'pm-pending' || !project)
    .map(x => ({ id: x.q.id, state: x.state === 'pm-pending' ? 'missing-project' : x.state }));
  return { feature, platform, draft: draft || null, project: project || null, questions: qs.length,
    previews, review, held, excluded: qs.length - tagged.length - review.length };
}

export function dryRun(args: string[]) {
  const tables: ReturnType<typeof previewTable>[] = [];
  if (args.length) {
    const { feature, platform, draft, mode, pin } = options(args);
    if (mode !== 'preview' || pin) throw new Error(usage);
    tables.push(previewTable(feature, platform, draft));
  } else {
    for (const feature of listFeatures()) for (const platform of PLATFORMS) {
      const draft = openDrafts(feature, platform).at(-1) ?? '';
      if (draft || existsSync(join(tableDir(feature, platform), 'requirements.md')))
        tables.push(previewTable(feature, platform, draft));
    }
  }
  const total = (count: (t: typeof tables[number]) => number) => tables.reduce((sum, t) => sum + count(t), 0);
  return { offline: true, totals: { tables: tables.length, questions: total(t => t.questions),
    previews: total(t => t.previews.length), review: total(t => t.review.length),
    held: total(t => t.held.length), excluded: total(t => t.excluded) }, tables };
}

export async function main(argv: string[], connect = interactive) {
  if (argv.includes('--help')) { console.log(usage); return; }
  if (argv.includes('--dry-run')) {
    if (argv.at(-1) !== '--dry-run' || argv.slice(0, -1).includes('--dry-run')) throw new Error(usage);
    console.log(JSON.stringify(dryRun(argv.slice(0, -1)), null, 2));
    return;
  }
  const { feature, platform, draft, mode, id, pin, number } = options(argv);
  const project = projectId(feature, platform), table = tableDir(feature, platform);
  const load = () => queue(feature, platform, draft);
  const items = load();
  console.log(feature, platformName(platform), draft || 'approved', '→', project || 'no KC project configured');
  if (mode === 'preview') {
    for (const { q, state, reference } of items)
      console.log(q.id, state, reference, pmText(q));
    console.log(items.length + ' PM question(s). Local preview only.');
    return;
  }
  if (!/^[\w.-]+$/.test(project)) throw new Error('Set kc_project for this product and platform in product.json first.');
  const target: Target = { project };
  if (id) {
    const item = items.find(x => x.q.id === id);
    if (!item) throw new Error(id + ' is not a [PM] question here.');
    if (mode === 'link') {
      linkPm(table, item.q, project, number);
      console.log('Linked locally:', id, '→ KC #' + number);
      return;
    }
    if (mode === 'confirm-unsent') {
      confirmUnsent(table, item.q, project);
      console.log('Archived the unconfirmed attempt locally. No question sent.');
      return;
    }
    if (item.state !== 'pm-pending') throw new Error(id + ' is ' + item.state + '. Check the existing record before sending.');
    target.question = questionText(feature, platform, pmText(item.q));
    console.log(id, target.question);
    target.beforeSend = () => {
      const current = load().find(x => x.q.id === id);
      if (!current || current.state !== 'pm-pending' || current.q.text !== item.q.text || projectId(feature, platform) !== project)
        throw new Error('Question or project changed. Review it again.');
      reservePm(table, current.q, project);
    };
  }
  try { await connect(pin, mode === 'send', target); }
  catch (e) { throw new Error(clientError(e)); }
}

if (import.meta.main) main(process.argv.slice(2)).catch(e => { console.error(e.message); process.exitCode = 1; });
