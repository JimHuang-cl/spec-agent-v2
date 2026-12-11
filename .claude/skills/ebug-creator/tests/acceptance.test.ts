import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { recordRdTransfer } from '../scripts/record-rd-transfer.ts';
import { transferGaps, originalSection } from '../scripts/check-transfer.ts';

const root=path.resolve(fileURLToPath(new URL('..',import.meta.url)));
function call(script:string,c:unknown){return spawnSync(process.execPath,['--import',import.meta.resolve('tsx'),path.join(root,'scripts',script+'.ts'),'--config-json',JSON.stringify(c)],{encoding:'utf8'})}
function temp(t:{after:(fn:()=>void)=>void}){const dir=fs.mkdtempSync(path.join(os.tmpdir(),'ebug-acceptance-'));t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));return dir}
const target={product:'PowerDirector',productId:'4',project:'Synthetic',templateId:'SYNTHETIC',version:'25.0.11',buildNo:'1007',releaseLabel:'Synthetic'};
test('partial publication updates retain actual IF3 URL, identity, timestamp and observed flags',t=>{
  const outputDir=temp(t),file=path.join(outputDir,'manifest.json');
  const previous={bugCode:'VDE261021P0001',bugUrl:'https://ecl.cyberlink.com/IF3/ebug/observed/VDE261021P0001',publishedAt:'2026-10-21 observed time',publishedBy:'SYNTHETIC',status:'readback-complete',priorityRD:'Observed priority',fixVerifications:[{id:'immutable'}],publishVerification:{detailPageOpened:true,bugCodeVisible:true,statusActionsVisible:['Observed action'],uploadFileSectionVisible:true,allExpectedAttachmentsVisible:true,statusLog:'Observed log',workflowState:'Observed state'}};
  fs.writeFileSync(file,JSON.stringify({ebugTarget:target,featureName:'Feature',shortDescription:'PDR25.0.11 - [AIAgent] Feature: Synthetic issue',ebug:previous}));
  let result=call('record-published-ebug',{outputDir,bugCode:previous.bugCode,severity:'3 Normal'});assert.equal(result.status,0,result.stderr);
  let saved=JSON.parse(fs.readFileSync(file,'utf8'));for(const key of ['bugUrl','publishedAt','publishedBy','status','priorityRD','fixVerifications','publishVerification'] as const)assert.deepEqual(saved.ebug[key],previous[key],key);assert.equal(saved.ebugTarget.releaseLabel,'Synthetic');
  const before=fs.readFileSync(file);result=call('record-published-ebug',{outputDir,bugCode:'VDE261021P0002',severity:'3 Normal',bugUrl:'https://ecl.cyberlink.com/other'});assert.notEqual(result.status,0);assert.deepEqual(fs.readFileSync(file),before);
  result=call('record-published-ebug',{outputDir,bugCode:previous.bugCode,severity:'3 Normal',publishVerification:{detailPageOpened:false,statusActionsVisible:[]}});assert.equal(result.status,0,result.stderr);saved=JSON.parse(fs.readFileSync(file,'utf8'));assert.equal(saved.ebug.publishVerification.detailPageOpened,false);assert.deepEqual(saved.ebug.publishVerification.statusActionsVisible,[]);assert.equal(saved.ebug.publishVerification.workflowState,'Observed state');
});
test('new publication records require actual URLs instead of inventing legacy routes',t=>{
  const outputDir=temp(t),file=path.join(outputDir,'manifest.json');fs.writeFileSync(file,JSON.stringify({ebugTarget:target,featureName:'Feature',shortDescription:'PDR25.0.11 - [AIAgent] Feature: Synthetic issue'}));const before=fs.readFileSync(file);
  const result=call('record-published-ebug',{outputDir,bugCode:'VDE261021P0001',severity:'3 Normal'});assert.notEqual(result.status,0);assert.deepEqual(fs.readFileSync(file),before);
});
test('missing release label is explicit and actual remote option values survive ordinary recording',t=>{
  const outputDir=temp(t),file=path.join(outputDir,'manifest.json');const {releaseLabel:_,...withoutRelease}=target;
  fs.writeFileSync(file,JSON.stringify({ebugTarget:withoutRelease,featureName:'Feature',shortDescription:'PDR25.0.11 - [AIAgent] Feature: Synthetic issue'}));
  const remoteSeverity={field:'Severity(QA)',value:'OBSERVED-OPTION-17',label:'3 Normal',templateId:'SYNTHETIC',refs:['Synthetic readback']};
  const result=call('record-published-ebug',{outputDir,bugCode:'VDE261021P0001',bugUrl:'https://ecl.cyberlink.com/IF3/ebug/observed/VDE261021P0001',severity:'3 Normal',remoteSeverity});assert.equal(result.status,0,result.stderr);
  const saved=JSON.parse(fs.readFileSync(file,'utf8'));assert.equal(saved.ebugTarget.releaseLabel,'Not captured');assert.deepEqual(saved.ebug.remoteSeverityReadback,remoteSeverity);assert.ok(saved.ebug.severityMappingDiscrepancies.length>0);
});
function materials(base:string){
  const chunk=(name:string,data:Buffer)=>{const size=Buffer.alloc(4);size.writeUInt32BE(data.length);return Buffer.concat([size,Buffer.from(name),data,Buffer.alloc(4)])};
  const header=Buffer.alloc(13);header.writeUInt32BE(128,0);header.writeUInt32BE(128,4);header[8]=8;header[9]=6;const raw=Buffer.alloc(128*(1+128*4),255);for(let n=0;n<128;n++)raw[n*(1+128*4)]=0;
  const image=path.join(base,'actual.png');fs.writeFileSync(image,Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',header),chunk('IDAT',zlib.deflateSync(raw)),chunk('IEND',Buffer.alloc(0))]));
  return {outputDir:path.join(base,'prepared'),ebugTarget:target,featureName:'Feature',source:'spec',shortDescription:'PDR25.0.11 - [AIAgent] Feature: Synthetic issue',description:'\r\nExact Description with final blank line\r\n\r\n',actual:[{path:image,filename:'Actual_test.png',boxes:[{x:10,y:10,width:20,height:20}]}],spec:[{text:'  Exact spec quote\r\n',filename:'Spec_test.txt'}],fixture:[{path:image,filename:'Fixture_test.png'}]};
}
test('attachment collisions are rejected before output or cleanup, including case/sanitization collisions',t=>{
  for(const kind of ['same-case','cross-group','sanitized']){
    const base=temp(t),c=materials(base);if(kind==='same-case')c.actual.push({...c.actual[0],filename:'actual_TEST.png'});else if(kind==='cross-group')c.fixture[0].filename='Actual_test.png';else c.actual=[{...c.actual[0],filename:'same name.png'},{...c.actual[0],filename:'same_name.png'}];
    const result=call('prepare-ebug-materials',c);assert.notEqual(result.status,0,kind);assert.match(result.stderr,/Duplicate/);assert.equal(fs.existsSync(c.outputDir),false);
  }
});
test('material preparation preserves Description/spec bytes, hashes copies and rejects invalid boxes/limits',t=>{
  const base=temp(t),c=materials(base);let result=call('prepare-ebug-materials',c);assert.equal(result.status,0,result.stderr);const m=JSON.parse(fs.readFileSync(path.join(c.outputDir,'manifest.json'),'utf8'));assert.equal(m.description,c.description);assert.equal(fs.readFileSync(path.join(c.outputDir,'expanded/spec/Spec_test.txt'),'utf8'),c.spec[0].text);assert.ok(m.attachmentSizes.every((a:{sha256:string})=>/^[a-f0-9]{64}$/.test(a.sha256)));
  for(const box of [{x:-1,y:1,width:10,height:10},{x:120,y:1,width:20,height:10},{x:1,y:1,width:-1,height:10}]){const c2={...c,outputDir:path.join(base,'box-'+Math.random()),actual:[{...c.actual[0],boxes:[box]}]};result=call('prepare-ebug-materials',c2);assert.notEqual(result.status,0);assert.match(result.stderr,/highlight box/)}
  result=call('prepare-ebug-materials',{...c,outputDir:path.join(base,'invalid-limit'),maxAttachmentBytes:1.5});assert.notEqual(result.status,0);assert.match(result.stderr,/safe integer/);
});
test('RD post-publication writeback preserves observed PM results even with insufficient grading, without weakening pre-submit gates',t=>{
  const base=temp(t),c=JSON.parse(fs.readFileSync(path.join(root,'examples/transfer.sample.json'),'utf8'));c.sourceIssuePath='issue.md';c.parentIssueListPath='list.md';fs.copyFileSync(path.join(root,'examples/rd-issue.sample.md'),path.join(base,c.sourceIssuePath));fs.writeFileSync(path.join(base,'list.md'),'# Parent\n');
  c.severityAssessment.evidence.status='insufficient';c.severityAssessment.evidence.limitations=['Impact evidence missing'];assert.ok(transferGaps(c,base).some(x=>x.includes('insufficient')));
  Object.assign(c,{recordId:'OBSERVED-RD',bugCode:'VDE261021P0001',bugUrl:'https://ecl.cyberlink.com/IF3/ebug/observed/VDE261021P0001',publishedAt:'Observed time',remote:{bugBelongsTo:'PM',status:'Observed PM state',readbackRefs:['Synthetic remote receipt'],severity:{field:'Severity(QA)',value:'ACTUAL-2',label:'2 Major'}}});const original=originalSection(fs.readFileSync(path.join(base,'issue.md')));
  recordRdTransfer(c,base);const source=fs.readFileSync(path.join(base,'issue.md'));assert.deepEqual(originalSection(source),original);assert.ok(source.toString().includes('severityAssessmentGaps'));assert.ok(source.toString().includes('insufficient'));assert.ok(source.toString().includes('ACTUAL-2'));assert.equal(c.severityAssessment.evidence.status,'insufficient');assert.equal(c.severityAssessment.level,'S3');
});

test('contract traversal and truncated screenshot data are rejected rather than interpreted as valid evidence',t=>{
  const base=temp(t),c=materials(base);
  const traversed={...c,verificationContract:{specSource:'../outside.yaml',preflightYaml:'preflight.yaml',testCases:[]}};let result=call('prepare-ebug-materials',traversed);assert.notEqual(result.status,0);assert.match(result.stderr,/safe repository-relative/);
  const chunk=(name:string,data:Buffer)=>{const size=Buffer.alloc(4);size.writeUInt32BE(data.length);return Buffer.concat([size,Buffer.from(name),data,Buffer.alloc(4)])};
  const header=Buffer.alloc(13);header.writeUInt32BE(128,0);header.writeUInt32BE(128,4);header[8]=8;header[9]=6;
  fs.writeFileSync(c.actual[0].path,Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',header),chunk('IDAT',zlib.deflateSync(Buffer.from([0]))),chunk('IEND',Buffer.alloc(0))]));
  result=call('prepare-ebug-materials',c);assert.notEqual(result.status,0);assert.match(result.stderr,/Incomplete PNG scanlines/);
});
