import assert from 'node:assert/strict';
import {test,after} from 'node:test';
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
import YAML from 'yaml';
import {fileDigest,questionReviewFingerprint,independentReviewFingerprint,sourceAnswerReviewErrors,pmReleaseErrors} from './source-answer-review.ts';
const root=mkdtempSync(path.join(tmpdir(),'source-gate-'));
after(()=>rmSync(root,{recursive:true,force:true}));
for(const file of ['ui.pdf','ai.pdf','page.md','review.md'])writeFileSync(path.join(root,file),'fixture');
writeFileSync(path.join(root,'coverage.yaml'),YAML.stringify({schema_version:'completeness_trial_coverage/v2',dimension_inventory:[{id:'retry',status:'absent',reason:'Missing retry rule',sources:['UI page 1','AI page 2']}]}));
function fixture():any {
  const sources=['ui','ai'].map(id=>({id,role:id,file:id+'.pdf',sha256:fileDigest(root,id+'.pdf')}));
  const q:any={id:'Q1',status:'open',question:'May the user retry?',depends_on:[],source_answer_review:{result:'confirmed_gap',reviewed_at:'2026-10-08',rationale:'Retry missing',checks:sources.map(s=>({source_id:s.id,anchor:'page 1',finding:'no_answer',rationale:'Success only',scope_files:[{file:'page.md',sha256:fileDigest(root,'page.md')}]}))}};
  q.source_answer_review.fingerprint=questionReviewFingerprint(q,sources);
  const c:any={reviewed_source:{coverage_ledger:'coverage.yaml',source_answer_review:{schema_version:'source_answer_review/v2',author_id:'author',ai_status:'provided',sources}},questions:[q]};
  c.reviewed_source.source_answer_review.independent_review={status:'passed',reviewer_id:'reviewer',reviewed_at:'2026-10-08',correction_rounds:0,evidence:'review.md',questions:[{id:'Q1',status:'passed',rationale:'Checked both sources'}],fingerprint:independentReviewFingerprint(c,root)};
  return c;
}
test('v2 passes only with current source checks and independent review',()=>assert.deepEqual(sourceAnswerReviewErrors(fixture(),root),[]));
test('default PM release cannot omit v2; explicit legacy mode cannot bypass rejected v2',()=>{
  assert.ok(pmReleaseErrors({questions:[]},root).length);
  assert.deepEqual(pmReleaseErrors({questions:[]},root,true),[]);
  const c=fixture();c.reviewed_source.source_answer_review.independent_review.status='revise';
  assert.ok(pmReleaseErrors(c,root,true).length);
});
test('question meaning, excerpt bytes and PM wording changes invalidate review',()=>{
  const c=fixture();c.questions[0].question='Retry automatically?';assert.ok(sourceAnswerReviewErrors(c,root).some(s=>s.includes('stale')));
  const p=fixture();p.questions[0].pm_review={title:'Changed'};assert.ok(sourceAnswerReviewErrors(p,root).some(s=>s.includes('stale')));
  const f=fixture();writeFileSync(path.join(root,'page.md'),'changed');assert.ok(sourceAnswerReviewErrors(f,root).some(s=>s.includes('changed reviewed excerpt')));
});
test('same author, reviewer rejection and excessive rounds block',()=>{
  for(const change of [{reviewer_id:'author'},{status:'revise'},{correction_rounds:3},{questions:[]}]) {
    const c=fixture();Object.assign(c.reviewed_source.source_answer_review.independent_review,change);assert.ok(sourceAnswerReviewErrors(c,root).length);
  }
});
test('changed original source blocks even if excerpt is unchanged',()=>{
  const c=fixture();writeFileSync(path.join(root,'ai.pdf'),'new version');assert.ok(sourceAnswerReviewErrors(c,root).some(s=>s.includes('Stale source inventory')));
});
test('editing excluded question history invalidates final reviewer approval',()=>{
  const c=fixture();c.questions.push({id:'excluded',status:'obsolete',history:[{note:'Answered in AI Spec'}]});
  c.reviewed_source.source_answer_review.independent_review.fingerprint=independentReviewFingerprint(c,root);
  assert.deepEqual(sourceAnswerReviewErrors(c,root),[]);
  c.questions[1].history[0].note='Different basis';
  assert.ok(sourceAnswerReviewErrors(c,root).some(s=>s.includes('Independent review is stale')));
});

test('formal readiness is independently approved and cannot be omitted or silently changed',()=>{
 const c=fixture();assert.ok(pmReleaseErrors(c,root).length);
 c.reviewed_source.readiness={schema_version:'spec_source_readiness/v1',delivery:'formal',overall:'partial',limitations:[],scopes:[{id:'retry',journey:'Generate',branch:'Retry',status:'partial',input_status:'complete',source_review:'reviewed',reason:'Success defined; retry undecided',sources:['UI p.1','AI p.2'],questions:['Q1']}]};
 c.reviewed_source.source_answer_review.independent_review.fingerprint=independentReviewFingerprint(c,root);
 assert.deepEqual(pmReleaseErrors(c,root),[]);
 c.reviewed_source.readiness.scopes[0].reason='Different conclusion';assert.ok(pmReleaseErrors(c,root).some(s=>s.includes('stale')));
});
