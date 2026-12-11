import {workflowFixture} from './workflow-fixture.ts';
import {prepareHumanDelivery,directAttachment} from '../scripts/human-delivery.ts';
import {semanticSubjectHash} from '../scripts/semantic-review.ts';
import {newWorkGaps} from '../scripts/check-new-work.ts';
import {fileURLToPath} from 'node:url';
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {spawnSync} from 'node:child_process';
import {prepareSourceBundle,verifySourceBundle,sourceDeliveryGaps,sourceSizeGaps,SOURCE_LIMIT,type SourcePlan} from '../scripts/source-bundle.ts';
import {createZip,zipMembers} from '../scripts/archive.ts';
import {diagnosticAssessment,diagnosticGaps,type PdrDiagnostics} from '../scripts/pdr-diagnostics.ts';
import {severityGaps} from '../scripts/severity.ts';import {qtTitleGaps,conciseScopeGaps} from '../scripts/task-policy.ts';
import {capacityGaps,reconcileDownload,selectedFieldDiff,observedFrameTargets,reviewCapability,type DownloadAttempt} from '../scripts/preflight.ts';
import {currentStatus,renderCurrentStatus,appendWorkflowCompletion,type ProgressEvent} from '../scripts/current-status.ts';
import {approveContent,resumeWorkflow,recordWorkflow,type ExecutionReceipt,type LifecycleEvent,type ContentApproval} from '../scripts/workflow.ts';
import {snapshot,sha256,writeReview,approve,approveConversation,inspect,type Batch,type ConversationApproval} from '../scripts/batch.ts';
import type {PublicationReceipt} from '../scripts/publication-receipt.ts';
const tmp=(t:test.TestContext)=>{const p=fs.mkdtempSync(path.join(os.tmpdir(),'ebug-190-'));t.after(()=>fs.rmSync(p,{recursive:true,force:true}));return p;};
const read=(n:string)=>JSON.parse(fs.readFileSync(new URL('../examples/'+n,import.meta.url),'utf8'));
test('Source default packages empty project, Unicode/relative media, guide and hashes without duplicate delivery',t=>{
 const base=tmp(t);fs.writeFileSync(path.join(base,'empty.pds'),'');fs.writeFileSync(path.join(base,'media.bin'),'original bytes');
 const plan:SourcePlan={policy:'source-zip-v1',id:'SOURCE',files:[{path:'empty.pds',member:'project/empty.pds',sourceRefs:['synthetic']},{path:'media.bin',member:'素材/media.bin',sourceRefs:['synthetic']}]};
 const r=prepareSourceBundle(plan,base,path.join(base,'out')),zip=fs.readFileSync(r.deliveredPath),members=zipMembers(zip);
 assert.equal(members.get('project/empty.pds')!.length,0);assert.equal(sha256(members.get('project/empty.pds')!),sha256(Buffer.alloc(0)));assert.ok(members.get('README-REPRO.txt'));assert.ok(members.get('SHA256SUMS'));
 assert.deepEqual(verifySourceBundle(zip,r),[]);assert.equal(r.attachments.filter(a=>!('archivedIn' in a)).length,1);assert.equal(fs.readFileSync(path.join(base,'empty.pds')).length,0);assert.equal(r.uploadAdmission,'pending actual server capacity/readback');
 const changed=Buffer.from(zip);changed[40]^=1;assert.ok(verifySourceBundle(changed,r).length);
 const wrong=createZip([['project/empty.pds',Buffer.from('changed')],['素材/media.bin',Buffer.from('original bytes')],['README-REPRO.txt',Buffer.from('guide')],['SHA256SUMS',Buffer.from('wrong')]]);assert.ok(verifySourceBundle(wrong,r).some(g=>g.includes('member')));
 assert.throws(()=>prepareSourceBundle(plan,base,path.join(base,'out')),/existing/);
});
for(const member of ['../bad','/absolute','C:/bad','a\\b','a//b','a/./b','README-REPRO.txt','readme-repro.TXT','SHA256SUMS','bad\nname','CON.txt','name.','bad?name'])test('Source rejects unsafe/reserved name '+JSON.stringify(member),t=>{
 const base=tmp(t);fs.writeFileSync(path.join(base,'file'),'bytes');assert.throws(()=>prepareSourceBundle({policy:'source-zip-v1',id:'X',files:[{path:'file',member,sourceRefs:['s']}]},base,path.join(base,'out')),/Unsafe/);assert.ok(!fs.existsSync(path.join(base,'out')));
});
test('Source decimal 100 MB boundaries, duplicate members, single-file exception and 0 byte exception',t=>{
 assert.equal(SOURCE_LIMIT,100000000);assert.deepEqual(sourceSizeGaps(SOURCE_LIMIT-1,SOURCE_LIMIT-1),[]);assert.ok(sourceSizeGaps(SOURCE_LIMIT,1).length);assert.ok(sourceSizeGaps(1,SOURCE_LIMIT).length);assert.ok(sourceSizeGaps(-1,1).length);
 const base=tmp(t);fs.writeFileSync(path.join(base,'file'),'bytes');const p:SourcePlan={policy:'source-zip-v1',id:'X',files:[{path:'file',member:'file',sourceRefs:['s']}]};
 assert.throws(()=>prepareSourceBundle({...p,files:[...p.files,{...p.files[0],member:'FILE'}]},base,path.join(base,'dup')),/duplicate/);
 assert.throws(()=>prepareSourceBundle({...p,singleFileException:{reason:'',userMessageRef:'',userMessage:''}},base,path.join(base,'bad')),/exception/);
 const r=prepareSourceBundle({...p,singleFileException:{reason:'One self-contained file; no dependencies',userMessageRef:'synthetic-only',userMessage:'Synthetic direct-file decision'}},base,path.join(base,'direct'));assert.equal(r.attachments.length,1);assert.deepEqual(verifySourceBundle(Buffer.from('bytes'),r),[]);
 fs.writeFileSync(path.join(base,'file'),'');assert.throws(()=>prepareSourceBundle({...p,singleFileException:{reason:'empty',userMessageRef:'s',userMessage:'s'}},base,path.join(base,'empty')),/exception/);
});
test('Source raw size checked before reading giant sparse input; ZIP creation validates its own safe members',t=>{
 const base=tmp(t),file=path.join(base,'large');const fd=fs.openSync(file,'w');fs.ftruncateSync(fd,SOURCE_LIMIT);fs.closeSync(fd);assert.throws(()=>prepareSourceBundle({policy:'source-zip-v1',id:'X',files:[{path:file,member:'large',sourceRefs:['s']}]},base,path.join(base,'out')),/100 MB/);
 assert.throws(()=>createZip([['../bad',Buffer.from('x')]]),/Unsafe/);assert.throws(()=>createZip([['same',Buffer.from('x')],['SAME',Buffer.from('y')]]),/Duplicate/);
});
test('Source relative duplicate basenames are valid, but direct reuploads and missing member rows hold',t=>{
 const base=tmp(t);for(const folder of ['a','b']){fs.mkdirSync(path.join(base,folder));fs.writeFileSync(path.join(base,folder,'same.bin'),folder);}
 const r=prepareSourceBundle({policy:'source-zip-v1',id:'NAMES',files:['a','b'].map(f=>({path:f+'/same.bin',member:f+'/same.bin',sourceRefs:['synthetic relative dependency']}))},base,path.join(base,'out'));
 assert.deepEqual(sourceDeliveryGaps(r,r.attachments,base),[]);
 assert.ok(sourceDeliveryGaps(r,[...r.attachments,{path:path.join(base,'a/same.bin'),group:'fixture'}],base).some(g=>g.includes('separately')));
 assert.ok(sourceDeliveryGaps(r,r.attachments.slice(0,-1),base).some(g=>g.includes('missing')));
});
function diagnosticFixture(t:test.TestContext){const base=tmp(t),build='25.0.1028.0',start='2026-10-30T08:00:00.000Z',end='2026-10-30T08:01:45.729Z';fs.writeFileSync(path.join(base,'log'),'synthetic session log');fs.writeFileSync(path.join(base,'dump'),'synthetic matched dump');
 const d:PdrDiagnostics={incident:'crash',replay:{build,startedAt:start,endedAt:end,sourceRefs:['session-A']},userLog:{status:'attached',path:'log',sha256:sha256('synthetic session log'),build,observedBuild:'25.0.1023.0',startedAt:start,endedAt:'2026-10-30T08:01:38.219Z',sourceRefs:['session-A log header'],buildAssociation:{reason:'Same session association retained',sourceRefs:['session-A event'],acceptedByUserRefs:['synthetic acceptance']}},crashDump:{status:'attached',path:'dump',sha256:sha256('synthetic matched dump'),build,startedAt:end,endedAt:end,sourceRefs:['session-A crash event']}};
 const files=[{path:'log',group:'diagnostic'},{path:'dump',group:'diagnostic'}];return {base,d,build,files};}
test('diagnostic acceptance retains 1023/1028 and 7.510 seconds technical gap, with bound evidence only',t=>{
 const {base,d,build,files}=diagnosticFixture(t);assert.ok(diagnosticGaps(d,build,files,base).length);
 d.acceptedLimitations=[{code:'user-log-coverage',sha256:d.userLog.sha256!,build,startedAt:d.replay.startedAt,endedAt:d.replay.endedAt,replaySourceRefs:['session-A'],observedStartedAt:d.userLog.startedAt!,observedEndedAt:d.userLog.endedAt!,reason:'Tail gap accepted, not repaired',userMessageRef:'synthetic-human-message',userMessage:'Synthetic acceptance of this exact gap and log',corroboratingRefs:['matched dump/event']}];
 const a=diagnosticAssessment(d,build,files,base);assert.equal(a.status,'accepted-with-limitations');assert.deepEqual(a.blocking,[]);assert.equal(a.technicalGaps.length,1);assert.ok(a.findings.some(f=>f.code==='user-log-coverage-end'));assert.ok(a.findings.some(f=>f.code==='user-log-observed-build'));assert.equal(Date.parse(d.replay.endedAt)-Date.parse(d.userLog.endedAt!),7510);
 const original=structuredClone(d);
 for(const mutate of [(v:PdrDiagnostics)=>{v.replay.sourceRefs=['session-B']},(v:PdrDiagnostics)=>{v.acceptedLimitations![0].sha256='0'.repeat(64)},(v:PdrDiagnostics)=>{v.acceptedLimitations![0].userMessageRef=''},(v:PdrDiagnostics)=>{v.userLog.build='wrong'},(v:PdrDiagnostics)=>{v.crashDump!.status='missing'},(v:PdrDiagnostics)=>{v.userLog.buildAssociation!.acceptedByUserRefs=[]}]){const bad=structuredClone(original);mutate(bad);assert.ok(diagnosticGaps(bad,build,files,base).length);}
 fs.writeFileSync(path.join(base,'log'),'new bytes');assert.ok(diagnosticGaps(d,build,files,base).length);
});
test('human Severity decision preserves original S1 criteria, cannot invent criterion or bypass missing evidence',()=>{
 const a=read('severity.sample.json').severityAssessment;a.category='functional';a.level='S1';a.criteria=['functional.reproducible-halt-crash-unresponsive'];a.remote.label='2 Major';a.remote.value='value2';a.userDecision={level:'S2',reason:'Unusual steps; direct human disposition',userMessageRef:'synthetic decision',userMessage:'Synthetic S2 decision'};
 const ctx={product:'PowerDirector',templateId:a.remote.templateId,severity:'2 Major'};assert.deepEqual(severityGaps(a,ctx),[]);assert.equal(a.level,'S1');assert.equal(a.criteria[0],'functional.reproducible-halt-crash-unresponsive');a.userDecision.userMessageRef='';assert.ok(severityGaps(a,ctx).length);a.userDecision.userMessageRef='s';a.evidence.status='insufficient';assert.ok(severityGaps(a,ctx).length);
});
test('Qt tag follows filing project and historical title decisions cannot override it; concise Scope never fabricates counts',()=>{
 const decision={includeQt:false,reason:'Historical preference',userMessageRef:'synthetic',userMessage:'Historical omit Qt'};assert.ok(qtTitleGaps('PDR Qt project','Title',decision).length);assert.deepEqual(qtTitleGaps('PDR Classic','Title', {...decision,includeQt:true}),[]);assert.deepEqual(qtTitleGaps('PDR Qt','PDR25 - [AIAgent][Qt] Title',decision),[]);
 assert.deepEqual(conciseScopeGaps('Reproducibility / Scope:\n1/1 on 25.0.1028.0; tested dual monitor flow.\n\nAttachments:\nx'),[]);for(const scope of ['2/1 on 25.0.1028.0','unknown','1/1 on 25.0.1028.0; other builds not tested'])assert.ok(conciseScopeGaps('Reproducibility / Scope:\n'+scope).length);
});
test('download timeout reconciles only unique fresh bound artifact, preserving timeout and renamed path',t=>{
 const base=tmp(t),file='source (1).zip',startedAt=new Date(Date.now()-1000).toISOString();fs.writeFileSync(path.join(base,file),'bytes');const endedAt=new Date(Date.now()+1000).toISOString();
 const a:DownloadAttempt={attemptId:'attempt-A',attachmentId:'file-ID',startedAt,endedAt,expected:{name:'source.zip',bytes:5,sha256:sha256('bytes')},outcome:'timeout',preexistingPaths:[],artifacts:[{path:file,attemptId:'attempt-A',attachmentId:'file-ID',observedAt:new Date().toISOString(),sourceRefs:['actual download event fixture']}]};
 assert.equal(reconcileDownload(a,base).status,'reconciled-success');assert.equal(reconcileDownload(a,base).originalOutcome,'timeout');for(const bad of [{...a,preexistingPaths:[file]},{...a,artifacts:[{...a.artifacts[0],attemptId:'other'}]},{...a,expected:{...a.expected,sha256:'0'.repeat(64)}},{...a,artifacts:[...a.artifacts,...a.artifacts]},{...a,artifacts:[]}])assert.equal(reconcileDownload(bad,base).status,'uncertain');
});
test('capacity distinguishes unknown, tested size, maximum, per-file limits and stale scope',()=>{
 const files=[{name:'dump',bytes:70343121,sha256:'a'.repeat(64)}],digest='b'.repeat(64),r={contentDigest:digest,checkedAt:'2026-10-30T08:00:00Z',expiresAt:'2026-10-30T09:00:00Z',scope:'exact current delivery',sourceRefs:['actual scoped capacity receipt fixture'],files,serverMaximum:null,testedSuccessfulBytes:70343121};
 assert.deepEqual(capacityGaps(r,digest,files,'2026-10-30T08:30:00Z'),[]);assert.equal(r.serverMaximum,null);assert.ok(capacityGaps({...r,testedSuccessfulBytes:null},digest,files,'2026-10-30T08:30:00Z').length);assert.ok(capacityGaps(r,digest,files,'2026-10-30T10:00:00Z').length);assert.ok(capacityGaps({...r,testedSuccessfulBytes:5000000},digest,files,'2026-10-30T08:30:00Z').length);
});
test('Profile selected sets, observed legacy frames, capability denial and runtime probes remain scoped',()=>{
 assert.deepEqual(selectedFieldDiff({problemType:['Project save/load'],build:'1028'},{problemType:['UILayout','Project save/load'],build:'1027'}).map(x=>x.field).sort(),['build','problemType']);assert.deepEqual(selectedFieldDiff({x:['a','b']},{x:['b','a']}),[]);
 assert.deepEqual(observedFrameTargets('https://example.invalid/legacy/main',[{name:'HandleMain',src:'content.asp'},{name:'other',src:'https://foreign.invalid/x'}]),['https://example.invalid/legacy/content.asp']);
 assert.equal(reviewCapability({fileUrlAllowed:false,browserAvailable:true,denialObserved:true,userReviewAvailable:true}).agentBrowserVisual,'pending');
 const r=spawnSync(process.execPath,[fileURLToPath(new URL('../scripts/check-runtime.mjs',import.meta.url)),'--capabilities','--probe-native'],{encoding:'utf8'});assert.ok(r.stdout.trim(),r.stderr);const p=JSON.parse(r.stdout);assert.ok(['ready','partial','blocked'].includes(p.status));assert.equal(p.publicationAuthorized,false);assert.equal(p.commands.review.execution,'not-probed');assert.equal(typeof p.nativeProbes['source-bundle'].moduleLoadPassed,'boolean');
});
test('current index retains creation, updated review and hashes without reverting to stale draft',()=>{
 const digest='a'.repeat(64),events:ProgressEvent[]=[{sequence:1,issueId:'X',reviewVersion:'r3',contentDigest:digest,kind:'reviewed',receiptRef:'r3'},{sequence:2,issueId:'X',reviewVersion:'r4',contentDigest:digest,kind:'created',bugCode:'VDE261030P0001',receiptRef:'created'},{sequence:3,issueId:'X',reviewVersion:'r4',contentDigest:digest,kind:'verified',receiptRef:'10/10 hashes + accepted limits'}];
 const before=JSON.stringify(events);assert.equal(currentStatus(events).X.stage,'verified');assert.equal(currentStatus(events).X.reviewVersion,'r4');assert.equal(JSON.stringify(events),before);assert.ok(renderCurrentStatus(events).includes('10/10 hashes'));assert.throws(()=>currentStatus([...events,{...events[0],sequence:4,kind:'verified',contentDigest:'b'.repeat(64)}]),/matching/);
});

test('standard content approval -> receipt preflight -> create reconciliation -> strict readback -> record, no remote execution',t=>{
 const {base,b,i,conversation,approval,receipts,files}=workflowFixture(t),now='2026-10-30T08:30:00Z';assert.throws(()=>approve(b,base,conversation),/workflow/);assert.equal(resumeWorkflow(b,base,approval,[],[],now)[0].action,'hold');assert.equal(resumeWorkflow(b,base,approval,receipts,[],now)[0].action,'create-authorized-content-only');assert.equal(resumeWorkflow(b,base,approval,receipts,[],now)[0].diagnostics,null);
 const events:LifecycleEvent[]=[{issueId:i.id,event:'create-intent',receiptRef:'synthetic intent'}];assert.equal(resumeWorkflow(b,base,approval,receipts,events,now)[0].action,'reconcile-before-create');events.push({issueId:i.id,event:'created',bugCode:'VDE261030P0001',receiptRef:'synthetic observed code'});assert.equal(resumeWorkflow(b,base,approval,receipts,events,now)[0].action,'readback-existing');
 const fields={product:i.target.product,templateId:i.target.templateId,version:i.target.version,buildNo:i.target.buildNo,trCode:i.target.trCode,creator:b.creator,bugSource:'QA',bugBelong:i.owner,severity:i.severity,priority:'N/A',problemType:i.problemType};const publication:PublicationReceipt={bugCode:'VDE261030P0001',bugUrl:'https://example.invalid/synthetic',createdAt:'2026-10-30T08:20:00Z',dedupe:{checkedAt:'2026-10-30T08:00:00Z',receiptRefs:['synthetic'],scope:'synthetic only',resolution:'no exact',noExactDuplicate:true},profile:{inherited:false,fieldsVerified:true,receiptRefs:['synthetic']},expected:{title:i.title,description:i.description,fields,attachments:files},observed:{linkedEbugs:[],title:i.title,description:i.description,fields,attachments:[{name:'actual.txt',downloadedPath:'actual.txt'}],receiptRefs:['synthetic']}};
 assert.equal(recordWorkflow(b,base,approval,receipts,events,now,i.id,publication).status,'complete');
 assert.equal(recordWorkflow(b,base,approval,receipts,[...events,{issueId:i.id,event:'complete',bugCode:publication.bugCode,receiptRef:'missing-old-completion.json'}],now,i.id,publication).status,'complete','A fresh validated readback repairs missing local completion without renewed approval');
 // Readback may finish after pre-create receipts expire; it must prove they covered creation.
 assert.equal(recordWorkflow(b,base,approval,receipts,events,'2026-10-31T08:30:00Z',i.id,publication).status,'complete');
 const refreshed:ExecutionReceipt[]=[...receipts,...receipts.map((r,n)=>({...r,sequence:n+3,checkedAt:'2026-10-30T08:25:00Z',expiresAt:'2026-10-30T09:25:00Z'}))];
 assert.equal(recordWorkflow(b,base,approval,refreshed,events,'2026-10-31T08:30:00Z',i.id,publication).status,'complete');
 assert.throws(()=>recordWorkflow(b,base,approval,refreshed.slice(2),events,'2026-10-31T08:30:00Z',i.id,publication),/valid at observed creation/);

 assert.throws(()=>recordWorkflow(b,base,approval,receipts,events,'2026-10-30T08:10:00Z',i.id,publication),/creation time/);
 assert.throws(()=>recordWorkflow(b,base,approval,receipts,events,'2026-10-31T08:30:00Z',i.id,{...publication,createdAt:'2026-10-30T10:00:00Z'}),/valid at observed creation/);
 const wrongSource=structuredClone(publication);wrongSource.expected.fields.bugSource='RD';wrongSource.observed.fields.bugSource='RD';assert.throws(()=>recordWorkflow(b,base,approval,receipts,events,now,i.id,wrongSource),/bugSource/);
 const conflict=resumeWorkflow(b,base,approval,receipts,[...events,{issueId:i.id,event:'created',bugCode:'VDE261030P0002',receiptRef:'conflicting observed ticket'}],now)[0];assert.equal(conflict.action,'hold');assert.ok(conflict.gaps.some(g=>g.includes('Conflicting BugCodes')));
publication.observed.fields={...fields,buildNo:'wrong'};assert.throws(()=>recordWorkflow(b,base,approval,receipts,events,now,i.id,publication),/field mismatch/);
});
test('execution additions do not invalidate unchanged reviewed content; stale/mismatched receipts and changed bytes do',t=>{
 const {base,b,i,review,conversation,approval,receipts,digest}=workflowFixture(t);i.dedupe.beforeFile=['new runtime receipt reference'];assert.equal(snapshot(b,base).digest,digest);assert.equal(resumeWorkflow(b,base,approval,receipts,[],'2026-10-30T08:30:00Z')[0].action,'create-authorized-content-only');
 assert.ok(resumeWorkflow(b,base,approval,receipts,[],'2026-10-30T10:00:00Z')[0].gaps.length);assert.ok(resumeWorkflow(b,base,approval,[{...receipts[0],contentDigest:'0'.repeat(64)},receipts[1]],[],'2026-10-30T08:30:00Z')[0].gaps.length);
 i.owner='PM';assert.throws(()=>resumeWorkflow(b,base,approval,receipts,[],'2026-10-30T08:30:00Z'),/Content/);i.owner='RD';fs.appendFileSync(path.join(base,'actual.txt'),'changed');assert.throws(()=>resumeWorkflow(b,base,approval,receipts,[],'2026-10-30T08:30:00Z'),/Content/);
});
test('Source issue patch integrates with batch review; missing policy, empty direct and changed package hold',t=>{
 const {base,b,i,conversation}=workflowFixture(t);fs.writeFileSync(path.join(base,'empty.pds'),'');const r=prepareSourceBundle({policy:'source-zip-v1',id:'X',files:[{path:'empty.pds',member:'empty.pds',sourceRefs:['synthetic']}]},base,path.join(base,'source'));
 i.attachments.push(...r.attachments as typeof i.attachments);assert.ok(inspect(b,base)[i.id].some(g=>g.includes('source-zip-v1')));i.sourcePolicy='source-zip-v1';i.sourceBundle=r;assert.deepEqual(inspect(b,base)[i.id],[]);
 const review=path.join(base,'source-review.html');writeReview(b,base,review);const record={...conversation,batchDigest:snapshot(b,base).digest,authorization:{...conversation.authorization,reviewSha256:sha256(fs.readFileSync(review))}};assert.throws(()=>approveContent(b,base,record,review),/content held/);
 const sidecar=path.join(base,'source-review.assets',sha256(fs.readFileSync(r.deliveredPath))+'.zip');fs.appendFileSync(sidecar,'bad');assert.throws(()=>approveContent(b,base,record,review),/sidecar/);
 const original=fs.readFileSync(r.deliveredPath);fs.appendFileSync(r.deliveredPath,'changed');assert.ok(inspect(b,base)[i.id].some(g=>g.includes('Source container')));fs.writeFileSync(r.deliveredPath,original);
 delete i.attachments.find(a=>a.path===path.join(base,'empty.pds'))!.archivedIn;assert.ok(inspect(b,base)[i.id].some(g=>g.includes('Empty direct')));
});
test('workflow completion builds an idempotent latest index and keeps original event bytes',()=>{
 const completion={status:'complete',issueId:'X',reviewVersion:'r4',contentDigest:'a'.repeat(64),bugCode:'VDE261030P0001',textFields:'verified',attachments:'verified'},history:ProgressEvent[]=[];const result=appendWorkflowCompletion(history,completion,'checked-publication.json');assert.equal(history.length,0);assert.equal(currentStatus(result).X.stage,'verified');assert.equal(currentStatus(result).X.reviewVersion,'r4');assert.equal(appendWorkflowCompletion(result,completion,'checked-publication.json').length,2);assert.throws(()=>appendWorkflowCompletion(result,{...completion,bugCode:'VDE261030P0002'},'other'),/Conflicting/);assert.throws(()=>appendWorkflowCompletion(history,{...completion,attachments:'pending'},'pending'),/completed/);
});
test('documented Source, workflow-review and selected-field CLI fixtures execute offline without overwrites',t=>{
 const base=tmp(t),examples=new URL('../examples/',import.meta.url),scripts=new URL('../scripts/',import.meta.url),file=(url:URL)=>fileURLToPath(url);
 const run=(name:string,args:string[])=>spawnSync(process.execPath,['--import','tsx',file(new URL(name,scripts)),...args],{encoding:'utf8'});
 const source=path.join(base,'source'),p=run('source-bundle.ts',[file(new URL('source-bundle.sample.json',examples)),source]);assert.equal(p.status,0,p.stderr);const receipt=JSON.parse(fs.readFileSync(path.join(source,'source-bundle.json'),'utf8'));
 assert.equal(run('source-bundle.ts',['verify',path.join(source,'source-bundle.json'),receipt.deliveredPath]).status,0);
 const review=path.join(base,'workflow.html'),r=run('workflow.ts',['review',file(new URL('workflow.sample.json',examples)),review]);assert.equal(r.status,0,r.stderr);assert.ok(fs.readFileSync(review,'utf8').includes('執行收據'));
 assert.notEqual(run('workflow.ts',['review',file(new URL('workflow.sample.json',examples)),review]).status,0);
 const diff=path.join(base,'diff.json');assert.equal(run('preflight.ts',['fields',file(new URL('selected-fields.sample.json',examples)),diff]).status,0);assert.equal(JSON.parse(fs.readFileSync(diff,'utf8')).length,2);
});

test('resume rejects corrupt approval binding, invalid time and unknown journal scope',t=>{
 const {base,b,i,approval,receipts,conversation,review}=workflowFixture(t),now='2026-10-30T08:30:00Z';
 assert.throws(()=>approveContent(b,base,{...conversation,schemaVersion:2} as unknown as ConversationApproval,review),/schema/);
 assert.throws(()=>resumeWorkflow(b,base,{...approval,reviewSha256:'0'.repeat(64)},receipts,[],now),/approval scope/);
 assert.throws(()=>resumeWorkflow(b,base,approval,receipts,[],'unknown'),/workflow time/);
 assert.ok(resumeWorkflow(b,base,approval,[{...receipts[0],sourceRefs:[' ']},receipts[1]],[],now)[0].gaps.some(g=>g.includes('source references')));
 assert.ok(resumeWorkflow(b,base,approval,[{...receipts[0],expiresAt:'2026-10-30T07:00:00Z'},receipts[1]],[],now)[0].gaps.some(g=>g.includes('interval')));
 assert.throws(()=>resumeWorkflow(b,base,approval,[...receipts,{...receipts[0],sequence:3,issueId:'UNKNOWN'}],[],now),/receipt issue/);
 assert.throws(()=>resumeWorkflow(b,base,approval,receipts,[{issueId:'UNKNOWN',event:'create-intent',receiptRef:'other batch'}],now),/lifecycle/);
 assert.equal(resumeWorkflow(b,base,approval,receipts,[{issueId:i.id,event:'uncertain-create',receiptRef:'timeout'}],now)[0].action,'reconcile-before-create');
});

test('new-work admission detects policy opt-out while preserving legacy review and non-draft dispositions',t=>{
 const {base,b,i}=workflowFixture(t);
 assert.deepEqual(inspect(b,base)[i.id],[]);
 const gaps=newWorkGaps(b,base)[i.id];
 assert.ok(gaps.some(g=>g.includes('evidencePolicy=semantic-v1')));
 assert.ok(gaps.some(g=>g.includes('filingPolicy=review-v1')));
 assert.ok(gaps.some(g=>g.includes('humanDelivery')));
 i.evidencePolicy='semantic-v1';
 assert.ok(newWorkGaps(b,base)[i.id].length,'Setting policy does not supply evidence');
 i.disposition='hold';i.reason='Missing observed evidence';
 assert.deepEqual(newWorkGaps(b,base)[i.id],inspect(b,base)[i.id]);
});

test('current-v1 policy gates are enforced by review, approval and resume, not only the optional checker',t=>{
 const {base,b,i,conversation,approval,receipts}=workflowFixture(t);
 b.admissionPolicy='current-v1';
 const report=inspect(b,base);
 assert.ok(report[i.id].some(g=>g.includes('evidencePolicy=semantic-v1')));
 const review=path.join(base,'current-review.html');writeReview(b,base,review);
 assert.ok(fs.readFileSync(review,'utf8').includes('evidencePolicy=semantic-v1'));
 const record={...conversation,batchDigest:snapshot(b,base).digest,authorization:{...conversation.authorization,reviewSha256:sha256(fs.readFileSync(review))}};
 assert.throws(()=>approveContent(b,base,record,review),/content held/);
 const bound={...approval,contentDigest:snapshot(b,base).digest};
 assert.equal(resumeWorkflow(b,base,bound,receipts,[],'2026-10-30T08:30:00Z')[0].action,'hold');
 const fresh=newWorkGaps(b,base)[i.id];
 assert.ok(report[i.id].every(g=>fresh.includes(g)),'fresh admission retains all current runtime policy gates');
 assert.ok(fresh.some(g=>g.includes('start with Summary')),'new/revised QA adds Summary-first admission');
 assert.ok(!report[i.id].some(g=>g.includes('start with Summary')),'do not retrofit fresh ordering onto retained approvals');
});

for(const large of [false,true])test('complete current-v1 synthetic QA flows through real rendering, approval and execution admission '+(large?'large':'small'),t=>{
 const {base,b,i}=workflowFixture(t),plan=read('human-delivery-compact.sample.json');
 if(large){const image=path.join(base,'large.png');fs.writeFileSync(image,Buffer.concat([fs.readFileSync(new URL('../examples/human-delivery.sample.png',import.meta.url)),Buffer.alloc(2*1024*1024)]));plan.images[0].path=image;}
 plan.id=i.id;plan.source='ad-hoc';plan.scope='- 1/1 on '+i.fullBuild+': synthetic offline fixture only.';
 plan.filingChecks.minimal={status:'confirmed',reason:'Synthetic fixture only, not real native evidence',sourceRefs:['synthetic minimal flow']};
 const output=path.join(base,'current-delivery'),delivery=prepareHumanDelivery(plan,path.dirname(fileURLToPath(new URL('../examples/human-delivery-compact.sample.json',import.meta.url))),output);
 Object.assign(i,delivery);i.attachments=delivery.attachments as typeof i.attachments;
 i.evidencePolicy='semantic-v1';i.originPolicy='exclusive-v1';i.attachmentPolicy='rd-evidence-v1';i.scopePolicy='concise-v1';
 b.admissionPolicy='current-v1';
 i.reproduction.descriptionSha256=sha256(i.description);i.reproduction.stepSources={'1':['synthetic step 1'],'2':['synthetic step 2']};
 i.reproduction.replay!.evidenceRefs=['synthetic-native'];i.expectedSourceRefs=['synthetic-expected'];
 fs.writeFileSync(path.join(output,'expected.txt'),'synthetic expected only');
 i.reproduction.semanticReview={descriptionSha256:sha256(i.description),claimSha256:semanticSubjectHash(i),build:i.fullBuild,verdict:'supported',reviewer:'synthetic offline test',reviewedAt:'2026-11-05',observation:'Synthetic fixtures only; no product observation or human authority',assets:[
 {ref:'synthetic-native',path:delivery.humanDelivery.images[0].path,sha256:delivery.humanDelivery.images[0].sha256,scope:'actual',build:i.fullBuild,locator:'synthetic frame 1'},
 {ref:'synthetic-expected',path:'expected.txt',sha256:sha256('synthetic expected only'),scope:'expected',locator:'synthetic line 1'}]};
 assert.deepEqual(newWorkGaps(b,output)[i.id],[]);
 const review=path.join(output,'review.html');writeReview(b,output,review);const digest=snapshot(b,output).digest;
 const record:ConversationApproval={schemaVersion:1,batchDigest:digest,decisions:[{id:i.id,action:'file',reason:'Synthetic only'}],authorization:{source:'conversation',userMessageRef:'SYNTHETIC-NOT-AUTHORITY',userMessage:'Synthetic test data, never real approval',reviewSha256:sha256(fs.readFileSync(review)),creator:b.creator,method:b.method}};
 const approval=approveContent(b,output,record,review),now='2026-11-05T01:00:00Z',files=i.attachments.filter(directAttachment).map(a=>{const bytes=fs.readFileSync(path.join(output,a.path));return {name:path.basename(a.path),bytes:bytes.length,sha256:sha256(bytes)};});
 const receipts:ExecutionReceipt[]=[{sequence:1,issueId:i.id,contentDigest:digest,kind:'dedupe',checkedAt:now,expiresAt:'2026-11-05T02:00:00Z',sourceRefs:['synthetic search'],noExactDuplicate:true,formRdFields:{dueDate:'',priority:'N/A'}},{sequence:2,issueId:i.id,contentDigest:digest,kind:'capacity',checkedAt:now,expiresAt:'2026-11-05T02:00:00Z',sourceRefs:['synthetic capacity'],capacity:{contentDigest:digest,checkedAt:now,expiresAt:'2026-11-05T02:00:00Z',scope:'synthetic only',sourceRefs:['synthetic capacity'],files,serverMaximum:10000000,testedSuccessfulBytes:null}}];
 assert.equal(resumeWorkflow(b,output,approval,receipts,[],now)[0].action,'create-authorized-content-only');
 const linkedPolicy=i.filingChecks!.linked.policy;delete i.filingChecks!.linked.policy;
 assert.ok(newWorkGaps(b,output)[i.id].some(g=>g.includes('recent-similar-v1')));i.filingChecks!.linked.policy=linkedPolicy;
 i.requiredFixturePaths=['input.bin'];i.reproduction.requiredFiles=[{path:'input.bin',sha256:sha256('synthetic input')}];
 assert.ok(newWorkGaps(b,output)[i.id].some(g=>g.includes('source-zip-v1')));i.requiredFixturePaths=[];i.reproduction.requiredFiles=[];

 delete b.admissionPolicy;assert.throws(()=>resumeWorkflow(b,output,approval,receipts,[],now),/Content/);
});

// Reverse validation of the released 1.14.1 behavior. All authority/evidence is synthetic.
test('reverse: omitting current-v1 cannot obtain a fresh QA approval through legacy compatibility',t=>{
 const {base,b,conversation,review}=workflowFixture(t);
 assert.ok(fs.readFileSync(review,'utf8').includes('New QA requires evidencePolicy=semantic-v1'),'Expose missing policies before requesting human approval');
 assert.throws(()=>approveContent(b,base,conversation,review),/current|New QA|content held/);
});
test('reverse: a bad receipt for another known issue does not stop an independently approved issue',t=>{
 const {base,b,i,approval,receipts}=workflowFixture(t),other=structuredClone(i);other.id='OTHER';b.issues.push(other);
 const digest=snapshot(b,base).digest,bound={...approval,contentDigest:digest};
 const current=receipts.map(r=>({...r,contentDigest:digest,capacity:r.capacity?{...r.capacity,contentDigest:digest}:undefined}));
 const result=resumeWorkflow(b,base,bound,[...current,{...current[0],sequence:3,issueId:'OTHER',sourceRefs:[' ']}],[],'2026-10-30T08:30:00Z');
 assert.equal(result[0].action,'create-authorized-content-only');
 assert.equal(resumeWorkflow(b,base,bound,current,[{issueId:'OTHER',event:'created',receiptRef:'synthetic missing code'}],'2026-10-30T08:30:00Z')[0].action,'create-authorized-content-only');
});
test('reverse: readback and uncertainty reconciliation do not demand fresh create receipts',t=>{
 const {base,b,i,approval}=workflowFixture(t),now='2026-10-31T08:30:00Z';
 const known=resumeWorkflow(b,base,approval,[],[{issueId:i.id,event:'created',bugCode:'VDE261030P0001',receiptRef:'synthetic'}],now)[0];
 assert.equal(known.action,'readback-existing');assert.deepEqual(known.gaps,[]);
 const uncertain=resumeWorkflow(b,base,approval,[],[{issueId:i.id,event:'uncertain-create',receiptRef:'synthetic timeout'}],now)[0];
 assert.equal(uncertain.action,'reconcile-before-create');assert.deepEqual(uncertain.gaps,[]);
});
test('reverse: capacity inventory compares identities rather than JSON order',()=>{
 const files=[{name:'a',bytes:5,sha256:'a'.repeat(64)},{name:'b',bytes:6,sha256:'b'.repeat(64)}],digest='c'.repeat(64),now='2026-11-05T01:00:00Z';
 const receipt={contentDigest:digest,checkedAt:now,expiresAt:'2026-11-05T02:00:00Z',scope:'synthetic',sourceRefs:['synthetic'],files:[...files].reverse(),serverMaximum:10,testedSuccessfulBytes:null};
 assert.deepEqual(capacityGaps(receipt,digest,files,now),[]);
 assert.ok(capacityGaps({...receipt,files:[files[0],files[0]]},digest,files,now).length);
});
test('reverse: completed workflow returns complete only with a matching durable completion receipt',t=>{
 const {base,b,i,approval,receipts}=workflowFixture(t),code='VDE261030P0001';
 const completion={status:'complete',issueId:i.id,reviewVersion:approval.reviewVersion,contentDigest:approval.contentDigest,bugCode:code,textFields:'verified',attachments:'verified',remoteMutation:false};
 fs.writeFileSync(path.join(base,'completion.json'),JSON.stringify(completion));
 const events:LifecycleEvent[]=[{issueId:i.id,event:'created',bugCode:code,receiptRef:'synthetic created'},{issueId:i.id,event:'complete',bugCode:code,receiptRef:'completion.json'}];
 assert.equal(resumeWorkflow(b,base,approval,receipts,events,'2026-10-31T08:30:00Z')[0].action,'complete');
 fs.writeFileSync(path.join(base,'completion.json'),JSON.stringify({...completion,contentDigest:'0'.repeat(64)}));
 assert.notEqual(resumeWorkflow(b,base,approval,receipts,events,'2026-10-31T08:30:00Z')[0].action,'complete');
});

test('reverse: legacy apply-conversation cannot mint fresh QA authority without current receipts gates',t=>{
 const {base,b,i,conversation}=workflowFixture(t);delete b.executionPolicy;i.dedupe.beforeFile=['synthetic before-file'];
 const review=path.join(base,'legacy-new.html');writeReview(b,base,review);
 const record={...conversation,batchDigest:snapshot(b,base).digest,authorization:{...conversation.authorization,reviewSha256:sha256(fs.readFileSync(review))}};
 assert.throws(()=>approveConversation(b,base,record,review),/New QA approval requires/);
});
test('reverse: zero direct uploads do not require fictitious server capacity evidence',t=>{
 const {base,b,i,approval,receipts}=workflowFixture(t);i.attachments=[];
 const digest=snapshot(b,base).digest,approved={...approval,contentDigest:digest};
 const result=resumeWorkflow(b,base,approved,[{...receipts[0],contentDigest:digest}],[],'2026-10-30T08:30:00Z')[0];
 assert.ok(result.gaps.some(g=>g.includes('actual evidence')),'Content evidence checks still apply');
 assert.ok(!result.gaps.some(g=>/capacity/i.test(g)),'There is no upload operation to admit');
});

test('new RD verbatim approval and zero-upload resume preserve the QA exemption without capacity prompts',t=>{
 const {base,b,i,conversation}=workflowFixture(t);i.source='rd-pm';i.title='MyEdit 1.0 - [AIAgent][RD Filed] Synthetic original';i.description='Synthetic RD original bytes. 原文';i.rdOriginalPath='rd-original.txt';fs.writeFileSync(path.join(base,i.rdOriginalPath),i.description);i.attachments=[];i.reproduction.status='not-applicable';
 const review=path.join(base,'rd-review.html');writeReview(b,base,review);const digest=snapshot(b,base).digest;
 const record={...conversation,batchDigest:digest,authorization:{...conversation.authorization,reviewSha256:sha256(fs.readFileSync(review))}},approval=approveContent(b,base,record,review);
 const receipt:ExecutionReceipt={sequence:1,issueId:i.id,contentDigest:digest,kind:'dedupe',checkedAt:'2026-10-30T08:00:00Z',expiresAt:'2026-10-30T09:00:00Z',sourceRefs:['synthetic RD dedupe'],noExactDuplicate:true};
 const state=resumeWorkflow(b,base,approval,[receipt],[],'2026-10-30T08:30:00Z')[0];assert.equal(state.action,'create-authorized-content-only');assert.deepEqual(state.creationGaps,[]);
});

test('attachment loss isolates the affected issue while keeping approval binding',t=>{
 const {base,b,i,approval,receipts}=workflowFixture(t),other=structuredClone(i);
 other.id='OTHER';other.attachments[0].path='other.txt';
 fs.copyFileSync(path.join(base,'actual.txt'),path.join(base,'other.txt'));b.issues.push(other);
 const approved=snapshot(b,base),bound={...approval,contentDigest:approved.digest,approvedFiles:approved.files,selectedIds:[i.id,other.id]};
 const current=receipts.map(r=>({...r,contentDigest:approved.digest,capacity:r.capacity?{...r.capacity,contentDigest:approved.digest}:undefined}));
 const now='2026-10-30T08:30:00Z';
 fs.unlinkSync(path.join(base,'other.txt'));
 const result=resumeWorkflow(b,base,bound,current,[],now);
 assert.equal(result[0].action,'create-authorized-content-only');
 assert.equal(result[1].action,'hold');
 const known={issueId:other.id,event:'created' as const,bugCode:'VDE261030P0001',receiptRef:'synthetic readback'};
 const existing=resumeWorkflow(b,base,bound,current,[known],now);
 assert.equal(existing[0].action,'create-authorized-content-only');
 assert.equal(existing[1].action,'hold');
 assert.equal(existing[1].bugCode,known.bugCode);
 assert.ok(result[1].gaps.some(g=>g.includes('attachment bytes changed')));
 const {approvedFiles,...legacy}=bound;
 assert.throws(()=>resumeWorkflow(b,base,legacy,current,[],now),/bytes changed/);
 assert.throws(()=>resumeWorkflow(b,base,{...bound,approvedFiles:approvedFiles.slice(0,1)},current,[],now),/bytes changed/);
});
