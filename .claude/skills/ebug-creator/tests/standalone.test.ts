import {syntheticZip} from './zip-fixture.ts';
import {createHash} from 'node:crypto';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { originalSection, transferGaps } from '../scripts/check-transfer.ts';
import { recordRdTransfer } from '../scripts/record-rd-transfer.ts';

const root=path.resolve(fileURLToPath(new URL('..',import.meta.url)));
const read=(name:string)=>JSON.parse(fs.readFileSync(path.join(root,'examples',name),'utf8'));
test('all relative production imports stay inside the single skill',()=>{
  for(const file of fs.readdirSync(path.join(root,'scripts')).filter(s=>s.endsWith('.ts'))){
    const source=fs.readFileSync(path.join(root,'scripts',file),'utf8');
    for(const m of source.matchAll(/from\s+['"]([^'"]+)['"]/g)){
      if(m[1].startsWith('.')){const resolved=path.resolve(root,'scripts',m[1]);assert.ok(resolved.startsWith(root+path.sep),`${file}: ${m[1]}`);assert.ok(fs.existsSync(resolved));}
      else assert.ok(m[1].startsWith('node:')||m[1]==='yaml',`Undocumented package dependency ${m[1]}`);
    }
  }
});
test('RD writeback preserves EOF original, assessment, routing and idempotence without a separate manifest',t=>{
  const base=fs.mkdtempSync(path.join(os.tmpdir(),'ebug-rd-single-'));t.after(()=>fs.rmSync(base,{recursive:true,force:true}));
  const c=read('transfer.sample.json');c.sourceIssuePath='issue.md';c.parentIssueListPath='list.md';c.description='原文\r\nNo final newline';fs.writeFileSync(path.join(base,'issue.md'),'# Issue\r\n## 原文\r\n'+c.description);fs.writeFileSync(path.join(base,'list.md'),'# List\nExisting row\n');
  Object.assign(c,{recordId:'RD-1',bugCode:'VDE261021P0001',bugUrl:'https://ecl.cyberlink.com/IF3/ebug/observed/VDE261021P0001',publishedAt:'2026-10-21 Asia/Taipei',remote:{bugBelongsTo:'PM',status:'Observed PM state',readbackRefs:['SYNTHETIC receipt'],severity:{...c.severityAssessment.remote}}});
  const original=originalSection(fs.readFileSync(path.join(base,'issue.md')));assert.deepEqual(transferGaps(c,base),[]);
  const before=fs.readFileSync(path.join(base,'issue.md'));assert.throws(()=>recordRdTransfer({...c,remote:{...c.remote,bugBelongsTo:'RD'}},base),/PM/);assert.deepEqual(fs.readFileSync(path.join(base,'issue.md')),before);
  recordRdTransfer(c,base);assert.deepEqual(originalSection(fs.readFileSync(path.join(base,'issue.md'))),original);const source=fs.readFileSync(path.join(base,'issue.md')),parent=fs.readFileSync(path.join(base,'list.md'));assert.ok(source.toString().includes('severityAssessment'));assert.ok(parent.toString().includes(c.bugCode));
  recordRdTransfer(c,base);assert.deepEqual(fs.readFileSync(path.join(base,'issue.md')),source);assert.deepEqual(fs.readFileSync(path.join(base,'list.md')),parent);
  assert.throws(()=>recordRdTransfer({...c,bugCode:'VDE261021P0002'},base),/another BugCode/);
  assert.equal(fs.existsSync(path.join(base,'manifest.json')),false);
});
test('single-folder installation prepares attachments, validates Claims and records actual publication without legacy skills',t=>{
  const base=fs.mkdtempSync(path.join(os.tmpdir(),'ebug-single-install-'));t.after(()=>fs.rmSync(base,{recursive:true,force:true}));
  const skill=path.join(base,'ebug-creator');fs.cpSync(root,skill,{recursive:true});fs.symlinkSync(path.resolve(root,'../../..','node_modules'),path.join(base,'node_modules'),'junction');
  const call=(script:string,config:unknown)=>{const file=path.join(base,'input.json');fs.writeFileSync(file,JSON.stringify(config));return spawnSync(process.execPath,['--import',import.meta.resolve('tsx'),path.join(skill,'scripts',script+'.ts'),file],{cwd:base,encoding:'utf8'})};
  for(const name of ['create-ebug','ebug-writing','create-to-pm'])assert.equal(fs.existsSync(path.join(base,name)),false);
  for(const name of ['writing.sample.json','writing-functional.sample.json']){const result=call('check-draft',read(name));assert.equal(result.status,0,result.stderr)}
  const reviewed=spawnSync(process.execPath,['--import',import.meta.resolve('tsx'),path.join(skill,'scripts/batch.ts'),'review',path.join(skill,'examples/batch.sample.json'),path.join(base,'review.html')],{cwd:base,encoding:'utf8'});
  assert.equal(reviewed.status,0,reviewed.stderr);assert.ok(fs.readFileSync(path.join(base,'review.html'),'utf8').includes('[AIAgent]'));
  const transfer=read('transfer.sample.json');transfer.sourceIssuePath=path.join(skill,'examples','rd-issue.sample.md');assert.equal(call('check-transfer',transfer).status,0);
  const altered=call('check-transfer',{...transfer,description:transfer.description+'Added metadata'});assert.notEqual(altered.status,0);
  const chunk=(name:string,data:Buffer)=>{const size=Buffer.alloc(4);size.writeUInt32BE(data.length);return Buffer.concat([size,Buffer.from(name),data,Buffer.alloc(4)])};
  const header=Buffer.alloc(13);header.writeUInt32BE(128,0);header.writeUInt32BE(128,4);header[8]=8;header[9]=6;const pixels=Buffer.alloc(128*(1+128*4),255);for(let n=0;n<128;n++)pixels[n*(1+128*4)]=0;
  const image=path.join(base,'actual.png');fs.writeFileSync(image,Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',header),chunk('IDAT',zlib.deflateSync(pixels)),chunk('IEND',Buffer.alloc(0))]));
  for(const name of ['feature.yaml','preflight.yaml'])fs.writeFileSync(path.join(base,name),'synthetic: true\n');fs.writeFileSync(path.join(base,'case.yaml'),'claims:\n  - id: SYNTHETIC-1\n');
  const c=read('ebug-target.config.sample.json');Object.assign(c,{outputDir:path.join(base,'prepared'),description:'Synthetic unchanged description',actual:[{path:image,boxes:[{x:10,y:10,width:20,height:20}]}],spec:[{text:'Synthetic spec expectation'}],fixture:[{path:image,filename:'Fixture_input.png'}],verificationContract:{specSource:'feature.yaml',preflightYaml:'preflight.yaml',testCases:[{path:'case.yaml',claimIds:['SYNTHETIC-1'],remoteScope:'exact',reason:'Synthetic remote path'}]}});
  let result=call('prepare-ebug-materials',c);assert.equal(result.status,0,result.stderr);const manifestPath=path.join(c.outputDir,'manifest.json');const manifest=JSON.parse(fs.readFileSync(manifestPath,'utf8'));assert.deepEqual(manifest.uploadFiles.map((a:{group:string})=>a.group),['highlight','spec','actual','fixture']);assert.deepEqual(manifest.verificationContract,c.verificationContract);
  result=call('prepare-ebug-materials',c);assert.notEqual(result.status,0,'nonempty output must not be erased');
  const invalid={...c,outputDir:path.join(base,'invalid'),verificationContract:{...c.verificationContract,testCases:[{...c.verificationContract.testCases[0],claimIds:['NOT-A-CLAIM']}]}};result=call('prepare-ebug-materials',invalid);assert.notEqual(result.status,0);assert.match(result.stderr,/not declared/);
  manifest.ebug={fixVerifications:[{id:'preserve-history'}]};fs.writeFileSync(manifestPath,JSON.stringify(manifest));
  result=call('record-published-ebug',{outputDir:c.outputDir,bugCode:'MYE261021P0001',bugUrl:'https://ecl.cyberlink.com/IF3/ebug/observed/MYE261021P0001',severity:'Better Fix'});assert.equal(result.status,0,result.stderr);
  // PDR preparation stages matched log bytes and lists the missing crash dump separately.
  const log=path.join(base,'user.log');fs.writeFileSync(log,'SYNTHETIC PDR user log');
  const diagnostics=read('pdr-diagnostics.sample.json');diagnostics.userLog={status:'attached',path:log,sha256:createHash('sha256').update(fs.readFileSync(log)).digest('hex'),build:diagnostics.replay.build,startedAt:diagnostics.replay.startedAt,endedAt:diagnostics.replay.endedAt,sourceRefs:['SYNTHETIC log header']};
  const pdr={...c,outputDir:path.join(base,'pdr-prepared'),source:'spec',fullBuild:diagnostics.replay.build,shortDescription:'PDR25.0.11 - [AIAgent][UI] Synthetic log collection',ebugTarget:{...c.ebugTarget,product:'PowerDirector',version:'25.0.11',buildNo:'1021'},diagnostic:[{path:log}],pdrDiagnostics:diagnostics};
  const prepared=call('prepare-ebug-materials',pdr);assert.equal(prepared.status,0,prepared.stderr);
  const pm=JSON.parse(fs.readFileSync(path.join(pdr.outputDir,'manifest.json'),'utf8'));assert.deepEqual(pm.pdrDiagnosticGaps,[]);assert.equal(pm.uploadFiles[0].group,'diagnostic');assert.deepEqual(fs.readFileSync(pm.uploadFiles[0].path),fs.readFileSync(log));assert.equal(pm.description,c.description);
  const draft=fs.readFileSync(path.join(pdr.outputDir,'ebug-draft.md'),'utf8');assert.ok(draft.includes(diagnostics.crashDump.reason));assert.ok(draft.includes('user log'));
  const staged=pm.uploadFiles[0].path,originalLog=fs.readFileSync(staged);
  fs.writeFileSync(staged,'changed after preparation');
  const pdrRecord={outputDir:pdr.outputDir,bugCode:'VDE261021P0042',bugUrl:'https://ecl.cyberlink.com/IF3/ebug/BPM/FormView/VDE261021P0042',severity:'3 Normal'};
  let recorded=call('record-published-ebug',pdrRecord);assert.equal(recorded.status,0,recorded.stderr);
  let synced=JSON.parse(fs.readFileSync(path.join(pdr.outputDir,'manifest.json'),'utf8'));assert.ok(synced.pdrDiagnosticGaps.some((g:string)=>g.includes('hash mismatch')));assert.equal(synced.description,c.description);
  let published=fs.readFileSync(path.join(pdr.outputDir,'published-ebug.md'),'utf8');assert.ok(published.includes('hash mismatch'));assert.ok(published.includes(diagnostics.crashDump.reason));
  fs.writeFileSync(staged,originalLog);recorded=call('record-published-ebug',pdrRecord);assert.equal(recorded.status,0,recorded.stderr);synced=JSON.parse(fs.readFileSync(path.join(pdr.outputDir,'manifest.json'),'utf8'));assert.deepEqual(synced.pdrDiagnosticGaps,[]);assert.deepEqual(synced.pdrDiagnostics,pm.pdrDiagnostics);
  const zip=path.join(pdr.outputDir,'Reference.zip');fs.writeFileSync(zip,syntheticZip([['user.log',originalLog]],true));
  const logRow=synced.uploadFiles.shift();synced.uploadFiles.unshift({path:zip,group:'diagnostic'});synced.archivedAttachments=[{...logRow,archivedIn:{path:zip,member:'user.log'}}];fs.writeFileSync(path.join(pdr.outputDir,'manifest.json'),JSON.stringify(synced));
  recorded=call('record-published-ebug',pdrRecord);assert.equal(recorded.status,0,recorded.stderr);synced=JSON.parse(fs.readFileSync(path.join(pdr.outputDir,'manifest.json'),'utf8'));assert.deepEqual(synced.pdrDiagnosticGaps,[]);
  fs.writeFileSync(zip,syntheticZip([['user.log',Buffer.from('wrong member')]],true));recorded=call('record-published-ebug',pdrRecord);assert.equal(recorded.status,0,recorded.stderr);synced=JSON.parse(fs.readFileSync(path.join(pdr.outputDir,'manifest.json'),'utf8'));assert.ok(synced.pdrDiagnosticGaps.some((g:string)=>g.includes('archive member mismatch')));


  const saved=JSON.parse(fs.readFileSync(manifestPath,'utf8'));assert.equal(saved.ebug.severity,'Better Fix');assert.equal(saved.ebug.publishVerification.detailPageOpened,false);assert.equal(saved.ebug.publishVerification.workflowState,'Not observed');assert.deepEqual(saved.ebug.fixVerifications,[{id:'preserve-history'}]);assert.deepEqual(saved.verificationContract,c.verificationContract);assert.ok(fs.readFileSync(path.join(c.outputDir,'published-ebug.md'),'utf8').includes('All expected attachments verified: false'));
});
