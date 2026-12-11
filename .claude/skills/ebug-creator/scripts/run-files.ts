import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {zipMembers} from './archive.ts';
/** Invocation-local immutable read set. Never reused across runs. */
export class RunFiles{
 readonly metrics={fileReads:0,readBytes:0,hashComputations:0,hashBytes:0,cacheHits:0,statChecks:0,zipParses:0};
 private files=new Map<string,{fingerprint:string;bytes:Buffer;hash?:string;zip?:Map<string,Buffer>}>();
 private missing=new Set<string>();
 private changed?:string;
 private fingerprint(file:string):string|null{
  this.metrics.statChecks++;
  const s=fs.statSync(file,{bigint:true,throwIfNoEntry:false});
  return s?.isFile()?[s.dev,s.ino,s.size,s.mtimeNs,s.ctimeNs].join(':'):null;
 }
 private rejectChange(file:string):never{
  this.changed??=file;
  throw Error('File changed during invocation: '+file);
 }
 read(file:string):Buffer{
  const key=path.resolve(file),fingerprint=this.fingerprint(key),old=this.files.get(key);
  if(old){if(old.fingerprint!==fingerprint)this.rejectChange(key);this.metrics.cacheHits++;return old.bytes;}
  if(fingerprint===null){this.missing.add(key);fs.statSync(key);throw Error('Not a file: '+key);}
  if(this.missing.has(key))this.rejectChange(key);
  let bytes:Buffer;
  try{bytes=fs.readFileSync(key);}
  catch(error){
   if(['ENOENT','ENOTDIR'].includes((error as NodeJS.ErrnoException).code??''))this.rejectChange(key);
   throw error;
  }
  this.metrics.fileReads++;this.metrics.readBytes+=bytes.length;
  if(fingerprint!==this.fingerprint(key))this.rejectChange(key);this.files.set(key,{fingerprint,bytes});return bytes;
 }
 hash(file:string):string{return this.digest(file).sha256;}
 digest(file:string):{bytes:number;sha256:string}{
  const bytes=this.read(file),item=this.files.get(path.resolve(file))!;
  if(!item.hash){
   item.hash=createHash('sha256').update(bytes).digest('hex');
   this.metrics.hashComputations++;
   this.metrics.hashBytes+=bytes.length;
  }
  return {bytes:bytes.length,sha256:item.hash};
 }
 zip(file:string):Map<string,Buffer>{const bytes=this.read(file),item=this.files.get(path.resolve(file))!;if(!item.zip){item.zip=zipMembers(bytes);this.metrics.zipParses++;}return item.zip;}
 /** Preflight known identities; return absent paths to recheck after exclusive empty reservation. */
 assertSeparateOutput(file:string,declaredInputs:readonly string[]=[]):string[]{
  const resolvedOutput=path.resolve(file);
  if(process.platform==='win32'&&resolvedOutput.slice(path.parse(resolvedOutput).root.length).includes(':'))throw Error('Output alternate data streams are not supported: '+file);
  const identity=(value:string,allowAbsentRoot=false)=>{
   let existing=path.resolve(value);const suffix:string[]=[],links=new Set<string>();
   for(;;){
    try{
     const resolved=path.join(fs.realpathSync.native(existing),...suffix);
     return resolved;
    }catch(error){
     if(!['ENOENT','ENOTDIR'].includes((error as NodeJS.ErrnoException).code??''))throw error;
     const entry=fs.lstatSync(existing,{throwIfNoEntry:false});
     if(entry?.isSymbolicLink()){
      if(links.has(existing)||links.size>=64)throw Error('Cannot resolve output/input link identity: '+value);
      links.add(existing);existing=path.resolve(path.dirname(existing),fs.readlinkSync(existing));continue;
     }
     const parent=path.dirname(existing);
     if(parent===existing){
      if(allowAbsentRoot&&(error as NodeJS.ErrnoException).code==='ENOENT'){
       const unresolved=path.join(existing,...suffix);
       return unresolved;
      }
      throw error;
     }
     suffix.unshift(path.basename(existing));existing=parent;
    }
   }
  };
  const output=identity(file);
  const inputs=[...new Set([...this.files.keys(),...this.missing,...declaredInputs])],resolved=inputs.map(input=>identity(input,true));
  if(resolved.some(input=>input===output))throw Error('Output overlaps a checked input: '+file);
  // Unicode folding is not filesystem equality. Preserve literal names and ask the
  // filesystem whether reserving the output materializes any previously absent input.
  return [...new Set([...inputs,...resolved])].filter(input=>!fs.statSync(input,{throwIfNoEntry:false}));
 }
 assertInputsAbsent(inputs:readonly string[]):void{
  for(const input of inputs)if(fs.statSync(input,{throwIfNoEntry:false}))throw Error('Output overlaps a checked input: '+input);
 }
 verifyStable():void{
  if(this.changed)throw Error('File changed before completion: '+this.changed);
  for(const [file,item] of this.files)if(item.fingerprint!==this.fingerprint(file))throw Error('File changed before completion: '+file);
  for(const file of this.missing)if(this.fingerprint(file)!==null)throw Error('File appeared before completion: '+file);
 }
}
