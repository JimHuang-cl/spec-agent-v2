import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {guideRecordingGaps,type GuidePlan} from './video-guide.ts';
type FileIdentity={name:string;bytes:number;sha256:string};
export type GuideSyncReceipt={
  id:string;bugCode:string;bugUrl:string;before:FileIdentity[];addedGuide:FileIdentity;originalName:string;
  descriptionBefore:string;descriptionAfter:string;
  guide:{plan:GuidePlan;recording:{durationSeconds:number;sourceSha256:string;index:{seconds:number;label:string}[]}};
  comment:{expected:string;observed:string;author:string;publishedAt:string;timeline:'guide';receiptRefs:string[]};
  downloads:{name:string;path:string;downloadedAt:string}[];receiptRefs:string[];
};
export function indexTime(seconds:number):string {
  // Integer centiseconds avoid a rounded 60.00-second field near minute boundaries.
  const cs=Math.round(seconds*100),minutes=Math.floor(cs/6000),rest=cs%6000;
  return `${String(minutes).padStart(2,'0')}:${(rest/100).toFixed(2).padStart(5,'0')}`;
}
/** Checks supplied local observations only; no remote action or authorization. */
export function guideSyncGaps(r:GuideSyncReceipt,base=process.cwd()):string[] {
  const gaps:string[]=[];
  if(!r.id||!/^[A-Z]{2,}\d{6}(?:-\d{3,}|P\d{4,})$/i.test(r.bugCode))gaps.push('Existing ticket identity required');
  try{if(new URL(r.bugUrl).protocol!=='https:')throw Error();}catch{gaps.push('Actual HTTPS ticket URL required');}
  if(!r.before?.length||!r.receiptRefs?.length)gaps.push('Before inventory and remote receipts required');
  const expected=[...(r.before??[]),r.addedGuide];
  if(expected.some(a=>!a||!a.name||!Number.isSafeInteger(a.bytes)||a.bytes<0||!/^[a-f0-9]{64}$/i.test(a.sha256)))return [...gaps,'Attachment identity invalid'];
  if(new Set(expected.map(a=>a.name.toLowerCase())).size!==expected.length)gaps.push('New guide must be appended under a distinct name; preserve old files');
  const original=r.before.find(a=>a.name===r.originalName);
  if(!original||original.sha256!==r.guide.plan.sourceSha256)gaps.push('Complete original recording identity missing');
  gaps.push(...guideRecordingGaps(r.guide.plan,r.guide.recording));
  if(r.guide.recording.sourceSha256!==r.addedGuide.sha256)gaps.push('Published guide hash differs from reviewed guide');
  if(!r.descriptionBefore||r.descriptionBefore!==r.descriptionAfter)gaps.push('Original Description changed');
  const c=r.comment;
  if(c?.timeline!=='guide'||!c?.expected||c.expected!==c.observed||!c.author||!Number.isFinite(Date.parse(c.publishedAt))||!c.receiptRefs?.length)gaps.push('Exact remote index comment readback required');
  if(!c?.expected?.includes(r.addedGuide.name)||r.guide.recording.index.some(x=>!c.expected.includes(`${indexTime(x.seconds)} ${x.label}`)))gaps.push('New-guide comment filename/time index incomplete');
  const downloads=r.downloads??[];
  if(downloads.length!==expected.length||new Set(downloads.map(d=>d.name.toLowerCase())).size!==downloads.length||downloads.some(d=>!expected.some(a=>a.name===d.name)))gaps.push('Complete preserved-plus-new attachment readback required');
  for(const a of expected){
    const d=downloads.find(d=>d.name===a.name);
    if(!d||!Number.isFinite(Date.parse(d.downloadedAt))){gaps.push(`Fresh download receipt missing: ${a.name}`);continue;}
    try{const bytes=fs.readFileSync(path.resolve(base,d.path));if(bytes.length!==a.bytes||createHash('sha256').update(bytes).digest('hex')!==a.sha256)gaps.push(`Downloaded bytes differ: ${a.name}`);}catch{gaps.push(`Downloaded file unavailable: ${a.name}`);}
  }
  return gaps;
}
export function mergeGuideSyncHistory(history:GuideSyncReceipt[],receipt:GuideSyncReceipt):GuideSyncReceipt[]{
  const existing=history.find(r=>r.id===receipt.id);
  if(existing&&JSON.stringify(existing)!==JSON.stringify(receipt))throw Error('Existing guide-sync receipt ID has different content');
  return existing?[...history]:[...history,receipt];
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  try{const file=path.resolve(process.argv[2]),gaps=guideSyncGaps(JSON.parse(fs.readFileSync(file,'utf8')),path.dirname(file));console.log(JSON.stringify({gaps,limitation:'Offline consistency only; verify current browser observations, fresh downloads and direct authorization separately.'},null,2));if(gaps.length)process.exitCode=1;}
  catch(e){console.error(String(e));process.exitCode=1;}
}
