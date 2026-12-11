import {liveFieldGaps,type LiveFieldContract} from './live-fields.ts';
import {freshFilingGaps} from './qa-filing.ts';
import {figmaPreparationGaps,figmaIssueGaps,figmaReceiptPaths,type FigmaAssessment} from './figma-comparison.ts';
import {currentPolicyGaps} from './current-policy.ts';
import {attachmentTagGaps,type Role} from './attachment-maintenance.ts';
import {semanticReviewGaps, type SemanticReview} from './semantic-review.ts';
import {compactPresentationGaps} from './task-policy.ts';
import {validateSpecAgentTitle,type TitleContext} from './spec-agent-title.ts';
import {filingBindingGaps,filingCheckGaps,type FilingChecks} from './filing-checks.ts';
import {qtTitleGaps,conciseScopeGaps,type TitleTagDecision} from './task-policy.ts';
import {sourceDeliveryGaps,type prepareSourceBundle} from './source-bundle.ts';
import {attachmentPolicyGaps,type TaggedSource}from'./attachment-policy.ts';
import {reviewPlaybackSource} from './review-playback.ts';
import {directAttachment,humanDeliveryGaps,type HumanDelivery} from './human-delivery.ts';
import {RunFiles} from './run-files.ts';
import {diagnosticGaps,type PdrDiagnostics} from './pdr-diagnostics.ts';
import { guideTimeline, guideRecordingGaps, type GuidePlan } from './video-guide.ts';
import { reviewHeader, headerStyles } from './review-header.ts';
import { routingGaps, type MasterRouting, type SourceRelease } from './master-routing.ts';
import { reviewCard, reviewStyles } from './review-card.ts';
import { descriptionLanguageGaps, type LanguagePolicy, descriptionGaps, freshDescriptionGaps } from './description.ts';
import { severityGaps, type SeverityAssessment } from './severity.ts';
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';

export type Attachment = { role?:Role; path: string; group: 'spec'|'actual'|'highlight'|'fixture'|'diagnostic'|'recording'; sourceRefs: string[]; taggedSource?:TaggedSource; visuallyChecked?: boolean;
  archivedIn?: {path:string;member:string};
  embeddedIn?: {path:string;kind:'html-image'|'html-md'};
  recording?: {durationSeconds:number;sourceSha256:string;index:{seconds:number;label:string;sourceRefs:string[]}[];limitations:string[]};
  guide?: GuidePlan;
  specAnnotation?: { originalPath: string; originalSha256: string; requirementIds: string[]; caption: string } };
export type Reproduction = {
  semanticReview?: SemanticReview;
  status: 'verified'|'unverified'|'blocked'|'not-applicable'; descriptionSha256?: string;
  build?: string; executable?: string; sourceRefs: string[]; stepSources: Record<string,string[]>;
  preconditionSources: string[]; startingState: { kind: 'fresh-project'|'saved-project'|'continued-session'; details: string; evidenceRefs: string[]; projectFile?: string; nativeOpenVerified?: boolean };
  replay?: { reproduced: boolean; result: string; evidenceRefs: string[] };
  requiredFiles: { path: string; sha256: string }[]; limitations: string[];
};
export type Issue = {
  findingAgent?:'figma'|'spec'|'exploration'|'manual';figmaComparison?:FigmaAssessment;
  evidencePolicy?: 'semantic-v1';
  tagPolicy?:'attachment-tags-v1'; originPolicy?:TitleContext['originPolicy']; presentationPolicy?:'concise-zh-v1';
  sourcePolicy?:'source-zip-v1';sourceBundle?:ReturnType<typeof prepareSourceBundle>;
  titleTagDecision?:TitleTagDecision;scopePolicy?:'concise-v1';
  versionComparison?:TitleContext['versionComparison'];
  localization?:TitleContext['localization'];
  id: string; findingIds: string[]; source: 'spec'|'exploration'|'regression'|'ad-hoc'|'rd-pm';
  disposition: 'draft'|'known'|'hold'|'withdrawn'|'non-bug'; reason: string; knownBugCode?: string;
  filingPolicy?:'review-v1'; filingChecks?:FilingChecks;
  languagePolicy?:LanguagePolicy; attachmentPolicy?:'rd-evidence-v1'; title: string; description: string; descriptionLayout?: 'qa-v2'|'qa-v3'; humanDelivery?:HumanDelivery; feature: string; fullBuild: string;
  severityAssessment?: SeverityAssessment; pdrDiagnostics?: PdrDiagnostics;
  liveFields?:LiveFieldContract;
  severity: string; owner: string; problemType: string; bugSource: string; previousBuild: string;
  reproduce?: { observed: number; attempts: number }; target: { product: string; productId: string; project: string; templateId: string; version: string; buildNo: string; releaseLabel?: string; trCode: string; qt?: boolean };
  expectedSourceRefs: string[]; attachments: Attachment[]; requiredFixturePaths: string[];
  dedupe: { beforeDraft: string[]; beforeFile?: string[]; matches: string[]; resolution: string };
  reproduction: Reproduction; verificationContract?: Record<string, unknown>;
  generatedTestCase: boolean; rdOriginalPath?: string; masterRouting?: MasterRouting; sourceRelease?:SourceRelease;
};
export type Batch = {
  admissionPolicy?:'current-v1';
  executionPolicy?:'receipts-v1';
  schemaVersion: 1; id: string; creator: string; creatorProvenance: string; method: 'browser'|'if3-api';
  maxAttachmentBytes: number; limitSource: string; findings: { id: string; sourceRefs: string[] }[]; issues: Issue[];
};
export type Decisions = { schemaVersion: 1; batchDigest: string; decisions: { id: string; action: 'file'|'hold'; reason: string }[] };
const nonempty = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0;
function demand(ok: unknown, message: string): asserts ok { if (!ok) throw new Error(message); }
export const sha256 = (data: string|Buffer): string => createHash('sha256').update(data).digest('hex');
const refs = (v: unknown): v is string[] => Array.isArray(v) && v.length > 0 && v.every(nonempty);
const html = (s: string): string => s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
const jsonScript = (o: unknown): string => JSON.stringify(o).replace(/</g, '\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');
const resolve = (base: string, file: string): string => path.resolve(base, file);
const unique = (a: string[]): boolean => new Set(a).size === a.length;

export function validate(batch: Batch): void {
  demand(batch?.schemaVersion === 1, 'Unsupported batch schemaVersion');
  demand(batch.admissionPolicy===undefined||batch.admissionPolicy==='current-v1','Unsupported admission policy');
  demand(batch.executionPolicy===undefined||batch.executionPolicy==='receipts-v1','Unsupported execution policy');
  for (const key of ['id','creator','creatorProvenance','limitSource'] as const) demand(nonempty(batch[key]), `Missing ${key}`);
  demand(/^[a-z0-9][a-z0-9-]*$/.test(batch.id), 'Batch id must be kebab-case');
  demand(['browser','if3-api'].includes(batch.method), 'Invalid method');
  demand(Number.isSafeInteger(batch.maxAttachmentBytes) && batch.maxAttachmentBytes > 0, 'Invalid per-file limit');
  demand(Array.isArray(batch.findings) && batch.findings.length > 0 && batch.findings.every(f => nonempty(f.id) && refs(f.sourceRefs)), 'Invalid findings/source refs');
  demand(unique(batch.findings.map(f=>f.id)), 'Duplicate finding id');
  demand(Array.isArray(batch.issues) && batch.issues.length > 0 && unique(batch.issues.map(i=>i.id)), 'Missing issues or duplicate issue id');
  for (const i of batch.issues) {
    demand(nonempty(i.id) && /^[a-zA-Z0-9][a-zA-Z0-9_-]*$/.test(i.id), 'Unsafe issue id');
    demand(refs(i.findingIds) && unique(i.findingIds) && i.findingIds.every(id => batch.findings.some(f=>f.id === id)), `${i.id}: finding mapping invalid`);
    demand(['spec','exploration','regression','ad-hoc','rd-pm'].includes(i.source), `${i.id}: source invalid`);
    demand(['draft','known','hold','withdrawn','non-bug'].includes(i.disposition) && nonempty(i.reason), `${i.id}: disposition/reason missing`);
    demand(typeof i.generatedTestCase === 'boolean', `${i.id}: generatedTestCase required`);
    // Every finding keeps a disposition even when no publishable title/body exists.
    if(i.sourceRelease)demand(['master','subsr'].includes(i.sourceRelease.kind)&&['srCode','trCode','version','buildNo'].every(k=>nonempty((i.sourceRelease as unknown as Record<string,unknown>)[k])),`${i.id}: incomplete source release identity`);
    demand(Array.isArray(i.attachments) && Array.isArray(i.requiredFixturePaths), `${i.id}: attachment arrays missing`);
    for (const a of i.attachments) {
      demand(nonempty(a.path) && refs(a.sourceRefs) && ['spec','actual','highlight','fixture','diagnostic','recording'].includes(a.group), `${i.id}: invalid attachment`);
      if(a.embeddedIn)demand(!a.archivedIn&&i.descriptionLayout==='qa-v3'&&i.humanDelivery&&a.embeddedIn.path===i.humanDelivery.htmlPath&&((a.embeddedIn.kind==='html-md'&&a.path===i.humanDelivery.mdPath)||(a.embeddedIn.kind==='html-image'&&i.humanDelivery.images.some(im=>im.path===a.path))),`${i.id}: invalid HTML containment; only verified image/MD members supported`);
      if(a.archivedIn)demand(nonempty(a.archivedIn.path)&&nonempty(a.archivedIn.member),`${i.id}: archive membership invalid`);
      if(a.group==='recording')demand(Boolean(a.recording),`${i.id}: recording metadata required`);
      if(a.recording)demand(a.group==='recording'&&a.recording.durationSeconds>0&&/^[a-f0-9]{64}$/.test(a.recording.sourceSha256)&&Array.isArray(a.recording.index)&&a.recording.index.length>0&&a.recording.index.every(x=>Number.isFinite(x.seconds)&&x.seconds>=0&&x.seconds<a.recording!.durationSeconds&&nonempty(x.label)&&refs(x.sourceRefs))&&Array.isArray(a.recording.limitations),`${i.id}: recording index invalid`);
      if(a.guide){
        guideTimeline(a.guide);
        const original=i.attachments.find(o=>o.path===a.guide!.source && o.group==='recording' && Boolean(o.recording) && !o.guide && !o.archivedIn);
        demand(a.group==='recording' && original, 'Guide requires separately retained original recording');
        demand(original.recording!.sourceSha256===a.guide.sourceSha256&&Math.abs(original.recording!.durationSeconds-a.guide.durationSeconds)<.1,'Guide original identity/duration mismatch');
        demand(a.recording&&!guideRecordingGaps(a.guide,a.recording).length,'Guide chapter index/duration differs from source speed plan');
      }
      if(a.recording)demand(Number.isFinite(a.recording.durationSeconds)&&a.recording.index.every((x,n)=>n===0||x.seconds>=a.recording!.index[n-1].seconds),`${i.id}: recording duration/order invalid`);
      if(a.specAnnotation!==undefined) {
        const mark=a.specAnnotation;
        demand(mark && typeof mark==='object' && nonempty(mark.originalPath) && /^[a-fA-F0-9]{64}$/.test(mark.originalSha256) && refs(mark.requirementIds) && nonempty(mark.caption), `${i.id}: invalid Spec annotation provenance`);
      }
    }
    demand(unique(i.attachments.map(a=>i.sourcePolicy==='source-zip-v1'&&a.archivedIn?`member:${path.resolve(a.archivedIn.path).toLowerCase()}:${a.archivedIn.member.toLowerCase()}`:`direct:${path.basename(a.path).toLowerCase()}`)), `${i.id}: duplicate attachment filename/member`);
    if (i.disposition !== 'draft') { if (i.disposition === 'known') demand(nonempty(i.knownBugCode), `${i.id}: known requires BugCode`); continue; }
    for (const k of ['title','description','feature','fullBuild','severity','owner','bugSource','previousBuild'] as const) demand(nonempty(i[k]), `${i.id}: missing ${k}`);
    demand(i.target && ['product','productId','project','templateId','version','buildNo','trCode'].every(k=>nonempty((i.target as unknown as Record<string, unknown>)[k])), `${i.id}: incomplete target`);
    if(i.liveFields){const fieldGaps=liveFieldGaps(i.liveFields,i.target,i.problemType);demand(!fieldGaps.length,`${i.id}: ${fieldGaps.join('; ')}`);demand(['Yes','No','Unknown'].includes(i.previousBuild),`${i.id}: previous build must be Yes/No/Unknown`);demand(i.reproduce&&Number.isSafeInteger(i.reproduce.observed)&&Number.isSafeInteger(i.reproduce.attempts)&&i.reproduce.attempts>0&&i.reproduce.observed>=0&&i.reproduce.observed<=i.reproduce.attempts,`${i.id}: observed N/M required`);}else demand(nonempty(i.problemType),`${i.id}: missing problemType`);
    demand(i.dedupe && Array.isArray(i.dedupe.beforeDraft) && Array.isArray(i.dedupe.matches) && typeof i.dedupe.resolution === 'string', `${i.id}: missing dedupe state`);
    demand(i.reproduction && Array.isArray(i.reproduction.limitations), `${i.id}: missing reproduction receipt/limitations`);
    demand(Array.isArray(i.expectedSourceRefs), `${i.id}: expectedSourceRefs required`);
    demand(!i.title.includes('[Agent Filed]'), `${i.id}: obsolete Agent Filed tag`);
    const productVersion = i.target.product === 'PowerDirector' && i.source !== 'rd-pm'
      ? `PDR${i.target.version}` : `${i.target.product} ${i.target.version}`;
    if(i.originPolicy==='exclusive-v1'){validateSpecAgentTitle(i.title,{product:i.target.product,version:i.target.version,source:i.source,originPolicy:i.originPolicy});}else{
    demand((i.title.match(/\[AIAgent\]/g) ?? []).length === 1, `${i.id}: AIAgent must occur exactly once`);
    demand(i.title.startsWith(`${productVersion} - [AIAgent]`), `${i.id}: AIAgent must immediately follow product/version separator`);
    const aiFoundCount = (i.title.match(/\[AIFound\]/g) ?? []).length;
    demand(i.source === 'exploration' ? aiFoundCount === 1 && i.title.startsWith(`${productVersion} - [AIAgent][AIFound]`) : aiFoundCount === 0, `${i.id}: AIFound must follow AIAgent exactly once for exploratory findings only`);
    demand(i.originPolicy===undefined||i.originPolicy==='legacy-v1', 'Unknown origin policy');
    }
    demand(i.source !== 'rd-pm' || (i.title.includes('[RD Filed]') && nonempty(i.rdOriginalPath)), `${i.id}: RD transfer needs original/title marker`);
    demand(i.source === 'rd-pm' || i.description.includes('<Codex Reviewed>'), `${i.id}: missing Codex Reviewed`);
    if (i.target.product === 'PowerDirector') {
      const prefix = i.source === 'rd-pm' ? `PowerDirector ${i.target.version} - [AIAgent][RD Filed]` : `PDR${i.target.version} - `;
      demand(i.title.startsWith(prefix) && [...i.title].length <= 140, `${i.id}: PDR title format/length`);
      demand(/^\d{4}[a-z]?$/i.test(i.target.buildNo), `${i.id}: PDR short build token invalid`);

    }
    demand(!qtTitleGaps(i.target.project,i.title).length,`${i.id}: ${qtTitleGaps(i.target.project,i.title).join('; ')}`);
  }
  for (const f of batch.findings) demand(batch.issues.some(i=>i.findingIds.includes(f.id)), `Unaccounted finding: ${f.id}`);
}

export function gaps(i: Issue, base: string, beforeFile = false, io=new RunFiles()): string[] {
  if (i.disposition !== 'draft') return [`Disposition: ${i.disposition} (${i.reason})`];
  const g: string[] = severityGaps(i.severityAssessment, { product:i.target.product, templateId:i.target.templateId, severity:i.severity });
  g.push(...semanticReviewGaps(i,base,io));
  g.push(...figmaIssueGaps(i,base,io));
  if(i.target.product==='PowerDirector'&&i.source!=='rd-pm')g.push(...diagnosticGaps(i.pdrDiagnostics,i.fullBuild,i.attachments,base));
  g.push(...filingCheckGaps(i,beforeFile));
  if(i.sourcePolicy==='source-zip-v1')g.push(...sourceDeliveryGaps(i.sourceBundle,i.attachments,base));
  if(i.scopePolicy==='concise-v1'&&i.source!=='rd-pm')g.push(...conciseScopeGaps(i.description));
  g.push(...compactPresentationGaps(i.description,i.source,i.presentationPolicy));
  if(i.tagPolicy==='attachment-tags-v1')g.push(...attachmentTagGaps(i.attachments));
  g.push(...descriptionLanguageGaps(i.description,i.source,i.languagePolicy));
  if(i.humanDelivery&&JSON.stringify(i.languagePolicy)!==JSON.stringify(i.humanDelivery.languagePolicy))g.push('Description language policy differs from human delivery');
  g.push(...filingBindingGaps(i));
  const add = (ok: unknown, why: string): void => { if (!ok) g.push(why); };
  const files = new Map<string, string>();
  for (const a of i.attachments) {
    try { files.set(resolve(base,a.path),io.hash(resolve(base,a.path))); } catch { g.push(`Missing attachment: ${a.path}`); }
    if (a.group === 'highlight') add(a.visuallyChecked === true, `Highlight not visually checked: ${a.path}`);
    if(a.archivedIn){
      const container=i.attachments.find(f=>resolve(base,f.path)===resolve(base,a.archivedIn!.path)&&!f.archivedIn);
      add(Boolean(container)&&/\.zip$/i.test(a.archivedIn.path),`Archive not in delivery plan: ${a.path}`);
      try{const member=io.zip(resolve(base,a.archivedIn.path)).get(a.archivedIn.member);add(Boolean(member)&&sha256(member!)===io.hash(resolve(base,a.path)),`Archived member missing/changed: ${a.path}`);}catch{g.push(`Archive integrity invalid: ${a.archivedIn.path}`);}
    }
    if(a.guide){try{add(io.hash(resolve(base,a.guide.source))===a.guide.sourceSha256,`Guide original hash mismatch: ${a.path}`);}catch{add(false,`Guide original missing: ${a.path}`);}}
    if(a.recording)add(files.get(resolve(base,a.path))===a.recording.sourceSha256,`Recording source hash mismatch: ${a.path}`);
    if (a.specAnnotation) {
      const mark=a.specAnnotation;
      add(a.group==='spec' && a.visuallyChecked===true, `Spec annotation not visually checked/spec: ${a.path}`);
      add(/\.(png|jpe?g|webp|gif)$/i.test(a.path), `Spec annotation must be an image: ${a.path}`);
      add(refs(mark.requirementIds) && nonempty(mark.caption), `Spec annotation requirement/caption missing: ${a.path}`);
      const original=i.attachments.find(f=>f.group==='spec' && !f.specAnnotation && resolve(base,f.path)===resolve(base,mark.originalPath));
      add(Boolean(original), `Spec annotation original not attached: ${a.path}`);
      try { add(io.hash(resolve(base,mark.originalPath))===mark.originalSha256, `Spec annotation original hash mismatch: ${a.path}`); }
      catch { g.push(`Spec annotation original missing: ${a.path}`); }
    }
  }
  for (const file of i.requiredFixturePaths) add(i.attachments.some(a=>a.group === 'fixture' && resolve(base,a.path) === resolve(base,file)), `Required fixture not attached: ${file}`);
  if (i.source !== 'rd-pm') for (const m of i.description.matchAll(/^\s*\{([^{}\r\n]+)\}\s*$/gm)) add(i.attachments.some(a=>path.basename(a.path) === m[1]), `Cited attachment not listed: ${m[1]}`);
  add(refs(i.dedupe.beforeDraft), 'Before-draft remote dedupe not observed');
  if (beforeFile) add(refs(i.dedupe.beforeFile), 'Before-file remote dedupe not observed');
  add(!i.dedupe.matches.length || nonempty(i.dedupe.resolution), 'Dedupe matches unresolved');
  if(i.source!=='rd-pm'||i.reproduce!==undefined)add(i.reproduce && Number.isInteger(i.reproduce.observed) && Number.isInteger(i.reproduce.attempts) && i.reproduce.attempts > 0 && i.reproduce.observed >= 0 && i.reproduce.observed <= i.reproduce.attempts, 'Actual reproduction N/M unresolved');
  if (i.generatedTestCase) {
    const v = i.verificationContract as { specSource?: string; preflightYaml?: string; testCases?: {path?: string; claimIds?: string[]; remoteScope?: string; reason?: string}[]; collectionProfile?: unknown } | undefined;
    add(v && nonempty(v.specSource) && nonempty(v.preflightYaml) && v.collectionProfile && Array.isArray(v.testCases) && v.testCases.length > 0 && v.testCases.some(t=>t.remoteScope === 'exact') && v.testCases.every(t=>nonempty(t.path) && refs(t.claimIds) && ['exact','related_only'].includes(t.remoteScope ?? '') && nonempty(t.reason)), 'Generated case verificationContract incomplete');
  }
  if (i.source === 'rd-pm') {
    try { add(io.read(resolve(base,i.rdOriginalPath!)).equals(Buffer.from(i.description,'utf8')), 'RD original bytes differ from Description'); } catch { g.push('RD original extraction missing'); }
    add(i.reproduction.status === 'not-applicable', 'RD transfer must not claim QA replay');
    return g;
  }
  add(refs(i.expectedSourceRefs), 'Expected behavior source missing');
  if (i.source === 'spec') for (const group of ['spec','actual','highlight']) {const marked=i.descriptionLayout==='qa-v3'&&i.humanDelivery?.deliveryPolicy==='rd-evidence-v1'&&['lightbox-v2','lightbox-v3'].includes(i.humanDelivery.viewer??'')&&i.humanDelivery.images?.some(im=>['Result','After'].includes(im.tag)&&!im.supportingFor&&im.path===i.humanDelivery!.primaryResultPath&&im.annotation?.visuallyChecked===true);add(i.attachments.some(a=>a.group === group)||group==='highlight'&&Boolean(marked), `Missing evidence group: ${group}`);}
  else add(i.attachments.some(a=>a.group === 'actual'), 'Missing decisive actual evidence');
  const r = i.reproduction;
  if(i.descriptionLayout==='qa-v2'||i.descriptionLayout==='qa-v3')g.push(...descriptionGaps(i.description,i.source,i.descriptionLayout));
  if(i.attachmentPolicy==='rd-evidence-v1'&&i.descriptionLayout==='qa-v3'&&i.humanDelivery?.deliveryPolicy!=='rd-evidence-v1')g.push('Current attachment policy requires annotated human delivery');
  g.push(...attachmentPolicyGaps(i.humanDelivery?.deliveryPolicy==='rd-evidence-v1'?{...i,attachmentPolicy:'rd-evidence-v1'}:i,base));
  if(i.descriptionLayout==='qa-v3')g.push(...humanDeliveryGaps(i.humanDelivery,base,i.attachments,i.description,io));
  add(r.status === 'verified', 'Final-text replay not verified');
  add(r.descriptionSha256 === sha256(i.description), 'Description replay hash mismatch');
  add(r.build === i.fullBuild && nonempty(r.executable), 'Replay build/executable mismatch or missing');
  add(refs(r.sourceRefs) && refs(r.preconditionSources), 'Replay/precondition source refs missing');
  const steps = [...i.description.matchAll(/^\s*(\d+)\.\s+.+$/gm)].map(m=>m[1]);
  add(steps.length > 0 && unique(steps) && steps.every((s,n)=>Number(s) === n+1 && refs(r.stepSources?.[s])), 'Every ordered numbered step needs provenance');
  add(r.startingState && ['fresh-project','saved-project','continued-session'].includes(r.startingState.kind) && nonempty(r.startingState.details) && refs(r.startingState.evidenceRefs), 'Starting-state provenance/evidence missing');
  add(r.replay?.reproduced === true && nonempty(r.replay.result) && refs(r.replay.evidenceRefs), 'Replay symptom/result evidence missing');
  add(Array.isArray(r.requiredFiles), 'Starting attachment hashes missing');
  for (const required of r.requiredFiles ?? []) add(files.get(resolve(base,required.path)) === required.sha256, `Starting attachment missing/changed: ${required.path}`);
  for (const file of i.requiredFixturePaths) add(r.requiredFiles?.some(f=>resolve(base,f.path) === resolve(base,file)), `Fixture not bound to replay: ${file}`);
  if (r.startingState?.kind === 'saved-project') {
    add(r.startingState.nativeOpenVerified === true && nonempty(r.startingState.projectFile), 'Saved-project attachment not natively verified');
    add(nonempty(r.startingState.projectFile) && r.requiredFiles?.some(f=>resolve(base,f.path) === resolve(base,r.startingState.projectFile!)), 'PDS not bound to replay attachment bytes');
  }
  return g;
}

export function snapshot(batch: Batch, base: string, io=new RunFiles()): { digest: string; files: { issue: string; path: string; sha256: string|null; bytes: number|null }[] } {
  validate(batch);
  const files = batch.issues.flatMap(i => [...i.attachments.map(a=>a.path), ...(i.rdOriginalPath ? [i.rdOriginalPath] : []),...figmaReceiptPaths(i).filter(p=>!i.attachments.some(a=>a.path===p)&&p!==i.rdOriginalPath)].map(file => {
    try { const digest=io.digest(resolve(base,file)); return {issue:i.id,path:file,sha256:digest.sha256,bytes:digest.bytes}; }
    catch { return {issue:i.id,path:file,sha256:null,bytes:null}; }
  }));
  return {digest:sha256(JSON.stringify({batch:reviewedBatch(batch),files})),files};
}
export function reviewedBatch(batch:Batch):Batch{return batch.executionPolicy==='receipts-v1'?{...batch,issues:batch.issues.map(i=>({...i,dedupe:{...i.dedupe,beforeFile:[]}}))}:batch;}
export function inspect(batch: Batch, base: string, beforeFile = false, io=new RunFiles(), s=snapshot(batch,base,io)): Record<string,string[]> {
  return Object.fromEntries(batch.issues.map(i=>[i.id,[...gaps(i,base,beforeFile,io),...(batch.admissionPolicy==='current-v1'?currentPolicyGaps(batch,i):[]),...batch.executionPolicy==='receipts-v1'&&i.source!=='rd-pm'&&i.attachments.some(a=>a.taggedSource?.role==='source-project'||/\.pds$/i.test(a.path))&&i.sourcePolicy!=='source-zip-v1'?['New Source delivery requires source-zip-v1 package review']:[],...s.files.filter(f=>batch.executionPolicy==='receipts-v1'&&f.issue===i.id&&f.bytes===0&&directAttachment(i.attachments.find(a=>a.path===f.path)??{})).map(f=>'Empty direct delivery requires reviewed byte-preserving package: '+f.path), ...routingGaps(i.masterRouting,i.target,i.sourceRelease), ...s.files.filter(f=>batch.executionPolicy!=='receipts-v1'&&f.issue === i.id && directAttachment(i.attachments.find(a=>a.path===f.path)??{}) && f.bytes !== null && f.bytes > batch.maxAttachmentBytes).map(f=>`Attachment exceeds configured per-file capacity: ${f.path}`)]]));
}
export function approve(batch: Batch, base: string, decisions: Decisions): { schemaVersion: 1; batchDigest: string; batch: Batch; selectedIds: string[]; held: {id:string;reason:string}[]; historicalOnly:true; publicationAuthorized:false } {
  demand(batch.executionPolicy!=='receipts-v1','Use workflow.ts approval and receipt-bound resume for receipts-v1');
  const io=new RunFiles(),s=snapshot(batch,base,io);
  const result=selectLegacyDecisions(batch,decisions,s.digest,()=>inspect(batch,base,true,io,s));
  io.verifyStable();
  return result;
}

function selectLegacyDecisions(batch:Batch,decisions:Decisions,digest:string,inspectDecisions:()=>Record<string,string[]>){
  demand(batch.executionPolicy!=='receipts-v1','Use workflow.ts approval and receipt-bound resume for receipts-v1');
  demand(decisions?.schemaVersion === 1 && decisions.batchDigest === digest, 'Stale decisions: batch or attachment bytes changed');
  demand(Array.isArray(decisions.decisions) && unique(decisions.decisions.map(d=>d.id)) && decisions.decisions.length === batch.issues.length && decisions.decisions.every(d=>batch.issues.some(i=>i.id === d.id) && ['file','hold'].includes(d.action)), 'Decisions must cover each issue exactly once');
  const report=inspectDecisions();
  const selectedIds: string[] = [], held: {id:string;reason:string}[] = [];
  for (const d of decisions.decisions) {
    if (d.action === 'file') { demand(!report[d.id].length, `${d.id} held: ${report[d.id].join('; ')}`); selectedIds.push(d.id); }
    else held.push({id:d.id,reason:d.reason || batch.issues.find(i=>i.id === d.id)!.reason});
  }
  return {schemaVersion:1 as const,batchDigest:digest,batch,selectedIds,held,historicalOnly:true as const,publicationAuthorized:false as const};
}

export type ConversationApproval=Decisions&{authorization:{source:'conversation';userMessageRef:string;userMessage:string;reviewSha256:string;creator:string;method:Batch['method']}};
/** Agent records a real human conversation reference; hashes do not create authorization. */
export function approveConversation(batch:Batch,base:string,record:ConversationApproval,reviewFile:string){
 const auth=record.authorization;demand(auth?.source==='conversation'&&nonempty(auth.userMessageRef)&&nonempty(auth.userMessage),'Missing direct human conversation reference');
 demand(auth.creator===batch.creator&&auth.method===batch.method,'Conversation account/method mismatch');
 const io=new RunFiles(),s=snapshot(batch,base,io),page=io.read(reviewFile);demand(auth.reviewSha256===io.hash(reviewFile),'Reviewed HTML changed');
 demand(page.toString('utf8').includes(`const digest=${jsonScript(s.digest)};`),'Review does not match current batch');
 const assets=reviewAssets(batch,base,reviewFile,io);
 const review=renderReview(batch,base,assets.links,io,s);
 demand(page.equals(Buffer.from(review.page,'utf8')),'Review content is not the current canonical read-only review; regenerate and obtain renewed consent');
 if(assets.copies.size){checkReview(reviewFile,io);for(const [name,bytes] of assets.copies)demand(io.read(path.join(assets.folder,name)).equals(bytes),'Reviewed sidecar differs from canonical source');}
 else demand(!fs.existsSync(assets.folder),'Unexpected review assets');
 demand(!record.decisions.some(d=>d.action==='file'&&batch.issues.find(i=>i.id===d.id)?.source!=='rd-pm'),'New QA approval requires workflow.ts approve with current receipts gates; legacy records remain readable');
 const result=selectLegacyDecisions(batch,record,s.digest,()=>review.report);io.verifyStable();return {...result,historicalOnly:false,authorization:{...auth,reviewPath:path.resolve(reviewFile)}};
}

export function render(batch: Batch, base: string, assetLinks:Record<string,string>={}, io=new RunFiles(), reviewedSnapshot?:ReturnType<typeof snapshot>): string {
  return renderReview(batch,base,assetLinks,io,reviewedSnapshot).page;
}

export function renderReview(batch:Batch,base:string,assetLinks:Record<string,string>,io:RunFiles,reviewedSnapshot?:ReturnType<typeof snapshot>){
  batch=reviewedBatch(batch);
  const s = reviewedSnapshot??snapshot(batch,base,io), report = inspect(batch,base,batch.executionPolicy!=='receipts-v1',io,s);
  // Fresh receipt-workflow review must expose the same policy requirements before human approval.
  // Keep inspect/resume compatibility for already-issued historical approvals unchanged.
  if(batch.executionPolicy==='receipts-v1')for(const issue of batch.issues)report[issue.id]=[...new Set([...report[issue.id],...(batch.admissionPolicy==='current-v1'?[]:currentPolicyGaps(batch,issue)),...figmaPreparationGaps(batch,issue),...freshDescriptionGaps(issue),...freshFilingGaps(issue)])];
  const cards = batch.issues.map(i=>reviewCard(i,report[i.id],base,assetLinks,io)).join('');
  const page = `<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>eBug 批次審核 ${html(batch.id)}</title><style>body{font:16px system-ui;background:#f4f6fa;color:#172033;max-width:1080px;margin:32px auto;padding:0 18px}header,article{background:white;padding:24px;border:1px solid #d6deeb;border-radius:12px;margin-bottom:20px}pre{white-space:pre-wrap;overflow-wrap:anywhere;background:#f3f5f8;padding:14px}img{max-width:100%;height:auto}figure{margin:18px 0}figcaption{overflow-wrap:anywhere;font-size:13px}.gap{color:#a32715}button,select,input{font:inherit;padding:8px;margin:4px}article[hidden]{display:none}header{position:relative}h2{margin-top:0;line-height:1.45}body{line-height:1.6}${reviewStyles}${headerStyles}</style><header>${reviewHeader(batch,report,s.digest)}</header>${cards}<script>const digest=${jsonScript(s.digest)};function filter(){const f=document.getElementById('filter').value;document.querySelectorAll('article').forEach(a=>a.hidden=f==='gap'?a.dataset.gap!=='true':f==='ready'?a.dataset.disposition!=='draft'||a.dataset.eligible!=='true':f==='known'?a.dataset.disposition!=='known':false)}document.getElementById('filter').onchange=filter;document.querySelectorAll('[data-video-download]').forEach(a=>{a.href=document.getElementById(a.dataset.videoDownload).src});${reviewPlaybackSource}const zoom=document.createElement('dialog');zoom.innerHTML='<button type="button">關閉圖片</button><img alt=""><p></p>';document.body.append(zoom);zoom.querySelector('button').onclick=()=>zoom.close();document.querySelectorAll('[data-zoom]').forEach(b=>b.onclick=()=>{const img=b.querySelector('img');zoom.querySelector('img').src=img.src;zoom.querySelector('img').alt=img.alt;zoom.querySelector('p').textContent=img.alt;zoom.showModal()});</script></html>`;
  return {page,report};
}

export function reviewAssets(batch:Batch,base:string,output:string,io=new RunFiles()){
 const folder=path.resolve(output.replace(/\.html?$/i,'')+'.assets'),links:Record<string,string>={},copies=new Map<string,Buffer>();
 const candidates=batch.issues.flatMap(i=>i.attachments).filter(a=>!a.archivedIn||a.group!=='fixture');
 for(const a of candidates){try{const bytes=io.read(resolve(base,a.path));if(bytes.length<=2*1024*1024&&a.group!=='recording'&&!/\.zip$/i.test(a.path))continue;const name=io.hash(resolve(base,a.path))+path.extname(a.path).toLowerCase();links[resolve(base,a.path)]=encodeURIComponent(path.basename(folder))+'/'+name;copies.set(name,bytes);}catch{/* Missing files remain visible gaps. */}}
 return {folder,links,copies};
}
export function writeReview(batch:Batch,base:string,output:string):string{
  demand(!fs.existsSync(output),'Review output already exists');
  validate(batch);
  const io=new RunFiles();
  const {folder,links,copies}=reviewAssets(batch,base,output,io);
  const reviewedSnapshot=snapshot(reviewedBatch(batch),base,io);
  const page=render(batch,base,links,io,reviewedSnapshot);
  io.verifyStable();
  if(copies.size){fs.mkdirSync(folder);for(const [name,bytes]of copies)fs.writeFileSync(path.join(folder,name),bytes,{flag:'wx'});}
  fs.writeFileSync(output,page,{encoding:'utf8',flag:'wx'});
  if(copies.size)fs.writeFileSync(path.join(folder,'manifest.json'),JSON.stringify({schemaVersion:1,htmlSha256:sha256(page),assets:[...copies].map(([name,bytes])=>({name,bytes:bytes.length,sha256:name.slice(0,64)}))},null,2)+'\n',{flag:'wx'});
  return reviewedSnapshot.digest;
}
export function checkReview(output:string,io=new RunFiles()):{assets:number;htmlSha256:string}{
  const folder=path.resolve(output.replace(/\.html?$/i,'')+'.assets');
  const manifest=JSON.parse(io.read(path.join(folder,'manifest.json')).toString('utf8')) as {schemaVersion:number;htmlSha256:string;assets:{name:string;bytes:number;sha256:string}[]};
  demand(manifest.schemaVersion===1&&manifest.htmlSha256===io.hash(output),'Review HTML integrity mismatch');
  demand(Array.isArray(manifest.assets)&&unique(manifest.assets.map(a=>a.name)),'Review asset manifest invalid');
  for(const asset of manifest.assets){
    demand(/^[a-f0-9]{64}(?:\.[a-z0-9_-]+)?$/.test(asset.name),'Unsafe review asset filename');
    const digest=io.digest(path.join(folder,asset.name));demand(digest.bytes===asset.bytes&&digest.sha256===asset.sha256&&(asset.name===asset.sha256||asset.name.startsWith(asset.sha256+'.')),`Review asset integrity mismatch: ${asset.name}`);
  }
  const expectedNames=new Set(['manifest.json',...manifest.assets.map(asset=>asset.name)]);
  const entries=fs.readdirSync(folder);
  demand(entries.length===expectedNames.size&&entries.every(name=>expectedNames.has(name)),'Unexpected review asset files');
  io.verifyStable();
  return{assets:manifest.assets.length,htmlSha256:manifest.htmlSha256};
}
function main(): void {
  const [command, input, second, output] = process.argv.slice(2);
  if(command==='apply-conversation'){demand(input&&second&&output,'Usage: batch.ts apply-conversation batch.json authorization.json approved.json');const file=path.resolve(input),base=path.dirname(file),batch=JSON.parse(fs.readFileSync(file,'utf8')) as Batch;const record=JSON.parse(fs.readFileSync(second,'utf8')) as ConversationApproval&{reviewPath:string};demand(nonempty(record.reviewPath),'Missing reviewed HTML path');const result=approveConversation(batch,base,record,path.resolve(path.dirname(path.resolve(second)),record.reviewPath));fs.writeFileSync(output,JSON.stringify({...result,sourceBatchPath:file},null,2)+'\n',{flag:'wx'});return;}
  if(command==='check-review'){demand(input,'Usage: batch.ts check-review review.html');process.stdout.write(JSON.stringify(checkReview(path.resolve(input)))+'\n');return;}
  demand(input && ['review','check','apply'].includes(command), 'Usage: batch.ts review batch.json review.html | check batch.json | apply batch.json decisions.json approved.json');
  const file = path.resolve(input), base = path.dirname(file), batch = JSON.parse(fs.readFileSync(file,'utf8')) as Batch;
  if (command === 'check') {
    demand((second===undefined&&output===undefined)||(second==='--summary'&&Boolean(output)&&process.argv.length===6),'Usage: batch.ts check batch.json [--summary NEW-report.json]');
    const io=new RunFiles(),s=snapshot(batch,base,io),report=inspect(batch,base,true,io,s);
    io.verifyStable();
    const full={batchDigest:s.digest,gaps:report},held=Object.entries(report).filter(([,g])=>g.length);
    const serialized=JSON.stringify(full,null,2)+'\n';
    if(second==='--summary'){
      const reportPath=path.resolve(output!);
      const absent=io.assertSeparateOutput(reportPath,s.files.map(file=>path.resolve(base,file.path)));
      let descriptor:number|undefined,created:fs.BigIntStats|undefined,preserveOutput=false;
      try{
        descriptor=fs.openSync(reportPath,'wx');created=fs.fstatSync(descriptor,{bigint:true});
        if(!created.isFile()||created.size!==0n){preserveOutput=true;throw Error('Reserved report is not an empty regular file; preserved '+reportPath);}
        io.assertInputsAbsent(absent);io.verifyStable();
        const pending=fs.fstatSync(descriptor,{bigint:true});
        if(!pending.isFile()||pending.size!==0n){preserveOutput=true;throw Error('Report gained content before writing; preserved '+reportPath);}
        // The held handle must still name this reservation, not a renamed/replaced file.
        // Windows lstat.dev differs from fstat.dev; compare path inode/birth and handle identities.
        let entry:fs.BigIntStats|undefined;
        try{entry=fs.lstatSync(reportPath,{bigint:true,throwIfNoEntry:false});}
        catch(error){preserveOutput=true;throw error;}
        if(!entry?.isFile()||entry.size!==0n||entry.ino!==pending.ino||entry.birthtimeNs!==pending.birthtimeNs||pending.ino===0n||pending.dev!==created.dev||pending.ino!==created.ino||pending.birthtimeNs!==created.birthtimeNs){preserveOutput=true;throw Error('Report reservation identity changed before writing; preserved '+reportPath);}
        fs.writeFileSync(descriptor,serialized,{encoding:'utf8'});
        fs.closeSync(descriptor);descriptor=undefined;
        demand(fs.readFileSync(reportPath,'utf8')===serialized,'Saved check report differs from completed checks');
        io.verifyStable();
      }catch(error){
        let failure=error;
        // Keep the descriptor open during cleanup so its inode cannot be recycled.
        // Never remove a replaced path, an unverifiable identity or nonempty data.
        try{
          if(descriptor!==undefined&&created&&!preserveOutput){
            const current=fs.lstatSync(reportPath,{bigint:true,throwIfNoEntry:false});
            if(current?.size===0n){
              demand(current.isFile()&&created.ino!==0n,'Empty output ownership could not be verified; preserved '+reportPath);
              const check=fs.openSync(reportPath,'r');
              try{
                // Compare handle identities: Windows path-stat and handle-stat dev values can differ.
                const observed=fs.fstatSync(check,{bigint:true}),entry=fs.lstatSync(reportPath,{bigint:true});
                demand(entry.isFile()&&entry.ino===observed.ino&&entry.birthtimeNs===observed.birthtimeNs&&entry.size===0n&&observed.dev===created.dev&&observed.ino===created.ino&&observed.birthtimeNs===created.birthtimeNs&&observed.size===0n,'Empty output ownership could not be verified; preserved '+reportPath);
                fs.unlinkSync(reportPath);
              }finally{fs.closeSync(check);}
            }
          }
        }catch(cleanupError){failure=Error(String(error)+'; empty report cleanup not verified: '+String(cleanupError));}
        finally{if(descriptor!==undefined)try{fs.closeSync(descriptor);}catch{/* Preserve the original failure; process exit reconciles the owned descriptor. */}}
        throw failure;
      }
      process.stdout.write(JSON.stringify({batchDigest:s.digest,status:held.length?'gaps':'passed',issues:batch.issues.length,issuesWithGaps:held.length,gapCount:held.reduce((n,[,g])=>n+g.length,0),heldIds:held.slice(0,20).map(([id])=>id),additionalHeldIds:Math.max(0,held.length-20),reportPath,reportSha256:sha256(serialized),publicationAuthorized:false})+'\n');
    }else process.stdout.write(serialized);
    if(held.length)process.exitCode=2;
    return;
  }
  demand(second, 'Missing output/decisions path');
  if (command === 'review') {
    const batchDigest=writeReview(batch,base,second);
    process.stdout.write(JSON.stringify({review:path.resolve(second),batchDigest})+'\n'); return;
  }
  demand(output, 'Missing approved handoff output path');
  const result = approve(batch,base,JSON.parse(fs.readFileSync(second,'utf8')) as Decisions);
  fs.writeFileSync(output,JSON.stringify({...result,sourceBatchPath:file,historicalOnly:true,publicationAuthorized:false},null,2)+'\n',{encoding:'utf8',flag:'wx'});
  process.stdout.write('Bound handoff prepared; direct human publication authorization remains required.\n');
}
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  try { main(); } catch(e) { process.stderr.write((e instanceof Error ? e.message : String(e))+'\n'); process.exitCode=1; }
}
