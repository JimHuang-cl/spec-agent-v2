/** Offline byte-preserving maintenance checks. Never accesses a browser, network or credentials. */
import fs from 'node:fs';import path from 'node:path';import {createHash} from 'node:crypto';import {pathToFileURL} from 'node:url';
export const roleTags={source:'Source',recording:'Recording',diagnostic:'RD Log',steps:'Steps',evidence:'Evidence',history:'History'} as const;
export type Role=keyof typeof roleTags;
export type Item={id:string;name:string;bytes:number;sha256:string};
export function attachmentTagGaps(rows:{path:string;role?:Role;archivedIn?:unknown;embeddedIn?:unknown}[]):string[]{return rows.filter(r=>!r.archivedIn&&!r.embeddedIn).flatMap(r=>{try{if(!r.role||taggedName(path.basename(r.path),r.role)!==path.basename(r.path))return ['Direct attachment missing approved role tag: '+r.path];return [];}catch{return ['Invalid direct attachment tag: '+r.path];}});}
export type Rename={original:Item;role:Role;path:string;preserveOriginal:boolean};
export type MaintenancePlan={policy:'attachment-tags-v1';bugCode:string;approval:{message:string;messageRef:string;deleteOriginalIds:string[]};items:Rename[]};
const sha=(b:Buffer)=>createHash('sha256').update(b).digest('hex');
const validName=(n:string)=>!!n&&!/[\\/:*?"<>|\x00-\x1f]/.test(n)&&!/[. ]$/.test(n)&&!/^\.+$/.test(n);
export function taggedName(name:string,role:Role){if(!validName(name)||!(role in roleTags))throw Error('Invalid attachment name/role');const expected='['+roleTags[role]+'] ';if(name.startsWith(expected))return name;if(/^\[[^\]]+\]/.test(name))throw Error('Existing tag conflicts; review explicitly');return expected+name;}
function exactNames(a:string[],b:string[]){return a.length===b.length&&new Set(a).size===a.length&&a.every(n=>b.includes(n));}
export function prepareTagCopies(plan:MaintenancePlan,base:string,out:string){
 if(plan.policy!=='attachment-tags-v1'||!/^V[A-Z]{2}\d{6}P\d{4}$/.test(plan.bugCode)||!plan.approval?.message?.trim()||!plan.approval.messageRef?.trim()||!plan.items.length||fs.existsSync(out))throw Error('Invalid maintenance plan, approval or existing output');
 const ids=new Set<string>(),names=new Set<string>();const prepared=plan.items.map(i=>{const o=i.original;if(!o.id?.trim()||ids.has(o.id)||!Number.isSafeInteger(o.bytes)||o.bytes<0||!/^[a-f0-9]{64}$/.test(o.sha256)||typeof i.preserveOriginal!=='boolean')throw Error('Invalid/duplicate original identity');ids.add(o.id);const name=taggedName(o.name,i.role);if(name===o.name||names.has(name.toLowerCase()))throw Error('Already tagged/duplicate target');names.add(name.toLowerCase());const file=path.resolve(base,i.path);if(!fs.lstatSync(file).isFile()||fs.lstatSync(file).isSymbolicLink())throw Error('Original must be regular file');const bytes=fs.readFileSync(file);if(bytes.length!==o.bytes||sha(bytes)!==o.sha256)throw Error('Original bytes/hash mismatch');return {i,name,bytes};});
 if(new Set(plan.approval.deleteOriginalIds).size!==plan.approval.deleteOriginalIds.length||plan.approval.deleteOriginalIds.some(id=>!ids.has(id)||plan.items.find(i=>i.original.id===id)?.preserveOriginal))throw Error('Deletion conflicts with preserved/unknown original');
 fs.mkdirSync(out,{recursive:true});for(const p of prepared)fs.writeFileSync(path.join(out,p.name),p.bytes,{flag:'wx'});
 const receipt={policy:plan.policy,bugCode:plan.bugCode,status:'prepared-not-uploaded',approval:plan.approval,items:prepared.map(({i,name,bytes})=>({...i,target:{name,bytes:bytes.length,sha256:sha(bytes)}})),remoteMutation:false};fs.writeFileSync(path.join(out,'tag-plan.json'),JSON.stringify(receipt,null,2)+'\n',{flag:'wx'});return receipt;
}
export type TagReceipt=ReturnType<typeof prepareTagCopies>;
export type Download={originalId:string;name:string;path:string;attemptId:string;attachmentId:string;observedAt:string;completed:boolean;sourceRefs:string[]};
export function verifyTagDownloads(receipt:TagReceipt,downloads:Download[],base:string){
 const gaps:string[]=[];const artifacts=new Set<string>(),attempts=new Set<string>();
 if(downloads.length!==receipt.items.length)gaps.push('Expected exactly one current download per tagged item');
 for(const i of receipt.items){const rows=downloads.filter(d=>d.originalId===i.original.id);if(rows.length!==1){gaps.push('Missing/duplicate download: '+i.original.id);continue;}const d=rows[0],file=path.resolve(base,d.path);
  if(d.name!==i.target.name||!d.completed||!d.attemptId?.trim()||attempts.has(d.attemptId)||!d.attachmentId?.trim()||!Number.isFinite(Date.parse(d.observedAt))||!d.sourceRefs?.length||d.sourceRefs.some(r=>!r.trim())||artifacts.has(file.toLowerCase()))gaps.push('Unbound/duplicate current download: '+i.original.id);artifacts.add(file.toLowerCase());attempts.add(d.attemptId);
  try{const b=fs.readFileSync(file);if(b.length!==i.target.bytes||sha(b)!==i.target.sha256)throw Error();}catch{gaps.push('Downloaded bytes/hash mismatch: '+i.original.id);}
 }
 return {passed:gaps.length===0,gaps,scope:'Offline supplied download provenance and actual file bytes; operator must establish current remote origin'};
}
/** Every removal must use a freshly re-observed exact ID/name; callers wait for rendering after each input. */
export function removalTransitionGaps(before:Item[],after:Item[],id:string){const target=before.filter(i=>i.id===id);if(target.length!==1)return ['Removal target is not unique'];const expected=before.filter(i=>i.id!==id);return exactNames(after.map(i=>i.id),expected.map(i=>i.id))&&after.every(i=>{const e=expected.find(e=>e.id===i.id);return e&&JSON.stringify(i)===JSON.stringify(e);})?[]:['Unexpected attachment removal/replacement; discard unsaved changes and reconcile persisted list'];}
export function cleanupGaps(receipt:TagReceipt,downloads:Download[],base:string,before:Item[],after:Item[]){
 const gaps=verifyTagDownloads(receipt,downloads,base).gaps.slice();const deletions=receipt.approval.deleteOriginalIds;
 for(const id of deletions){const i=receipt.items.find(i=>i.original.id===id);if(!i||i.preserveOriginal)gaps.push('Deletion is not authorized');else if(!before.some(o=>o.id===id&&o.name===i.original.name&&o.sha256===i.original.sha256&&o.bytes===i.original.bytes))gaps.push('Original remote identity differs');}
 const expected=before.filter(i=>!deletions.includes(i.id));if(!exactNames(after.map(i=>i.id),expected.map(i=>i.id))||after.some(i=>JSON.stringify(i)!==JSON.stringify(expected.find(e=>e.id===i.id))))gaps.push('Final inventory differs from exact authorized removal set');
 for(const d of downloads)if(!after.some(a=>a.id===d.attachmentId&&a.name===d.name))gaps.push('Download attachment ID not present in final inventory');
 for(const i of receipt.items)if(!after.some(a=>a.name===i.target.name&&a.bytes===i.target.bytes&&a.sha256===i.target.sha256))gaps.push('Verified tagged replacement missing');
 return gaps;
}
export function uploadInventoryGaps(expected:string[],observed:string[],inputFileCount:number){return {gaps:expected.every(n=>observed.filter(o=>o===n).length===1)?[]:['Uploaded attachment rows not confirmed'],inputFileCount,meaning:'An empty file input after selection does not disprove immediate upload; inspect actual rows'};}
export function downloadRecoveryGaps(policyDenied:boolean,transportChanged:boolean){return policyDenied||transportChanged?['Keep pending: never bypass policy denial or silently change transport']:[];}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){try{const [command,file,out]=process.argv.slice(2);if(!file)throw Error('Usage: attachment-maintenance.ts prepare|verify|cleanup input.json [NEW-output-directory]');const input=JSON.parse(fs.readFileSync(file,'utf8')),base=path.dirname(path.resolve(file));if(command==='prepare'){if(!out)throw Error('New output required');console.log(JSON.stringify(prepareTagCopies(input,base,out)));}else if(command==='verify'){const result=verifyTagDownloads(input.receipt,input.downloads,base);console.log(JSON.stringify(result));if(!result.passed)process.exitCode=2;}else if(command==='cleanup'){const gaps=cleanupGaps(input.receipt,input.downloads,base,input.before,input.after);console.log(JSON.stringify({gaps,scope:'Offline cleanup inventory check only; no remote deletion'}));if(gaps.length)process.exitCode=2;}else throw Error('Unknown command');}catch(e){console.error(String(e));process.exitCode=1;}}
