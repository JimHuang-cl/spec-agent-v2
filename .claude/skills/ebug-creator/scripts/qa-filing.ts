import {freshQaTitleSpacingGaps,freshQaReleaseGaps,type TitleContext} from './spec-agent-title.ts';
import {localizationTitleGaps,type LocalizationEvidence} from './localization-tags.ts';
import {sideEffectTitleGaps,type VersionComparison} from './side-effect.ts';

type Draft = {
  disposition:string;
  source:string;
  bugSource?:string;
  originPolicy?:TitleContext['originPolicy'];
  title:string;
  description:string;
  fullBuild:string;
  versionComparison?:VersionComparison;
  localization?:LocalizationEvidence;
  target:{product:string;version:string};
};

/** Fresh QA admission only. The filing target supplies the confirmed release. */
export function freshFilingGaps(issue:Draft):string[]{
  if(issue.disposition!=='draft'||issue.source==='rd-pm')return [];
  const context={...issue.target,source:issue.source,originPolicy:issue.originPolicy};
  const gaps=context.product?.trim()&&context.version?.trim()
    ?freshQaTitleSpacingGaps(issue.title,context)
    :['New QA title requires a filing product and version'];
  gaps.push(...sideEffectTitleGaps(issue.title,issue),...localizationTitleGaps(issue.title,issue));
  if(issue.bugSource!==undefined&&issue.bugSource!=='QA')gaps.push('New QA filing requires Bug Source QA');
  if(context.product!=='PowerDirector')return gaps;
  gaps.push(...freshQaReleaseGaps(context));
  const build=issue.fullBuild?.trim();
  const environment=/^Environment:\n([\s\S]*?)(?=^Reproducibility \/ Scope:$)/m.exec(issue.description.replace(/\r\n/g,'\n'))?.[1]??'';
  const buildShape=build?.replace(/[\p{Default_Ignorable_Code_Point}\p{Cf}]/gu,'');
  if(!buildShape||!/(?:^|[^\p{N}.．])\d+\.\d+\.\d+\.\d+(?!\p{N}|[.．]\p{N})/u.test(buildShape)){
    gaps.push('PDR QA requires the complete tested Build');
  }else{
    const escaped=build!.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
    const ignorable='[\\p{Default_Ignorable_Code_Point}\\p{Cf}]';
    const token='(?:(?!'+ignorable+')[\\p{L}\\p{N}\\p{M}_+＿＋])';
    const separator='[.．\\-‐‑−－]';
    const suffix='(?:'+separator+ignorable+'*)*'+token;
    const boundary=new RegExp('(?<!(?:'+token+'|[.．])'+ignorable+'*)'+escaped+'(?!'+ignorable+'*'+suffix+')','u');
    if(!boundary.test(environment))gaps.push('PDR QA Environment must retain the complete tested Build: '+build);
  }
  return gaps;
}

export function qaRdFieldGaps(expected?:Record<string,string>,observed?:Record<string,string>,stage='initial readback',requirePriorityNa=false,acceptApiMinDate=false):string[]{
  const normalize=(key:string)=>key.toLowerCase().replace(/[^a-z]/g,'');
  const aliases=[['duedate'],['priority','priorityrd','rdpriority']];
  const gaps:string[]=[];
  for(const names of aliases){
    const priority=names[0]==='priority';
    const outgoing=Object.entries(expected??{}).filter(([key])=>names.includes(normalize(key)));
    if(outgoing.some(([,value])=>!priority||value!=='N/A'))gaps.push('QA outgoing fields must '+(priority?'use N/A for priority':'omit duedate'));
    const readback=Object.entries(observed??{}).filter(([key])=>names.includes(normalize(key)));
    if(!readback.length||readback.some(([,value])=>priority&&requirePriorityNa?value!=='N/A':value!==''&&value!==null&&!(priority&&value==='N/A')&&!(!priority&&acceptApiMinDate&&(value==='0001-01-01'||value==='0001-01-01T00:00:00'))))gaps.push('QA '+stage+' must show '+(priority?(requirePriorityNa?'N/A priority':'N/A or blank priority'):'blank duedate'));
  }
  return gaps;
}
