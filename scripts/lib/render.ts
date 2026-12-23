// Fill the page template with table data. The same page serves as the review page (editable, Copy and Save)
// and as the read-only view of an approved table.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, platformName } from './library.ts';
import { withShared } from './page-shared.ts';

export type PageData = {
  mode: 'review' | 'view';
  save: boolean;
  feature: string; platform: string; title: string;
  draft: string | null; based_on_version: number | null; version: number | null; approved_at: string | null;
  src?: string;   // review.ts: which rows on disk the page was built from; Save sends it back (a page older than the table is refused)
  saved_from_draft?: boolean;   // review.ts: this draft is the approved version already (Save stays off until a change)
  spec_files: { name: string; sha256: string }[];
  rows: Record<string, string>[];
  previous: Record<string, Record<string, string>>;
  requirements: string; update_plan: string;
  // Open questions and their answers (scripts/lib/questions.ts); the review page shows them above the table
  questions?: { id: string; text: string; rows: string[]; kc?: { state: string; reference: string } }[];
  question_settled?: Record<string, { state: string; by: string; at: string; note: string; codes?: string[] }>;   // what a completed run settled (lib/questions.ts readSettled)
  question_bugs?: Record<string, string[]>;   // Q-id → the filed eBugs that carry the question to its owner (lib/boards.ts filedQuestions)
  questions_zh?: Record<string, string>;   // Chinese reading copy of the questions by Q-id (questions.zh-Hant.json), shown in 中文 mode
  answers?: Record<string, { answer: string; by: string; at: string; platform: string; status: string; resolution?: string; question: string }>;
  zh?: Record<string, Record<string, string>>;   // Chinese reading copy by case ID (review.ts), shown in 中文 mode
};

export function renderPage(data: PageData): string {
  const tpl = withShared(readFileSync(join(ROOT, 'templates', 'table.html'), 'utf8'));
  const json = JSON.stringify(data).replace(/</g, '\\u003c');
  return tpl.replace('/*__DATA__*/null', json).replace('__TITLE__', `${data.title} ${data.mode === 'review' ? 'Cases' : 'Test Cases'} · ${platformName(data.platform)}`);
}
