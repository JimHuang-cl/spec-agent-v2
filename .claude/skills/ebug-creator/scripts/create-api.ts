import fs from 'node:fs';
import {acceptedOmittedDueDate} from './api-compatibility.ts';
import path from 'node:path';
import {sha256,type Batch} from './batch.ts';
import {resumeWorkflow,type ContentApproval,type ExecutionReceipt,type LifecycleEvent} from './workflow.ts';
import {liveFieldGaps} from './live-fields.ts';
import {RunFiles} from './run-files.ts';

const origin='https://ecl.cyberlink.com';
const endpoint='/api/TSR/Ebug/Create';
function need(v:unknown,m:string):asserts v {if(!v)throw Error(m);}
export type DueDateContract={kind:'omitted'}|{kind:'null'}|{kind:'empty'}|{kind:'date';value:string};
/** Exact UI labels map to the documented API enum without rewriting approved content. */
export function apiBugBelongForOwner(owner:string):string|undefined {
 return new Map([['RD','RD'],['PM','PM'],['Marketing','Marketing'],['RD-ECL','RD-ECL'],['PC-Doc','PCDoc'],['PC-Art','PCArt'],['Setup Kit','RDSK'],['PCDoc','PCDoc'],['PCArt','PCArt'],['RDSK','RDSK']]).get(owner);
}
/** Values are current documented API IDs, never inferred from a UI label or another template. */
export type CreateMetadata={productId:string;productName:string;productCode:string;templateId:string;templateName:string;templateType:'Ebug';isIF3Project:true;sourceRefs:string[];checkedAt:string;severity:{label:string;value:number};priority:number;bugBelong:string;isOEM:boolean;isHappened:'Yes'|'No'|'Unknown';issueReproducer:'QA'|'FAE';dueDate:DueDateContract};
export type CreateContext={batch:Batch;base:string;approval:ContentApproval;receipts:ExecutionReceipt[];events:LifecycleEvent[];issueId:string;now:string};
export type PreparedCreate={issueId:string;batchId:string;contentDigest:string;requestDigest:string;body:Record<string,unknown>;metadata:CreateMetadata;limitation:string};
export function prepareCreateApi(c:CreateContext,m:CreateMetadata):PreparedCreate {
 need(c.batch.method==='if3-api'&&c.approval.authorization.method==='if3-api','Explicit approved if3-api method required');
 const state=resumeWorkflow(c.batch,c.base,c.approval,c.receipts,c.events,c.now).find(s=>s.issueId===c.issueId);
 need(state?.action==='create-authorized-content-only','Workflow does not authorize creation; reconcile/resolve gaps first: '+state?.gaps.join('; '));
 const i=c.batch.issues.find(i=>i.id===c.issueId)!;
 need(i.liveFields&&!liveFieldGaps(i.liveFields,i.target,i.problemType).length,'Validated live template/form contract required');
 need(i.problemType==='','Create API cannot fulfill an approved nonempty ProblemType');
 need(m.isIF3Project===true&&m.productId===i.target.productId&&m.templateId===i.target.templateId,'Current API metadata target mismatch');
 need(m.productName===i.target.product&&m.templateName===i.target.project&&m.templateType==='Ebug'&&!!m.productCode?.trim(),'Exact product/project metadata required');
 need(Number.isSafeInteger(Number(m.productId))&&Number(m.productId)>0&&Number.isSafeInteger(Number(m.templateId))&&Number(m.templateId)>0,'Positive numeric API product/template IDs required');
 need(m.sourceRefs?.length&&m.sourceRefs.every(x=>typeof x==='string'&&!!x.trim())&&Number.isFinite(Date.parse(m.checkedAt))&&Date.parse(m.checkedAt)<=Date.parse(c.now),'Current API metadata evidence required');
 need(m.severity.label===i.severity&&Number.isSafeInteger(m.severity.value)&&m.severity.value>=0&&Number.isSafeInteger(m.priority)&&m.priority>=0,'Exact severity mapping/priority required');
 need(i.liveFields.createForm.fields.severity?.options?.some(o=>o.label===m.severity.label&&Number(o.id)===m.severity.value),'Current observed severity option ID required');
 need(i.liveFields.createForm.fields.priority?.options?.some(o=>o.label==='N/A'&&Number(o.id)===m.priority),'Current observed N/A Priority option ID required');
 need(/(?:Z|[+-]\d{2}:\d{2})$/.test(m.checkedAt)&&m.checkedAt===i.liveFields.checkedAt,'Metadata must bind the current zoned live observation');
 need(apiBugBelongForOwner(i.owner)!==undefined&&m.bugBelong===apiBugBelongForOwner(i.owner),'Approved API BugBelong required');
 need(c.batch.creator===c.batch.creator.toUpperCase()&&/^[A-Z0-9_]+$/.test(c.batch.creator),'API Creator must be explicit uppercase identity');
 need(['QA','QAAutoTest','RD','PL','PM','OEM','BU','VIP','Others'].includes(i.bugSource),'Unsupported BugSource');
 need(typeof m.isOEM==='boolean'&&['Yes','No','Unknown'].includes(m.isHappened)&&['QA','FAE'].includes(m.issueReproducer),'Invalid API metadata');
 need(m.isHappened===i.previousBuild,'IsHappened differs from approved previous-build result');
 need(i.reproduce&&Number.isSafeInteger(i.reproduce.observed)&&Number.isSafeInteger(i.reproduce.attempts)&&i.reproduce.observed>=0&&i.reproduce.attempts>=i.reproduce.observed,'Explicit reproduction counts required');
 const body:Record<string,unknown>={Creator:c.batch.creator,ProductID:Number(i.target.productId),ProductName:m.productName,ProductCode:m.productCode,TemplateID:Number(i.target.templateId),TemplateName:m.templateName,Version:i.target.version,BuildNo:i.target.buildNo,IsOEM:m.isOEM,BugSource:i.bugSource,ParentTRCode:i.target.trCode,BugBelong:m.bugBelong,ReproduceOut:i.reproduce.observed,ReproduceTimes:i.reproduce.attempts,IsHappened:m.isHappened,ShortDescription:i.title,IssueReproducer:m.issueReproducer,Priority:m.priority,Severity:m.severity.value,DescribeIssue:i.description};
 need(m.dueDate&&['omitted','null','empty','date'].includes(m.dueDate.kind),'Explicit DueDate wire contract required');
 if(m.dueDate.kind==='null')body.DueDate=null;
 if(m.dueDate.kind==='empty')body.DueDate='';
 if(m.dueDate.kind==='date'){need(/^\d{4}-\d{2}-\d{2}$/.test(m.dueDate.value),'Invalid DueDate');body.DueDate=m.dueDate.value;}
 // ProblemType is not accepted by the documented Create API, including editable UI templates.
 const requestDigest=sha256(JSON.stringify({endpoint,body,metadata:m,contentDigest:c.approval.contentDigest,issueId:c.issueId}));
 return {issueId:c.issueId,batchId:c.batch.id,contentDigest:c.approval.contentDigest,requestDigest,body,metadata:structuredClone(m),limitation:'Prepared only. DueDate omission/null/empty are distinct wire values; none proves blank readback. ProblemType is unsupported. Attachments and all publication readback remain pending.'};
}
export type CreateAuthorization={source:'conversation';userMessageRef:string;userMessage:string;batchId:string;issueId:string;creator:string;method:'if3-api';contentDigest:string;requestDigest:string};
export type CreateRuntime={fetch:typeof fetch;now:()=>string};
/** Exclusive durable per-issue journal: presence means reconcile, never retry. No executable mutation CLI. */
export async function executeCreateApi(c:CreateContext,m:CreateMetadata,options:{authorization?:CreateAuthorization;journalPath:string;token:string;runtime?:CreateRuntime}) {
 c=structuredClone(c);m=structuredClone(m);options={...options,authorization:structuredClone(options.authorization)};
 const runtime=options.runtime?{...options.runtime}:{fetch:globalThis.fetch,now:()=>new Date().toISOString()};c.now=runtime.now();
 const p=prepareCreateApi(c,m),a=options.authorization;
 need(c.batch.issues.find(i=>i.id===c.issueId)?.source==='rd-pm'||m.dueDate.kind==='omitted','QA API execution requires explicit omitted DueDate; null/empty/date remain preparation experiments only');
 need(a?.source==='conversation'&&!!a.userMessageRef?.trim()&&!!a.userMessage?.trim()&&a.batchId===c.batch.id&&a.issueId===c.issueId&&a.creator===c.batch.creator&&a.method==='if3-api'&&a.contentDigest===p.contentDigest&&a.requestDigest===p.requestDigest,'Explicit request-bound scoped conversation authorization required');
 need(/^[A-Za-z0-9._~+\/-]+=*$/.test(options.token),'Missing/invalid API token');
 need(options.token.length>=8&&!JSON.stringify({p,a,journalPath:options.journalPath}).includes(options.token),'Credential reflection refused');
 const journalPath=path.resolve(options.journalPath);need(!fs.existsSync(journalPath),'Existing mutation journal requires reconciliation; no retry');
 const io=new RunFiles();const checked=snapshot(c.batch,c.base,io);const declared=[...checked.files.map(f=>path.resolve(c.base,f.path)),path.resolve(c.base,c.approval.reviewVersion)];const absent=io.assertSeparateOutput(journalPath,declared);
 const fd=fs.openSync(journalPath,'wx',0o600);
 const append=(event:Record<string,unknown>)=>{fs.writeSync(fd,JSON.stringify({issueId:p.issueId,batchId:p.batchId,contentDigest:p.contentDigest,requestDigest:p.requestDigest,method:'if3-api',at:runtime.now(),...event})+'\n');fs.fsyncSync(fd);};
 try {
  io.assertInputsAbsent(absent);io.verifyStable();
  append({event:'create-intent',authorization:a,endpoint,body:p.body,metadata:p.metadata});
  let response:Response;
  try {response=await runtime.fetch(origin+endpoint,{method:'POST',headers:{Authorization:'Bearer '+options.token,'Content-Type':'application/json'},body:JSON.stringify(p.body),redirect:'manual',signal:AbortSignal.timeout(30000)});}catch{append({event:'uncertain-create',reason:'network-or-timeout'});return {status:'uncertain' as const,complete:false};}
  let data:any;
  try {need(response.status===200,'Unexpected HTTP status');need(/^application\/json(?:;|$)/i.test(response.headers.get('content-type')??''),'Unexpected response content type');const text=await response.text();need(Buffer.byteLength(text)<=1048576,'Oversized create response');data=JSON.parse(text);need(data.Status==='OK'&&data.OK===true&&data.ServiceCode==='ebug'&&typeof data.FormCode==='string'&&/^[A-Z]{2,}\d{6}(?:-\d{3,}|P\d{4,})$/.test(data.FormCode),'Unknown create outcome');need(data.Href===origin+'/IF3/ebug/BPM/FormView/'+data.FormCode,'Mismatched created URL');}
  catch {append({event:'uncertain-create',reason:'unrecognized-response',httpStatus:response.status});return {status:'uncertain' as const,complete:false};}
  append({event:'created',bugCode:data.FormCode,bugUrl:data.Href});
  append({event:'attachments-pending'});append({event:'readback-pending'});
  return {status:'created' as const,bugCode:data.FormCode as string,bugUrl:data.Href as string,complete:false,limitation:p.limitation};
 } finally {fs.closeSync(fd);}
}

import {runReadonlyApi,type ApiRuntime} from './readonly-api.ts';
import {snapshot} from './batch.ts';
import {directAttachment} from './human-delivery.ts';
/** Resume only an observed created ticket. This never creates, retries, edits or deletes attachments. */
export async function uploadAndVerifyCreateApi(c:CreateContext,options:{authorization:CreateAuthorization;journalPath:string;token:string;outputDir:string;runtime?:ApiRuntime}) {
 c=structuredClone(c);options={...options,authorization:structuredClone(options.authorization)};
 const runtime=options.runtime?{...options.runtime}:{fetch:globalThis.fetch,sleep:(ms:number)=>new Promise<void>(r=>setTimeout(r,ms)),now:()=>new Date().toISOString()};c.now=runtime.now();
 const a=options.authorization;
 need(c.batch.method==='if3-api'&&a?.source==='conversation'&&a.method==='if3-api'&&a.batchId===c.batch.id&&a.issueId===c.issueId&&a.creator===c.batch.creator&&a.contentDigest===c.approval.contentDigest&&!!a.userMessageRef?.trim()&&!!a.userMessage?.trim(),'Scoped creation and attachment conversation authorization required');
 need(/^[A-Za-z0-9._~+\/-]+=*$/.test(options.token)&&options.token.length>=8,'Missing/invalid API token');
 const journalPath=path.resolve(options.journalPath);
 const rows=fs.readFileSync(journalPath,'utf8').trim().split('\n').map(x=>JSON.parse(x));
 need(rows.length>=2&&rows.every(r=>r.issueId===c.issueId&&r.batchId===c.batch.id&&r.contentDigest===a.contentDigest&&r.requestDigest===a.requestDigest),'Creation journal scope mismatch');
 need(rows[0].event==='create-intent'&&rows[0].authorization?.requestDigest===a.requestDigest&&!rows.some(r=>r.event==='uncertain-create'),'Uncertain creation must be reconciled first');
 need(JSON.stringify(rows[0].authorization)===JSON.stringify(a),'Delivery authorization differs from durable creation authorization');
 need(typeof rows[0].at==='string'&&Number.isFinite(Date.parse(rows[0].at))&&Date.parse(rows[0].at)<=Date.parse(c.now),'Invalid/future create intent time');
 const canonical=prepareCreateApi({...c,events:[],now:rows[0].at},rows[0].metadata);
 need(canonical.requestDigest===a.requestDigest&&JSON.stringify(canonical.body)===JSON.stringify(rows[0].body),'Journal canonical request differs from approved content/metadata');
 const created=rows.filter(r=>r.event==='created');need(created.length===1,'One observed created result required');const code=created[0].bugCode;
 need(typeof code==='string'&&/^[A-Z]{2,}\d{6}(?:-\d{3,}|P\d{4,})$/.test(code)&&created[0].bugUrl===origin+'/IF3/ebug/BPM/FormView/'+code,'Invalid created ticket');
 const events:LifecycleEvent[]=[...c.events,{issueId:c.issueId,event:'created',bugCode:code,receiptRef:journalPath}];
 const state=resumeWorkflow(c.batch,c.base,c.approval,c.receipts,events,c.now).find(s=>s.issueId===c.issueId);
 need(state?.action==='readback-existing'&&!state.gaps.length,'Workflow blocks existing-ticket delivery');
 const io=new RunFiles(),current=snapshot(c.batch,c.base,io),i=c.batch.issues.find(i=>i.id===c.issueId)!;
 const files=i.attachments.filter(directAttachment).map(f=>{const actual=current.files.find(x=>x.issue===i.id&&x.path===f.path);need(actual&&actual.bytes!==null&&actual.sha256!==null,'Approved file unavailable');need(actual.bytes>0&&actual.bytes<=100000000,'Upload exceeds documented per-file capacity');return {name:path.basename(f.path),path:path.resolve(c.base,f.path),bytes:actual.bytes,sha256:actual.sha256};});
 need(new Set(files.map(f=>f.name.toLowerCase())).size===files.length,'Ambiguous attachment names');
 need(!JSON.stringify({a,files,outputDir:options.outputDir}).includes(options.token),'Credential reflection refused');
 // A permanent phase reservation prevents double upload even across crashes and concurrent callers.
 const declared=[...current.files.map(f=>path.resolve(c.base,f.path)),path.resolve(c.base,c.approval.reviewVersion),journalPath];
 const absent=io.assertSeparateOutput(journalPath+'.delivery',declared);io.assertSeparateOutput(path.resolve(c.base,options.outputDir),declared);
 const lock=fs.openSync(journalPath+'.delivery','wx',0o600);try{io.assertInputsAbsent(absent);io.verifyStable();fs.writeSync(lock,JSON.stringify({issueId:i.id,requestDigest:a.requestDigest,bugCode:code})+'\n');fs.fsyncSync(lock);}finally{fs.closeSync(lock);}
 const fd=fs.openSync(journalPath,'a');
 const append=(e:Record<string,unknown>)=>{fs.writeSync(fd,JSON.stringify({issueId:i.id,batchId:c.batch.id,contentDigest:a.contentDigest,requestDigest:a.requestDigest,method:'if3-api',at:runtime.now(),...e})+'\n');fs.fsyncSync(fd);};
 try {
  const fields=rows[0].body as Record<string,unknown>;
  const before=await runReadonlyApi({outputDir:path.join(options.outputDir,'before'),initialEmptyAttachments:{bugCode:code,proof:{journalPath,requestDigest:a.requestDigest}},bugCodes:[code],expected:[{bugCode:code,fields,attachments:[]}]},c.base,options.token,runtime);
  need(before.summary.status==='passed'&&before.report.forms.length===1&&before.report.forms[0].attachments.length===0,'Current inventory/fields unresolved or existing attachments: reconcile, never repeat uploads');
  for(const f of files){
   const bytes=fs.readFileSync(f.path);need(bytes.length===f.bytes&&sha256(bytes)===f.sha256,'Approved attachment changed immediately before upload');
   const body=new FormData();body.append('formFile',new Blob([bytes]),f.name);body.append('formDataPath','$.UploadFiles');
   append({event:'attachment-intent',name:f.name,bytes:f.bytes,sha256:f.sha256});
   let response:Response;try{response=await runtime.fetch(origin+'/IF3/ebug/api/public/Attachment/code/'+code,{method:'POST',headers:{Authorization:'Bearer '+options.token},body,redirect:'manual',signal:AbortSignal.timeout(30000)});}catch{append({event:'uncertain-upload',name:f.name,reason:'network-or-timeout'});return {status:'reconcile-upload' as const,complete:false};}
   try {need(response.status===200,'Unexpected upload status');need(/^application\/json(?:;|$)/i.test(response.headers.get('content-type')??''),'Unexpected upload content type');const text=await response.text();need(Buffer.byteLength(text)<=1048576,'Oversized upload response');const data=JSON.parse(text);need(data.status==='success'&&Array.isArray(data.data)&&data.data.length===1&&data.data[0].formDataUpdated===true&&data.data[0].attachment?.displayName===f.name&&data.data[0].attachment?.serviceCode==='ebug'&&Number.isSafeInteger(data.data[0].attachment?.fileID)&&data.data[0].attachment.fileID>0,'Unknown/partial upload result');append({event:'attachment-uploaded',name:f.name,fileID:data.data[0].attachment.fileID});}
   catch {append({event:'uncertain-upload',name:f.name,reason:'unrecognized-or-partial-response',httpStatus:response.status});return {status:'reconcile-upload' as const,complete:false};}
  }
  const readback=await runReadonlyApi({outputDir:path.join(options.outputDir,'after'),bugCodes:[code],expected:[{bugCode:code,fields,attachments:files.map(({name,bytes,sha256})=>({name,bytes,sha256}))}]},c.base,options.token,runtime);
  const form=readback.report.forms[0];
  const bytesVerified=readback.summary.status==='passed'&&form?.attachments.length===files.length&&form.attachments.every((f:any)=>f.independentlyMatched&&sha256(fs.readFileSync(f.path))===f.sha256);
  // Keep raw minimum date distinct from blank; current policy accepts only an omitted request.
  const dueDateBlank=!!form&&Object.hasOwn(form.data,'DueDate')&&(form.data.DueDate===null||form.data.DueDate==='');
  const dueDateAccepted=dueDateBlank||(!Object.hasOwn(fields,'DueDate')&&rows[0].metadata.dueDate.kind==='omitted'&&acceptedOmittedDueDate(form?.data.DueDate));
  const knownLimitations=!dueDateBlank&&dueDateAccepted?['Omitted DueDate persisted as 0001-01-01; accepted known API limitation, not blank']:[];
  const publicationGaps=[...(!bytesVerified?['API field/attachment verification incomplete']:[]),...(i.source!=='rd-pm'&&!dueDateAccepted?['QA DueDate is not blank; keep raw value and resolve before publication']:[])];
  append({event:bytesVerified?'api-readback-observed':'readback-pending',reportPath:readback.summary.reportPath,dueDateBlank,dueDateAccepted,knownLimitations,publicationGaps,publicationReceipt:'pending'});
  return {status:bytesVerified?'api-readback-observed' as const:'readback-pending' as const,complete:false,bugCode:code,readback,dueDateBlank,dueDateAccepted,knownLimitations,apiDueDate:!dueDateBlank&&dueDateAccepted?{journalPath,requestDigest:a.requestDigest}:undefined,publicationGaps,limitation:'API observations only. Workflow publicationReceipt/record, formal links, semantic checks and browser visual acceptance remain pending.'};
 }catch{append({event:'delivery-held',reason:'current-inventory-or-local-validation-failed'});return {status:'delivery-held' as const,complete:false};}
 finally {fs.closeSync(fd);}
}

