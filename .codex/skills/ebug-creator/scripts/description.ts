const summaryFirst=['Summary','Preconditions','Repro Steps','Result','Expect Result','Environment','Reproducibility / Scope','Attachments'];
function sectionOrderGaps(description:string,headings:string[]):string[]{
 const gaps:string[]=[];let previous=-1;
 for(const heading of headings){
  const matches=[...description.matchAll(new RegExp('^'+heading+':$','gm'))],match=matches[0];
  if(matches.length>1)gaps.push('Duplicate Description section: '+heading);
  if(!match||match.index<=previous)gaps.push('Missing or misordered Description section: '+heading);
  if(match)previous=match.index;
 }
 return gaps;
}
/** Fresh admission only. Never call this to migrate already-approved/published text. */
export function freshDescriptionGaps(issue:{disposition:string;source:string;description:string;filingChecks?:{bilingual?:{actualChinese:string;expectedChinese:string}}}):string[]{
 if(issue.disposition!=='draft'||issue.source==='rd-pm')return [];
 const body=issue.description.replace(/\r\n/g,'\n');
 const gaps=sectionOrderGaps(body,summaryFirst);
 if(!body.trimStart().startsWith('Summary:\n'))gaps.unshift('New QA Description must start with Summary; place Environment after Expect Result');
 const bilingual=issue.filingChecks?.bilingual;
 if(bilingual){
  const summary=body.trimStart().split('\n\n')[0];
  const reviewedSummary='Summary:\n實際：'+bilingual.actualChinese+'\n預期：'+bilingual.expectedChinese;
  if(summary!==reviewedSummary)gaps.push('New QA Summary differs from the reviewed Chinese results');
 }
 const environment=/^Environment:\n([\s\S]*?)(?=^Reproducibility \/ Scope:$)/m.exec(body)?.[1];
 // Inspect a view only: invisible formatting/control characters cannot stand
 // in for environment information. Preserve meaningful source text and bytes.
 // Braille blank (U+2800) is visually blank but not default-ignorable.
 // Some format controls (for example interlinear annotation marks) are not
 // default-ignorable either. Format marks alone are not environment details.
 if(!environment?.replace(/[\p{Default_Ignorable_Code_Point}\p{Cc}\p{Cf}\u2800]/gu,'').trim())gaps.push('New QA Environment must not be empty or formatting/blank-only; retain supplied details or an explicit unavailable reason');
 return [...new Set([...gaps,...descriptionGaps(body,issue.source,'qa-v3')])];
}
/** Compatible QA layout checking; RD originals must never be reformatted. */
export function descriptionGaps(description: string, source: string, layout = 'qa-v2'): string[] {
  if (source === 'rd-pm') return [];
  // Parse a view only: preserve original CRLF bytes for receipts and RD transfer.
  description = description.replace(/\r\n/g, '\n');
  const first=/^(Environment|Summary):$/m.exec(description)?.[1];
  const headings=layout==='qa-v3'&&first==='Summary'?summaryFirst:['Environment','Summary','Preconditions','Repro Steps','Result','Expect Result','Reproducibility / Scope',layout==='qa-v3'?'Attachments':'Technical Notes'];
  const gaps=sectionOrderGaps(description,headings);
  const summary = description.split(/^Summary:\n/m)[1]?.split('\n\n')[0].split('\n').filter(Boolean) ?? [];
  if (summary.length !== 2) gaps.push('Summary requires two lines: actual and expected');
  else if(!/^(實際：|Actual:)\s*\S/.test(summary[0])||!/^(預期：|Expected:)\s*\S/.test(summary[1]))gaps.push('Summary must label actual first and expected second');
  const steps = description.split(/^Repro Steps:\n/m)[1]?.split('\n\n')[0] ?? '';
  if (!/^\d+\. /m.test(steps)) gaps.push('Numbered Repro Steps required');
  const numbers=[...steps.matchAll(/^(\d+)\. /gm)].map(m=>Number(m[1]));
  if(numbers.some((n,index)=>n!==index+1))gaps.push('Repro Steps must be consecutively numbered from 1');
  // Object identities require human review; do not guess which prose tokens are UI controls/files.
  for (const line of steps.split('\n').filter(line => /^\d+\. /.test(line))) {
    if ((line.match(/"/g)?.length ?? 0) % 2) gaps.push('Unpaired double quote in Repro Steps: ' + line);
  }
  return gaps;
}

/** Explicit current policy; unmarked historical drafts and RD originals remain readable. */
export type LanguagePolicy={policy:'english-v1';exceptions?:{literal:string;reason:string;sourceRef:string}[]};
export function descriptionLanguageGaps(description:string,source:string,policy?:LanguagePolicy):string[]{
 if(source==='rd-pm'||!policy)return [];
 if(policy.policy!=='english-v1')return ['Unsupported Description language policy'];
 const gaps:string[]=[];
 let body=description.replace(/\r\n/g,'\n');
 for(const e of policy.exceptions??[]){
  if(!e.literal?.trim()||!e.reason?.trim()||!e.sourceRef?.trim()||/[\r\n]/.test(e.literal)){gaps.push('Language exception requires a single literal, reason and source');continue;}
  body=body.split(e.literal).join('[reviewed literal]');
 }
 let section='';
 for(const line of body.split('\n')){
  if(/^[A-Za-z][A-Za-z /]*:$/.test(line)){section=line.slice(0,-1);continue;}
  if(section==='Summary')continue;
  if(['Result','Expect Result','Expected Result'].includes(section)&&/^中文摘要：\S/.test(line))continue;
  if(/\p{Script=Han}/u.test(line))gaps.push('Chinese prose outside permitted summary: '+section);
 }
 return [...new Set(gaps)];
}
