import {writeFileSync} from 'node:fs';
import path from 'node:path';
const obj=(v:any):any=>v&&typeof v==='object'&&!Array.isArray(v)?v:{};
const text=(v:any)=>typeof v==='string'&&v.trim().length>0;
export function readinessErrors(catalog:any,preliminary=false):string[]{
 const r=obj(catalog.reviewed_source).readiness;
 if(r===undefined)return preliminary?['Preliminary delivery requires readiness metadata']:[];
 const errors:string[]=[];
 if(r.schema_version!=='spec_source_readiness/v1')errors.push('Invalid readiness schema');
 if(r.delivery!==(preliminary?'preliminary':'formal'))errors.push('Readiness delivery mode mismatch');
 if(!Array.isArray(r.scopes)||!r.scopes.length)errors.push('Readiness requires journey/branch scopes');
 const ids=new Set<string>();
 for(const s of r.scopes??[]){
  if(!text(s.id)||ids.has(s.id)||!text(s.journey)||!text(s.branch)||!text(s.reason))errors.push('Readiness scope needs unique id, journey, branch and reason');
  ids.add(s.id);
  if(!['ready','partial','blocked'].includes(s.status))errors.push('Invalid readiness status');
  if(!['complete','missing','unavailable','unknown'].includes(s.input_status)||!['reviewed','not_reviewed','partial'].includes(s.source_review))errors.push('Separate input availability and source review are required');
  if(!Array.isArray(s.sources)||!Array.isArray(s.questions))errors.push('Scope source anchors and question IDs must be arrays');
  if(s.source_review==='reviewed'&&!s.sources?.length)errors.push('Reviewed scope needs source anchors');
  if(s.status==='ready'&&(preliminary||s.input_status!=='complete'||s.source_review!=='reviewed'||s.questions?.some((id:string)=>{
   const q=(catalog.questions??[]).find((q:any)=>q.id===id);
   return !['resolved','obsolete'].includes(q?.status)&&(['blocked','partial'].includes(q?.impact?.contract_generation)||['blocked','partial'].includes(q?.impact?.test_case_generation));
  })))errors.push(`${s.id}: ready requires complete reviewed inputs and no generation gaps`);
  if(s.questions?.some((id:string)=>!(catalog.questions??[]).some((q:any)=>q.id===id)))errors.push('Unknown readiness question reference');
 }
 const states=(r.scopes??[]).map((s:any)=>s.status);
 const overall=states.every((s:string)=>s==='ready')?'ready':states.every((s:string)=>s==='blocked')?'blocked':'partial';
 if(r.overall!==overall)errors.push('Overall readiness must summarize scopes');
 if(preliminary&&(!Array.isArray(r.limitations)||!r.limitations.length))errors.push('Preliminary report requires limitations');
 if(preliminary&&(catalog.questions??[]).length)errors.push('Preliminary candidates must remain outside formal PM questions');
 return errors;
}
const escape=(v:any)=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
export function readinessHtml(catalog:any):string{
 const r=obj(catalog.reviewed_source).readiness;if(!r)return '';
 return `<section aria-label="來源準備度"><h2>來源準備度：${escape(r.overall)}</h2><p>${r.delivery==='preliminary'?'初步報告：尚未完成來源核對或獨立審查，不可作為正式生成依據。':'正式審查結論；生成作業須由後續流程執行。'}</p><ul>${(r.limitations??[]).map((v:any)=>`<li>${escape(v)}</li>`).join('')}</ul><table><thead><tr><th>流程／分支</th><th>準備度</th><th>來源狀態</th><th>判定依據</th></tr></thead><tbody>${(r.scopes??[]).map((s:any)=>`<tr><td>${escape(s.journey)}／${escape(s.branch)}</td><td>${escape(s.status)}</td><td>${escape(s.input_status)}／${escape(s.source_review)}</td><td>${escape(s.reason)}<br>${(s.sources??[]).map(escape).join('；')}</td></tr>`).join('')}</tbody></table></section>`;
}
export function renderPreliminary(catalog:any,root:string,output?:string):void{
 const errors=readinessErrors(catalog,true);if(errors.length)throw Error(errors.join('; '));
 const destination=path.resolve(output??path.join(root,'spec-source-readiness-preliminary.html'));
 if(destination===path.join(root,'spec-completeness-review.html'))throw Error('Preliminary report cannot overwrite formal HTML');
 writeFileSync(destination,`<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Spec 來源準備度初步報告</title><style>body{font:16px/1.7 sans-serif;max-width:1000px;margin:auto;padding:24px}table{width:100%;border-collapse:collapse}td,th{border:1px solid #ccc;padding:10px;text-align:left;overflow-wrap:anywhere}@media(max-width:600px){body{padding:12px}table{font-size:13px}}</style><h1>${escape(catalog.feature_id)}：初步報告</h1>${readinessHtml(catalog)}<p>未核實問題保留於 question-candidates.yaml；本報告未發布正式 PM 問題清單。</p></html>`);
}
