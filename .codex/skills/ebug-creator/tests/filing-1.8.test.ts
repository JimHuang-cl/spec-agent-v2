import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {descriptionLanguageGaps} from '../scripts/description.ts';
import {saveTargetGaps,saveOutcomeGaps,type SaveTarget} from '../scripts/save-target.ts';
import {appendFilingReceipt,formalLinkGaps,nextFilingAction,reconcileFilingState,type FilingState} from '../scripts/filing-state.ts';
import {prepareHumanDelivery,humanDeliveryGaps} from '../scripts/human-delivery.ts';
import {fileURLToPath} from 'node:url';
import YAML from 'yaml';
import {commonCanvasGaps} from '../scripts/comparison-gallery.ts';
const policy={policy:'english-v1' as const};
test('skill metadata and package locks remain consistent and documented policy links resolve',()=>{
 const root=fileURLToPath(new URL('../',import.meta.url)),skill=fs.readFileSync(path.join(root,'SKILL.md'),'utf8');
 const meta=YAML.parse(skill.match(/^---\r?\n([\s\S]*?)\r?\n---/)![1]);
 assert.equal(meta.name,'ebug-creator');assert.ok(meta.description.length<=1024);assert.ok(!/[<>]/.test(meta.description));assert.ok(!/^\[TODO:/m.test(skill));
 const pkg=JSON.parse(fs.readFileSync(path.join(root,'package.json'),'utf8')),lock=JSON.parse(fs.readFileSync(path.join(root,'package-lock.json'),'utf8'));
 assert.equal(pkg.version,lock.version);assert.equal(pkg.version,lock.packages[''].version);
 for(const name of ['references/filing-integrity.md','CHANGELOG.md','examples/human-delivery-english.sample.json'])assert.ok(fs.statSync(path.join(root,name)).isFile());
});
test('comparison canvases reject independently resized pixel extents',()=>{
 const a=Buffer.alloc(24);Buffer.from('89504e470d0a1a0a','hex').copy(a);a.writeUInt32BE(100,16);a.writeUInt32BE(80,20);
 const b=Buffer.from(a);b.writeUInt32BE(120,16);
 const images=[{path:'before',tag:'Before',comparisonId:'pair',caption:'Before',sourceRefs:['synthetic']},{path:'after',tag:'After',comparisonId:'pair',caption:'After',sourceRefs:['synthetic']}];
 assert.deepEqual(commonCanvasGaps(images,()=>a),[]);assert.ok(commonCanvasGaps(images,name=>name==='before'?a:b).length);
});
test('current documented fixture generates English Description with byte-checked HTML members',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'ebug-english-'));
 try{
  const plan=JSON.parse(fs.readFileSync(new URL('../examples/human-delivery-english.sample.json',import.meta.url),'utf8'));
  const deliveryDir=path.join(dir,'delivery');
  const output=prepareHumanDelivery(plan,fileURLToPath(new URL('../examples/',import.meta.url)),deliveryDir);
  assert.deepEqual(descriptionLanguageGaps(output.description,'spec',output.languagePolicy),[]);
  assert.deepEqual(humanDeliveryGaps(output.humanDelivery,deliveryDir,output.attachments,output.description),[]);
  assert.ok(!output.description.includes(plan.limitations[0]));
  assert.ok(fs.readFileSync(path.join(deliveryDir,output.humanDelivery.htmlPath),'utf8').includes(plan.limitations[0]));
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});
test('English policy permits only Chinese summary sections, with explicit literal exceptions',()=>{
 const body='Environment:\nWindows 11\n\nSummary:\n實際：變小\n預期：保留\n\nResult:\nThe preview shrinks.\n中文摘要：預覽變小。\n\nExpect Result:\nKeep maximized size.\n中文摘要：保留最大化大小。\n\nAttachments:\nEvidence: "原圖.png"';
 assert.ok(descriptionLanguageGaps(body,'spec',policy).length);
 assert.deepEqual(descriptionLanguageGaps(body,'spec',{...policy,exceptions:[{literal:'原圖.png',reason:'Retained original filename',sourceRef:'inventory'}]}),[]);
 for(const section of ['Environment','Preconditions','Repro Steps','Reproducibility / Scope','Attachments','Result','Expect Result'])assert.ok(descriptionLanguageGaps(section+':\n中文敘述','spec',policy).length);
 assert.deepEqual(descriptionLanguageGaps('任意 RD 原文','rd-pm',policy),[]);
 assert.deepEqual(descriptionLanguageGaps('歷史未標記','spec'),[]);
 assert.ok(descriptionLanguageGaps('Environment:\n中文','spec',{...policy,exceptions:[{literal:'中文',reason:'',sourceRef:''}]}).length);
});
test('dedicated linked form accepts a single code without Description; wrong form and profile outcome fail',()=>{
 const input:SaveTarget={intent:'linked-bug-save',linked:{bugCode:'VDE261028P0039',formFields:['BugCode']},target:{locator:'form#EditLinkedBug button[type=submit]',matches:1,visible:true,enabled:true,text:'Save',type:'submit',localContext:'Edit Linked Bug',formHasDescription:false}};
 assert.deepEqual(saveTargetGaps(input),[]);
 for(const patch of [{formHasDescription:true},{matches:2},{localContext:'Profile Edit Linked Bug'},{localContext:'Actions Back without save'}])assert.ok(saveTargetGaps({...input,target:{...input.target,...patch}}).length);
 assert.ok(saveTargetGaps({...input,linked:{...input.linked!,bugCode:'VDE261028P0039,VDE261028P0040'}}).length);
 assert.ok(saveOutcomeGaps('linked-bug-save','Save Profile success').length);
});
test('formal links require age, conditions, result sources and preserve removals',()=>{
 const input={createdAt:'2026-01-01T00:00:00Z',asOf:'2026-10-30T00:00:00Z',conditionsVerySimilar:true,resultsVerySimilar:true,removedByUser:false,sourceRefs:['observed-search']};
 assert.deepEqual(formalLinkGaps(input),[]);
 for(const patch of [{createdAt:'2024-01-01'},{createdAt:'2027-01-01'},{conditionsVerySimilar:false},{resultsVerySimilar:false},{removedByUser:true},{sourceRefs:[]}])assert.ok(formalLinkGaps({...input,...patch}).length);
});
test('receipts retain append-only history; current state resolves pending only from supplied observations',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'ebug-180-'));
 try{
  fs.writeFileSync(path.join(dir,'evidence.html'),'original bytes');const file=path.join(dir,'ledger.jsonl');
  const state:FilingState={bugCode:'VDE261028P0039',create:'succeeded',textFields:'verified',attachments:'pending',linkedBugs:[],complete:true};
  assert.equal(reconcileFilingState(state).complete,false);assert.equal(nextFilingAction(state),'reconcile/readback');
  const first=appendFilingReceipt(file,{draftVersion:'r5',state,attachments:['evidence.html'],observationRefs:['receipt']},dir);const before=fs.readFileSync(file,'utf8');
  const last=appendFilingReceipt(file,{draftVersion:'r5',state:{...state,attachments:'verified'},attachments:['evidence.html'],observationRefs:['fresh-download']},dir);
  assert.ok(fs.readFileSync(file,'utf8').startsWith(before));assert.equal(first.skillVersion,JSON.parse(fs.readFileSync(new URL('../package.json',import.meta.url),'utf8')).version);assert.equal(last.state.complete,true);assert.deepEqual(last.state.linkedBugs,[]);assert.equal(last.attachments[0].sha256.length,64);
  assert.equal(nextFilingAction({...state,bugCode:'',create:'uncertain'}),'reconcile/readback');
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});
