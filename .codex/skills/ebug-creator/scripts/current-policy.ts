import type {Batch,Issue} from './batch.ts';
/** Required only for explicitly identified new/revised work; never migrate history. */
export function currentPolicyGaps(batch:Batch,issue:Issue):string[]{
 if(issue.disposition!=='draft')return [];
 const gaps:string[]=[];
 if(batch.executionPolicy!=='receipts-v1')gaps.push('New work requires executionPolicy=receipts-v1');
 if(issue.source==='rd-pm')return gaps;
 for(const [key,value] of Object.entries({evidencePolicy:'semantic-v1',filingPolicy:'review-v1',originPolicy:'exclusive-v1',attachmentPolicy:'rd-evidence-v1',tagPolicy:'attachment-tags-v1',presentationPolicy:'concise-zh-v1',descriptionLayout:'qa-v3',scopePolicy:'concise-v1'})){
  if((issue as unknown as Record<string,unknown>)[key]!==value)gaps.push(`New QA requires ${key}=${value}; legacy compatibility is not current acceptance`);
 }
 if(issue.languagePolicy?.policy!=='english-v1')gaps.push('New QA requires languagePolicy.policy=english-v1');
 if(!issue.humanDelivery)gaps.push('New QA requires reviewed humanDelivery');
 if(issue.filingChecks?.linked.policy!=='recent-similar-v1')gaps.push('New QA requires recent-similar-v1 formal-link eligibility');
 if(!issue.filingChecks?.linked.asOf||!Number.isFinite(Date.parse(issue.filingChecks.linked.asOf)))gaps.push('New QA requires dated formal-link search scope');
 if((issue.requiredFixturePaths.length>0||issue.reproduction.requiredFiles.length>0)&&issue.sourcePolicy!=='source-zip-v1')gaps.push('New QA starting inputs require source-zip-v1 reviewed delivery');
 return gaps;
}
