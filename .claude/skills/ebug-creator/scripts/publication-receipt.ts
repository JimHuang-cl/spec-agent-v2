import {liveFieldGaps,blankProblemTypeAllowed,type LiveFieldContract} from './live-fields.ts';
import {zonedTime,hasVisibleText as nonblank,validEvidenceRefs as validRefs} from './preflight.ts';
import {qaRdFieldGaps} from './qa-filing.ts';
import {filingCheckGaps,linkedReadbackGaps,type FilingChecks} from './filing-checks.ts';
import fs from 'node:fs';
import {omittedDueDateProof,type ApiCreateProof} from './api-compatibility.ts';
import path from 'node:path';
import {RunFiles} from './run-files.ts';
import { fileURLToPath } from 'node:url';

export interface PublicationReceipt {
  apiDueDate?:ApiCreateProof;
  liveFields?:LiveFieldContract;
  qaFilingPolicy?:'rd-fields-unset-v1';
  filingPolicy?:'review-v1'; filingChecks?:FilingChecks;
  bugCode: string; bugUrl: string; createdAt: string;
  dedupe: { checkedAt: string; receiptRefs: string[]; scope: string; resolution: string; noExactDuplicate: boolean };
  profile: { inherited: boolean; fieldsVerified: boolean; receiptRefs: string[]; saved?: boolean; saveAuthorized?: boolean; saveSuccessObserved?: boolean };
  expected: { title: string; description: string; fields: Record<string, string>; attachments: { name: string; bytes: number; sha256: string }[] };
  observed: { linkedEbugs?:string[]; title: string; description: string; fields: Record<string, string>; attachments: { name: string; downloadedPath: string }[]; receiptRefs: string[] };
}


/** Offline consistency only: supplied observations never establish authorization or remote truth. */
export function publicationReceiptGaps(r: PublicationReceipt, base = process.cwd(), requireBlankRdFields?:boolean,requirePriorityNa=false,io=new RunFiles()): string[] {
  if(!r||typeof r!=='object'||Array.isArray(r))return ['Publication receipt must be an object'];
  const gaps: string[] = [];
  if(r.filingPolicy!==undefined||r.filingChecks!==undefined){gaps.push(...filingCheckGaps({source:'spec',filingPolicy:r.filingPolicy,filingChecks:r.filingChecks,owner:r.expected?.fields?.bugBelong??'',description:r.expected?.description??''}));gaps.push(...linkedReadbackGaps(r.filingChecks,r.observed?.linkedEbugs));}
  if (!/^[A-Z]{2,}\d{6}(?:-\d{3,}|P\d{4,})$/i.test(r.bugCode ?? '')) gaps.push('Invalid observed BugCode');
  try { if (new URL(r.bugUrl).protocol !== 'https:') throw Error(); } catch { gaps.push('Actual HTTPS Bug URL required'); }
  if (!zonedTime(r.createdAt) || !zonedTime(r.dedupe?.checkedAt) || Date.parse(r.dedupe.checkedAt) > Date.parse(r.createdAt)) gaps.push('Dedupe must precede create with valid timestamps');
  if (r.dedupe?.noExactDuplicate!==true || !nonblank(r.dedupe.scope) || !nonblank(r.dedupe.resolution) || !validRefs(r.dedupe.receiptRefs)) gaps.push('Current scoped dedupe receipt and resolution required');
  if (r.profile?.fieldsVerified!==true || !validRefs(r.profile.receiptRefs)) gaps.push('Live form field verification required');
  if (r.profile?.saved!==undefined && (typeof r.profile.saved!=='boolean' || (r.profile.saved && (r.profile.saveAuthorized!==true || r.profile.saveSuccessObserved!==true)))) gaps.push('Profile save requires authorization and observed success');
  if (!nonblank(r.expected?.title) || !nonblank(r.expected?.description) || r.expected.title !== r.observed?.title || r.expected.description !== r.observed?.description) gaps.push('Remote exact title/Description mismatch');
  const qa= requireBlankRdFields ?? r.qaFilingPolicy==='rd-fields-unset-v1';
  if(r.qaFilingPolicy!==undefined&&r.qaFilingPolicy!=='rd-fields-unset-v1')gaps.push('Unknown QA filing policy');
  if((qa||r.qaFilingPolicy!==undefined||requireBlankRdFields===false)&&r.expected?.fields?.bugSource!=='QA')gaps.push('QA filing policy requires Bug Source QA');
  let acceptApiMinDate=false;
  if(r.apiDueDate){try{const intent=omittedDueDateProof(r.apiDueDate,base,r.bugCode,io);if(r.expected?.fields?.bugSource!=='QA'||intent.body.ShortDescription!==r.expected?.title||intent.body.DescribeIssue!==r.expected?.description||String(intent.body.TemplateID)!==r.expected?.fields?.templateId||String(intent.body.ProductName)!==r.expected?.fields?.product||String(intent.body.Version)!==r.expected?.fields?.version||String(intent.body.BuildNo)!==r.expected?.fields?.buildNo||intent.body.Creator!==r.expected?.fields?.creator)throw Error('API proof target/text mismatch');acceptApiMinDate=true;}catch{gaps.push('Invalid omitted DueDate API creation proof');}}
  if(qa)gaps.push(...qaRdFieldGaps(r.expected?.fields,r.observed?.fields,'initial readback',requirePriorityNa,acceptApiMinDate));
  const fields = Object.entries(r.expected?.fields ?? {});
  for (const name of ['product', 'templateId', 'version', 'buildNo', 'creator', 'bugSource', 'bugBelong', 'severity', ...(r.liveFields&&blankProblemTypeAllowed(r.liveFields)?[]:['problemType']), ...(!qa && r.qaFilingPolicy!=='rd-fields-unset-v1' && requireBlankRdFields!==false?['priority']:[])]) {
    if (!nonblank(r.expected?.fields?.[name])) gaps.push(`Expected live field required: ${name}`);
  }
  if(r.liveFields){if(Date.parse(r.liveFields.checkedAt)>Date.parse(r.createdAt))gaps.push('Live create-form observation must precede creation');const f=r.expected?.fields??{};gaps.push(...liveFieldGaps(r.liveFields,{product:f.product,productId:f.productId,project:f.project,templateId:f.templateId},f.problemType??''));if(blankProblemTypeAllowed(r.liveFields)&&(Object.hasOwn(f,'problemType')||Object.hasOwn(r.observed?.fields??{},'problemType')))gaps.push('Hidden/absent Problem Type must be omitted from submitted/readback expected fields; retain raw API data separately');for(const name of ['previousBuild','reproduce','priority'])if(!nonblank(f[name])||r.observed?.fields?.[name]!==f[name])gaps.push('Current form field missing/mismatched: '+name);if(!['Yes','No','Unknown'].includes(f.previousBuild))gaps.push('Previous build observation must be Yes/No/Unknown');const nm=/^(\d+)\/(\d+)$/.exec(f.reproduce??'');if(!nm||!Number.isSafeInteger(Number(nm[1]))||!Number.isSafeInteger(Number(nm[2]))||Number(nm[2])<=0||Number(nm[1])>Number(nm[2]))gaps.push('Observed reproduction N/M required');}
  if (fields.some(([,value])=>typeof value!=='string')) gaps.push('Expected live field values must be strings');
  if (!fields.length || fields.some(([k, v]) => r.observed?.fields?.[k] !== v)) gaps.push('Remote target/classification field mismatch');
  if (!validRefs(r.observed?.receiptRefs)) gaps.push('Remote readback references required');
  const expected=r.expected?.attachments, observed=r.observed?.attachments;
  if(!Array.isArray(expected)||!Array.isArray(observed))return [...gaps,'Expected and observed attachment inventories must be arrays (use [] when empty)'];
  if([...expected,...observed].some(a=>!a||typeof a.name!=='string'||!a.name.trim()))return [...gaps,'Attachment inventory entries require a filename'];
  const key = (s: string) => s.toLowerCase();
  if (new Set(expected.map(a => key(a.name))).size !== expected.length || new Set(observed.map(a => key(a.name))).size !== observed.length) gaps.push('Duplicate attachment names');
  if (expected.length !== observed.length || observed.some(a => !expected.some(e => e.name === a.name))) gaps.push('Remote attachment inventory mismatch');
  for (const a of expected) {
    const actual = observed.find(o => o.name === a.name);
    if (!actual) { gaps.push(`Missing attachment: ${a.name}`); continue; }
    if (!/^[a-f0-9]{64}$/i.test(a.sha256) || !Number.isSafeInteger(a.bytes) || a.bytes < 0) { gaps.push(`Invalid expected attachment metadata: ${a.name}`); continue; }
    try {
      const file=path.resolve(base,actual.downloadedPath),bytes=io.read(file);
      if (bytes.length !== a.bytes || io.hash(file) !== a.sha256.toLowerCase()) gaps.push(`Attachment byte/hash mismatch: ${a.name}`);
    } catch { gaps.push(`Downloaded attachment unavailable: ${a.name}`); }
  }
  try{io.verifyStable();}catch(error){gaps.push(String(error));}
  return gaps;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const file = path.resolve(process.argv[2]);
    const gaps = publicationReceiptGaps(JSON.parse(fs.readFileSync(file, 'utf8')), path.dirname(file));
    process.stdout.write(JSON.stringify({ gaps, limitation: 'Offline consistency; verify current browser observations and direct user authorization separately.' }, null, 2) + '\n');
    if (gaps.length) process.exitCode = 1;
  } catch (error) { process.stderr.write(String(error) + '\n'); process.exitCode = 1; }
}
