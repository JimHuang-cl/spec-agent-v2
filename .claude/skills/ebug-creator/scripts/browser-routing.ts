/** Offline routing decision only. Never opens a browser, reads credentials or retries actions. */
import fs from 'node:fs';import path from 'node:path';import {pathToFileURL} from 'node:url';
export type BrowserRouting={policy:'internal-first-v1';operation:string;policyDenied:boolean;outcome:'not-started'|'confirmed'|'uncertain';internal:{login:'ready'|'unsupported'|'needs-human'|'unknown';functionality:'supported'|'unsupported'|'unknown';sourceRefs:string[]};chrome:{authorized:boolean;loginReady:boolean;functionalitySupported:boolean}};
export function selectBrowser(input:BrowserRouting){
 const pending=(reason:string)=>({policy:'internal-first-v1',status:'pending',browser:null,reason,execute:false} as const);
 // A policy denial dominates even incomplete capability data. No alternative surface is granted.
 if(input?.policyDenied===true)return pending('policy-denied: retain pending; no Chrome/API/localhost/other-surface workaround');
 if(input?.policy!=='internal-first-v1'||input.policyDenied!==false||!input.operation?.trim()||!['not-started','confirmed','uncertain'].includes(input.outcome))return pending('invalid-or-missing-routing-observation');
 if(input.outcome==='uncertain')return pending('uncertain-operation: reconcile original outcome before any browser change or retry');
 const i=input.internal,c=input.chrome;
 if(!i||!['ready','unsupported','needs-human','unknown'].includes(i.login)||!['supported','unsupported','unknown'].includes(i.functionality)||!Array.isArray(i.sourceRefs)||!i.sourceRefs.length||i.sourceRefs.some(r=>typeof r!=='string'||!r.trim()))return pending('missing-internal-capability-observation');
 if(i.login==='ready'&&i.functionality==='supported')return {policy:'internal-first-v1',status:'selected',browser:'internal',reason:'internal-ready',execute:false} as const;
 if(i.login==='needs-human')return pending('human-login-required: request user login in internal browser; not evidence of unsupported login');
 if(i.login!=='unsupported'&&i.functionality!=='unsupported')return pending('internal-capability-unknown: inspect support; do not assume fallback');
 if(!c||c.authorized!==true)return pending('Chrome requires existing authorization');
 if(c.loginReady!==true||c.functionalitySupported!==true)return pending('authorized-Chrome-not-ready: retain pending');
 return {policy:'internal-first-v1',status:'selected',browser:'chrome',reason:i.login==='unsupported'?'internal-login-unsupported':'internal-required-function-unsupported',execute:false} as const;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){try{const [file,out]=process.argv.slice(2);if(!file||!out)throw Error('Usage: browser-routing.ts input.json NEW-receipt.json');const result=selectBrowser(JSON.parse(fs.readFileSync(file,'utf8')));fs.writeFileSync(out,JSON.stringify(result,null,2)+'\n',{flag:'wx'});console.log(JSON.stringify(result));if(result.status==='pending')process.exitCode=2;}catch(e){console.error(String(e));process.exitCode=1;}}
