import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import path from 'node:path';
import {workflowFixture} from './workflow-fixture.ts';
import {resumeWorkflow,recordWorkflow,type LifecycleEvent,type ExecutionReceipt} from '../scripts/workflow.ts';
import {snapshot} from '../scripts/batch.ts';
import type {PublicationReceipt} from '../scripts/publication-receipt.ts';
const now='2026-10-30T08:30:00Z',later='2026-10-31T08:30:00Z',code='VDE261030P0001';
function publication(f:ReturnType<typeof workflowFixture>):PublicationReceipt{
 const {i,b,files}=f,fields={product:i.target.product,templateId:i.target.templateId,version:i.target.version,buildNo:i.target.buildNo,trCode:i.target.trCode,creator:b.creator,bugSource:i.bugSource,bugBelong:i.owner,severity:i.severity,priority:'N/A',problemType:i.problemType};
 return {bugCode:code,bugUrl:'https://example.invalid/synthetic',createdAt:'2026-10-30T08:20:00Z',dedupe:{checkedAt:'2026-10-30T08:00:00Z',receiptRefs:['synthetic'],scope:'synthetic only',resolution:'no exact',noExactDuplicate:true},profile:{inherited:false,fieldsVerified:true,receiptRefs:['synthetic']},expected:{title:i.title,description:i.description,fields,attachments:files},observed:{linkedEbugs:[],title:i.title,description:i.description,fields:{...fields},attachments:[{name:'actual.txt',downloadedPath:'actual.txt'}],receiptRefs:['synthetic']}};
}
function completed(f:ReturnType<typeof workflowFixture>):LifecycleEvent[]{
 const events:LifecycleEvent[]=[{issueId:f.i.id,event:'created',bugCode:code,receiptRef:'synthetic creation'}];
 const c=recordWorkflow(f.b,f.base,f.approval,f.receipts,events,now,f.i.id,publication(f));
 fs.writeFileSync(path.join(f.base,'completion.json'),JSON.stringify(c));
 return [...events,{issueId:f.i.id,event:'complete',bugCode:code,receiptRef:'completion.json'}];
}
test('v143 reverse: newer valid receipts repair a historical bad receipt without reminting approval',t=>{
 const f=workflowFixture(t),before=JSON.stringify(f.approval),bad={...f.receipts[0],sourceRefs:[' ']},fixed={...f.receipts[0],sequence:3};
 assert.equal(resumeWorkflow(f.b,f.base,f.approval,[bad,f.receipts[1],fixed],[],now)[0].action,'create-authorized-content-only');
 assert.equal(resumeWorkflow(f.b,f.base,f.approval,[...f.receipts,{...bad,sequence:3}],[],now)[0].action,'hold','A bad latest receipt must not fall back to older success');
 const events:LifecycleEvent[]=[{issueId:f.i.id,event:'created',bugCode:code,receiptRef:'synthetic'}];
 assert.equal(recordWorkflow(f.b,f.base,f.approval,[bad,f.receipts[1],fixed],events,now,f.i.id,publication(f)).status,'complete');
 assert.equal(JSON.stringify(f.approval),before);
});
test('v143 reverse: malformed capacity is isolated even when both issues are selected',t=>{
 const f=workflowFixture(t),other=structuredClone(f.i);other.id='OTHER';f.b.issues.push(other);
 const digest=snapshot(f.b,f.base).digest,approval={...f.approval,contentDigest:digest,selectedIds:[f.i.id,other.id]};
 const good=f.receipts.map(r=>({...r,contentDigest:digest,capacity:r.capacity?{...r.capacity,contentDigest:digest}:undefined}));
 const bad:ExecutionReceipt[] = good.map((r,n)=>({...r,issueId:other.id,sequence:n+3,capacity:r.capacity?{...r.capacity,scope:7 as unknown as string}:undefined}));
 const states=resumeWorkflow(f.b,f.base,approval,[...good,...bad],[],now);
 assert.equal(states[0].action,'create-authorized-content-only');assert.equal(states[1].action,'hold');assert.ok(states[1].gaps.length);
 for(const corrupt of [{...good[1].capacity!,serverMaximum:{toString:null} as unknown as number},{...good[1].capacity!,files:[{...good[1].capacity!.files[0],sha256:{toString:null} as unknown as string}]}]){
  const variants=[...good,{...good[0],issueId:other.id,sequence:3},{...good[1],issueId:other.id,sequence:4,capacity:corrupt}];
  const isolated=resumeWorkflow(f.b,f.base,approval,variants,[],now);assert.equal(isolated[0].action,'create-authorized-content-only');assert.equal(isolated[1].action,'hold');
 }
 const malformedEvents:LifecycleEvent[]=[{issueId:other.id,event:'created',bugCode:code,receiptRef:7 as unknown as string}];
 const withEvents=resumeWorkflow(f.b,f.base,approval,[...good,...good.map((r,n)=>({...r,issueId:other.id,sequence:n+3}))],malformedEvents,now);
 assert.equal(withEvents[0].action,'create-authorized-content-only');assert.ok(withEvents[1].gaps.length);
});
test('v143 reverse: duplicate same-ticket observation after completion never dispatches readback again',t=>{
 const f=workflowFixture(t),events=completed(f),bytes=fs.readFileSync(path.join(f.base,'completion.json'));
 events.push({issueId:f.i.id,event:'created',bugCode:code,receiptRef:'synthetic duplicate read-only observation'});
 for(let n=0;n<3;n++)assert.equal(resumeWorkflow(f.b,f.base,f.approval,[],events,later)[0].action,'complete');
 assert.deepEqual(fs.readFileSync(path.join(f.base,'completion.json')),bytes);
 const conflict=[...events,{issueId:f.i.id,event:'created' as const,bugCode:'VDE261030P0002',receiptRef:'synthetic conflicting ticket'}];
 assert.equal(resumeWorkflow(f.b,f.base,f.approval,[],conflict,later)[0].action,'hold');
});
test('v143 reverse: a new unknown create after completion must reconcile even with an older known BugCode',t=>{
 const f=workflowFixture(t),events=completed(f);
 events.push({issueId:f.i.id,event:'create-intent',receiptRef:'synthetic later intent'},{issueId:f.i.id,event:'uncertain-create',receiptRef:'synthetic later timeout'});
 const state=resumeWorkflow(f.b,f.base,f.approval,[],events,later)[0];assert.equal(state.action,'reconcile-before-create');assert.equal(state.bugCode,code);
 const replayedProof=[...events,{issueId:f.i.id,event:'complete' as const,bugCode:code,receiptRef:'completion.json'}];
 assert.equal(resumeWorkflow(f.b,f.base,f.approval,[],replayedProof,later)[0].action,'reconcile-before-create','Reusing an old completion file must not erase a new unknown outcome');
 const malformedResolution=[...events,{issueId:f.i.id,event:'created' as const,bugCode:code,receiptRef:7 as unknown as string}];
 assert.equal(resumeWorkflow(f.b,f.base,f.approval,[],malformedResolution,later)[0].action,'reconcile-before-create');
 assert.throws(()=>recordWorkflow(f.b,f.base,f.approval,f.receipts,events,later,f.i.id,publication(f)),/reconciled BugCode/);
 const resolved=[...events,{issueId:f.i.id,event:'created' as const,bugCode:code,receiptRef:'synthetic observed reconciliation, same original ticket'}];
 assert.equal(resumeWorkflow(f.b,f.base,f.approval,[],resolved,later)[0].action,'readback-existing','Reconciliation removes the unknown-outcome barrier but does not reuse a pre-mutation completion');
 assert.equal(recordWorkflow(f.b,f.base,f.approval,f.receipts,resolved,later,f.i.id,publication(f)).status,'complete');
});
test('v143 reverse: verified completion can be recorded again without demanding expired creation receipts',t=>{
 const f=workflowFixture(t),events=completed(f),p=publication(f),approval=JSON.stringify(f.approval);
 assert.equal(recordWorkflow(f.b,f.base,f.approval,[],events,later,f.i.id,p).status,'complete');
 const shifted={...p,createdAt:'2026-10-30T08:21:00Z'};
 assert.throws(()=>recordWorkflow(f.b,f.base,f.approval,[],events,later,f.i.id,shifted),/creation time differs/);
 const wrong=structuredClone(p);wrong.observed.description+=' changed';
 assert.throws(()=>recordWorkflow(f.b,f.base,f.approval,[],events,later,f.i.id,wrong),/mismatch/);
 assert.equal(JSON.stringify(f.approval),approval);
});
test('v143 positive: unchanged historical approval resumes but drift, unknown outcome and unverified completion stay gated',t=>{
 const f=workflowFixture(t),approval=JSON.stringify(f.approval),events:LifecycleEvent[]=[{issueId:f.i.id,event:'create-intent',receiptRef:'synthetic'}];
 assert.equal(resumeWorkflow(f.b,f.base,f.approval,f.receipts,[],now)[0].action,'create-authorized-content-only');
 assert.equal(resumeWorkflow(f.b,f.base,f.approval,[],events,later)[0].action,'reconcile-before-create');
 events.push({issueId:f.i.id,event:'complete',bugCode:code,receiptRef:'missing.json'});
 assert.notEqual(resumeWorkflow(f.b,f.base,f.approval,[],events,later)[0].action,'complete');
 f.i.owner='PM';assert.throws(()=>resumeWorkflow(f.b,f.base,f.approval,f.receipts,[],now),/Content/);
 assert.equal(JSON.stringify(f.approval),approval);
});

test('legacy completion requires a preceding observed creation for the same ticket',t=>{
 const f=workflowFixture(t),events=completed(f);
 const marker=events.find(e=>e.event==='complete')!;
 const proofPath=path.join(f.base,marker.receiptRef);
 const proof=JSON.parse(fs.readFileSync(proofPath,'utf8'));
 assert.throws(()=>recordWorkflow(f.b,f.base,f.approval,f.receipts,[marker],now,f.i.id,publication(f)),/observed creation for this BugCode/);
 delete proof.lifecycleDigest;
 fs.writeFileSync(proofPath,JSON.stringify(proof));
 assert.equal(resumeWorkflow(f.b,f.base,f.approval,[],events,later)[0].action,'complete');
 for(const history of [[marker],[marker,...events.filter(e=>e.event==='created')]]){
  const state=resumeWorkflow(f.b,f.base,f.approval,[],history,later)[0];
  assert.equal(state.action,'readback-existing');
  assert.equal(state.bugCode,marker.bugCode);
  assert.ok(state.completionGaps.length);
 }
});

test('completion and publication accept matching BugCodes regardless of letter case',t=>{
 const f=workflowFixture(t),events=completed(f),p=publication(f);
 const mixed=events.map(e=>e.event==='complete'?{...e,bugCode:e.bugCode!.toLowerCase()}:e);
 assert.equal(resumeWorkflow(f.b,f.base,f.approval,[],mixed,later)[0].action,'complete');
 p.bugCode=p.bugCode.toLowerCase();
 assert.equal(recordWorkflow(f.b,f.base,f.approval,[],mixed,later,f.i.id,p).status,'complete');
 const conflict=[...mixed,{issueId:f.i.id,event:'created' as const,bugCode:'VDE261030P0002',receiptRef:'different ticket'}];
 assert.equal(resumeWorkflow(f.b,f.base,f.approval,[],conflict,later)[0].action,'hold');
});

test('explicit invalid completion timestamps cannot fall back to legacy handling',t=>{
 const f=workflowFixture(t),events=completed(f),marker=events.at(-1)!;
 const file=path.join(f.base,marker.receiptRef),proof=JSON.parse(fs.readFileSync(file,'utf8'));
 for(const createdAt of [null,'not a timestamp','2026-11-01T00:00:00Z']){
  fs.writeFileSync(file,JSON.stringify({...proof,createdAt}));
  const state=resumeWorkflow(f.b,f.base,f.approval,[],events,later)[0];
  assert.equal(state.action,'readback-existing');
  assert.ok(state.completionGaps.length);
 }
 delete proof.createdAt;
 fs.writeFileSync(file,JSON.stringify(proof));
 assert.equal(resumeWorkflow(f.b,f.base,f.approval,[],events,later)[0].action,'complete');
});

test('execution cannot proceed with invisible-only dedupe or capacity evidence',t=>{
 const f=workflowFixture(t);
 for(const kind of ['dedupe','capacity']){
  const receipts=f.receipts.map(r=>r.kind===kind?{...r,sourceRefs:['\u200b\u2800']}:r);
  assert.equal(resumeWorkflow(f.b,f.base,f.approval,receipts,[],now)[0].action,'hold');
 }
});
