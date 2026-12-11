import {readApiCreateProof} from './api-compatibility.ts';
import {blankProblemTypeAllowed} from './live-fields.ts';
import {qaRdFieldGaps} from './qa-filing.ts';
import {RunFiles} from './run-files.ts';
import fs from 'node:fs';import path from 'node:path';import {pathToFileURL} from 'node:url';
import {snapshot,renderReview,reviewAssets,writeReview,checkReview,inspect,reviewedBatch,sha256,type Batch,type ConversationApproval} from './batch.ts';
import {directAttachment} from './human-delivery.ts';
import {capacityGaps,zonedTime,validEvidenceRefs,type CapacityReceipt} from './preflight.ts';
import {diagnosticAssessment} from './pdr-diagnostics.ts';
import {publicationReceiptGaps,type PublicationReceipt} from './publication-receipt.ts';
export type ContentApproval={policy:'receipts-v1';reviewVersion:string;contentDigest:string;reviewSha256:string;selectedIds:string[];priorityRdRequired?:'N/A';approvedFiles?:ReturnType<typeof snapshot>['files'];qaFilingPolicy?:'rd-fields-unset-v1';authorization:ConversationApproval['authorization']};
export type ExecutionReceipt={sequence:number;issueId:string;contentDigest:string;kind:'dedupe'|'capacity';checkedAt:string;expiresAt:string;sourceRefs:string[];noExactDuplicate?:boolean;formRdFields?:Record<string,string>;capacity?:CapacityReceipt};
export type LifecycleEvent={issueId:string;event:'create-intent'|'uncertain-create'|'created'|'complete';bugCode?:string;receiptRef:string};
const need=(v:unknown,m:string):void=>{if(!v)throw Error(m);};
function validateReceipts(batch:Batch,receipts:ExecutionReceipt[]):void{
 need(receipts.every((r,n)=>Number.isSafeInteger(r.sequence)&&r.sequence>0&&(n===0||r.sequence>receipts[n-1].sequence)),'Execution receipts must be append-only ordered');
 need(receipts.every(r=>batch.issues.some(i=>i.id===r.issueId)),'Unknown execution receipt issue');

}

function validReceipt(r:ExecutionReceipt):boolean{
 return ['dedupe','capacity'].includes(r.kind)&&zonedTime(r.checkedAt)&&zonedTime(r.expiresAt)&&Date.parse(r.checkedAt)<=Date.parse(r.expiresAt)&&validEvidenceRefs(r.sourceRefs);
}
const validBugCode=(v:unknown):v is string=>typeof v==='string'&&/^[A-Z]{2,}\d{6}(?:-\d{3,}|P\d{4,})$/i.test(v);
function validLifecycleEvent(e:LifecycleEvent):boolean{
 return ['create-intent','uncertain-create','created','complete'].includes(e.event)&&typeof e.receiptRef==='string'&&!!e.receiptRef.trim()&&(!['created','complete'].includes(e.event)||validBugCode(e.bugCode))&&(e.bugCode===undefined||validBugCode(e.bugCode));
}
/** Projection of operation evidence; repeated read-only observations do not change the phase. */
function lifecycleState(history:LifecycleEvent[],base:string){
 const seen=new Set<string>(),seenEvents=new Set<string>(),context:unknown[]=[];let pending=false,lastMutation=-1,hasCreation=false;
 const key=(ref:string)=>{const resolved=path.resolve(base,ref);return process.platform==='win32'?resolved.toLowerCase():resolved;};
 history.forEach((e,n)=>{
  if(validLifecycleEvent(e)){const identity=JSON.stringify([e.event,e.bugCode??null,key(e.receiptRef)]);if(seenEvents.has(identity))return;seenEvents.add(identity);}
  if(['create-intent','uncertain-create'].includes(e.event)){pending=true;lastMutation=n;context.push({event:e.event,receiptRef:e.receiptRef});}
  else if(e.event==='created'&&validLifecycleEvent(e)){
   const ref=key(e.receiptRef),fresh=!seen.has(ref);
   if(!hasCreation||pending&&fresh){context.push({event:e.event,bugCode:e.bugCode,receiptRef:e.receiptRef});hasCreation=true;}
   if(pending&&fresh)pending=false;
   seen.add(ref);
  }
 });
 return {pending,lastMutation,digest:sha256(JSON.stringify(context))};
}
/** Review content is immutable. Runtime dedupe/capacity/readback records live separately. */
export function approveContent(batch:Batch,base:string,record:ConversationApproval,reviewFile:string):ContentApproval{
 need(batch.executionPolicy==='receipts-v1','New workflow requires receipts-v1');need(record.schemaVersion===1,'Unsupported conversation approval schema');const io=new RunFiles(),s=snapshot(batch,base,io),auth=record.authorization,page=io.read(reviewFile);
 need(record.batchDigest===s.digest&&auth?.source==='conversation'&&auth.userMessageRef?.trim()&&auth.userMessage?.trim()&&auth.creator===batch.creator&&auth.method===batch.method&&auth.reviewSha256===io.hash(reviewFile),'Stale content or missing direct scoped conversation approval');
 need(Array.isArray(record.decisions)&&record.decisions.every(d=>d&&typeof d.id==='string')&&record.decisions.length===batch.issues.length&&new Set(record.decisions.map(d=>d.id)).size===batch.issues.length&&record.decisions.every(d=>batch.issues.some(i=>i.id===d.id)&&['file','hold'].includes(d.action)),'Decisions must cover exact issue scope');
 // Canonical sidecar construction and portable assets are checked by the shared review checker.
 // Use deterministic canonical rendering with the original sidecar name, avoiding any writes.
 const assets=reviewAssets(batch,base,reviewFile,io);
 const review=renderReview(batch,base,assets.links,io,s);
 need(page.equals(Buffer.from(review.page)),'Review is not canonical content');
 for(const [name,bytes] of assets.copies)need(io.read(path.join(assets.folder,name)).equals(bytes),'Review sidecar changed');
 if(assets.copies.size)checkReview(reviewFile,io);else need(!fs.existsSync(assets.folder),'Unexpected review sidecars');
 const selectedIds=record.decisions.filter(d=>d.action==='file').map(d=>d.id);
 for(const id of selectedIds){
  const held=review.report[id];
  need(!held.length,`${id} content held: ${held.join('; ')}`);
 }
 io.verifyStable();
 return {policy:'receipts-v1',reviewVersion:path.basename(reviewFile),contentDigest:s.digest,reviewSha256:auth.reviewSha256,selectedIds,approvedFiles:s.files,...(batch.issues.some(i=>selectedIds.includes(i.id)&&i.source!=='rd-pm')?{qaFilingPolicy:'rd-fields-unset-v1' as const,priorityRdRequired:'N/A' as const}:{}),authorization:{...auth}};
}
export function resumeWorkflow(batch:Batch,base:string,approval:ContentApproval,receipts:ExecutionReceipt[],events:LifecycleEvent[],now:string,io=new RunFiles()){
 const result=buildResumeState(batch,base,approval,receipts,events,now,io);
 io.verifyStable();
 return result;
}

function buildResumeState(batch:Batch,base:string,approval:ContentApproval,receipts:ExecutionReceipt[],events:LifecycleEvent[],now:string,io:RunFiles){
 need(zonedTime(now),'Valid zoned workflow time required');
 const current=snapshot(batch,base,io);
 const boundFiles=approval.approvedFiles;
 const boundDigest=Array.isArray(boundFiles)?sha256(JSON.stringify({batch:reviewedBatch(batch),files:boundFiles})):undefined;
 need(batch.executionPolicy==='receipts-v1'&&approval.policy==='receipts-v1'&&(boundFiles===undefined?current.digest:boundDigest)===approval.contentDigest,'Content/attachment bytes changed; renewed review/approval required');
 need(approval.authorization.reviewSha256===approval.reviewSha256&&/^[a-f0-9]{64}$/.test(approval.reviewSha256)&&!!approval.reviewVersion?.trim()&&approval.authorization.source==='conversation'&&approval.authorization.userMessageRef?.trim()&&approval.authorization.userMessage?.trim()&&approval.authorization.creator===batch.creator&&approval.authorization.method===batch.method,'Invalid approval scope');
 validateReceipts(batch,receipts);
 need(new Set(approval.selectedIds).size===approval.selectedIds.length,'Duplicate selected issue');
 need(events.every(e=>batch.issues.some(i=>i.id===e.issueId)),'Invalid lifecycle event scope; reconcile actual creation first');
 const contentGaps=inspect(batch,base,false,io,current);
 const result=approval.selectedIds.map(id=>{
  const i=batch.issues.find(i=>i.id===id);need(i,'Unknown approved issue');const issue=i!;const gaps=[...(contentGaps[id]??['Missing issue'])],creationGaps:string[]=[];
  if(receipts.some(r=>r.issueId===id&&(typeof r.contentDigest!=='string'||!/^[a-f0-9]{64}$/.test(r.contentDigest))))creationGaps.push('Invalid execution receipt approval scope');
  const scoped=receipts.filter(r=>r.issueId===id&&r.contentDigest===approval.contentDigest);
  if(scoped.some(r=>!['dedupe','capacity'].includes(r.kind)))creationGaps.push('Unsupported execution receipt kind');
  if(issue.liveFields&&Date.parse(issue.liveFields.checkedAt)>Date.parse(now))creationGaps.push('Live create-form observation is in the future');
  const currentFiles=current.files.filter(f=>f.issue===id);
  if(boundFiles&&JSON.stringify(boundFiles.filter(f=>f.issue===id))!==JSON.stringify(currentFiles)){
   gaps.push('Approved attachment bytes changed for this issue; renewed review/approval required');
  }
  const files=issue.attachments.filter(directAttachment).flatMap(a=>{
   const file=currentFiles.find(f=>f.path===a.path);
   if(!file||file.bytes===null||file.sha256===null){gaps.push('Approved attachment unavailable: '+a.path);return [];}
   return [{name:path.basename(a.path),bytes:file.bytes,sha256:file.sha256}];
  });
  const latest=(kind:ExecutionReceipt['kind'])=>scoped.filter(r=>r.kind===kind).at(-1);
  for(const kind of ['dedupe','capacity'] as const){if(kind==='capacity'&&!files.length)continue;const r=latest(kind);if(r&&!validReceipt(r)){creationGaps.push('Invalid execution receipt interval/source references');continue;}if(r&&scoped.some(prior=>prior.kind===kind&&prior.sequence<r.sequence&&validReceipt(prior)&&Date.parse(prior.checkedAt)<=Date.parse(now)&&Date.parse(prior.checkedAt)>Date.parse(r.checkedAt))){creationGaps.push('Execution receipt observation time moved backwards: '+kind);continue;}if(!r||r.contentDigest!==approval.contentDigest||!r.sourceRefs?.length||!zonedTime(now)||!zonedTime(r.checkedAt)||!zonedTime(r.expiresAt)||Date.parse(r.checkedAt)>Date.parse(now)||Date.parse(r.expiresAt)<Date.parse(now)){creationGaps.push('Missing/stale '+kind+' execution receipt');continue;}
   if(kind==='dedupe'&&r.noExactDuplicate!==true)creationGaps.push('Dedupe unresolved/exact match');
   if(kind==='dedupe'&&approval.qaFilingPolicy==='rd-fields-unset-v1'&&issue.source!=='rd-pm')creationGaps.push(...qaRdFieldGaps({},r.formRdFields,'form',approval.priorityRdRequired==='N/A'));
   if(kind==='capacity'){
    const actual=r.capacity;
    if(actual&&zonedTime(actual.checkedAt)&&scoped.some(prior=>prior.kind===kind&&prior.sequence<r.sequence&&validReceipt(prior)&&prior.capacity?.contentDigest===approval.contentDigest&&zonedTime(prior.capacity.checkedAt)&&Date.parse(prior.checkedAt)<=Date.parse(now)&&Date.parse(prior.capacity.checkedAt)<=Date.parse(now)&&Date.parse(prior.capacity.checkedAt)>Date.parse(actual.checkedAt)&&capacityGaps(prior.capacity,approval.contentDigest,files,prior.capacity.checkedAt).every(g=>g==='File exceeds documented/tested capacity for this scope'||g==='Capacity remains unknown; local threshold is not server acceptance')))creationGaps.push('Capacity observation time moved backwards');
    creationGaps.push(...capacityGaps(actual,approval.contentDigest,files,now));
   }}
  const history=events.filter(e=>e.issueId===id);
  const invalidHistory=history.some(e=>!validLifecycleEvent(e));
  if(invalidHistory)gaps.push('Invalid lifecycle event; reconcile actual creation first');
  const codes=[...new Set(history.map(e=>e.bugCode).filter(validBugCode).map(code=>code.toUpperCase()))];if(codes.length>1)gaps.push('Conflicting BugCodes; reconcile before further actions');
  // Only an observed created event resolves a create intent/unknown outcome.
  // A completion marker alone cannot erase an unresolved later side effect.
  const {pending,lastMutation}=lifecycleState(history,base);
  if(!codes.length&&!pending)gaps.push(...creationGaps);
  let complete=false;let completedCreatedAt:string|undefined;const completionGaps:string[]=[];
  // Read-only repeated observations do not invalidate a proven completion.
  // Any later mutation intent invalidates older completion proofs for this stage.
  for(let n=history.length-1;n>lastMutation&&!pending&&codes.length===1;n--){
   const e=history[n];if(e.event!=='complete')continue;
   const prior=history.slice(0,n);
   if(!prior.some(event=>event.event==='created'&&event.bugCode?.toUpperCase()===e.bugCode?.toUpperCase()&&validLifecycleEvent(event)))continue;
   try{
    const bytes=fs.readFileSync(path.resolve(base,e.receiptRef)),c=JSON.parse(bytes.toString('utf8'));
    complete=c.status==='complete'&&c.issueId===id&&c.contentDigest===approval.contentDigest&&c.reviewVersion===approval.reviewVersion&&validBugCode(c.bugCode)&&c.bugCode.toUpperCase()===codes[0]&&c.textFields==='verified'&&c.attachments==='verified'&&c.remoteMutation===false;
    if(complete&&c.lifecycleDigest!==undefined)complete=c.lifecycleDigest===lifecycleState(prior,base).digest;
    else if(complete&&lastMutation>=0){
     // Legacy proofs remain readable. Following an already completed phase,
     // a recycled or unavailable old proof cannot certify a later readback.
     for(const old of history.slice(0,lastMutation).filter(x=>x.event==='complete')){
      try{if(sha256(fs.readFileSync(path.resolve(base,old.receiptRef)))===sha256(bytes))complete=false;}catch{complete=false;}
     }
    }
    if(complete&&Object.hasOwn(c,'createdAt')){
     complete=zonedTime(c.createdAt)&&zonedTime(c.at)&&Date.parse(c.createdAt)<=Date.parse(c.at);
     if(complete)completedCreatedAt=c.createdAt;
    }
   }catch{/* Recover local proof or validate readback; never recreate. */}
   if(complete)break;
  }
  if(!complete&&history.some(e=>e.event==='complete'))completionGaps.push('Missing/mismatched durable completion receipt; recover the existing local record or validate fresh readback');
  const action=codes.length>1?'hold':pending?'reconcile-before-create':complete&&!invalidHistory?'complete':gaps.length?'hold':codes.length?'readback-existing':'create-authorized-content-only';
  return {issueId:id,bugCode:codes[0]??null,action,gaps,creationGaps,completionGaps,completedCreatedAt,diagnostics:issue.source==='rd-pm'||issue.target.product!=='PowerDirector'?null:diagnosticAssessment(issue.pdrDiagnostics,issue.fullBuild,issue.attachments,base),limitation:'This is a scoped handoff, not remote execution, authority creation or proof that supplied receipts are authentic.'};
 });
 return result;
}
/** Record completed readback only after standard byte/field checks and exact approval binding. */
export function recordWorkflow(batch:Batch,base:string,approval:ContentApproval,receipts:ExecutionReceipt[],events:LifecycleEvent[],now:string,issueId:string,publication:PublicationReceipt,publicationBase=base){
 // Creation gates are evaluated at the observed creation time, not the later bookkeeping time.
 need(zonedTime(now)&&zonedTime(publication.createdAt)&&Date.parse(publication.createdAt)<=Date.parse(now),'Invalid/future observed creation time');
 validateReceipts(batch,receipts);
 const creationReceipts=receipts.filter(r=>!zonedTime(r.checkedAt)||Date.parse(r.checkedAt)<=Date.parse(publication.createdAt));
 const io=new RunFiles();
 const state=buildResumeState(batch,base,approval,creationReceipts,events,publication.createdAt,io).find(x=>x.issueId===issueId);need(state&&['readback-existing','complete'].includes(state.action)&&!state.gaps.length&&(state.action==='complete'||!state.creationGaps.length),'Readback requires existing reconciled BugCode and execution receipts valid at observed creation');const issue=batch.issues.find(x=>x.id===issueId)!;
 need(events.some(e=>e.issueId===issueId&&e.event==='created'&&e.bugCode?.toUpperCase()===state!.bugCode&&validLifecycleEvent(e)),'Completion requires an observed creation for this BugCode');
 need(!state!.completedCreatedAt||Date.parse(state!.completedCreatedAt)===Date.parse(publication.createdAt),'Observed creation time differs from the completion receipt');
 need(!publication.apiDueDate||batch.method==='if3-api','API DueDate exception requires approved if3-api method');
 if(publication.apiDueDate){const intent=readApiCreateProof(publication.apiDueDate,publicationBase,publication.bugCode,false,io);need(intent.contentDigest===approval.contentDigest&&intent.batchId===batch.id&&intent.issueId===issueId,'API DueDate proof differs from approved batch/issue/content');}
 const freshQa=approval.qaFilingPolicy==='rd-fields-unset-v1'&&issue.source!=='rd-pm';
 const gaps=publicationReceiptGaps(publication,publicationBase,freshQa?state!.action!=='complete':undefined,approval.priorityRdRequired==='N/A',io);need(!gaps.length,gaps.join('; '));need(publication.bugCode.toUpperCase()===state!.bugCode&&publication.expected.title===issue.title&&publication.expected.description===issue.description,'Publication text/BugCode differs from approved content');
 need(Array.isArray(publication.observed.linkedEbugs),'Current formal Linked Bugs readback required');
 need(JSON.stringify(publication.observed.linkedEbugs!.map(code=>validBugCode(code)?code.toUpperCase():null).sort())===JSON.stringify((issue.filingChecks?.linked.items.map(x=>x.bugCode)??[]).sort()),'Formal links differ from reviewed plan');
 const expected=issue.attachments.filter(directAttachment).map(a=>{return {name:path.basename(a.path),...io.digest(path.resolve(base,a.path))};});
 const submitted=new Map(publication.expected.attachments.map(a=>[a.name,a]));
 need(new Set(expected.map(a=>a.name)).size===expected.length&&submitted.size===expected.length&&expected.every(a=>{
  const item=submitted.get(a.name);
  return item?.bytes===a.bytes&&item.sha256.toLowerCase()===a.sha256;
 }),'Published delivery differs from approval');
 if(issue.liveFields){need(JSON.stringify(publication.liveFields)===JSON.stringify(issue.liveFields),'Published live field contract differs from approval');need(publication.expected.fields.previousBuild===issue.previousBuild&&publication.expected.fields.reproduce===`${issue.reproduce!.observed}/${issue.reproduce!.attempts}`,'Published previous-build/N/M differs from approval');}
 for(const [key,value] of Object.entries({product:issue.target.product,templateId:issue.target.templateId,version:issue.target.version,buildNo:issue.target.buildNo,trCode:issue.target.trCode,creator:batch.creator,bugSource:issue.bugSource,bugBelong:issue.owner,severity:issue.severity,...(issue.liveFields&&blankProblemTypeAllowed(issue.liveFields)?{}:{problemType:issue.problemType})}))need(publication.expected.fields[key]===value,'Published field differs from approval: '+key);
 io.verifyStable();
 return {at:now,createdAt:publication.createdAt,issueId,reviewVersion:approval.reviewVersion,bugCode:publication.bugCode,contentDigest:approval.contentDigest,status:'complete',textFields:'verified',attachments:'verified',figmaComparison:issue.figmaComparison??null,lifecycleDigest:lifecycleState(events.filter(e=>e.issueId===issueId),base).digest,diagnostics:state!.diagnostics,remoteMutation:false};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){
 try{const [command,file,out]=process.argv.slice(2);need(file&&out,'Usage: workflow.ts review|approve|resume|record input.json NEW-output');const p=JSON.parse(fs.readFileSync(file,'utf8')),base=path.dirname(path.resolve(file));const batch:Batch=p.batch;
 if(command==='review'){need(batch.executionPolicy==='receipts-v1','Use receipts-v1');writeReview(batch,base,out);}else{const result=command==='approve'?approveContent(batch,base,p.approval,path.resolve(base,p.reviewPath)):command==='resume'?resumeWorkflow(batch,base,p.approval,p.receipts,p.events,p.now):command==='record'?recordWorkflow(batch,base,p.approval,p.receipts,p.events,p.now,p.issueId,p.publicationReceipt,base):null;need(result,'Unknown workflow command');fs.writeFileSync(out,JSON.stringify(result,null,2)+'\n',{flag:'wx'});}
 }catch(e){console.error(String(e));process.exitCode=1;}
}
