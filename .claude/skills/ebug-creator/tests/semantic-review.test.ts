import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {semanticReviewGaps,semanticSubjectHash} from '../scripts/semantic-review.ts';
import {sha256, gaps, type Issue} from '../scripts/batch.ts';

test('semantic evidence review rejects stale text, wrong build, missing Expected, changed bytes and unsupported observations', t => {
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'creator-semantic-'));
 t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
 fs.writeFileSync(path.join(root,'actual'),'synthetic actual'); fs.writeFileSync(path.join(root,'spec'),'synthetic Expected');
 const subject={source:'ad-hoc',evidencePolicy:'semantic-v1' as const,description:'Exact synthetic description',fullBuild:'25.1.1020.0',expectedSourceRefs:['spec'],
  reproduction:{status:'verified',replay:{evidenceRefs:['native']},semanticReview:{claimSha256:'',descriptionSha256:sha256('Exact synthetic description'),build:'25.1.1020.0',
   verdict:'supported' as 'supported'|'unknown'|'contradicted',reviewer:'synthetic reviewer',reviewedAt:'2026-11-02',observation:'Synthetic only',assets:[
    {ref:'native',path:'actual',sha256:sha256('synthetic actual'),scope:'actual' as const,build:'25.1.1020.0',locator:'synthetic frame 1'},
    {ref:'spec',path:'spec',sha256:sha256('synthetic Expected'),scope:'expected' as const,locator:'synthetic line 1'}]}}};
 subject.reproduction.semanticReview.claimSha256=semanticSubjectHash(subject);
 assert.deepEqual(semanticReviewGaps(subject,root),[]);
 for(const mutation of ['text','build','expected','contradicted','unknown','locator','duplicate','replay']) {
  const changed=structuredClone(subject);
  if(mutation==='text') changed.description+=' extra';
  if(mutation==='build') changed.reproduction.semanticReview.assets[0].build='old';
  if(mutation==='expected') changed.reproduction.semanticReview.assets.pop();
  if(mutation==='contradicted'||mutation==='unknown') changed.reproduction.semanticReview.verdict=mutation;
  if(mutation==='locator') changed.reproduction.semanticReview.assets[0].locator='';
  if(mutation==='duplicate') changed.reproduction.semanticReview.assets.push(changed.reproduction.semanticReview.assets[0]);
  if(mutation==='replay') changed.reproduction.replay.evidenceRefs=['different replay'];
  assert.ok(semanticReviewGaps(changed,root).length,mutation);
 }
 fs.writeFileSync(path.join(root,'actual'),'swapped screenshot');
 assert.ok(semanticReviewGaps(subject,root).some(g=>g.includes('changed')));
});

test('batch admission invokes semantic check while historical data remains compatible', () => {
 const sample=JSON.parse(fs.readFileSync(new URL('../examples/batch.sample.json',import.meta.url),'utf8'));
 const issue:Issue=sample.issues[0];
 const baseline=gaps(issue,process.cwd());
 issue.evidencePolicy='semantic-v1';
 assert.ok(gaps(issue,process.cwd()).includes('Semantic evidence review missing'));
 delete issue.evidencePolicy;
 assert.deepEqual(gaps(issue,process.cwd()),baseline);
});
