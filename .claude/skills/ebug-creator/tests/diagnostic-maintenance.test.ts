import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {diagnosticMaintenanceGaps,appendDiagnosticReceipt,type DiagnosticMaintenanceReceipt} from '../scripts/diagnostic-maintenance.ts';
import {diagnosticSummary} from '../scripts/pdr-diagnostics.ts';
function fixture(t:test.TestContext){const base=fs.mkdtempSync(path.join(os.tmpdir(),'diag-maint-'));t.after(()=>fs.rmSync(base,{recursive:true,force:true}));for(const name of ['user.log','download.log'])fs.writeFileSync(path.join(base,name),'SYNTHETIC PDR log');const r=JSON.parse(fs.readFileSync(new URL('../examples/diagnostic-maintenance.sample.json',import.meta.url),'utf8')) as DiagnosticMaintenanceReceipt;return {base,r};}
test('accepted build association, explained non-crash and append-only attachment receipt pass',t=>{
 const {base,r}=fixture(t);assert.deepEqual(diagnosticMaintenanceGaps(r,base),[]);assert.ok(diagnosticSummary(r.diagnostics).includes('SIMULATED-25.0.1020.0'));assert.ok(diagnosticSummary(r.diagnostics).includes(r.diagnostics.dumpNotApplicable!.reason));
 assert.equal(appendDiagnosticReceipt([r],r).length,1);assert.throws(()=>appendDiagnosticReceipt([r],{...r,descriptionAfter:'changed'}),/conflicts/);
 const noAcceptance=structuredClone(r);noAcceptance.diagnostics.userLog.buildAssociation!.acceptedByUserRefs=[];assert.ok(diagnosticMaintenanceGaps(noAcceptance,base).some(g=>g.includes('user acceptance')));
 const noDump=structuredClone(r);delete noDump.diagnostics.dumpNotApplicable;assert.ok(diagnosticMaintenanceGaps(noDump,base).some(g=>g.includes('not-applicable')));
});
test('old attachment replacement, comment/Description edits and corrupt final log downloads reject',t=>{
 const {base,r}=fixture(t);const replaced=structuredClone(r);replaced.after[0].href+='changed';assert.ok(diagnosticMaintenanceGaps(replaced,base).some(g=>g.includes('Append-only')));
 const text=structuredClone(r);text.descriptionAfter+='changed';text.comment.observed+='edit';assert.ok(diagnosticMaintenanceGaps(text,base).some(g=>g.includes('Description')));assert.ok(diagnosticMaintenanceGaps(text,base).some(g=>g.includes('comment')));
 fs.writeFileSync(path.join(base,'download.log'),'wrong');assert.ok(diagnosticMaintenanceGaps(r,base).some(g=>g.includes('Downloaded log bytes')));
});
test('recorder binds diagnostics before writes and appends idempotently without losing guide/fix history',t=>{
 const {base,r}=fixture(t);const manifest={source:'spec',fullBuild:r.diagnostics.replay.build,featureName:'Synthetic',shortDescription:'PDR25.0.11 - [AIAgent][UI] Synthetic',description:r.descriptionAfter,ebugTarget:{product:'PowerDirector',productId:'4',project:'Synthetic',templateId:'23147',version:'25.0.11',buildNo:'1020'},uploadFiles:[{path:'Original.mkv',group:'recording'}, {path:'user.log',group:'diagnostic',sha256:r.added.sha256,bytes:r.added.bytes}],pdrDiagnostics:r.diagnostics,ebug:{bugCode:r.bugCode,fixVerifications:[{id:'keep'}]},remoteComments:[{purpose:'guide index',text:'Keep prior guide index',readback:'synthetic receipt'}]};
 const mf=path.join(base,'manifest.json'),rf=path.join(base,'receipt.json'),cf=path.join(base,'config.json');fs.writeFileSync(mf,JSON.stringify(manifest));fs.writeFileSync(rf,JSON.stringify(r));const config={outputDir:base,bugCode:r.bugCode,bugUrl:r.bugUrl,severity:'3 Normal',diagnosticMaintenanceReceiptPath:rf};fs.writeFileSync(cf,JSON.stringify(config));
 const run=()=>spawnSync(process.execPath,['--import',import.meta.resolve('tsx'),fileURLToPath(new URL('../scripts/record-published-ebug.ts',import.meta.url)),cf],{encoding:'utf8'});
 const bytes=fs.readFileSync(mf);manifest.pdrDiagnostics.userLog.build='wrong';fs.writeFileSync(mf,JSON.stringify(manifest));const invalid=fs.readFileSync(mf);assert.notEqual(run().status,0);assert.deepEqual(fs.readFileSync(mf),invalid);assert.equal(fs.existsSync(path.join(base,'published-ebug.md')),false);
 fs.writeFileSync(mf,bytes);const redirected=JSON.parse(bytes.toString());const other=path.join(base,'different');fs.mkdirSync(other);fs.writeFileSync(path.join(other,'user.log'),'wrong staged bytes');redirected.uploadFiles[1].path=path.join(other,'user.log');fs.writeFileSync(mf,JSON.stringify(redirected));const redirectedBefore=fs.readFileSync(mf);assert.notEqual(run().status,0);assert.deepEqual(fs.readFileSync(mf),redirectedBefore);assert.equal(fs.existsSync(path.join(base,'published-ebug.md')),false);
 fs.writeFileSync(mf,bytes);const result=run();assert.equal(result.status,0,result.stderr);assert.equal(run().status,0);const saved=JSON.parse(fs.readFileSync(mf,'utf8'));assert.equal(saved.diagnosticMaintenanceReceipts.length,1);assert.ok(fs.readFileSync(path.join(base,'published-ebug.md'),'utf8').includes(r.comment.observed));assert.deepEqual(saved.ebug.fixVerifications,[{id:'keep'}]);assert.ok(fs.readFileSync(path.join(base,'published-ebug.md'),'utf8').includes('Keep prior guide index'));assert.equal(saved.ebug.publishVerification.allExpectedAttachmentsVisible,false);
});

test('missing declarations, duplicate or reordered baseline and pre-comment downloads cannot certify maintenance',t=>{
 const {base,r}=fixture(t);const missing=structuredClone(r);missing.diagnostics.userLog.status='missing';missing.diagnostics.userLog.reason='Not collected';assert.ok(diagnosticMaintenanceGaps(missing,base).some(g=>g.includes('requires an attached')));
 const duplicate=structuredClone(r);duplicate.before.push({...duplicate.before[0]});duplicate.after.splice(1,0,{name:'unrelated.zip',href:'https://example.invalid/other'});assert.ok(diagnosticMaintenanceGaps(duplicate,base).some(g=>g.includes('Append-only')));
 const reordered=structuredClone(r);reordered.after.reverse();assert.ok(diagnosticMaintenanceGaps(reordered,base).some(g=>g.includes('Append-only')));
 const stale=structuredClone(r);stale.download.downloadedAt='2026-10-21T10:00:00+08:00';assert.ok(diagnosticMaintenanceGaps(stale,base).some(g=>g.includes('after saved comment')));
});
