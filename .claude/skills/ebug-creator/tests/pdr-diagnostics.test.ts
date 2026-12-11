import {syntheticZip} from './zip-fixture.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {diagnosticGaps,diagnosticSummary,type PdrDiagnostics} from '../scripts/pdr-diagnostics.ts';
import {reviewCard} from '../scripts/review-card.ts';
import type {Issue} from '../scripts/batch.ts';
const sample=()=>JSON.parse(fs.readFileSync(new URL('../examples/pdr-diagnostics.sample.json',import.meta.url),'utf8')) as PdrDiagnostics;
test('missing diagnostic reasons remain visible and reviewed; unchecked/missing reason blocks',()=>{
 const d=sample();assert.deepEqual(diagnosticGaps(d,d.replay.build,[],'.'),[]);
 assert.ok(diagnosticSummary(d).includes(d.crashDump!.reason!));
 delete d.userLog.reason;assert.ok(diagnosticGaps(d,d.replay.build,[],'.').some(x=>x.includes('reason')));
 assert.ok(diagnosticGaps(undefined,d.replay.build,[],'.').length);
 d.incident='other';delete d.crashDump;d.userLog=sample().userLog;assert.deepEqual(diagnosticGaps(d,d.replay.build,[],'.'),[]);
});
test('attached diagnostics bind actual bytes, replay build, time and delivery inventory',t=>{
 const base=fs.mkdtempSync(path.join(os.tmpdir(),'pdr-diag-'));t.after(()=>fs.rmSync(base,{recursive:true,force:true}));
 const d=sample(),files=[{path:'user.log',group:'diagnostic'},{path:'crash.dmp',group:'diagnostic'}];
 for(const [index,key] of (['userLog','crashDump'] as const).entries()){
  const bytes=Buffer.from('SYNTHETIC '+key);fs.writeFileSync(path.join(base,files[index].path),bytes);
  d[key]={status:'attached',path:files[index].path,sha256:createHash('sha256').update(bytes).digest('hex'),build:d.replay.build,startedAt:d.replay.startedAt,endedAt:d.replay.endedAt,sourceRefs:['SYNTHETIC header/session evidence']};
 }
 assert.deepEqual(diagnosticGaps(d,d.replay.build,files,base),[]);
 d.crashDump!.build='wrong';assert.ok(diagnosticGaps(d,d.replay.build,files,base).some(x=>x.includes('time/build')));d.crashDump!.build=d.replay.build;
 d.userLog.startedAt=d.userLog.endedAt='2026-10-20T10:00:00+08:00';assert.ok(diagnosticGaps(d,d.replay.build,files,base).some(x=>x.includes('time/build')));
 fs.writeFileSync(path.join(base,'crash.dmp'),'changed');assert.ok(diagnosticGaps(d,d.replay.build,files,base).some(x=>x.includes('hash mismatch')));
 assert.ok(diagnosticGaps(d,d.replay.build,[],base).some(x=>x.includes('not in diagnostic')));
});
test('batch review prominently renders escaped missing reasons and leaves exact Description intact',()=>{
 const d=sample();d.userLog.reason='<script>missing log</script>';
 const i=JSON.parse(fs.readFileSync(new URL('../examples/batch.sample.json',import.meta.url),'utf8')).issues[0] as Issue;i.pdrDiagnostics=d;i.attachments=[];
 const original=i.description;const html=reviewCard(i,[],'.');assert.ok(html.includes('&lt;script&gt;missing log&lt;/script&gt;'));assert.ok(html.includes(d.crashDump!.reason!));assert.equal(i.description,original);
 i.source='rd-pm';assert.ok(!reviewCard(i,[],'.').includes('PDR 診斷附件與缺件原因'));
});

test('invalid dates and empty build cannot masquerade as a matched diagnostic replay',()=>{
 const d=sample();d.replay.startedAt=d.replay.endedAt='2026-02-30T10:00:00+08:00';assert.ok(diagnosticGaps(d,d.replay.build,[],'.').length);
 const blank=sample();blank.replay.build='';assert.ok(diagnosticGaps(blank,'',[],'.').length);
 const unzoned=sample();unzoned.replay.startedAt='2026-10-21T10:00:00';assert.ok(diagnosticGaps(unzoned,unzoned.replay.build,[],'.').length);
});
test('dump time range must be contained in replay; empty files and shared log/dump paths fail',t=>{
 const base=fs.mkdtempSync(path.join(os.tmpdir(),'pdr-diag-audit-'));t.after(()=>fs.rmSync(base,{recursive:true,force:true}));
 const d=sample();fs.writeFileSync(path.join(base,'log'),'native synthetic bytes');const bytes=fs.readFileSync(path.join(base,'log'));
 d.userLog={status:'attached',path:'log',sha256:createHash('sha256').update(bytes).digest('hex'),build:d.replay.build,startedAt:d.replay.startedAt,endedAt:d.replay.endedAt,sourceRefs:['synthetic receipt']};
 d.crashDump={...d.userLog,path:'dump'};fs.copyFileSync(path.join(base,'log'),path.join(base,'dump'));const files=[{path:'log',group:'diagnostic'},{path:'dump',group:'diagnostic'}];
 assert.deepEqual(diagnosticGaps(d,d.replay.build,files,base),[]);
 d.crashDump.startedAt='2026-10-20T10:00:00+08:00';assert.ok(diagnosticGaps(d,d.replay.build,files,base).some(g=>g.includes('time/build')));
 d.crashDump={...d.userLog};assert.ok(diagnosticGaps(d,d.replay.build,files,base).some(g=>g.includes('distinct files')));
 fs.writeFileSync(path.join(base,'log'),'');d.userLog.sha256=createHash('sha256').update('').digest('hex');assert.ok(diagnosticGaps(d,d.replay.build,files,base).some(g=>g.includes('hash mismatch')));
});

test('diagnostics in Reference ZIP retain member identity and require the delivered container',t=>{
 const base=fs.mkdtempSync(path.join(os.tmpdir(),'pdr-diag-zip-'));t.after(()=>fs.rmSync(base,{recursive:true,force:true}));
 const d=sample();d.incident='other';const bytes=Buffer.from('synthetic diagnostic log');fs.writeFileSync(path.join(base,'user.log'),bytes);
 d.userLog={status:'attached',path:'user.log',sha256:createHash('sha256').update(bytes).digest('hex'),build:d.replay.build,startedAt:d.replay.startedAt,endedAt:d.replay.endedAt,sourceRefs:['synthetic session']};
 const files=[{path:'user.log',group:'diagnostic',archivedIn:{path:'Reference.zip',member:'user.log'}},{path:'Reference.zip',group:'diagnostic'}];
 fs.writeFileSync(path.join(base,'Reference.zip'),syntheticZip([['user.log',bytes]],true));assert.deepEqual(diagnosticGaps(d,d.replay.build,files,base),[]);
 assert.ok(diagnosticGaps(d,d.replay.build,files.slice(0,1),base).some(g=>g.includes('archive not in delivery')));
 fs.writeFileSync(path.join(base,'Reference.zip'),syntheticZip([['user.log',Buffer.from('changed')]],true));assert.ok(diagnosticGaps(d,d.replay.build,files,base).some(g=>g.includes('archive member mismatch')));
});

test('direct visible diagnostic panel shows internal/executable build, acceptance and dump rationale outside scripts',()=>{
 const example=JSON.parse(fs.readFileSync(new URL('../examples/diagnostic-review.sample.json',import.meta.url),'utf8'));
 const i=JSON.parse(fs.readFileSync(new URL('../examples/batch.sample.json',import.meta.url),'utf8')).issues[0] as Issue;i.pdrDiagnostics=example.diagnostics;i.attachments=[];i.disposition='known';i.knownBugCode='VDE261021P0042';const description=i.description;
 const markup=reviewCard(i,[],'.').replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'');const panel=markup.match(/<h3>PDR 診斷附件與缺件原因<\/h3><pre>([\s\S]*?)<\/pre>/)?.[1];assert.ok(panel);
 for(const expected of ['build 差異','SIMULATED-25.0.1020.0','SIMULATED-25.0.1021.0','使用者接受：已記錄',example.diagnostics.userLog.buildAssociation.reason,example.diagnostics.dumpNotApplicable.reason])assert.ok(panel.includes(expected),expected);
 assert.equal(i.description,description);assert.equal(example.browserVisualAcceptance,'pending');
});
test('missing acceptance or observed version remains explicitly unresolved in diagnostic display',()=>{
 const d=JSON.parse(fs.readFileSync(new URL('../examples/diagnostic-review.sample.json',import.meta.url),'utf8')).diagnostics as PdrDiagnostics;
 d.userLog.buildAssociation!.acceptedByUserRefs=[];assert.ok(diagnosticSummary(d).includes('未提供接受憑據'));
 delete d.userLog.observedBuild;assert.ok(diagnosticSummary(d).includes('未提供（不可從執行檔代填）'));assert.ok(!diagnosticSummary(d).includes('build 比對：內部版本與執行檔宣告相同'));
 delete d.dumpNotApplicable;assert.ok(diagnosticSummary(d).includes('未提供具體理由'));
});

test('blank diagnostic fields never render as known values or suppress missing-data notices',()=>{
 const d=JSON.parse(fs.readFileSync(new URL('../examples/diagnostic-review.sample.json',import.meta.url),'utf8')).diagnostics as PdrDiagnostics;
 d.userLog.observedBuild='  ';d.userLog.path='';d.userLog.build=' ';d.userLog.startedAt='';d.userLog.endedAt=' ';d.replay.startedAt='';
 d.dumpNotApplicable!.reason=' ';d.dumpNotApplicable!.sourceRefs=[];
 const text=diagnosticSummary(d);assert.ok(text.includes('已附 未提供'));assert.ok(text.includes('內部版本：未提供'));assert.ok(text.includes('重現：未提供'));assert.ok(text.includes('未提供具體理由'));assert.ok(text.includes('不適用依據：未提供'));
 d.userLog.status='missing';d.userLog.reason=' ';d.userLog.sourceRefs=[];assert.ok(diagnosticSummary(d).includes('原因：未填寫；查找依據：未提供'));
});
test('unknown incident and missing executable cannot imply non-crash or matching builds',()=>{
 const d=JSON.parse(fs.readFileSync(new URL('../examples/diagnostic-review.sample.json',import.meta.url),'utf8')).diagnostics as PdrDiagnostics;
 delete (d as Partial<PdrDiagnostics>).incident;d.replay.build='';const text=diagnosticSummary(d);assert.ok(text.includes('incident 類型未確認'));assert.ok(!text.includes('非 crash，不要求'));assert.ok(text.includes('缺少重現執行檔 build'));assert.ok(!text.includes('宣告相同'));
});
test('missing association rationale/evidence is visible even when acceptance references exist',()=>{
 const d=JSON.parse(fs.readFileSync(new URL('../examples/diagnostic-review.sample.json',import.meta.url),'utf8')).diagnostics as PdrDiagnostics;
 d.userLog.buildAssociation!.reason=' ';d.userLog.buildAssociation!.sourceRefs=[];const text=diagnosticSummary(d);assert.ok(text.includes('對應理由：未提供'));assert.ok(text.includes('對應證據：未提供'));assert.ok(text.includes('使用者接受：已記錄'));
});
