import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import YAML from 'yaml';
import {readinessErrors} from './source-readiness.ts';
import {independentReviewFingerprint} from './source-answer-review.ts';
function fixture():any{return {feature_id:'example',questions:[],reviewed_source:{readiness:{schema_version:'spec_source_readiness/v1',delivery:'preliminary',overall:'blocked',limitations:['AI Spec missing; independent review pending'],scopes:[{id:'success',journey:'匯出',branch:'成功',status:'blocked',input_status:'missing',source_review:'partial',reason:'Missing expected behavior',sources:['UI page 1'],questions:[]}]}}};}
test('missing source allows preliminary report through both CLI paths, formal gate remains closed',()=>{
 const root=mkdtempSync(path.join(tmpdir(),'readiness-cli-'));
 writeFileSync(path.join(root,'spec-open-questions.yaml'),YAML.stringify(fixture()));
 for(const skill of ['review-spec-source-readiness','review-spec-completeness-trial']){
  for(const script of ['render-spec-completeness-review','validate-open-questions']){
   const command=['--import','tsx',`.codex/skills/${skill}/scripts/${script}.ts`,'--feature-root',root];
   const result=spawnSync(process.execPath,[...command,'--preliminary'],{encoding:'utf8'});
   assert.equal(result.status,0,result.stderr);
   assert.notEqual(spawnSync(process.execPath,command,{encoding:'utf8'}).status,0);
  }
 }
 const html=readFileSync(path.join(root,'spec-source-readiness-preliminary.html'),'utf8');
 assert.match(html,/初步報告/);assert.match(html,/AI Spec missing/);assert.match(html,/不可作為正式生成依據/);
});
test('preliminary reports exclude formal questions and ready scopes',()=>{
 const c=fixture();c.questions=[{id:'candidate'}];assert.ok(readinessErrors(c,true).length);
 c.questions=[];c.reviewed_source.readiness.scopes[0].status='ready';assert.ok(readinessErrors(c,true).some(e=>e.includes('ready requires')));
});
test('formal scopes distinguish nonblocking decisions from generation gaps and summarize branches',()=>{
 const c=fixture(),r=c.reviewed_source.readiness,s=r.scopes[0];
 r.delivery='formal';r.overall='ready';Object.assign(s,{status:'ready',input_status:'complete',source_review:'reviewed',questions:['Q1']});
 c.questions=[{id:'Q1',status:'open',impact:{contract_generation:'none',test_case_generation:'none'}}];
 assert.deepEqual(readinessErrors(c),[]);
 c.questions[0].impact.contract_generation='partial';assert.ok(readinessErrors(c).length);c.questions[0].impact.contract_generation='none';
 c.questions[0].impact.test_case_generation='partial';assert.ok(readinessErrors(c).length);
 s.status='partial';r.overall='partial';assert.deepEqual(readinessErrors(c),[]);
 s.input_status='missing';s.status='ready';r.overall='ready';assert.ok(readinessErrors(c).length);
});
test('readiness edits invalidate independent approval without changing historical fingerprints',()=>{
 const root=mkdtempSync(path.join(tmpdir(),'readiness-fingerprint-'));writeFileSync(path.join(root,'coverage.yaml'),'fixture');
 const c=fixture();c.reviewed_source.coverage_ledger='coverage.yaml';c.reviewed_source.source_answer_review={sources:[]};
 const first=independentReviewFingerprint(c,root);c.reviewed_source.readiness.scopes[0].reason='Changed meaning';
 assert.notEqual(independentReviewFingerprint(c,root),first);
});
