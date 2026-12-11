/** Offline admission for private-hosted visual acceptance. Does not publish, probe or authenticate. */
import fs from 'node:fs';import path from 'node:path';import {pathToFileURL} from 'node:url';
import {selectBrowser,type BrowserRouting} from './browser-routing.ts';
export type PriorDenialReview={scope:'protocol'|'content'|'operation'|'unknown';applicability:'same-operation'|'unrelated-operation'|'permitted-https-route'|'unclear';authority:'explicit-tool-policy'|'current-tool-response';operation:string;sourceRefs:string[];hostedRoute?:{url:string;outcome:'login-gate'|'authorized-content';sourceRefs:string[]}};
export type PrivateVisual={priorDenialReview?:PriorDenialReview;policy:'private-site-first-v1';policyDenied:boolean;priorBlockedOperation:boolean;publicationAuthorized:boolean;authorizationRef:string;contentDigest:string;now:string;pages:string[];deployment:{published:boolean;contentDigest:string;sourceRefs:string[]};access:{mode:'allowlist'|'organization'|'unlisted'|'public'|'unknown';anonymousDenied:boolean;authorizedRead:boolean;assetsProtected:boolean;checkedAt:string;expiresAt:string;contentDigest:string;pages:string[];sourceRefs:string[]};routing:BrowserRouting};
const hash=(v:unknown)=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v);
const refs=(v:unknown):v is string[]=>Array.isArray(v)&&v.length>0&&v.every(x=>typeof x==='string'&&!!x.trim());
function allowedUrl(value:string){try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password&&!u.search&&!['localhost','[::1]','0.0.0.0'].includes(u.hostname)&&!u.hostname.startsWith('127.')&&!u.hostname.endsWith('.localhost');}catch{return false;}}
/** Receipts must describe every exact page URL, not just the homepage. No implicit normalization. */
export function privateVisualGaps(i:PrivateVisual):string[]{
 if(i?.policyDenied===true||i?.routing?.policyDenied===true)return ['policy-denied: keep pending; publishing/mirroring the blocked operation is not a workaround'];
 if(i?.priorBlockedOperation===true){
  const review=i.priorDenialReview;
  const base=review&&['protocol','content','operation','unknown'].includes(review.scope)&&review.operation===i.routing?.operation&&refs(review.sourceRefs);
  const unrelated=base&&review.applicability==='unrelated-operation'&&review.authority==='explicit-tool-policy';
  const route=review?.hostedRoute;
  const hosted=base&&review.scope==='protocol'&&review.applicability==='permitted-https-route'&&review.authority==='current-tool-response'&&route&&allowedUrl(route.url)&&['login-gate','authorized-content'].includes(route.outcome)&&refs(route.sourceRefs)&&refs(i.pages)&&i.pages.every(p=>{try{return new URL(p).origin===new URL(route.url).origin;}catch{return false;}});
  if(!unrelated&&!hosted)return ['prior-denial-scope-review-pending: inspect actual restriction and current tool response; file protocol history is not a permanent HTTPS/content ban'];
 }
 const g:string[]=[];
 if(i?.policy!=='private-site-first-v1'||i.policyDenied!==false||typeof i.priorBlockedOperation!=='boolean')return ['Missing/invalid private visual policy observation'];
 if(i.publicationAuthorized!==true||typeof i.authorizationRef!=='string'||!i.authorizationRef.trim())g.push('Exact private publication scope not authorized');
 if(!hash(i.contentDigest))g.push('Reviewed content digest required');
 if(!refs(i.pages)||new Set(i.pages).size!==i.pages.length||i.pages.some(p=>!allowedUrl(p)))g.push('Exact private hosted HTTPS page URLs required; no file/data/localhost/credential URLs');
 if(i.deployment?.published!==true||i.deployment.contentDigest!==i.contentDigest||!refs(i.deployment.sourceRefs))g.push('Current published deployment and digest observation required');
 const a=i.access;
 if(!a||!['allowlist','organization'].includes(a.mode)||a.anonymousDenied!==true||a.authorizedRead!==true||a.assetsProtected!==true||!refs(a.sourceRefs))g.push('Verified audience restriction and anonymous denial required; unlisted is not private');
 if(!a||a.contentDigest!==i.contentDigest||!refs(a.pages)||!refs(i.pages)||a.pages.length!==i.pages.length||new Set(a.pages).size!==a.pages.length||a.pages.some(p=>!i.pages.includes(p)))g.push('Access observation must bind current digest and every exact page');
 const now=Date.parse(i.now),start=Date.parse(a?.checkedAt??''),end=Date.parse(a?.expiresAt??'');if(![now,start,end].every(Number.isFinite)||start>now||end<=now||end<=start)g.push('Fresh access observation window required');
 return g;
}
export function selectVisualBrowser(input:PrivateVisual){
 const gaps=privateVisualGaps(input);
 if(gaps.length)return {policy:'private-site-first-v1',status:'pending',browser:null,gaps,execute:false,scope:'Offline supplied publication/access observations only; no deployment, credential or browser operation'};
 const route=selectBrowser(input.routing);return {...route,policy:'private-site-first-v1',gaps:route.status==='pending'?[route.reason]:[],scope:'Offline supplied publication/access observations only; selected does not prove visual acceptance'};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){try{const [file,out]=process.argv.slice(2);if(!file||!out)throw Error('Usage: private-visual.ts plan.json NEW-receipt.json');const r=selectVisualBrowser(JSON.parse(fs.readFileSync(file,'utf8')));fs.writeFileSync(out,JSON.stringify(r,null,2)+'\n',{flag:'wx'});console.log(JSON.stringify(r));if(r.status==='pending')process.exitCode=2;}catch(e){console.error(String(e));process.exitCode=1;}}
