/** Offline check of freshly observed IF3 controls. Does not click, grant consent or authenticate observations. */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
export type SaveTarget = {
 intent:'ticket-save'|'profile-save'|'linked-bug-save';
 linked?:{bugCode:string;formFields:string[]};
 target:{locator:string;matches:number;visible:boolean;enabled:boolean;text:string;type:string;localContext:string;formHasDescription:boolean};
 profile?:{name:string;authorized:boolean;backup:{profileName:string;path:string;bytes:number;sha256:string;verified:boolean;freshnessVerified:boolean;source:'live-profile-export'|'server-revision'|'ticket-ProfileData'}};
};
export function saveTargetGaps(input:SaveTarget,base=process.cwd()):string[]{
 const gaps:string[]=[],t=input?.target;
 if(!t)return ['Missing fresh save-target observation'];
 if(!['ticket-save','profile-save','linked-bug-save'].includes(input.intent))gaps.push('Unknown save intent');
 if(t.matches!==1||t.visible!==true||t.enabled!==true)gaps.push('Save target must match exactly one visible enabled control');
 if(typeof t.locator!=='string'||!t.locator.trim()||/\.\s*(?:first|last|nth)\s*\(|:nth-|:(?:first|last)(?:-child|-of-type)?\b|>>\s*nth\s*=/i.test(t.locator))gaps.push('Ordinal/empty locator is not a save identity');
 if(typeof t.text!=='string'||t.text.trim()!=='Save')gaps.push('Observed control is not exact Save');
 const context=typeof t.localContext==='string'?t.localContext:'';
 if(input.intent==='ticket-save'){
  if(t.type!=='submit'||t.formHasDescription!==true||! /\bActions\b/.test(context)||! /Back without save/.test(context)||/\bProfile\b/i.test(context))gaps.push('Ticket Save requires the observed Actions footer and Description form; reject Profile context');
 }else if(input.intent==='linked-bug-save'){
  const l=input.linked;
  if(t.type!=='submit'||t.formHasDescription!==false||!/Edit Linked Bug/.test(context)||/\bProfile\b/i.test(context)||!l||!/^V[A-Z]{2}\d{6}P\d{4}$/.test(l.bugCode)||!Array.isArray(l.formFields)||l.formFields.length!==1||l.formFields[0]!=='BugCode')gaps.push('Linked Bug Save requires dedicated Edit Linked Bug form with one BugCode only; no Description/Profile');
 }else if(input.intent==='profile-save'){
  const p=input.profile,b=p?.backup;
  if(t.type!=='button'||t.formHasDescription!==true||/\bActions\b/.test(context)||!/\bProfile\b/i.test(context)||!/Save as New Profile/i.test(context))gaps.push('Profile Save context not verified');
  if(p?.authorized!==true||typeof p.name!=='string'||!p.name.trim())gaps.push('Profile save requires explicit named scope');
  if(!b||b.profileName!==p?.name||b.verified!==true||b.freshnessVerified!==true||! /^[a-f0-9]{64}$/.test(b.sha256??'')||!['live-profile-export','server-revision'].includes(b.source))gaps.push('Verified current Profile backup/revision required; historical ticket ProfileData cannot prove rollback identity');
  try{
   if(!b||typeof b.path!=='string'||!b.path.trim()||!Number.isSafeInteger(b.bytes)||b.bytes<1||b.bytes>16*1024*1024)throw Error();
   const file=path.resolve(base,b.path),stat=fs.statSync(file);if(!stat.isFile()||stat.size!==b.bytes)throw Error();
   const bytes=fs.readFileSync(file);if(bytes.length!==b.bytes||createHash('sha256').update(bytes).digest('hex')!==b.sha256)throw Error();
  }catch{gaps.push('Profile backup file missing, oversized or bytes/SHA256 changed');}
 }
 return gaps;
}
export function saveOutcomeGaps(intent:SaveTarget['intent'],message:string){
 if(!['ticket-save','profile-save','linked-bug-save'].includes(intent)||typeof message!=='string'||!message.trim())return ['Missing/invalid save outcome observation'];
 if(intent!=='profile-save'&&/Save\s+Profile\s+success/i.test(message))return ['Unexpected Profile mutation; stop further saves, preserve evidence and reconcile without guessed rollback'];
 return [];
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 try{const file=process.argv[2];if(!file||process.argv.length!==3)throw Error('Usage: save-target.ts observed-save.json');const gaps=saveTargetGaps(JSON.parse(fs.readFileSync(file,'utf8')),path.dirname(path.resolve(file)));console.log(JSON.stringify({scope:'offline supplied IF3 metadata and local backup bytes only; provenance/freshness require independent review; no authorization or remote action',gaps}));if(gaps.length)process.exitCode=2;}catch{console.error('Invalid save-target input');process.exitCode=1;}
}
