import {existsSync,readFileSync} from 'node:fs';
import path from 'node:path';
export type RecordValue=Record<string,any>;
export const map=(v:any):RecordValue=>v&&typeof v==='object'&&!Array.isArray(v)?v:{};
export const list=(v:any):any[]=>Array.isArray(v)?v:[];
export function isWord(source:RecordValue):boolean {
 return /word|docx|\.doc\b/i.test([source.document,source.kind,source.label,source.markdown].join(' '));
}
export function localPath(root:string,value:unknown):string {
 if(typeof value!=='string'||!value.trim()||path.isAbsolute(value))throw Error('Expected review-relative path');
 const target=path.resolve(root,value),rel=path.relative(path.resolve(root),target);
 if(rel.startsWith('..')||path.isAbsolute(rel))throw Error('Path leaves review root: '+value);
 return target;
}
export function snippetErrors(root:string,s:RecordValue):string[]{
 const errors:string[]=[];
 if(typeof s.label!=='string'||!s.label.trim())errors.push('label is required');
 if(!Number.isInteger(s.page)||s.page<1)errors.push('page must preserve a positive original page number');
 if(!s.image&&!s.excerpt)errors.push('a cropped image or verbatim excerpt is required');
 if(s.excerpt!=null&&(typeof s.excerpt!=='string'||!s.excerpt.trim()))errors.push('excerpt must be non-empty verbatim text');
 for(const key of ['image','source_image','markdown'])if(s[key])try{if(!existsSync(localPath(root,s[key])))errors.push(key+' does not exist');}catch(e){errors.push(String(e));}
 if(s.image&&(!s.source_image||!s.crop))errors.push('image snippets require source_image and crop provenance');
 if(s.image&&!String(s.image).replaceAll('\\','/').startsWith('snippets/'))errors.push('cropped images must be stored under snippets/');
 if(s.excerpt&&!s.markdown)errors.push('verbatim excerpts require source markdown provenance');
 if(s.source_image&&s.image===s.source_image)errors.push('snippet must not replace the full-page source');
 if(s.crop){const rect=map(s.crop);for(const key of ['left','top','width','height'])if(!Number.isInteger(rect[key])||rect[key]<(key==='left'||key==='top'?0:1))errors.push('invalid crop.'+key);}
 return errors;
}
const imageUris=new Map<string,string>();
export function imageUri(root:string,file:string):string {
 const ext=path.extname(file).toLowerCase(),types:Record<string,string>={'.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp'};
 if(!types[ext])throw Error('Unsupported source image type '+ext);
 const target=localPath(root,file);if(imageUris.has(target))return imageUris.get(target)!;
 const uri=`data:${types[ext]};base64,${readFileSync(target).toString('base64')}`;imageUris.set(target,uri);return uri;
}
