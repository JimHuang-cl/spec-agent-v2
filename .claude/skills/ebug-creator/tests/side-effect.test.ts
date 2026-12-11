import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {confirmedSideEffect,defaultSideEffectTitle,sideEffectTitleGaps,type VersionComparison} from '../scripts/side-effect.ts';
import {freshFilingGaps} from '../scripts/qa-filing.ts';
import {RunFiles} from '../scripts/run-files.ts';
import {draftGaps} from '../scripts/check-draft.ts';
import {freshQaTitleSpacingGaps} from '../scripts/spec-agent-title.ts';
import {renderReview,snapshot,type Batch} from '../scripts/batch.ts';

const comparison:VersionComparison={currentBuild:'25.0.1110.0',previousBuild:'25.0.0904.0',currentResult:'NG',previousResult:'OK',sameScenario:true,evidenceRefs:['same-scenario comparison']};
const context={source:'exploration',fullBuild:comparison.currentBuild,versionComparison:comparison};
const title='PDR25.0.11 - [AIFound][Qt][UI] Timeline: Locking video track 3 shifts a volume keyframe on track 1 after saving';

test('confirmed version comparison defaults to canonical SideEffect exactly once, preserving adjacent tags',()=>{
 const expected=title.replace('[UI]','[UI][SideEffect]');
 assert.equal(defaultSideEffectTitle(title,context),expected);
 assert.equal(defaultSideEffectTitle(expected,context),expected);
 assert.equal(defaultSideEffectTitle(title.replace('[UI]','[UI][Side Effect]'),context),expected);
 assert.deepEqual(sideEffectTitleGaps(expected,context),[]);
 assert.ok(sideEffectTitleGaps(title,context).length);
 assert.ok(sideEffectTitleGaps(title+' [SideEffect]',context).length,'tag in symptom is not a classification');
 assert.ok(sideEffectTitleGaps(expected.replace('[SideEffect]','[SideEffect][SideEffect]'),context).length);
 assert.deepEqual(freshQaTitleSpacingGaps(expected,{...context,product:'PowerDirector',version:'25.0.11',originPolicy:'exclusive-v1'}),[]);
});

test('unknown, different scenario or build and missing evidence do not infer a passing previous version',()=>{
 for(const patch of [{previousResult:'Unknown'},{previousResult:'NG'},{currentResult:'OK'},{sameScenario:false},{sameScenario:'true'},{evidenceRefs:[]},{evidenceRefs:[' ']},{previousBuild:comparison.currentBuild},{previousBuild:''},{currentBuild:'25.0.11'}]){
  const c={...context,versionComparison:{...comparison,...patch} as VersionComparison};
  assert.equal(confirmedSideEffect(c),false);
  assert.equal(defaultSideEffectTitle(title,c),title);
  assert.deepEqual(sideEffectTitleGaps(title,c),[]);
 }
 assert.equal(defaultSideEffectTitle(title,{...context,versionComparison:undefined}),title);
 assert.equal(defaultSideEffectTitle(title,{...context,source:'rd-pm'}),title);
});

test('fresh QA gates cover draft checker and batch; retained and RD content do not gain a new requirement',()=>{
 const issue={...context,originPolicy:'exclusive-v1' as const,disposition:'draft',title,description:'Environment:\n'+comparison.currentBuild+'\nReproducibility / Scope:\n',target:{product:'PowerDirector',version:'25.0.11'}};
 assert.ok(freshFilingGaps(issue).some(g=>g.includes('[SideEffect]')));
 assert.deepEqual(freshFilingGaps({...issue,title:defaultSideEffectTitle(title,context)}),[]);
 assert.deepEqual(freshFilingGaps({...issue,disposition:'known'}),[]);
 assert.deepEqual(freshFilingGaps({...issue,source:'rd-pm'}),[]);
 const input={source:'exploration',shortDescription:title,fullBuild:comparison.currentBuild,versionComparison:comparison,originPolicy:'exclusive-v1',ebugTarget:{product:'PowerDirector',version:'25.0.11',project:'PDR Qt'}};
 assert.ok(draftGaps({...input,newWork:true},{requireGrading:false}).some(g=>g.includes('[SideEffect]')));
 assert.ok(!draftGaps(input,{requireGrading:false}).some(g=>g.includes('[SideEffect]')));
 const b=JSON.parse(fs.readFileSync(new URL('../examples/batch.sample.json',import.meta.url),'utf8')) as Batch;
 b.executionPolicy='receipts-v1';
 const i=b.issues.find(i=>i.disposition==='draft')!;
 i.versionComparison=comparison;i.fullBuild=comparison.currentBuild;
 const before=snapshot(b,process.cwd()).digest;
 assert.ok(renderReview(b,process.cwd(),{},new RunFiles()).report[i.id].some(g=>g.includes('[SideEffect]')));
 i.versionComparison={...comparison,previousResult:'Unknown'};
 assert.notEqual(snapshot(b,process.cwd()).digest,before,'comparison evidence participates in approval digest');
 assert.ok(!renderReview(b,process.cwd(),{},new RunFiles()).report[i.id].some(g=>g.includes('[SideEffect]')));
});

test('standalone title new-work checker enforces the same rule without rewriting historical input',t=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'side-effect-'));t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
 const file=path.join(dir,'draft.json');
 const input={newWork:true,source:'exploration',originPolicy:'exclusive-v1',shortDescription:title,fullBuild:comparison.currentBuild,versionComparison:comparison,ebugTarget:{product:'PowerDirector',version:'25.0.11',project:'PDR Qt'}};
 const run=()=>spawnSync(process.execPath,['--import','tsx','scripts/spec-agent-title.ts',file],{encoding:'utf8'});
 fs.writeFileSync(file,JSON.stringify(input));assert.match(run().stderr,/\[SideEffect\]/);
 fs.writeFileSync(file,JSON.stringify({...input,shortDescription:defaultSideEffectTitle(title,context)}));assert.equal(run().status,0);
 fs.writeFileSync(file,JSON.stringify({...input,newWork:false}));assert.equal(run().status,0);
});

test('material preparation adds the default before review and preserves comparison across handoff',t=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'side-effect-materials-'));t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
 const description=fs.readFileSync(new URL('../examples/summary-first-description.synthetic.txt',import.meta.url),'utf8').replace('Synthetic documentation only; no build/TR verified.',comparison.currentBuild+'; synthetic only.');
 for(const [newWork,product] of [[true,'PowerDirector'],[false,'PowerDirector'],[true,'MyEdit']] as const){
  const inputTitle=product==='PowerDirector'?title:title.replace('PDR25.0.11','MyEdit 1.0').replace('[Qt]','');
  const name=product+String(newWork),outputDir=path.join(dir,name),file=path.join(dir,name+'.json');
  const input={actual:[{path:fs.realpathSync(new URL('../examples/figma-actual.synthetic.png',import.meta.url)),boxes:[{x:0,y:0,width:1,height:1,label:'synthetic'}]}],spec:[{text:'Synthetic expected',filename:'spec.txt'}],newWork,source:'exploration',originPolicy:'exclusive-v1',fullBuild:comparison.currentBuild,versionComparison:comparison,shortDescription:inputTitle,description,featureName:'Synthetic Timeline',outputDir,ebugTarget:{product,productId:'synthetic',project:product==='PowerDirector'?'PDR Qt':'MyEdit Classic',templateId:'synthetic',version:product==='PowerDirector'?'25.0.11':'1.0',buildNo:'1110',releaseLabel:'synthetic'}};
  const bytes=JSON.stringify(input);fs.writeFileSync(file,bytes);
  const r=spawnSync(process.execPath,['--import','tsx','scripts/prepare-ebug-materials.ts',file],{encoding:'utf8'});
  assert.equal(r.status,0,r.stderr);
  const manifest=JSON.parse(fs.readFileSync(path.join(outputDir,'manifest.json'),'utf8'));
  assert.equal(manifest.shortDescription,newWork?defaultSideEffectTitle(inputTitle,context):inputTitle);
  assert.equal(manifest.fullBuild,comparison.currentBuild);
  assert.deepEqual(manifest.versionComparison,comparison);
  assert.equal(fs.readFileSync(file,'utf8'),bytes);
 }
});
