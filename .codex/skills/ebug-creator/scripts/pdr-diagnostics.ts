import {RunFiles} from './run-files.ts';
import {zipMembers} from './archive.ts';
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
export type DiagnosticItem={status:'attached'|'missing';reason?:string;path?:string;sha256?:string;build?:string;startedAt?:string;endedAt?:string;sourceRefs?:string[];observedBuild?:string;buildAssociation?:{reason:string;sourceRefs:string[];acceptedByUserRefs:string[]}};
export type DiagnosticAcceptance={code:'user-log-coverage';sha256:string;build:string;startedAt:string;endedAt:string;replaySourceRefs:string[];observedStartedAt:string;observedEndedAt:string;reason:string;userMessageRef:string;userMessage:string;corroboratingRefs:string[]};
export type PdrDiagnostics={acceptedLimitations?:DiagnosticAcceptance[];incident:'crash'|'other';replay:{startedAt:string;endedAt:string;build:string;sourceRefs:string[]};userLog:DiagnosticItem;crashDump?:DiagnosticItem;agentic?:{applicable:boolean;reason:string;sourceRefs:string[];irisLog?:(DiagnosticItem&{receiptPath?:string})};dumpNotApplicable?:{reason:string;sourceRefs:string[]}};
const text=(v:unknown):v is string=>typeof v==='string'&&Boolean(v.trim());
const zoned=(v:unknown)=>{
 if(!text(v)||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(v)||!Number.isFinite(Date.parse(v)))return false;
 const [year,month,day]=v.slice(0,10).split('-').map(Number);const date=new Date(Date.UTC(year,month-1,day));
 return date.getUTCFullYear()===year&&date.getUTCMonth()===month-1&&date.getUTCDate()===day;
};
const refs=(v:unknown)=>Array.isArray(v)&&v.length>0&&v.every(text);
function rawDiagnosticGaps(d:PdrDiagnostics|undefined,build:string,attachments:{path:string;group:string;archivedIn?:{path:string;member:string}}[],base:string,io=new RunFiles()):string[]{
 if(!d)return ['PDR diagnostics not checked: user log and crash status required'];
 const g:string[]=[];const r=d.replay;
 if(!['crash','other'].includes(d.incident))g.push('PDR incident classification required');
 if(d.incident==='other'&&d.dumpNotApplicable&&(!text(d.dumpNotApplicable.reason)||!refs(d.dumpNotApplicable.sourceRefs)))g.push('PDR dump not-applicable reason/evidence required');
 const start=Date.parse(r?.startedAt),end=Date.parse(r?.endedAt);
 if(!zoned(r?.startedAt)||!zoned(r?.endedAt)||!Number.isFinite(start)||!Number.isFinite(end)||start>end||!text(build)||r?.build!==build||!refs(r?.sourceRefs))g.push('PDR diagnostic replay time/build evidence missing or mismatched');
 if(d.incident==='crash'&&d.userLog?.status==='attached'&&d.crashDump?.status==='attached'&&text(d.userLog.path)&&text(d.crashDump.path)&&path.resolve(base,d.userLog.path)===path.resolve(base,d.crashDump.path))g.push('PDR user log and crash dump must identify distinct files');
 for(const [name,item] of [['user log',d.userLog],...(d.incident==='crash'?[['crash dump',d.crashDump]]:[]),...(d.agentic?.applicable?[['Iris log',d.agentic.irisLog]]:[])] as [string,DiagnosticItem|undefined][]){
  if(item?.status==='missing'){if(!text(item.reason)||!refs(item.sourceRefs))g.push(`PDR ${name} missing reason/search evidence required`);continue;}
  if(item?.status!=='attached'){g.push(`PDR ${name} not checked`);continue;}
  if(item.observedBuild!==undefined&&item.observedBuild!==build&&(!text(item.observedBuild)||!text(item.buildAssociation?.reason)||!refs(item.buildAssociation?.sourceRefs)||!refs(item.buildAssociation?.acceptedByUserRefs)))g.push(`PDR ${name} observed build discrepancy needs evidence and user acceptance`);
  const a=Date.parse(item.startedAt??''),b=Date.parse(item.endedAt??'');
  if(!zoned(item.startedAt)||!zoned(item.endedAt)||item.build!==build||!refs(item.sourceRefs)||!Number.isFinite(a)||!Number.isFinite(b)||a>b||a>end||b<start||(['user log','Iris log'].includes(name)&&(a>start||b<end))||(name==='crash dump'&&(a<start||b>end)))g.push(`PDR ${name} time/build does not match replay`);
  if(!text(item.path)||!attachments.some(x=>x.group==='diagnostic'&&path.resolve(base,x.path)===path.resolve(base,item.path!)))g.push(`PDR ${name} not in diagnostic attachments`);
  const attached=attachments.find(x=>x.group==='diagnostic'&&text(item.path)&&path.resolve(base,x.path)===path.resolve(base,item.path));
  if(attached?.archivedIn){
   const archive=attached.archivedIn;
   if(!attachments.some(x=>!x.archivedIn&&path.resolve(base,x.path)===path.resolve(base,archive.path)))g.push(`PDR ${name} archive not in delivery`);
   try{const member=io.zip(path.resolve(base,archive.path)).get(archive.member);if(!member||createHash('sha256').update(member).digest('hex')!==item.sha256)g.push(`PDR ${name} archive member mismatch`);}catch{g.push(`PDR ${name} archive unavailable or invalid`);}
  }
  try{const bytes=io.read(path.resolve(base,item.path??''));if(bytes.length===0||!/^[a-f0-9]{64}$/.test(item.sha256??'')||io.hash(path.resolve(base,item.path??''))!==item.sha256)g.push(`PDR ${name} hash mismatch`);}catch{g.push(`PDR ${name} file unavailable`);}
 }
 return g;
}
/** Acceptance keeps the technical gap visible; only a bound coverage limitation can cease blocking. */
export function diagnosticAssessment(d:PdrDiagnostics|undefined,build:string,attachments:Parameters<typeof rawDiagnosticGaps>[2],base:string,io=new RunFiles()){
 const technicalGaps=rawDiagnosticGaps(d,build,attachments,base,io),blocking=[...technicalGaps],accepted:DiagnosticAcceptance[]=[];
 if(d?.acceptedLimitations&&(!Array.isArray(d.acceptedLimitations)||d.acceptedLimitations.length>1))blocking.push('Invalid/duplicate diagnostic limitation acceptance');
 for(const x of Array.isArray(d?.acceptedLimitations)?d.acceptedLimitations:[]){
  if(!x){blocking.push('Invalid diagnostic acceptance');continue;}
  const r=d!.replay,u=d!.userLog,a=Date.parse(u.startedAt??''),b=Date.parse(u.endedAt??''),start=Date.parse(r.startedAt),end=Date.parse(r.endedAt);
  const onlyCoverage=technicalGaps.length===1&&technicalGaps[0]==='PDR user log time/build does not match replay'&&u.status==='attached'&&u.build===build&&zoned(u.startedAt)&&zoned(u.endedAt)&&a<=b&&a<=end&&b>=start&&(a>start||b<end);
  const valid=x.code==='user-log-coverage'&&onlyCoverage&&x.sha256===u.sha256&&x.build===build&&x.startedAt===r.startedAt&&x.endedAt===r.endedAt&&x.observedStartedAt===u.startedAt&&x.observedEndedAt===u.endedAt&&JSON.stringify(x.replaySourceRefs)===JSON.stringify(r.sourceRefs)&&[x.reason,x.userMessageRef,x.userMessage].every(text)&&refs(x.corroboratingRefs)&&d!.incident==='crash'&&d!.crashDump?.status==='attached';
  if(valid){accepted.push(x);const index=blocking.indexOf('PDR user log time/build does not match replay');if(index>=0)blocking.splice(index,1);}else blocking.push('Invalid/stale diagnostic limitation acceptance');
 }
 const findings=technicalGaps.flatMap(message=>message.includes('time/build')?[{code:'diagnostic-time-or-build',message},...(d?.userLog.build!==build?[{code:'user-log-build',message:'User log declared build differs'}]:[]),...(d&&Date.parse(d.userLog.endedAt??'')<Date.parse(d.replay.endedAt)?[{code:'user-log-coverage-end',message:'User log does not cover replay end'}]:[])]:[{code:message.includes('hash')?'diagnostic-hash':'diagnostic-evidence',message}]);
 if(d?.userLog.observedBuild&&d.userLog.observedBuild!==build)findings.push({code:'user-log-observed-build',message:'Observed internal build differs; original values and build association retained'});
 if(d&&Date.parse(d.userLog.startedAt??'')>Date.parse(d.replay.startedAt))findings.push({code:'user-log-coverage-start',message:'User log does not cover replay start'});
 return {status:blocking.length?'blocked':accepted.length?'accepted-with-limitations':'checked',technicalGaps,findings,blocking,accepted};
}
export function diagnosticGaps(d:PdrDiagnostics|undefined,build:string,attachments:Parameters<typeof rawDiagnosticGaps>[2],base:string,io=new RunFiles()):string[]{return diagnosticAssessment(d,build,attachments,base,io).blocking;}
export function diagnosticSummary(d:PdrDiagnostics|undefined):string{
 if(!d)return 'PDR 診斷附件：尚未檢查 user log／crash 狀態，需補齊。';
 const show=(v:unknown,fallback='未提供'):string=>text(v)?v:fallback;
 const row=(name:string,v:DiagnosticItem|undefined):string=>{
  if(v?.status==='missing')return `${name}：缺件；原因：${show(v.reason,'未填寫')}；查找依據：${refs(v.sourceRefs)?'已記錄':'未提供，需核對'}`;
  if(v?.status!=='attached')return `${name}：尚未檢查`;
  const observed=text(v.observedBuild)?v.observedBuild:undefined;
  const executable=text(d.replay?.build)?d.replay.build:undefined;
  return [`${name}：已附 ${show(v.path)}`,`  對應執行檔 build：${show(v.build)}；時間：${show(v.startedAt)} ~ ${show(v.endedAt)}`,
   `  log/dump內部版本：${show(observed,'未提供（不可從執行檔代填）')}`,
   ...(observed&&executable&&observed!==executable?[
    `  build 差異：內部 ${observed}／執行檔 ${executable}`,
    `  對應理由：${show(v.buildAssociation?.reason,'未提供，需核對')}`,
    `  對應證據：${refs(v.buildAssociation?.sourceRefs)?'已記錄':'未提供，需核對'}`,
    `  使用者接受：${refs(v.buildAssociation?.acceptedByUserRefs)?'已記錄（來源憑據保留；不代表本頁新授權）':'未提供接受憑據，需確認'}`
   ]:observed&&executable?[`  build 比對：內部版本與執行檔宣告相同（仍需原生憑據）`]:observed?['  build 比對：缺少重現執行檔 build，待核對']:[])
  ].join('\n');
 };
 const dump=d.incident==='crash'?row('crash dump',d.crashDump):d.incident==='other'
  ?`crash dump：非 crash，不要求；不適用說明：${show(d.dumpNotApplicable?.reason,'未提供具體理由；歷史紀錄需人工核對')}；不適用依據：${refs(d.dumpNotApplicable?.sourceRefs)?'已記錄':'未提供，需核對'}`
  :'crash dump：incident 類型未確認，不可判定不適用';
 return ['PDR 診斷附件',...(d.acceptedLimitations?.length?['診斷限制已有具名接受（不等於技術通過）；需依本次 hash／session／區間檢查有效性',...d.acceptedLimitations.map(x=>`${x.code}：${x.observedStartedAt} ~ ${x.observedEndedAt}；${x.reason}；接受來源：${x.userMessageRef}`)]:[]),`重現：${show(d.replay?.startedAt)} ~ ${show(d.replay?.endedAt)}；執行檔 build：${show(d.replay?.build)}`,row('user log',d.userLog),dump,...(d.agentic?[`Agentic Editor：${d.agentic.applicable?'適用':'不適用'}；理由：${show(d.agentic.reason)}`,...(d.agentic.applicable?[row('Iris log',d.agentic.irisLog)]:[])]:[])].join('\n');
}
