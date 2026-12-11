import {freshFilingGaps} from './qa-filing.ts';
import {attachmentTagGaps,type Role} from './attachment-maintenance.ts';
import {compactPresentationGaps} from './task-policy.ts';
import {filingBindingGaps,filingCheckGaps,type FilingChecks} from './filing-checks.ts';
import {attachmentPolicyGaps}from'./attachment-policy.ts';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import {parseArgs} from 'node:util';
import { newWorkRequested, validateSpecAgentTitle } from './spec-agent-title.ts';
import { severityGaps } from './severity.ts';
import { descriptionLanguageGaps, type LanguagePolicy, descriptionGaps, freshDescriptionGaps } from './description.ts';
import {humanDeliveryGaps,type HumanDelivery} from './human-delivery.ts';
import {conciseScopeGaps} from './task-policy.ts';
import {sourceDeliveryGaps,type prepareSourceBundle} from './source-bundle.ts';

const record=(v:unknown):Record<string,unknown>=>v && typeof v==='object'&&!Array.isArray(v)?v as Record<string,unknown>:{};
const str=(v:unknown):string=>typeof v==='string'?v:'';
export function draftGaps(input:unknown,options:{requireGrading?:boolean;base?:string;newWork?:boolean}={}):string[]{
  const c=record(input),target=record(c.ebugTarget),source=str(c.source),g:string[]=[];
  if(!['spec','exploration','regression','ad-hoc','rd-pm'].includes(source))g.push('Draft source required/invalid');
  try{validateSpecAgentTitle(str(c.shortDescription),{product:str(target.product),project:str(target.project),version:str(target.version),source,originPolicy:c.originPolicy as Parameters<typeof validateSpecAgentTitle>[1]['originPolicy']})}catch(e){g.push(e instanceof Error?e.message:String(e))}
  if(options.requireGrading!==false)g.push(...severityGaps(c.severityAssessment,{product:str(target.product),templateId:str(target.templateId),severity:str(c.severity)}));
  g.push(...filingBindingGaps({source,filingPolicy:c.filingPolicy,filingChecks:c.filingChecks,...(c.humanDelivery?{humanDelivery:record(c.humanDelivery)}:{})}));
  g.push(...filingCheckGaps({source,filingPolicy:c.filingPolicy as string|undefined,filingChecks:c.filingChecks as FilingChecks|undefined,owner:str(c.owner),description:str(c.description)}));
  g.push(...compactPresentationGaps(str(c.description),source,c.presentationPolicy as 'concise-zh-v1'|undefined));
  if(c.tagPolicy==='attachment-tags-v1')g.push(...attachmentTagGaps((Array.isArray(c.attachments)?c.attachments:[]) as Parameters<typeof attachmentTagGaps>[0]));
  g.push(...descriptionLanguageGaps(str(c.description),source,c.languagePolicy as LanguagePolicy|undefined));
  if(source!=='rd-pm'&&c.scopePolicy==='concise-v1')g.push(...conciseScopeGaps(str(c.description)));
  if(source!=='rd-pm'&&c.sourcePolicy==='source-zip-v1')g.push(...sourceDeliveryGaps(c.sourceBundle as ReturnType<typeof prepareSourceBundle>|undefined,Array.isArray(c.attachments)?c.attachments:[],options.base??process.cwd()));
  if(c.humanDelivery&&JSON.stringify(c.languagePolicy)!==JSON.stringify(record(c.humanDelivery).languagePolicy))g.push('Description language policy differs from human delivery');
  if(c.descriptionLayout==='qa-v2'||c.descriptionLayout==='qa-v3')g.push(...descriptionGaps(str(c.description),source,str(c.descriptionLayout)));
  if(c.descriptionLayout==='qa-v3'&&source!=='rd-pm')g.push(...humanDeliveryGaps(c.humanDelivery as HumanDelivery|undefined,options.base??process.cwd(),Array.isArray(c.attachments)?c.attachments:[],str(c.description)));
  if(c.attachmentPolicy==='rd-evidence-v1'||record(c.humanDelivery).deliveryPolicy==='rd-evidence-v1')g.push(...attachmentPolicyGaps({...c,id:str(c.id),source,attachmentPolicy:'rd-evidence-v1',target,pdrDiagnostics:c.pdrDiagnostics,attachments:Array.isArray(c.attachments)?c.attachments:[]} as Parameters<typeof attachmentPolicyGaps>[0],options.base??process.cwd()));
  let configNewWork=false;
  try{configNewWork=newWorkRequested(c.newWork)}catch(error){g.push((error as Error).message)}
  if(options.newWork||configNewWork){
    const issue={disposition:'draft',source,localization:c.localization as Parameters<typeof freshFilingGaps>[0]['localization'],versionComparison:c.versionComparison as Parameters<typeof freshFilingGaps>[0]['versionComparison'],originPolicy:c.originPolicy as Parameters<typeof validateSpecAgentTitle>[1]['originPolicy'],description:str(c.description),filingChecks:c.filingChecks as FilingChecks|undefined,title:str(c.shortDescription),fullBuild:str(c.fullBuild),target:{product:str(target.product),version:str(target.version)}};
    g.push(...freshDescriptionGaps(issue),...freshFilingGaps(issue));
  }
  return [...new Set(g)];
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){
  try{const args=parseArgs({args:process.argv.slice(2),options:{'new-work':{type:'boolean'}},allowPositionals:true,strict:true});if(args.positionals.length!==1)throw Error('Usage: check-draft.ts [--new-work] config.json');const file=path.resolve(args.positionals[0]),gaps=draftGaps(JSON.parse(fs.readFileSync(file,'utf8')),{base:path.dirname(file),newWork:args.values['new-work']===true});process.stdout.write(JSON.stringify({gaps},null,2)+'\n');if(gaps.length)process.exitCode=2}
  catch(e){process.stderr.write((e instanceof Error?e.message:String(e))+'\n');process.exitCode=1}
}
