import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { draftGaps } from './check-draft.ts';

// Section boundaries are top-level/# or ## headings outside fenced code.
// Return actual UTF-8 body bytes, including its original newline/blank lines.
export function originalSection(bytes:Buffer):Buffer{
  const text=bytes.toString('utf8');if(!Buffer.from(text,'utf8').equals(bytes))throw Error('Source must be valid UTF-8; do not silently transcode RD original');
  const lines=text.match(/[^\n]*(?:\n|$)/g)??[];
  let fence='',width=0,offset=0,start=-1,end=text.length,count=0;
  for(const line of lines){if(!line)continue;const plain=line.replace(/\r?\n$/,'');
    if(!fence){
      if(/^ {0,3}##[ \t]+原文[ \t]*#*[ \t]*$/.test(plain)){count++;if(count>1)throw Error('Multiple 原文 sections; resolve source ambiguity');start=offset+line.length}
      else if(start>=0&&end===text.length&&/^ {0,3}#{1,2}[ \t]+/.test(plain))end=offset;
      const open=plain.match(/^ {0,3}(`{3,}|~{3,})(.*)$/);if(open){fence=open[1][0];width=open[1].length}
    }else{const close=plain.match(/^ {0,3}(`{3,}|~{3,})[ \t]*$/);if(close&&close[1][0]===fence&&close[1].length>=width)fence=''}
    offset+=line.length;
  }
  if(start<0)throw Error('Missing ## 原文 section');
  const result=Buffer.from(text.slice(start,end),'utf8');if(!result.toString('utf8').trim())throw Error('Empty RD original');return result;
}
export function transferGaps(input:unknown,base:string,options:{requireGrading?:boolean}={}):string[]{
  const c=input&&typeof input==='object'&&!Array.isArray(input)?input as Record<string,unknown>:{};
  const g=draftGaps(c,options);
  if(c.source!=='rd-pm')g.push('RD transfer source must be rd-pm');
  try{
    if(typeof c.sourceIssuePath!=='string'||!c.sourceIssuePath)throw Error('sourceIssuePath required');
    const original=originalSection(fs.readFileSync(path.resolve(base,c.sourceIssuePath)));
    if(typeof c.description!=='string'||!original.equals(Buffer.from(c.description,'utf8')))g.push('RD Description differs from ## 原文 bytes (no assessment insertion or rewriting)');
  }catch(e){g.push(e instanceof Error?e.message:String(e))}
  return g;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){
  try{if(!process.argv[2])throw Error('Usage: check-transfer.ts config.json');const file=path.resolve(process.argv[2]);const gaps=transferGaps(JSON.parse(fs.readFileSync(file,'utf8')),path.dirname(file));process.stdout.write(JSON.stringify({gaps},null,2)+'\n');if(gaps.length)process.exitCode=2}
  catch(e){process.stderr.write((e instanceof Error?e.message:String(e))+'\n');process.exitCode=1}
}
