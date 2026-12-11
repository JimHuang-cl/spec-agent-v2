import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { transferGaps, originalSection } from './check-transfer.ts';
import { severityGaps } from './severity.ts';

const obj=(v:unknown):Record<string,unknown>=>v&&typeof v==='object'&&!Array.isArray(v)?v as Record<string,unknown>:{};
const str=(v:unknown):string=>typeof v==='string'?v:'';
const needed=(v:unknown,name:string):string=>{const s=str(v);if(!s.trim())throw Error(`${name} required`);return s};
function block(text:string,id:string,payload:string,bugCode:string):string{
  const begin=`<!-- ebug-creator:${id}:start -->`,end=`<!-- ebug-creator:${id}:end -->`;
  const start=text.indexOf(begin),stop=text.indexOf(end);
  if(start>=0){
    if(stop<start||text.indexOf(begin,start+1)>=0)throw Error('Ambiguous owned tracking block');
    const old=text.slice(start,stop);const oldCode=old.match(/"bugCode":\s*"([^"]+)"/)?.[1];
    if(oldCode&&oldCode!==bugCode)throw Error('Record already tracks another BugCode; refusing replacement');
    return text.slice(0,start)+begin+'\n'+payload+'\n'+text.slice(stop);
  }
  if(stop>=0)throw Error('Orphan tracking marker');
  // Prepending makes even an EOF original without a final newline byte-preserving.
  return `${begin}\n${payload}\n${end}\n\n${text}`;
}
export function recordRdTransfer(input:unknown,base:string):void{
  const c=obj(input),g=transferGaps(c,base,{requireGrading:false});if(g.length)throw Error(g.join('; '));
  const id=needed(c.recordId,'recordId');if(!/^[A-Za-z0-9_-]+$/.test(id))throw Error('Unsafe recordId');
  const bugCode=needed(c.bugCode,'bugCode');if(!/^[A-Z]{2,}\d{6}(?:-\d{3,}|P\d{4,})$/i.test(bugCode))throw Error('Invalid observed BugCode');
  const bugUrl=needed(c.bugUrl,'bugUrl');const url=new URL(bugUrl);if(url.protocol!=='https:')throw Error('Actual HTTPS detail URL required');
  const publishedAt=needed(c.publishedAt,'publishedAt'),remote=obj(c.remote),severity=obj(remote.severity);
  if(remote.bugBelongsTo!=='PM'||!Array.isArray(remote.readbackRefs)||!remote.readbackRefs.length||!remote.readbackRefs.every(v=>typeof v==='string'&&v.trim()))throw Error('Verified PM routing/readback required');
  needed(remote.status,'remote.status');for(const key of ['field','value','label'])needed(severity[key],`remote.severity.${key}`);
  const source=path.resolve(base,needed(c.sourceIssuePath,'sourceIssuePath')),parent=path.resolve(base,needed(c.parentIssueListPath,'parentIssueListPath'));
  if(source===parent)throw Error('Source and parent list must be distinct files');
  const sourceBytes=fs.readFileSync(source),parentBytes=fs.readFileSync(parent);const sourceText=sourceBytes.toString('utf8'),parentText=parentBytes.toString('utf8');
  if(!Buffer.from(parentText).equals(parentBytes))throw Error('Parent must be UTF-8');
  const mapping=obj(obj(c.severityAssessment).remote);
  const target=obj(c.ebugTarget);
  const severityAssessmentGaps=severityGaps(c.severityAssessment,{product:str(target.product),templateId:str(target.templateId),severity:str(severity.label)});
  const discrepancies=['field','value','label'].filter(k=>mapping[k]!==severity[k]).map(k=>`Observed severity ${k} differs from approved mapping`);
  const record={recordId:id,bugCode,bugUrl,publishedAt,bugBelongsTo:'PM',status:remote.status,severityAssessment:c.severityAssessment??null,severityAssessmentGaps,remoteReadback:remote,discrepancies};
  const json=JSON.stringify(record,null,2);let fence='```';while(json.includes(fence))fence+='`';
  const payload=`## Spec Agent filing record\n\neBug: [${bugCode}](${bugUrl})\nBug belongs to: PM\n\n${fence}json\n${json}\n${fence}`;
  const nextSource=block(sourceText,id,payload,bugCode),nextParent=block(parentText,id,payload,bugCode);
  if(!originalSection(Buffer.from(nextSource)).equals(originalSection(sourceBytes)))throw Error('Tracking would alter RD original; no files written');
  // Prepare and validate both before writes. A partial filesystem failure can be retried with the same recordId.
  fs.writeFileSync(source,nextSource,'utf8');fs.writeFileSync(parent,nextParent,'utf8');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){
  try{if(!process.argv[2])throw Error('Usage: record-rd-transfer.ts transfer-record.json');const file=path.resolve(process.argv[2]);recordRdTransfer(JSON.parse(fs.readFileSync(file,'utf8')),path.dirname(file));process.stdout.write('RD source and parent tracking updated; original preserved.\n')}
  catch(e){process.stderr.write((e instanceof Error?e.message:String(e))+'\n');process.exitCode=1}
}
