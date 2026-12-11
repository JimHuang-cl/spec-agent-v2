/** Offline cleanup reconciliation. Never performs browser actions, requests or credential reads. */
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {removalTransitionGaps,type Item} from './attachment-maintenance.ts';
export type CleanupPlan={schemaVersion:1;bugCode:string;before:Item[];removeIds:string[];approval:{message:string;messageRef:string}};
export type CleanupEvent=
 | {kind:'downloads-verified';receiptRef:string;downloads:(Item&{path:string;sourceRef:string})[]}
 | {kind:'removal-observed';receiptRef:string;id:string;after:Item[]}
 | {kind:'save-intent';receiptRef:string}
 | {kind:'persisted-readback';receiptRef:string;after:Item[];fieldsUnchanged:boolean};
export type CleanupJournal={plan:CleanupPlan;events:CleanupEvent[]};
const need=(v:unknown,m:string)=>{if(!v)throw Error(m);};
const hash=(b:Buffer)=>createHash('sha256').update(b).digest('hex');
const same=(a:Item[],b:Item[])=>a.length===b.length&&a.every(i=>b.some(j=>i.id===j.id&&i.name===j.name&&i.bytes===j.bytes&&i.sha256===j.sha256));
function inventory(rows:Item[]){need(Array.isArray(rows)&&rows.length>0,'Nonempty inventory required');need(new Set(rows.map(i=>i.id)).size===rows.length&&new Set(rows.map(i=>i.name.toLowerCase())).size===rows.length,'Duplicate attachment identity');for(const i of rows)need(i.id?.trim()&&i.name?.trim()&&Number.isSafeInteger(i.bytes)&&i.bytes>=0&&/^[a-f0-9]{64}$/.test(i.sha256),'Invalid attachment identity');}
export function reconcileCleanup(j:CleanupJournal,base:string){
 const p=j.plan;need(p.schemaVersion===1&&/^V[A-Z]{2}\d{6}P\d{4}$/.test(p.bugCode)&&p.approval.message?.trim()&&p.approval.messageRef?.trim(),'Invalid plan/approval');inventory(p.before);
 need(p.removeIds.length>0&&p.removeIds.length<p.before.length&&new Set(p.removeIds).size===p.removeIds.length&&p.removeIds.every(id=>p.before.some(i=>i.id===id)),'Invalid removal scope');
 let stage='downloads-pending',current=p.before,removed:string[]=[],saveUncertain=false;
 for(const e of j.events){need(e.receiptRef?.trim(),'Observation receipt required');
  if(e.kind==='downloads-verified'){
   need(stage==='downloads-pending','Download event out of order');inventory(e.downloads);need(same(e.downloads,p.before),'Download scope differs');
   const paths=new Set<string>();for(const d of e.downloads){const file=path.resolve(base,d.path);need(!paths.has(file.toLowerCase())&&d.sourceRef?.trim(),'Duplicate/unbound download');paths.add(file.toLowerCase());const b=fs.readFileSync(file);need(b.length===d.bytes&&hash(b)===d.sha256,'Downloaded bytes differ');}stage='cleanup-pending';
  }else if(e.kind==='removal-observed'){
   need(stage==='cleanup-pending'&&!saveUncertain&&p.removeIds.includes(e.id)&&!removed.includes(e.id),'Removal outside eligible approved scope');inventory(e.after);need(!removalTransitionGaps(current,e.after,e.id).length,'Unexpected removal transition');current=e.after;removed.push(e.id);
  }else if(e.kind==='save-intent'){
   need(stage==='cleanup-pending'&&!saveUncertain&&removed.length===p.removeIds.length&&same(current,p.before.filter(i=>!p.removeIds.includes(i.id))),'Save requires exact retained inventory');saveUncertain=true;stage='save-uncertain';
  }else if(e.kind==='persisted-readback'){
   need(stage==='save-uncertain'&&e.fieldsUnchanged===true,'Readback requires save intent and unchanged fields');inventory(e.after);need(same(e.after,current),'Persisted inventory differs');saveUncertain=false;stage='cleanup-complete';
  }else throw Error('Unknown cleanup event');
 }
 return {schemaVersion:1,bugCode:p.bugCode,stage,removedIds:removed,retained:current,latestReceipt:j.events.at(-1)?.receiptRef??null,nextAction:stage==='downloads-pending'?'download-and-verify':stage==='save-uncertain'?'read-persisted-state-do-not-resend':stage==='cleanup-complete'?'none':removed.length===p.removeIds.length?'save-exact-inventory':'observe-next-exact-row',remoteMutation:false};
}
export function cleanupSummary(s:ReturnType<typeof reconcileCleanup>){return `${s.bugCode}: ${s.stage}\nRemoved: ${s.removedIds.length}; retained: ${s.retained.length}\nNext: ${s.nextAction}\nOffline supplied evidence checks only; operator establishes actual remote observations.\n`;}
export type DownloadObservation={policyDenied?:boolean;urlUnrecognized?:boolean;toolUnavailable?:boolean;inlineObserved?:boolean;completedPath?:string};
export function classifyDownload(o:DownloadObservation){return o.policyDenied?'policy-denied':o.urlUnrecognized?'browser-url-unrecognized':o.toolUnavailable?'tool-unavailable':o.completedPath?'download-completed':o.inlineObserved?'inline-no-download':'timeout-unknown';}
export type AttachmentCandidate={id:string;purpose:'decisive-evidence'|'reproduction-log'|'source'|'supporting'|'history';reason:string;localOnly?:boolean;required?:boolean};
/** Advisory only: never authorizes removal or infers relevance from a filename. */
export function recommendAttachments(rows:AttachmentCandidate[]){need(new Set(rows.map(r=>r.id)).size===rows.length&&rows.every(r=>r.id.trim()&&r.reason.trim()&&['decisive-evidence','reproduction-log','source','supporting','history'].includes(r.purpose)),'Explicit unique purpose/rationale required');return rows.map(r=>({...r,recommendation:r.localOnly?'local-only':r.required||['decisive-evidence','reproduction-log','source'].includes(r.purpose)?'propose-keep':'review-optional',authorized:false}));}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){try{const [file,out]=process.argv.slice(2);need(file&&out&&!fs.existsSync(out),'Usage: attachment-cleanup.ts journal.json NEW-output-directory');const j=JSON.parse(fs.readFileSync(file,'utf8')),s=reconcileCleanup(j,path.dirname(path.resolve(file)));fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'journal.json'),JSON.stringify(j,null,2),{flag:'wx'});fs.writeFileSync(path.join(out,'current-status.json'),JSON.stringify(s,null,2),{flag:'wx'});fs.writeFileSync(path.join(out,'summary.md'),cleanupSummary(s),{flag:'wx'});}catch(e){console.error(String(e));process.exitCode=1;}}
