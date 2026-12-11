import fs from 'node:fs';import path from 'node:path';import {pathToFileURL} from 'node:url';
export type ProgressEvent={sequence:number;issueId:string;reviewVersion:string;contentDigest:string;kind:'reviewed'|'approved'|'uploaded'|'created'|'verified'|'held'|'download-verified'|'cleanup-pending'|'cleanup-complete';receiptRef:string;bugCode?:string;reason?:string};
export function appendWorkflowCompletion(events:ProgressEvent[],completion:{status:string;issueId:string;reviewVersion:string;contentDigest:string;bugCode:string;textFields:string;attachments:string},receiptRef:string):ProgressEvent[]{
 if(completion.status!=='complete'||completion.textFields!=='verified'||completion.attachments!=='verified'||!completion.bugCode||!receiptRef.trim())throw Error('A standard completed readback receipt is required');
 const old=currentStatus(events)[completion.issueId];if(old?.bugCode&&old.bugCode!==completion.bugCode)throw Error('Conflicting BugCode');
 if(old?.latestReceipt===receiptRef&&old.contentDigest===completion.contentDigest&&old.stage==='verified')return structuredClone(events);
 const rows=structuredClone(events),base={issueId:completion.issueId,reviewVersion:completion.reviewVersion,contentDigest:completion.contentDigest,bugCode:completion.bugCode,receiptRef};
 // This confirms the already observed BugCode from a checked receipt, never a new Create operation.
 rows.push({...base,sequence:(rows.at(-1)?.sequence??0)+1,kind:'created'});rows.push({...base,sequence:rows.at(-1)!.sequence+1,kind:'verified'});currentStatus(rows);return rows;
}
/** Rebuild one current index from immutable ordered events; never rewrite approved content/AI MD. */
export function currentStatus(events:ProgressEvent[]){
 const result:Record<string,{issueId:string;reviewVersion:string;contentDigest:string;bugCode:string|null;stage:string;reason:string|null;latestReceipt:string;historyRefs:string[]}>={};
 for(const [n,e] of events.entries()){
  if(!['reviewed','approved','uploaded','created','verified','held','download-verified','cleanup-pending','cleanup-complete'].includes(e.kind)||!Number.isSafeInteger(e.sequence)||e.sequence<1||(n>0&&e.sequence<=events[n-1].sequence)||!e.issueId?.trim()||!e.reviewVersion?.trim()||!/^[a-f0-9]{64}$/.test(e.contentDigest)||!e.receiptRef?.trim())throw Error('Invalid/unordered progress event');
  const old=result[e.issueId];if(old?.bugCode&&e.bugCode&&old.bugCode!==e.bugCode)throw Error('Conflicting BugCode');
  const code=e.bugCode??old?.bugCode??null,same=old?.contentDigest===e.contentDigest;
  if(['created','verified'].includes(e.kind)&&!code)throw Error('Created/verified event requires observed BugCode');
  if(e.kind==='verified'&&(!same||!old||!['created','uploaded'].includes(old.stage)))throw Error('Verified event lacks matching created/readback lifecycle');
  if(['download-verified','cleanup-pending','cleanup-complete'].includes(e.kind)&&(!same||!old||!code))throw Error('Maintenance stage requires same content and observed BugCode');
  if(e.kind==='download-verified'&&!['uploaded','verified'].includes(old!.stage))throw Error('Download verification requires uploaded lifecycle');
  if(e.kind==='cleanup-pending'&&old!.stage!=='download-verified')throw Error('Cleanup requires verified downloads');
  if(e.kind==='cleanup-complete'&&old!.stage!=='cleanup-pending')throw Error('Cleanup completion requires pending cleanup receipt');
  let stage:string=e.kind;if(code&&e.kind==='reviewed')stage=same&&old?.stage==='verified'?'verified':'maintenance-pending';
  if(e.kind==='held'&&!e.reason?.trim())throw Error('Held reason required');
  result[e.issueId]={issueId:e.issueId,reviewVersion:e.reviewVersion,contentDigest:e.contentDigest,bugCode:code,stage,reason:e.kind==='held'?e.reason!:null,latestReceipt:e.receiptRef,historyRefs:[...(old?.historyRefs??[]),e.receiptRef]};
 }
 return result;
}
export function renderCurrentStatus(events:ProgressEvent[]){
 const esc=(v:unknown)=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
 const labels:Record<string,string>={reviewed:'內容已審閱',approved:'內容已核准',uploaded:'附件已交付',created:'已有 BugCode',verified:'核對完成',held:'暫緩','download-verified':'附件下載核對完成','cleanup-pending':'附件清理待核准／執行','cleanup-complete':'附件清理完成','maintenance-pending':'既有單內容待重新核准'};
 return '<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Current filing status</title><style>*{box-sizing:border-box}body{font:16px/1.6 system-ui;max-width:1080px;margin:24px auto;padding:0 16px;color:#183047}article{border:1px solid #dbe5ef;border-radius:10px;padding:20px;margin-bottom:18px;overflow-wrap:anywhere}h1{font-size:28px}h2{font-size:22px;margin-top:0}pre{white-space:pre-wrap;overflow-wrap:anywhere;max-width:100%;font-size:14px}summary{cursor:pointer;padding:6px 0}.status-reason{border-left:3px solid #b45309;padding:8px 12px;background:#fff7ed}@media(max-width:600px){body{margin:16px auto;padding:0 12px}article{padding:16px}h1{font-size:24px}h2{font-size:20px}}</style><h1>目前發單狀態（本地收據）</h1>'+Object.values(currentStatus(events)).map(s=>`<article data-stage="${esc(s.stage)}"><h2>${esc(s.issueId)} · ${esc(s.reviewVersion)}</h2><p>${esc(s.bugCode??'未取得 BugCode')} · <strong>${esc(labels[s.stage]??s.stage)}</strong>（${esc(s.stage)}）</p>${s.reason?`<p class="status-reason">暫緩原因：${esc(s.reason)}</p>`:''}<details class="latest-receipt"><summary>最新收據：${esc(path.basename(s.latestReceipt))}</summary><p>${esc(s.latestReceipt)}</p></details><details><summary>保留歷史</summary><pre>${esc(s.historyRefs.join('\n'))}</pre></details></article>`).join('')+'</html>';
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){try{const args=process.argv.slice(2),fromCompletion=args[0]==='from-completion',[file,out]=fromCompletion?args.slice(1):args;if(!file||!out)throw Error('Usage: current-status.ts [from-completion] input.json NEW-output.html');const input=JSON.parse(fs.readFileSync(file,'utf8')),events=fromCompletion?appendWorkflowCompletion(input.events,input.completion,input.receiptRef):input;const html=renderCurrentStatus(events);if(fs.existsSync(out)||fromCompletion&&fs.existsSync(out+'.events.json'))throw Error('Output already exists');if(fromCompletion)fs.writeFileSync(out+'.events.json',JSON.stringify(events,null,2)+'\n',{flag:'wx'});fs.writeFileSync(out,html,{flag:'wx'});}catch(e){console.error(String(e));process.exitCode=1;}}
