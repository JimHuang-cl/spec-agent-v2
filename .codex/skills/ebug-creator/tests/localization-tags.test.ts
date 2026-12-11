import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {defaultLocalizationTitle,localizationTitleGaps,type LocalizationEvidence} from '../scripts/localization-tags.ts';
import {freshQaTitleSpacingGaps} from '../scripts/spec-agent-title.ts';
import {freshFilingGaps} from '../scripts/qa-filing.ts';
import {draftGaps} from '../scripts/check-draft.ts';
import {inspect,renderReview,snapshot,type Batch} from '../scripts/batch.ts';
import {newWorkGaps} from '../scripts/check-new-work.ts';
import {RunFiles} from '../scripts/run-files.ts';
const localization:LocalizationEvidence={confirmed:true,category:'localized-layout',locale:'de-DE',evidenceRefs:['synthetic same-control locale comparison']};
const context={source:'spec',localization};
const title='MyEdit 1.0 - [AIAgent][Qt][8 Langs] Dialog: Text is clipped in German';
const expected=title.replace('] Dialog','][L10N][UI] Dialog');

test('localization categories default canonical L10N, layout also UI; preserve 8 Langs and tag spacing',()=>{
 for(const category of ['translation','untranslated','mixed-language','locale-format','localized-layout'] as const){
  const c={...context,localization:{...localization,category}};
  const value=defaultLocalizationTitle(title,c);
  assert.equal(value,title.replace('] Dialog',category==='localized-layout'?'][L10N][UI] Dialog':'][L10N] Dialog'));
  assert.equal(defaultLocalizationTitle(value,c),value);
  assert.deepEqual(localizationTitleGaps(value,c),[]);
  assert.ok(localizationTitleGaps(title,c).length);
  assert.deepEqual(freshQaTitleSpacingGaps(value,{product:'MyEdit',version:'1.0',source:'spec'}),[]);
 }
 assert.equal(defaultLocalizationTitle(title.replace('[8 Langs]','[8 Langs][UI]'),context),expected);
 assert.deepEqual(freshQaTitleSpacingGaps(title,{product:'MyEdit',version:'1.0',source:'spec'}),[]);
 assert.ok(localizationTitleGaps(title+' [L10N][UI]',context).length);
 assert.ok(localizationTitleGaps(expected.replace('[L10N]','[L10N][L10N]'),context).length);
 assert.ok(localizationTitleGaps(expected.replace('[UI]',''),context).length);
 for(const separator of ['', '  ','\t','\u00a0'])assert.ok(freshQaTitleSpacingGaps(expected.replace('] Dialog',']'+separator+'Dialog'),{product:'MyEdit',version:'1.0',source:'spec'}).length);
});

test('unconfirmed/general UI or missing locale evidence adds no tag or confirmation; RD retained',()=>{
 for(const patch of [{confirmed:false},{confirmed:'true'},{category:'general-ui'},{locale:''},{evidenceRefs:[]},{evidenceRefs:[' ']}]){
  const c={...context,localization:{...localization,...patch} as LocalizationEvidence};
  assert.equal(defaultLocalizationTitle(title,c),title);assert.deepEqual(localizationTitleGaps(title,c),[]);
 }
 assert.equal(defaultLocalizationTitle(title,{source:'spec'}),title);
 assert.equal(defaultLocalizationTitle(title,{...context,source:'rd-pm'}),title);
 assert.deepEqual(localizationTitleGaps(title,{...context,source:'rd-pm'}),[]);
});

test('invisible-only locale or evidence does not establish localization; meaningful originals remain byte-exact',()=>{
 for(const blank of ['\u200b','\u2800','\u2066\u2069','\u0000\r\n','\ufe0f']){
  for(const patch of [{locale:blank},{evidenceRefs:[blank]}]){
   const c={...context,localization:{...localization,...patch}};
   const original=JSON.stringify(c);
   assert.equal(defaultLocalizationTitle(title,c),title,'invisible evidence must not trigger tags');
   assert.deepEqual(localizationTitleGaps(title,c),[]);
   assert.equal(JSON.stringify(c),original);
  }
 }
 const c={...context,localization:{...localization,locale:'\u2066de-DE\u2069',evidenceRefs:['\u200bretained evidence\r\n']}};
 const original=JSON.stringify(c);
 assert.equal(defaultLocalizationTitle(title,c),expected);
 assert.equal(JSON.stringify(c),original);
});

test('tag composition is idempotent across origins and existing UI/8 Langs/SideEffect sequences',()=>{
 for(const origin of ['[AIAgent]','[AIFound]'])for(const sequence of ['[8 Langs]','[8 Langs][UI][L10N]','[8 Langs][L10N][UI]','[8 Langs][L10N][L10N][UI][SideEffect]']){
  const original='MyEdit 1.0 - '+origin+'[Qt]'+sequence+' Dialog: Text is clipped';
  for(const category of ['translation','localized-layout'] as const){
   const c={source:origin==='[AIFound]'?'exploration':'spec',localization:{...localization,category}};
   const value=defaultLocalizationTitle(original,c);
   assert.equal(defaultLocalizationTitle(value,c),value);
   assert.equal((value.match(/\[L10N\]/g)??[]).length,1);
   assert.equal((value.match(/\[8 Langs\]/g)??[]).length,1);
   assert.deepEqual(localizationTitleGaps(value,c),[]);
   assert.deepEqual(freshQaTitleSpacingGaps(value,{product:'MyEdit',version:'1.0',source:c.source,originPolicy:'exclusive-v1'}),[]);
  }
 }
});

test('fresh duplicate L10N is structural even without optional evidence; a single manual tag stays compatible',()=>{
 const duplicate=expected.replace('[L10N]','[L10N][L10N]');
 assert.ok(localizationTitleGaps(duplicate,{source:'spec'}).length);
 assert.deepEqual(localizationTitleGaps(expected,{source:'spec'}),[]);
 assert.deepEqual(localizationTitleGaps(duplicate,{source:'rd-pm'}),[]);
 assert.deepEqual(freshFilingGaps({source:'spec',disposition:'known',title:duplicate,description:'',fullBuild:'',target:{product:'MyEdit',version:'1.0'}}),[]);
});

test('fresh draft, title and batch review share gates; legacy inspection and approval digest remain compatible',t=>{
 const issue={disposition:'draft',...context,title,description:'',fullBuild:'synthetic',target:{product:'MyEdit',version:'1.0'}};
 assert.ok(freshFilingGaps(issue).some(g=>g.includes('[L10N]')));
 assert.deepEqual(freshFilingGaps({...issue,title:expected}),[]);
 assert.deepEqual(freshFilingGaps({...issue,disposition:'known'}),[]);
 assert.deepEqual(freshFilingGaps({...issue,source:'rd-pm'}),[]);
 const input={source:'spec',localization,shortDescription:title,ebugTarget:{product:'MyEdit',version:'1.0',project:'MyEdit Qt'}};
 assert.ok(draftGaps({...input,newWork:true},{requireGrading:false}).some(g=>g.includes('[L10N]')));
 assert.ok(!draftGaps(input,{requireGrading:false}).some(g=>g.includes('[L10N]')));
 const b=JSON.parse(fs.readFileSync(new URL('../examples/batch.sample.json',import.meta.url),'utf8')) as Batch;
 b.executionPolicy='receipts-v1';const i=b.issues.find(i=>i.disposition==='draft')!;
 const previous=snapshot(b,process.cwd()).digest;i.localization=localization;
 assert.notEqual(snapshot(b,process.cwd()).digest,previous);
 const unchanged=JSON.stringify(b),digest=snapshot(b,process.cwd()).digest;
 assert.ok(!inspect(b,process.cwd())[i.id].some(g=>g.includes('[L10N]')),'compatibility inspection adds no fresh admission requirement');
 assert.equal(JSON.stringify(b),unchanged);assert.equal(snapshot(b,process.cwd()).digest,digest);
 assert.ok(renderReview(b,process.cwd(),{},new RunFiles()).report[i.id].some(g=>g.includes('[L10N]')));
 assert.ok(newWorkGaps(b,process.cwd())[i.id].some(g=>g.includes('[L10N]')));
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'l10n-title-'));t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
 const file=path.join(dir,'input.json');
 const run=()=>spawnSync(process.execPath,['--import','tsx','scripts/spec-agent-title.ts',file],{encoding:'utf8'});
 fs.writeFileSync(file,JSON.stringify({...input,newWork:true}));assert.match(run().stderr,/\[L10N\]/);
 fs.writeFileSync(file,JSON.stringify({...input,newWork:true,shortDescription:expected}));assert.equal(run().status,0);
 fs.writeFileSync(file,JSON.stringify(input));assert.equal(run().status,0);
});

test('material preparation adds L10N/UI before review, retains metadata and never rewrites retained text',t=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'l10n-materials-'));t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
 for(const newWork of [true,false]){
  const file=path.join(dir,String(newWork)+'.json'),outputDir=path.join(dir,String(newWork));
  const input={newWork,...context,shortDescription:title,featureName:'Synthetic dialog',outputDir,description:fs.readFileSync(new URL('../examples/summary-first-description.synthetic.txt',import.meta.url),'utf8'),ebugTarget:{product:'MyEdit',productId:'synthetic',project:'MyEdit Qt',templateId:'synthetic',version:'1.0',buildNo:'1',releaseLabel:'synthetic'},actual:[{path:fs.realpathSync(new URL('../examples/figma-actual.synthetic.png',import.meta.url)),boxes:[{x:0,y:0,width:1,height:1,label:'synthetic'}]}],spec:[{text:'Synthetic expected',filename:'spec.txt'}]};
  const bytes=JSON.stringify(input);fs.writeFileSync(file,bytes);
  const result=spawnSync(process.execPath,['--import','tsx','scripts/prepare-ebug-materials.ts',file],{encoding:'utf8'});
  assert.equal(result.status,0,result.stderr);
  const manifest=JSON.parse(fs.readFileSync(path.join(outputDir,'manifest.json'),'utf8'));
  assert.equal(manifest.shortDescription,newWork?expected:title);assert.deepEqual(manifest.localization,localization);
  assert.equal(fs.readFileSync(file,'utf8'),bytes);
 }
});
