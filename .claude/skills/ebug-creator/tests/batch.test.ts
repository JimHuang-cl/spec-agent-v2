import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import vm from 'node:vm';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { type Batch, type Issue, type Decisions, sha256, snapshot, inspect, approve, approveConversation, render, validate, writeReview, checkReview } from '../scripts/batch.ts';
import { highlight } from '../scripts/highlight.ts';
import {syntheticZip} from './zip-fixture.ts';

function fixture(): {base:string;batch:Batch} {
  const base=fs.mkdtempSync(path.join(os.tmpdir(),'ebug-creator-'));
  fs.writeFileSync(path.join(base,'Actual_test.txt'),'synthetic result; not native evidence');
  const description='Build: SIMULATED-25.0.11.1007\n\nPreconditions:\nSynthetic fresh project\n\nRepro Steps:\n1. Open synthetic test\n2. Observe synthetic result\n\nResult:\nSynthetic defect\n{Actual_test.txt}\n\nExpect Result:\nSynthetic expected\n\nNote:\n<Codex Reviewed>';
  const issue:Issue={id:'DEMO-01',findingIds:['F-01'],source:'exploration',disposition:'draft',reason:'Synthetic tool test only',title:'PDR25.0.11 - [AIAgent][AIFound] Timeline: Synthetic defect',description,feature:'Timeline',fullBuild:'SIMULATED-25.0.11.1007',severity:'3 Normal',owner:'RD',problemType:'Misc.',bugSource:'QA',previousBuild:'Unknown',reproduce:{observed:1,attempts:1},target:{product:'PowerDirector',productId:'SIMULATED',project:'SIMULATED',templateId:'SIMULATED',version:'25.0.11',buildNo:'1007',trCode:'SIMULATED-NOT-A-TR'},expectedSourceRefs:['synthetic requirement'],attachments:[{path:'Actual_test.txt',group:'actual',sourceRefs:['synthetic observation']}],requiredFixturePaths:[],dedupe:{beforeDraft:['synthetic query receipt'],beforeFile:['synthetic second query receipt'],matches:[],resolution:'No synthetic match'},generatedTestCase:false,reproduction:{status:'verified',descriptionSha256:sha256(description),build:'SIMULATED-25.0.11.1007',executable:'SIMULATED-not-an-executable',sourceRefs:['synthetic replay'],stepSources:{'1':['synthetic step 1'],'2':['synthetic step 2']},preconditionSources:['synthetic start'],startingState:{kind:'fresh-project',details:'Synthetic state',evidenceRefs:['synthetic screenshot']},replay:{reproduced:true,result:'Synthetic symptom',evidenceRefs:['synthetic screenshot']},requiredFiles:[],limitations:['Synthetic fixture, no product executed']}};
  issue.pdrDiagnostics={incident:'other',replay:{startedAt:'2026-10-21T10:00:00+08:00',endedAt:'2026-10-21T10:01:00+08:00',build:issue.fullBuild,sourceRefs:['synthetic replay']},userLog:{status:'missing',reason:'Synthetic test has no PDR process or user log',sourceRefs:['synthetic fixture inventory']}};
  issue.severityAssessment = JSON.parse(fs.readFileSync(new URL('../examples/severity.sample.json', import.meta.url), 'utf8')).severityAssessment;
  issue.severityAssessment!.remote.templateId = issue.target.templateId;
  return {base,batch:{schemaVersion:1,id:'synthetic-test',creator:'SIMULATED-NOT-A-USER',creatorProvenance:'Synthetic unit test',method:'browser',maxAttachmentBytes:5242880,limitSource:'Conservative test limit',findings:[{id:'F-01',sourceRefs:['synthetic source']}],issues:[issue]}};
}
const decisions=(b:Batch,base:string):Decisions=>({schemaVersion:1,batchDigest:snapshot(b,base).digest,decisions:b.issues.map(i=>({id:i.id,action:'file',reason:''}))});
test('archived source members remain receipt-bound, ZIP bytes invalidate decisions and missing members hold',()=>run((b,base)=>{
 const i=b.issues[0],source=i.attachments[0];source.archivedIn={path:'Reference.zip',member:'Actual_test.txt'};
 fs.writeFileSync(path.join(base,'Reference.zip'),syntheticZip([['Actual_test.txt',fs.readFileSync(path.join(base,'Actual_test.txt'))]],true));
 i.attachments.push({path:'Reference.zip',group:'diagnostic',sourceRefs:['synthetic packaging']});
 assert.deepEqual(inspect(b,base)[i.id],[]);const previous=decisions(b,base);
 fs.writeFileSync(path.join(base,'Reference.zip'),syntheticZip([['other.txt',Buffer.from('wrong')]]));
 assert.ok(inspect(b,base)[i.id].some(g=>g.includes('Archived member missing/changed')));assert.throws(()=>approve(b,base,previous),/Stale/);
}));
test('recording has standalone original download, sourced time index and hash/interval gates',()=>run((b,base)=>{
 const i=b.issues[0],data=Buffer.from('synthetic recording bytes');fs.writeFileSync(path.join(base,'recording.mkv'),data);
 const recording={durationSeconds:30,sourceSha256:sha256(data),index:[{seconds:12,label:'Synthetic action',sourceRefs:['synthetic telemetry']}],limitations:['Synthetic only; browser playback not guaranteed']};
 i.attachments.push({path:'recording.mkv',group:'recording',sourceRefs:['synthetic original'],recording});
 assert.deepEqual(inspect(b,base)[i.id],[]);const page=render(b,base);assert.ok(page.includes('data-video-seconds="12"'));assert.ok(page.includes('data-video-download='));assert.equal(page.split('base64,'+data.toString('base64')).length-1,1);
 recording.index[0].seconds=31;assert.throws(()=>validate(b),/recording index invalid/);recording.index[0].seconds=12;
 const attachment=i.attachments.at(-1)!;delete attachment.recording;assert.throws(()=>validate(b),/recording metadata required/);attachment.recording=recording;
 fs.appendFileSync(path.join(base,'recording.mkv'),'changed');assert.ok(inspect(b,base)[i.id].some(g=>g.includes('Recording source hash mismatch')));
}));
test('large review media uses byte-identical portable sidecars without changing batch digest',()=>run((b,base)=>{
 const i=b.issues[0],data=Buffer.alloc(3*1024*1024,65),file='large.mkv';fs.writeFileSync(path.join(base,file),data);
 i.attachments.push({path:file,group:'recording',sourceRefs:['synthetic bytes'],recording:{durationSeconds:30,sourceSha256:sha256(data),index:[{seconds:12,label:'Synthetic',sourceRefs:['synthetic timestamp']}],limitations:['Not a native recording']}});
 const digest=snapshot(b,base).digest,output=path.join(base,'portable.html');writeReview(b,base,output);
 const assets=fs.readdirSync(path.join(base,'portable.assets')).filter(f=>f!=='manifest.json');assert.equal(assets.length,1);assert.deepEqual(fs.readFileSync(path.join(base,'portable.assets',assets[0])),data);assert.equal(checkReview(output).assets,1);
 const text=fs.readFileSync(output,'utf8');assert.ok(text.includes('portable.assets/'+sha256(data)+'.mkv'));assert.ok(text.length<data.length);assert.ok(text.includes('data-video-download'));assert.equal(snapshot(b,base).digest,digest);
 assert.throws(()=>writeReview(b,base,output),/already exists/);
}));
test('moved review validates without sources and rejects changed/missing assets or HTML',()=>run((b,base)=>{
 const bytes=Buffer.alloc(3*1024*1024,66);fs.writeFileSync(path.join(base,'large'),bytes);b.issues[0].attachments.push({path:'large',group:'diagnostic',sourceRefs:['synthetic source']});
 const original=path.join(base,'move.html');writeReview(b,base,original);const moved=path.join(base,'new-parent');fs.mkdirSync(moved);fs.renameSync(original,path.join(moved,'move.html'));fs.renameSync(path.join(base,'move.assets'),path.join(moved,'move.assets'));fs.unlinkSync(path.join(base,'large'));fs.unlinkSync(path.join(base,'Actual_test.txt'));
 const output=path.join(moved,'move.html');assert.equal(checkReview(output).assets,1);
 const asset=path.join(moved,'move.assets',sha256(bytes));fs.writeFileSync(asset,Buffer.from('changed'));assert.throws(()=>checkReview(output),/integrity mismatch/);fs.writeFileSync(asset,bytes);
 fs.appendFileSync(output,'changed');assert.throws(()=>checkReview(output),/HTML integrity/);fs.writeFileSync(output,fs.readFileSync(output).subarray(0,-7));assert.equal(checkReview(output).assets,1);
 fs.unlinkSync(asset);assert.throws(()=>checkReview(output),/ENOENT/);
}));
test('small ZIP downloads also use portable file assets rather than data URLs',()=>run((b,base)=>{
 const bytes=syntheticZip([['note.txt',Buffer.from('synthetic')]]);fs.writeFileSync(path.join(base,'Reference.zip'),bytes);b.issues[0].attachments.push({path:'Reference.zip',group:'diagnostic',sourceRefs:['synthetic']});
 const output=path.join(base,'small.html');writeReview(b,base,output);assert.equal(checkReview(output).assets,1);const html=fs.readFileSync(output,'utf8');assert.ok(html.includes('small.assets/'+sha256(bytes)+'.zip'));assert.ok(!html.includes('base64,'+bytes.toString('base64')));
}));
function run(fn:(b:Batch,base:string)=>void):void {const {base,batch}=fixture();try{fn(batch,base)}finally{fs.rmSync(base,{recursive:true,force:true})}}

test('review prioritizes sourced summary and blockers without changing exact text or digest',()=>run((b,base)=>{
  const i=b.issues[0];i.description=i.description.replace('Synthetic defect','Synthetic defect\n摘要：初始強度顯示 0').replace('Synthetic expected','Synthetic expected\n摘要：應顯示 50%');
  const before=JSON.stringify(b),digest=snapshot(b,base).digest,page=render(b,base);
  assert.ok(page.includes('<h2>初始強度顯示 0</h2>'));
  assert.ok(page.includes('<dd>應顯示 50%</dd>'));
  assert.ok(page.indexOf('Description replay hash mismatch')<page.indexOf('正式發單文字（將原樣貼入 eBug）'));
  assert.match(page,/<details class="exact-text"><summary>正式發單文字/);
  assert.ok(page.includes(i.description.replace('<Codex Reviewed>','&lt;Codex Reviewed&gt;')));
  assert.equal(JSON.stringify(b),before);assert.equal(snapshot(b,base).digest,digest);
}));

test('review separates assessed grade, remote mapping and default hold while escaping summaries',()=>run((b,base)=>{
  const i=b.issues[0];i.description=i.description.replace('Synthetic defect','<img src=x onerror=alert(1)>');
  const page=render(b,base);
  assert.ok(page.includes('&lt;img src=x onerror=alert(1)&gt;'));
  assert.ok(!page.includes('<h2><img'));
  assert.ok(page.includes('Severity 判級'));assert.ok(page.includes('判級理由：'));
  assert.ok(page.includes('核准狀態：以對話紀錄為準'));assert.ok(!page.includes('select data-id'));
  assert.ok(page.includes('Spec｜預期依據'));assert.ok(page.includes('Actual｜實際畫面'));assert.ok(page.includes('Highlight｜差異標示'));
  assert.ok(page.includes('object-fit:contain'));assert.ok(page.includes('zoom.showModal()'));
}));

test('eligible exact receipt can produce a bound handoff without authorizing publication',()=>run((b,base)=>{assert.deepEqual(inspect(b,base,true)['DEMO-01'],[]);assert.deepEqual(approve(b,base,decisions(b,base)).selectedIds,['DEMO-01'])}));

test('spec annotations preserve and bind original, require visual review and invalidate decisions',()=>run((b,base)=>{
  const i=b.issues[0],prior=decisions(b,base);
  fs.writeFileSync(path.join(base,'Spec.png'),Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aS1cAAAAASUVORK5CYII=','base64'));
  fs.copyFileSync(path.join(base,'Spec.png'),path.join(base,'Marked.png'));
  const hash=sha256(fs.readFileSync(path.join(base,'Spec.png')));
  i.attachments.push({path:'Spec.png',group:'spec',sourceRefs:['synthetic spec']},{path:'Marked.png',group:'spec',sourceRefs:['synthetic spec'],specAnnotation:{originalPath:'Spec.png',originalSha256:hash,requirementIds:['REQ-TEST'],caption:'Synthetic region only'}});
  assert.ok(inspect(b,base)[i.id].some(g=>g.includes('not visually checked/spec')));
  i.attachments.at(-1)!.visuallyChecked=true;
  assert.deepEqual(inspect(b,base)[i.id],[]);
  assert.throws(()=>approve(b,base,prior),/Stale/);
  const page=render(b,base);
  assert.ok(page.indexOf('Spec 標示圖 · REQ-TEST')<page.indexOf('查看 Spec 完整原圖'));
  assert.ok(page.includes('download="Spec.png"'));assert.ok(page.includes('download="Marked.png"'));
  assert.equal(sha256(fs.readFileSync(path.join(base,'Spec.png'))),hash);
  fs.unlinkSync(path.join(base,'Marked.png'));
  assert.ok(!render(b,base).includes('<summary>查看 Spec 完整原圖</summary>'),'missing derivative must leave source expanded');
  fs.appendFileSync(path.join(base,'Spec.png'),'changed');
  assert.ok(inspect(b,base)[i.id].some(g=>g.includes('original hash mismatch')));
  i.attachments=i.attachments.filter(f=>f.path!=='Spec.png');
  assert.ok(inspect(b,base)[i.id].some(g=>g.includes('original not attached')));
}));

test('malformed Spec annotation metadata is rejected with a clear validation error',()=>run((b)=>{
  Object.assign(b.issues[0].attachments[0],{specAnnotation:{caption:'Missing required provenance'}});
  assert.throws(()=>validate(b),/invalid Spec annotation provenance/);
}));

test('review never presents expected-only text as actual and keeps inline Result text intact',()=>run((b,base)=>{
  b.issues[0].description='Build: synthetic\n\nExpect Result:\n摘要：應顯示50%\n\nNote:\n<Codex Reviewed>';
  const page=render(b,base);
  assert.ok(!page.includes('<h2>應顯示50%</h2>'));
  assert.ok(page.includes('<dt>實際結果</dt><dd>請展開正式全文核對</dd>'));
  assert.ok(page.includes('<dt>預期結果</dt><dd>應顯示50%</dd>'));
}));
test('attachment change or target change invalidates an existing decision',()=>run((b,base)=>{const d=decisions(b,base);fs.appendFileSync(path.join(base,'Actual_test.txt'),' changed');assert.throws(()=>approve(b,base,d),/Stale/);const d2=decisions(b,base);b.issues[0].target.templateId='different';assert.throws(()=>approve(b,base,d2),/Stale/)}));
test('Description newline changes invalidate native replay binding even with fresh approval',()=>run((b,base)=>{b.issues[0].description=b.issues[0].description.replaceAll('\n','\r\n');assert.throws(()=>approve(b,base,decisions(b,base)),/Description replay hash mismatch/)}));
test('missing fixture, replay evidence or before-file dedupe prevents selection but permits review',()=>run((b,base)=>{b.issues[0].requiredFixturePaths=['missing.pds'];b.issues[0].reproduction.status='blocked';b.issues[0].dedupe.beforeFile=[];const h=render(b,base);assert.ok(h.includes('missing.pds'));assert.throws(()=>approve(b,base,decisions(b,base)),/held/)}));
test('saved project requires opened attachment copy and bound bytes',()=>run((b,base)=>{const i=b.issues[0];fs.writeFileSync(path.join(base,'start.pds'),'synthetic project');i.attachments.push({path:'start.pds',group:'fixture',sourceRefs:['synthetic']});i.requiredFixturePaths=['start.pds'];i.reproduction.requiredFiles=[{path:'start.pds',sha256:sha256('synthetic project')}];i.reproduction.startingState={kind:'saved-project',details:'Synthetic saved project',evidenceRefs:['synthetic'],projectFile:'start.pds',nativeOpenVerified:false};assert.throws(()=>approve(b,base,decisions(b,base)),/natively verified/);i.reproduction.startingState.nativeOpenVerified=true;assert.equal(approve(b,base,decisions(b,base)).selectedIds.length,1);fs.writeFileSync(path.join(base,'start.pds'),'changed');assert.throws(()=>approve(b,base,decisions(b,base)),/Starting attachment missing\/changed/)}));
test('findings cannot disappear; splits and merges preserve source mappings',()=>run((b)=>{b.findings.push({id:'F-02',sourceRefs:['synthetic']});assert.throws(()=>validate(b),/Unaccounted/);b.issues[0].findingIds.push('F-02');validate(b)}));
test('non-bug and withdrawn remain reviewable but cannot be filed',()=>run((b,base)=>{b.issues[0].disposition='withdrawn';assert.ok(render(b,base).includes('withdrawn'));assert.throws(()=>approve(b,base,decisions(b,base)),/Disposition/);const d=decisions(b,base);d.decisions[0].action='hold';assert.equal(approve(b,base,d).held.length,1)}));
test('spec sources require three evidence groups and reviewed highlight',()=>run((b,base)=>{const i=b.issues[0];i.source='spec';i.title=i.title.replace('[AIFound] ','');assert.ok(inspect(b,base)[i.id].includes('Missing evidence group: spec'));i.attachments.push({path:'Actual_test.txt-copy',group:'highlight',sourceRefs:['synthetic']});fs.copyFileSync(path.join(base,'Actual_test.txt'),path.join(base,'Actual_test.txt-copy'));assert.ok(inspect(b,base)[i.id].some(g=>g.includes('not visually checked')))}));
test('RD original bypasses QA replay, preserves exact bytes and accepts no attachments',()=>run((b,base)=>{const i=b.issues[0];i.source='rd-pm';i.title='PowerDirector 25.0.11 - [AIAgent][RD Filed] Timeline: Original issue';i.rdOriginalPath='original.txt';i.description='原文\r\nNo rewrite.\r\n';fs.writeFileSync(path.join(base,'original.txt'),i.description);i.attachments=[];i.reproduction.status='not-applicable';assert.deepEqual(inspect(b,base,true)[i.id],[]);assert.equal(approve(b,base,decisions(b,base)).selectedIds.length,1);i.description+='extra';assert.throws(()=>approve(b,base,decisions(b,base)),/RD original bytes differ/)}));
test('all decisions are unique, bound and exhaustive',()=>run((b,base)=>{const d=decisions(b,base);d.decisions=[];assert.throws(()=>approve(b,base,d),/each issue/)}));
test('untrusted text cannot break out of HTML pre or script',()=>run((b,base)=>{b.issues[0].description+='\n</pre><script>alert(1)</script>';b.creator='</script><script>alert(2)</script>';const h=render(b,base);assert.ok(h.includes('&lt;/pre&gt;&lt;script&gt;'));assert.ok(!h.includes('<script>alert(1)'));assert.ok(!h.includes('<script>alert(2)'))}));
test('per-file limit does not reject combined bytes under each file limit',()=>run((b,base)=>{fs.writeFileSync(path.join(base,'second.txt'),'x'.repeat(100));b.maxAttachmentBytes=100;b.issues[0].attachments.push({path:'second.txt',group:'diagnostic',sourceRefs:['synthetic']});assert.equal(inspect(b,base,true)['DEMO-01'].length,0);b.maxAttachmentBytes=99;assert.throws(()=>approve(b,base,decisions(b,base)),/per-file/)}));
test('highlight creates PNG copy, refuses overwrite and rejects out-of-image box',()=>run((_b,base)=>{
  // Construct a simple non-interlaced PNG fixture. Decoder does not rely on CRCs.
  const chunk=(kind:string,data:Buffer)=>{const size=Buffer.alloc(4);size.writeUInt32BE(data.length);return Buffer.concat([size,Buffer.from(kind),data,Buffer.alloc(4)])};
  const header=Buffer.alloc(13);header.writeUInt32BE(24,0);header.writeUInt32BE(24,4);header[8]=8;header[9]=6;
  const raw=Buffer.alloc(24*(1+24*4),255);for(let y=0;y<24;y++)raw[y*(1+24*4)]=0;
  const source=path.join(base,'source.png'),target=path.join(base,'Highlight.png');fs.writeFileSync(source,Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',header),chunk('IDAT',zlib.deflateSync(raw)),chunk('IEND',Buffer.alloc(0))]));
  const original=sha256(fs.readFileSync(source));highlight(source,target,[{x:2,y:2,width:10,height:10}]);assert.equal(sha256(fs.readFileSync(source)),original);assert.notEqual(sha256(fs.readFileSync(target)),original);assert.throws(()=>highlight(source,target,[{x:2,y:2,width:10,height:10}]),/already exists/);assert.throws(()=>highlight(source,path.join(base,'bad.png'),[{x:20,y:2,width:10,height:10}]),/within/);
}));

test('AIAgent is required exactly once at the product/version prefix',()=>run((b)=>{
  const i=b.issues[0], valid=i.title;
  for(const title of [valid.replace('[AIAgent]',''),valid+' [AIAgent]',valid.replace('[AIAgent][AIFound]','[AIFound][AIAgent]'),valid.replace('[AIAgent][AIFound]','[AIFound]')+' [AIAgent]', '[AIAgent] '+valid.replace('[AIAgent]','')]) {
    i.title=title;assert.throws(()=>validate(b),/AIAgent/);
  }
  i.title=valid;validate(b);
}));
test('all current source profiles use AIAgent and only exploration retains AIFound',()=>run((b)=>{
  const i=b.issues[0];
  for(const product of ['PowerDirector','MyEdit']) for(const source of ['spec','regression','ad-hoc','exploration','rd-pm'] as const) {
    i.source=source;i.target.product=product;i.rdOriginalPath=source==='rd-pm'?'original.txt':undefined;
    const name=product==='PowerDirector'&&source!=='rd-pm'?'PDR25.0.11':`${product} 25.0.11`;
    const tag=source==='exploration'?'[AIFound]':source==='rd-pm'?'[RD Filed]':'';
    i.title=`${name} - [AIAgent]${tag} Timeline: Synthetic defect`;validate(b);
    if(source!=='exploration'){i.title=`${name} - [AIAgent][AIFound]${tag} Timeline: Synthetic defect`;assert.throws(()=>validate(b),/AIFound/)}
  }
}));
test('exploration rejects duplicate AIFound and Qt follows the agent tags',()=>run((b)=>{
  const i=b.issues[0];i.target.project='Synthetic Qt project';i.target.qt=false;i.title='PDR25.0.11 - [AIAgent][AIFound][Qt][UI] Timeline: Synthetic defect';validate(b);
  i.title=i.title.replace('[AIFound]','[AIFound][AIFound]');assert.throws(()=>validate(b),/AIFound/);
}));
test('title-only updates invalidate approval but can reuse matching replay evidence',()=>run((b,base)=>{
  const d=decisions(b,base);b.issues[0].title+=' updated';assert.throws(()=>approve(b,base,d),/Stale/);
  assert.equal(approve(b,base,decisions(b,base)).selectedIds.length,1);
}));
test('historical non-draft rows are not migrated by the new title gate',()=>run((b)=>{
  b.issues[0].disposition='known';b.issues[0].knownBugCode='SYNTHETIC-KNOWN';b.issues[0].title=b.issues[0].title.replace('[AIAgent]','');validate(b);
}));

test('severity gaps stay reviewable, block filing and do not upgrade evidence on submit',()=>run((b,base)=>{
  b.issues[0].severityAssessment!.evidence.status='insufficient';b.issues[0].severityAssessment!.evidence.limitations=['Missing impact observations'];
  assert.ok(render(b,base).includes('Severity evidence insufficient'));assert.throws(()=>approve(b,base,decisions(b,base)),/Severity evidence insufficient/);
}));
test('legacy draft assessment is optional on read but required for new publication',()=>run((b,base)=>{
  delete b.issues[0].severityAssessment;assert.ok(render(b,base).includes('Severity policy missing'));assert.throws(()=>approve(b,base,decisions(b,base)),/Severity/);
}));
test('bulk remote severity edits cannot silently change the assessed grade',()=>run((b,base)=>{
  const d=decisions(b,base);b.issues[0].severity='2 Major';assert.throws(()=>approve(b,base,d),/Stale/);assert.throws(()=>approve(b,base,decisions(b,base)),/reviewed remote mapping/);
}));
test('assessment edits invalidate approval even when remote label stays unchanged',()=>run((b,base)=>{
  const d=decisions(b,base);b.issues[0].severityAssessment!.rationale+=' Updated impact rationale';assert.throws(()=>approve(b,base,d),/Stale/);assert.equal(approve(b,base,decisions(b,base)).selectedIds.length,1);
}));

test('RD batch matches direct-transfer semantics without fabricated QA N/M',()=>run((b,base)=>{
  const i=b.issues[0];i.source='rd-pm';i.title='PowerDirector 25.0.11 - [AIAgent][RD Filed] Feature: Original transfer';i.description='RD original {name} and {"color":"red"} and {unavailable.png}';i.attachments=[];i.rdOriginalPath='rd-original.txt';fs.writeFileSync(path.join(base,i.rdOriginalPath),i.description);i.reproduction.status='not-applicable';delete i.reproduce;
  assert.deepEqual(inspect(b,base,true)[i.id],[]);assert.equal(approve(b,base,decisions(b,base)).selectedIds.length,1);
  i.reproduce={observed:1,attempts:0};assert.ok(inspect(b,base,true)[i.id].some(g=>g.includes('N/M')));
}));

test('Master routing blocks SubSR target and changes invalidate reviewed batch digest',()=>run((b,base)=>{
 const i=b.issues[0];i.masterRouting={sourceSR:'SYNTHETIC-SUB',sourceTR:'SYNTHETIC-SUB-TR',masterSR:'SYNTHETIC-MASTER',masterTR:i.target.trCode,sourceVersion:i.target.version,masterVersion:i.target.version,sourceBuild:i.target.buildNo,masterBuild:i.target.buildNo,familyVerified:true,observedRefs:['synthetic family']};
 const d=decisions(b,base);assert.deepEqual(inspect(b,base,true)[i.id],[]);i.target.trCode=i.masterRouting.sourceTR;assert.throws(()=>approve(b,base,d),/Stale/);assert.ok(inspect(b,base,true)[i.id].some(g=>g.includes('MasterSR TR')));
}));

test('guide and original remain separately hash-bound, and guide preview precedes original',()=>run((b,base)=>{
 const i=b.issues[0];fs.writeFileSync(path.join(base,'original.mkv'),'synthetic original');fs.writeFileSync(path.join(base,'guide.mp4'),'synthetic guide');
 const recording=(file:string)=>({durationSeconds:20,sourceSha256:sha256(fs.readFileSync(path.join(base,file))),index:[{seconds:0,label:'Step 1',sourceRefs:['synthetic']}],limitations:['synthetic bytes, not real media']});
 i.attachments.push({path:'original.mkv',group:'recording',sourceRefs:['synthetic'],recording:recording('original.mkv')},{path:'guide.mp4',group:'recording',sourceRefs:['synthetic'],recording:recording('guide.mp4'),guide:{source:'original.mkv',sourceSha256:sha256('synthetic original'),durationSeconds:20,segments:[{start:0,end:20,speed:1,kind:'operation',label:'Step 1',sourceRefs:['synthetic']}]}});
 const derivative=i.attachments.find(a=>a.guide)!;derivative.recording!.index[0].seconds=5;assert.throws(()=>validate(b),/chapter index/);derivative.recording!.index[0].seconds=0;const page=render(b,base);assert.ok(page.indexOf('操作導覽版｜')<page.indexOf('重現影片｜原始檔'));assert.deepEqual(inspect(b,base,true)[i.id],[]);fs.writeFileSync(path.join(base,'original.mkv'),'changed');assert.ok(inspect(b,base,true)[i.id].some(g=>g.includes('Guide original hash mismatch')));i.attachments=i.attachments.filter(a=>a.path!=='original.mkv');assert.throws(()=>validate(b),/separately retained original/);
}));

test('declared SubSR without routing receipt holds and known rows are not gap-filter candidates',()=>run((b,base)=>{
 const i=b.issues[0];i.sourceRelease={kind:'subsr',srCode:'SYNTHETIC-SUB',trCode:'SUB-TR',version:i.target.version,buildNo:i.target.buildNo};assert.ok(inspect(b,base,true)[i.id].some(g=>g.includes('requires verified MasterSR')));delete i.sourceRelease;i.disposition='known';i.knownBugCode='SYNTHETIC-KNOWN';const page=render(b,base);assert.ok(page.includes('data-gap="false"'));assert.ok(page.includes('此問題已登錄'));
}));

test('gap filter includes blocked holds and the header reports holds without granting eligibility',()=>run((b,base)=>{
 const i=b.issues[0];i.disposition='hold';i.reason='Synthetic pending evidence';
 const page=render(b,base),tag=page.match(/<article\b[^>]*>/)![0];
 assert.ok(tag.includes('data-gap="true"'));
 assert.ok(tag.includes('data-eligible="false"'));
 assert.ok(page.includes('<b>1</b>暫緩'));
 const record=decisions(b,base);assert.throws(()=>approve(b,base,record),/held/);
 i.disposition='known';i.knownBugCode='SYNTHETIC-KNOWN';assert.ok(render(b,base).match(/<article\b[^>]*>/)![0].includes('data-gap="false"'));
 i.disposition='withdrawn';assert.ok(render(b,base).match(/<article\b[^>]*>/)![0].includes('data-gap="false"'));
}));

test('read-only review retains viewing controls and filters without decision/edit paths',()=>run((b,base)=>{
 const page=render(b,base),script=page.match(/<script>([\s\S]*)<\/script>/)![1];new vm.Script(script);
 assert.doesNotMatch(page,/<input\b|<textarea\b|data-reason|data-decision-label|id="(?:export|restore|eligible|hold|revision-tools|creator-confirm)"|review-decisions.json|batch-revised.json|draftBatch/);
 assert.doesNotMatch(script,/new Blob\(\[JSON\.stringify|application\/json/); // No decision export; media Blob is byte-verified playback only.
 assert.ok(page.includes('data-zoom'));assert.ok(script.includes('[data-video-target]'));assert.ok(page.includes('id="filter"'));assert.ok(page.includes('唯讀審核頁'));
 const filter={value:'ready',onchange:undefined as undefined|(()=>void)};const cards=[{dataset:{gap:'false',disposition:'draft',eligible:'true'},hidden:false},{dataset:{gap:'true',disposition:'draft',eligible:'false'},hidden:false},{dataset:{gap:'false',disposition:'known',eligible:'true'},hidden:false}];
 const end=script.indexOf("document.querySelectorAll('[data-video-download]')");vm.runInNewContext(script.slice(0,end),{document:{getElementById:()=>filter,querySelectorAll:()=>cards}});filter.onchange!();assert.deepEqual(cards.map(c=>c.hidden),[false,true,true]);filter.value='gap';filter.onchange!();assert.deepEqual(cards.map(c=>c.hidden),[true,false,true]);filter.value='known';filter.onchange!();assert.deepEqual(cards.map(c=>c.hidden),[true,true,false]);filter.value='all';filter.onchange!();assert.ok(cards.every(c=>!c.hidden));
}));
test('conversation approval binds human reference, account, review bytes and unchanged filing gates',()=>run((b,base)=>{
 const review=path.join(base,'review.html');writeReview(b,base,review);const record={...decisions(b,base),authorization:{source:'conversation' as const,userMessageRef:'synthetic-human-message',userMessage:'Approve DEMO-01 with shown account and method',reviewSha256:sha256(fs.readFileSync(review)),creator:b.creator,method:b.method}};
 assert.throws(()=>approveConversation(b,base,record,review),/New QA approval requires/);
 assert.throws(()=>approveConversation(b,base,{...record,authorization:{...record.authorization,userMessageRef:''}},review),/human conversation/);
 assert.throws(()=>approveConversation(b,base,{...record,authorization:{...record.authorization,creator:'OTHER'}},review),/account\/method/);
 fs.appendFileSync(review,'changed');assert.throws(()=>approveConversation(b,base,record,review),/HTML changed/);
 writeReview(b,base,path.join(base,'second.html'));b.issues[0].description+='changed';assert.throws(()=>approveConversation(b,base,record,path.join(base,'second.html')),/current batch/);
}));

 test('PDR diagnostic check participates in filing gate and digest without rewriting Description',()=>run((b,base)=>{
 const i=b.issues[0],original=i.description;const initial=snapshot(b,base).digest;
 assert.deepEqual(inspect(b,base,true)[i.id],[]);
 i.pdrDiagnostics!.userLog.reason='Updated synthetic missing-log search outcome';assert.notEqual(snapshot(b,base).digest,initial);
 assert.ok(render(b,base).includes('Updated synthetic missing-log search outcome'));assert.equal(i.description,original);
 delete i.pdrDiagnostics;assert.throws(()=>approve(b,base,decisions(b,base)),/PDR diagnostics not checked/);
}));

test('legacy conversation CLI refuses fresh QA authority and cannot bypass evidence gaps',()=>run((b,base)=>{
 const review=path.join(base,'conversation.html'),bf=path.join(base,'batch.json'),af=path.join(base,'authorization.json'),out=path.join(base,'approved.json');
 const config=()=>({...decisions(b,base),reviewPath:'conversation.html',authorization:{source:'conversation',userMessageRef:'synthetic-direct-message',userMessage:'Approve DEMO-01 using displayed Creator/method',reviewSha256:sha256(fs.readFileSync(review)),creator:b.creator,method:b.method}});
 writeReview(b,base,review);fs.writeFileSync(bf,JSON.stringify(b));fs.writeFileSync(af,JSON.stringify(config()));
 const call=()=>spawnSync(process.execPath,['--import',import.meta.resolve('tsx'),fileURLToPath(new URL('../scripts/batch.ts',import.meta.url)),'apply-conversation',bf,af,out],{encoding:'utf8'});
 const good=call();assert.notEqual(good.status,0);assert.match(good.stderr,/New QA approval requires/);assert.equal(fs.existsSync(out),false);
 b.issues[0].dedupe.beforeFile=[];fs.unlinkSync(review);writeReview(b,base,review);fs.writeFileSync(bf,JSON.stringify(b));fs.writeFileSync(af,JSON.stringify(config()));assert.notEqual(call().status,0);assert.equal(fs.existsSync(out),false);
}));

test('conversation handoff rejects digest-only counterfeit HTML and altered sidecar bytes',()=>run((b,base)=>{
 const review=path.join(base,'bound.html');const record=()=>({...decisions(b,base),authorization:{source:'conversation' as const,userMessageRef:'synthetic-human',userMessage:'Approve DEMO-01 using reviewed scope',reviewSha256:sha256(fs.readFileSync(review)),creator:b.creator,method:b.method}});
 fs.writeFileSync(review,'<script>const digest='+JSON.stringify(snapshot(b,base).digest)+';</script><p>Different issue text</p>');assert.throws(()=>approveConversation(b,base,record(),review),/canonical read-only review/);fs.unlinkSync(review);
 const file=path.join(base,'large.dat');fs.writeFileSync(file,Buffer.alloc(2*1024*1024+1));b.issues[0].attachments.push({path:'large.dat',group:'diagnostic',sourceRefs:['synthetic']});writeReview(b,base,review);assert.throws(()=>approveConversation(b,base,record(),review),/New QA approval requires/);
 const folder=review.replace('.html','.assets'),asset=fs.readdirSync(folder).find(n=>n!=='manifest.json')!;fs.writeFileSync(path.join(folder,asset),'corrupt');assert.throws(()=>approveConversation(b,base,record(),review),/asset integrity/);
}));


test('self-consistent fault-injection HTML cannot become a canonical review or conversation handoff',()=>run((b,base)=>{
 const data=Buffer.from('synthetic fault-scope video bytes');fs.writeFileSync(path.join(base,'scope.mp4'),data);b.issues[0].attachments.push({path:'scope.mp4',group:'recording',sourceRefs:['synthetic'],recording:{durationSeconds:10,sourceSha256:sha256(data),index:[{seconds:0,label:'Synthetic',sourceRefs:['synthetic']}],limitations:['Synthetic only']}});
 const review=path.join(base,'review.html');writeReview(b,base,review);
 const record=()=>({...decisions(b,base),reviewPath:'review.html',authorization:{source:'conversation' as const,userMessageRef:'synthetic-human',userMessage:'Synthetic positive-control approval',reviewSha256:sha256(fs.readFileSync(review)),creator:b.creator,method:b.method}});
 assert.throws(()=>approveConversation(b,base,record(),review),/New QA approval requires/);
 const injected=fs.readFileSync(review,'utf8').replace('<header>','<header><aside>FAULT INJECTION ONLY</aside><script>window.syntheticFault=true;</script>');fs.writeFileSync(review,injected);
 const mf=path.join(base,'review.assets/manifest.json'),manifest=JSON.parse(fs.readFileSync(mf,'utf8'));manifest.htmlSha256=sha256(injected);fs.writeFileSync(mf,JSON.stringify(manifest));
 assert.equal(checkReview(review).assets,1); // Byte consistency alone never proves formal role or authority.
 assert.throws(()=>approveConversation(b,base,record(),review),/canonical read-only review/);
 const batch=path.join(base,'batch.json'),authorization=path.join(base,'authorization.json'),output=path.join(base,'must-not-exist.json');fs.writeFileSync(batch,JSON.stringify(b));fs.writeFileSync(authorization,JSON.stringify(record()));
 const result=spawnSync(process.execPath,['--import',import.meta.resolve('tsx'),fileURLToPath(new URL('../scripts/batch.ts',import.meta.url)),'apply-conversation',batch,authorization,output],{encoding:'utf8'});assert.notEqual(result.status,0);assert.match(result.stderr,/canonical read-only review/);assert.equal(fs.existsSync(output),false);
}));


test('review-v1 is visible read-only and metadata edits invalidate the approval digest',()=>run((b,base)=>{
 const c=JSON.parse(fs.readFileSync(new URL('../examples/human-delivery.sample.json',import.meta.url),'utf8')).filingChecks;
 const i=b.issues[0];i.filingPolicy='review-v1';i.filingChecks=c;
 const original=snapshot(b,base).digest;const h=render(b,base);assert.ok(h.includes('發單前檢查'));assert.ok(h.includes('合成範例，未執行 PDR'));assert.doesNotMatch(h,/<(?:input|textarea)\b/);
 c.minimal.reason+=' changed';assert.notEqual(snapshot(b,base).digest,original);
 assert.throws(()=>approve(b,base,{schemaVersion:1,batchDigest:original,decisions:[{id:i.id,action:'file',reason:''}]}),/digest|changed|mismatch/i);
}));
