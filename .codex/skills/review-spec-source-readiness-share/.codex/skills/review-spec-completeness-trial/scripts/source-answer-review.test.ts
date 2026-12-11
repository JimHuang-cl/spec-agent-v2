import assert from 'node:assert/strict';
import {test} from 'node:test';
import {sourceAnswerReviewErrors} from './source-answer-review.ts';

const root=process.cwd();
function catalog():any {
  return {reviewed_source:{source_answer_review:{schema_version:'source_answer_review/v1',ai_status:'provided',sources:[
    {id:'ui',role:'ui',file:'package.json'},{id:'ai',role:'ai',file:'package.json'}
  ]}},questions:[{id:'Q1',status:'open',source_answer_review:{result:'confirmed_gap',reviewed_at:'2026-10-08',rationale:'Remaining retry decision',checks:[
    {source_id:'ui',anchor:'Section 1',finding:'partial_answer',rationale:'Success only'},
    {source_id:'ai',anchor:'Section 2',finding:'no_answer',rationale:'No retry rule'}
  ]}}]};
}
test('legacy catalogs remain supported; complete all-source review passes',()=>{
  assert.deepEqual(sourceAnswerReviewErrors({questions:[]},root),[]);
  assert.deepEqual(sourceAnswerReviewErrors(catalog(),root),[]);
});
test('missing AI input and unknown applicability block even zero-question reports',()=>{
  for(const status of ['missing','unknown']) {
    const c=catalog(); c.questions=[]; c.reviewed_source.source_answer_review.ai_status=status;
    assert.ok(sourceAnswerReviewErrors(c,root).length);
  }
});
test('answered questions, incomplete source checks and newly added sources block',()=>{
  const c=catalog(); c.questions[0].source_answer_review.checks[1].finding='answered';
  assert.ok(sourceAnswerReviewErrors(c,root).length);
  c.questions[0].source_answer_review.checks.pop();
  assert.ok(sourceAnswerReviewErrors(c,root).length);
  const changed=catalog(); changed.reviewed_source.source_answer_review.sources.push({id:'new',role:'ai',file:'package.json'});
  assert.ok(sourceAnswerReviewErrors(changed,root).length);
});
test('non-AI scope needs a reason; unavailable files block',()=>{
  const c=catalog(); c.reviewed_source.source_answer_review.ai_status='not_applicable';
  assert.ok(sourceAnswerReviewErrors(c,root).length);
  c.reviewed_source.source_answer_review.ai_not_applicable_reason='Feature has no AI behavior';
  assert.deepEqual(sourceAnswerReviewErrors(c,root),[]);
  c.reviewed_source.source_answer_review.sources[0].file='missing-input.pdf';
  assert.ok(sourceAnswerReviewErrors(c,root).length);
});
