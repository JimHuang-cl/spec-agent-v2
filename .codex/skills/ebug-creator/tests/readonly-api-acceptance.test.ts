import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {createHash} from 'node:crypto';
import {runReadonlyApi,type ApiConfig,type ApiRuntime} from '../scripts/readonly-api.ts';
import {verifyReadonlyApiAcceptance,type LocalAuditChange} from '../scripts/readonly-api-acceptance.ts';
const hash=(b:Buffer)=>createHash('sha256').update(b).digest('hex');
async function fixture(t:test.TestContext){
 const base=fs.mkdtempSync(path.join(os.tmpdir(),'ebug-api-accept-'));t.after(()=>fs.rmSync(base,{recursive:true,force:true}));const sample=JSON.parse(fs.readFileSync(new URL('../examples/readonly-api-live-acceptance.sample.json',import.meta.url),'utf8'));assert.equal(sample.remoteMutation,false);assert.equal(sample.browserVisualAcceptance,'pending');const codes=sample.cases.map((c:{bugCode:string})=>c.bugCode) as string[],counts=sample.cases.map((c:{syntheticExpectedCount:number})=>c.syntheticExpectedCount) as number[];const data=new Map<string,Buffer>();
 const config:ApiConfig={outputDir:'report',bugCodes:codes,expected:codes.map((bugCode,j)=>({bugCode,fields:{ShortDescription:'SYNTHETIC '+bugCode,DescribeIssue:'SYNTHETIC exact\nbody'},attachments:Array.from({length:counts[j]},(_,i)=>{const bytes=Buffer.from('SYNTHETIC '+bugCode+' fixture '+i),key='iForm/'+bugCode+'/'+i;data.set(key,bytes);return {name:'fixture-'+i+'.bin',bytes:bytes.length,sha256:hash(bytes)};})}))};
 const response=(v:unknown)=>new Response(JSON.stringify(v),{headers:{'content-type':'application/json'}});
 const runtime:ApiRuntime={now:()=>new Date().toISOString(),sleep:async()=>{},fetch:async(input)=>{const url=new URL(String(input));if(url.pathname.endsWith('TSR.EbugLogAndData'))return response({results:codes.map((FormCode,j)=>({FormCode,DataJSON:JSON.stringify({...config.expected![j].fields,IF3TemplateID:42,Severity:3,UploadFiles:config.expected![j].attachments.map((a,i)=>({displayName:a.name,fileID:i+1,objectKey:'iForm/'+FormCode+'/'+i}))})}))});if(url.pathname.endsWith('TemplateService.TemplateData'))return response({results:[{FormCode:'OTID42',DataJSON:JSON.stringify({template:JSON.stringify([{IsValid:1,Fields:[{FieldCode:'Severity',FieldName:'Severity',Style:'select',Items:[{ItemValue:3,ItemName:'3 Normal'}]}]}])})}]});if(url.pathname.includes('/Attachments/Code/'))return response({status:'success',data:[{fileID:999,objectKey:'iForm/removed'}]});const bytes=data.get(url.searchParams.get('o')!);assert.ok(bytes);return new Response(new Uint8Array(bytes),{headers:{'content-type':'application/octet-stream'}});}};
 const result=await runReadonlyApi(config,base,'SYNTHETIC_SECURE_TOKEN',runtime),reportPath=result.summary.reportPath,summaryPath=path.join(base,'report/summary.json');const changes:LocalAuditChange[]=codes.map((bugCode,j)=>{const dir=path.join(base,'source-'+j);fs.mkdirSync(dir);const uploadFiles=config.expected![j].attachments.map((a,i)=>{fs.writeFileSync(path.join(dir,a.name),data.get('iForm/'+bugCode+'/'+i)!);return {path:a.name,bytes:a.bytes,sha256:a.sha256};});const before={ebug:{bugCode,fixVerifications:[{keep:true}]},shortDescription:config.expected![j].fields!.ShortDescription,description:config.expected![j].fields!.DescribeIssue,uploadFiles,attachmentAuditHistory:[{id:'historical'}]},after=structuredClone(before) as Record<string,any>,receiptPath=path.join(base,'receipt-'+j+'.json');after.attachmentAuditHistory.push({at:result.report.finishedAt,bugCode,status:'passed',reportPath,reportSha256:hash(fs.readFileSync(reportPath)),currentAttachments:counts[j],freshDownloaded:counts[j],allAttachmentBytesVerified:true,remoteMutation:false,browserVisualAcceptance:'pending'});after.latestAttachmentAudit=receiptPath;fs.writeFileSync(receiptPath,JSON.stringify(after.attachmentAuditHistory.at(-1)));return {bugCode,manifestDir:dir,before,after,receiptPath};});return {base,config,reportPath,summaryPath,changes,result};
}
test('two-ticket 10+12 rehearsal validates all bytes, text, labels and append-only histories',async t=>{
 const f=await fixture(t),r=verifyReadonlyApiAcceptance(f.config,f.reportPath,f.summaryPath,f.changes,{'VDE261021P0057':{Severity:['3 Normal']}});assert.equal(r.downloads,22);assert.equal(r.localWritebackVerified,2);assert.equal(r.remoteMutation,false);assert.equal(r.browserVisualAcceptance,'pending');const alternate=structuredClone(f.changes);alternate[0].receiptPath=alternate[0].receiptPath.replaceAll('\\','/');assert.equal(verifyReadonlyApiAcceptance(f.config,f.reportPath,f.summaryPath,alternate).localWritebackVerified,2);
});
test('source/report/download tampering and incomplete independent scope cannot pass',async t=>{
 const f=await fixture(t),incomplete=structuredClone(f.config);incomplete.expected!.pop();assert.throws(()=>verifyReadonlyApiAcceptance(incomplete,f.reportPath,f.summaryPath),/independent expected scope/);
 fs.writeFileSync(f.result.report.forms[0].attachments[0].path,'changed');assert.throws(()=>verifyReadonlyApiAcceptance(f.config,f.reportPath,f.summaryPath),/downloaded bytes differ/);
});
test('only one history row/latest pointer may change; old data and old history stay exact',async t=>{
 const f=await fixture(t),changes=structuredClone(f.changes);changes[0].after.description='rewritten';assert.throws(()=>verifyReadonlyApiAcceptance(f.config,f.reportPath,f.summaryPath,changes),/Unexpected local writeback field/);changes[0]=structuredClone(f.changes[0]);changes[0].after.attachmentAuditHistory[0]={id:'rewritten'};assert.throws(()=>verifyReadonlyApiAcceptance(f.config,f.reportPath,f.summaryPath,changes),/append exactly/);changes[0]=structuredClone(f.changes[0]);changes[0].after.attachmentAuditHistory.at(-1).reportSha256='0'.repeat(64);assert.throws(()=>verifyReadonlyApiAcceptance(f.config,f.reportPath,f.summaryPath,changes),/Saved receipt|Appended history/);
});
test('summary mismatch and wrong expected labels remain explicit failures',async t=>{
 const f=await fixture(t);assert.throws(()=>verifyReadonlyApiAcceptance(f.config,f.reportPath,f.summaryPath,[],{'VDE261021P0057':{Severity:['2 Major']}}),/Mapped labels differ/);const s=JSON.parse(fs.readFileSync(f.summaryPath,'utf8'));s.independentlyMatchedDownloads=21;fs.writeFileSync(f.summaryPath,JSON.stringify(s));assert.throws(()=>verifyReadonlyApiAcceptance(f.config,f.reportPath,f.summaryPath),/Summary\/full/);
});

test('current source identity changes and prior manifest fields cannot inherit a successful remote report',async t=>{
 const f=await fixture(t);fs.writeFileSync(path.join(f.changes[0].manifestDir,f.changes[0].before.uploadFiles[0].path),'changed source');assert.throws(()=>verifyReadonlyApiAcceptance(f.config,f.reportPath,f.summaryPath,f.changes),/Independent local source changed/);
});


test('offline acceptance rejects incomplete search and false independent-report state',async t=>{
 const f=await fixture(t),r=JSON.parse(fs.readFileSync(f.reportPath,'utf8')),s=JSON.parse(fs.readFileSync(f.summaryPath,'utf8'));
 r.search.complete=false;s.searchComplete=false;fs.writeFileSync(f.reportPath,JSON.stringify(r));fs.writeFileSync(f.summaryPath,JSON.stringify(s));assert.throws(()=>verifyReadonlyApiAcceptance(f.config,f.reportPath,f.summaryPath),/Summary/);
 r.search.complete=true;s.searchComplete=true;r.independentExpected='not provided';fs.writeFileSync(f.reportPath,JSON.stringify(r));fs.writeFileSync(f.summaryPath,JSON.stringify(s));assert.throws(()=>verifyReadonlyApiAcceptance(f.config,f.reportPath,f.summaryPath),/Summary/);
});
test('current attachment identity and enum raw values must bind downloaded report',async t=>{
 const f=await fixture(t),r=JSON.parse(fs.readFileSync(f.reportPath,'utf8'));r.forms[0].data.UploadFiles[0].objectKey='iForm/another-object';fs.writeFileSync(f.reportPath,JSON.stringify(r));assert.throws(()=>verifyReadonlyApiAcceptance(f.config,f.reportPath,f.summaryPath),/attachment identity/);
 r.forms[0].data.UploadFiles[0].objectKey=r.forms[0].attachments[0].objectKey;r.forms[0].mapping.Severity.raw=2;fs.writeFileSync(f.reportPath,JSON.stringify(r));assert.throws(()=>verifyReadonlyApiAcceptance(f.config,f.reportPath,f.summaryPath),/Mapping\/raw/);
});

test('missing or changed saved receipt cannot certify append-only writeback',async t=>{
 const f=await fixture(t);fs.writeFileSync(f.changes[0].receiptPath,'{}');assert.throws(()=>verifyReadonlyApiAcceptance(f.config,f.reportPath,f.summaryPath,f.changes),/Saved receipt/);fs.unlinkSync(f.changes[0].receiptPath);assert.throws(()=>verifyReadonlyApiAcceptance(f.config,f.reportPath,f.summaryPath,f.changes),/ENOENT/);
});
