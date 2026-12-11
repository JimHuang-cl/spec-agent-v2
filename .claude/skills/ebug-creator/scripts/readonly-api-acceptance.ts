import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import type {ApiConfig} from './readonly-api.ts';
const sha=(b:Buffer)=>createHash('sha256').update(b).digest('hex');
function need(v:unknown,message:string):asserts v{if(!v)throw Error(message);}
const same=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b);
export type LocalAuditChange={bugCode:string;manifestDir:string;before:Record<string,any>;after:Record<string,any>;receiptPath:string};
/** Offline completion check only: no network, authorization or canonical writes. */
export function verifyReadonlyApiAcceptance(config:ApiConfig,reportPath:string,summaryPath:string,changes:LocalAuditChange[]=[],expectedLabels:Record<string,Record<string,string[]>>={}){
 const reportBytes=fs.readFileSync(reportPath),r=JSON.parse(reportBytes.toString('utf8')),s=JSON.parse(fs.readFileSync(summaryPath,'utf8'));
 need(r.status==='passed'&&s.status==='passed'&&r.remoteMutation===false&&s.remoteMutation===false&&r.browserVisualAcceptance==='pending'&&s.browserVisualAcceptance==='pending','Read-only completion state is not passed/pending/non-mutating');
 need(Array.isArray(r.gaps)&&!r.gaps.length&&same(r.gaps,s.gaps)&&Array.isArray(r.forms)&&config.bugCodes?.length&&same(r.forms.map((f:any)=>f.bugCode),config.bugCodes),'Incomplete or mismatched readback scope');
 need(config.expected?.length===config.bugCodes.length&&new Set(config.expected.map(e=>e.bugCode)).size===config.bugCodes.length,'Complete independent expected scope required');
 const time=(v:unknown)=>typeof v==='string'&&/(?:Z|[+-]\d{2}:\d{2})$/.test(v)&&Number.isFinite(Date.parse(v));need(time(r.startedAt)&&time(r.finishedAt)&&Date.parse(r.startedAt)<=Date.parse(r.finishedAt),'Invalid readback timing');
 const count=r.forms.reduce((n:number,f:any)=>n+f.attachments.length,0);
 need(s.forms===r.forms.length&&s.downloads===count&&s.independentlyMatchedDownloads===count&&s.independentExpected==='provided'&&r.independentExpected==='provided'&&r.search.complete===true&&s.searchComplete===r.search.complete&&s.candidates===r.search.candidates.length&&path.resolve(s.reportPath)===path.resolve(reportPath),'Summary/full report counts or identity differ');
 for(const f of r.forms){const ex=config.expected.find(e=>e.bugCode===f.bugCode)!;need(ex&&Array.isArray(f.gaps)&&!f.gaps.length&&ex.fields&&typeof ex.fields.ShortDescription==='string'&&typeof ex.fields.DescribeIssue==='string','Exact approved title/body expected');
  for(const [key,value] of Object.entries(ex.fields))need(same(f.data[key],value),'Form field differs: '+key);
  const inventory=f.data.UploadFiles===null?[]:f.data.UploadFiles;
  need(Array.isArray(inventory)&&same(inventory.map((a:any)=>a.displayName),f.attachments.map((a:any)=>a.name))&&f.attachments.length===ex.attachments.length&&new Set(f.attachments.map((a:any)=>a.name.toLowerCase())).size===f.attachments.length,'Current inventory or independent scope differs');
  for(const [index,a] of f.attachments.entries()){const current=inventory[index];let key=current.objectKey;if(current.fileURL!==undefined){const url=new URL(current.fileURL,'https://ecl.cyberlink.com');need(url.origin==='https://ecl.cyberlink.com'&&!url.username&&!url.password&&url.pathname==='/IF3/Data/Download'&&!url.hash&&url.searchParams.getAll('o').length===1,'Invalid current attachment URL');const urlKey=url.searchParams.get('o');need(!key||key===urlKey,'Current attachment keys differ');key??=urlKey;}need(typeof a.objectKey==='string'&&a.objectKey.startsWith('iForm/')&&(!key||key===a.objectKey),'Current/download attachment identity differs');const expected=ex.attachments.find(e=>e.name===a.name),bytes=fs.readFileSync(a.path);need(time(a.downloadedAt)&&Date.parse(a.downloadedAt)>=Date.parse(r.startedAt)&&Date.parse(a.downloadedAt)<=Date.parse(r.finishedAt),'Download outside recorded API interval');need(expected&&a.independentlyMatched===true&&bytes.length===a.bytes&&a.bytes===expected.bytes&&sha(bytes)===a.sha256&&a.sha256===expected.sha256,'Saved downloaded bytes differ: '+a.name);}
  for(const [key,mapping] of Object.entries(f.mapping) as [string,any][]){const values=Array.isArray(f.data[key])?f.data[key]:[f.data[key]];need(same(mapping.raw,f.data[key])&&same(mapping.items.map((i:any)=>i.value),values),'Mapping/raw form values differ: '+key);}
  for(const [key,labels] of Object.entries(expectedLabels[f.bugCode]??{}))need(same(f.mapping[key]?.items.map((i:any)=>i.name),labels),'Mapped labels differ: '+key);
 }
 need(new Set(changes.map(c=>c.bugCode)).size===changes.length,'Duplicate local writeback scope');
 for(const c of changes){const f=r.forms.find((f:any)=>f.bugCode===c.bugCode),ex=config.expected.find(e=>e.bugCode===c.bugCode);need(f&&ex&&c.before.ebug?.bugCode===c.bugCode&&c.before.shortDescription===ex.fields?.ShortDescription&&c.before.description===ex.fields?.DescribeIssue,'Local manifest is not bound to approved ticket/text');
  for(const key of new Set([...Object.keys(c.before),...Object.keys(c.after)]))if(!['attachmentAuditHistory','latestAttachmentAudit'].includes(key))need(same(c.before[key],c.after[key]),'Unexpected local writeback field: '+key);
  need(c.before.attachmentAuditHistory===undefined||Array.isArray(c.before.attachmentAuditHistory),'Invalid existing attachment audit history');const old=c.before.attachmentAuditHistory??[],history=c.after.attachmentAuditHistory;
  need(Array.isArray(history)&&history.length===old.length+1&&same(history.slice(0,-1),old)&&typeof c.after.latestAttachmentAudit==='string'&&path.resolve(c.after.latestAttachmentAudit)===path.resolve(c.receiptPath),'Writeback must append exactly one history row and latest pointer');
  const row=history[history.length-1];need(same(JSON.parse(fs.readFileSync(c.receiptPath,'utf8').replace(/^\uFEFF/,'')),row),'Saved receipt differs from appended history');need(row?.status==='passed'&&row.bugCode===c.bugCode&&path.resolve(row.reportPath??'')===path.resolve(reportPath)&&row.reportSha256===sha(reportBytes)&&row.currentAttachments===f.attachments.length&&row.freshDownloaded===f.attachments.length&&row.allAttachmentBytesVerified===true&&row.remoteMutation===false&&row.browserVisualAcceptance==='pending','Appended history does not bind completed report/bytes');
  need(Array.isArray(c.before.uploadFiles)&&new Set(c.before.uploadFiles.map((a:any)=>path.basename(a.path).toLowerCase())).size===c.before.uploadFiles.length&&c.before.uploadFiles.length===ex.attachments.length,'Local approved upload scope differs');
  for(const file of c.before.uploadFiles){const expected=ex.attachments.find(e=>e.name===path.basename(file.path)),bytes=fs.readFileSync(path.resolve(c.manifestDir,file.path));need(expected&&bytes.length===expected.bytes&&sha(bytes)===expected.sha256&&file.bytes===expected.bytes&&file.sha256===expected.sha256,'Independent local source changed');}
 }
 return {status:'passed',forms:r.forms.length,downloads:count,summaryMatchesFullReport:true,savedBytesRehashed:true,localWritebackVerified:changes.length,browserVisualAcceptance:'pending',remoteMutation:false};
}
