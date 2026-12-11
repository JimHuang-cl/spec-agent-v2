import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export const SEVERITY_POLICY = 'severity-definitions-2026-10-21';
// Criteria transcribed from the user-supplied Bug / UI/UX Severity Definitions image.
export const CRITERIA = {
  'functional.reproducible-halt-crash-unresponsive': 1,
  'functional.shipment-testing-blocker': 1,
  'functional.unpredictable-halt-crash': 2,
  'functional.high-impact-performance-quality': 2,
  'functional.requirement-or-monetization': 2,
  'functional.obscure-performance-quality': 3,
  'functional.hard-to-notice-or-unclear-evidence': 3,
  'functional.no-functional-impact': 4,
  'ui-ux.core-task-blocked': 1,
  'ui-ux.critical-accessibility': 1,
  'ui-ux.high-user-impact': 2,
  'ui-ux.obvious-visual-interaction': 2,
  'ui-ux.low-user-impact': 3,
  'ui-ux.minor-visual-inconsistency': 3,
  'ui-ux.suggestion-no-usability-impact': 4
} as const;
export type SeverityAssessment = {
  userDecision?: {level:'S1'|'S2'|'S3'|'S4';reason:string;userMessageRef:string;userMessage:string};
  policy: typeof SEVERITY_POLICY;
  category: 'functional'|'ui-ux';
  level: 'S1'|'S2'|'S3'|'S4'|'undetermined';
  criteria: (keyof typeof CRITERIA)[];
  rationale: string;
  evidence: { status: 'sufficient'|'insufficient'; refs: string[]; limitations: string[] };
  remote: {
    field: string; value: string; label: string; templateId: string;
    confirmed: boolean; observedRefs: string[]; rationale: string;
  };
};
type MappingContext = { product: string; templateId: string; severity: string };
const text = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0;
const refs = (v: unknown): v is string[] => Array.isArray(v) && v.length > 0 && v.every(text);
const record = (v: unknown): Record<string,unknown> => v && typeof v === 'object' && !Array.isArray(v) ? v as Record<string,unknown> : {};

// Returns reviewable gaps; missing legacy fields never invent a grade or trigger recollection.
export function severityGaps(input: unknown, context: MappingContext): string[] {
  const a=record(input), g:string[]=[];
  const decision=record(a.userDecision),hasDecision=a.userDecision!==undefined;
  const add=(ok:unknown, message:string):void=>{if(!ok)g.push(message)};
  add(a.policy===SEVERITY_POLICY,'Severity policy missing/outdated');
  add(a.category==='functional'||a.category==='ui-ux','Severity category must be functional or ui-ux');
  add(['S1','S2','S3','S4','undetermined'].includes(String(a.level)),'Severity level invalid');
  add(a.level!=='undetermined','Severity undetermined; keep on hold');
  add(text(a.rationale),'Severity grading rationale missing');
  const criteria=Array.isArray(a.criteria)?a.criteria:[];
  add(criteria.length>0,'Severity criterion missing');
  add(new Set(criteria).size===criteria.length,'Severity criteria duplicated');
  const valid=criteria.filter((c):c is keyof typeof CRITERIA=>typeof c==='string' && Object.hasOwn(CRITERIA,c));
  add(valid.length===criteria.length && valid.every(c=>c.startsWith(`${a.category}.`)),'Severity criteria do not match category');
  if(valid.length) add(a.level===`S${Math.min(...valid.map(c=>CRITERIA[c]))}`,'Severity must match highest-impact supported criterion');
  if(hasDecision)add(['S1','S2','S3','S4'].includes(String(decision.level))&&[decision.reason,decision.userMessageRef,decision.userMessage].every(text),'Direct human Severity decision and reason required');
  const e=record(a.evidence);
  add(e.status==='sufficient'||e.status==='insufficient','Severity evidence status missing');
  add(e.status==='sufficient','Severity evidence insufficient or unresolved; do not downgrade to S3');
  add(refs(e.refs),'Severity evidence references missing');
  add(Array.isArray(e.limitations) && e.limitations.every(text),'Severity evidence limitations must be an explicit string list');
  if(e.status==='insufficient')add(refs(e.limitations),'Explain insufficient severity evidence separately');
  const r=record(a.remote);
  for(const k of ['field','value','label','templateId','rationale']) add(text(r[k]),`Severity remote mapping ${k} missing`);
  add(r.confirmed===true && refs(r.observedRefs),'Severity remote options/mapping not confirmed from live template');
  add(r.templateId===context.templateId,'Severity mapping template mismatch');
  add(r.label===context.severity,'Severity field differs from reviewed remote mapping');
  if(context.product==='PowerDirector'){
    add(r.field==='Severity(QA)','PDR severity mapping field must be Severity(QA)');
    const ordinal=typeof r.label==='string'?r.label.match(/^([1-4])(?:\s|$)/)?.[1]:undefined;
    add(ordinal!==undefined && (hasDecision?decision.level:a.level)===`S${ordinal}`,'PDR mapped ordinal differs from assessment level or explicit human decision');
  }
  return g;
}

if(process.argv[1] && import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){
  try{
    if(!process.argv[2])throw Error('Usage: severity.ts config.json (severityAssessment, severity, ebugTarget)');
    const c=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
    const gaps=severityGaps(c.severityAssessment,{...c.ebugTarget,severity:c.severity});
    process.stdout.write(JSON.stringify({gaps},null,2)+'\n');if(gaps.length)process.exitCode=2;
  }catch(e){process.stderr.write((e instanceof Error?e.message:String(e))+'\n');process.exitCode=1}
}
