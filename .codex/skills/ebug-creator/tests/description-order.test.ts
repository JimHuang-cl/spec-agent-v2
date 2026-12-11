import {draftGaps} from '../scripts/check-draft.ts';
import {newWorkRequested} from '../scripts/spec-agent-title.ts';
import {freshFilingGaps} from '../scripts/qa-filing.ts';
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';import {spawnSync} from 'node:child_process';
import {descriptionGaps,freshDescriptionGaps} from '../scripts/description.ts';
import {prepareHumanDelivery,humanDeliveryGaps,directAttachment} from '../scripts/human-delivery.ts';
import {workflowFixture} from './workflow-fixture.ts';import {semanticSubjectHash} from '../scripts/semantic-review.ts';
import {sha256,snapshot,inspect,writeReview,type ConversationApproval} from '../scripts/batch.ts';
import {approveContent,resumeWorkflow,recordWorkflow} from '../scripts/workflow.ts';import {newWorkGaps} from '../scripts/check-new-work.ts';
import type {PublicationReceipt} from '../scripts/publication-receipt.ts';
const examples=fileURLToPath(new URL('../examples/',import.meta.url));
const order=['Summary','Preconditions','Repro Steps','Result','Expect Result','Environment','Reproducibility / Scope','Attachments'];
const read=(name:string)=>JSON.parse(fs.readFileSync(path.join(examples,name),'utf8'));
function current(t:test.TestContext,change?:(plan:any)=>void){
 const f=workflowFixture(t),plan=read('human-delivery-compact.sample.json');plan.id=f.i.id;plan.source='ad-hoc';plan.scope='- 1/1 on '+f.i.fullBuild+': synthetic fixture only.';plan.environment='Synthetic Windows 11; 150 percent DPI; build '+f.i.fullBuild;plan.preconditions+='\n- Synthetic DPI condition: 150 percent; no real product run.';
 plan.filingChecks.minimal={status:'confirmed',reason:'Synthetic minimal source only',sourceRefs:['synthetic minimal']};
 change?.(plan);const base=path.join(f.base,'summary-first'),before=JSON.stringify(plan),delivery=prepareHumanDelivery(plan,examples,base);assert.equal(JSON.stringify(plan),before);
 Object.assign(f.i,delivery,{evidencePolicy:'semantic-v1',originPolicy:'exclusive-v1',attachmentPolicy:'rd-evidence-v1',scopePolicy:'concise-v1'});f.i.attachments=delivery.attachments as typeof f.i.attachments;f.b.admissionPolicy='current-v1';
 f.i.reproduction.descriptionSha256=sha256(f.i.description);f.i.reproduction.stepSources={'1':['synthetic step 1'],'2':['synthetic step 2']};f.i.reproduction.replay!.evidenceRefs=['synthetic-native'];f.i.expectedSourceRefs=['synthetic-expected'];
 fs.writeFileSync(path.join(base,'expected.txt'),'synthetic expected');f.i.reproduction.semanticReview={descriptionSha256:sha256(f.i.description),claimSha256:semanticSubjectHash(f.i),build:f.i.fullBuild,verdict:'supported',reviewer:'synthetic operator',reviewedAt:'2026-11-05',observation:'Synthetic only; no product or user authority',assets:[{ref:'synthetic-native',path:delivery.humanDelivery.images[0].path,sha256:delivery.humanDelivery.images[0].sha256,scope:'actual',build:f.i.fullBuild,locator:'synthetic frame'},{ref:'synthetic-expected',path:'expected.txt',sha256:sha256('synthetic expected'),scope:'expected',locator:'synthetic source'}]};
 assert.deepEqual(newWorkGaps(f.b,base)[f.i.id],[],'Synthetic QA fixture must satisfy new-work gates');return {...f,base,plan,delivery};
}
test('new generator starts with Summary, preserves environment/preconditions and binds MD/HTML without duplicate upload',t=>{
 const f=current(t),heads=[...f.i.description.matchAll(/^([A-Za-z /]+):$/gm)].map(m=>m[1]);assert.deepEqual(heads,order);assert.ok(f.i.description.startsWith('Summary:\n'));
 assert.ok(f.i.description.includes('Environment:\n'+f.plan.environment));assert.ok(f.i.description.includes(f.plan.preconditions));assert.deepEqual(humanDeliveryGaps(f.delivery.humanDelivery,f.base,f.i.attachments,f.i.description),[]);
 assert.equal(f.i.attachments.filter(directAttachment).length,1);assert.equal(f.i.attachments.filter(directAttachment)[0].path,f.delivery.humanDelivery.htmlPath);
 const md=fs.readFileSync(path.join(f.base,f.delivery.humanDelivery.mdPath),'utf8');assert.ok(md.includes('## Reviewed human Description\nSummary:\n'));assert.deepEqual(descriptionGaps(f.i.description,'spec','qa-v3'),[]);
});
test('fresh order rejects each swapped, missing or duplicated heading and preambles while retaining CRLF',t=>{
 const f=current(t),body=f.i.description,starts=order.map(h=>body.indexOf(h+':\n')),blocks=order.map((_,n)=>body.slice(starts[n],starts[n+1]??body.length));
 for(let a=0;a<order.length;a++)for(let b=a+1;b<order.length;b++){const moved=[...blocks];[moved[a],moved[b]]=[moved[b],moved[a]];assert.ok(freshDescriptionGaps({...f.i,description:moved.join('')}).length,order[a]+'/'+order[b]);}
 for(const h of order){assert.ok(freshDescriptionGaps({...f.i,description:body.replace(h+':\n','Removed:\n')}).length,h);assert.ok(freshDescriptionGaps({...f.i,description:body+'\n'+h+':\nDuplicate'}).length,h);}
 assert.ok(freshDescriptionGaps({...f.i,description:'Environment notes before summary\n'+body}).length);const crlf=body.replace(/\n/g,'\r\n'),before=Buffer.from(crlf);assert.deepEqual(freshDescriptionGaps({...f.i,description:crlf}),[]);assert.ok(before.equals(Buffer.from(crlf)));
});
test('fresh review/approval/new-work cannot bypass order by omitting admission or layout markers',t=>{
 const f=workflowFixture(t);delete f.b.admissionPolicy;delete f.i.descriptionLayout;
 assert.ok(newWorkGaps(f.b,f.base)[f.i.id].some(g=>g.includes('start with Summary')));const review=path.join(f.base,'fresh-order.html');writeReview(f.b,f.base,review);assert.ok(fs.readFileSync(review,'utf8').includes('start with Summary'));
 const record={...f.conversation,batchDigest:snapshot(f.b,f.base).digest,authorization:{...f.conversation.authorization,reviewSha256:sha256(fs.readFileSync(review))}};assert.throws(()=>approveContent(f.b,f.base,record,review),/start with Summary/);
});
test('a held Description order problem does not require another confirmation for the eligible issue',t=>{
 const f=current(t),bad=structuredClone(f.i);bad.id='ORDER-HELD';bad.description='Environment:\nSynthetic old order\n\n'+bad.description;f.b.issues.push(bad);
 const review=path.join(f.base,'mixed.html');writeReview(f.b,f.base,review);const record:ConversationApproval={...f.conversation,batchDigest:snapshot(f.b,f.base).digest,decisions:[{id:f.i.id,action:'file',reason:'Synthetic eligible'},{id:bad.id,action:'hold',reason:'Synthetic malformed order'}],authorization:{...f.conversation.authorization,reviewSha256:sha256(fs.readFileSync(review))}};
 assert.deepEqual(approveContent(f.b,f.base,record,review).selectedIds,[f.i.id]);assert.ok(newWorkGaps(f.b,f.base)[bad.id].length);
});
test('new Summary-first QA uses one existing approval through admission, strict publication, completion and repeat',t=>{
 const f=current(t),review=path.join(f.base,'once.html');writeReview(f.b,f.base,review);const digest=snapshot(f.b,f.base).digest,record={...f.conversation,batchDigest:digest,authorization:{...f.conversation.authorization,reviewSha256:sha256(fs.readFileSync(review))}},approval=approveContent(f.b,f.base,record,review);
 const files=f.i.attachments.filter(directAttachment).map(a=>{const b=fs.readFileSync(path.join(f.base,a.path));return {name:path.basename(a.path),bytes:b.length,sha256:sha256(b)};}),receipts=f.receipts.map(r=>({...r,contentDigest:digest,formRdFields:{dueDate:'',priority:'N/A'},capacity:r.capacity?{...r.capacity,contentDigest:digest,files,serverMaximum:10000000}:undefined})),now='2026-10-30T08:30:00Z';
 assert.equal(resumeWorkflow(f.b,f.base,approval,receipts,[],now)[0].action,'create-authorized-content-only');assert.ok(resumeWorkflow(f.b,f.base,approval,[],[],now)[0].creationGaps.length,'Runtime dedupe/capacity gates still run');
 const blankPriority=receipts.map(r=>({...r,formRdFields:{dueDate:'',priority:''}}));
 assert.equal(resumeWorkflow(f.b,f.base,approval,blankPriority,[],now)[0].action,'hold');
 const inherited=receipts.map(r=>({...r,formRdFields:{dueDate:'2026-11-30',priority:'Fix Now'}}));
 const held=resumeWorkflow(f.b,f.base,approval,inherited,[],now)[0];
 assert.equal(held.action,'hold');assert.equal(held.creationGaps.filter(g=>g.includes('form must show ')).length,2);
 const {qaFilingPolicy,...legacyApproval}=approval;
 assert.equal(qaFilingPolicy,'rd-fields-unset-v1');
 assert.equal(resumeWorkflow(f.b,f.base,legacyApproval,inherited,[],now)[0].action,'create-authorized-content-only');
 const fields={product:f.i.target.product,templateId:f.i.target.templateId,version:f.i.target.version,buildNo:f.i.target.buildNo,trCode:f.i.target.trCode,creator:f.b.creator,bugSource:f.i.bugSource,bugBelong:f.i.owner,severity:f.i.severity,problemType:f.i.problemType};
 const pub:PublicationReceipt={qaFilingPolicy:'rd-fields-unset-v1',filingPolicy:'review-v1',filingChecks:f.i.filingChecks,bugCode:'MYE261105P9999',bugUrl:'https://example.invalid/synthetic',createdAt:now,dedupe:{checkedAt:now,receiptRefs:['synthetic'],scope:'synthetic',resolution:'synthetic no duplicate',noExactDuplicate:true},profile:{inherited:false,fieldsVerified:true,receiptRefs:['synthetic']},expected:{title:f.i.title,description:f.i.description,fields,attachments:files},observed:{linkedEbugs:[],title:f.i.title,description:f.i.description,fields:{...fields,dueDate:'',priority:'N/A'},attachments:files.map(a=>({name:a.name,downloadedPath:a.name})),receiptRefs:['synthetic']}};
 const events=[{issueId:f.i.id,event:'created' as const,bugCode:pub.bugCode,receiptRef:'synthetic observed'}]; 
 const contaminated=structuredClone(pub);delete contaminated.qaFilingPolicy;contaminated.expected.fields['Priority(RD)']='Fix Now';contaminated.observed.fields.priority='Fix Now';
 assert.throws(()=>recordWorkflow(f.b,f.base,approval,receipts,events,now,f.i.id,contaminated),/use N\/A for priority/);
 const partial=structuredClone(pub);delete partial.observed.fields.dueDate;
 assert.throws(()=>recordWorkflow(f.b,f.base,approval,receipts,events,now,f.i.id,partial),/blank duedate/);
 const changedSummary=structuredClone(pub);
 changedSummary.observed.description=pub.observed.description.replace('實際：按鈕未對齊。','實際：按鈕已對齊。');
 assert.notEqual(changedSummary.observed.description,pub.expected.description);
 assert.throws(()=>recordWorkflow(f.b,f.base,approval,receipts,events,now,f.i.id,changedSummary),/exact title\/Description mismatch/);
 changedSummary.expected.description=changedSummary.observed.description;
 assert.throws(()=>recordWorkflow(f.b,f.base,approval,receipts,events,now,f.i.id,changedSummary),/Publication text\/BugCode differs from approved content/);
 const wrongSeverity=structuredClone(pub);wrongSeverity.expected.fields.severity=wrongSeverity.observed.fields.severity='4 Minor';
 assert.throws(()=>recordWorkflow(f.b,f.base,approval,receipts,events,now,f.i.id,wrongSeverity),/severity/);
 const done=recordWorkflow(f.b,f.base,approval,receipts,events,now,f.i.id,pub);fs.writeFileSync(path.join(f.base,'done.json'),JSON.stringify(done));const completed=[...events,{issueId:f.i.id,event:'complete' as const,bugCode:pub.bugCode,receiptRef:'done.json'}];assert.equal(resumeWorkflow(f.b,f.base,approval,[],completed,'2026-11-06T00:00:00Z')[0].action,'complete');
 const laterReadback=structuredClone(pub);laterReadback.observed.fields.priority='RD assigned';laterReadback.observed.fields.dueDate='2026-11-30';
 assert.equal(recordWorkflow(f.b,f.base,approval,[],completed,'2026-11-06T00:00:00Z',f.i.id,laterReadback).status,'complete');
 const missing=structuredClone(pub);missing.observed.attachments=[];assert.throws(()=>recordWorkflow(f.b,f.base,approval,receipts,events,now,f.i.id,missing),/attachment/i);
 const delivery=f.i.attachments.find(directAttachment)!;
 fs.unlinkSync(path.join(f.base,delivery.path));
 const archived=resumeWorkflow(f.b,f.base,approval,[],completed,'2026-11-06T00:00:00Z')[0];
 assert.equal(archived.action,'complete');assert.ok(archived.gaps.some(g=>g.includes('attachment bytes changed')));
 assert.equal(resumeWorkflow(f.b,f.base,approval,[],events,now)[0].action,'hold');
 const before=f.i.description;f.i.description=before.replace(f.plan.environment,'changed environment');assert.throws(()=>resumeWorkflow(f.b,f.base,approval,receipts,events,now),/bytes changed/);
});
test('RD original and historical QA stay compatible, check-draft new-work is explicit and read-only',t=>{
 const original='Environment first RD 原文\r\n1. "unfinished';assert.deepEqual(freshDescriptionGaps({source:'rd-pm',disposition:'draft',description:original}),[]);assert.deepEqual(descriptionGaps(original,'rd-pm','qa-v3'),[]);assert.equal(original,'Environment first RD 原文\r\n1. "unfinished');
 const f=workflowFixture(t),file=path.join(f.base,'old-writing.json'),sample=read('writing.sample.json');fs.writeFileSync(file,JSON.stringify(sample));const before=fs.readFileSync(file),script=fileURLToPath(new URL('../scripts/check-draft.ts',import.meta.url));
 assert.equal(spawnSync(process.execPath,['--import','tsx',script,file],{encoding:'utf8'}).status,0);const fresh=spawnSync(process.execPath,['--import','tsx',script,file,'--new-work'],{encoding:'utf8'});assert.equal(fresh.status,2,fresh.stderr);assert.match(fresh.stdout,/start with Summary/);assert.ok(fs.readFileSync(file).equals(before));
 assert.deepEqual(inspect(f.b,f.base)[f.i.id],[]);assert.equal(resumeWorkflow(f.b,f.base,f.approval,f.receipts,[],'2026-10-30T08:30:00Z')[0].action,'create-authorized-content-only');
});

// Reverse tests introduced after the released v1.16.0 package.
test('reverse 1.16.0: inline Environment literals before its real heading do not poison HTML readback',t=>{
 for(const place of ['actual','expected','preconditions','steps','actualEnglish','expectedEnglish']){
  const f=current(t,p=>{if(place==='actual'||place==='expected'){p[place]+=' Environment:';p.filingChecks.bilingual[place+'Chinese']=p[place];}else if(place==='steps')p.steps[0]+=' Environment:';else if(place==='preconditions')p.preconditions+=' Environment:';else p.filingChecks.bilingual[place]+=' Environment:';});
  assert.deepEqual(humanDeliveryGaps(f.delivery.humanDelivery,f.base,f.i.attachments,f.i.description),[],place);
 }
});
test('reverse 1.16.0: fresh Environment cannot be blank, while historical checking and RD bytes remain compatible',t=>{
 const f=current(t);for(const empty of ['', ' '+String.fromCharCode(9)+' ', '\n \n']){
  const body=f.i.description.replace('Environment:\n'+f.plan.environment,'Environment:\n'+empty),before=Buffer.from(body);
  assert.deepEqual(descriptionGaps(body,f.i.source,'qa-v3'),[],'Retained historical validator does not migrate content');
  assert.ok(freshDescriptionGaps({...f.i,description:body}).some(g=>g.includes('Environment')&&g.includes('empty')));
  assert.deepEqual(freshDescriptionGaps({...f.i,source:'rd-pm',description:body}),[]);assert.ok(before.equals(Buffer.from(body)));
 }
});
test('reverse 1.16.0: check-draft accepts new-work before or after the input without modifying bytes',t=>{
 const f=workflowFixture(t),file=path.join(f.base,'old-writing.json');fs.writeFileSync(file,JSON.stringify(read('writing.sample.json')));const before=fs.readFileSync(file),script=fileURLToPath(new URL('../scripts/check-draft.ts',import.meta.url));
 for(const args of [['--new-work',file],[file,'--new-work']]){const r=spawnSync(process.execPath,['--import','tsx',script,...args],{encoding:'utf8'});assert.equal(r.status,2,r.stderr);assert.match(r.stdout,/start with Summary/);}
 assert.ok(before.equals(fs.readFileSync(file)));
});
test('reverse 1.16.0: unknown or malformed fresh-check flags cannot silently return historical success',t=>{
 const f=workflowFixture(t),file=path.join(f.base,'old-writing.json');fs.writeFileSync(file,JSON.stringify(read('writing.sample.json')));const before=fs.readFileSync(file),script=fileURLToPath(new URL('../scripts/check-draft.ts',import.meta.url));
 for(const flag of ['--new-wrok','--new-work=false','--new-work=true']){const r=spawnSync(process.execPath,['--import','tsx',script,file,flag],{encoding:'utf8'});assert.equal(r.status,1,flag);assert.ok(r.stderr.trim());}
 assert.ok(before.equals(fs.readFileSync(file)));
});

// Reverse controls for released v1.16.1.
test('reverse 1.16.1: invisible-only Environment is a fresh gap before output, not meaningful content',t=>{
 const f=current(t);for(const invisible of ['\u200b','\u200c\u200d','\u2060','\u00ad','\u0000','\u2066\u2069']){
  const body=f.i.description.replace(f.plan.environment,invisible);assert.ok(freshDescriptionGaps({...f.i,description:body}).some(g=>g.includes('Environment')&&g.includes('empty')));
  assert.deepEqual(descriptionGaps(body,f.i.source,'qa-v3'),[]);assert.deepEqual(freshDescriptionGaps({...f.i,source:'rd-pm',description:body}),[]);
  const plan={...f.plan,environment:invisible},out=path.join(f.base,'invisible-'+invisible.codePointAt(0));assert.throws(()=>prepareHumanDelivery(plan,examples,out),/Environment.*empty/);assert.equal(fs.existsSync(out),false);
 }
});
test('reverse 1.16.1: multiline CRLF Environment reads back without altering Description, HTML or MD bytes',t=>{
 const environment='OS: Windows 11\r\nGPU: synthetic fixture only\r\nDPI: 150 percent';const f=current(t,p=>p.environment=environment),before=f.i.description,html=fs.readFileSync(path.join(f.base,f.delivery.humanDelivery.htmlPath)),md=fs.readFileSync(path.join(f.base,f.delivery.humanDelivery.mdPath));
 assert.ok(before.includes('Environment:\n'+environment));assert.deepEqual(humanDeliveryGaps(f.delivery.humanDelivery,f.base,f.i.attachments,before),[]);assert.equal(f.i.description,before);assert.ok(html.equals(fs.readFileSync(path.join(f.base,f.delivery.humanDelivery.htmlPath))));assert.ok(md.equals(fs.readFileSync(path.join(f.base,f.delivery.humanDelivery.mdPath))));
 fs.writeFileSync(path.join(f.base,f.delivery.humanDelivery.htmlPath),html.toString('utf8').replace(/\r\n/g,'\n'));assert.ok(humanDeliveryGaps(f.delivery.humanDelivery,f.base,f.i.attachments,before).some(g=>g.includes('changed')),'View normalization never weakens original file hashes');
});
test('reverse 1.16.1: meaningful environment with format characters preserves original bytes and no extra gaps',t=>{
 const environment='\u2066Windows 11\u2069; DPI: 150\u200b percent; source unavailable for GPU model';const f=current(t,p=>p.environment=environment),before=f.i.description;assert.deepEqual(freshDescriptionGaps(f.i),[]);assert.ok(before.includes(environment));assert.equal(f.i.description,before);
});
test('reverse 1.16.1: supported CLI separators, repeated flags and literal option-like filenames stay usable',t=>{
 const f=workflowFixture(t),file=path.join(f.base,'draft with spaces.json'),literal=path.join(f.base,'--new-work'),data=JSON.stringify(read('writing.sample.json'));fs.writeFileSync(file,data);fs.writeFileSync(literal,data);const script=fileURLToPath(new URL('../scripts/check-draft.ts',import.meta.url)),loader=import.meta.resolve('tsx');
 for(const args of [['--new-work','--',file],['--new-work','--new-work',file],['--new-work','--','--new-work']]){const r=spawnSync(process.execPath,['--import',loader,script,...args],{cwd:f.base,encoding:'utf8'});assert.equal(r.status,2,r.stderr);assert.match(r.stdout,/start with Summary/);}
 for(const args of [['--',file],['--','--new-work']]){const r=spawnSync(process.execPath,['--import',loader,script,...args],{cwd:f.base,encoding:'utf8'});assert.equal(r.status,0,r.stderr);}
 assert.equal(fs.readFileSync(file,'utf8'),data);assert.equal(fs.readFileSync(literal,'utf8'),data);
});

// Reverse controls against released v1.16.2.
test('reverse 1.16.2: visually blank braille/filler environments cannot satisfy fresh presence',t=>{
 const f=current(t);for(const blank of ['\u2800',' \u2800\u200b\t','\u3164','\u115f','\uffa0']){
  const body=f.i.description.replace(f.plan.environment,blank);assert.ok(freshDescriptionGaps({...f.i,description:body}).some(g=>g.includes('Environment')&&g.includes('empty')),'Blank Environment U+'+[...blank].map(c=>c.codePointAt(0)!.toString(16)).join('/'));
  const out=path.join(f.base,'blank-'+blank.codePointAt(0));assert.throws(()=>prepareHumanDelivery({...f.plan,environment:blank},examples,out),/Environment.*empty/);assert.equal(fs.existsSync(out),false);
  assert.deepEqual(descriptionGaps(body,f.i.source,'qa-v3'),[]);assert.deepEqual(freshDescriptionGaps({...f.i,source:'rd-pm',description:body}),[]);
 }
});
test('reverse 1.16.2: trailing Environment line endings do not cause false card mismatch or byte rewriting',t=>{
 for(const environment of ['OS: synthetic Windows\r','OS: synthetic Windows\r\n','OS: synthetic Windows\n','OS: synthetic Windows\r\nGPU: fixture only\r','\r\nOS: synthetic Windows\r\n']){
  const f=current(t,p=>p.environment=environment),before=f.i.description,html=fs.readFileSync(path.join(f.base,f.delivery.humanDelivery.htmlPath)),md=fs.readFileSync(path.join(f.base,f.delivery.humanDelivery.mdPath));assert.ok(before.includes('Environment:\n'+environment));assert.deepEqual(humanDeliveryGaps(f.delivery.humanDelivery,f.base,f.i.attachments,before),[]);assert.equal(before,f.i.description);assert.ok(html.equals(fs.readFileSync(path.join(f.base,f.delivery.humanDelivery.htmlPath))));assert.ok(md.equals(fs.readFileSync(path.join(f.base,f.delivery.humanDelivery.mdPath))));
 }
});
test('reverse 1.16.2: meaningful text with blank/format characters keeps exact source bytes',t=>{
 const environment='Windows\u2800 11; DPI: 150\u200b percent; GPU unavailable in supplied evidence';const f=current(t,p=>p.environment=environment);assert.ok(f.i.description.includes(environment));assert.deepEqual(freshDescriptionGaps(f.i),[]);assert.deepEqual(humanDeliveryGaps(f.delivery.humanDelivery,f.base,f.i.attachments,f.i.description),[]);
});

test('reverse 1.16.2: readability normalization never accepts changed environment facts after rehashing',t=>{
 const f=current(t,p=>p.environment='OS: synthetic Windows\r\nGPU: fixture only'),file=path.join(f.base,f.delivery.humanDelivery.htmlPath),before=f.i.description,html=fs.readFileSync(file,'utf8'),changed=html.replace('GPU: fixture only','GPU: changed');assert.notEqual(changed,html);fs.writeFileSync(file,changed);f.delivery.humanDelivery.htmlSha256=sha256(changed);assert.ok(humanDeliveryGaps(f.delivery.humanDelivery,f.base,f.i.attachments,before).some(g=>g.includes('environment differs')));assert.equal(f.i.description,before);
});

// Reverse controls for released v1.16.3.
test('reverse 1.16.3: format-only Environment outside Default_Ignorable is still empty information',t=>{
 const f=current(t);for(const cp of [0xfff9,0xfffa,0xfffb,0x0600,0x06dd,0x070f]){const value=String.fromCodePoint(cp),body=f.i.description.replace(f.plan.environment,value);assert.ok(freshDescriptionGaps({...f.i,description:body}).some(g=>g.includes('Environment')&&g.includes('empty')),'Format-only U+'+cp.toString(16)+' must be held');const out=path.join(f.base,'format-'+cp);assert.throws(()=>prepareHumanDelivery({...f.plan,environment:value},examples,out),/Environment.*empty/);assert.equal(fs.existsSync(out),false);assert.deepEqual(descriptionGaps(body,f.i.source,'qa-v3'),[]);assert.deepEqual(freshDescriptionGaps({...f.i,source:'rd-pm',description:body}),[]);}
});
test('reverse 1.16.3: meaningful text containing non-default format marks retains exact original bytes',t=>{
 const environment='OS: synthetic Windows 11\ufff9; version \u06001234; GPU unavailable in supplied evidence',f=current(t,p=>p.environment=environment),before=f.i.description;assert.ok(before.includes(environment));assert.deepEqual(humanDeliveryGaps(f.delivery.humanDelivery,f.base,f.i.attachments,before),[]);assert.equal(f.i.description,before);
});
test('reverse 1.16.3: CR/LF prefix and suffix matrix preserves all environment facts and hashes',t=>{
 const tails=[''];for(let length=1;length<=4;length++)for(let bits=0;bits<2**length;bits++)tails.push(Array.from({length},(_,n)=>(bits>>n)&1?'\r':'\n').join(''));
 let checked=0;for(const prefix of ['','\r','\n','\r\n'])for(const suffix of tails){const environment=prefix+'OS: synthetic Windows\r\nGPU: fixture only'+suffix,f=current(t,p=>p.environment=environment),before=f.i.description,html=fs.readFileSync(path.join(f.base,f.delivery.humanDelivery.htmlPath)),md=fs.readFileSync(path.join(f.base,f.delivery.humanDelivery.mdPath));assert.ok(before.includes(environment),'Environment source retained '+checked);assert.deepEqual(humanDeliveryGaps(f.delivery.humanDelivery,f.base,f.i.attachments,before),[],'Line-ending case '+checked);assert.ok(html.equals(fs.readFileSync(path.join(f.base,f.delivery.humanDelivery.htmlPath))),'HTML bytes retained '+checked);assert.ok(md.equals(fs.readFileSync(path.join(f.base,f.delivery.humanDelivery.mdPath))),'MD bytes retained '+checked);checked++;}assert.equal(checked,124);
});

test('fresh PDR uses the supplied release and preserves the complete Build in Environment',t=>{
 const f=current(t),fullBuild='25.0.1110.0 Stage';
 const issue={...f.i,fullBuild,target:{...f.i.target,product:'PowerDirector',version:'25.0.11'},
  title:'PDR25.0.11 - [AIAgent] AI Video Enhancement: Upload Success reports an empty media_length',
  description:f.i.description.replace(f.plan.environment,'Tested '+fullBuild).replace(/\n/g,'\r\n')};
 const before=sha256(issue.description);
 assert.deepEqual(freshFilingGaps(issue),[]);
 assert.equal(sha256(issue.description),before);
 assert.deepEqual(freshFilingGaps({...issue,description:issue.description.replace(fullBuild,'('+fullBuild+').')}),[]);
 const numeric={...issue,fullBuild:'25.0.1110.0'};
 for(const value of ['('+numeric.fullBuild+').',numeric.fullBuild+'.',numeric.fullBuild+'。',numeric.fullBuild+'\u2069.',numeric.fullBuild+'\ufe0f.',numeric.fullBuild+'！']){
  assert.deepEqual(freshFilingGaps({...numeric,description:issue.description.replace(fullBuild,value)}),[],value);
 }
 assert.ok(freshFilingGaps({...numeric,description:issue.description.replace(fullBuild,'125\u200b'+numeric.fullBuild)}).some(g=>g.includes('Environment')));
 for(const suffix of ['_hotfix','+hotfix','-hotfix','.exe','.２','--hotfix','-\u200b-hotfix','..hotfix','‑hotfix','−hotfix','．２','＋hotfix','＿hotfix','_','\u200b-hotfix','\u0301']){
  const description=issue.description.replace(fullBuild,numeric.fullBuild+suffix);
  assert.ok(freshFilingGaps({...numeric,description}).some(g=>g.includes('Environment')),suffix);
 }
 assert.deepEqual(freshFilingGaps({...issue,title:'PowerDirector 25.0.11 - Legacy',source:'rd-pm'}),[]);
 assert.ok(freshFilingGaps({...issue,target:{...issue.target,version:'25.0.1110.0'},title:'PDR25.0.1110.0 - [AIAgent] Example'}).some(g=>g.includes('confirmed release')));
 assert.ok(freshFilingGaps({...issue,title:'PDR25.0.10 - [AIAgent] Example'}).some(g=>g.includes('PDR25.0.11')));
 for(const different of ['25.0.1110.0','25.0.1110.0 Staged','25.0.1110.0 Stage_hotfix','25.0.1110.0 Stage+hotfix','25.0.1110.0 Stage.2','125.0.1110.0 Stage','25.0.11']){
  assert.ok(freshFilingGaps({...issue,description:issue.description.replace(fullBuild,different)}).some(g=>g.includes('Environment')),different);
 }
 assert.ok(freshFilingGaps({...issue,fullBuild:'1.\u200b25.0.1110.0'}).some(g=>g.includes('complete tested Build')));
 assert.ok(freshFilingGaps({...issue,fullBuild:'1．25.0.1110.0'}).some(g=>g.includes('complete tested Build')));
 assert.ok(freshFilingGaps({...issue,fullBuild:'25.0.11'}).some(g=>g.includes('complete tested Build')));
});

test('fresh QA title requires exactly one ASCII space after either origin tag',t=>{
 const {i}=current(t);
 assert.ok(freshFilingGaps({...i,bugSource:'RD'}).includes('New QA filing requires Bug Source QA'));
 for(const [source,tag] of [['spec','[AIAgent]'],['exploration','[AIFound]']]){
  const title='MyEdit 1.0 - '+tag;
  assert.deepEqual(freshFilingGaps({...i,source,title:title+' 模組: Summary'}),[]);
  assert.deepEqual(freshFilingGaps({...i,source,title:title+'[Qt][UI] 模組: Summary'}),[]);
  assert.deepEqual(freshFilingGaps({...i,source,title:title+'[Qt][DMT][HDR][UI][UX] 模組: Summary'}),[]);
  for(const suffix of ['[Qt][DMT][HDR][UX]模組','[Qt][UI]模組',' [UI]模組','[UI]  模組','[UI] \u200b模組','[UI] \u2800模組','[UI] \u0000模組','[UI] \ufe0f模組']){
   assert.ok(freshFilingGaps({...i,source,title:title+suffix}).some(g=>g.includes('exactly one space')));
  }
  for(const separator of ['', '  ', '\t', '\u00a0']){
   assert.ok(freshFilingGaps({...i,source,title:title+separator+'模組: Summary'}).some(g=>g.includes('exactly one space')));
  }
 }
});

test('standalone fresh mode survives handoff through JSON and rejects malformed flags',()=>{
 const input={source:'spec',shortDescription:'MyEdit 1.0 - [AIAgent]Module',ebugTarget:{product:'MyEdit',version:'1.0'}};
 const options={requireGrading:false};
 const spacing=(newWork?:unknown)=>draftGaps({...input,newWork},options).some(g=>g.includes('exactly one space'));
 assert.equal(spacing(),false);
 assert.equal(spacing(false),false);
 assert.equal(spacing(true),true);
 for(const value of ['true','false',1,null,{}]){
  assert.throws(()=>newWorkRequested(value),/JSON boolean/);
  assert.ok(draftGaps({...input,newWork:value},options).some(g=>g.includes('JSON boolean')));
 }
});

test('fresh material preparation rejects invalid Description before creating output',t=>{
 const f=current(t),outputDir=path.join(f.base,'materials'),configPath=path.join(f.base,'material-config.json');
 const script=fileURLToPath(new URL('../scripts/prepare-ebug-materials.ts',import.meta.url));
 const config={newWork:true,source:f.i.source,shortDescription:f.i.title,featureName:f.i.feature,
  ebugTarget:f.i.target,outputDir,filingChecks:f.i.filingChecks};
 for(const [description,expected] of [['Environment:\nWindows',/start with Summary/],
  [f.i.description.replace(f.plan.environment,'\u2800'),/Environment must not be empty/], [f.i.description.replace('實際：按鈕未對齊。','實際：按鈕已對齊。'),/New QA Summary differs/]] as const){
  fs.writeFileSync(configPath,JSON.stringify({...config,description}));
  const result=spawnSync(process.execPath,['--import','tsx',script,configPath],{encoding:'utf8'});
  assert.notEqual(result.status,0);
  assert.match(result.stderr,expected);
  assert.equal(fs.existsSync(outputDir),false);
 }
});

test('fresh admission detects a changed Chinese Summary without changing compatibility checks',t=>{
 const {i,b,base,conversation}=current(t);
 const description=i.description.replace('實際：按鈕未對齊。','實際：按鈕已對齊。').replace(/\n/g,'\r\n');
 assert.notEqual(description.replace(/\r\n/g,'\n'),i.description);
 assert.deepEqual(freshDescriptionGaps({...i,description}),['New QA Summary differs from the reviewed Chinese results']);
 assert.deepEqual(freshDescriptionGaps({...i,description,source:'rd-pm'}),[]);
 assert.deepEqual(descriptionGaps(description,i.source,'qa-v3'),[]);
 i.description=description;
 assert.ok(newWorkGaps(b,base)[i.id].includes('New QA Summary differs from the reviewed Chinese results'));
 assert.ok(draftGaps({...i,ebugTarget:i.target,shortDescription:i.title},{base,newWork:true}).includes('New QA Summary differs from the reviewed Chinese results'));
 const review=path.join(base,'summary-drift.html');
 writeReview(b,base,review);
 const html=fs.readFileSync(review);
 assert.ok(html.toString('utf8').includes('New QA Summary differs from the reviewed Chinese results'));
 const record={...conversation,batchDigest:snapshot(b,base).digest,authorization:{...conversation.authorization,reviewSha256:sha256(html)}};
 assert.throws(()=>approveContent(b,base,record,review),/New QA Summary differs from the reviewed Chinese results/);
});
