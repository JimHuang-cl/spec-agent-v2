import type {auditOfflineReview} from './offline-review-audit.ts';
export type CompletionRecord=ReturnType<typeof auditOfflineReview>&{status:string;evidenceGaps:string[];writebackGaps:string[];reportPath:string;localWriteback:string;auditMs?:number;reviewPath?:string;timing?:unknown};
export type CompletionSummary={status:string;issues:number;delivered:number;payloads:number;integrityGaps:number;evidenceGaps:number;writebackGaps:number;reportPath:string;localWriteback:string;browserVisualAcceptance:string;remoteMutation:boolean;timing?:unknown};
/** Compare actual saved output and local bookkeeping; never implies remote/browser verification. */
export function verifyAcceptanceCompletion(s:CompletionSummary,r:CompletionRecord,before?:Record<string,unknown>,after?:Record<string,unknown>){
 const expected={status:r.status,issues:r.issues.length,delivered:r.issues.reduce((n,i)=>n+i.delivered,0),payloads:r.issues.reduce((n,i)=>n+i.payloads,0),integrityGaps:r.gaps.length,evidenceGaps:r.evidenceGaps.length,writebackGaps:r.writebackGaps.length,reportPath:r.reportPath,localWriteback:r.localWriteback,browserVisualAcceptance:r.browserVisualAcceptance,remoteMutation:r.remoteMutation,timing:r.timing};
 for(const key of Object.keys(expected) as (keyof typeof expected)[])if(JSON.stringify(s[key])!==JSON.stringify(expected[key]))throw Error('Summary/full report mismatch: '+key);
 const status=r.gaps.length||r.writebackGaps.length?'failed':r.evidenceGaps.length?'evidence-gaps':'passed';if(r.status!==status)throw Error('Completion status conflicts with gaps');
 if(r.browserVisualAcceptance!=='pending'||r.remoteMutation!==false)throw Error('Offline completion cannot assert browser/remote completion');
 const timing=r.timing as {auditMs?:number;throughWritebackMs?:number;scope?:string}|undefined;
 if(!timing||!Number.isFinite(timing.auditMs)||!Number.isFinite(timing.throughWritebackMs)||timing.auditMs!<0||timing.throughWritebackMs!<timing.auditMs!||r.auditMs!==timing.auditMs||timing.scope!=='excludes Node/tsx startup and final report serialization/readback')throw Error('Invalid elapsed timing or scope');
 if(Boolean(before)!==Boolean(after)||(r.localWriteback==='completed'&&(!before||!after||r.status!=='passed')))throw Error('Completed writeback requires successful manifest readback');
 if(before&&after){
  if(r.localWriteback==='completed'){
   const allowed=new Set(['offlineReviewAcceptanceHistory','latestOfflineReviewAcceptance']);
   for(const key of new Set([...Object.keys(before),...Object.keys(after)]))if(!allowed.has(key)&&JSON.stringify(before[key])!==JSON.stringify(after[key]))throw Error('Unexpected local writeback field: '+key);
   if(before.offlineReviewAcceptanceHistory!==undefined&&!Array.isArray(before.offlineReviewAcceptanceHistory))throw Error('Invalid existing acceptance history');
   const old=Array.isArray(before.offlineReviewAcceptanceHistory)?before.offlineReviewAcceptanceHistory:[],history=after.offlineReviewAcceptanceHistory;
   if(!Array.isArray(history)||history.length!==old.length+1||JSON.stringify(history.slice(0,-1))!==JSON.stringify(old)||after.latestOfflineReviewAcceptance!==r.reportPath)throw Error('Acceptance history is not append-only/latest pointer differs');
   const row=history[history.length-1] as Record<string,unknown>;
   if(!row||row.status!=='passed'||row.record!==r.reportPath||row.reviewPath!==r.reviewPath||row.batchDigest!==r.batchDigest||row.browserVisualAcceptance!=='pending'||row.remoteMutation!==false||typeof row.date!=='string'||!Number.isFinite(Date.parse(row.date)))throw Error('Appended acceptance row differs from completed report');
  }else if(JSON.stringify(before)!==JSON.stringify(after))throw Error('Incomplete acceptance changed local manifest');
 }
 return {summaryMatchesFullReport:true,localWritebackVerified:Boolean(before&&after),browserVisualAcceptance:'pending',remoteMutation:false};
}
