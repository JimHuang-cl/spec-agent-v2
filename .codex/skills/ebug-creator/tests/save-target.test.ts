import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {saveTargetGaps,saveOutcomeGaps,type SaveTarget} from '../scripts/save-target.ts';
const ticket=():SaveTarget=>({intent:'ticket-save',target:{locator:'Actions footer > button[type="submit"] exact Save',matches:1,visible:true,enabled:true,text:' Save',type:'submit',localContext:'Actions Save Back without save',formHasDescription:true}});
test('IF3 Actions submit accepts the intended ticket save, never a bare Save ambiguity',()=>{
 assert.deepEqual(saveTargetGaps(ticket()),[]);
 const x=ticket();x.target.matches=2;assert.ok(saveTargetGaps(x).length);
 x.target.matches=1;x.target.locator='getByRole("button", {name:"Save"}).first()';assert.ok(saveTargetGaps(x).length);
});
test('same-form Profile button cannot satisfy ticket save even when unique',()=>{
 const x=ticket();x.target.type='button';x.target.localContext='Profile Delete Save Save as New Profile';assert.ok(saveTargetGaps(x).some(g=>g.includes('reject Profile')));
 x.target.type='submit';assert.ok(saveTargetGaps(x).length); // submit alone is not identity
 x.target.localContext='Save';assert.ok(saveTargetGaps(x).length);
 x.target.localContext='Actions Save Back without save';x.target.formHasDescription=false;assert.ok(saveTargetGaps(x).length);
});
function profile(t:test.TestContext){
 const base=fs.mkdtempSync(path.join(os.tmpdir(),'ebug-save-'));t.after(()=>fs.rmSync(base,{recursive:true,force:true}));
 const data=Buffer.from('{"synthetic":true,"profile":"Synthetic Profile"}\n');fs.writeFileSync(path.join(base,'backup.json'),data);
 const x=ticket();x.intent='profile-save';x.target.type='button';x.target.localContext='Profile Delete Save Save as New Profile';x.profile={name:'Synthetic Profile',authorized:true,backup:{profileName:'Synthetic Profile',path:path.join(base,'backup.json'),bytes:data.length,sha256:createHash('sha256').update(data).digest('hex'),verified:true,freshnessVerified:true,source:'server-revision'}};
 return {x,base};
}
test('named Profile scope requires a verifiable fresh backup, not historical ticket data',t=>{
 const {x}=profile(t);
 assert.deepEqual(saveTargetGaps(x),[]);
 x.profile!.backup.source='ticket-ProfileData';assert.ok(saveTargetGaps(x).length);
 x.profile!.backup.source='server-revision';x.profile!.backup.freshnessVerified=false;assert.ok(saveTargetGaps(x).length);
 x.profile!.backup.freshnessVerified=true;x.profile!.backup.profileName='Other Profile';assert.ok(saveTargetGaps(x).length);
 x.profile!.backup.profileName=x.profile!.name;x.profile!.authorized=false;assert.ok(saveTargetGaps(x).length);
});
test('runtime booleans and malformed targets fail closed instead of accepting truthy strings',()=>{
 for(const field of ['visible','enabled','formHasDescription'])for(const value of ['false','true',1,{},[],null]){
  const x:any=ticket();x.target[field]=value;assert.ok(saveTargetGaps(x).length,field+': '+JSON.stringify(value));
 }
 for(const x of [null,{},[],{intent:'ticket-save',target:null},{intent:'unknown',target:ticket().target}])assert.ok(saveTargetGaps(x as SaveTarget).length);
 for(const locator of ['Save.first()','Save.last()','Save. first()','Save.nth(1)','button:nth-of-type(1)','button:first-child','button:last-of-type','Save >> nth=0','Save >> nth = 0','']){
  const x=ticket();x.target.locator=locator;assert.ok(saveTargetGaps(x).length);
 }
 const x:any=ticket();x.target.text=5;assert.ok(saveTargetGaps(x).length);x.target.text='Save';x.target.localContext={};assert.ok(saveTargetGaps(x).length);
});
test('Profile Save rejects submit/reset controls, mixed Actions scope and absent Description form',t=>{
 const {x}=profile(t);
 for(const type of ['submit','reset','']){x.target.type=type;assert.ok(saveTargetGaps(x).length);}
 x.target.type='button';x.target.localContext='Actions Profile Save as New Profile';assert.ok(saveTargetGaps(x).length);
 x.target.localContext='Profile Save as New Profile';x.target.formHasDescription=false;assert.ok(saveTargetGaps(x).length);
});
test('Profile backup checks actual file bytes, not only a plausible hash declaration',t=>{
 const {x,base}=profile(t),b=x.profile!.backup;
 assert.deepEqual(saveTargetGaps(x),[]);
 b.sha256='f'.repeat(64);assert.ok(saveTargetGaps(x).some(g=>g.includes('backup file')));
 b.sha256=createHash('sha256').update(fs.readFileSync(b.path)).digest('hex');b.bytes++;assert.ok(saveTargetGaps(x).length);b.bytes--;
 fs.writeFileSync(b.path,'changed');assert.ok(saveTargetGaps(x).length);
 b.path=base;assert.ok(saveTargetGaps(x).length);b.path=path.join(base,'missing');assert.ok(saveTargetGaps(x).length);
 b.bytes=0;assert.ok(saveTargetGaps(x).length);b.bytes=17*1024*1024;assert.ok(saveTargetGaps(x).length);
});
test('CLI resolves backup paths beside config and keeps historical/authorization gaps and failures',t=>{
 const {x,base}=profile(t);x.profile!.backup.path='backup.json';
 const file=path.join(base,'observed.json');fs.writeFileSync(file,JSON.stringify(x));
 const script=fileURLToPath(new URL('../scripts/save-target.ts',import.meta.url));
 const run=(args:string[])=>spawnSync(process.execPath,['--import',import.meta.resolve('tsx'),script,...args],{cwd:os.tmpdir(),encoding:'utf8',windowsHide:true});
 let r=run([file]);assert.equal(r.status,0,r.stderr);assert.deepEqual(JSON.parse(r.stdout).gaps,[]);
 x.profile!.backup.source='ticket-ProfileData';fs.writeFileSync(file,JSON.stringify(x));r=run([file]);assert.equal(r.status,2);assert.ok(JSON.parse(r.stdout).gaps.length);
 x.profile!.backup.source='server-revision';x.profile!.authorized=false;fs.writeFileSync(file,JSON.stringify(x));assert.equal(run([file]).status,2);
 fs.writeFileSync(file,'invalid');assert.equal(run([file]).status,1);assert.equal(run([]).status,1);assert.equal(run([file,'unexpected']).status,1);
});
test('empty or unknown save outcome is not a successful observation',()=>{
 assert.ok(saveOutcomeGaps('ticket-save','').length);
 assert.ok(saveOutcomeGaps('unknown' as SaveTarget['intent'],'Saved').length);
});
test('unexpected Profile success is not ticket-save completion',()=>{
 assert.ok(saveOutcomeGaps('ticket-save','Success: Save Profile success.').length);
 assert.ok(saveOutcomeGaps('ticket-save','Success: Save\n Profile\t success.').length);
 assert.deepEqual(saveOutcomeGaps('profile-save','Save Profile success.'),[]);
 assert.deepEqual(saveOutcomeGaps('ticket-save','Returned to ticket view'),[]); // still needs exact remote readback
});
test('zero/multiple/noninteger targets and disabled controls never form a unique usable Save',()=>{
 for(const matches of [0,2,-1,1.5,'1',true,null]){
  const x:any=ticket();x.target.matches=matches;assert.ok(saveTargetGaps(x).length,JSON.stringify(matches));
 }
 for(const field of ['visible','enabled']){
  const x=ticket();x.target[field as 'visible'|'enabled']=false;assert.ok(saveTargetGaps(x).length);
 }
 for(const text of ['Save as New Profile','Save Profile','Save and submit later','Back without save']){
  const x=ticket();x.target.text=text;assert.ok(saveTargetGaps(x).length,text);
 }
});
test('Profile authorization and backup verification require literal true and preserve historical-source holds',t=>{
 const {x}=profile(t);
 for(const [field,values] of [['authorized',['true','false',1,{},null,false]],['verified',['true','false',1,{},null,false]],['freshnessVerified',['true','false',1,{},null,false]]] as const){
  for(const value of values){
   const copy:any=JSON.parse(JSON.stringify(x));
   if(field==='authorized')copy.profile[field]=value;else copy.profile.backup[field]=value;
   assert.ok(saveTargetGaps(copy).length,field+': '+JSON.stringify(value));
  }
 }
 x.profile!.backup.source='ticket-ProfileData';
 assert.ok(saveTargetGaps(x).some(g=>g.includes('historical ticket ProfileData')));
});
test('real backup size limits are inclusive at 16 MiB and reject empty/oversized files without altering bytes',t=>{
 const {x}=profile(t),b=x.profile!.backup;
 const bind=(data:Buffer)=>{fs.writeFileSync(b.path,data);b.bytes=data.length;b.sha256=createHash('sha256').update(data).digest('hex');};
 bind(Buffer.alloc(16*1024*1024,0x61));assert.deepEqual(saveTargetGaps(x),[]);
 assert.equal(createHash('sha256').update(fs.readFileSync(b.path)).digest('hex'),b.sha256);
 bind(Buffer.alloc(16*1024*1024+1,0x61));assert.ok(saveTargetGaps(x).length);
 bind(Buffer.alloc(0));assert.ok(saveTargetGaps(x).length);
 bind(Buffer.from('x'));assert.deepEqual(saveTargetGaps(x),[]);
 b.bytes=1.5;assert.ok(saveTargetGaps(x).length);
});
