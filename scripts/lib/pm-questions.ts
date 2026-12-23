// The open [PM] bullets are the queue. The platform owns receipts across drafts and runs.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { isPmQuestion, pmText, type Answer, type Question, type Settled } from './questions.ts';

export type PmState = 'pm-pending' | 'pm-check' | 'pm-submitted' | 'answered' | 'determined' | 'filed';
export type PmReceipt = { project: string; hash: string; at: string; number?: string };
const hash = (q: Question) => createHash('sha256').update(pmText(q)).digest('hex');
function receiptFile(table: string, q: Question) {
  if (!isPmQuestion(q) || !/^Q-\d+$/.test(q.id)) throw new Error('Expected a PM question ID.');
  return join(table, 'kc-questions', q.id + '.json');
}

export function pmStatus(table: string, q: Question, answer?: Answer, settled?: Settled, filed?: string[]) {
  const path = receiptFile(table, q);
  let state: PmState = 'pm-pending';
  let reference = 'Knowledge Center';
  if (filed?.length || settled?.state === 'filed') state = 'filed';
  else if (settled?.state === 'determined') state = 'determined';
  else if (answer) state = answer.question === q.text ? 'answered' : 'pm-check';
  else if (existsSync(path)) {
    state = 'pm-check';
    try {
      const saved: PmReceipt = JSON.parse(readFileSync(path, 'utf8'));
      if (saved.hash === hash(q) && saved.number && /^[1-9]\d*$/.test(saved.number)) {
        state = 'pm-submitted';
        reference += ' #' + saved.number;
      }
    } catch { /* Missing confirmation or an interrupted write must block another send. */ }
  }
  return { state, reference };
}

// An exclusive create guards against concurrent senders and interrupted requests. Never store a token or raw reply.
export function reservePm(table: string, q: Question, project: string) {
  const path = receiptFile(table, q);
  mkdirSync(join(table, 'kc-questions'), { recursive: true });
  const receipt: PmReceipt = { project, hash: hash(q), at: new Date().toISOString() };
  writeFileSync(path, JSON.stringify(receipt, null, 2) + '\n', { flag: 'wx', mode: 0o600 });
}

// KC can return a successful protocol response with only suggestions for clarification. Link a verified ID separately.
export function linkPm(table: string, q: Question, project: string, number: string) {
  if (!/^[1-9]\d*$/.test(number)) throw new Error('Expected a verified KC question number.');
  const path = receiptFile(table, q);
  if (!existsSync(path)) reservePm(table, q, project);
  const saved: PmReceipt = JSON.parse(readFileSync(path, 'utf8'));
  if (saved.hash !== hash(q) || saved.project !== project || (saved.number && saved.number !== number))
    throw new Error('The existing KC receipt is for a different question, project or ID.');
  writeFileSync(path, JSON.stringify({ ...saved, number }, null, 2) + '\n', { mode: 0o600 });
}

// Keep the attempt for audit after the user verifies in My Questions that KC created nothing.
export function confirmUnsent(table: string, q: Question, project: string) {
  const path = receiptFile(table, q);
  const saved: PmReceipt = JSON.parse(readFileSync(path, 'utf8'));
  if (saved.project !== project || saved.number || !saved.hash)
    throw new Error('Only an unlinked attempt in the same KC project can be marked unsent.');
  renameSync(path, path + '.' + Date.now() + '.unsent');
}

export function pmProblems(questions: Question[], rows: Record<string, string>[]) {
  const errors: string[] = [];
  for (const q of questions.filter(isPmQuestion)) {
    if (!pmText(q) || questions.filter(x => x.id === q.id).length !== 1)
      errors.push(q.id + ': a PM question needs a unique ID and text.');
    if (q.rows.length) errors.push(q.id + ': remove the observing TC link from this PM clarification. Keep independent coverage under its requirement.');
    const ref = new RegExp('\\b' + q.id + '\\b');
    for (const r of rows) {
      if (r.Change === 'removed') continue;
      if (ref.test([r['Spec Ref'], r['Expected Result'], r.Action].join(' ')) ||
          (ref.test(r.Notes) && /fail\s*\(question\)|ask PM|PM to (decide|confirm)/i.test([r.Notes, r['Expected Result']].join(' '))))
        errors.push(r.ID + ': ' + q.id + ' goes to Knowledge Center. Remove the question-only case or test only the independently specified behaviour.');
    }
  }
  return errors;
}
