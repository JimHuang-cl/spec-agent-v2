import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {workflowFixture} from './workflow-fixture.ts';
import {snapshot,validate,render,sha256,writeReview} from '../scripts/batch.ts';
import {resumeWorkflow} from '../scripts/workflow.ts';
import {publicationReceiptGaps,type PublicationReceipt} from '../scripts/publication-receipt.ts';
import {loadConfiguredReadonlyApiToken} from '../scripts/readonly-api.ts';
import type {LiveFieldContract} from '../scripts/live-fields.ts';
const contract=(target: {product:string;productId:string;project:string;templateId:string}):LiveFieldContract=>({policy:'live-fields-v1',...target,if3TemplateId:'SIMULATED-IF3',checkedAt:'2026-10-30T08:00:00Z',sourceRefs:['synthetic combined observation'],templateSourceRefs:['synthetic raw template'],createForm:{observedAt:'2026-10-30T08:00:00Z',sourceRefs:['synthetic create UI'],fields:Object.fromEntries(['product','version','build','previousBuild','dueDate','problemType','severity','priority','frequency','description'].map(k=>[k,{state:k==='problemType'?'absent' as const:'editable' as const,sourceRefs:['synthetic field '+k]}]))}});
test('live UI metadata admits blank hidden classification but historical drafts still require classification',t=>{
 const f=workflowFixture(t);f.i.problemType='';assert.throws(()=>validate(f.b),/problemType/);f.i.liveFields=contract(f.i.target);assert.doesNotThrow(()=>validate(f.b));const html=render(f.b,f.base);assert.match(html,/live-fields-v1/);assert.match(html,/synthetic create UI/);
 for(const mutate of [(c:LiveFieldContract)=>c.templateId='OTHER',(c:LiveFieldContract)=>c.createForm.fields.problemType.sourceRefs=[]]){const prior:LiveFieldContract=structuredClone(f.i.liveFields!);mutate(f.i.liveFields!);assert.throws(()=>validate(f.b));f.i.liveFields=prior;}
 f.i.problemType='N/A';assert.throws(()=>validate(f.b),/never invent/);f.i.problemType='';f.i.previousBuild='guessed';assert.throws(()=>validate(f.b),/previous build/);
});
test('field contract is digest-bound and old approvals are not silently migrated',t=>{
 const f=workflowFixture(t);f.i.problemType='';f.i.liveFields=contract(f.i.target);assert.throws(()=>resumeWorkflow(f.b,f.base,f.approval,f.receipts,[],'2026-10-30T08:30:00Z'),/changed/);
 const digest=snapshot(f.b,f.base).digest,a={...f.approval,contentDigest:digest},receipts=f.receipts.map(r=>({...r,contentDigest:digest,capacity:r.capacity?{...r.capacity,contentDigest:digest}:undefined}));assert.equal(resumeWorkflow(f.b,f.base,a,receipts,[],'2026-10-30T08:30:00Z')[0].action,'create-authorized-content-only');f.i.liveFields.createForm.fields.dueDate.sourceRefs.push('changed');assert.throws(()=>resumeWorkflow(f.b,f.base,a,receipts,[],'2026-10-30T08:30:00Z'),/changed/);
});
test('new receipt may omit unavailable classification only with exact target evidence and retains N/M gates',t=>{
 const f=workflowFixture(t),fields:Record<string,string>={product:f.i.target.product,productId:f.i.target.productId,project:f.i.target.project,templateId:f.i.target.templateId,version:f.i.target.version,buildNo:f.i.target.buildNo,creator:f.b.creator,bugSource:'QA',bugBelong:'RD',severity:'3 Normal',priority:'N/A',previousBuild:'Unknown',reproduce:'1/1'};
 const r:PublicationReceipt={liveFields:contract(f.i.target),bugCode:'VDE261030P0001',bugUrl:'https://example.invalid/VDE261030P0001',createdAt:'2026-10-30T08:30:00Z',dedupe:{checkedAt:'2026-10-30T08:00:00Z',receiptRefs:['synthetic'],scope:'synthetic',resolution:'none',noExactDuplicate:true},profile:{inherited:false,fieldsVerified:true,receiptRefs:['synthetic']},expected:{title:'synthetic',description:'synthetic',fields,attachments:[]},observed:{title:'synthetic',description:'synthetic',fields:{...fields},attachments:[],receiptRefs:['synthetic']}};
 assert.deepEqual(publicationReceiptGaps(r,f.base),[]);const future=structuredClone(r);future.liveFields!.checkedAt=future.liveFields!.createForm.observedAt='2027-01-01T00:00:00Z';assert.ok(publicationReceiptGaps(future,f.base).some(g=>g.includes('precede')));const old=structuredClone(r);delete old.liveFields;assert.ok(publicationReceiptGaps(old,f.base).some(g=>g.includes('problemType')));
 for(const [key,value]of Object.entries({problemType:'N/A',reproduce:'0/0',previousBuild:'Maybe',productId:'OTHER'})){const changed=structuredClone(r);changed.expected.fields[key]=value;changed.observed.fields[key]=value;assert.ok(publicationReceiptGaps(changed,f.base).length,key);}
});
test('configured credential source has explicit-file precedence and never falls back after selected-file failure',t=>{
 const f=workflowFixture(t),old=process.env.ECL_TOKEN_FILE,env=process.env.EBUG_API_TOKEN;const file=path.join(f.base,'credential.txt');fs.writeFileSync(file,'SYNTHETIC_SELECTED_FILE');process.env.ECL_TOKEN_FILE=file;process.env.EBUG_API_TOKEN='SYNTHETIC_ENV';
 try{assert.equal(loadConfiguredReadonlyApiToken(),'SYNTHETIC_SELECTED_FILE');process.env.ECL_TOKEN_FILE=file+'.missing';assert.throws(()=>loadConfiguredReadonlyApiToken(),/authorized token file/);assert.equal(loadConfiguredReadonlyApiToken(file),'SYNTHETIC_SELECTED_FILE');delete process.env.ECL_TOKEN_FILE;assert.equal(loadConfiguredReadonlyApiToken(),'SYNTHETIC_ENV');}finally{if(old===undefined)delete process.env.ECL_TOKEN_FILE;else process.env.ECL_TOKEN_FILE=old;if(env===undefined)delete process.env.EBUG_API_TOKEN;else process.env.EBUG_API_TOKEN=env;}
});
