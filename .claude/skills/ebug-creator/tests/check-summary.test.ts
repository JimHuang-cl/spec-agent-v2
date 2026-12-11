import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {sha256} from '../scripts/batch.ts';
import {workflowFixture} from './workflow-fixture.ts';
const root=fileURLToPath(new URL('../',import.meta.url));
const cli=(args:string[])=>spawnSync(process.execPath,['--import','tsx','scripts/batch.ts',...args],{cwd:root,encoding:'utf8'});
test('summary saves the exact legacy gaps/digest, bounds held IDs and retains exit 2',t=>{
 const base=fs.mkdtempSync(path.join(os.tmpdir(),'ebug-check-summary-'));t.after(()=>fs.rmSync(base,{recursive:true,force:true}));
 const batch=JSON.parse(fs.readFileSync(path.join(root,'examples/batch.sample.json'),'utf8')),original=batch.issues[0],finding=batch.findings[0];
 batch.issues=Array.from({length:30},(_,n)=>({...structuredClone(original),id:'issue-'+n,findingIds:['finding-'+n]}));
 batch.findings=Array.from({length:30},(_,n)=>({...structuredClone(finding),id:'finding-'+n,issueIds:['issue-'+n]}));
 const file=path.join(base,'batch.json'),report=path.join(base,'full.json');fs.writeFileSync(file,JSON.stringify(batch));
 const legacy=cli(['check',file]),summary=cli(['check',file,'--summary',report]);
 assert.equal(legacy.status,2,legacy.stderr);assert.equal(summary.status,2,summary.stderr);
 assert.equal(fs.readFileSync(report,'utf8'),legacy.stdout);
 const full=JSON.parse(legacy.stdout),s=JSON.parse(summary.stdout),held=Object.entries(full.gaps).filter(([,g])=>(g as string[]).length);
 assert.equal(s.batchDigest,full.batchDigest);assert.equal(s.issuesWithGaps,held.length);assert.equal(s.gapCount,Object.values(full.gaps).reduce((n:number,g)=>n+(g as string[]).length,0));assert.deepEqual(s.heldIds,held.slice(0,20).map(([id])=>id));assert.equal(s.additionalHeldIds,10);assert.equal(s.reportSha256,sha256(legacy.stdout));assert.equal(s.publicationAuthorized,false);
 const again=cli(['check',file,'--summary',report]);assert.equal(again.status,1);assert.equal(again.stdout,'');assert.equal(fs.readFileSync(report,'utf8'),legacy.stdout);
 const invalid=cli(['check',file,'--summary']);assert.equal(invalid.status,1);assert.equal(invalid.stdout,'');
});
test('summary retains exit 0 for locally eligible legacy content and exit 1 for malformed input',t=>{
 const f=workflowFixture(t),file=path.join(f.base,'batch.json'),report=path.join(f.base,'check.json');
 // This retained synthetic fixture has a valid replay and dedupe with no live authority.
 f.b.issues[0].dedupe.beforeFile=['synthetic current search'];fs.writeFileSync(file,JSON.stringify(f.b));
 const legacy=cli(['check',file]),summary=cli(['check',file,'--summary',report]);
 assert.equal(legacy.status,0,legacy.stdout+legacy.stderr);assert.equal(summary.status,0,summary.stdout+summary.stderr);assert.equal(fs.readFileSync(report,'utf8'),legacy.stdout);assert.equal(JSON.parse(summary.stdout).status,'passed');
 fs.writeFileSync(file,'{');const malformed=cli(['check',file,'--summary',path.join(f.base,'bad.json')]);assert.equal(malformed.status,1);assert.equal(fs.existsSync(path.join(f.base,'bad.json')),false);
});
test('summary refuses missing evidence output collisions before creating a file',t=>{
 const f=workflowFixture(t),file=path.join(f.base,'batch.json'),missing=path.join(f.base,'Missing-evidence.json');
 f.b.issues[0].attachments[0].path='Missing-evidence.json';fs.writeFileSync(file,JSON.stringify(f.b));
 const inputBytes=fs.readFileSync(file),outputs=[missing,path.join(f.base,'sub','..','Missing-evidence.json')];
 if(process.platform==='win32')outputs.push(path.join(f.base,'missing-EVIDENCE.json'));
 for(const output of outputs){
  const result=cli(['check',file,'--summary',output]);
  assert.equal(result.status,1,result.stderr);assert.equal(result.stdout,'');assert.match(result.stderr,/Output overlaps a checked input/);assert.equal(fs.existsSync(missing),false);assert.deepEqual(fs.readFileSync(file),inputBytes);
 }
});
test('summary refuses directory aliases of missing inputs in either direction',t=>{
 const f=workflowFixture(t),real=path.join(f.base,'real'),alias=path.join(f.base,'alias'),file=path.join(f.base,'batch.json');
 fs.mkdirSync(real);fs.symlinkSync(real,alias,process.platform==='win32'?'junction':'dir');
 const missing=path.join(real,'missing.json');
 for(const [input,output]of [[missing,path.join(alias,'missing.json')],[path.join(alias,'missing.json'),missing]]){
  f.b.issues[0].attachments[0].path=input;fs.writeFileSync(file,JSON.stringify(f.b));const before=fs.readFileSync(file);
  const result=cli(['check',file,'--summary',output]);assert.equal(result.status,1,result.stderr);assert.equal(result.stdout,'');assert.match(result.stderr,/Output overlaps a checked input/);assert.equal(fs.existsSync(missing),false);assert.deepEqual(fs.readFileSync(file),before);
 }
});
test('summary refuses Windows alternate streams before creating the base evidence file',{skip:process.platform!=='win32'},t=>{
 const f=workflowFixture(t),file=path.join(f.base,'batch.json'),missing=path.join(f.base,'missing.json');
 f.b.issues[0].attachments[0].path=missing;fs.writeFileSync(file,JSON.stringify(f.b));
 const result=cli(['check',file,'--summary',missing+':report']);assert.equal(result.status,1,result.stderr);assert.equal(result.stdout,'');assert.match(result.stderr,/alternate data streams/);assert.equal(fs.existsSync(missing),false);assert.equal(fs.existsSync(missing+':report'),false);
});
test('separate filenames and unused directory aliases remain valid report destinations',t=>{
 const f=workflowFixture(t),real=path.join(f.base,'real'),alias=path.join(f.base,'alias'),file=path.join(f.base,'batch.json'),missing=path.join(f.base,'evidence.json');
 fs.mkdirSync(real);fs.symlinkSync(real,alias,process.platform==='win32'?'junction':'dir');f.b.issues[0].attachments[0].path=missing;fs.writeFileSync(file,JSON.stringify(f.b));
 const legacy=cli(['check',file]);assert.equal(legacy.status,2,legacy.stderr);
 for(const output of [missing+'.',missing+' ',path.join(alias,'unrelated-report.json')]){
  const result=cli(['check',file,'--summary',output]);assert.equal(result.status,2,result.stderr);assert.equal(fs.readFileSync(output,'utf8'),legacy.stdout);assert.equal(fs.existsSync(missing),false);
 }
});
test('dangling declared input links and link chains cannot create missing report targets',t=>{
 const f=workflowFixture(t),file=path.join(f.base,'batch.json'),target=path.join(f.base,'target.json'),first=path.join(f.base,'first-link'),second=path.join(f.base,'second-link');
 fs.symlinkSync(target,first,process.platform==='win32'?'junction':'file');fs.symlinkSync(first,second,process.platform==='win32'?'junction':'file');
 for(const input of [first,second]){
  f.b.issues[0].attachments[0].path=input;fs.writeFileSync(file,JSON.stringify(f.b));const before=fs.readFileSync(file);
  const result=cli(['check',file,'--summary',target]);assert.equal(result.status,1,result.stderr);assert.equal(result.stdout,'');assert.match(result.stderr,/Output overlaps a checked input/);assert.equal(fs.existsSync(target),false);assert.deepEqual(fs.readFileSync(file),before);
 }
 const legacy=cli(['check',file]),output=path.join(f.base,'unrelated-report.json'),summary=cli(['check',file,'--summary',output]);assert.equal(legacy.status,2,legacy.stderr);assert.equal(summary.status,2,summary.stderr);assert.equal(fs.readFileSync(output,'utf8'),legacy.stdout);assert.equal(fs.existsSync(target),false);
});
test('missing drive inputs retain unrelated gap reports but unavailable outputs still fail',{skip:process.platform!=='win32'},t=>{
 const roots='ZYXWVUTSRQPONMLKJIHGFEDCBA'.split('').map(letter=>letter+':\\');
 const absent=roots.find(root=>{try{fs.realpathSync.native(root);return false;}catch(error){return(error as NodeJS.ErrnoException).code==='ENOENT';}});
 assert.ok(absent,'Offline Windows fixture needs an unmounted drive; never unmount one for a test');
 const f=workflowFixture(t),file=path.join(f.base,'batch.json'),missing=path.join(absent,'synthetic-not-mounted','evidence.json'),output=path.join(f.base,'report.json');
 f.b.issues[0].attachments[0].path=missing;fs.writeFileSync(file,JSON.stringify(f.b));const before=fs.readFileSync(file);
 const legacy=cli(['check',file]),summary=cli(['check',file,'--summary',output]);assert.equal(legacy.status,2,legacy.stderr);assert.equal(summary.status,2,summary.stderr);assert.equal(fs.readFileSync(output,'utf8'),legacy.stdout);assert.equal(fs.existsSync(missing),false);assert.deepEqual(fs.readFileSync(file),before);
 const unavailable=path.join(absent,'synthetic-not-mounted','report.json'),failed=cli(['check',file,'--summary',unavailable]);assert.equal(failed.status,1);assert.equal(failed.stdout,'');assert.equal(fs.existsSync(unavailable),false);assert.equal(fs.existsSync(missing),false);
});
test('Unicode filenames follow actual filesystem equivalence without case-fold false positives',t=>{
 const f=workflowFixture(t),pairs=[['\u0130.json','i\u0307.json'],['\u212a.json','k.json'],['\u00c9.json','\u00e9.json'],['\u00e9.json','e\u0301.json']];
 for(const [n,pair]of pairs.flatMap(p=>[p,[p[1],p[0]]]).entries()){
  const dir=path.join(f.base,'unicode-'+n),probe=path.join(dir,'probe');fs.mkdirSync(probe,{recursive:true});
  const [inputName,outputName]=pair;fs.writeFileSync(path.join(probe,outputName),'synthetic case probe');const aliases=fs.existsSync(path.join(probe,inputName));fs.unlinkSync(path.join(probe,outputName));
  const input=path.join(dir,inputName),output=path.join(dir,outputName),file=path.join(dir,'batch.json');
  f.b.issues[0].attachments[0].path=input;fs.writeFileSync(file,JSON.stringify(f.b));const before=fs.readFileSync(file),legacy=cli(['check',file]),result=cli(['check',file,'--summary',output]);assert.equal(legacy.status,2,legacy.stderr);
  assert.equal(result.status,aliases?1:2,result.stderr);assert.equal(fs.existsSync(input),false);assert.deepEqual(fs.readFileSync(file),before);
  if(aliases){assert.equal(result.stdout,'');assert.equal(fs.existsSync(output),false);}else assert.equal(fs.readFileSync(output,'utf8'),legacy.stdout);
 }
});
test('failed report writes discard only owned empty reservations and preserve replacement or partial data',t=>{
 const f=workflowFixture(t),file=path.join(f.base,'batch.json');fs.writeFileSync(file,JSON.stringify(f.b));const before=fs.readFileSync(file),script=path.join(root,'scripts/batch.ts');
 for(const mode of ['empty','partial','replacement','empty-replacement','late-data']){
  const output=path.join(f.base,mode+'.json');
  const code=`import fs from 'node:fs';const write=fs.writeFileSync,lstat=fs.lstatSync,output=${JSON.stringify(output)},mode=${JSON.stringify(mode)};let injected=false,cleanupChecks=0;fs.lstatSync=(file,...args)=>{if(mode==='late-data'&&injected&&file===output&&++cleanupChecks===2)write(output,'retained late bytes');return lstat(file,...args);};fs.writeFileSync=(target,...args)=>{if(!injected&&typeof target==='number'&&fs.existsSync(output)&&fs.fstatSync(target).ino===fs.statSync(output).ino){injected=true;if(mode==='partial')write(target,'retained partial bytes');if(mode==='replacement'||mode==='empty-replacement'){fs.unlinkSync(output);write(output,mode==='replacement'?'retained replacement bytes':'',{flag:'wx'});}throw Error('Injected report write failure');}return write(target,...args);};process.argv=[process.execPath,${JSON.stringify(script)},'check',${JSON.stringify(file)},'--summary',output];await import(${JSON.stringify(new URL('../scripts/batch.ts',import.meta.url).href)});`;
  const result=spawnSync(process.execPath,['--import','tsx','--input-type=module','-e',code],{cwd:root,encoding:'utf8'});assert.equal(result.status,1,result.stderr);assert.equal(result.stdout,'');assert.match(result.stderr,/Injected report write failure/);assert.deepEqual(fs.readFileSync(file),before);
  if(mode==='empty')assert.equal(fs.existsSync(output),false);
  else assert.equal(fs.readFileSync(output,'utf8'),mode==='partial'?'retained partial bytes':mode==='replacement'?'retained replacement bytes':mode==='late-data'?'retained late bytes':'');
  if(mode==='empty-replacement'||mode==='late-data')assert.match(result.stderr,/ownership could not be verified/);
 }
});
test('observed content in a reservation is preserved before initial or final content checks',t=>{
 const f=workflowFixture(t),file=path.join(f.base,'batch.json'),script=path.join(root,'scripts/batch.ts'),runFiles=new URL('../scripts/run-files.ts',import.meta.url).href,marker='External content must be preserved';fs.writeFileSync(file,JSON.stringify(f.b));const before=fs.readFileSync(file);
 for(const stage of ['after-open','after-validation','observed-then-cleared']){
  const output=path.join(f.base,stage+'.json');
  const code=`import fs from 'node:fs';const {RunFiles}=await import(${JSON.stringify(runFiles)});const open=fs.openSync,write=fs.writeFileSync,stat=fs.fstatSync,verify=RunFiles.prototype.verifyStable,output=${JSON.stringify(output)},stage=${JSON.stringify(stage)},marker=${JSON.stringify(marker)};let owned,done=false;fs.openSync=(file,...args)=>{const fd=open(file,...args);if(file===output&&args[0]==='wx'){owned=fd;if(stage==='after-open'){write(output,marker);done=true;}}return fd;};fs.fstatSync=(fd,...args)=>{if(stage==='observed-then-cleared'&&fd===owned&&!done){write(output,marker);const observed=stat(fd,...args);write(output,'');done=true;return observed;}return stat(fd,...args);};RunFiles.prototype.verifyStable=function(...args){const result=verify.apply(this,args);if(stage==='after-validation'&&owned!==undefined&&!done){write(output,marker);done=true;}return result;};process.argv=[process.execPath,${JSON.stringify(script)},'check',${JSON.stringify(file)},'--summary',output];await import(${JSON.stringify(new URL('../scripts/batch.ts',import.meta.url).href)});`;
  const result=spawnSync(process.execPath,['--import','tsx','--input-type=module','-e',code],{cwd:root,encoding:'utf8'});assert.equal(result.status,1,result.stderr);assert.equal(result.stdout,'');assert.match(result.stderr,/preserved/);assert.equal(fs.readFileSync(output,'utf8'),stage==='observed-then-cleared'?'':marker);assert.deepEqual(fs.readFileSync(file),before);
 }
});

test('renamed reservations and replacement paths stay untouched before report writing',t=>{
 const f=workflowFixture(t),file=path.join(f.base,'batch.json'),script=path.join(root,'scripts/batch.ts'),runFiles=new URL('../scripts/run-files.ts',import.meta.url).href;fs.writeFileSync(file,JSON.stringify(f.b));const before=fs.readFileSync(file);
 for(const stage of ['after-open','after-validation'])for(const replacement of ['', 'replacement data']){
  const dir=fs.mkdtempSync(path.join(f.base,'replacement-')),output=path.join(dir,'report.json'),moved=path.join(dir,'moved.json');
  const code=`import fs from 'node:fs';const {RunFiles}=await import(${JSON.stringify(runFiles)});const open=fs.openSync,verify=RunFiles.prototype.verifyStable,output=${JSON.stringify(output)},moved=${JSON.stringify(moved)};let owned,done=false;function replace(){if(!done){done=true;fs.renameSync(output,moved);fs.writeFileSync(output,${JSON.stringify(replacement)},{flag:'wx'});}}fs.openSync=(file,...args)=>{const fd=open(file,...args);if(file===output&&args[0]==='wx'){owned=fd;if(${JSON.stringify(stage)}==='after-open')replace();}return fd;};RunFiles.prototype.verifyStable=function(...args){const result=verify.apply(this,args);if(${JSON.stringify(stage)}==='after-validation'&&owned!==undefined)replace();return result;};process.argv=[process.execPath,${JSON.stringify(script)},'check',${JSON.stringify(file)},'--summary',output];await import(${JSON.stringify(new URL('../scripts/batch.ts',import.meta.url).href)});`;
  const result=spawnSync(process.execPath,['--import','tsx','--input-type=module','-e',code],{cwd:root,encoding:'utf8'});assert.equal(result.status,1,result.stderr);assert.equal(result.stdout,'');assert.match(result.stderr,/identity changed.*preserved/);assert.equal(fs.readFileSync(output,'utf8'),replacement);assert.equal(fs.statSync(moved).size,0);assert.deepEqual(fs.readFileSync(file),before);
 }
});
