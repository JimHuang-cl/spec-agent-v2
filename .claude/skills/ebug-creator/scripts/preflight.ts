import {planSitesVisual} from './sites-visual-workflow.ts';
import {selectVisualBrowser} from './private-visual.ts';
import {selectBrowser} from './browser-routing.ts';
import fs from 'node:fs';import path from 'node:path';import {createHash} from 'node:crypto';import {pathToFileURL} from 'node:url';
export type FileIdentity={name:string;bytes:number;sha256:string};
const hash=(b:Buffer)=>createHash('sha256').update(b).digest('hex');
export const hasVisibleText=(v:unknown):v is string=>typeof v==='string'&&v.replace(/[\p{Default_Ignorable_Code_Point}\p{Cc}\p{Cf}\u2800]/gu,'').trim().length>0;
export const validEvidenceRefs=(v:unknown):v is string[]=>Array.isArray(v)&&v.length>0&&v.every(hasVisibleText);

export function zonedTime(v:string):boolean{if(typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(v)||!Number.isFinite(Date.parse(v)))return false;const [y,m,d]=v.slice(0,10).split('-').map(Number),date=new Date(Date.UTC(y,m-1,d));return date.getUTCFullYear()===y&&date.getUTCMonth()===m-1&&date.getUTCDate()===d&&Number(v.slice(11,13))<24&&Number(v.slice(14,16))<60&&Number(v.slice(17,19))<60;}
export type CapacityReceipt={contentDigest:string;checkedAt:string;expiresAt:string;scope:string;sourceRefs:string[];files:FileIdentity[];serverMaximum:number|null;testedSuccessfulBytes:number|null};
export function capacityGaps(receipt:CapacityReceipt|undefined,digest:string,files:FileIdentity[],now:string):string[]{
 if(!receipt)return ['Capacity receipt pending; unknown is not server-rejected'];if(typeof receipt!=='object'||Array.isArray(receipt))return ['Invalid capacity receipt'];const r=receipt,g:string[]=[];
 if(r.contentDigest!==digest||!hasVisibleText(r.scope)||!validEvidenceRefs(r.sourceRefs)||!zonedTime(now)||!zonedTime(r.checkedAt)||!zonedTime(r.expiresAt)||Date.parse(r.checkedAt)>Date.parse(now)||Date.parse(r.expiresAt)<Date.parse(now))g.push('Stale/unbound capacity receipt');
 const inventory=(rows:FileIdentity[])=>Array.isArray(rows)&&rows.every(f=>f&&typeof f==='object'&&typeof f.name==='string'&&!!f.name.trim()&&Number.isSafeInteger(f.bytes)&&f.bytes>=0&&typeof f.sha256==='string'&&/^[a-f0-9]{64}$/.test(f.sha256))&&new Set(rows.map(f=>f.name.toLowerCase())).size===rows.length?JSON.stringify(rows.map(f=>[f.name,f.bytes,f.sha256]).sort((a,b)=>String(a[0]).localeCompare(String(b[0])))):null;
 const expected=inventory(files),observed=inventory(r.files);
 if(expected===null||observed===null||expected!==observed)g.push('Capacity receipt delivery inventory differs');
 for(const n of [r.serverMaximum,r.testedSuccessfulBytes])if(n!==null&&(!Number.isSafeInteger(n)||n<1))g.push('Invalid capacity size');
 const admitted=r.serverMaximum??r.testedSuccessfulBytes;if(admitted===null)g.push('Capacity remains unknown; local threshold is not server acceptance');else if(Number.isSafeInteger(admitted)&&Number(admitted)>0&&files.some(f=>f.bytes>admitted))g.push('File exceeds documented/tested capacity for this scope');return g;
}
export type DownloadAttempt={attemptId:string;attachmentId:string;startedAt:string;endedAt:string;expected:FileIdentity;outcome:'timeout'|'completed'|'failed';preexistingPaths:string[];artifacts:{path:string;attemptId:string;attachmentId:string;observedAt:string;sourceRefs:string[]}[]};
export function reconcileDownload(a:DownloadAttempt,base=process.cwd()){
 const start=Date.parse(a.startedAt),end=Date.parse(a.endedAt);if(!a.attemptId?.trim()||!a.attachmentId?.trim()||!zonedTime(a.startedAt)||!zonedTime(a.endedAt)||start>end||!Number.isSafeInteger(a.expected.bytes)||a.expected.bytes<0||!/^[a-f0-9]{64}$/.test(a.expected.sha256))throw Error('Invalid download attempt');
 const preexisting=new Set(a.preexistingPaths.map(p=>path.resolve(base,p))),matches:FileIdentity[]=[];const gaps:string[]=[];
 for(const x of a.artifacts){const p=path.resolve(base,x.path),at=Date.parse(x.observedAt);if(x.attemptId!==a.attemptId||x.attachmentId!==a.attachmentId||!x.sourceRefs?.length||!zonedTime(x.observedAt)||at<start||at>end||preexisting.has(p)){gaps.push('Artifact not bound to this fresh attempt');continue;}
  try{const stat=fs.statSync(p);if(!stat.isFile()||stat.birthtimeMs<start||stat.birthtimeMs>end||/\.(?:crdownload|part|tmp)$/i.test(p))throw Error();const b=fs.readFileSync(p);if(b.length!==a.expected.bytes||hash(b)!==a.expected.sha256)throw Error();matches.push({name:x.path,bytes:b.length,sha256:hash(b)});}catch{gaps.push('Partial/missing/changed or nonfresh download');}}
 const verified=matches.length===1&&gaps.length===0;return {attemptId:a.attemptId,originalOutcome:a.outcome,status:verified?(a.outcome==='timeout'?'reconciled-success':'verified'):'uncertain',matches,gaps:matches.length>1?[...gaps,'Ambiguous multiple download results']:gaps,limitation:'Supplied event/source association must be independently observed; bytes alone do not prove freshness.'};
}
/** Compare complete selections, not membership of a newly selected checkbox. */
export function selectedFieldDiff(expected:Record<string,string|string[]>,actual:Record<string,string|string[]>){
 const normalize=(v:unknown)=>Array.isArray(v)?JSON.stringify([...v].sort()):JSON.stringify(v);
 return [...new Set([...Object.keys(expected),...Object.keys(actual)])].filter(k=>normalize(expected[k])!==normalize(actual[k])).map(field=>({field,expected:expected[field]??null,observed:actual[field]??null}));
}
export function observedFrameTargets(pageUrl:string,frames:{src:string;name:string}[]):string[]{
 const base=new URL(pageUrl);return frames.filter(f=>typeof f.src==='string'&&f.src.trim()).map(f=>new URL(f.src,base)).filter(u=>u.origin===base.origin&&!u.username&&!u.password&&['http:','https:'].includes(u.protocol)).map(u=>u.href);
}
export function reviewCapability(input:{fileUrlAllowed:boolean|null;browserAvailable:boolean;denialObserved:boolean;userReviewAvailable:boolean}){
 return {agentBrowserVisual:input.browserAvailable&&input.fileUrlAllowed===true&&!input.denialObserved?'available':'pending',userReview:input.userReviewAvailable?'available':'pending',offlineIntegrity:'independent',next:input.denialObserved?'Preserve pending; use permitted human handoff, do not route the blocked operation through localhost/another surface.':'Use the admitted interface only; missing capability is not a renderer failure.'};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){try{const [mode,file,out]=process.argv.slice(2);if(!file||!out)throw Error('Usage: preflight.ts sites-visual|private-visual|browser-route|download|fields|review-capability|frames input.json NEW-output');const p=JSON.parse(fs.readFileSync(file,'utf8')),base=path.dirname(path.resolve(file)),result=mode==='sites-visual'?planSitesVisual(p):mode==='private-visual'?selectVisualBrowser(p):mode==='browser-route'?selectBrowser(p):mode==='download'?reconcileDownload(p,base):mode==='fields'?selectedFieldDiff(p.expected,p.observed):mode==='review-capability'?reviewCapability(p):mode==='frames'?observedFrameTargets(p.pageUrl,p.frames):null;if(result===null)throw Error('Unknown preflight mode');fs.writeFileSync(out,JSON.stringify(result,null,2)+'\n',{flag:'wx'});}catch(e){console.error(String(e));process.exitCode=1;}}
