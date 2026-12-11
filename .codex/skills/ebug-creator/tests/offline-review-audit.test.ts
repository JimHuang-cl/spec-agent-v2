import {verifyAcceptanceCompletion} from '../scripts/acceptance-completion.ts';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {RunFiles} from '../scripts/run-files.ts';
import {executeOfflineAudit} from '../scripts/offline-audit-command.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {writeReview,sha256,type Batch} from '../scripts/batch.ts';
import {auditOfflineReview,type AuditIdentity} from '../scripts/offline-review-audit.ts';
import {syntheticZip} from './zip-fixture.ts';
function fixture(t:test.TestContext,embeddedOnly=false){
 const base=fs.mkdtempSync(path.join(os.tmpdir(),'offline-review-'));t.after(()=>fs.rmSync(base,{recursive:true,force:true}));
 const b=JSON.parse(fs.readFileSync(new URL('../examples/batch.sample.json',import.meta.url),'utf8')) as Batch;b.issues=b.issues.slice(0,1);const i=b.issues[0];b.findings=b.findings.filter(f=>i.findingIds.includes(f.id));i.disposition='known';i.knownBugCode='VDE261021P0042';i.pdrDiagnostics=JSON.parse(fs.readFileSync(new URL('../examples/diagnostic-review.sample.json',import.meta.url),'utf8')).diagnostics;i.fullBuild=i.pdrDiagnostics!.replay.build;
 fs.writeFileSync(path.join(base,'user.log'),'SYNTHETIC PDR log');i.attachments=[{path:'user.log',group:'diagnostic',sourceRefs:['synthetic log']}];
 if(!embeddedOnly){
  const video=Buffer.alloc(64,1);fs.writeFileSync(path.join(base,'Original.mkv'),video);fs.writeFileSync(path.join(base,'archived.txt'),'SYNTHETIC archived source');fs.writeFileSync(path.join(base,'Reference.zip'),syntheticZip([['archived.txt',Buffer.from('SYNTHETIC archived source')]],true));
  i.attachments.push({path:'Original.mkv',group:'recording',sourceRefs:['synthetic non-media byte fixture'],recording:{durationSeconds:2,sourceSha256:sha256(video),index:[{seconds:0,label:'SYNTHETIC',sourceRefs:['synthetic']}],limitations:['Not a playable media test']}},{path:'Reference.zip',group:'diagnostic',sourceRefs:['synthetic ZIP']},{path:'archived.txt',group:'actual',sourceRefs:['synthetic source'],archivedIn:{path:'Reference.zip',member:'archived.txt'}});
 }
 const review=path.join(base,'review.html');writeReview(b,base,review);const identities=i.attachments.filter(a=>!a.archivedIn).map(a=>{const bytes=fs.readFileSync(path.join(base,a.path));return {issue:i.id,name:path.basename(a.path),bytes:bytes.length,sha256:sha256(bytes)};});return {base,b,review,identities};
}
test('offline audit binds visible panel, actual embedded/video payloads, ZIP members and independent identities',t=>{
 const f=fixture(t);const r=auditOfflineReview(f.b,f.base,f.review,f.identities);assert.deepEqual(r.gaps,[]);assert.deepEqual(r.issues[0].diagnosticGaps,[]);assert.equal(r.issues[0].payloads,3);assert.equal(r.issues[0].zipMembers,1);assert.equal(r.issues[0].archivedSources,1);assert.equal(r.integrity?.assets,2);assert.equal(r.browserVisualAcceptance,'pending');assert.equal(r.remoteMutation,false);
 const bad=structuredClone(f.identities);bad[0].sha256='0'.repeat(64);assert.ok(auditOfflineReview(f.b,f.base,f.review,bad).gaps.some(g=>g.includes('Independent')));
});
test('fully embedded review supports zero assets and changed embedded bytes fail',t=>{
 const f=fixture(t,true);assert.deepEqual(auditOfflineReview(f.b,f.base,f.review).gaps,[]);assert.equal(auditOfflineReview(f.b,f.base,f.review).integrity?.assets,0);
 const page=fs.readFileSync(f.review,'utf8').replace(Buffer.from('SYNTHETIC PDR log').toString('base64'),Buffer.from('CORRUPTED PDR log').toString('base64'));fs.writeFileSync(f.review,page);assert.ok(auditOfflineReview(f.b,f.base,f.review).gaps.some(g=>g.includes('payload differs')));
});
test('archived-source tampering and missing/corrupt sidecars fail independently',t=>{
 const f=fixture(t);fs.writeFileSync(path.join(f.base,'archived.txt'),'wrong source');assert.ok(auditOfflineReview(f.b,f.base,f.review).gaps.some(g=>g.includes('Archived source/member')));
 const folder=f.review.replace('.html','.assets'),file=fs.readdirSync(folder).find(n=>n.endsWith('.mkv'))!;fs.writeFileSync(path.join(folder,file),'wrong media bytes');const r=auditOfflineReview(f.b,f.base,f.review);assert.ok(r.gaps.some(g=>g.includes('integrity mismatch')));assert.ok(r.gaps.some(g=>g.includes('payload differs')));
});
test('diagnostic text hidden only in JSON cannot pass direct-panel checks',t=>{
 const f=fixture(t,true);fs.writeFileSync(f.review,fs.readFileSync(f.review,'utf8').replace('<h3>PDR 診斷附件與缺件原因</h3>','<h3>Missing diagnostic panel</h3>'));assert.ok(auditOfflineReview(f.b,f.base,f.review).gaps.some(g=>g.includes('direct diagnostic panel')));
});

test('diagnostic panel in an HTML comment cannot count as visible generated markup',t=>{
 const f=fixture(t,true);const page=fs.readFileSync(f.review,'utf8');const panel=page.match(/<section><h3>PDR 診斷附件與缺件原因<\/h3><pre>[\s\S]*?<\/pre><\/section>/)![0];fs.writeFileSync(f.review,page.replace(panel,'<!--'+panel+'-->'));assert.ok(auditOfflineReview(f.b,f.base,f.review).gaps.some(g=>g.includes('direct diagnostic panel')));
});
test('duplicate cards and unlisted download entries cannot pass inventory acceptance',t=>{
 const f=fixture(t,true);const page=fs.readFileSync(f.review,'utf8'),card=page.match(/<article\b[\s\S]*?<\/article>/)![0];fs.writeFileSync(f.review,page.replace(card,card+card));assert.ok(auditOfflineReview(f.b,f.base,f.review).gaps.some(g=>g.includes('duplicate')));
 fs.writeFileSync(f.review,page.replace('</article>','<a download="unlisted.txt" href="data:text/plain;base64,YQ==">extra</a></article>'));assert.ok(auditOfflineReview(f.b,f.base,f.review).gaps.some(g=>g.includes('unlisted download')));
});
test('noncanonical base64 is rejected even if Node decodes it to matching bytes',t=>{
 const f=fixture(t,true);const bytes=fs.readFileSync(path.join(f.base,'user.log')),encoded=bytes.toString('base64');assert.ok(encoded.endsWith('='));
 fs.writeFileSync(f.review,fs.readFileSync(f.review,'utf8').replace(encoded,encoded.slice(0,-1)));assert.ok(auditOfflineReview(f.b,f.base,f.review).gaps.some(g=>g.includes('Noncanonical')));
});

test('invocation read/hash cache reuses bytes, catches changes and does not persist across runs',t=>{
 const f=fixture(t,true),file=path.join(f.base,'user.log'),io=new RunFiles();const expected=fs.readFileSync(file);assert.deepEqual(io.read(file),expected);assert.equal(io.hash(file),sha256(expected));assert.equal(io.hash(file),sha256(expected));assert.equal(io.metrics.fileReads,1);assert.equal(io.metrics.hashComputations,1);const checks=io.metrics.statChecks;assert.deepEqual(io.digest(file),{bytes:expected.length,sha256:sha256(expected)});assert.equal(io.metrics.statChecks-checks,1);io.verifyStable();
 fs.writeFileSync(file,'different data during invocation');assert.throws(()=>io.read(file),/changed during/);assert.throws(()=>io.verifyStable(),/changed before/);assert.notEqual(new RunFiles().hash(file),sha256(expected));
});
test('one-command acceptance saves full reports and writes only local acceptance metadata',t=>{
 const f=fixture(t,true),i=f.b.issues[0],mf=path.join(f.base,'manifest.json'),cf=path.join(f.base,'config.json'),batch=path.join(f.base,'batch.json');
 const manifest={ebug:{bugCode:i.knownBugCode,status:'Assigned',fixVerifications:[{id:'keep'}]},shortDescription:i.title,description:i.description,fullBuild:i.fullBuild,pdrDiagnostics:i.pdrDiagnostics,reviewPath:f.review,uploadFiles:f.identities.map(a=>({path:a.name,bytes:a.bytes,sha256:a.sha256})),offlineReviewAcceptanceHistory:[{id:'historical'}]};fs.writeFileSync(mf,JSON.stringify(manifest));fs.writeFileSync(batch,JSON.stringify(f.b));fs.writeFileSync(cf,JSON.stringify({batchPath:batch,reviewPath:f.review,expectedAttachments:f.identities,outputDir:'acceptance',writebackManifest:mf}));
 const result=executeOfflineAudit(cf,auditOfflineReview);assert.equal(result.summary.status,'passed');assert.equal(result.summary.localWriteback,'completed');assert.ok(fs.existsSync(path.join(f.base,'acceptance','acceptance.md')));const saved=JSON.parse(fs.readFileSync(mf,'utf8'));assert.deepEqual(saved.ebug,manifest.ebug);assert.deepEqual(saved.uploadFiles,manifest.uploadFiles);assert.equal(saved.description,manifest.description);assert.equal(saved.offlineReviewAcceptanceHistory.length,2);assert.equal(saved.latestOfflineReviewAcceptance,result.summary.reportPath);assert.ok(fs.readFileSync(path.join(f.base,'acceptance','acceptance.md'),'utf8').includes('writeback: completed'));
 assert.throws(()=>executeOfflineAudit(cf,auditOfflineReview),/output exists/);assert.equal(JSON.parse(fs.readFileSync(mf,'utf8')).offlineReviewAcceptanceHistory.length,2);
});
test('failed payload audit or wrong local binding writes reports without changing the local manifest',t=>{
 const f=fixture(t,true),mf=path.join(f.base,'manifest.json'),cf=path.join(f.base,'config.json'),batch=path.join(f.base,'batch.json');fs.writeFileSync(mf,JSON.stringify({ebug:{bugCode:'OTHER'},reviewPath:f.review}));const before=fs.readFileSync(mf);fs.writeFileSync(batch,JSON.stringify(f.b));fs.writeFileSync(cf,JSON.stringify({batchPath:batch,reviewPath:f.review,outputDir:'failed',writebackManifest:mf}));
 const result=executeOfflineAudit(cf,auditOfflineReview);assert.equal(result.summary.status,'failed');assert.deepEqual(fs.readFileSync(mf),before);assert.ok(fs.existsSync(result.summary.reportPath));assert.equal(result.summary.localWriteback,'not performed');
});

test('CLI summary and verbose preserve full report results and stale batches fail',t=>{
 const f=fixture(t,true),batch=path.join(f.base,'batch.json'),cf=path.join(f.base,'config.json');fs.writeFileSync(batch,JSON.stringify(f.b));
 const call=(output:string,verbose=false)=>{fs.writeFileSync(cf,JSON.stringify({batchPath:batch,reviewPath:f.review,outputDir:output}));return spawnSync(process.execPath,['--import',import.meta.resolve('tsx'),fileURLToPath(new URL('../scripts/offline-review-audit.ts',import.meta.url)),cf,...(verbose?['--verbose']:[])],{encoding:'utf8'});};
 const compact=call('compact'),verbose=call('verbose',true);assert.equal(compact.status,0,compact.stderr);assert.equal(verbose.status,0,verbose.stderr);const a=JSON.parse(compact.stdout),b=JSON.parse(verbose.stdout);assert.equal(a.status,'passed');assert.equal(a.identities,undefined);assert.ok(b.identities.length);assert.ok(fs.existsSync(a.reportPath));assert.ok(compact.stdout.length<verbose.stdout.length);
 const missing=JSON.parse(fs.readFileSync(batch,'utf8'));missing.issues[0].pdrDiagnostics.userLog.buildAssociation.acceptedByUserRefs=[];fs.writeFileSync(batch,JSON.stringify(missing));const code=call('gaps');assert.notEqual(code.status,0);
});

test('reviewable diagnostic evidence gaps preserve reports but cannot update the matching local record',t=>{
 const f=fixture(t,true),i=f.b.issues[0];i.pdrDiagnostics!.userLog.buildAssociation!.acceptedByUserRefs=[];const review=path.join(f.base,'unresolved.html');writeReview(f.b,f.base,review);
 const mf=path.join(f.base,'manifest.json'),cf=path.join(f.base,'config.json'),bf=path.join(f.base,'batch.json');const manifest={ebug:{bugCode:i.knownBugCode},shortDescription:i.title,description:i.description,fullBuild:i.fullBuild,pdrDiagnostics:i.pdrDiagnostics,reviewPath:review,uploadFiles:f.identities.map(a=>({path:a.name,bytes:a.bytes,sha256:a.sha256}))};fs.writeFileSync(mf,JSON.stringify(manifest));const before=fs.readFileSync(mf);fs.writeFileSync(bf,JSON.stringify(f.b));fs.writeFileSync(cf,JSON.stringify({batchPath:bf,reviewPath:review,outputDir:'unresolved-report',writebackManifest:mf}));const result=executeOfflineAudit(cf,auditOfflineReview);assert.equal(result.summary.status,'evidence-gaps');assert.equal(result.summary.integrityGaps,0);assert.deepEqual(fs.readFileSync(mf),before);assert.equal(result.summary.localWriteback,'not performed');
});

test('duplicate local upload rows cannot substitute for complete one-to-one payload binding',t=>{
 const f=fixture(t),i=f.b.issues[0],mf=path.join(f.base,'manifest.json'),cf=path.join(f.base,'config.json'),bf=path.join(f.base,'batch.json');
 const uploads=f.identities.map(a=>({path:a.name,bytes:a.bytes,sha256:a.sha256}));uploads[1]={...uploads[0]};const m={ebug:{bugCode:i.knownBugCode},shortDescription:i.title,description:i.description,fullBuild:i.fullBuild,pdrDiagnostics:i.pdrDiagnostics,reviewPath:f.review,uploadFiles:uploads};fs.writeFileSync(mf,JSON.stringify(m));const before=fs.readFileSync(mf);fs.writeFileSync(bf,JSON.stringify(f.b));fs.writeFileSync(cf,JSON.stringify({batchPath:bf,reviewPath:f.review,outputDir:'duplicate-report',writebackManifest:mf}));const result=executeOfflineAudit(cf,auditOfflineReview);assert.equal(result.summary.status,'failed');assert.deepEqual(fs.readFileSync(mf),before);assert.ok(result.record.writebackGaps.some(g=>g.includes('identities')));
});
test('a file changed after audit cannot be written back using the cached successful result',t=>{
 const f=fixture(t,true),cf=path.join(f.base,'config.json'),bf=path.join(f.base,'batch.json');fs.writeFileSync(bf,JSON.stringify(f.b));fs.writeFileSync(cf,JSON.stringify({batchPath:bf,reviewPath:f.review,outputDir:'changed-report'}));
 assert.throws(()=>executeOfflineAudit(cf,(...args)=>{const result=auditOfflineReview(...args);fs.writeFileSync(path.join(f.base,'user.log'),'changed after audit');return result;}),/changed before completion/);assert.equal(fs.existsSync(path.join(f.base,'changed-report','acceptance.json')),false);
});
test('a linked report directory cannot modify review assets',t=>{
 const f=fixture(t),cf=path.join(f.base,'config.json'),bf=path.join(f.base,'batch.json'),linked=path.join(f.base,'linked-assets');fs.symlinkSync(f.review.replace('.html','.assets'),linked,'junction');fs.writeFileSync(bf,JSON.stringify(f.b));fs.writeFileSync(cf,JSON.stringify({batchPath:bf,reviewPath:f.review,outputDir:linked}));assert.throws(()=>executeOfflineAudit(cf,auditOfflineReview),/assets through links/);assert.equal(fs.existsSync(path.join(linked,'acceptance.json')),false);
});

test('a read-set change while reports are written invalidates JSON/Markdown and prevents manifest writeback',t=>{
 const f=fixture(t,true),i=f.b.issues[0],mf=path.join(f.base,'manifest.json'),cf=path.join(f.base,'config.json'),bf=path.join(f.base,'batch.json');const m={ebug:{bugCode:i.knownBugCode},shortDescription:i.title,description:i.description,fullBuild:i.fullBuild,pdrDiagnostics:i.pdrDiagnostics,reviewPath:f.review,uploadFiles:f.identities.map(a=>({path:a.name,bytes:a.bytes,sha256:a.sha256}))};fs.writeFileSync(mf,JSON.stringify(m));const before=fs.readFileSync(mf);fs.writeFileSync(bf,JSON.stringify(f.b));fs.writeFileSync(cf,JSON.stringify({batchPath:bf,reviewPath:f.review,outputDir:'race-report',writebackManifest:mf}));
 const original=fs.writeFileSync;let triggered=false;const holder=fs as unknown as {writeFileSync:(...args:unknown[])=>void};holder.writeFileSync=(...args:unknown[])=>{(original as (...a:unknown[])=>void)(...args);if(!triggered&&String(args[0]).endsWith('acceptance.json')){triggered=true;original(path.join(f.base,'user.log'),'changed during report writing');}};
 try{const result=executeOfflineAudit(cf,auditOfflineReview);assert.equal(result.summary.status,'failed');assert.equal(result.summary.localWriteback,'not performed');assert.deepEqual(fs.readFileSync(mf),before);assert.equal(JSON.parse(fs.readFileSync(result.summary.reportPath,'utf8')).status,'failed');assert.ok(fs.readFileSync(path.join(f.base,'race-report','acceptance.md'),'utf8').includes('Status: failed'));}finally{fs.writeFileSync=original;}
});

test('saved completion matches summary and records explicitly scoped elapsed phases',t=>{
 const f=fixture(t,true),cf=path.join(f.base,'config.json'),bf=path.join(f.base,'batch.json');fs.writeFileSync(bf,JSON.stringify(f.b));fs.writeFileSync(cf,JSON.stringify({batchPath:bf,reviewPath:f.review,outputDir:'completion-report'}));const result=executeOfflineAudit(cf,auditOfflineReview);const saved=JSON.parse(fs.readFileSync(result.summary.reportPath,'utf8'));assert.deepEqual(result.summary.timing,saved.timing);assert.ok(saved.timing.auditMs>=0);assert.ok(saved.timing.throughWritebackMs>=saved.timing.auditMs);assert.ok(saved.timing.scope.includes('startup'));assert.equal(JSON.parse(fs.readFileSync(path.join(f.base,'completion-report','completion-verification.json'),'utf8')).summaryMatchesFullReport,true);
 assert.throws(()=>verifyAcceptanceCompletion({...result.summary,payloads:0},saved),/mismatch: payloads/);assert.throws(()=>verifyAcceptanceCompletion({...result.summary,status:'failed'},{...saved,status:'failed'}),/status conflicts/);
});
test('completion readback permits only appended history/latest pointer and rejects rewritten history or other fields',t=>{
 const f=fixture(t,true),cf=path.join(f.base,'config.json'),bf=path.join(f.base,'batch.json'),mf=path.join(f.base,'manifest.json'),i=f.b.issues[0];const before={ebug:{bugCode:i.knownBugCode,fixVerifications:[{id:'keep'}]},shortDescription:i.title,description:i.description,fullBuild:i.fullBuild,pdrDiagnostics:i.pdrDiagnostics,reviewPath:f.review,uploadFiles:f.identities.map(a=>({path:a.name,bytes:a.bytes,sha256:a.sha256})),offlineReviewAcceptanceHistory:[{id:'prior'}]};fs.writeFileSync(mf,JSON.stringify(before));fs.writeFileSync(bf,JSON.stringify(f.b));fs.writeFileSync(cf,JSON.stringify({batchPath:bf,reviewPath:f.review,outputDir:'completion-writeback',writebackManifest:mf}));const result=executeOfflineAudit(cf,auditOfflineReview),after=JSON.parse(fs.readFileSync(mf,'utf8'));assert.equal(verifyAcceptanceCompletion(result.summary,result.record,before,after).localWritebackVerified,true);
 assert.throws(()=>verifyAcceptanceCompletion(result.summary,result.record,before,{...after,description:'changed'}),/Unexpected local writeback field/);const corrupt=structuredClone(after);corrupt.offlineReviewAcceptanceHistory[0]={id:'rewritten'};assert.throws(()=>verifyAcceptanceCompletion(result.summary,result.record,before,corrupt),/append-only/);
});

test('completion rejects shared invalid timings, missing readback and unrelated appended rows',t=>{
 const f=fixture(t,true),cf=path.join(f.base,'config.json'),bf=path.join(f.base,'batch.json');fs.writeFileSync(bf,JSON.stringify(f.b));fs.writeFileSync(cf,JSON.stringify({batchPath:bf,reviewPath:f.review,outputDir:'strict-completion'}));const {summary,record}=executeOfflineAudit(cf,auditOfflineReview);
 for(const timing of [{...record.timing,auditMs:-1},{...record.timing,throughWritebackMs:0},{...record.timing,scope:'total wall time'}])assert.throws(()=>verifyAcceptanceCompletion({...summary,timing},{...record,timing}),/timing or scope/);
 const r={...record,localWriteback:'completed'},s={...summary,localWriteback:'completed'};
 assert.throws(()=>verifyAcceptanceCompletion(s,r),/requires successful manifest/);
 assert.throws(()=>verifyAcceptanceCompletion(s,r,{}, {offlineReviewAcceptanceHistory:[{date:new Date().toISOString(),record:r.reportPath}],latestOfflineReviewAcceptance:r.reportPath}),/Appended acceptance row/);
});
test('corrupt full report readback is failed without a success receipt',t=>{
 const f=fixture(t,true),cf=path.join(f.base,'config.json'),bf=path.join(f.base,'batch.json');fs.writeFileSync(bf,JSON.stringify(f.b));fs.writeFileSync(cf,JSON.stringify({batchPath:bf,reviewPath:f.review,outputDir:'corrupt-readback'}));
 const original=fs.readFileSync;const holder=fs as unknown as {readFileSync:(...args:unknown[])=>unknown};holder.readFileSync=(...args:unknown[])=>{const value=(original as (...a:unknown[])=>unknown)(...args);if(String(args[0]).endsWith('acceptance.json')){const r=JSON.parse(String(value));r.identities=[];return JSON.stringify(r);}return value;};
 try{const result=executeOfflineAudit(cf,auditOfflineReview);assert.equal(result.summary.status,'failed');assert.ok(result.record.writebackGaps.some(g=>g.includes('Saved full report')));assert.equal(fs.existsSync(path.join(f.base,'corrupt-readback','completion-verification.json')),false);}finally{fs.readFileSync=original;}
 assert.equal(JSON.parse(fs.readFileSync(path.join(f.base,'corrupt-readback','acceptance.json'),'utf8')).status,'failed');
});

test('invocation rejects a missing attachment that appears, and a new invocation reads it',t=>{
 const f=fixture(t,true),file=path.join(f.base,'arrives.txt'),io=new RunFiles();
 assert.throws(()=>io.read(file),/ENOENT/);
 io.verifyStable();
 fs.writeFileSync(file,'arrived');
 assert.throws(()=>io.verifyStable(),/appeared before completion/);
 assert.throws(()=>io.read(file),/changed during invocation/);
 assert.equal(new RunFiles().read(file).toString(),'arrived');
 const observed=new RunFiles();
 observed.read(file);
 const parked=file+'.parked';
 fs.renameSync(file,parked);
 assert.throws(()=>observed.read(file),/changed during invocation/);
 fs.renameSync(parked,file);
 assert.throws(()=>observed.verifyStable(),/changed before completion/);
});
