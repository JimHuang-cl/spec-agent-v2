import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {spawnSync} from 'node:child_process';import {fileURLToPath} from 'node:url';
import {sameComparisonPath,renderFigmaComparison,prepareFigmaComparison,comparisonReceiptGaps,comparisonPlanHash,figmaPreparationGaps,figmaIssueGaps,type FigmaComparisonReceipt} from '../scripts/figma-comparison.ts';
import {decodePng} from '../scripts/highlight.ts';
import {workflowFixture} from './workflow-fixture.ts';import {syntheticFigmaPlan} from './figma-fixture.ts';
import {sha256,snapshot,inspect,writeReview,type ConversationApproval} from '../scripts/batch.ts';
import {semanticSubjectHash} from '../scripts/semantic-review.ts';import {prepareHumanDelivery,directAttachment} from '../scripts/human-delivery.ts';
import {approveContent,resumeWorkflow,recordWorkflow,type ExecutionReceipt} from '../scripts/workflow.ts';import type {PublicationReceipt} from '../scripts/publication-receipt.ts';import {newWorkGaps} from '../scripts/check-new-work.ts';
const tmp=(t:test.TestContext)=>{const dir=fs.mkdtempSync(path.join(os.tmpdir(),'figma-compare-'));t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));return dir;};
const reviewed=(r:FigmaComparisonReceipt)=>{r.review={imageSha256:r.image.sha256,planSha256:comparisonPlanHash(r.plan),reviewer:'synthetic test observer, not human authority',reviewedAt:'2026-11-05T01:30:00Z',verdict:'supported',sourceRefs:['synthetic visual and coordinate review only']};return r;};
test('same logical scale preserves source pixels and computes real source-unit deltas, not output pixels',t=>{
 const base=tmp(t),plan=syntheticFigmaPlan(base),a=renderFigmaComparison(plan,base),b=renderFigmaComparison(plan,base);
 assert.ok(a.bytes.equals(b.bytes));assert.ok(a.bytes.includes(Buffer.from(plan.expected.figmaUrl)));assert.ok(a.bytes.includes(Buffer.from(plan.actual.sha256)));assert.deepEqual(a.values,[{id:'ROW',actual:8,expected:16,delta:-8,unit:'px'},{id:'LABEL',actual:16,expected:24,delta:-8,unit:'px'}]);
 const file=path.join(base,'result.png');fs.writeFileSync(file,a.bytes);const image=decodePng(file);let markers=0;
 for(let n=0;n<image.rgba.length;n+=4)if(image.rgba[n]===50&&image.rgba[n+1]===90&&image.rgba[n+2]===160)markers++;
 assert.equal(markers,480,'Each equal 10x6 logical marker contributes 20x12 display pixels');
 assert.equal(sha256(fs.readFileSync(path.join(base,plan.actual.path))),plan.actual.sha256);
});
test('prepare retains original bytes in a portable capsule and leaves visual review pending',t=>{
 const base=tmp(t),plan=syntheticFigmaPlan(base),out=path.join(base,'out'),r=prepareFigmaComparison(plan,base,out);
 assert.ok(comparisonReceiptGaps(r,out).some(g=>g.includes('review')));const patch=JSON.parse(fs.readFileSync(path.join(out,'issue-patch.json'),'utf8'));assert.equal(patch.attachments[0].visuallyChecked,false);
 assert.equal(sha256(fs.readFileSync(path.join(out,r.plan.actual.path))),plan.actual.sha256);reviewed(r);assert.deepEqual(comparisonReceiptGaps(r,out),[]);
 assert.throws(()=>prepareFigmaComparison(plan,base,out),/new/);
 const moved=path.join(base,'moved');fs.cpSync(out,moved,{recursive:true});assert.deepEqual(comparisonReceiptGaps(r,moved),[]);
});
test('invalid scales, baselines, out-of-crop metrics and wrong Figma provenance fail before creating output',t=>{
 const base=tmp(t),plan=syntheticFigmaPlan(base);
 const variants=[(p:typeof plan)=>{p.actual.pixelsPerUnit=0},(p:typeof plan)=>{p.expected.nodeId='2:3'},(p:typeof plan)=>{p.expected.figmaUrl='https://figma.com.evil.invalid/design/SYNTHETIC/X?node-id=1-2'},(p:typeof plan)=>{p.actual.crop.width=900},(p:typeof plan)=>{p.measurements[0].actual.to=900},(p:typeof plan)=>{p.measurements[0].actual.from=13},(p:typeof plan)=>{p.expected.baseline.x=28},(p:typeof plan)=>{p.actual.scaleEvidenceRefs=[]},(p:typeof plan)=>{p.actual.sha256='0'.repeat(64)},(p:typeof plan)=>{p.measurements=[]},(p:typeof plan)=>{p.expected.sourceRefs=['unrelated']},(p:typeof plan)=>{p.mode='appearance';p.measurements=[]}];
 for(const [n,mutate] of variants.entries()){const p=structuredClone(plan);mutate(p);const out=path.join(base,'invalid-'+n);assert.throws(()=>prepareFigmaComparison(p,base,out));assert.equal(fs.existsSync(out),false);}
});
test('CRC corruption is rejected even if an operator updates the source hash',t=>{
 const base=tmp(t),p=syntheticFigmaPlan(base),file=path.join(base,p.actual.path),bytes=fs.readFileSync(file);bytes[29]^=1;fs.writeFileSync(file,bytes);p.actual.sha256=sha256(bytes);assert.throws(()=>renderFigmaComparison(p,base),/CRC/);
});
test('re-hashing a changed output or plan cannot replace canonical pixel and measurement review',t=>{
 const base=tmp(t),p=syntheticFigmaPlan(base),out=path.join(base,'out'),r=reviewed(prepareFigmaComparison(p,base,out));assert.deepEqual(comparisonReceiptGaps(r,out),[]);
 r.plan.measurements[0].actual.to++;assert.ok(comparisonReceiptGaps(r,out).length);r.plan.measurements[0].actual.to--;
 const file=path.join(out,r.image.path),old=fs.readFileSync(file);fs.appendFileSync(file,'tamper');r.image.sha256=sha256(fs.readFileSync(file));r.review!.imageSha256=r.image.sha256;assert.ok(comparisonReceiptGaps(r,out).some(g=>g.includes('PNG')));fs.writeFileSync(file,old);
 r.image.sha256=sha256(old);reviewed(r);r.values[0].delta=0;assert.ok(comparisonReceiptGaps(r,out).some(g=>g.includes('deltas')));
});
test('appearance has matched focus boxes and no invented numeric metrics',t=>{
 const base=tmp(t),p=syntheticFigmaPlan(base);p.mode='appearance';p.measurements=[];p.regions=[{label:'LABEL STYLE',actual:{x:28,y:14,width:120,height:16},expected:{x:72,y:28,width:240,height:32},sourceRefs:['synthetic appearance comparison']}];
 assert.deepEqual(renderFigmaComparison(p,base).values,[]);
});
test('Figma provenance triggers fresh preparation even without an agent marker, while ordinary historical resume remains compatible',t=>{
 const f=workflowFixture(t);f.i.expectedSourceRefs=['https://www.figma.com/design/SYNTHETIC/X?node-id=1-2'];
 assert.ok(figmaPreparationGaps(f.b,f.i).length);assert.ok(newWorkGaps(f.b,f.base)[f.i.id].some(g=>g.includes('Figma finding')));
 f.i.findingAgent='manual';assert.ok(figmaPreparationGaps(f.b,f.i).length,'Changing the marker must not erase original Figma provenance');
 const digest=snapshot(f.b,f.base).digest,approval={...f.approval,contentDigest:digest},receipts=f.receipts.map(r=>({...r,contentDigest:digest,capacity:r.capacity?{...r.capacity,contentDigest:digest}:undefined}));
 assert.equal(resumeWorkflow(f.b,f.base,approval,receipts,[],'2026-10-30T08:30:00Z')[0].action,'create-authorized-content-only','No retroactive migration of retained historical approval');
 const review=path.join(f.base,'new-figma.html');writeReview(f.b,f.base,review);assert.ok(fs.readFileSync(review,'utf8').includes('Figma finding requires'));
 const record={...f.conversation,batchDigest:digest,authorization:{...f.conversation.authorization,reviewSha256:sha256(fs.readFileSync(review))}};assert.throws(()=>approveContent(f.b,f.base,record,review),/Figma finding requires/);
});
test('interaction-only findings require sourced applicability and visual cases cannot opt out',t=>{
 const f=workflowFixture(t);f.i.findingAgent='figma';f.i.figmaComparison={category:'interaction',notApplicable:{reason:'Only transition behavior is defined; no comparable static design state.',sourceRefs:['synthetic transition contract']}};assert.deepEqual(figmaPreparationGaps(f.b,f.i),[]);assert.deepEqual(figmaIssueGaps(f.i,f.base),[]);
 f.i.figmaComparison.category='layout';assert.ok(figmaPreparationGaps(f.b,f.i).length);assert.ok(figmaIssueGaps(f.i,f.base).length);
 f.i.source='rd-pm';assert.ok(figmaPreparationGaps(f.b,f.i).some(g=>g.includes('RD verbatim')));
});
function currentFixture(t:test.TestContext,embedded=false){
 const f=workflowFixture(t),source=path.join(f.base,'sources');fs.mkdirSync(source);const p=syntheticFigmaPlan(source,f.i.id,f.i.fullBuild),capsule=path.join(f.base,'comparison'),receipt=prepareFigmaComparison(p,source,capsule);
 const plan=JSON.parse(fs.readFileSync(new URL('../examples/human-delivery-compact.sample.json',import.meta.url),'utf8'));plan.id=f.i.id;plan.source='ad-hoc';plan.scope='- 1/1 on '+f.i.fullBuild+': synthetic fixture only.';plan.filingChecks.minimal={status:'confirmed',reason:'Synthetic only, not real product evidence',sourceRefs:['synthetic minimal flow']};
 plan.images[0]={path:path.join(capsule,receipt.plan.actual.path),tag:'Result',caption:'Synthetic actual source only',sourceRefs:['synthetic-capture'],annotation:{width:300,height:128,boxes:[{x:20,y:14,width:80,height:18}],visuallyChecked:true,sourceRefs:['synthetic observed region']}};
 if(embedded)plan.images.push({path:path.join(capsule,receipt.image.path),tag:'Result',caption:'Synthetic Actual / Figma comparison',sourceRefs:[p.expected.figmaUrl,'synthetic-capture']});
 const base=path.join(f.base,'delivery'),human=prepareHumanDelivery(plan,source,base);Object.assign(f.i,human);f.i.attachments=human.attachments as typeof f.i.attachments;
 fs.cpSync(path.join(capsule,'sources'),path.join(base,'comparison-sources'),{recursive:true});if(embedded)receipt.image.path=human.humanDelivery.images[1].path;else fs.copyFileSync(path.join(capsule,receipt.image.path),path.join(base,receipt.image.path));
 receipt.plan.actual.path='comparison-sources/actual.png';receipt.plan.expected.path='comparison-sources/figma.png';reviewed(receipt);
 Object.assign(f.i,{findingAgent:'figma',figmaComparison:{category:'layout',receipt},evidencePolicy:'semantic-v1',originPolicy:'exclusive-v1',attachmentPolicy:'rd-evidence-v1',scopePolicy:'concise-v1'});f.b.admissionPolicy='current-v1';
 if(embedded)f.i.attachments.find(a=>a.path===receipt.image.path)!.visuallyChecked=true;else f.i.attachments.push({path:receipt.image.path,role:'evidence',group:'actual',sourceRefs:[...p.actual.sourceRefs,...p.expected.sourceRefs],visuallyChecked:true});
 f.i.expectedSourceRefs=[p.expected.figmaUrl];f.i.reproduction.descriptionSha256=sha256(f.i.description);f.i.reproduction.stepSources={'1':['synthetic step 1'],'2':['synthetic step 2']};f.i.reproduction.replay!.evidenceRefs=['synthetic-capture'];
 f.i.reproduction.semanticReview={descriptionSha256:sha256(f.i.description),claimSha256:semanticSubjectHash(f.i),build:f.i.fullBuild,verdict:'supported',reviewer:'synthetic only',reviewedAt:'2026-11-05',observation:'Synthetic source and expected PNG only; not actual product evidence',assets:[{ref:'synthetic-capture',path:receipt.plan.actual.path,sha256:p.actual.sha256,scope:'actual',build:f.i.fullBuild,locator:'synthetic frame'},{ref:p.expected.figmaUrl,path:receipt.plan.expected.path,sha256:p.expected.sha256,scope:'expected',locator:'synthetic node 1:2'}]};
 return {...f,base,receipt};
}
for(const hardlink of [false,true])for(const embedded of [false,true])test('full current QA approval, resume and byte-verified publication include comparison PNG '+(embedded?'in HTML once':'direct')+(hardlink?' via hard-link receipt':''),t=>{
 const f=currentFixture(t,embedded);if(hardlink){const alias='receipt-link.png';fs.linkSync(path.join(f.base,f.receipt.image.path),path.join(f.base,alias));f.receipt.image.path=alias;}else f.receipt.image.path='./'+(process.platform==='win32'?f.receipt.image.path.toUpperCase():f.receipt.image.path);assert.deepEqual(newWorkGaps(f.b,f.base)[f.i.id],[]);const review=path.join(f.base,'review.html');writeReview(f.b,f.base,review);assert.ok(fs.readFileSync(review,'utf8').includes('Figma 實測／設計對照'));
 const digest=snapshot(f.b,f.base).digest,record:ConversationApproval={...f.conversation,batchDigest:digest,authorization:{...f.conversation.authorization,reviewSha256:sha256(fs.readFileSync(review))}},approval=approveContent(f.b,f.base,record,review);
 const files=f.i.attachments.filter(directAttachment).map(a=>{const bytes=fs.readFileSync(path.join(f.base,a.path));return {name:path.basename(a.path),bytes:bytes.length,sha256:sha256(bytes)};});
 const now='2026-11-05T01:40:00Z',receipts:ExecutionReceipt[]=[{sequence:1,issueId:f.i.id,contentDigest:digest,kind:'dedupe',checkedAt:now,expiresAt:'2026-11-05T02:00:00Z',sourceRefs:['synthetic no duplicate'],noExactDuplicate:true,formRdFields:{dueDate:'',priority:'N/A'}},{sequence:2,issueId:f.i.id,contentDigest:digest,kind:'capacity',checkedAt:now,expiresAt:'2026-11-05T02:00:00Z',sourceRefs:['synthetic capacity'],capacity:{contentDigest:digest,checkedAt:now,expiresAt:'2026-11-05T02:00:00Z',scope:'synthetic exact files',sourceRefs:['synthetic capacity'],files,serverMaximum:10000000,testedSuccessfulBytes:null}}];
 assert.equal(resumeWorkflow(f.b,f.base,approval,receipts,[],now)[0].action,'create-authorized-content-only');
 const fields={product:f.i.target.product,templateId:f.i.target.templateId,version:f.i.target.version,buildNo:f.i.target.buildNo,trCode:f.i.target.trCode,creator:f.b.creator,bugSource:f.i.bugSource,bugBelong:f.i.owner,severity:f.i.severity,problemType:f.i.problemType};
 const pub:PublicationReceipt={qaFilingPolicy:'rd-fields-unset-v1',filingPolicy:'review-v1',filingChecks:f.i.filingChecks,bugCode:'MYE261105P9999',bugUrl:'https://example.invalid/synthetic',createdAt:now,dedupe:{checkedAt:now,receiptRefs:['synthetic'],scope:'synthetic',resolution:'synthetic no duplicate',noExactDuplicate:true},profile:{inherited:false,fieldsVerified:true,receiptRefs:['synthetic']},expected:{title:f.i.title,description:f.i.description,fields,attachments:files},observed:{linkedEbugs:[],title:f.i.title,description:f.i.description,fields:{...fields,dueDate:'',priority:'N/A'},attachments:files.map(a=>({name:a.name,downloadedPath:a.name})),receiptRefs:['synthetic downloads only']}};
 const events=[{issueId:f.i.id,event:'created' as const,bugCode:pub.bugCode,receiptRef:'synthetic created'}];
 const reordered=structuredClone(pub);
 reordered.expected.attachments=reordered.expected.attachments.reverse().map(a=>({sha256:a.sha256.toUpperCase(),bytes:a.bytes,name:a.name}));
 assert.equal(recordWorkflow(f.b,f.base,approval,receipts,events,now,f.i.id,reordered).status,'complete');
 const result=recordWorkflow(f.b,f.base,approval,receipts,events,now,f.i.id,pub);assert.equal(result.status,'complete');assert.equal(result.figmaComparison!.receipt!.image.sha256,f.receipt.image.sha256);
 const manifestPath=path.join(f.base,'manifest.json'),uploads=f.i.attachments.filter(directAttachment).map(a=>{const bytes=fs.readFileSync(path.join(f.base,a.path));return {...a,bytes:bytes.length,sha256:sha256(bytes)};}),members=f.i.attachments.filter(a=>a.embeddedIn);
 const manifest={...f.i,featureName:'Synthetic comparison only',shortDescription:f.i.title,ebugTarget:f.i.target,uploadFiles:uploads,embeddedAttachments:members};
 fs.writeFileSync(manifestPath,JSON.stringify(manifest));const pubPath=path.join(f.base,'publication.json');fs.writeFileSync(pubPath,JSON.stringify(pub));
 const config={outputDir:f.base,bugCode:pub.bugCode,bugUrl:pub.bugUrl,severity:f.i.severity,publicationReceiptPath:pubPath},configPath=path.join(f.base,'record.json');fs.writeFileSync(configPath,JSON.stringify(config));
 const script=fileURLToPath(new URL('../scripts/record-published-ebug.ts',import.meta.url));const run=()=>spawnSync(process.execPath,['--import','tsx',script,configPath],{encoding:'utf8'});
 if(!embedded){
  const missingManifest={...manifest,uploadFiles:uploads.slice(0,-1)},missingPub=structuredClone(pub);missingPub.expected.attachments.pop();missingPub.observed.attachments.pop();
  fs.writeFileSync(manifestPath,JSON.stringify(missingManifest));fs.writeFileSync(pubPath,JSON.stringify(missingPub));const before=fs.readFileSync(manifestPath);const rejected=run();assert.notEqual(rejected.status,0);assert.match(rejected.stderr,/Comparison PNG absent/);assert.ok(fs.readFileSync(manifestPath).equals(before));assert.equal(fs.existsSync(path.join(f.base,'published-ebug.md')),false);
  fs.writeFileSync(manifestPath,JSON.stringify(manifest));fs.writeFileSync(pubPath,JSON.stringify(pub));
 }
 if(embedded){
  const name='renamed-comparison.png',bytes=fs.readFileSync(path.join(f.base,f.receipt.image.path));fs.writeFileSync(path.join(f.base,name),bytes);const duplicate={path:name,sha256:sha256(bytes),bytes:bytes.length};
  const duplicateManifest={...manifest,uploadFiles:[...uploads,duplicate]},duplicatePub=structuredClone(pub);duplicatePub.expected.attachments.push({name,sha256:duplicate.sha256,bytes:bytes.length});duplicatePub.observed.attachments.push({name,downloadedPath:name});
  fs.writeFileSync(manifestPath,JSON.stringify(duplicateManifest));fs.writeFileSync(pubPath,JSON.stringify(duplicatePub));const before=fs.readFileSync(manifestPath),rejected=run();assert.notEqual(rejected.status,0);assert.match(rejected.stderr,/duplicate delivery/);assert.ok(before.equals(fs.readFileSync(manifestPath)));assert.equal(fs.existsSync(path.join(f.base,'published-ebug.md')),false);
  fs.writeFileSync(manifestPath,JSON.stringify(manifest));fs.writeFileSync(pubPath,JSON.stringify(pub));
 }
 const recorded=run();assert.equal(recorded.status,0,recorded.stderr);assert.equal(JSON.parse(fs.readFileSync(manifestPath,'utf8')).figmaComparison.receipt.image.sha256,f.receipt.image.sha256);
 const absent=structuredClone(pub);absent.observed.attachments.pop();assert.throws(()=>recordWorkflow(f.b,f.base,approval,receipts,events,now,f.i.id,absent),/attachment/i);
 fs.appendFileSync(path.join(f.base,f.receipt.image.path),'changed download');assert.ok(resumeWorkflow(f.b,f.base,approval,receipts,events,now)[0].gaps.some(g=>g.includes('attachment bytes changed')));
});
test('source drift, dropped delivery, wrong build, stale visual review and wrong source binding all hold filing',t=>{
 const f=currentFixture(t);assert.deepEqual(inspect(f.b,f.base)[f.i.id],[]);
 const original=structuredClone(f.i.figmaComparison!);f.i.figmaComparison!.receipt!.plan.fullBuild='wrong';assert.ok(figmaIssueGaps(f.i,f.base).length);f.i.figmaComparison=structuredClone(original);
 f.i.attachments.find(a=>a.path===f.receipt.image.path)!.visuallyChecked=false;assert.ok(figmaIssueGaps(f.i,f.base).length);f.i.attachments.find(a=>a.path===f.receipt.image.path)!.visuallyChecked=true;
 f.i.reproduction.semanticReview!.assets[0].sha256='0'.repeat(64);assert.ok(figmaIssueGaps(f.i,f.base).some(g=>g.includes('semantic replay')));
 const before=snapshot(f.b,f.base).digest;fs.appendFileSync(path.join(f.base,f.receipt.plan.expected.path),'changed');assert.notEqual(snapshot(f.b,f.base).digest,before);assert.ok(figmaIssueGaps(f.i,f.base).length);
});
test('malformed comparison receipts remain visible as gaps rather than throwing across a batch',t=>{
 const f=workflowFixture(t);f.i.figmaComparison={category:'layout',receipt:{policy:'figma-comparison-v1'} as FigmaComparisonReceipt};assert.ok(figmaIssueGaps(f.i,f.base).length);const review=path.join(f.base,'malformed.html');assert.doesNotThrow(()=>writeReview(f.b,f.base,review));
});
test('documented standalone prepare/check commands cannot create a passed review from a new image',t=>{
 const base=tmp(t),plan=syntheticFigmaPlan(base),file=path.join(base,'plan.json');fs.writeFileSync(file,JSON.stringify(plan));const script=fileURLToPath(new URL('../scripts/figma-comparison.ts',import.meta.url)),out=path.join(base,'out');
 const a=spawnSync(process.execPath,['--import','tsx',script,'prepare',file,out],{encoding:'utf8'});assert.equal(a.status,0,a.stderr);
 const b=spawnSync(process.execPath,['--import','tsx',script,'check',path.join(out,'figma-comparison.json')],{encoding:'utf8'});assert.equal(b.status,2,b.stderr);assert.match(b.stdout,/review/);
});

// Reverse checks introduced after the released v1.15.0 package.
test('reverse: attachment and replay provenance cannot bypass fresh Figma admission',t=>{
 for(const location of ['attachment','replay'] as const){
  const f=workflowFixture(t);f.i.expectedSourceRefs=['design-capture'];
  if(location==='attachment')f.i.attachments[0].sourceRefs=['https://www.figma.com/design/SYNTHETIC/Fixture?node-id=1-2'];
  else f.i.reproduction.sourceRefs=['Figma Agent synthetic observation'];
  assert.ok(figmaPreparationGaps(f.b,f.i).some(g=>g.includes('Figma finding')),location);
 }
});
test('reverse: unsupported agent markers are explicit case-local admission gaps',t=>{
 const f=workflowFixture(t);f.i.findingAgent='Figma' as never;
 assert.ok(figmaPreparationGaps(f.b,f.i).some(g=>g.includes('findingAgent')));
});
test('reverse: malformed replay reference in a comparison does not abort another case',t=>{
 const f=currentFixture(t);f.i.reproduction.replay!.evidenceRefs=null as never;
 const good=structuredClone(f.i);good.id='UNRELATED';delete good.figmaComparison;delete good.findingAgent;good.evidencePolicy=undefined;good.reproduction.replay!.evidenceRefs=['synthetic-capture'];
 f.b.issues.push(good);delete f.b.admissionPolicy;const result=inspect(f.b,f.base);
 assert.ok(result[f.i.id].some(g=>g.includes('Figma comparison')));assert.deepEqual(result[good.id],[]);
 const digest=snapshot(f.b,f.base).digest,approval={...f.approval,contentDigest:digest,selectedIds:[f.i.id,good.id]},files=f.i.attachments.filter(directAttachment).map(a=>{const b=fs.readFileSync(path.join(f.base,a.path));return {name:path.basename(a.path),bytes:b.length,sha256:sha256(b)};});
 const receipts=[f.i.id,good.id].flatMap(issueId=>f.receipts.map(r=>({...r,issueId,contentDigest:digest,capacity:r.capacity?{...r.capacity,contentDigest:digest,files,serverMaximum:10000000}:undefined}))).map((r,n)=>({...r,sequence:n+1}));
 const states=resumeWorkflow(f.b,f.base,approval,receipts,[],'2026-10-30T08:30:00Z');assert.equal(states[0].action,'hold');assert.equal(states[1].action,'create-authorized-content-only');
});
test('reverse: HTML-contained comparison cannot also request a renamed byte-identical direct upload',t=>{
 const f=currentFixture(t,true),duplicate='duplicate-comparison.png';fs.copyFileSync(path.join(f.base,f.receipt.image.path),path.join(f.base,duplicate));
 f.i.attachments.push({path:duplicate,group:'actual',role:'evidence',visuallyChecked:true,sourceRefs:['synthetic duplicate']});
 assert.ok(figmaIssueGaps(f.i,f.base).some(g=>g.includes('duplicate')));
});
test('reverse: completed Figma HTML delivery stays complete after receipt expiry and repeated observation',t=>{
 const f=currentFixture(t,true),digest=snapshot(f.b,f.base).digest,approval={...f.approval,contentDigest:digest},code='MYE261105P9999';
 const proof={status:'complete',issueId:f.i.id,contentDigest:digest,reviewVersion:approval.reviewVersion,bugCode:code,textFields:'verified',attachments:'verified',remoteMutation:false};fs.writeFileSync(path.join(f.base,'done.json'),JSON.stringify(proof));
 const events=[{issueId:f.i.id,event:'created' as const,bugCode:code,receiptRef:'synthetic created'},{issueId:f.i.id,event:'complete' as const,bugCode:code,receiptRef:'done.json'},{issueId:f.i.id,event:'created' as const,bugCode:code,receiptRef:'synthetic repeated read'}];
 const state=resumeWorkflow(f.b,f.base,approval,[],events,'2026-11-06T01:00:00Z')[0];assert.equal(state.action,'complete');assert.deepEqual(state.gaps,[]);
 const pending=[...events,{issueId:f.i.id,event:'create-intent' as const,receiptRef:'synthetic new mutation'},{issueId:f.i.id,event:'uncertain-create' as const,receiptRef:'synthetic unknown'}];
 assert.equal(resumeWorkflow(f.b,f.base,approval,[],pending,'2026-11-06T01:00:00Z')[0].action,'reconcile-before-create');
 assert.equal(resumeWorkflow(f.b,f.base,approval,[],[...pending,events[0]],'2026-11-06T01:00:00Z')[0].action,'reconcile-before-create');
 const filenames=f.i.attachments.filter(directAttachment).map(a=>a.path);assert.equal(filenames.some(n=>n===f.receipt.image.path),false,'Only the HTML container is uploaded');
});

test('reverse: a held malformed comparison does not demand renewed approval for the eligible case',t=>{
 const f=currentFixture(t,true),bad=structuredClone(f.i);bad.id='HELD-FIGMA';bad.figmaComparison={category:'layout',receipt:{policy:'figma-comparison-v1'} as FigmaComparisonReceipt};f.b.issues.push(bad);
 const review=path.join(f.base,'mixed.html');writeReview(f.b,f.base,review);const record={...f.conversation,batchDigest:snapshot(f.b,f.base).digest,decisions:[{id:f.i.id,action:'file' as const,reason:'Synthetic eligible'},{id:bad.id,action:'hold' as const,reason:'Synthetic invalid comparison'}],authorization:{...f.conversation.authorization,reviewSha256:sha256(fs.readFileSync(review))}};
 const approved=approveContent(f.b,f.base,record,review);assert.deepEqual(approved.selectedIds,[f.i.id]);
});

test('reverse: malformed Figma replay source shapes are case-local gaps',t=>{
 const f=currentFixture(t);for(const bad of [null,undefined,{},7,'synthetic-capture']){f.i.reproduction.replay!.evidenceRefs=bad as never;assert.ok(inspect(f.b,f.base)[f.i.id].length);}
});

// Reverse controls for released v1.15.1.
test('reverse 1.15.1: ConfigMap provenance is not a Figma source',t=>{
 const f=workflowFixture(t);f.i.attachments[0].sourceRefs=['ConfigMap validation capture'];f.i.reproduction.sourceRefs=['configmap synthetic test'];
 assert.deepEqual(figmaPreparationGaps(f.b,f.i),[]);
});
test('reverse 1.15.1: canonical Figma hosts cannot be hidden by URL host encoding',t=>{
 const f=workflowFixture(t);for(const host of ['www.fi%67ma.com','www.ｆｉｇｍａ.com']){f.i.expectedSourceRefs=['https://'+host+'/design/SYNTHETIC/Fixture?node-id=1-2'];assert.ok(figmaPreparationGaps(f.b,f.i).length,host);}
});
test('reverse 1.15.1: malformed comparison metadata remains case-local across JSON shapes',t=>{
 const f=currentFixture(t,true),original=structuredClone(f.i);
 const fields=[['figmaComparison'],['figmaComparison','receipt'],['figmaComparison','receipt','image'],['figmaComparison','receipt','plan'],['figmaComparison','receipt','plan','actual'],['figmaComparison','receipt','plan','expected'],['figmaComparison','receipt','review']];
 for(const keys of fields)for(const value of [null,{},[],17,true,'bad']){Object.assign(f.i,structuredClone(original));let node:any=f.i;for(const k of keys.slice(0,-1))node=node[k];node[keys.at(-1)!]=value;const report=newWorkGaps(f.b,f.base);assert.ok(report[f.i.id].length,keys.join('.'));}
 Object.assign(f.i,original);assert.deepEqual(newWorkGaps(f.b,f.base)[f.i.id],[]);
});
test('reverse 1.15.1: changed local evidence after completion never grants another create',t=>{
 const f=currentFixture(t,true),digest=snapshot(f.b,f.base).digest,approval={...f.approval,contentDigest:digest},code='MYE261105P9999';
 const proof={status:'complete',issueId:f.i.id,contentDigest:digest,reviewVersion:approval.reviewVersion,bugCode:code,textFields:'verified',attachments:'verified',remoteMutation:false};fs.writeFileSync(path.join(f.base,'done.json'),JSON.stringify(proof));
 const events=[{issueId:f.i.id,event:'created' as const,bugCode:code,receiptRef:'synthetic created'},{issueId:f.i.id,event:'complete' as const,bugCode:code,receiptRef:'done.json'}];
 assert.equal(resumeWorkflow(f.b,f.base,approval,[],events,'2026-11-06T01:00:00Z')[0].action,'complete');
 fs.appendFileSync(path.join(f.base,f.receipt.plan.actual.path),'synthetic drift');assert.throws(()=>resumeWorkflow(f.b,f.base,approval,[],events,'2026-11-06T01:00:00Z'),/Content\/attachment bytes changed/);
});

test('reverse 1.15.1: source detector separates real host or Figma labels from lookalikes',t=>{
 const f=workflowFixture(t);
 for(const ref of ['ConfigMap observation','nonfigma test','https://figma.example/design/1','https://figma.com@other.invalid/design/1','https://other.invalid/docs/figma.png']){f.i.expectedSourceRefs=[ref];assert.deepEqual(figmaPreparationGaps(f.b,f.i),[],ref);}
 for(const ref of ['Figma Agent observation','FigmaAgent observation','FigmaSpec snapshot','figma_agent observation','figma-spec snapshot','Figma規格','https://www.figma.com/design/SYNTHETIC/X?node-id=1-2','https://www.figma.com./design/SYNTHETIC/X','//www.fi%67ma.com/design/SYNTHETIC/X','capture (https://www.fi%67ma.com/design/SYNTHETIC/X?node-id=1-2)']){f.i.expectedSourceRefs=[ref];assert.ok(figmaPreparationGaps(f.b,f.i).length,ref);}
});

// Reverse checks against released v1.15.2.
test('reverse 1.15.2: source detection accepts the same absolute URL parser forms as receipts',t=>{
 const f=workflowFixture(t);
 for(const ref of ['https:'+String.fromCharCode(92,92)+'www.fi%67ma.com'+String.fromCharCode(92)+'design/SYNTHETIC/X?node-id=1-2','https://www.fi'+String.fromCharCode(9)+'gma.com/design/SYNTHETIC/X?node-id=1-2','https:www.fi%67ma.com/design/SYNTHETIC/X?node-id=1-2']){
  assert.equal(new URL(ref).hostname,'www.figma.com');for(const labelled of [ref,'capture ('+ref+')']){f.i.expectedSourceRefs=[labelled];assert.ok(figmaPreparationGaps(f.b,f.i).length,JSON.stringify(labelled));}
 }
});
test('reverse 1.15.2: hard-link file identity is equivalent without weakening duplicate detection',t=>{
 for(const embedded of [false,true]){
  const f=currentFixture(t,embedded),original=f.receipt.image.path,alias='same-file-link.png';fs.linkSync(path.join(f.base,original),path.join(f.base,alias));
  const left=fs.statSync(path.join(f.base,original),{bigint:true}),right=fs.statSync(path.join(f.base,alias),{bigint:true});assert.ok(left.ino!==0n&&left.ino===right.ino&&left.dev===right.dev);
  assert.equal(sameComparisonPath(f.base,original,alias),true);f.receipt.image.path=alias;assert.deepEqual(newWorkGaps(f.b,f.base)[f.i.id],[]);
  f.i.attachments.push({path:alias,group:'actual',role:'evidence',visuallyChecked:true,sourceRefs:['synthetic redundant hard link']});assert.ok(figmaIssueGaps(f.i,f.base).some(g=>g.includes('duplicate')));
 }
});
test('reverse 1.15.2: distinct same-byte files are not equivalent paths',t=>{
 const f=currentFixture(t),a=f.receipt.image.path,b='distinct-copy.png';fs.copyFileSync(path.join(f.base,a),path.join(f.base,b));assert.equal(sameComparisonPath(f.base,a,b),false);
 f.receipt.image.path=b;assert.ok(figmaIssueGaps(f.i,f.base).some(g=>g.includes('missing from delivery')));
});

test('reverse 1.15.2: URL parser-compatible forms preserve negative and multiline label controls',t=>{
 const f=workflowFixture(t),slash=String.fromCharCode(92),tab=String.fromCharCode(9);
 for(const ref of ['https:'+slash+slash+'other.invalid'+slash+'figma.png','https:other.invalid/figma.png','https://figma.com@other.invalid/design','https://other.invalid/path?label=FigmaAgent','https://figma.com.other.invalid/design']){f.i.expectedSourceRefs=[ref];assert.deepEqual(figmaPreparationGaps(f.b,f.i),[],ref);}
 for(const ref of ['https://other.invalid/capture'+String.fromCharCode(10)+'FigmaAgent observation','capture (https://www.fi'+tab+'gma.com/design/SYNTHETIC/X)']){f.i.expectedSourceRefs=[ref];assert.ok(figmaPreparationGaps(f.b,f.i).length,JSON.stringify(ref));}
});
