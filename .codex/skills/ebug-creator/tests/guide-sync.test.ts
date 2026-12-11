import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {guideSyncGaps,indexTime,mergeGuideSyncHistory,type GuideSyncReceipt} from '../scripts/guide-sync.ts';
function fixture(t:test.TestContext){
  const base=fs.mkdtempSync(path.join(os.tmpdir(),'guide-sync-'));t.after(()=>fs.rmSync(base,{recursive:true,force:true}));
  const r=JSON.parse(fs.readFileSync(new URL('../examples/guide-sync.sample.json',import.meta.url),'utf8')) as GuideSyncReceipt;
  for(const a of [...r.before,r.addedGuide])fs.writeFileSync(path.join(base,a.name),'synthetic:'+a.name);
  return {base,r};
}
test('six preserved plus one new guide and exact index comment pass offline receipt checks',t=>{
  const {base,r}=fixture(t);assert.deepEqual(guideSyncGaps(r,base),[]);
  assert.equal(indexTime(59.999),'01:00.00');assert.equal(indexTime(156.033334),'02:36.03');
  assert.equal(mergeGuideSyncHistory([],r).length,1);assert.equal(mergeGuideSyncHistory([r],r).length,1);
  assert.throws(()=>mergeGuideSyncHistory([r],{...r,descriptionAfter:'changed'}),/different content/);
});
test('preserved original/old guide cannot be omitted, replaced or corrupted',t=>{
  const {base,r}=fixture(t);const missing=structuredClone(r);missing.downloads=missing.downloads.filter(d=>d.name!=='OldGuide.mp4');assert.ok(guideSyncGaps(missing,base).length);
  const replaced=structuredClone(r);replaced.addedGuide.name='OldGuide.mp4';assert.ok(guideSyncGaps(replaced,base).some(g=>g.includes('distinct name')));
  fs.writeFileSync(path.join(base,'Original.mkv'),'altered');assert.ok(guideSyncGaps(r,base).some(g=>g.includes('Downloaded bytes differ: Original.mkv')));
});
test('changed Description, incomplete/mismatched comment and stale guide index hold completion',t=>{
  const {base,r}=fixture(t);const changed=structuredClone(r);changed.descriptionAfter+='rewrite';assert.ok(guideSyncGaps(changed,base).some(g=>g.includes('Description')));
  const comment=structuredClone(r);comment.comment.observed+='server edit';assert.ok(guideSyncGaps(comment,base).some(g=>g.includes('Exact remote')));
  comment.comment.expected=comment.comment.observed='NewGuide.mp4 with no index';assert.ok(guideSyncGaps(comment,base).some(g=>g.includes('incomplete')));
  const stale=structuredClone(r);stale.guide.recording.index[2].seconds=2;assert.ok(guideSyncGaps(stale,base).some(g=>g.includes('chapter index')));
});
test('recorder binds maintenance receipt before writes, retains fix history and persists index idempotently',t=>{
  const {base,r}=fixture(t);const mf=path.join(base,'manifest.json'),rf=path.join(base,'receipt.json'),cf=path.join(base,'config.json');
  const manifest={source:'spec',featureName:'Synthetic',shortDescription:'PDR25.0.11 - [AIAgent][UI] Synthetic',description:r.descriptionAfter,ebugTarget:{product:'PowerDirector',productId:'4',project:'Synthetic',templateId:'23147',version:'25.0.11',buildNo:'1020',trCode:'MASTER-TR'},uploadFiles:[...r.before,r.addedGuide].map(a=>({path:a.name,sha256:a.sha256,bytes:a.bytes})),ebug:{bugCode:r.bugCode,fixVerifications:[{id:'retain'}]},history:[{event:'preserve creation receipt'}]};fs.writeFileSync(mf,JSON.stringify(manifest));fs.writeFileSync(rf,JSON.stringify(r));
  const config={outputDir:base,bugCode:r.bugCode,bugUrl:r.bugUrl,severity:'3 Normal',guideSyncReceiptPath:rf};
  const run=()=>{fs.writeFileSync(cf,JSON.stringify(config));return spawnSync(process.execPath,['--import',import.meta.resolve('tsx'),fileURLToPath(new URL('../scripts/record-published-ebug.ts',import.meta.url)),cf],{encoding:'utf8'});};
  const before=fs.readFileSync(mf);config.bugCode='VDE261020P0010';assert.notEqual(run().status,0);assert.deepEqual(fs.readFileSync(mf),before);assert.equal(fs.existsSync(path.join(base,'published-ebug.md')),false);
  config.bugCode=r.bugCode;
  fs.writeFileSync(path.join(base,'OldGuide.mp4'),'changed staged file');assert.notEqual(run().status,0);assert.deepEqual(fs.readFileSync(mf),before);assert.equal(fs.existsSync(path.join(base,'published-ebug.md')),false);
  fs.writeFileSync(path.join(base,'OldGuide.mp4'),'synthetic:OldGuide.mp4');
  const reordered=structuredClone(manifest);reordered.uploadFiles.reverse();fs.writeFileSync(mf,JSON.stringify(reordered));const reorderedBytes=fs.readFileSync(mf);assert.notEqual(run().status,0);assert.deepEqual(fs.readFileSync(mf),reorderedBytes);
  fs.writeFileSync(mf,before);const result=run();assert.equal(result.status,0,result.stderr);assert.equal(run().status,0);const saved=JSON.parse(fs.readFileSync(mf,'utf8'));assert.equal(saved.guideSyncReceipts.length,1);assert.deepEqual(saved.ebug.fixVerifications,[{id:'retain'}]);assert.deepEqual(saved.history,manifest.history);assert.equal(saved.ebug.publishVerification.allExpectedAttachmentsVisible,false,'checker must not invent observed flags');const md=fs.readFileSync(path.join(base,'published-ebug.md'),'utf8');for(const a of [...r.before,r.addedGuide])assert.ok(md.includes(a.name));assert.ok(md.includes(r.comment.observed));
  delete saved.guideSyncReceipts;saved.remoteComments=[{purpose:'prior guide index',text:'Legacy recorded guide index',readback:'historical receipt'}];fs.writeFileSync(mf,JSON.stringify(saved));config.guideSyncReceiptPath='';assert.equal(run().status,0);assert.ok(fs.readFileSync(path.join(base,'published-ebug.md'),'utf8').includes('Legacy recorded guide index'),'older recorded index survives partial updates without migration');
});
