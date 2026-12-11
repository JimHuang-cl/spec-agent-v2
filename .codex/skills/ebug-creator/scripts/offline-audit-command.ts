import {verifyAcceptanceCompletion} from './acceptance-completion.ts';
import fs from 'node:fs';
import path from 'node:path';
import {randomUUID} from 'node:crypto';
import {performance} from 'node:perf_hooks';
import {RunFiles} from './run-files.ts';
import type {Batch} from './batch.ts';
import type {AuditIdentity,auditOfflineReview} from './offline-review-audit.ts';
export type AuditCommandConfig={batchPath:string;reviewPath:string;expectedAttachments?:AuditIdentity[];outputDir?:string;writebackManifest?:string};
/** Local acceptance metadata only; preserves remote receipts, attachments and Description. */
export function executeOfflineAudit(configFile:string,audit:typeof auditOfflineReview){
 const start=performance.now(),io=new RunFiles(),file=path.resolve(configFile),base=path.dirname(file),c=JSON.parse(io.read(file).toString('utf8')) as AuditCommandConfig;
 const batchFile=path.resolve(base,c.batchPath),reviewFile=path.resolve(base,c.reviewPath),batch=JSON.parse(io.read(batchFile).toString('utf8')) as Batch;
 const result=audit(batch,path.dirname(batchFile),reviewFile,c.expectedAttachments,io);
 const evidenceGaps=result.issues.flatMap(i=>i.diagnosticGaps.map(g=>i.issue+': '+g));const writebackGaps:string[]=[];
 let manifest:Record<string,unknown>|undefined,manifestFile:string|undefined;
 if(c.writebackManifest){
  manifestFile=path.resolve(base,c.writebackManifest);manifest=JSON.parse(io.read(manifestFile).toString('utf8'));
  if(manifest!.offlineReviewAcceptanceHistory!==undefined&&!Array.isArray(manifest!.offlineReviewAcceptanceHistory))writebackGaps.push('Invalid existing acceptance history');
  const issue=batch.issues[0],m=manifest!,ebug=m.ebug as Record<string,unknown>|undefined;
  if(batch.issues.length!==1||issue.disposition!=='known'||issue.knownBugCode!==ebug?.bugCode||m.description!==issue.description||m.shortDescription!==issue.title||path.resolve(String(m.reviewPath))!==reviewFile)writebackGaps.push('Local manifest does not match known issue/text/latest review');
  const uploads=Array.isArray(m.uploadFiles)?m.uploadFiles as {path:string;bytes:number;sha256:string}[]:[];
  if(uploads.length!==result.identities.length||new Set(uploads.map(a=>path.basename(a.path).toLowerCase())).size!==uploads.length||uploads.some(a=>!result.identities.some(i=>i.name===path.basename(a.path)&&i.bytes===a.bytes&&i.sha256===a.sha256)))writebackGaps.push('Local manifest upload identities differ from audited payloads');
  if(JSON.stringify(m.pdrDiagnostics)!==JSON.stringify(issue.pdrDiagnostics)||m.fullBuild!==issue.fullBuild)writebackGaps.push('Local diagnostic metadata/full build differs');
 }
 const status=result.gaps.length||writebackGaps.length?'failed':evidenceGaps.length?'evidence-gaps':'passed';
 const output=path.resolve(base,c.outputDir??`${path.parse(file).name}.audit-${Date.now()}-${randomUUID().slice(0,8)}`),jsonFile=path.join(output,'acceptance.json'),mdFile=path.join(output,'acceptance.md');
 if(output===path.resolve(reviewFile.replace(/\.html?$/i,'')+'.assets')||output.startsWith(path.resolve(reviewFile.replace(/\.html?$/i,'')+'.assets')+path.sep))throw Error('Reports must not modify review assets');
 // Resolve existing ancestors so junctions/symlinks cannot place reports in assets.
 const physical=(target:string):string=>{let ancestor=target;const tail:string[]=[];while(!fs.existsSync(ancestor)){tail.unshift(path.basename(ancestor));const parent=path.dirname(ancestor);if(parent===ancestor)throw Error('No existing output ancestor');ancestor=parent;}const resolved=path.resolve(fs.realpathSync(ancestor),...tail);return process.platform==='win32'?resolved.toLowerCase():resolved;};
 const physicalAssets=physical(path.resolve(reviewFile.replace(/\.html?$/i,'')+'.assets')),physicalOutput=physical(output);
 if(physicalOutput===physicalAssets||physicalOutput.startsWith(physicalAssets+path.sep))throw Error('Reports must not modify review assets through links');
 if(fs.existsSync(jsonFile)||fs.existsSync(mdFile)||fs.existsSync(path.join(output,'completion-verification.json')))throw Error('Acceptance output exists; choose a new outputDir');
 if(manifestFile&&[jsonFile,mdFile].includes(manifestFile))throw Error('Report cannot overwrite local manifest');
 io.verifyStable();fs.mkdirSync(output,{recursive:true});
 const auditMs=performance.now()-start;
 const record={...result,status,evidenceGaps,writebackGaps,configPath:file,batchPath:batchFile,reviewPath:reviewFile,metrics:{...io.metrics},auditMs,timing:{auditMs,throughWritebackMs:null as number|null,scope:"excludes Node/tsx startup and final report serialization/readback"},localWriteback:manifestFile&&status==='passed'?'eligible':'not performed',reportPath:jsonFile,browserVisualAcceptance:'pending'};
 const summary={status,issues:result.issues.length,delivered:result.issues.reduce((n,i)=>n+i.delivered,0),payloads:result.issues.reduce((n,i)=>n+i.payloads,0),integrityGaps:result.gaps.length,evidenceGaps:evidenceGaps.length,writebackGaps:writebackGaps.length,reportPath:jsonFile,localWriteback:'not performed',timing:record.timing,browserVisualAcceptance:'pending',remoteMutation:false};
 // Immutable report destination; no report/history overwrite on repeated invocations.
 fs.writeFileSync(jsonFile,JSON.stringify(record,null,2)+'\n',{flag:'wx'});
 const markdown=()=>`# Offline review acceptance\n\nStatus: ${record.status}\n\nDelivered payloads: ${summary.payloads}/${summary.delivered}. Integrity gaps: ${summary.integrityGaps}; diagnostic evidence gaps: ${summary.evidenceGaps}; local binding gaps: ${summary.writebackGaps}.\n\n${JSON.stringify({gaps:result.gaps,evidenceGaps,writebackGaps,checks:result.issues,integrity:result.integrity,metrics:record.metrics,timing:record.timing},null,2)}\n\nLocal acceptance writeback: ${record.localWriteback}.\n\nBrowser visual acceptance: pending. No remote access/mutation or fresh remote observations.\n`;
 fs.writeFileSync(mdFile,markdown(),{flag:'wx'});
 try{io.verifyStable();}catch(error){
  record.status='failed';record.localWriteback='not performed';record.writebackGaps.push('Read set invalidated before completion: '+String(error));summary.status='failed';summary.writebackGaps=record.writebackGaps.length;record.metrics={...io.metrics};fs.writeFileSync(jsonFile,JSON.stringify(record,null,2)+'\n');fs.writeFileSync(mdFile,markdown());return {summary,record};
 }
 record.metrics={...io.metrics};
 if(manifest&&manifestFile&&status==='passed'){
  const history=Array.isArray(manifest.offlineReviewAcceptanceHistory)?manifest.offlineReviewAcceptanceHistory:[];
  const updated={...manifest,offlineReviewAcceptanceHistory:[...history,{date:new Date().toISOString(),status:'passed',record:jsonFile,reviewPath:reviewFile,batchDigest:result.batchDigest,browserVisualAcceptance:'pending',remoteMutation:false}],latestOfflineReviewAcceptance:jsonFile};
  const temp=manifestFile+'.audit-'+randomUUID()+'.tmp';fs.writeFileSync(temp,JSON.stringify(updated,null,2)+'\n',{flag:'wx'});fs.renameSync(temp,manifestFile);
  // Report metadata truthfully records completed bookkeeping only after the write.
  record.localWriteback='completed';summary.localWriteback='completed';fs.writeFileSync(jsonFile,JSON.stringify(record,null,2)+'\n');fs.writeFileSync(mdFile,markdown());
 }
 if(record.localWriteback!=='completed'){fs.writeFileSync(jsonFile,JSON.stringify(record,null,2)+'\n');fs.writeFileSync(mdFile,markdown());}
 record.timing.throughWritebackMs=performance.now()-start;
 fs.writeFileSync(jsonFile,JSON.stringify(record,null,2)+'\n');fs.writeFileSync(mdFile,markdown());
 try{
 const savedRecord=JSON.parse(fs.readFileSync(jsonFile,'utf8')) as typeof record;
 if(JSON.stringify(savedRecord)!==JSON.stringify(record))throw Error('Saved full report differs from completed record');
 if(fs.readFileSync(mdFile,'utf8')!==markdown())throw Error('Saved Markdown report differs from completed record');
 const savedManifest=manifestFile?JSON.parse(fs.readFileSync(manifestFile,'utf8')) as Record<string,unknown>:undefined;
 const completion=verifyAcceptanceCompletion(summary,savedRecord,manifest,savedManifest);
 fs.writeFileSync(path.join(output,'completion-verification.json'),JSON.stringify(completion,null,2)+'\n',{flag:'wx'});
 }catch(error){
 record.status='failed';summary.status='failed';record.writebackGaps.push('Completion readback failed: '+String(error));summary.writebackGaps=record.writebackGaps.length;
 if(record.localWriteback==='completed'){record.localWriteback='written; verification failed';summary.localWriteback=record.localWriteback;}
 fs.writeFileSync(jsonFile,JSON.stringify(record,null,2)+'\n');fs.writeFileSync(mdFile,markdown());
 // Preserve the observed manifest; never roll back concurrent or uncertain local changes.
 }
 return {summary,record};
}
export async function runOfflineAuditCommand(args:string[],audit:typeof auditOfflineReview){
 const config=args.find(a=>!a.startsWith('--'));if(!config)throw Error('Usage: offline-review-audit.ts config.json [--verbose]');if(args.some(a=>a.startsWith('--')&&a!=='--verbose'))throw Error('Unknown option');
 const {summary,record}=executeOfflineAudit(config,audit);console.log(JSON.stringify(args.includes('--verbose')?record:summary,null,2));if(summary.status!=='passed')process.exitCode=summary.status==='evidence-gaps'?2:1;
}
