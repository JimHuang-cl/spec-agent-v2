import {RunFiles} from './run-files.ts';
import {freshFilingGaps} from './qa-filing.ts';
import {freshDescriptionGaps} from './description.ts';
import {figmaPreparationGaps} from './figma-comparison.ts';
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {currentPolicyGaps} from './current-policy.ts';
import {inspect,type Batch} from './batch.ts';

/** Explicit new/revised QA admission; legacy inspection remains compatible. No mutation. */
export function newWorkGaps(batch:Batch,base:string):Record<string,string[]>{
 const io=new RunFiles(),result=inspect(batch,base,false,io);
 for(const issue of batch.issues){
  result[issue.id].push(...figmaPreparationGaps(batch,issue),...freshDescriptionGaps(issue),...freshFilingGaps(issue));
  if(batch.admissionPolicy!=='current-v1'&&issue.disposition==='draft')result[issue.id].push('New work requires admissionPolicy=current-v1');
  if(batch.admissionPolicy!=='current-v1')result[issue.id].push(...currentPolicyGaps(batch,issue));
 }
 io.verifyStable();
 return result;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){
 try{const file=path.resolve(process.argv[2]),batch=JSON.parse(fs.readFileSync(file,'utf8')),gaps=newWorkGaps(batch,path.dirname(file));console.log(JSON.stringify({gaps,remoteMutation:false,limitation:'Offline current-policy admission only; observed evidence, approval and live execution checks remain required.'},null,2));if(Object.entries(gaps).some(([id,g])=>batch.issues.find((i:{id:string})=>i.id===id)?.disposition==='draft'&&g.length))process.exitCode=2;}
 catch(e){console.error(String(e));process.exitCode=1;}
}
