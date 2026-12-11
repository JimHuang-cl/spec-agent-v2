import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {fileURLToPath} from 'node:url';
import {prepareHumanDelivery,humanDeliveryGaps,type HumanPlan} from '../scripts/human-delivery.ts';
import {stageTaggedFiles,attachmentPolicyGaps} from '../scripts/attachment-policy.ts';
import {attachmentTagGaps} from '../scripts/attachment-maintenance.ts';
import {prepareSourceBundle,SOURCE_LIMIT,type SourcePlan} from '../scripts/source-bundle.ts';

function fixture(t:test.TestContext){const root=fs.mkdtempSync(path.join(os.tmpdir(),'ebug-portable-'));t.after(()=>fs.rmSync(root,{recursive:true,force:true}));return root;}

test('a moved image delivery resolves relative originals against its declared base and still detects changed originals',t=>{
 const root=fixture(t),first=path.join(root,'first'),second=path.join(root,'second'),source=path.join(first,'sources');fs.mkdirSync(source,{recursive:true});
 const examples=fileURLToPath(new URL('../examples/',import.meta.url));
 const plan=JSON.parse(fs.readFileSync(path.join(examples,'human-delivery.sample.json'),'utf8')) as HumanPlan;
 fs.copyFileSync(path.join(examples,plan.images[0].path),path.join(source,'synthetic.png'));plan.images[0].path='synthetic.png';
 const result=prepareHumanDelivery(plan,source,path.join(first,'delivery'));
 result.humanDelivery.images[0].originalPath='../sources/synthetic.png';
 fs.cpSync(first,second,{recursive:true});const base=path.join(second,'delivery');
 assert.deepEqual(humanDeliveryGaps(result.humanDelivery,base,result.attachments,result.description),[]);
 fs.writeFileSync(path.join(second,'sources/synthetic.png'),'changed original');
 assert.ok(humanDeliveryGaps(result.humanDelivery,base,result.attachments,result.description).some(g=>g.includes('Original image changed')));
});

test('moved tagged Source and Log copies retain relative provenance and current role tags',t=>{
 const root=fixture(t),first=path.join(root,'first'),second=path.join(root,'second'),source=path.join(first,'sources');fs.mkdirSync(source,{recursive:true});
 fs.writeFileSync(path.join(source,'project.pds'),'synthetic project');fs.writeFileSync(path.join(source,'log.txt'),'synthetic log');
 const attachments=stageTaggedFiles([{path:'project.pds',role:'source-project',sourceRefs:['synthetic']},{path:'log.txt',role:'user-log',sourceRefs:['synthetic']}],source,path.join(first,'delivery'));
 attachments.forEach((a,n)=>a.taggedSource.originalPath='../sources/'+(n?'log.txt':'project.pds'));
 fs.cpSync(first,second,{recursive:true});const base=path.join(second,'delivery'),issue={attachmentPolicy:'rd-evidence-v1',source:'spec',attachments};
 assert.deepEqual(attachmentTagGaps(attachments),[]);assert.deepEqual(attachmentPolicyGaps(issue,base),[]);
 fs.writeFileSync(path.join(second,'sources/project.pds'),'changed');
 assert.ok(attachmentPolicyGaps(issue,base).some(g=>g.includes('Tagged original bytes missing/changed')));
});

for(const variant of ['spec','focus'] as const)test('moved '+variant+' crops verify against the relocated original pixels',t=>{
 const root=fixture(t),first=path.join(root,'first'),source=path.join(first,'sources'),second=path.join(root,'second');fs.mkdirSync(source,{recursive:true});
 const examples=fileURLToPath(new URL('../examples/',import.meta.url)),plan=JSON.parse(fs.readFileSync(path.join(examples,'human-delivery.sample.json'),'utf8')) as HumanPlan;
 fs.writeFileSync(path.join(source,'synthetic.png'),Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAYAAABytg0kAAAAE0lEQVR4nGP4z8DwHwwZGP6DAQBJyAn3FGMynQAAAABJRU5ErkJggg==','base64'));plan.deliveryPolicy=variant==='spec'?'legacy-v1':'rd-evidence-v1';
 plan.images=[{path:'synthetic.png',tag:variant==='spec'?'Spec':'Result',caption:'Synthetic crop only',sourceRefs:['synthetic'],...(variant==='spec'?{crop:{x:0,y:0,width:1,height:1,visuallyChecked:true,requirementIds:['SYNTHETIC']}}:{focus:{x:0,y:0,width:1,height:1,visuallyChecked:true,sourceRefs:['synthetic focus']},annotation:{width:1,height:1,boxes:[{x:0,y:0,width:1,height:1}],visuallyChecked:true,sourceRefs:['synthetic']}})}];
 const result=prepareHumanDelivery(plan,source,path.join(first,'delivery'));result.humanDelivery.images.forEach(im=>im.originalPath='../sources/synthetic.png');fs.cpSync(first,second,{recursive:true});
 assert.deepEqual(humanDeliveryGaps(result.humanDelivery,path.join(second,'delivery'),result.attachments,result.description),[]);
 result.humanDelivery.images[0].originalPath='../sources/missing.png';
 assert.ok(humanDeliveryGaps(result.humanDelivery,path.join(second,'delivery'),result.attachments,result.description).some(g=>g.includes('crop invalid')));
});

test('Source inventories exceeding 100MB are rejected before reading any member, without partial output',t=>{
 const root=fixture(t),small=path.join(root,'small.txt'),large=path.join(root,'large.txt'),out=path.join(root,'out');
 fs.writeFileSync(small,'first');fs.closeSync(fs.openSync(large,'w'));fs.truncateSync(large,SOURCE_LIMIT);
 const original=fs.readFileSync;let reads=0;
 t.mock.method(fs,'readFileSync',(file:fs.PathOrFileDescriptor,options?:any)=>{if(file===small||file===large)reads++;return original(file,options);});
 const plan:SourcePlan={policy:'source-zip-v1',id:'SIZE',files:[small,large].map((p,n)=>({path:p,member:n?'large.txt':'small.txt',sourceRefs:['synthetic sparse size fixture']}))};
 assert.throws(()=>prepareSourceBundle(plan,root,out),/below 100 MB/);assert.equal(reads,0);assert.equal(fs.existsSync(out),false);
});

test('Source ZIP and direct exception receipts can merge into tagged draft delivery without a missing-role gap',t=>{
 const root=fixture(t);fs.writeFileSync(path.join(root,'source.txt'),'synthetic source');
 const plan:SourcePlan={policy:'source-zip-v1',id:'ROLE',files:[{path:'source.txt',member:'source.txt',sourceRefs:['synthetic']}]};
 for(const direct of [false,true]){
  const receipt=prepareSourceBundle({...plan,...(direct?{singleFileException:{reason:'synthetic independent file',userMessageRef:'synthetic',userMessage:'synthetic direct delivery grant'}}:{})},root,path.join(root,direct?'direct':'zip'));
  assert.deepEqual(attachmentTagGaps(receipt.attachments),[]);const first=receipt.attachments[0];assert.ok('role' in first);assert.equal(first.role,'source');
 }
});
