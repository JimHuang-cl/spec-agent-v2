import {existsSync,readFileSync,writeFileSync} from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import YAML from 'yaml';
import {map,list,localPath} from './pm-source.ts';
import {sha} from './review-supplements.ts';
const digest=(v:any)=>createHash('sha256').update(JSON.stringify(v)).digest('hex');
export function buildIndex(root:string) {
 const catalog=map(YAML.parse(readFileSync(path.join(root,'spec-open-questions.yaml'),'utf8')));
 const manifest=map(YAML.parse(readFileSync(localPath(root,map(catalog.reviewed_source).manifest??'manifest.yaml'),'utf8')));
 const analysisFile=path.join(root,'source-analysis.yaml');
 const analysis=existsSync(analysisFile)?map(YAML.parse(readFileSync(analysisFile,'utf8'))):{};
 const pageAnalysis=new Map(list(analysis.pages).map(map).map(p=>[p.id,p]));
 const pages=list(manifest.pages).map(map).filter(p=>p.status!=='superseded').map(p=>{
  const id=`${p.document}:${p.page}`,markdown=localPath(root,p.markdown),image=localPath(root,p.image);
  const raw=readFileSync(markdown,'utf8'),notes=map(pageAnalysis.get(id));
  const summary=raw.match(/## Spec 整理\r?\n([\s\S]*?)(?=\r?\n## |$)/)?.[1]?.trim()??'';
  return {id,document:p.document,page:p.page,title:p.title,role:p.role??null,status:p.status,markdown:p.markdown,image:p.image,markdown_sha256:sha(markdown),image_sha256:sha(image),metadata_sha256:digest(p),summary,summary_is_interpretation:true,text_scope:/全文抽取|並非僅本頁/.test(raw)?'document_wide':'page',facts:list(notes.facts),controls:list(notes.controls),states:list(notes.states),journeys:list(notes.journeys),related_pages:list(notes.related_pages)};
 });
 if(new Set(pages.map(p=>p.id)).size!==pages.length)throw Error('Duplicate page identity');
 const ids=new Set(pages.map(p=>p.id));
 const graphComplete=analysis.schema_version==='completeness_trial_source_analysis/v1'&&analysis.graph_complete===true&&pages.every(p=>pageAnalysis.has(p.id)&&Array.isArray(map(pageAnalysis.get(p.id)).related_pages));
 for(const p of pages)for(const id of p.related_pages)if(!ids.has(id))throw Error('Unknown related page '+id);
 const questions=list(catalog.questions).map(map).map(q=>({id:q.id,sha256:digest(q),depends_on:list(q.depends_on),source_markdowns:[map(q.source).markdown,...list(map(q.source).related_sources).map(map).map(s=>s.markdown),...list(map(q.source).snippets).map(map).map(s=>s.markdown)].filter(Boolean)}));
 const observations=map(catalog.reviewed_source).observations;
 const sourceInventory=list(map(map(catalog.reviewed_source).source_answer_review).sources).map(map);
 const originalHashes=sourceInventory.map(s=>({id:s.id,sha256:sha(localPath(root,s.file))}));
 return {schema_version:'completeness_trial_source_index/v1',review_completed:false,originals_sha256:digest(originalHashes),manifest_scope_sha256:digest({documents:manifest.documents,feature_id:manifest.feature_id,sources:sourceInventory.map(s=>({id:s.id,role:s.role,file:s.file}))}),analysis_sha256:existsSync(analysisFile)?sha(analysisFile):null,graph_complete:graphComplete,pages,questions,observations_sha256:observations?sha(localPath(root,observations)):null};
}
export function planReview(current:any,baseline:any) {
 const all=current.pages.map((p:any)=>p.id),full=(reason:string)=>({mode:'full',reason,recheck_pages:all,reuse_pages:[],recheck_questions:current.questions.map((q:any)=>q.id),review_performed:false});
 if(!baseline||baseline.schema_version!==current.schema_version||baseline.review_completed!==true)return full('No confirmed reviewed baseline.');
 if(current.manifest_scope_sha256!==baseline.manifest_scope_sha256)return full('Document identity or scope changed.');
 const previous=new Map(baseline.pages.map((p:any)=>[p.id,p]));
 const removed=baseline.pages.filter((p:any)=>!all.includes(p.id));if(removed.length)return full('Pages removed; scope and references need full reconciliation.');
 const changed=current.pages.filter((p:any)=>{const old:any=previous.get(p.id);return !old||['markdown_sha256','image_sha256','metadata_sha256'].some(k=>p[k]!==old[k]);}).map((p:any)=>p.id);
 if(current.originals_sha256!==baseline.originals_sha256&&!changed.length)return full('Original sources changed without refreshed page changes; reacquire and reconcile extraction before reuse.');
 if(changed.length&&(!current.graph_complete||!baseline.graph_complete))return full('Changed sources without a complete reviewed cross-page dependency graph.');
 if(current.analysis_sha256!==baseline.analysis_sha256)return full('Shared source interpretation or dependency graph changed.');
 const selected=new Set<string>(changed),previousQ=new Map(baseline.questions.map((q:any)=>[q.id,q]));
 const qids=new Set<string>(current.questions.filter((q:any)=>!previousQ.has(q.id)||(previousQ.get(q.id) as any).sha256!==q.sha256).map((q:any)=>q.id));
 if(baseline.questions.some((q:any)=>!current.questions.some((x:any)=>x.id===q.id)))return full('Question removed; history and coverage need reconciliation.');
 if(current.observations_sha256!==baseline.observations_sha256)current.questions.forEach((q:any)=>qids.add(q.id));
 let expanded=true;
 while(expanded){expanded=false;const add=(set:Set<string>,id:string)=>{if(!set.has(id)){set.add(id);expanded=true;}};
  for(const p of current.pages)if(selected.has(p.id)||p.related_pages.some((id:string)=>selected.has(id))){add(selected,p.id);p.related_pages.forEach((id:string)=>add(selected,id));}
  const paths=current.pages.filter((p:any)=>selected.has(p.id)).map((p:any)=>p.markdown);
  for(const q of current.questions){if(q.source_markdowns.some((s:string)=>paths.includes(s)))add(qids,q.id);if(qids.has(q.id)||q.depends_on.some((id:string)=>qids.has(id))){add(qids,q.id);q.depends_on.forEach((id:string)=>add(qids,id));}}
  for(const q of current.questions)if(qids.has(q.id))for(const p of current.pages)if(q.source_markdowns.includes(p.markdown))add(selected,p.id);
 }
 return {mode:changed.length?'incremental':qids.size?'question_update':'reuse',reason:changed.length?'Changed pages plus cross-page and question dependencies.':qids.size?'Sources unchanged; review updated decisions/observations and dependent questions.':'Indexed inputs unchanged; reuse prior source review.',recheck_pages:[...selected],reuse_pages:all.filter((id:string)=>!selected.has(id)),recheck_questions:[...qids],review_performed:false};
}
export function writeIndex(root:string,index:any){writeFileSync(path.join(root,'source-index.json'),JSON.stringify(index,null,2));}
