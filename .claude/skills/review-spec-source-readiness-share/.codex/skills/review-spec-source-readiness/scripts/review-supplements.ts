import {existsSync, readFileSync} from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import YAML from 'yaml';
import {map,list,localPath} from './pm-source.ts';

export const owners:Record<string,string>={product:'PM 決定',engineering:'RD／QA 查證',design:'設計確認',unassigned:'尚未分派'};
export const ownerOf=(q:any):string=>map(q.review_route).owner??'unassigned';
export const sha=(file:string)=>createHash('sha256').update(readFileSync(file)).digest('hex');
const text=(v:any)=>typeof v==='string'&&Boolean(v.trim());
const areas=['user_journey','ui_element','error_or_edge_case','other_user_behavior'];
const dimensions=['explicit','partial','inferred','absent','conflict','not_applicable'];

export function loadSupplements(root:string,catalog:any) {
 const reviewed=map(catalog.reviewed_source),errors:string[]=[],warnings:string[]=[];
 const observations=new Map<string,any>();let ledger:any=null,base=root;
 const questions=list(catalog.questions).map(map),ids=new Set(questions.map(q=>q.id));
 const read=(file:any)=>{try {return map(YAML.parse(readFileSync(localPath(root,file),'utf8')));}catch(e){errors.push(String(e));return null;}};
 for(const q of questions){const route=map(q.review_route);if(q.review_route!=null&&(!Object.hasOwn(owners,route.owner)||route.owner==='unassigned'||!text(route.reason)))errors.push(`${q.id}: review_route requires a valid owner and reason`);}
 if(reviewed.observations){
  ledger=read(reviewed.observations);base=path.dirname(localPath(root,reviewed.observations));
  if(ledger){
   if(ledger.schema!=='legacy_behavior_observations/v1'||ledger.authority!=='observed_only_not_product_decision')errors.push('Observation ledger must declare its schema and non-normative authority');
   for(const k of ['date','method','product','version'])if(!text(ledger[k]))errors.push(`Observation ledger missing ${k}`);
   if(!list(ledger.preconditions).length||!Array.isArray(ledger.unverified)||!Array.isArray(ledger.observations))errors.push('Observation ledger requires preconditions, unverified and observations');
   const snippets=new Map<string,any>();
   for(const s of list(ledger.snippet_manifest).map(map)){
    if(!text(s.id)||snippets.has(s.id)||!text(s.label))errors.push('Observation snippet requires unique id and label');
    snippets.set(s.id,s);
    try {
     const image=localPath(base,s.image),original=localPath(base,s.source);
     if(!existsSync(original))errors.push(`Observation original missing: ${s.source}`);
     if(!existsSync(image))errors.push(`Observation image missing: ${s.image}`);
     else if(!/^[a-f0-9]{64}$/.test(s.sha256??'')||sha(image)!==s.sha256)errors.push(`Observation image checksum mismatch: ${s.id}`);
     if(s.crop!=null){const r=map(s.crop);if(!['left','top','width','height'].every(k=>Number.isInteger(r[k])&&r[k]>=(k==='left'||k==='top'?0:1)))errors.push(`Invalid observation crop: ${s.id}`);}
    }catch(e){errors.push(String(e));}
   }
   for(const o of list(ledger.observations).map(map)){
    if(!ids.has(o.question_id)||observations.has(o.question_id))errors.push(`Unknown or duplicate observation question: ${o.question_id}`);
    for(const k of ['summary','remaining','source'])if(!text(o[k]))errors.push(`${o.question_id}: observation missing ${k}`);
    if(!list(o.findings).length||!list(o.findings).every(text)||!Array.isArray(o.images))errors.push(`${o.question_id}: observation findings and images are required`);
    for(const id of list(o.images))if(!snippets.has(id))errors.push(`${o.question_id}: unknown observation image ${id}`);
    observations.set(o.question_id,{...o,figures:list(o.images).map(id=>snippets.get(id)).filter(Boolean)});
   }
  }
 }
 const coverageFile=reviewed.coverage_ledger??(existsSync(path.join(root,'coverage-ledger.yaml'))?'coverage-ledger.yaml':null);
 if(!coverageFile)warnings.push('Coverage ledger absent; source coverage does not prove item-level review coverage.');
 else {
  const c=read(coverageFile);
  if(c){
   if(!['completeness_trial_coverage/v1','completeness_trial_coverage/v2'].includes(c.schema_version))errors.push('Unknown coverage ledger schema');
   const passes=list(c.passes).map(map),passAreas=passes.map(p=>p.area),covered=new Set<string>();
   if(passAreas.length!==4||new Set(passAreas).size!==4||areas.some(a=>!passAreas.includes(a)))errors.push('Coverage ledger requires exactly the four review passes');
   for(const p of passes){if(!text(p.reviewed)||!Array.isArray(p.questions))errors.push('Each coverage pass requires reviewed and questions');for(const id of list(p.questions)){if(!ids.has(id))errors.push(`Coverage pass references unknown question ${id}`);covered.add(id);}}
   for(const q of questions)if(!['resolved','obsolete'].includes(q.status)&&!covered.has(q.id))errors.push(`Active question missing from coverage passes: ${q.id}`);
   const items=list(c.dimension_inventory).map(map),itemIds=new Set<string>();
   if(!Array.isArray(c.dimension_inventory))errors.push('Coverage dimension_inventory is required');
   for(const i of items){
    if(!text(i.dimension)||!dimensions.includes(i.status)||!text(i.reason)||!list(i.sources).length||!list(i.sources).every(text))errors.push('Coverage item requires dimension, valid status, source anchors and reason');
    if(c.schema_version==='completeness_trial_coverage/v2'){
     if(!text(i.id)||itemIds.has(i.id))errors.push('Coverage item ids must be nonempty and unique');itemIds.add(i.id);
     if(!['control','state','journey','other'].includes(i.kind)||!areas.includes(i.area)||!Array.isArray(i.questions))errors.push(`Coverage item ${i.id} requires kind, area and questions`);
     for(const id of list(i.questions))if(!ids.has(id))errors.push(`Coverage item ${i.id} references unknown question ${id}`);
     if(['partial','inferred','absent','conflict'].includes(i.status)&&!list(i.questions).some(id=>questions.some(q=>q.id===id&&!['resolved','obsolete'].includes(q.status))))errors.push(`Coverage gap ${i.id} has no linked question that is active`);
    }
   }
   for(const x of list(c.excluded).map(map))if(!text(x.item)||!text(x.reason))errors.push('Coverage exclusions require item and reason');
   if(c.schema_version==='completeness_trial_coverage/v1')warnings.push('Legacy coverage ledger validated; upgrade to v2 to link each gap to a question.');
  }
 }
 let validation:any=null;
 if(existsSync(path.join(root,'review-validation.yaml'))){
  validation=read('review-validation.yaml');
  if(validation){
   if(validation.schema_version!=='completeness_trial_validation/v1')errors.push('Invalid review validation schema');
   for(const [name,c] of Object.entries(map(validation.checks)) as [string,any][]){
    if(!['data','static_html','interaction','visual'].includes(name)||!['passed','failed','blocked','not_run'].includes(c.status)||!text(c.note))errors.push('Invalid review validation check');
    if(c.status==='passed'){
     try {if(!existsSync(localPath(root,c.artifact))||sha(localPath(root,c.artifact))!==c.artifact_sha256)warnings.push(`${name}: acceptance is stale; artifact changed`);}catch(e){errors.push(String(e));}
     if(name!=='static_html'&&(!c.evidence||!existsSync(localPath(root,c.evidence))))errors.push(`${name}: passed check requires actual evidence`);
    }
   }
  }
 }
 return {errors,warnings,observations,ledger,base,validation};
}
