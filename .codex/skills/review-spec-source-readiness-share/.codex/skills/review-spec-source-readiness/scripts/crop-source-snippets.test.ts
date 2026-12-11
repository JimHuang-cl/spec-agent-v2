import {test} from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,readFileSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import YAML from 'yaml';
test('crop cache rebuilds on changed source, changed rectangle and corrupted output',async()=>{
 const module=process.env.TRIAL_SHARP_MODULE??'sharp';
 const sharp=(await import(path.isAbsolute(module)?pathToFileURL(module).href:module)).default;
 const root=mkdtempSync(path.join(tmpdir(),'trial-crop-cache-'));
 try{
  const crop={left:1,top:1,width:3,height:3};
  const s={image:'snippets/one.png',source_image:'source.png',crop,page:1,label:'REQ'};
  const catalog={questions:[{id:'Q1',source:{snippets:[s]}},{id:'Q2',source:{snippets:[s]}}]};
  const save=()=>writeFileSync(path.join(root,'spec-open-questions.yaml'),YAML.stringify(catalog));
  save();await sharp({create:{width:10,height:10,channels:3,background:'red'}}).png().toFile(path.join(root,'source.png'));
  const script=fileURLToPath(new URL('./crop-source-snippets.ts',import.meta.url));
  const run=()=>execFileSync(process.execPath,['--import','tsx',script,'--feature-root',root,'--sharp-module',module],{encoding:'utf8'});
  assert.match(run(),/Cropped 1, reused 0/);
  const first=readFileSync(path.join(root,'snippets/one.png'));assert.match(run(),/Cropped 0, reused 1/);assert.deepEqual(readFileSync(path.join(root,'snippets/one.png')),first);
  await sharp({create:{width:10,height:10,channels:3,background:'blue'}}).png().toFile(path.join(root,'source.png'));
  assert.match(run(),/Cropped 1, reused 0/);assert.notDeepEqual(readFileSync(path.join(root,'snippets/one.png')),first);
  crop.width=4;save();assert.match(run(),/Cropped 1, reused 0/);
  writeFileSync(path.join(root,'snippets/one.png'),'corrupted');assert.match(run(),/Cropped 1, reused 0/);
  const manifest=JSON.parse(readFileSync(path.join(root,'snippet-manifest.json'),'utf8'));assert.equal(manifest.snippets.length,2);assert.equal(manifest.snippets[0].image_sha256,manifest.snippets[1].image_sha256);
 }finally{
  if(path.dirname(root)!==path.resolve(tmpdir())||!path.basename(root).startsWith('trial-crop-cache-'))throw Error('Unsafe fixture cleanup path');
  rmSync(root,{recursive:true,force:true});
 }
});
