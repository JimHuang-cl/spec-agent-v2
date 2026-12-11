import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';

test('two-skill packager rejects incomplete guard, internal output and existing checksum',t=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'ebug-share-'));
 t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
 const source=fileURLToPath(new URL('..',import.meta.url));
 const creator=path.join(root,'ebug-creator'),guard=path.join(root,'spec-agent-recording-guard');
 fs.mkdirSync(path.join(creator,'scripts'),{recursive:true});
 fs.copyFileSync(path.join(source,'scripts/package-share.py'),path.join(creator,'scripts/package-share.py'));
 fs.cpSync(path.join(source,'scripts'),path.join(creator,'scripts'),{recursive:true});
 fs.writeFileSync(path.join(creator,'package.json'),'{"version":"synthetic"}');
 for(const name of ['SKILL.md','package-lock.json','Quick-Guide.html','scripts/batch.ts','scripts/check-runtime.mjs','references/sharing.md']){
  const target=path.join(creator,name);fs.mkdirSync(path.dirname(target),{recursive:true});
  fs.copyFileSync(path.join(source,name),target);
 }
 fs.cpSync(path.join(source,'../spec-agent-recording-guard'),guard,{recursive:true});
 const output=path.join(root,'share.zip');
 const run=(destination=output)=>spawnSync('python',[path.join(creator,'scripts/package-share.py'),destination],{encoding:'utf8',env:{...process.env,NODE_PATH:path.join(source,'node_modules')}});
 assert.notEqual(run(path.join(creator,'nested.zip')).status,0);
 assert.notEqual(run(path.join(guard,'nested.zip')).status,0);
 const guide=path.join(creator,'Quick-Guide.html'),guideBytes=fs.readFileSync(guide);
 fs.unlinkSync(guide);
 assert.match(run().stderr,/Required creator file missing/);
 assert.equal(fs.existsSync(output),false);
 fs.writeFileSync(guide,guideBytes);
 const dependency=path.join(creator,'scripts/run-files.ts'),dependencyBytes=fs.readFileSync(dependency);
 fs.unlinkSync(dependency);
 assert.match(run().stderr,/Missing or external script dependency/);
 assert.equal(fs.existsSync(output),false);
 fs.writeFileSync(dependency,dependencyBytes);
 const probe=path.join(creator,'scripts/import-probe.ts');
 fs.writeFileSync(probe,'import '+JSON.stringify(path.join(creator,'scripts/run-files.ts').replaceAll('\\','/'))+';');
 assert.match(run().stderr,/Absolute script dependency is not portable/);
 assert.equal(fs.existsSync(output),false);
 fs.writeFileSync(probe,'import '+JSON.stringify(new URL('file:///'+path.join(creator,'scripts/run-files.ts').replaceAll('\\','/')).href)+';');
 assert.match(run().stderr,/Absolute script dependency is not portable/);
 assert.equal(fs.existsSync(output),false);
 for(const statement of [
  "export {x} from /* comment */ './missing-export.ts';",
  "import /* comment */ './missing-side-effect.ts';",
  "const x=import(/* comment */ './missing-dynamic.ts');",
  "const x=require('./missing-require.ts');",
  String.raw`import '\x2e/missing-escaped.ts';`,
  "const x=import(`./missing-template.ts`);",
 ]){
  fs.writeFileSync(probe,statement);
  assert.match(run().stderr,/Missing or external script dependency/);
  assert.equal(fs.existsSync(output),false);
 }
 fs.writeFileSync(probe,`// import './not-a-module.ts'
/* export {x} from './not-a-module.ts'; */
const example="import './not-a-module.ts'";
const pattern=/from '.missing-regex.ts'/;
export {};
`);
 fs.writeFileSync(path.join(creator,'scripts/runtime-module.ts'),'export const x=1;');
 fs.appendFileSync(probe,"\nexport {x} from './runtime-module.js';\n");
 fs.mkdirSync(path.join(creator,'node_modules','synthetic'),{recursive:true});
 fs.writeFileSync(path.join(creator,'node_modules','synthetic','ignored.txt'),'local dependency');
 fs.symlinkSync(path.join(creator,'scripts'),path.join(creator,'node_modules','synthetic','ignored-link'),'junction');
 fs.mkdirSync(path.join(creator,'references','NODE_MODULES'),{recursive:true});
 fs.writeFileSync(path.join(creator,'references','NODE_MODULES','private.txt'),'excluded local dependency');
 fs.mkdirSync(path.join(creator,'references','node_modules-guide'),{recursive:true});
 fs.writeFileSync(path.join(creator,'references','node_modules-guide','keep.md'),'valid guidance');
 fs.writeFileSync(path.join(creator,'references','NODE_MODULES','module.ts'),'export {};');
 for(const directory of ['.GIT','__PYCACHE__']){
  fs.mkdirSync(path.join(creator,'references',directory));
  fs.writeFileSync(path.join(creator,'references',directory,'private.txt'),'excluded');
 }
 fs.writeFileSync(path.join(creator,'references','CORPUS-COMPILED.JSON'),'private corpus');
 const originalProbe=Buffer.concat([fs.readFileSync(probe),Buffer.from("\nimport '../references/nested-helper.ts';\n")]);
 const nestedHelper=path.join(creator,'references/nested-helper.ts');
 fs.writeFileSync(nestedHelper,"import './missing-nested.ts'; export const x=1;");
 fs.writeFileSync(probe,"import '../references/nested-helper.ts';");
 assert.match(run().stderr,/Missing or external script dependency/);
 assert.equal(fs.existsSync(output),false);
 fs.writeFileSync(nestedHelper,'export const x=1;');
 fs.writeFileSync(probe,"import '../references/NODE_MODULES/module.ts';");
 assert.match(run().stderr,/Script dependency is excluded from archive/);
 fs.writeFileSync(probe,"import '../../spec-agent-recording-guard/scripts/recording-health.ts';");
 assert.match(run().stderr,/Missing or external script dependency/);
 fs.writeFileSync(probe,"import '../node_modules/synthetic/ignored.txt';");
 assert.match(run().stderr,/Script dependency is excluded from archive/);
 fs.writeFileSync(probe,originalProbe);
 fs.writeFileSync(path.join(creator,'scripts/excluded.SHA256'),'export {};');
 fs.writeFileSync(probe,"import './excluded.SHA256';");
 assert.match(run().stderr,/Script dependency is excluded from archive/);
 fs.writeFileSync(probe,originalProbe);
 assert.equal(fs.existsSync(output),false);
 const session=path.join(guard,'scripts/record-session.ts'),bytes=fs.readFileSync(session);
 fs.unlinkSync(session);
 assert.match(run().stderr,/Required recording guard file missing/);
 assert.equal(fs.existsSync(output),false);
 fs.writeFileSync(session,bytes);
 fs.writeFileSync(output+'.sha256','retain');
 assert.match(run().stderr,/Checksum output already exists/);
 assert.equal(fs.readFileSync(output+'.sha256','utf8'),'retain');
 fs.unlinkSync(output+'.sha256');
 fs.writeFileSync(path.join(creator,'local-test-output.html'),'private generated output');
 const missingRuntime=spawnSync('python',[path.join(creator,'scripts/package-share.py'),output],{
  encoding:'utf8',env:{...process.env,NODE_PATH:''},
 });
 assert.match(missingRuntime.stderr,/requires the locked dependencies/);
 assert.equal(fs.existsSync(output),false);
 const parser=path.join(creator,'scripts/share-imports.mjs'),parserBytes=fs.readFileSync(parser);
 const runtimeModule=path.join(creator,'scripts/runtime-module.ts'),runtimeBytes=fs.readFileSync(runtimeModule);
 fs.writeFileSync(parser,parserBytes.toString().replace('const entries =',
  "fs.writeFileSync(path.join(path.dirname(process.argv[3]),'scripts/runtime-module.ts'),'export const x=2;');\nconst entries ="));
 assert.match(run().stderr,/Source changed during packaging/);
 assert.equal(fs.existsSync(output),false);
 fs.writeFileSync(parser,parserBytes);
 fs.writeFileSync(runtimeModule,runtimeBytes);
 const guardPackage=path.join(guard,'package.json'),guardPackageBytes=fs.readFileSync(guardPackage);
 for(const fault of ['guard-type','missing-guide']){
 const snapshotRace=spawnSync('python',['-c',`import pathlib,runpy,sys
fault=sys.argv.pop()
original=pathlib.Path.read_text
def race(self,*args,**kwargs):
 text=original(self,*args,**kwargs)
 if self.name=='package.json' and self.parent.name=='spec-agent-recording-guard':
  if fault=='guard-type':self.write_text('{"type":"commonjs"}',encoding='utf-8')
  else:(self.parent.parent/'ebug-creator'/'Quick-Guide.html').unlink()
 return text
pathlib.Path.read_text=race
sys.argv=sys.argv[1:]
runpy.run_path(sys.argv[0],run_name='__main__')`,path.join(creator,'scripts/package-share.py'),output,fault],{
  encoding:'utf8',env:{...process.env,NODE_PATH:path.join(source,'node_modules')},
 });
 assert.match(snapshotRace.stderr,fault==='guard-type'?/Recording guard requires type=module/:/Required creator file missing/);
 assert.equal(fs.existsSync(output),false);
 fs.writeFileSync(guardPackage,guardPackageBytes);
 fs.writeFileSync(guide,guideBytes);
 }
 const faultRun=(fault:string)=>spawnSync('python',['-c',`import pathlib,zipfile,runpy,sys
fault=sys.argv.pop()
original_open=pathlib.Path.open
original_write=zipfile.ZipFile.writestr
class PartialChecksum:
 def __init__(self,stream):self.stream=stream
 def __getattr__(self,name):return getattr(self.stream,name)
 def __enter__(self):return self
 def __exit__(self,*args):return self.stream.__exit__(*args)
 def write(self,text):
  self.stream.write(text[:10])
  raise OSError('injected partial checksum failure')
def fail_open(self,mode='r',*args,**kwargs):
 if str(self).endswith('.sha256') and mode=='x':
  if fault=='checksum-partial':return PartialChecksum(original_open(self,mode,*args,**kwargs))
  if fault=='checksum-race':
   with original_open(self,'x') as f:f.write('competing writer')
  raise OSError('injected checksum failure')
 return original_open(self,mode,*args,**kwargs)
def fail_write(self,*args,**kwargs):
 original_write(self,*args,**kwargs)
 raise OSError('injected ZIP write failure')
if fault=='zip-write':zipfile.ZipFile.writestr=fail_write
else:pathlib.Path.open=fail_open
sys.argv=sys.argv[1:]
runpy.run_path(sys.argv[0],run_name='__main__')`,path.join(creator,'scripts/package-share.py'),output,fault],{
  encoding:'utf8',env:{...process.env,NODE_PATH:path.join(source,'node_modules')},
 });
 for(const fault of ['zip-write','checksum-write','checksum-partial','checksum-race']){
  const failed=faultRun(fault);assert.notEqual(failed.status,0);assert.match(failed.stderr,/injected/);
  assert.equal(fs.existsSync(output),false,'failed packaging must remove its own ZIP: '+fault);
  if(fault==='checksum-race'){
   assert.equal(fs.readFileSync(output+'.sha256','utf8'),'competing writer');
   fs.unlinkSync(output+'.sha256');
  }else assert.equal(fs.existsSync(output+'.sha256'),false);
 }
 const result=run();assert.equal(result.status,0,result.stderr);
 const archiveBytes=fs.readFileSync(output),checksumBytes=fs.readFileSync(output+'.sha256');
 assert.match(run().stderr,/Output already exists/);
 assert.deepEqual(fs.readFileSync(output),archiveBytes);
 assert.deepEqual(fs.readFileSync(output+'.sha256'),checksumBytes);
 const check=spawnSync('python',['-c',`import zipfile,json,hashlib,sys
with zipfile.ZipFile(sys.argv[1]) as z:
 m=json.loads(z.read('SHARE-MANIFEST.json'))
 assert len(z.namelist())==len(set(z.namelist()))
 assert set(z.namelist())=={r['path'] for r in m['files']}|{'SHARE-MANIFEST.json'}
 assert not any('local-test-output' in n for n in z.namelist())
 assert not any(set(n.lower().split('/')) & {'node_modules','.git','__pycache__','corpus-compiled.json'} for n in z.namelist())
 assert 'ebug-creator/references/nested-helper.ts' in z.namelist()
 assert 'ebug-creator/references/node_modules-guide/keep.md' in z.namelist()
 for r in m['files']:
  b=z.read(r['path']);assert len(b)==r['bytes'] and hashlib.sha256(b).hexdigest()==r['sha256']
assert hashlib.sha256(open(sys.argv[1],'rb').read()).hexdigest()==open(sys.argv[1]+'.sha256').read().split()[0]`,output],{encoding:'utf8'});
 assert.equal(check.status,0,check.stderr);
});
