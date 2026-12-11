import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
const skillVersion=(JSON.parse(fs.readFileSync(new URL('../package.json',import.meta.url),'utf8')) as {version:string}).version;
type Identity={name:string;bytes:number;sha256:string};
export type FilingState={bugCode:string;create:'succeeded'|'uncertain'|'not-started';textFields:'pending'|'verified';attachments:'pending'|'verified';linkedBugs:string[]|null;complete:boolean};
/** Derived current state never rewrites immutable approval/create history. */
export function reconcileFilingState(state:FilingState):FilingState{
 if(state.create==='succeeded'&&!state.bugCode)throw Error('Successful create requires observed BugCode');
 if(state.bugCode&&state.create==='not-started')throw Error('Existing BugCode requires reconciliation, never create');
 return {...state,linkedBugs:state.linkedBugs===null?null:[...state.linkedBugs],complete:state.linkedBugs!==null&&state.create==='succeeded'&&state.textFields==='verified'&&state.attachments==='verified'};
}
export function nextFilingAction(state:FilingState){return state.bugCode||state.create==='uncertain'?'reconcile/readback':'create-only-if-authorized';}
/** Local immutable receipt; reads only caller-supplied attachment paths, never credentials. */
export function appendFilingReceipt(file:string,input:{draftVersion:string;state:FilingState;attachments:string[];observationRefs:string[]},base=process.cwd()){
 if(!input.draftVersion.trim()||!input.observationRefs.length)throw Error('Draft version and observation references required');
 const attachments:Identity[]=input.attachments.map(name=>{const bytes=fs.readFileSync(path.resolve(base,name));return {name,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')};});
 const row={at:new Date().toISOString(),skillVersion,draftVersion:input.draftVersion,attachments,state:reconcileFilingState(input.state),observationRefs:[...input.observationRefs],scope:'supplied local observations; no remote verification or authority'};
 fs.appendFileSync(file,JSON.stringify(row)+'\n',{encoding:'utf8'});return row;
}
/** Semantic similarity is an explicitly reviewed observation, never inferred from feature names. */
export function formalLinkGaps(input:{createdAt:string;asOf:string;conditionsVerySimilar:boolean;resultsVerySimilar:boolean;removedByUser:boolean;restorationAuthorized?:boolean;sourceRefs:string[]}):string[]{
 const g:string[]=[],created=Date.parse(input.createdAt),now=Date.parse(input.asOf),cutoff=new Date(now);cutoff.setUTCFullYear(cutoff.getUTCFullYear()-1);
 if(!Number.isFinite(created)||!Number.isFinite(now)||created<cutoff.getTime()||created>now)g.push('Formal link must have been created within the preceding year');
 if(input.conditionsVerySimilar!==true||input.resultsVerySimilar!==true||!input.sourceRefs.length)g.push('Very similar reproduction conditions and results require reviewed sources');
 if(input.removedByUser&&!input.restorationAuthorized)g.push('Preserve human removal; explicit restoration authorization required');
 return g;
}
