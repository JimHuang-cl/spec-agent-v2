import {RunFiles} from './run-files.ts';
import path from 'node:path';
import {createHash} from 'node:crypto';

export type SemanticReview = {
 claimSha256: string;
 descriptionSha256: string; build: string; verdict: 'supported'|'contradicted'|'unknown';
 reviewer: string; reviewedAt: string; observation: string;
 assets: {ref: string; path: string; sha256: string; scope: 'actual'|'expected'; build?: string; locator: string}[];
};
type Subject = {source: string; evidencePolicy?: 'semantic-v1'; description: string; fullBuild: string;
 expectedSourceRefs: string[]; reproduction: {status: string; replay?: {evidenceRefs: string[]}; semanticReview?: SemanticReview}};
const text = (value: unknown): value is string => typeof value === 'string' && !!value.trim();
const hash = (value: string|Buffer) => createHash('sha256').update(value).digest('hex');

export function semanticSubjectHash(issue: Subject): string {
 const {semanticReview: _review, ...reproduction} = issue.reproduction;
 return hash(JSON.stringify({description: issue.description, fullBuild: issue.fullBuild,
  expectedSourceRefs: issue.expectedSourceRefs, reproduction}));
}

/** Validate an actual recorded review, not image recognition or filing permission. */
export function semanticReviewGaps(issue: Subject, base: string, io=new RunFiles()): string[] {
 if (issue.evidencePolicy === undefined) return []; // Historical data, never new-policy compliance.
 if (issue.evidencePolicy !== 'semantic-v1') return ['Unsupported semantic evidence policy'];
 if (issue.source === 'rd-pm') return ['RD verbatim transfer must not claim QA semantic replay'];
 const review = issue.reproduction.semanticReview;
 if (!review || !Array.isArray(review.assets)) return ['Semantic evidence review missing'];
 const gaps: string[] = [];
 if (review.descriptionSha256 !== hash(issue.description) || review.build !== issue.fullBuild) gaps.push('Semantic Description/build binding changed');
 if (review.claimSha256 !== semanticSubjectHash(issue)) gaps.push('Semantic replay/Expected claim changed');
 if (review.verdict !== 'supported' || ![review.reviewer,review.reviewedAt,review.observation].every(text)) gaps.push('Semantic review unresolved or unsupported');
 const actual = Array.isArray(issue.reproduction.replay?.evidenceRefs) ? issue.reproduction.replay.evidenceRefs : [];
 if (issue.reproduction.status !== 'verified' || !actual.length || !issue.expectedSourceRefs.length) gaps.push('Semantic review needs actual replay and Expected sources');
 for (const [scope, refs] of [['actual',actual],['expected',issue.expectedSourceRefs]] as const) {
  for (const ref of refs) {
   const matches = review.assets.filter(a => a?.ref === ref && a.scope === scope);
   const asset = matches[0];
   if (matches.length !== 1 || !asset || !text(asset.path) || !text(asset.locator) || scope === 'actual' && asset.build !== issue.fullBuild) {
    gaps.push('Semantic source/context/locator missing: ' + ref); continue;
   }
   try { if (io.hash(path.resolve(base,asset.path)) !== asset.sha256) gaps.push('Semantic evidence changed: ' + ref); }
   catch { gaps.push('Semantic evidence unavailable: ' + ref); }
  }
 }
 return gaps;
}
