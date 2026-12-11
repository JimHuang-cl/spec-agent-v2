import {RunFiles} from './run-files.ts';
import path from 'node:path';
import {createHash} from 'node:crypto';
export type ApiCreateProof={journalPath:string;requestDigest:string};
const need=(v:unknown,m:string)=>{if(!v)throw Error(m);};
/** Local consistency proof, not an authentication or authorization mechanism. */
export function readApiCreateProof(proof:ApiCreateProof,base:string,bugCode:string,initial=false,io=new RunFiles()){
 need(proof&&typeof proof.journalPath==='string'&&/^[a-f0-9]{64}$/.test(proof.requestDigest),'Invalid API create proof');
 const bytes=io.read(path.resolve(base,proof.journalPath));need(bytes.length>0&&bytes.length<=1048576,'Invalid create journal');
 const rows=bytes.toString('utf8').trim().split('\n').map(s=>JSON.parse(s)),r=rows[0];
 need(r?.event==='create-intent'&&r.method==='if3-api'&&r.requestDigest===proof.requestDigest&&r.endpoint==='/api/TSR/Ebug/Create','Create intent proof mismatch');
 const hash=createHash('sha256').update(JSON.stringify({endpoint:r.endpoint,body:r.body,metadata:r.metadata,contentDigest:r.contentDigest,issueId:r.issueId})).digest('hex');
 need(hash===r.requestDigest&&rows.every(x=>x.requestDigest===r.requestDigest&&x.issueId===r.issueId&&x.batchId===r.batchId&&x.contentDigest===r.contentDigest&&x.method==='if3-api'),'Create journal digest/scope mismatch');
 const created=rows.filter(x=>x.event==='created');need(created.length===1&&created[0].bugCode===bugCode&&created[0].bugUrl==='https://ecl.cyberlink.com/IF3/ebug/BPM/FormView/'+bugCode&&!rows.some(x=>x.event==='uncertain-create'),'Confirmed matching creation required');
 if(initial)need(rows.every(x=>['create-intent','created','attachments-pending','readback-pending'].includes(x.event)),'Initial inventory proof cannot follow upload or delivery attempts');
 io.verifyStable();return r;
}
export function acceptedOmittedDueDate(value:unknown){return value==='0001-01-01'||value==='0001-01-01T00:00:00';}
export function omittedDueDateProof(proof:ApiCreateProof,base:string,bugCode:string,io=new RunFiles()){
 const r=readApiCreateProof(proof,base,bugCode,false,io);need(r.metadata?.dueDate?.kind==='omitted'&&r.body&&r.body.BugSource==='QA'&&!Object.hasOwn(r.body,'DueDate'),'QA DueDate must actually be omitted');return r;
}
