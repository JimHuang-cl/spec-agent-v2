import {readinessErrors} from './source-readiness.ts';
import {existsSync} from 'node:fs';
import path from 'node:path';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import YAML from 'yaml';
import {localPath} from './pm-source.ts';

const digest=(v:any)=>createHash('sha256').update(JSON.stringify(v)).digest('hex');
export const fileDigest=(root:string,file:string)=>createHash('sha256').update(readFileSync(localPath(root,file))).digest('hex');
/** Bind meaning and reviewed excerpts, excluding presentation and review metadata. */
export function questionReviewFingerprint(q:any,sources:any[],questions:any[]=[]):string {
  return digest({question:q.question,semantic_key:q.semantic_key,missing_decisions:q.missing_decisions,
    known_facts:q.known_facts,depends_on:q.depends_on,source:q.source,gap_origin:q.gap_origin,journey_basis:q.journey_basis,
    dependencies:(q.depends_on??[]).map((id:string)=>{const d=questions.find(v=>v.id===id);return {id,question:d?.question,semantic_key:d?.semantic_key,missing_decisions:d?.missing_decisions,resolution:d?.resolution};}),
    sources:sources.map(s=>({id:s.id,role:s.role,file:s.file})),checks:object(q.source_answer_review).checks});
}
export function independentReviewFingerprint(catalog:any,root:string):string {
  const r=object(object(catalog.reviewed_source).source_answer_review);
  return digest({sources:r.sources,coverage:fileDigest(root,object(catalog.reviewed_source).coverage_ledger),
    ...(catalog.reviewed_source?.readiness?{readiness:catalog.reviewed_source.readiness}:{}),
    excluded_questions:(catalog.questions??[]).filter((q:any)=>['resolved','obsolete'].includes(q.status)),
    questions:(catalog.questions??[]).filter((q:any)=>!['resolved','obsolete'].includes(q.status)).map((q:any)=>({
      id:q.id,fingerprint:questionReviewFingerprint(q,r.sources??[],catalog.questions),review:q.source_answer_review,
      user_review:q.user_review,pm_review:q.pm_review,recommendation:q.recommendation,generation_gap:q.generation_gap
    }))});
}

const object=(v:any):any=>v && typeof v==='object' && !Array.isArray(v)?v:{};
const text=(v:any)=>typeof v==='string' && v.trim().length>0;
/** Optional v1 extension: old catalogs remain readable; new reviews must opt in. */
export function sourceAnswerReviewErrors(catalog:any, root:string):string[] {
  const review=object(catalog.reviewed_source).source_answer_review;
  if(review===undefined)return [];
  const errors:string[]=readinessErrors(catalog);
  const r=object(review), sources=Array.isArray(r.sources)?r.sources:[];
  const strict=r.schema_version==='source_answer_review/v2';
  if(!strict && r.schema_version!=='source_answer_review/v1')errors.push('invalid source_answer_review schema');
  const ids=new Set<string>();
  for(const value of sources) {
    const s=object(value);
    if(!text(s.id)||ids.has(s.id))errors.push('source review requires unique source ids');
    ids.add(s.id);
    if(!['ui','ai','combined'].includes(s.role)||!text(s.file)||!existsSync(path.resolve(root,s.file)))errors.push('source review requires available UI/AI source files');
    if(strict)try {if(s.sha256!==fileDigest(root,s.file))errors.push(`Stale source inventory: ${s.id}`);}catch(e){errors.push(String(e));}
  }
  if(!sources.some((s:any)=>['ui','combined'].includes(s.role)))errors.push('UI Spec inventory is required');
  if(r.ai_status==='provided') {
    if(!sources.some((s:any)=>['ai','combined'].includes(s.role)))errors.push('provided AI Spec requires an inventoried source');
  } else if(r.ai_status==='not_applicable') {
    if(!text(r.ai_not_applicable_reason))errors.push('AI Spec not_applicable requires a scope reason');
  } else errors.push('AI Spec missing or applicability unknown: supplement input before PM HTML');
  for(const q of Array.isArray(catalog.questions)?catalog.questions:[]) {
    if(['resolved','obsolete'].includes(q.status))continue;
    const check=object(q.source_answer_review);
    if(check.result!=='confirmed_gap'||!text(check.reviewed_at)||!text(check.rationale))errors.push(`${q.id}: needs completed source-answer review`);
    const checks=Array.isArray(check.checks)?check.checks:[];
    if(checks.length!==sources.length||new Set(checks.map((c:any)=>c.source_id)).size!==sources.length)errors.push(`${q.id}: review every supplied source exactly once`);
    for(const c of checks)if(!ids.has(c.source_id)||!['no_answer','partial_answer','conflict'].includes(c.finding)||!text(c.anchor)||!text(c.rationale))errors.push(`${q.id}: invalid or answered source check`);
    if(strict) {
      if(check.fingerprint!==questionReviewFingerprint(q,sources,catalog.questions))errors.push(`${q.id}: stale question review fingerprint`);
      for(const c of checks) {
        if(!Array.isArray(c.scope_files)||!c.scope_files.length)errors.push(`${q.id}: checked source requires scope_files`);
        for(const f of c.scope_files??[])try {if(f.sha256!==fileDigest(root,f.file))errors.push(`${q.id}: changed reviewed excerpt ${f.file}`);}catch(e){errors.push(String(e));}
      }
    }
  }
  if(strict) {
    try {
      const coverage=YAML.parse(readFileSync(localPath(root,catalog.reviewed_source.coverage_ledger),'utf8'));
      if(coverage.schema_version!=='completeness_trial_coverage/v2'||!Array.isArray(coverage.dimension_inventory)||!coverage.dimension_inventory.length)errors.push('Strict review requires populated v2 coverage inventory');
      for(const i of coverage.dimension_inventory??[])if(!['explicit','partial','inferred','absent','conflict','not_applicable'].includes(i.status)||!text(i.reason)||!Array.isArray(i.sources)||!i.sources.length)errors.push(`Incomplete coverage conclusion: ${i.id}`);
      const gate=object(r.independent_review);
      if(gate.status!=='passed'||!text(gate.reviewer_id)||gate.reviewer_id===r.author_id||!text(r.author_id)||!text(gate.reviewed_at))errors.push('Independent reviewer must pass before PM HTML');
      if(!Number.isInteger(gate.correction_rounds)||gate.correction_rounds<0||gate.correction_rounds>2)errors.push('At most two correction/re-review rounds are allowed');
      if(gate.fingerprint!==independentReviewFingerprint(catalog,root))errors.push('Independent review is stale');
      const active=(catalog.questions??[]).filter((q:any)=>!['resolved','obsolete'].includes(q.status));
      const decisions=Array.isArray(gate.questions)?gate.questions:[];
      if(decisions.length!==active.length||new Set(decisions.map((d:any)=>d.id)).size!==active.length||active.some((q:any)=>!decisions.some((d:any)=>d.id===q.id&&d.status==='passed'&&text(d.rationale))))errors.push('Every pending question needs independent approval');
      if(!text(gate.evidence)||!existsSync(localPath(root,gate.evidence)))errors.push('Independent reviewer report is required');
    }catch(e){errors.push(String(e));}
  }
  return errors;
}

export function pmReleaseErrors(catalog:any,root:string,legacyPresentationOnly=false):string[] {
  const version=object(object(catalog.reviewed_source).source_answer_review).schema_version;
  if(version!=='source_answer_review/v2'&&!legacyPresentationOnly)return ['PM HTML requires source_answer_review/v2; historical presentation regeneration requires explicit --legacy-presentation-only'];
  if(!legacyPresentationOnly&&!catalog.reviewed_source?.readiness)return ['Formal readiness metadata is required; historical presentation regeneration requires --legacy-presentation-only'];
  return sourceAnswerReviewErrors(catalog,root);
}
