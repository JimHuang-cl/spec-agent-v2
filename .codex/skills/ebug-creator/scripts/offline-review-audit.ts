import {attachmentPolicyGaps} from './attachment-policy.ts';
import {directAttachment,humanDeliveryGaps} from './human-delivery.ts';
import {RunFiles} from './run-files.ts';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {validate,snapshot,checkReview,sha256,type Batch} from './batch.ts';
import {diagnosticGaps,diagnosticSummary} from './pdr-diagnostics.ts';
import {zipMembers} from './archive.ts';
const esc=(s:string)=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
const decode=(s:string)=>s.replace(/&(amp|lt|gt|quot|#39);/g,(_,x:string)=>({'amp':'&','lt':'<','gt':'>','quot':'"','#39':"'"}[x]!));
function attrs(tag:string):Record<string,string>{const a:Record<string,string>={};for(const m of tag.matchAll(/\s([\w-]+)="([^"]*)"/g)){if(m[1] in a)throw Error('Duplicate HTML attribute');a[m[1]]=decode(m[2]);}return a;}
export type AuditIdentity={issue:string;name:string;bytes:number;sha256:string};
/** Generated review grammar only. Never executes browser/HTML/JS or reads remote URLs. */
export function auditOfflineReview(batch:Batch,base:string,reviewFile:string,expected?:AuditIdentity[],io=new RunFiles()){
 validate(batch);const page=io.read(reviewFile).toString('utf8'),gaps:string[]=[];
 const snap=snapshot(batch,base,io);if(!page.includes(`const digest=${JSON.stringify(snap.digest)};`))gaps.push('Review batch digest mismatch');
 const folder=path.resolve(reviewFile.replace(/\.html?$/i,'')+'.assets');let integrity:{assets:number;htmlSha256:string}|undefined;
 if(fs.existsSync(folder)){try{integrity=checkReview(reviewFile,io);}catch(e){gaps.push(String(e));}}
 else integrity={assets:0,htmlSha256:io.hash(reviewFile)};
 const markup=page.replace(/<!--[\s\S]*?-->/g,'').replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'').replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi,'');
 const cardIds=[...markup.matchAll(/<article\b[^>]*>/g)].map(m=>attrs(m[0]).id);if(cardIds.length!==batch.issues.length||cardIds.some((id,n)=>id!==batch.issues[n]?.id))gaps.push('Unexpected/duplicate/reordered review cards');
 const results:{issue:string;delivered:number;payloads:number;zipMembers:number;archivedSources:number;diagnosticGaps:string[]}[]=[];
 const identities:AuditIdentity[]=[];
 const payload=(uri:string):Buffer=>{
  if(/^data:[^,]*;base64,/.test(uri)){const encoded=uri.slice(uri.indexOf(',')+1);if(!/^[A-Za-z0-9+/]*={0,2}$/.test(encoded))throw Error('Invalid embedded payload');const bytes=Buffer.from(encoded,'base64');if(bytes.toString('base64')!==encoded)throw Error('Noncanonical embedded base64');return bytes;}
  if(/^[a-z][a-z0-9+.-]*:/i.test(uri)||uri.startsWith('//')||/[?#]/.test(uri))throw Error('Remote/unsupported payload URI');
  const target=path.resolve(path.dirname(reviewFile),decodeURIComponent(uri));if(path.dirname(target)!==folder)throw Error('Payload outside review assets');return io.read(target);
 };
 for(const i of batch.issues){
  const start=markup.indexOf(`<article id="${esc(i.id)}"`),end=markup.indexOf('</article>',start);if(start<0||end<0){gaps.push(`${i.id}: review card missing`);continue;}const card=markup.slice(start,end);
  if(i.descriptionLayout==='qa-v3')gaps.push(...humanDeliveryGaps(i.humanDelivery,base,i.attachments,i.description).map(g=>i.id+': '+g));
  const delivered=i.attachments.filter(directAttachment);let payloads=0,zipCount=0,archivedSources=0;
  const videos=new Map([...card.matchAll(/<video\b[^>]*>/g)].map(m=>{const a=attrs(m[0]);return [a.id,a.src];}));const links=[...card.matchAll(/<a\b[^>]*>/g)].map(m=>attrs(m[0]));
  if(links.some(l=>l.download&&!i.attachments.some(a=>path.basename(a.path)===l.download)))gaps.push(`${i.id}: unlisted download entry`);
  const policy=attachmentPolicyGaps(i.humanDelivery?.deliveryPolicy==='rd-evidence-v1'?{...i,attachmentPolicy:'rd-evidence-v1'}:i,base);
  const dg=i.target?.product==='PowerDirector'&&i.source!=='rd-pm'?diagnosticGaps(i.pdrDiagnostics,i.fullBuild,i.attachments,base,io):[];
  if(i.target?.product==='PowerDirector'&&i.source!=='rd-pm'){
   const panel=card.match(/<section><h3>PDR 診斷附件與缺件原因<\/h3><pre>([\s\S]*?)<\/pre><\/section>/);
   if(!panel||panel[1]!==esc(diagnosticSummary(i.pdrDiagnostics)))gaps.push(`${i.id}: direct diagnostic panel missing/stale`);
  }
  if(!card.includes(`附件 ${delivered.length} 件`))gaps.push(`${i.id}: delivered count mismatch`);
  const archives=new Map<string,Map<string,Buffer>>();
  for(const a of delivered){
   const name=path.basename(a.path);try{
    const source=io.read(path.resolve(base,a.path)),identity={issue:i.id,name,bytes:source.length,sha256:io.hash(path.resolve(base,a.path))};identities.push(identity);
    const match=links.filter(l=>l.download===name);if(match.length!==1)throw Error('Missing/duplicate delivered download');
    const uri=match[0]['data-video-download']?videos.get(match[0]['data-video-download']):match[0].href;if(!uri)throw Error('Unresolved download/video source');
    if(!payload(uri).equals(source))throw Error('HTML download payload differs from staged source');payloads++;
    if(/\.zip$/i.test(a.path)){const members=io.zip(path.resolve(base,a.path));archives.set(path.resolve(base,a.path),members);zipCount+=members.size;}
   }catch(e){gaps.push(`${i.id}/${name}: ${String(e)}`);}
  }
  for(const a of i.attachments.filter(a=>a.archivedIn)){try{const members=archives.get(path.resolve(base,a.archivedIn!.path));const member=members?.get(a.archivedIn!.member);if(!member||!member.equals(io.read(path.resolve(base,a.path))))throw Error('Archived source/member differs');archivedSources++;}catch(e){gaps.push(`${i.id}/${a.path}: ${String(e)}`);}}
  results.push({issue:i.id,delivered:delivered.length,payloads,zipMembers:zipCount,archivedSources,diagnosticGaps:[...dg,...policy]});
 }
 if(expected){if(expected.length!==identities.length||new Set(expected.map(e=>e.issue+'\0'+e.name)).size!==expected.length||expected.some(e=>!identities.some(a=>a.issue===e.issue&&a.name===e.name&&a.bytes===e.bytes&&a.sha256===e.sha256)))gaps.push('Independent attachment identity inventory mismatch');}
 io.verifyStable();
 return {metrics:{...io.metrics},scope:'offline generated HTML grammar, bytes and metadata only',batchDigest:snap.digest,gaps,issues:results,identities,independentIdentityCheck:expected?'provided':'not provided; source consistency only',integrity,browserVisualAcceptance:'pending',remoteAccess:false,remoteMutation:false};
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 try{const {runOfflineAuditCommand}=await import('./offline-audit-command.ts');await runOfflineAuditCommand(process.argv.slice(2),auditOfflineReview);}catch(e){console.error(String(e));process.exitCode=1;}
}
