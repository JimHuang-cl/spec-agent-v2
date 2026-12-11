/** Offline stage planner. Never handles credential values, publishes or runs Git/browser actions. */
import fs from 'node:fs';import path from 'node:path';import {pathToFileURL} from 'node:url';import {selectBrowser,type BrowserRouting} from './browser-routing.ts';
export type VisualCase={page:string;width:number;height:number};
export type SitesVisualState={policy:'sites-private-visual-v1';currentDenied:boolean;sameOperationProhibited:boolean;scopeUnclear:boolean;historicalFileDenied:boolean;authority:{publication:boolean;siteRepositoryCommitPush:boolean;memoryOnlySitesCredential:boolean;messageRef:string};site:{projectId:string|null;registration:'not-started'|'intent'|'uncertain'|'confirmed';audience:'owner-private'|'other'|'unknown';expectedOrigin:string;sourceRefs:string[]};route:{state:'unobserved'|'login-required'|'allowed'|'policy-denied'|'unavailable';sourceRefs:string[]};source:{authMode:'unknown'|'work_proxy'|'http_extra_header'|'unsupported';checkoutPath:string;observedGitRoot:string|null;mainRepositoryRoot:string;manifestProjectId:string|null;dirty:boolean;localCommit:string|null;pushedCommit:string|null;pushOutcome:'not-started'|'confirmed'|'uncertain';archiveCommit:string|null};deployment:{state:'not-started'|'pending'|'building'|'publishing'|'uncertain'|'succeeded'|'failed';commit:string|null;receiptRef:string};access:{verified:boolean;contentDigest:string;sourceRefs:string[]};contentDigest:string;browser:BrowserRouting;required:VisualCase[];observations:(VisualCase&{contentDigest:string;passed:boolean;screenshotRef:string;sourceRefs:string[]})[]};
const refs=(v:unknown):v is string[]=>Array.isArray(v)&&v.length>0&&v.every(x=>typeof x==='string'&&!!x.trim());
const h=(v:unknown)=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v);const commit=(v:unknown)=>typeof v==='string'&&/^[a-f0-9]{40}$/.test(v);
const norm=(s:string)=>{const n=path.resolve(s);return process.platform==='win32'?n.toLowerCase():n;};
const pageAllowed=(page:string,origin:string)=>{try{const u=new URL(page,origin);return u.origin===new URL(origin).origin&&u.protocol==='https:'&&!u.username&&!u.password&&!u.search;}catch{return false;}};
const caseId=(c:VisualCase)=>JSON.stringify([c.page,c.width,c.height]);
export function siteCheckoutGaps(sitePath:string,mainRoot:string,observedRoot:string|null,projectId:string,manifestId:string|null){
 if(!sitePath?.trim()||!mainRoot?.trim()||!observedRoot?.trim()||norm(sitePath)!==norm(observedRoot)||norm(observedRoot)===norm(mainRoot))return ['Git must be rooted at the separate Site checkout, never main project'];
 return projectId===manifestId?[]:['Site manifest project_id differs from selected Site'];
}
export function planSitesVisual(i:SitesVisualState){
 const result=(next:string,status='ready',gaps:string[]=[])=>({policy:'sites-private-visual-v1',next,status,gaps,execute:false,visualLogin:i?.route?.state==='login-required'?'needs-human':'unconfirmed',scope:'Offline supplied state only; real authorization/tool responses and evidence require operator review'});
 if(i?.currentDenied===true||i?.route?.state==='policy-denied'||i?.browser?.policyDenied===true)return result('retain-pending','pending',['Current explicit policy denial; no alternative surface, URL or republishing workaround']);
 if(i?.sameOperationProhibited===true||i?.scopeUnclear===true)return result('review-current-policy-scope','pending',['Review actual operation restriction; do not infer a permanent content ban from file protocol history']);
 if(i?.policy!=='sites-private-visual-v1'||i.currentDenied!==false||i.sameOperationProhibited!==false||i.scopeUnclear!==false||typeof i.historicalFileDenied!=='boolean'||!i.authority||!i.site||!i.route||!i.source||!i.deployment||!i.access)return result('repair-input','pending',['Missing or invalid state']);
 if(i.authority.publication!==true||!i.authority.messageRef?.trim())return result('retain-pending','pending',['Exact private publication authority missing']);
 if(!['not-started','intent','uncertain','confirmed'].includes(i.site.registration))return result('repair-input','pending',['Unknown registration state']);
 if(i.site.registration==='intent'||i.site.registration==='uncertain')return result('reconcile-existing-registration');
 if(!i.site.projectId)return i.site.registration==='not-started'?result('register-one-new-private-site'):result('reconcile-existing-registration');
 if(i.site.registration!=='confirmed')return result('reconcile-existing-registration');
 if(i.site.audience!=='owner-private')return result('verify-private-audience','pending',['Never silently change audience or deploy publicly']);
 let url:URL;try{url=new URL(i.site.expectedOrigin);}catch{return result('verify-tool-returned-origin','pending',['Missing tool-returned HTTPS origin']);}
 if(url.protocol!=='https:'||url.username||url.password||url.search||url.hash||url.pathname!=='/'||['localhost','[::1]','0.0.0.0'].includes(url.hostname)||url.hostname.startsWith('127.')||url.hostname.endsWith('.localhost')||!refs(i.site.sourceRefs))return result('verify-tool-returned-origin','pending',['Expected origin must be tool-returned hosted HTTPS, not guessed/local/credential URL']);
 if(!['unobserved','login-required','allowed','unavailable'].includes(i.route.state))return result('repair-input','pending',['Unknown route state']);
 if(i.route.state==='unobserved')return result('inspect-private-https-entry');
 if(i.route.state==='unavailable'||!refs(i.route.sourceRefs))return result('verify-current-tool-capability','pending',['Current entry observation unavailable; not evidence of content denial']);
 if(i.source.pushOutcome==='uncertain')return result('reconcile-source-push');
 if(!['not-started','confirmed'].includes(i.source.pushOutcome)||typeof i.source.dirty!=='boolean')return result('repair-input','pending',['Invalid source state']);
 if(i.source.authMode==='unknown')return i.authority.memoryOnlySitesCredential===true?result('obtain-sites-source-access-in-memory'):result('retain-pending','pending',['Credential response may include a token; scoped memory-only authority required']);
 if(!['work_proxy','http_extra_header'].includes(i.source.authMode))return result('retain-pending','pending',['Unsupported actual source auth_mode; never force work_proxy or use eBug token']);
 if(i.source.authMode==='http_extra_header'&&i.authority.memoryOnlySitesCredential!==true)return result('retain-pending','pending',['Memory-only Site credential authority missing']);
 if(!i.source.observedGitRoot)return result('open-separate-site-source');
 const checkout=siteCheckoutGaps(i.source.checkoutPath,i.source.mainRepositoryRoot,i.source.observedGitRoot,i.site.projectId,i.source.manifestProjectId);if(checkout.length)return result('repair-site-checkout','pending',checkout);
 if(i.source.dirty||!commit(i.source.localCommit)||i.source.pushOutcome!=='confirmed'||i.source.pushedCommit!==i.source.localCommit||i.source.archiveCommit!==i.source.localCommit)return i.authority.siteRepositoryCommitPush===true?result('commit-push-package-site-only'):result('retain-pending','pending',['Site-only commit/push authority required; no main-project commit']);
 if(i.deployment.state==='uncertain')return result('reconcile-existing-deployment');
 if(['pending','building','publishing'].includes(i.deployment.state))return result('wait-existing-deployment');
 if(i.deployment.state==='not-started')return result('deploy-owner-private-exact-pushed-archive');
 if(i.deployment.state!=='succeeded')return result('review-deployment-failure','pending',['No successful deployment receipt; do not report published']);
 if(i.deployment.commit!==i.source.localCommit||!i.deployment.receiptRef?.trim())return result('reconcile-deployment-binding','pending',['Deployment does not bind current source commit']);
 // Human authentication is visual-only: do not block independent authorized source preparation/publication above.
 if(i.route.state==='login-required')return result('await-human-internal-login','pending',['User completes normal login; never read password/OTP or bypass token']);
 if(!h(i.contentDigest)||i.access.verified!==true||i.access.contentDigest!==i.contentDigest||!refs(i.access.sourceRefs))return result('verify-anonymous-and-authorized-page-assets');
 const browser=selectBrowser(i.browser);if(browser.status==='pending')return result('resolve-browser-admission','pending',[browser.reason]);
 if(!Array.isArray(i.required)||!i.required.length||new Set(i.required.map(caseId)).size!==i.required.length||i.required.some(c=>!c.page?.trim()||!pageAllowed(c.page,i.site.expectedOrigin)||!Number.isSafeInteger(c.width)||!Number.isSafeInteger(c.height)||c.width<1||c.height<1)||!Array.isArray(i.observations))return result('repair-visual-matrix','pending',['Explicit unique actual page/viewport scope required']);
 if(i.observations.some(o=>o.contentDigest===i.contentDigest&&o.passed===false))return result('fix-and-republish-observed-issue','pending',['Preserve failed evidence; validate fixes and collect again without inventing observations']);
 const missing=i.required.filter(c=>{const rows=i.observations.filter(o=>caseId(o)===caseId(c)&&o.contentDigest===i.contentDigest);return rows.length!==1||rows[0].passed!==true||!rows[0].screenshotRef?.trim()||!refs(rows[0].sourceRefs);});
 return missing.length?result('collect-private-visual-evidence'):result('append-completion-and-reset-viewport','complete');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){try{const [file,out]=process.argv.slice(2);if(!file||!out)throw Error('Usage: sites-visual-workflow.ts state.json NEW-plan.json');const r=planSitesVisual(JSON.parse(fs.readFileSync(file,'utf8')));fs.writeFileSync(out,JSON.stringify(r,null,2)+'\n',{flag:'wx'});console.log(JSON.stringify(r));if(r.status==='pending')process.exitCode=2;}catch(e){console.error('Invalid Sites visual input/output; raw inputs are not printed');process.exitCode=1;}}
