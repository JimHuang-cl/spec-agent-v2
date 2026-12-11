import {formalLinkGaps} from './filing-state.ts';
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
/** Additive review metadata. Historical unmarked drafts remain readable. */
export type FilingChecks = {
  minimal: {status:'confirmed'|'project-dependent'|'not-checked';reason:string;sourceRefs:string[]};
  bilingual: {actualEnglish:string;actualChinese:string;expectedEnglish:string;expectedChinese:string;reviewed:boolean;sourceRefs:string[]};
  routing: {category:'function'|'ux'|'translation'|'advertising';proposedOwner:string;reason:string;liveOptionRefs:string[];overrideReason?:string};
  linked: {policy?:'recent-similar-v1';asOf?:string;status:'none'|'related'|'unknown';searchRefs:string[];reason:string;items:{bugCode:string;difference:string;readbackRefs:string[];eligibility?:Parameters<typeof formalLinkGaps>[0]}[]};
};
const text=(v:unknown):v is string=>typeof v==='string'&&!!v.trim();
const refs=(v:unknown)=>Array.isArray(v)&&v.length>0&&v.every(text);
const owners:Record<string,string>={function:'RD',ux:'PM',translation:'PC-Doc',advertising:'Marketing'};
export const suggestedOwner=(category:string)=>Object.hasOwn(owners,category)?owners[category]:undefined;
const bugCode=(v:unknown):v is string=>typeof v==='string'&&/^[A-Z]{2,}\d{6}(?:-\d{3,}|P\d{4,})$/.test(v);
function linkedPlanGaps(l:FilingChecks['linked']|undefined,allowUnresolvedLinks=false):string[]{
 const unresolved=allowUnresolvedLinks&&l?.status==='unknown'&&Array.isArray(l.searchRefs)&&l.searchRefs.every(text)&&Array.isArray(l.items)&&l.items.length===0;
 if(!l||!['none','related','unknown'].includes(l.status)||!text(l.reason)||(!refs(l.searchRefs)&&!unresolved)||!Array.isArray(l.items))return ['Linked eBug assessment/search missing'];
 const g:string[]=[];
 if(l.status==='unknown'&&!unresolved)g.push('Linked eBug search unresolved');
 if(l.status==='none'&&l.items.length||l.status==='related'&&!l.items.length)g.push('Linked eBug disposition conflicts with items');
 if(new Set(l.items.map(x=>x?.bugCode)).size!==l.items.length)g.push('Duplicate linked eBug');
 for(const x of l.items)if(!x||!bugCode(x.bugCode)||!text(x.difference)||!Array.isArray(x.readbackRefs)||!x.readbackRefs.every(text))g.push('Linked eBug code/difference/readback invalid');
 if(l.policy==='recent-similar-v1')for(const x of l.items){if(!x.eligibility||x.eligibility.asOf!==l.asOf)g.push('Current formal-link eligibility/asOf missing');else g.push(...formalLinkGaps(x.eligibility));}
 return g;
}
/** Publication may append readback refs, but cannot change the approved linkage plan. */
export function sameFilingPlan(a:unknown,b:unknown):boolean{
 const plan=(v:unknown)=>JSON.stringify(v,(key,value)=>key==='readbackRefs'?undefined:value);
 return plan(a)===plan(b);
}
export function filingBindingGaps(i:{source?:string;filingPolicy?:unknown;filingChecks?:unknown;humanDelivery?:{filingChecks?:unknown}},published=false):string[]{
 if(i.source==='rd-pm')return [];
 if(i.filingPolicy===undefined&&i.filingChecks===undefined&&i.humanDelivery?.filingChecks===undefined)return [];
 const g:string[]=[];
 if(i.filingPolicy!=='review-v1'||!i.filingChecks)g.push('New filing checks require review-v1 policy and outer metadata');
 if(i.humanDelivery&&(published?!sameFilingPlan(i.filingChecks,i.humanDelivery.filingChecks):JSON.stringify(i.filingChecks)!==JSON.stringify(i.humanDelivery.filingChecks)))g.push('Human delivery filing checks differ from outer metadata');
 return g;
}
export function filingCheckGaps(i:{source:string;filingPolicy?:string;filingChecks?:FilingChecks;owner:string;description:string},_beforeFile=false,allowUnresolvedLinks=false):string[]{
 if(i.source==='rd-pm')return []; // Source Description remains byte-for-byte unchanged.
 if(i.filingPolicy===undefined&&i.filingChecks===undefined)return []; // Historical compatibility, not new-policy compliance.
 const g:string[]=[],c=i.filingChecks;
 if(i.filingPolicy!=='review-v1')g.push('Unsupported filing policy');
 if(!c)return [...g,'Filing checks missing'];
 const m=c.minimal;
 if(!m||!['confirmed','project-dependent','not-checked'].includes(m.status)||!text(m.reason)||!Array.isArray(m.sourceRefs)||!m.sourceRefs.every(text)||m.status!=='not-checked'&&!refs(m.sourceRefs))g.push('Minimal reproduction assessment/reason/evidence missing');
 const b=c.bilingual;
 if(!b||!['actualEnglish','actualChinese','expectedEnglish','expectedChinese'].every(k=>text(b[k as keyof typeof b])&&!/[\r\n]/.test(String(b[k as keyof typeof b])))||b.reviewed!==true||!refs(b.sourceRefs))g.push('Bilingual results require reviewed text and evidence');
 else {
  const d=i.description.replace(/\r\n/g,'\n');
  const block='Result:\n'+b.actualEnglish+'\n中文摘要：'+b.actualChinese+'\n\nExpect Result:\n'+b.expectedEnglish+'\n中文摘要：'+b.expectedChinese+'\n\n';
  if((d.match(/^Result:$/gm)??[]).length!==1||(d.match(/^Expect Result:$/gm)??[]).length!==1||!(d.startsWith(block)||d.includes('\n'+block)))g.push('Bilingual Result/Expected differs from reviewed Description');
 }
 const r=c.routing,s=r&&suggestedOwner(r.category);
 if(!r||!s||!text(r.proposedOwner)||!text(r.reason)||!refs(r.liveOptionRefs)||r.proposedOwner!==s&&!text(r.overrideReason))g.push('Routing suggestion/live mapping or exception reason missing');
 if(r&&i.owner!==r.proposedOwner)g.push('Reviewed owner differs from routing proposal');
 g.push(...linkedPlanGaps(c.linked,allowUnresolvedLinks));
 return g;
}
export function linkedReadbackGaps(c:FilingChecks|undefined,actualCodes:unknown):string[]{
 if(!c)return ['Linked eBug assessment missing'];
 const planGaps=linkedPlanGaps(c.linked);if(planGaps.length)return planGaps;
 const items=c.linked.items;
 if(!Array.isArray(actualCodes)||!actualCodes.every(code=>typeof code==='string'&&/^[A-Za-z]+[0-9-]+[A-Za-z0-9]*$/.test(code)&&bugCode(code.toUpperCase())))return ['Actual Linked eBug codes missing/invalid'];
 const canonicalCodes=actualCodes.map(code=>code.toUpperCase());
 return [...(new Set(canonicalCodes).size!==canonicalCodes.length||canonicalCodes.some(code=>!items.some(x=>x.bugCode===code))?['Unexpected/duplicate remote Linked eBug']:[]),...items.flatMap(x=>!refs(x.readbackRefs)||!canonicalCodes.includes(x.bugCode)?['Linked eBug remote readback missing: '+x.bugCode]:[])];
}
export function filingCheckSummary(c:FilingChecks|undefined):string{
 if(!c)return '歷史草稿：尚未依新版完成最簡流程、中英結果、分派及關聯檢查。';
 const label=(values:Record<string,string>,key:unknown)=>typeof key==='string'&&Object.hasOwn(values,key)?values[key]:'缺少或不支援';
 const links=Array.isArray(c.linked?.items)?c.linked.items.map(x=>!x?'關聯資料不完整':`${x.bugCode??'缺少 BugCode'}：${x.difference??'尚未說明差異'}；遠端關聯${refs(x.readbackRefs)?'已有讀回憑據':'待建立後讀回'}`).join('\n'):'缺少關聯清單';
 return `最簡流程：${label({confirmed:'已確認最簡流程','project-dependent':'仍需指定專案／素材','not-checked':'尚未驗證簡化'},c.minimal?.status)}\n${c.minimal?.reason??'尚未說明'}\n分派建議：${label({function:'功能',ux:'UX',translation:'翻譯',advertising:'廣告'},c.routing?.category)} → ${c.routing?.proposedOwner??'待確認'}\n${c.routing?.reason??'尚未說明'}${c.routing?.overrideReason?'\n例外理由：'+c.routing.overrideReason:''}\n關聯問題：${label({none:'查過，沒有相關單',related:'有相關但不同的問題',unknown:'尚未查明，暫緩'},c.linked?.status)}\n${c.linked?.reason??'尚未說明'}\n${links}`;
}

if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){
 try{const p=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));const gaps=linkedReadbackGaps(p.filingChecks,p.actualCodes);console.log(JSON.stringify({gaps,scope:'Local supplied readback only; no remote write or authorization'},null,2));if(gaps.length)process.exitCode=2;}catch{console.error('Invalid linked readback input; expected filingChecks and actualCodes');process.exitCode=1;}
}
