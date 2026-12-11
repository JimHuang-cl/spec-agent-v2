import fs from 'node:fs';import path from 'node:path';import {createHash} from 'node:crypto';import {pathToFileURL} from 'node:url';
import {createZip,zipMembers} from './archive.ts';
export const SOURCE_LIMIT=100_000_000; // Decimal MB; packaging policy, not a claimed server limit.
export type SourcePlan={policy:'source-zip-v1';id:string;files:{path:string;member:string;sourceRefs:string[]}[];singleFileException?:{reason:string;userMessageRef:string;userMessage:string}};
const hash=(b:Buffer)=>createHash('sha256').update(b).digest('hex');
export function sourceSizeGaps(sourceBytes:number,zipBytes:number):string[]{return [sourceBytes,zipBytes].some(n=>!Number.isSafeInteger(n)||n<0)?['Invalid Source size']: [sourceBytes>=SOURCE_LIMIT?'Source total must be below 100 MB':null,zipBytes>=SOURCE_LIMIT?'Delivered Source ZIP must be below 100 MB':null].filter((x):x is string=>!!x);}
export function prepareSourceBundle(plan:SourcePlan,base:string,output:string){
 if(plan.policy!=='source-zip-v1'||!/^[A-Za-z0-9][A-Za-z0-9_-]*$/.test(plan.id)||!Array.isArray(plan.files)||!plan.files.length||plan.files.length>10000||fs.existsSync(output))throw Error('Invalid Source plan or existing output');
 const names=new Set<string>();let total=0;
 // Inspect the complete inventory before reading any source bytes.
 const checked=plan.files.map(f=>{
  if(typeof f.member!=='string'||!f.member||f.member.endsWith('/')||/[\\:\x00-\x1f<>"|?*]/.test(f.member)||f.member.startsWith('/')||f.member.split('/').some(s=>!s||s==='.'||s==='..'||/[. ]$/.test(s)||/^(?:CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(?:\.|$)/i.test(s))||['readme-repro.txt','sha256sums'].includes(f.member.toLowerCase())||names.has(f.member.toLowerCase())||!f.sourceRefs?.length||!f.sourceRefs.every(s=>typeof s==='string'&&s.trim()))throw Error('Unsafe/duplicate Source member or missing provenance');
  names.add(f.member.toLowerCase());const file=path.resolve(base,f.path),stat=fs.lstatSync(file);if(!stat.isFile()||stat.isSymbolicLink())throw Error('Source must be a regular explicit file');total+=stat.size;if(sourceSizeGaps(total,0).length)throw Error('Source total must be below 100 MB');
  return {...f,path:file,size:stat.size};
 });
 const prepared=checked.map(({size,...f})=>{const bytes=fs.readFileSync(f.path);if(bytes.length!==size)throw Error('Source changed while reading');return {...f,bytes,sha256:hash(bytes)};});
 const exception=plan.singleFileException;
 if(exception&&(prepared.length!==1||prepared[0].bytes.length===0||![exception.reason,exception.userMessageRef,exception.userMessage].every(x=>typeof x==='string'&&x.trim())))throw Error('Direct Source exception requires one nonempty independent file and direct reviewed reason');
 // A direct exception is explicit; dependencies are never silently dropped.
 const inventory=prepared.map(({bytes,...f})=>({...f,bytes:bytes.length}));
 const readme=Buffer.from('Extract the entire archive into a new directory. Preserve relative paths. Open the project at the path listed below. Do not replace original user files.\nSource members:\n'+prepared.map(f=>f.member).join('\n')+'\n');
 const sums=Buffer.from(prepared.map(f=>`${f.sha256}  ${f.member}`).join('\n')+'\n');
 const zip=exception?undefined:createZip([...prepared.map(f=>[f.member,f.bytes] as [string,Buffer]),['README-REPRO.txt',readme],['SHA256SUMS',sums]]);
 if(sourceSizeGaps(total,zip?.length??prepared[0].bytes.length).length)throw Error('Delivered Source ZIP must be below 100 MB');
 for(const f of prepared)if(!fs.readFileSync(f.path).equals(f.bytes))throw Error('Source changed before packaging');
 fs.mkdirSync(output,{recursive:true});const filename=zip?`[Source] ${plan.id}-Repro.zip`:`[Source] ${path.basename(prepared[0].path)}`,deliveredPath=path.resolve(output,filename),delivered=zip??prepared[0].bytes;fs.writeFileSync(deliveredPath,delivered,{flag:'wx'});
 const result={policy:plan.policy,status:'prepared-not-approved',sourceBytes:total,deliveredBytes:delivered.length,limitBytes:SOURCE_LIMIT,limitMeaning:'local packaging threshold; remote maximum unknown',uploadAdmission:'pending actual server capacity/readback',deliveredPath,sha256:hash(delivered),members:inventory,singleFileException:exception??null,remoteMutation:false,
  attachments:[{path:deliveredPath,role:'source' as const,group:'fixture',sourceRefs:['generated from explicit Source inventory'],taggedSource:{role:'source-project',originalPath:exception?prepared[0].path:deliveredPath,originalSha256:hash(delivered)}},...(zip?prepared.map(f=>({path:f.path,group:'fixture',sourceRefs:f.sourceRefs,archivedIn:{path:deliveredPath,member:f.member}})):[])]};
 fs.writeFileSync(path.join(output,'source-bundle.json'),JSON.stringify(result,null,2)+'\n',{flag:'wx'});fs.writeFileSync(path.join(output,'issue-patch.json'),JSON.stringify({sourcePolicy:'source-zip-v1',sourceBundle:result,attachments:result.attachments},null,2)+'\n',{flag:'wx'});return result;
}
export function verifySourceBundle(download:Buffer,receipt:ReturnType<typeof prepareSourceBundle>):string[]{
 const g:string[]=[...sourceSizeGaps(receipt.sourceBytes,receipt.deliveredBytes)];if(!Array.isArray(receipt.members)||receipt.members.reduce((n,m)=>n+m.bytes,0)!==receipt.sourceBytes)g.push('Source member total differs from receipt');if(hash(download)!==receipt.sha256||download.length!==receipt.deliveredBytes)g.push('Source container bytes/hash differ');
 if(receipt.singleFileException){const e=receipt.singleFileException,m=receipt.members[0];if(receipt.members.length!==1||!m||m.bytes<1||m.sha256!==receipt.sha256||m.bytes!==receipt.deliveredBytes||![e.reason,e.userMessageRef,e.userMessage].every(x=>typeof x==='string'&&x.trim()))g.push('Invalid direct Source exception');return g;}
 try{const members=zipMembers(download);if(members.size!==receipt.members.length+2)g.push('Unexpected Source members');for(const m of receipt.members){const b=members.get(m.member);if(!b||b.length!==m.bytes||hash(b)!==m.sha256)g.push('Source member bytes/hash differ: '+m.member);}const sums=receipt.members.map(m=>`${m.sha256}  ${m.member}`).join('\n')+'\n';const readme='Extract the entire archive into a new directory. Preserve relative paths. Open the project at the path listed below. Do not replace original user files.\nSource members:\n'+receipt.members.map(m=>m.member).join('\n')+'\n';if(members.get('SHA256SUMS')?.toString()!==sums||members.get('README-REPRO.txt')?.toString()!==readme)g.push('Source extraction guide/inventory missing or changed');}catch{g.push('Invalid Source ZIP');}return g;
}
export function sourceDeliveryGaps(r:ReturnType<typeof prepareSourceBundle>|undefined,attachments:{path:string;group:string;archivedIn?:{path:string;member:string};embeddedIn?:unknown}[],base:string):string[]{
 const g:string[]=[];if(!r)return ['Source package receipt required'];
 try{const parent=path.resolve(base,r.deliveredPath);g.push(...verifySourceBundle(fs.readFileSync(parent),r));
  if(attachments.filter(a=>path.resolve(base,a.path)===parent&&a.group==='fixture'&&!a.archivedIn&&!a.embeddedIn).length!==1)g.push('Source ZIP not uniquely in fixture delivery plan');
  for(const a of attachments.filter(a=>a.group==='fixture'&&path.resolve(base,a.path)!==parent)){
   const member=r.members.find(m=>path.resolve(base,m.path)===path.resolve(base,a.path)&&m.member===a.archivedIn?.member);
   if(r.singleFileException||!member||!a.archivedIn||path.resolve(base,a.archivedIn.path)!==parent||a.embeddedIn)g.push('Source member must not be uploaded separately or omitted from the reviewed package: '+a.path);
  }
  if(!r.singleFileException)for(const m of r.members)if(attachments.filter(a=>path.resolve(base,a.path)===path.resolve(base,m.path)&&a.archivedIn?.member===m.member&&path.resolve(base,a.archivedIn.path)===parent).length!==1)g.push('Source member inventory missing/duplicate: '+m.member);
 }catch{g.push('Source package unavailable');}return g;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){try{if(process.argv[2]==='verify'){const receipt=JSON.parse(fs.readFileSync(process.argv[3],'utf8'));const gaps=verifySourceBundle(fs.readFileSync(process.argv[4]),receipt);console.log(JSON.stringify({gaps,scope:'Offline original download/container/member verification only'}));if(gaps.length)process.exitCode=2;}else{const [file,out]=process.argv.slice(2);if(!file||!out)throw Error('Usage: source-bundle.ts plan.json NEW-output');const result=prepareSourceBundle(JSON.parse(fs.readFileSync(file,'utf8')),path.dirname(path.resolve(file)),path.resolve(out));console.log(JSON.stringify({status:result.status,deliveredPath:result.deliveredPath,sourceBytes:result.sourceBytes,deliveredBytes:result.deliveredBytes,remoteMutation:false}));}}catch(e){console.error(String(e));process.exitCode=1;}}
