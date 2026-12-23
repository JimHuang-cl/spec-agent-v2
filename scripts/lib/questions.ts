// Open questions of a table (user, 2026-11-04): the "## Open questions" bullets of its requirements.md and the answers
// reviewers type under them on the Cases page. Answers live in library/<product>/<feature>/question-answers.json.
// New PM questions use a platform-qualified key. Existing answers retain their original Q-id keys, with the
// question text kept so a changed question shows it. The agent applies each "open" answer and sets it "done" with a
// one-line resolution (spec-agent-v2 SKILL.md step 4, Question answers).
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { featureDir, writeJson } from './library.ts';

export type Question = { id: string; text: string; rows: string[] };
export const isPmQuestion = (q: Pick<Question, 'text'>) => /^\[PM\](?:\s|$)/i.test(q.text);
export const pmText = (q: Question) => q.text.replace(/^\[PM\]\s*/i, '').trim();
export type Answer = { question: string; answer: string; by: string; at: string; platform: string; status: 'open' | 'done'; resolution?: string };

// "## Open questions" up to the next "## " heading; each "- Q-n …" bullet (with any indented lines under it) is one question
export function parseQuestions(md: string): Question[] {
  const start = md.search(/^## Open questions\b.*$/m);
  if (start < 0) return [];
  const rest = md.slice(start).split('\n').slice(1), end = rest.findIndex(l => /^## /.test(l));
  const out: Question[] = [];
  for (const line of end < 0 ? rest : rest.slice(0, end)) {
    const m = line.match(/^[-*]\s+(Q-\d+)\b[\s:.)–-]*(.*)$/);
    if (m) out.push({ id: m[1], text: m[2].trim(), rows: [] });
    else if (out.length && /^\s+\S/.test(line)) out.at(-1)!.text += ' ' + line.trim();
  }
  for (const q of out) q.rows = [...new Set(q.text.match(/\bTC-\d+\b/g) ?? [])];
  return out;
}

// Chinese reading copy of the Open questions (user, 2026-11-10, REQ-004 of phd/cutout): questions.zh-Hant.json beside
// requirements.md (draft folder, copied to the table on Save), { "Q-1": "<question>。假設：<assumption>", … } in
// Traditional Chinese with Taiwan wording. The page's 中文 mode shows it above the English question; requirements.md
// stays English and is what answers are keyed to.
export function readQuestionsZh(dir: string | null): Record<string, string> {
  const p = dir ? join(dir, 'questions.zh-Hant.json') : '';
  return p && existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : {};
}

// What a completed run settled about a question on one platform (user, 2026-11-25: no question is left open by a
// completed run): <table>/question-status.json, { "Q-5": { state, by, at, note } }. `determined`: the device, a ruling or
// an existing ticket answers it (the note says how); `filed`: an eBug carries it that the batch files do not link by
// Q-id (`codes` names the tickets); `not-reached`: its rows were blocked or not run (the note says
// why; it stays open); `to-file`: it must go to PM as an eBug and has not yet (it stays open, flagged). Per platform,
// because a device answers for its own app only; question-answers.json holds the team's answers about the spec itself.
export type Settled = { state: 'determined' | 'filed' | 'not-reached' | 'to-file'; by: string; at: string; note: string; codes?: string[] };
export function readSettled(tableDir: string): Record<string, Settled> {
  const p = join(tableDir, 'question-status.json');
  try { return existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : {}; } catch { return {}; }
}

const answersFile = (feature: string) => join(featureDir(feature), 'question-answers.json');
const allAnswers = (feature: string): Record<string, Answer> =>
  existsSync(answersFile(feature)) ? JSON.parse(readFileSync(answersFile(feature), 'utf8')) : {};

export function readAnswers(feature: string, platform: string): Record<string, Answer> {
  const result: Record<string, Answer> = {};
  for (const [key, a] of Object.entries(allAnswers(feature))) {
    if (a.platform && a.platform !== platform) continue;
    if (key.startsWith(platform + ':')) result[key.slice(platform.length + 1)] = a;
    else if (/^Q-\d+$/.test(key)) result[key] ??= a;
  }
  return result;
}

// one answer per question id; an emptied box removes that answer, an unchanged one keeps its status
export function saveAnswers(feature: string, platform: string, body: { by?: string; items?: { id: string; answer: string; question: string }[] }) {
  const answers = allAnswers(feature), at = new Date().toISOString();
  for (const it of body.items ?? []) {
    if (!/^Q-\d+$/.test(it.id)) continue;
    const text = String(it.answer ?? '').trim(), question = String(it.question ?? '');
    const scoped = platform + ':' + it.id;
    const previous = answers[it.id];
    const scopedAnswer = answers[scoped] || (previous?.platform && previous.platform !== platform) ||
      (!previous && isPmQuestion({ text: question }));
    const key = scopedAnswer ? scoped : it.id;
    if (!text) { delete answers[key]; continue; }
    if (answers[key]?.answer === text && answers[key]?.question === question) continue;
    answers[key] = { question, answer: text, by: String(body.by ?? '').slice(0, 80), at, platform, status: 'open' };
  }
  const sorted = Object.fromEntries(Object.entries(answers).sort(([a], [b]) => Number(a.split('-').at(-1)) - Number(b.split('-').at(-1))));
  writeJson(answersFile(feature), sorted);
  return { file: answersFile(feature), answers: readAnswers(feature, platform) };
}
