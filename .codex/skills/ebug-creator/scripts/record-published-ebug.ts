#!/usr/bin/env node
import {sameComparisonPath,comparisonDuplicateGaps,comparisonReceiptGaps,type FigmaComparisonReceipt} from './figma-comparison.ts';
import {humanDeliveryGaps,type HumanDelivery} from './human-delivery.ts';
import {appendFilingReceipt} from './filing-state.ts';
import {filingBindingGaps} from './filing-checks.ts';
import {attachmentPolicyGaps} from './attachment-policy.ts';
import { validateSpecAgentTitle } from "./spec-agent-title.ts";
import { severityGaps } from "./severity.ts";
import { publicationReceiptGaps, type PublicationReceipt } from "./publication-receipt.ts";
import {guideSyncGaps,mergeGuideSyncHistory,type GuideSyncReceipt} from './guide-sync.ts';
import {diagnosticGaps,type PdrDiagnostics} from "./pdr-diagnostics.ts";
import {diagnosticMaintenanceGaps,appendDiagnosticReceipt,type DiagnosticMaintenanceReceipt} from './diagnostic-maintenance.ts';
import fs from "node:fs";
import {createHash} from "node:crypto";
import path from "node:path";

type AnyRecord = Record<string, unknown>;

const DEFAULT_STATUS_ACTIONS: string[] = [];
const EBUG_TARGET_KEYS = [
  "product",
  "productId",
  "project",
  "templateId",
  "version",
  "buildNo",
  "releaseLabel"
];

function usage(): string {
  return `Usage:
  node --import tsx .codex/skills/ebug-creator/scripts/record-published-ebug.ts <config.json>
  node --import tsx .codex/skills/ebug-creator/scripts/record-published-ebug.ts --config-json '<json>'

Config shape:
{
  "outputDir": ".scratch/create-ebug/my-bug",
  "ebugTarget": {
    "product": "MyEdit",
    "productId": "274",
    "project": "(23209)MyEdit 5.7.0 (2026 July)",
    "templateId": "23209",
    "version": "5.7.0",
    "buildNo": "07072225",
    "releaseLabel": "2026 July"
  },
  "featureName": "Cinematics Shorts",
  "bugCode": "MYE260707-0017",
  "bugUrl": "https://ecl.cyberlink.com/Ebug/eBugHandle/HandleMainEbug2.asp?BugCode=MYE260707-0017",
  "publishedAt": "2026-07-08 21:30 Asia/Taipei",
  "publishedBy": "ISAAC_LIN",
  "severity": "Must Fix",
  "publishVerification": {
    "workflowState": "RD Fixing",
    "statusLog": "NewCreated - RD"
  }
}`;
}

function asRecord(value: unknown): AnyRecord {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as AnyRecord) : {};
}

function stringValue(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function requireString(record: AnyRecord, key: string): string {
  const value = stringValue(record[key]);
  if (!value) throw new Error(`${key} is required`);
  return value;
}

function targetValue(config: AnyRecord, manifest: AnyRecord, key: string): string {
  const configTarget = asRecord(config.ebugTarget);
  const manifestTarget = asRecord(manifest.ebugTarget);
  const value = stringValue(configTarget[key]) || stringValue(config[key]) || stringValue(manifestTarget[key]);
  if (!value && key === "releaseLabel") return "Not captured";
  if (!value) throw new Error(`ebugTarget.${key} is required`);
  return value;
}

function ebugTargetFromInputs(config: AnyRecord, manifest: AnyRecord): AnyRecord {
  const trCode = stringValue(asRecord(config.ebugTarget).trCode) || stringValue(config.trCode) || stringValue(asRecord(manifest.ebugTarget).trCode);
  return {...Object.fromEntries(EBUG_TARGET_KEYS.map((key) => [key, targetValue(config, manifest, key)])), ...(trCode ? {trCode} : {})};
}

function inputValue(config: AnyRecord, manifest: AnyRecord, key: string): string {
  const value = stringValue(config[key]) || stringValue(manifest[key]);
  if (!value) throw new Error(`${key} is required`);
  return value;
}



function booleanValue(value: unknown, fallback: boolean): boolean {
  return typeof value === "boolean" ? value : fallback;
}

function stringArray(value: unknown, fallback: string[]): string[] {
  if (!Array.isArray(value)) return fallback;
  const items = value.map((item) => stringValue(item)).filter(Boolean);
  return items;
}


function loadConfig(): unknown {
  const [first, second] = process.argv.slice(2);
  if (!first || first === "--help" || first === "-h") {
    process.stdout.write(`${usage()}\n`);
    process.exit(first ? 0 : 1);
  }
  if (first === "--config-json") {
    if (!second) throw new Error("--config-json requires a JSON string");
    return JSON.parse(second);
  }
  return JSON.parse(fs.readFileSync(first, "utf8"));
}

function readJsonFile(filePath: string): AnyRecord {
  if (!fs.existsSync(filePath)) throw new Error(`File not found: ${filePath}`);
  return asRecord(JSON.parse(fs.readFileSync(filePath, "utf8")));
}

function basenameFromManifestPath(value: unknown): string {
  const filePath = stringValue(value);
  return filePath ? path.basename(filePath) : "";
}

function uploadedAttachmentNames(manifest: AnyRecord): string[] {
  const uploadFiles = Array.isArray(manifest.uploadFiles) ? manifest.uploadFiles : [];
  return uploadFiles
    .map((item) => basenameFromManifestPath(asRecord(item).path))
    .filter(Boolean);
}

function markdownList(items: string[]): string {
  return items.length ? items.map((item) => `- \`${item}\``).join("\n") : "- Not recorded";
}

function buildPublishedMarkdown(manifest: AnyRecord, ebug: AnyRecord, attachmentNames: string[]): string {
  const shortDescription = stringValue(manifest.shortDescription) || "Not recorded";
  const syncHistory=Array.isArray(manifest.guideSyncReceipts)?manifest.guideSyncReceipts as GuideSyncReceipt[]:[];
  const legacyGuideComment=(Array.isArray(manifest.remoteComments)?manifest.remoteComments:[]).map(asRecord).filter(c=>stringValue(c.purpose).toLowerCase().includes('guide')&&stringValue(c.readback)).at(-1);
  const publishVerification = Object.keys(asRecord(ebug.publishVerification)).length
    ? asRecord(ebug.publishVerification)
    : asRecord(ebug.verification);
  const statusActions = stringArray(publishVerification.statusActionsVisible, DEFAULT_STATUS_ACTIONS);
  const localEvidence = [
    "`ebug-draft.md`: source short description and description/suggestion text.",
    "`manifest.json`: machine-readable attachment and eBug metadata.",
    "`expanded/highlight/`: reviewed annotated screenshots.",
    "`expanded/spec/`: expected behavior screenshots and source text.",
    "`expanded/actual/`: original actual screenshots and exact upload files.",
    "`expanded/fixture/`: test input files required to reproduce the issue, when applicable."
  ];

  return `# Published eBug

BugCode: \`${ebug.bugCode}\`

URL: ${ebug.bugUrl}

Status: \`${ebug.status}\`

Published at: \`${ebug.publishedAt}\`

Published by: \`${ebug.publishedBy}\`

Workflow state: \`${publishVerification.workflowState}\`

## Summary

Short Description:
\`${shortDescription}\`

Short Description prefix: \`${ebug.shortDescriptionPrefix}\`

Feature: \`${ebug.featureName}\`

Product: \`${ebug.product}\`

Project: \`${ebug.project}\`

Product ID: \`${ebug.productId}\`

Template ID: \`${ebug.templateId}\`

Version: \`${ebug.version}\`

Build No: \`${ebug.buildNo}\`

Release: \`${ebug.releaseLabel}\`

Severity: \`${ebug.severity}\`

Priority(RD): \`${ebug.priorityRD ?? ''}\`

## Severity Assessment

${JSON.stringify({ assessment: manifest.severityAssessment ?? null, gaps: manifest.severityAssessmentGaps ?? [], remoteReadback: ebug.remoteSeverityReadback ?? {}, mappingDiscrepancies: ebug.severityMappingDiscrepancies ?? [] }, null, 2)}

## Publish Verification

- Detail page opened: ${publishVerification.detailPageOpened === true}. BugCode visible: ${publishVerification.bugCodeVisible === true}.
- Status actions were visible: ${statusActions.map((item) => `\`${item}\``).join(", ")}.
- Upload section observed: ${publishVerification.uploadFileSectionVisible === true}. All expected attachments verified: ${publishVerification.allExpectedAttachmentsVisible === true}.
- Status Log showed \`${publishVerification.statusLog}\`.
- Workflow state was \`${publishVerification.workflowState}\`.

## Uploaded Attachments

${markdownList(attachmentNames)}

## Source and Filing Route

Filing TR: ${stringValue(asRecord(manifest.ebugTarget).trCode) || 'Not captured'}

${JSON.stringify({sourceRelease:manifest.sourceRelease ?? null, masterRouting:manifest.masterRouting ?? null}, null, 2)}

## PDR Diagnostics

${JSON.stringify({pdrDiagnostics:manifest.pdrDiagnostics??null,gaps:manifest.pdrDiagnosticGaps??[],...(manifest.attachmentPolicyGaps?{attachmentPolicyGaps:manifest.attachmentPolicyGaps}:{})},null,2)}

## Filing Review Checks

${JSON.stringify({policy:manifest.filingPolicy??'historical/unmarked',checks:manifest.filingChecks??null,linkedReadback:asRecord(manifest.publicationReceipt).observed??null},null,2)}

${manifest.figmaComparison ? '\n## Figma comparison\n\n'+JSON.stringify(manifest.figmaComparison,null,2)+'\n' : ''}

## Maintenance History

${JSON.stringify(manifest.history ?? [], null, 2)}

## Latest Diagnostic Maintenance Comment

${(Array.isArray(manifest.diagnosticMaintenanceReceipts)?manifest.diagnosticMaintenanceReceipts as DiagnosticMaintenanceReceipt[]:[]).at(-1)?.comment.observed || stringValue((Array.isArray(manifest.remoteComments)?manifest.remoteComments:[]).map(asRecord).filter(c=>/user log|diagnostic/i.test(stringValue(c.purpose))&&stringValue(c.readback)).at(-1)?.text) || 'Not recorded'}

## Latest Guide Time Index

${syncHistory.at(-1)?.comment.observed || stringValue(legacyGuideComment?.text) || 'Not recorded'}

Guide-sync receipts: ${syncHistory.map(r=>r.id).join(', ') || 'Not recorded'}

## Local Evidence

${localEvidence.map((item) => `- ${item}`).join("\n")}
`;
}

function main(): void {
  const config = asRecord(loadConfig());
  const outputDir = path.resolve(requireString(config, "outputDir"));
  const bugCode = requireString(config, "bugCode");
  if (!/^[A-Z]{2,}\d{6}(?:-\d{3,}|P\d{4,})$/i.test(bugCode)) {
    throw new Error(`bugCode does not match expected eBug format: ${bugCode}`);
  }

  const manifestPath = path.join(outputDir, "manifest.json");
  const manifest = readJsonFile(manifestPath);
  let diagnosticMaintenanceReceipts:DiagnosticMaintenanceReceipt[]|undefined;
  if(config.diagnosticMaintenanceReceiptPath){
    const receiptPath=path.resolve(requireString(config,'diagnosticMaintenanceReceiptPath'));const r=readJsonFile(receiptPath) as unknown as DiagnosticMaintenanceReceipt;
    const gaps=diagnosticMaintenanceGaps(r,path.dirname(receiptPath));
    if(r.bugCode.toUpperCase()!==bugCode.toUpperCase()||r.bugUrl!==(config.bugUrl||asRecord(manifest.ebug).bugUrl)||r.descriptionAfter!==manifest.description)gaps.push('Diagnostic maintenance ticket/text mismatch');
    const uploads=(Array.isArray(manifest.uploadFiles)?manifest.uploadFiles:[]).map(asRecord);
    if(uploads.length!==r.after.length||uploads.some((a,i)=>basenameFromManifestPath(a.path)!==r.after[i]?.name)||!uploads.some(a=>basenameFromManifestPath(a.path)===r.added.name&&a.sha256===r.added.sha256&&a.bytes===r.added.bytes)||JSON.stringify(manifest.pdrDiagnostics)!==JSON.stringify(r.diagnostics)||manifest.fullBuild!==r.diagnostics.replay.build)gaps.push('Diagnostic maintenance manifest binding mismatch');
    const addedRow=uploads.find(a=>basenameFromManifestPath(a.path)===r.added.name);
    if(addedRow){
      const staged=path.resolve(outputDir,stringValue(addedRow.path));
      try{const bytes=fs.readFileSync(staged);if(bytes.length!==r.added.bytes||createHash('sha256').update(bytes).digest('hex')!==r.added.sha256)gaps.push('Diagnostic maintenance staged log bytes mismatch');}catch{gaps.push('Diagnostic maintenance staged log unavailable');}
    }
    if(gaps.length)throw Error('Diagnostic maintenance rejected: '+gaps.join('; '));
    diagnosticMaintenanceReceipts=appendDiagnosticReceipt(Array.isArray(manifest.diagnosticMaintenanceReceipts)?manifest.diagnosticMaintenanceReceipts as DiagnosticMaintenanceReceipt[]:[],r);
  }
  let guideSyncReceipts:GuideSyncReceipt[]|undefined;
  if(config.guideSyncReceiptPath){
    const file=path.resolve(requireString(config,'guideSyncReceiptPath'));
    const receipt=JSON.parse(fs.readFileSync(file,'utf8')) as GuideSyncReceipt;
    const gaps=guideSyncGaps(receipt,path.dirname(file));
    if(receipt.bugCode.toUpperCase()!==bugCode.toUpperCase()||receipt.bugUrl!==(config.bugUrl||asRecord(manifest.ebug).bugUrl))gaps.push('Guide-sync ticket differs from local record');
    if(receipt.descriptionAfter!==manifest.description)gaps.push('Guide-sync Description differs from local record');
    const expected=[...receipt.before,receipt.addedGuide],uploads=(Array.isArray(manifest.uploadFiles)?manifest.uploadFiles:[]).map(asRecord);
    if(expected.length!==uploads.length||uploads.some((a,i)=>{const e=expected[i];return !e||e.name!==basenameFromManifestPath(a.path)||e.sha256!==a.sha256||e.bytes!==a.bytes;}))gaps.push('Guide-sync ordered inventory differs from local record');
    for(const a of uploads){
      const staged=path.resolve(outputDir,stringValue(a.path));
      try{const bytes=fs.readFileSync(staged);if(bytes.length!==a.bytes||createHash('sha256').update(bytes).digest('hex')!==a.sha256)gaps.push(`Guide-sync staged bytes differ: ${basenameFromManifestPath(a.path)}`);}
      catch{gaps.push(`Guide-sync staged file unavailable: ${basenameFromManifestPath(a.path)}`);}
    }
    if(gaps.length)throw Error(`Guide-sync receipt rejected: ${gaps.join('; ')}`);
    guideSyncReceipts=mergeGuideSyncHistory(Array.isArray(manifest.guideSyncReceipts)?manifest.guideSyncReceipts as GuideSyncReceipt[]:[],receipt);
  }
  const filingBindings=filingBindingGaps({...manifest,humanDelivery:manifest.humanDelivery?asRecord(manifest.humanDelivery):undefined},true);
  if(filingBindings.length)throw new Error(filingBindings.join('; '));
  if(manifest.filingPolicy==='review-v1'&&!config.publicationReceiptPath)throw new Error('New filing policy requires a publication receipt with linked readback');
  const previouslyRecorded=Boolean(asRecord(manifest.ebug).bugCode);
  const retainedQaPolicy=manifest.qaFilingPolicy==='rd-fields-unset-v1'
    || (previouslyRecorded && asRecord(manifest.publicationReceipt).qaFilingPolicy==='rd-fields-unset-v1');
  const initialFreshQa=retainedQaPolicy&&!previouslyRecorded;
  if(initialFreshQa&&!config.publicationReceiptPath)throw new Error('New QA filing requires initial Due Date and Priority(RD) readback');
  // Optional strict receipt preserves compatibility with historical/partial records.
  let publicationReceipt: PublicationReceipt | undefined;
  if (config.publicationReceiptPath) {
    const receiptPath = path.resolve(requireString(config, "publicationReceiptPath"));
    publicationReceipt = JSON.parse(fs.readFileSync(receiptPath, "utf8"));
    const receipt = publicationReceipt!;
    const gaps = publicationReceiptGaps(receipt, path.dirname(receiptPath), initialFreshQa?true:previouslyRecorded&&(retainedQaPolicy||receipt?.qaFilingPolicy==='rd-fields-unset-v1')?false:undefined,manifest.priorityRdRequired==='N/A');
    if(gaps.length)throw new Error(`Publication receipt rejected: ${gaps.join('; ')}`);
    if(manifest.source==='rd-pm'&&(retainedQaPolicy||receipt.qaFilingPolicy!==undefined))gaps.push('RD transfer cannot use the QA filing policy');
    if((initialFreshQa||receipt.qaFilingPolicy==='rd-fields-unset-v1')&&!previouslyRecorded&&([config.dueDate].some(v=>v!==undefined&&v!==null&&v!==''&&!(receipt.apiDueDate&&(v==='0001-01-01'||v==='0001-01-01T00:00:00')&&v===receipt.observed.fields.dueDate))||[config.priorityRD].some(v=>v!==undefined&&v!==null&&v!==''&&v!=='N/A')))gaps.push('New QA record requires blank Due Date and N/A Priority(RD)');
    if(manifest.filingPolicy==='review-v1'&&(receipt.filingPolicy!==manifest.filingPolicy||JSON.stringify(receipt.filingChecks)!==JSON.stringify(manifest.filingChecks)))gaps.push('Receipt filing checks differ from manifest');
    if (receipt.bugCode.toUpperCase() !== bugCode.toUpperCase() || receipt.bugUrl !== config.bugUrl) gaps.push("Receipt BugCode/URL differs from record");
    if (receipt.expected.title !== (config.shortDescription || manifest.shortDescription) || receipt.expected.description !== manifest.description) gaps.push("Receipt text differs from manifest");
    const uploads = (Array.isArray(manifest.uploadFiles) ? manifest.uploadFiles : []).map(asRecord);
    const names = uploads.map(a => basenameFromManifestPath(a.path));
    if (new Set(names.map(name=>name.toLowerCase())).size !== names.length || uploads.length !== receipt.expected.attachments.length || uploads.some((a,i) => !receipt.expected.attachments.some(e => e.name === names[i] && e.sha256.toLowerCase() === stringValue(a.sha256).toLowerCase() && e.bytes === a.bytes))) gaps.push("Receipt attachment inventory differs from manifest");
    if (gaps.length) throw new Error(`Publication receipt rejected: ${gaps.join("; ")}`);
  }
  const figma=asRecord(manifest.figmaComparison);
  if(figma.receipt){
    const r=figma.receipt as FigmaComparisonReceipt;
    const gaps=comparisonReceiptGaps(r,outputDir);
    gaps.push(...comparisonDuplicateGaps(r,outputDir,[...(Array.isArray(manifest.uploadFiles)?manifest.uploadFiles:[]),...(Array.isArray(manifest.embeddedAttachments)?manifest.embeddedAttachments:[])],manifest.humanDelivery as HumanDelivery|undefined));
    if(manifest.source==='rd-pm')gaps.push('RD original transfer cannot claim QA comparison');
    if(r.plan?.id!==(manifest.id||manifest.issueId)||r.plan?.fullBuild!==manifest.fullBuild)gaps.push('Comparison issue/build differs from manifest');
    if(!publicationReceipt)gaps.push('Figma comparison requires strict published byte readback');
    else {
      const delivered=publicationReceipt.expected.attachments;
      const uploads=(Array.isArray(manifest.uploadFiles)?manifest.uploadFiles:[]).map(asRecord);
      const direct=delivered.some(a=>a.sha256.toLowerCase()===r.image?.sha256?.toLowerCase()&&uploads.some(f=>sameComparisonPath(outputDir,f.path,r.image?.path)&&basenameFromManifestPath(f.path)===a.name));
      if(!direct){
        const h=manifest.humanDelivery as HumanDelivery|undefined;
        const contained=Array.isArray(h?.images)&&h.images.some(a=>a&&sameComparisonPath(outputDir,a.path,r.image?.path)&&a.sha256===r.image?.sha256)&&delivered.some(a=>a.name===basenameFromManifestPath(h.htmlPath)&&a.sha256.toLowerCase()===h.htmlSha256?.toLowerCase());
        if(!contained)gaps.push('Comparison PNG absent from published direct or verified HTML delivery');
        else {
          const rows=[...(Array.isArray(manifest.uploadFiles)?manifest.uploadFiles:[]),...(Array.isArray(manifest.embeddedAttachments)?manifest.embeddedAttachments:[])];
          gaps.push(...humanDeliveryGaps(h,outputDir,rows as Parameters<typeof humanDeliveryGaps>[2],typeof manifest.description==='string'?manifest.description:''));
        }
      }
    }
    if(gaps.length)throw Error('Figma publication rejected: '+gaps.join('; '));
  }
  const ebugTarget = ebugTargetFromInputs(config, manifest);
  if (publicationReceipt) {
    const expected = publicationReceipt.expected.fields;
    for (const key of ['product', 'templateId', 'version', 'buildNo']) {
      if (expected[key] !== ebugTarget[key]) throw new Error(`Publication receipt target differs: ${key}`);
    }
    if (ebugTarget.trCode && expected.trCode !== ebugTarget.trCode) throw new Error('Publication receipt TR differs from record');
    if (expected.severity !== config.severity || (expected.priority !== undefined && expected.priority !== (config.priorityRD || asRecord(manifest.ebug).priorityRD || (publicationReceipt.observed.fields.priority==='N/A'?'N/A':undefined)))) throw new Error('Publication receipt classification differs from record');
  }
  const featureName = inputValue(config, manifest, "featureName");
  const suppliedTitle = stringValue(config.shortDescription);
  if (suppliedTitle && config.shortDescriptionVerified !== true) throw new Error('Confirm remote title readback with shortDescriptionVerified: true before local synchronization');
  const shortDescription = suppliedTitle || stringValue(manifest.shortDescription);
  const shortDescriptionPrefix = validateSpecAgentTitle(shortDescription, { product: stringValue(ebugTarget.product), version: stringValue(ebugTarget.version), originPolicy: (config.originPolicy ?? manifest.originPolicy) as Parameters<typeof validateSpecAgentTitle>[1]['originPolicy'], source: stringValue(config.source) || stringValue(manifest.source) || undefined });
  const previousEbug = asRecord(manifest.ebug);
  if (stringValue(previousEbug.bugCode) && stringValue(previousEbug.bugCode).toUpperCase() !== bugCode.toUpperCase()) throw new Error("Existing record belongs to another BugCode; no files written");
  const bugUrl = stringValue(config.bugUrl) || stringValue(previousEbug.bugUrl);
  if (!bugUrl || new URL(bugUrl).protocol !== "https:") throw new Error("Actual HTTPS bugUrl required; no inferred legacy URL");
  const previousPublishVerification = Object.keys(asRecord(previousEbug.publishVerification)).length
    ? asRecord(previousEbug.publishVerification) : asRecord(previousEbug.verification);
  const publishVerificationInput = Object.keys(asRecord(config.publishVerification)).length
    ? asRecord(config.publishVerification) : asRecord(config.verification);
  const statusActionsVisible = stringArray(publishVerificationInput.statusActionsVisible ?? config.statusActionsVisible,
    stringArray(previousPublishVerification.statusActionsVisible, DEFAULT_STATUS_ACTIONS));
  const statusLog = stringValue(publishVerificationInput.statusLog) || stringValue(config.statusLog) || stringValue(previousPublishVerification.statusLog) || "Not observed";
  const workflowState = stringValue(publishVerificationInput.workflowState) || stringValue(config.workflowState) || stringValue(previousPublishVerification.workflowState) || "Not observed";
  const severity = requireString(config, "severity");
  const severityAssessment = config.severityAssessment ?? manifest.severityAssessment;
  const severityAssessmentGaps = severityGaps(severityAssessment, { product: stringValue(ebugTarget.product), templateId: stringValue(ebugTarget.templateId), severity });
  const previousRemoteSeverity = asRecord(previousEbug.remoteSeverityReadback);
  const remoteSeverity = Object.keys(asRecord(config.remoteSeverity)).length ? asRecord(config.remoteSeverity)
    : stringValue(previousRemoteSeverity.label) && stringValue(previousRemoteSeverity.label) !== severity ? { label: severity } : previousRemoteSeverity;
  const remoteSeverityHistory = Array.isArray(previousEbug.remoteSeverityHistory) ? [...previousEbug.remoteSeverityHistory] : [];
  if (Object.keys(previousRemoteSeverity).length && JSON.stringify(previousRemoteSeverity) !== JSON.stringify(remoteSeverity)) remoteSeverityHistory.push(previousRemoteSeverity);
  if (Object.keys(asRecord(config.remoteSeverity)).length && stringValue(remoteSeverity.label) !== severity) throw new Error("Observed remote severity label conflicts with supplied severity");
  const mapping = asRecord(asRecord(severityAssessment).remote);
  const severityMappingDiscrepancies = ["field", "value", "label", "templateId"]
    .filter(key => stringValue(remoteSeverity[key]) && remoteSeverity[key] !== mapping[key])
    .map(key => `Observed severity ${key} differs from approved mapping`);

  const ebug = {
    ...previousEbug,
    status: stringValue(config.status) || stringValue(previousEbug.status) || "created",
    bugCode: bugCode.toUpperCase(),
    bugUrl,
    publishedAt: stringValue(config.publishedAt) || stringValue(previousEbug.publishedAt) || "Not observed",
    publishedBy: stringValue(config.publishedBy) || stringValue(config.userName) || stringValue(previousEbug.publishedBy) || "Not observed",
    featureName,
    shortDescriptionPrefix,
    product: ebugTarget.product,
    productId: ebugTarget.productId,
    project: ebugTarget.project,
    templateId: ebugTarget.templateId,
    version: ebugTarget.version,
    buildNo: ebugTarget.buildNo,
    ...(ebugTarget.trCode ? {trCode:ebugTarget.trCode} : {}),
    releaseLabel: ebugTarget.releaseLabel,
    severity,
    severityAssessmentGaps,
    remoteSeverityReadback: remoteSeverity,
    remoteSeverityHistory,
    severityMappingDiscrepancies,
    ...(config.priorityRD!==undefined || previousEbug.priorityRD!==undefined || publicationReceipt?.expected.fields.priority!==undefined
      ? {priorityRD:stringValue(config.priorityRD) || stringValue(previousEbug.priorityRD) || publicationReceipt?.expected.fields.priority}
      : {}),
    ...(config.dueDate!==undefined || previousEbug.dueDate!==undefined ? {dueDate:config.dueDate ?? previousEbug.dueDate} : {}),
    publishVerification: {
      ...previousPublishVerification,
      ...publishVerificationInput,
      detailPageOpened: booleanValue(publishVerificationInput.detailPageOpened, previousPublishVerification.detailPageOpened === true),
      bugCodeVisible: booleanValue(publishVerificationInput.bugCodeVisible, previousPublishVerification.bugCodeVisible === true),
      statusActionsVisible,
      uploadFileSectionVisible: booleanValue(publishVerificationInput.uploadFileSectionVisible, previousPublishVerification.uploadFileSectionVisible === true),
      allExpectedAttachmentsVisible: booleanValue(publishVerificationInput.allExpectedAttachmentsVisible, previousPublishVerification.allExpectedAttachmentsVisible === true),
      statusLog,
      workflowState
    }
  };

  const draftPath = path.join(outputDir, "ebug-draft.md");
  if (suppliedTitle && fs.existsSync(draftPath)) {
    const draft = fs.readFileSync(draftPath, "utf8");
    const previousTitle = stringValue(manifest.shortDescription);
    if (previousTitle && draft.includes(previousTitle)) fs.writeFileSync(draftPath, draft.replace(previousTitle, shortDescription), "utf8");
  }
  // Re-evaluate declared diagnostics on every writeback; retain historical records
  // without introducing new collection or claiming previously unobserved success.
  const pdrDiagnosticGaps = ebugTarget.product==='PowerDirector' && manifest.source!=='rd-pm' && manifest.pdrDiagnostics
    ? diagnosticGaps(manifest.pdrDiagnostics as PdrDiagnostics,stringValue(manifest.fullBuild),[...(Array.isArray(manifest.uploadFiles)?manifest.uploadFiles:[]),...(Array.isArray(manifest.archivedAttachments)?manifest.archivedAttachments:[])].map(asRecord).map(a=>({path:stringValue(a.path),group:stringValue(a.group),...(a.archivedIn?{archivedIn:{path:stringValue(asRecord(a.archivedIn).path),member:stringValue(asRecord(a.archivedIn).member)}}:{})})),outputDir)
    : undefined;
  const policyRows=[...(Array.isArray(manifest.uploadFiles)?manifest.uploadFiles:[]),...(Array.isArray(manifest.archivedAttachments)?manifest.archivedAttachments:[]),...(Array.isArray(manifest.embeddedAttachments)?manifest.embeddedAttachments:[])];
  const policyGaps=attachmentPolicyGaps({attachmentPolicy:stringValue(manifest.attachmentPolicy)||stringValue(asRecord(manifest.humanDelivery).deliveryPolicy),source:stringValue(manifest.source),id:stringValue(manifest.id)||stringValue(manifest.issueId),fullBuild:stringValue(manifest.fullBuild),target:{product:stringValue(ebugTarget.product)},attachments:policyRows as Parameters<typeof attachmentPolicyGaps>[0]['attachments'],pdrDiagnostics:manifest.pdrDiagnostics as PdrDiagnostics|undefined},outputDir);
  const attachmentNames = uploadedAttachmentNames(manifest);
  const filingReceipt=publicationReceipt?appendFilingReceipt(path.join(outputDir,'publication-history.jsonl'),{
    draftVersion:stringValue(manifest.draftVersion)||createHash('sha256').update(stringValue(manifest.description)).digest('hex'),
    state:{bugCode,create:'succeeded',textFields:'verified',attachments:'verified',linkedBugs:publicationReceipt.observed.linkedEbugs??null,complete:false},
    attachments:(Array.isArray(manifest.uploadFiles)?manifest.uploadFiles:[]).map(asRecord).map(a=>stringValue(a.path)),
    observationRefs:publicationReceipt.observed.receiptRefs
  },outputDir):undefined;
  const updatedManifest = { ...manifest, ...(retainedQaPolicy||publicationReceipt?.qaFilingPolicy==='rd-fields-unset-v1'?{qaFilingPolicy:'rd-fields-unset-v1'}:{}), ...(config.originPolicy?{originPolicy:config.originPolicy}:{}), ...(filingReceipt?{currentPublication:filingReceipt}:{}), ...(manifest.attachmentPolicy==='rd-evidence-v1'||asRecord(manifest.humanDelivery).deliveryPolicy==='rd-evidence-v1'?{attachmentPolicyGaps:policyGaps}:{}), ...(diagnosticMaintenanceReceipts?{diagnosticMaintenanceReceipts}:{}), ...(pdrDiagnosticGaps?{pdrDiagnosticGaps}:{}), ebugTarget, featureName, shortDescription, shortDescriptionPrefix, ...(severityAssessment ? { severityAssessment } : {}), ...(publicationReceipt ? { publicationReceipt } : {}), ...(guideSyncReceipts?{guideSyncReceipts}:{}), severityAssessmentGaps, ebug: { ...ebug, shortDescription } };
  fs.writeFileSync(manifestPath, `${JSON.stringify(updatedManifest, null, 2)}\n`, "utf8");
  fs.writeFileSync(
    path.join(outputDir, "published-ebug.md"),
    buildPublishedMarkdown(updatedManifest, ebug, attachmentNames),
    "utf8"
  );

  process.stdout.write(`${JSON.stringify({ outputDir, ebug, attachmentNames }, null, 2)}\n`);
}

try {
  main();
} catch (error) {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.stderr.write(`${usage()}\n`);
  process.exit(1);
}
