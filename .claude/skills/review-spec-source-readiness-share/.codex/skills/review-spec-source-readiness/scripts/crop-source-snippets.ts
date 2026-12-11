#!/usr/bin/env node
import {existsSync,readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import YAML from 'yaml';
import {map,list,localPath} from './pm-source.ts';
import {recordMetrics} from './review-performance.ts';
const started=performance.now();
const arg=(n:string)=>process.argv[process.argv.indexOf(n)+1];
if(!process.argv.includes('--feature-root'))throw Error('--feature-root is required');
const root=path.resolve(arg('--feature-root'));
const sharpModule=process.argv.includes('--sharp-module')?arg('--sharp-module'):'sharp';
const sharp=(await import(path.isAbsolute(sharpModule)?pathToFileURL(sharpModule).href:sharpModule)).default;
const catalog=YAML.parse(readFileSync(path.join(root,'spec-open-questions.yaml'),'utf8'));
const outputs=new Map<string,string>(),records:any[]=[];
const priorFile=path.join(root,'snippet-manifest.json');
const prior=existsSync(priorFile)?JSON.parse(readFileSync(priorFile,'utf8')):{};
const cached=new Map(list(prior.snippets).map(map).map(s=>[s.image,s]));
const originals=new Map<string,{bytes:Buffer,meta:any,sha256:string}>(),outputHashes=new Map<string,string>();
let rebuilt=0,reused=0;
for(const q of list(catalog.questions).map(map))for(const source of [map(q.source),...list(map(q.source).related_sources).map(map)])for(const s of list(source.snippets).map(map)){
 if(!s.image)continue;
 if(!String(s.image).replaceAll('\\','/').startsWith('snippets/'))throw Error('Cropped output must be stored under snippets/');
 const original=localPath(root,s.source_image),output=localPath(root,s.image);
 if(original===output)throw Error('Cannot overwrite original page');
 const crop=map(s.crop),rect={left:crop.left,top:crop.top,width:crop.width,height:crop.height};
 if(!Object.values(rect).every(Number.isInteger)||rect.left<0||rect.top<0||rect.width<1||rect.height<1)throw Error('Invalid rectangle: '+q.id);
 let source=originals.get(original);
 if(!source){const bytes=readFileSync(original);source={bytes,meta:await sharp(bytes).metadata(),sha256:createHash('sha256').update(bytes).digest('hex')};originals.set(original,source);}
 const sourceBytes=source.bytes,meta=source.meta;
 if(rect.left+rect.width>meta.width||rect.top+rect.height>meta.height)throw Error('Crop outside source page: '+q.id);
 if(rect.left===0&&rect.top===0&&rect.width===meta.width&&rect.height===meta.height)throw Error('Word snippet cannot be the entire source page');
 if(path.extname(output).toLowerCase()!=='.png')throw Error('Cropped output must be PNG');
 const signature=JSON.stringify([original,rect]);
 if(outputs.has(output)&&outputs.get(output)!==signature)throw Error('Conflicting crop definitions: '+s.image);
 if(!outputs.has(output)){
  const old=cached.get(s.image);
  const hash=existsSync(output)?createHash('sha256').update(readFileSync(output)).digest('hex'):null;
  if(!process.argv.includes('--force')&&old?.source_image===s.source_image&&old?.source_sha256===source.sha256&&JSON.stringify(old?.crop)===JSON.stringify(rect)&&hash===old?.image_sha256){reused++;outputHashes.set(output,hash!);}
  else{mkdirSync(path.dirname(output),{recursive:true});const result=await sharp(sourceBytes).extract(rect).png().toBuffer();writeFileSync(output,result);outputHashes.set(output,createHash('sha256').update(result).digest('hex'));rebuilt++;}
  outputs.set(output,signature);
 }
 records.push({question_id:q.id,label:s.label,page:s.page,source_image:s.source_image,crop:rect,image:s.image,source_sha256:source.sha256,image_sha256:outputHashes.get(output)});
}
writeFileSync(path.join(root,'snippet-manifest.json'),JSON.stringify({schema_version:'spec_source_snippets/v1',snippets:records},null,2));
recordMetrics(root,'crop',started,{distinct_snippets:outputs.size,source_images:originals.size,rebuilt,reused});
console.log(`Cropped ${rebuilt}, reused ${reused} of ${outputs.size} distinct source snippets; original pages preserved.`);
