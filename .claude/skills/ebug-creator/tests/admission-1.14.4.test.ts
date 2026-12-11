import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import path from 'node:path';
import {workflowFixture} from './workflow-fixture.ts';
import {resumeWorkflow,recordWorkflow,type ExecutionReceipt,type LifecycleEvent} from '../scripts/workflow.ts';
import type {PublicationReceipt} from '../scripts/publication-receipt.ts';
const now='2026-10-30T08:30:00Z',later='2026-10-31T08:30:00Z',code='VDE261030P0001';
function publication(f:ReturnType<typeof workflowFixture>):PublicationReceipt{
 const {b,i,files}=f,fields={product:i.target.product,templateId:i.target.templateId,version:i.target.version,buildNo:i.target.buildNo,trCode:i.target.trCode,creator:b.creator,bugSource:i.bugSource,bugBelong:i.owner,severity:i.severity,priority:'N/A',problemType:i.problemType};
 return {bugCode:code,bugUrl:'https://example.invalid/synthetic',createdAt:'2026-10-30T08:20:00Z',dedupe:{checkedAt:'2026-10-30T08:00:00Z',receiptRefs:['synthetic'],scope:'synthetic only',resolution:'no exact',noExactDuplicate:true},profile:{inherited:false,fieldsVerified:true,receiptRefs:['synthetic']},expected:{title:i.title,description:i.description,fields,attachments:files},observed:{linkedEbugs:[],title:i.title,description:i.description,fields:{...fields},attachments:[{name:'actual.txt',downloadedPath:'actual.txt'}],receiptRefs:['synthetic']}};
}
function completed(f:ReturnType<typeof workflowFixture>):LifecycleEvent[]{
 const created:LifecycleEvent={issueId:f.i.id,event:'created',bugCode:code,receiptRef:'original-created'};
 const c=recordWorkflow(f.b,f.base,f.approval,f.receipts,[created],now,f.i.id,publication(f));
 fs.writeFileSync(path.join(f.base,'original-completion.json'),JSON.stringify(c));
 return [created,{issueId:f.i.id,event:'complete',bugCode:code,receiptRef:'original-completion.json'}];
}
test('v144 reverse: another approval scope cannot shadow matching current execution receipts',t=>{
 const f=workflowFixture(t),before=JSON.stringify(f.approval),foreign=f.receipts.map((r,n)=>({...r,sequence:n+3,contentDigest:'0'.repeat(64),capacity:r.capacity?{...r.capacity,contentDigest:'0'.repeat(64)}:undefined}));
 const state=resumeWorkflow(f.b,f.base,f.approval,[...f.receipts,...foreign],[],now)[0];assert.equal(state.action,'create-authorized-content-only');
 assert.equal(resumeWorkflow(f.b,f.base,f.approval,foreign,[],now)[0].action,'hold','Foreign receipts alone do not admit this approval');
 assert.equal(resumeWorkflow(f.b,f.base,f.approval,[...f.receipts,{...f.receipts[0],sequence:3,contentDigest:'broken'}],[],now)[0].action,'hold','Unidentifiable scope is not a valid foreign approval');
 assert.equal(JSON.stringify(f.approval),before);
});
test('v144 reverse: higher sequence cannot roll back observation time for either receipt kind',t=>{
 for(const kind of ['dedupe','capacity'] as const){
  const f=workflowFixture(t),original=f.receipts.find(r=>r.kind===kind)!;
  const newer:ExecutionReceipt={...original,sequence:3,checkedAt:'2026-10-30T08:10:00Z',noExactDuplicate:kind==='dedupe'?false:undefined,capacity:original.capacity?{...original.capacity,checkedAt:'2026-10-30T08:10:00Z',testedSuccessfulBytes:1}:undefined};
  const backdated={...original,sequence:4};
  assert.equal(resumeWorkflow(f.b,f.base,f.approval,[...f.receipts,newer,backdated],[],now)[0].action,'hold',kind+' cannot overwrite newer evidence with an older observation');
  const repair={...original,sequence:5,checkedAt:'2026-10-30T08:15:00Z',capacity:original.capacity?{...original.capacity,checkedAt:'2026-10-30T08:15:00Z'}:undefined};
  assert.equal(resumeWorkflow(f.b,f.base,f.approval,[...f.receipts,newer,backdated,repair],[],now)[0].action,'create-authorized-content-only');
  if(kind==='capacity'){
   const rewrapped={...repair,capacity:{...original.capacity!,checkedAt:original.checkedAt}};
   assert.equal(resumeWorkflow(f.b,f.base,f.approval,[...f.receipts,newer,backdated,rewrapped],[],now)[0].action,'hold','A new wrapper cannot make an older capacity observation fresh');
   const malformedInner={...newer,capacity:{...newer.capacity!,sourceRefs:[' ']}};
   const current={...rewrapped,sequence:4};
   assert.equal(resumeWorkflow(f.b,f.base,f.approval,[...f.receipts,malformedInner,current],[],now)[0].action,'create-authorized-content-only','Structurally invalid inner metadata is not trusted newer evidence');
  }
  const future={...newer,checkedAt:'2026-10-30T08:45:00Z',capacity:newer.capacity?{...newer.capacity,checkedAt:'2026-10-30T08:45:00Z'}:undefined};
  assert.equal(resumeWorkflow(f.b,f.base,f.approval,[...f.receipts,future,repair],[],now)[0].action,'create-authorized-content-only','A superseded impossible future timestamp does not poison corrected current evidence');
 }
});
test('v144 reverse: replaying a pre-intent created receipt does not resolve a new unknown outcome',t=>{
 const f=workflowFixture(t),events=completed(f);events.push({issueId:f.i.id,event:'create-intent',receiptRef:'new-intent'},{issueId:f.i.id,event:'uncertain-create',receiptRef:'new-timeout'},events[0]);
 assert.equal(resumeWorkflow(f.b,f.base,f.approval,[],events,later)[0].action,'reconcile-before-create');
 assert.throws(()=>recordWorkflow(f.b,f.base,f.approval,f.receipts,events,later,f.i.id,publication(f)),/reconciled BugCode/);
 events.push({issueId:f.i.id,event:'created',bugCode:code,receiptRef:'fresh-observed-reconciliation'});
 assert.equal(resumeWorkflow(f.b,f.base,f.approval,[],events,later)[0].action,'readback-existing');
});
test('v144 reverse: an old completion file cannot be rebound after fresh reconciliation',t=>{
 const f=workflowFixture(t),events=completed(f);events.push({issueId:f.i.id,event:'create-intent',receiptRef:'new-intent'},{issueId:f.i.id,event:'uncertain-create',receiptRef:'new-timeout'},{issueId:f.i.id,event:'created',bugCode:code,receiptRef:'fresh-reconciliation'});
 fs.copyFileSync(path.join(f.base,'original-completion.json'),path.join(f.base,'copied-old-completion.json'));
 const replay=[...events,{issueId:f.i.id,event:'complete' as const,bugCode:code,receiptRef:'copied-old-completion.json'}];
 assert.notEqual(resumeWorkflow(f.b,f.base,f.approval,[],replay,later)[0].action,'complete','Identical old proof bytes do not certify post-intent readback');
 const fresh=recordWorkflow(f.b,f.base,f.approval,f.receipts,events,later,f.i.id,publication(f));fs.writeFileSync(path.join(f.base,'fresh-completion.json'),JSON.stringify(fresh));
 events.push({issueId:f.i.id,event:'complete',bugCode:code,receiptRef:'fresh-completion.json'});
 assert.equal(resumeWorkflow(f.b,f.base,f.approval,[],events,later)[0].action,'complete');
});
test('v144 matrix: completion, unknown outcomes and stale observations preserve stage invariants across 125 suffixes',t=>{
 const f=workflowFixture(t),prefix=completed(f),alphabet=['intent','unknown','old-observation','fresh-observation','old-completion'] as const;
 for(const a of alphabet)for(const b of alphabet)for(const c of alphabet){
  const events=[...prefix];let pending=false,mutated=false;
  for(const [n,s] of [a,b,c].entries()){
   if(s==='intent'||s==='unknown'){pending=true;mutated=true;events.push({issueId:f.i.id,event:s==='intent'?'create-intent':'uncertain-create',receiptRef:'effect-'+n});}
   if(s==='old-observation')events.push(prefix[0]);
   if(s==='fresh-observation'){pending=false;events.push({issueId:f.i.id,event:'created',bugCode:code,receiptRef:'fresh-observation-'+n});}
   if(s==='old-completion')events.push(prefix[1]);
  }
  const expected=pending?'reconcile-before-create':mutated?'readback-existing':'complete';
  assert.equal(resumeWorkflow(f.b,f.base,f.approval,[],events,later)[0].action,expected,[a,b,c].join(','));
 }
});
test('v144 positive: original approval remains usable, completed calls repeat safely and latest bad data stays held',t=>{
 const f=workflowFixture(t),before=JSON.stringify(f.approval);
 assert.equal(resumeWorkflow(f.b,f.base,f.approval,f.receipts,[],now)[0].action,'create-authorized-content-only');
 assert.equal(resumeWorkflow(f.b,f.base,f.approval,[...f.receipts,{...f.receipts[0],sequence:3,sourceRefs:[' ']}],[],now)[0].action,'hold');
 const events=completed(f);for(let n=0;n<3;n++)assert.equal(resumeWorkflow(f.b,f.base,f.approval,[],events,later)[0].action,'complete');
 const relocated=path.join(f.base,'relocated');fs.mkdirSync(relocated);for(const name of ['actual.txt','original-completion.json'])fs.copyFileSync(path.join(f.base,name),path.join(relocated,name));
 assert.equal(resumeWorkflow(f.b,relocated,f.approval,[],events,later)[0].action,'complete','Relative-path relocation preserves completion and original approval');
 const initial:LifecycleEvent[]=[{issueId:f.i.id,event:'create-intent',receiptRef:'original-intent'},{issueId:f.i.id,event:'created',bugCode:code,receiptRef:'original-created'}];
 const proof=recordWorkflow(f.b,f.base,f.approval,f.receipts,initial,now,f.i.id,publication(f));fs.writeFileSync(path.join(f.base,'idempotent-completion.json'),JSON.stringify(proof));
 const confirmed=[...initial,{issueId:f.i.id,event:'complete' as const,bugCode:code,receiptRef:'idempotent-completion.json'}];
 assert.equal(resumeWorkflow(f.b,f.base,f.approval,[],[...confirmed,...confirmed,...confirmed],later)[0].action,'complete','Replaying the exact completed immutable journal does not start another phase');
 assert.equal(JSON.stringify(f.approval),before);
});
