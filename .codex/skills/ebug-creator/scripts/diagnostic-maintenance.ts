import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {diagnosticGaps,type PdrDiagnostics} from './pdr-diagnostics.ts';
export type DiagnosticMaintenanceReceipt={id:string;bugCode:string;bugUrl:string;descriptionBefore:string;descriptionAfter:string;before:{name:string;href:string}[];after:{name:string;href:string}[];added:{name:string;path:string;bytes:number;sha256:string};diagnostics:PdrDiagnostics;comment:{expected:string;observed:string;author:string;publishedAt:string;receiptRefs:string[]};download:{path:string;downloadedAt:string;href:string};receiptRefs:string[]};
export function diagnosticMaintenanceGaps(r:DiagnosticMaintenanceReceipt,base:string):string[]{
 const g:string[]=[];const nonempty=(s:unknown)=>typeof s==='string'&&Boolean(s.trim());const refs=(v:unknown)=>Array.isArray(v)&&v.length>0&&v.every(nonempty);
 if(!nonempty(r.id)||!/^[A-Z]{2,}\d{6}(?:-\d{3,}|P\d{4,})$/i.test(r.bugCode))g.push('Existing ticket identity required');
 try{if(new URL(r.bugUrl).protocol!=='https:')throw Error();}catch{g.push('HTTPS ticket URL required');}
 if(!refs(r.receiptRefs)||!r.before.length||new Set(r.before.map(a=>a.name.toLowerCase())).size!==r.before.length||r.before.some((a,i)=>!nonempty(a.name)||!nonempty(a.href)||r.after[i]?.name!==a.name||r.after[i]?.href!==a.href)||r.after.length!==r.before.length+1||new Set(r.after.map(a=>a.name.toLowerCase())).size!==r.after.length||r.before.some(a=>!r.after.some(b=>b.name===a.name&&b.href===a.href))||!r.after.some(a=>a.name===r.added.name&&a.href===r.download.href)||r.before.some(a=>a.name.toLowerCase()===r.added.name.toLowerCase()))g.push('Append-only remote attachment inventory mismatch');
 if(!r.descriptionBefore||r.descriptionBefore!==r.descriptionAfter)g.push('Description changed');
 const c=r.comment;if(!c.expected||c.expected!==c.observed||!nonempty(c.author)||!Number.isFinite(Date.parse(c.publishedAt))||!refs(c.receiptRefs)||!c.expected.includes(r.added.name))g.push('Exact saved diagnostic comment readback required');
 if(r.diagnostics.incident==='other'&&!r.diagnostics.dumpNotApplicable)g.push('Dump not-applicable explanation required for maintenance');
 if(r.diagnostics.userLog.status!=='attached')g.push('Maintenance requires an attached user log, not a missing declaration');
 if(path.basename(r.added.path)!==r.added.name||r.diagnostics.userLog.path!==r.added.path||r.diagnostics.userLog.sha256!==r.added.sha256)g.push('Added log identity differs from diagnostics');
 g.push(...diagnosticGaps(r.diagnostics,r.diagnostics.replay.build,[{path:r.added.path,group:'diagnostic'}],base));
 if(!/(?:Z|[+-]\d{2}:\d{2})$/.test(r.download.downloadedAt)||!Number.isFinite(Date.parse(r.download.downloadedAt))||Date.parse(r.download.downloadedAt)<Date.parse(c.publishedAt))g.push('Final download must have a zoned time after saved comment');
 try{const b=fs.readFileSync(path.resolve(base,r.download.path));if(!Number.isSafeInteger(r.added.bytes)||b.length!==r.added.bytes||createHash('sha256').update(b).digest('hex')!==r.added.sha256)g.push('Downloaded log bytes mismatch');}catch{g.push('Downloaded log unavailable');}
 return g;
}
export function appendDiagnosticReceipt(history:DiagnosticMaintenanceReceipt[],r:DiagnosticMaintenanceReceipt):DiagnosticMaintenanceReceipt[]{
 const old=history.find(x=>x.id===r.id);if(old&&JSON.stringify(old)!==JSON.stringify(r))throw Error('Diagnostic maintenance receipt ID conflicts');return old?[...history]:[...history,r];
}
