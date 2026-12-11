import {loadReadonlyApiToken} from './readonly-api.ts';
export const LIVE_FIELDS_POLICY='live-fields-v1' as const;
export type LiveFieldObservation={state:'editable'|'hidden'|'absent';sourceRefs:string[];options?:{label:string;id:string|number}[]};
export type LiveFieldContract={policy:typeof LIVE_FIELDS_POLICY;product:string;productId:string|number;project:string;templateId:string|number;if3TemplateId:string|number;checkedAt:string;sourceRefs:string[];templateSourceRefs:string[];createForm:{observedAt:string;sourceRefs:string[];fields:Record<string,LiveFieldObservation>}};
export type LiveFieldTarget={product:string;productId:string|number;project:string;templateId:string|number;if3TemplateId?:string|number};
const text=(v:unknown):v is string=>typeof v==='string'&&v.trim().length>0;
const refs=(v:unknown):v is string[]=>Array.isArray(v)&&v.length>0&&v.every(text);
const zoned=(v:unknown)=>text(v)&&/(?:Z|[+-]\d{2}:\d{2})$/.test(v)&&Number.isFinite(Date.parse(v));
const id=(v:unknown)=>typeof v==='number'?Number.isSafeInteger(v)&&v>0:text(v);
export function liveFieldGaps(contract:LiveFieldContract|undefined,target:LiveFieldTarget,problemType:unknown):string[]{
 const gaps:string[]=[];const c=contract;if(!c)return ['Missing live field contract'];
 if(c.policy!==LIVE_FIELDS_POLICY)gaps.push('Unsupported live field policy');
 for(const k of ['product','productId','project','templateId'] as const)if(!text(String(c[k]??''))||String(c[k])!==String(target?.[k]??''))gaps.push('Live field target mismatch: '+k);
 if(!id(c.if3TemplateId)||(target.if3TemplateId!==undefined&&String(target.if3TemplateId)!==String(c.if3TemplateId)))gaps.push('Invalid/mismatched IF3 template identity');
 if(!zoned(c.checkedAt)||!zoned(c.createForm?.observedAt))gaps.push('Live field check and form observation require zoned timestamps');
 if(c.checkedAt!==c.createForm?.observedAt)gaps.push('Create form observation must bind the current check timestamp');
 if(!refs(c.sourceRefs)||!refs(c.templateSourceRefs)||!refs(c.createForm?.sourceRefs))gaps.push('Live field contract requires template and current create-form evidence source refs');
 for(const key of ['product','version','build','previousBuild','dueDate','severity','priority','frequency','description','problemType']){
  const f=c.createForm?.fields?.[key];if(!f||!['editable','hidden','absent'].includes(f.state)||!refs(f.sourceRefs))gaps.push('Missing observed common create-form field: '+key);
  if(f?.options&&(!Array.isArray(f.options)||f.options.some(o=>!o||!text(o.label)||!id(o.id))||new Set(f.options.map(o=>o.label)).size!==f.options.length||new Set(f.options.map(o=>String(o.id))).size!==f.options.length))gaps.push('Invalid observed option mapping: '+key);
 }
 const f=c.createForm?.fields?.problemType;
 if(f?.state==='editable'){if(!text(problemType)||!Array.isArray(f.options)||!f.options.some(o=>o&&o.label===problemType&&id(o.id)))gaps.push('Editable problemType requires a nonblank observed option label and ID');}
 else if(f&&['hidden','absent'].includes(f.state)&&problemType!=='')gaps.push('Hidden/absent problemType must be blank; never invent N/A');
 return gaps;
}
export function blankProblemTypeAllowed(c:LiveFieldContract|undefined,target?:LiveFieldTarget):boolean{return !!c&&['hidden','absent'].includes(c.createForm?.fields?.problemType?.state)&&liveFieldGaps(c,target??c,'').length===0;}
export const blankProblemTypeAllowedFor=blankProblemTypeAllowed;
export type TemplateDefinition={envelope:Record<string,unknown>;blocks:Record<string,unknown>[]};
/** Preserve raw definitions including unknown fields, hidden flags and option IDs; these are not common UI observations. */
export function parseTemplateDefinition(dataJSON:unknown):TemplateDefinition{
 try{const envelope=typeof dataJSON==='string'?JSON.parse(dataJSON):dataJSON;if(!envelope||typeof envelope!=='object'||Array.isArray(envelope))throw Error();const blocks=typeof envelope.template==='string'?JSON.parse(envelope.template):envelope.template;if(!Array.isArray(blocks)||blocks.some(b=>!b||typeof b!=='object'||Array.isArray(b)))throw Error();return {envelope,blocks};}catch{throw Error('Invalid nested template DataJSON');}
}
export type TemplateDiscoveryScope={product:string;productId:string|number;project:string;templateId:string|number;pageSize?:number;maxPages?:number};
const PROJECT='/IF3/tsr/api/public/Query/TSR.ProjectTemplate';
const TEMPLATE='/IF3/templatesrv/api/public/Query/TemplateService.TemplateData';
/** Query-only metadata evidence. Never authorizes create or proves UI field visibility. */
export async function discoverLiveTemplate(scope:TemplateDiscoveryScope,runtime:{fetch?:typeof fetch;tokenFile?:string;now?:()=>string}={}){
 if(!text(scope.product)||!id(scope.productId)||!text(scope.project)||!id(scope.templateId))throw Error('Exact product/project/template scope required');
 const size=scope.pageSize??50,max=scope.maxPages??20;if(!Number.isInteger(size)||size<1||size>100||!Number.isInteger(max)||max<1||max>100)throw Error('Invalid discovery pagination bounds');
 const tokenFile=runtime.tokenFile??process.env.ECL_TOKEN_FILE;if(!text(tokenFile))throw Error('ECL_TOKEN_FILE is required');let token=loadReadonlyApiToken(tokenFile);
 const fetcher=runtime.fetch??globalThis.fetch;
 const term=(field:string,query:unknown)=>({field,term:{query:String(query)}});
 async function query(endpoint:string,conditions:unknown[],pageIndex:number,pageSize:number){
  let response:Response;try{response=await fetcher('https://ecl.cyberlink.com'+endpoint,{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({queryModel:endpoint.split('/').at(-1),conditions,pageIndex,pageSize,sortBy:'',isDesc:false}),redirect:'manual',signal:AbortSignal.timeout(30000)});}catch{throw Error('Metadata API network failure');}
  if(!response.ok)throw Error('Metadata API HTTP failure '+response.status);
  if(!/application\/json/i.test(response.headers.get('content-type')??''))throw Error('Metadata API expected JSON');
  const raw=await response.text();if(raw.length>16*1024*1024||raw.includes(token))throw Error('Unsafe/oversized metadata response');try{return JSON.parse(raw);}catch{throw Error('Invalid metadata JSON');}
 }
 try{
  const rows:Record<string,any>[]=[];let total:number|undefined,complete=false;const seen=new Set<string>();
  for(let page=1;page<=max;page++){
   const data=await query(PROJECT,[term('ProductID',scope.productId),term('ProductName',scope.product),term('TemplateName',scope.project),term('TemplateID',scope.templateId),term('TemplateType','Ebug'),term('IsIF3Project',true)],page,size);
   if(!Array.isArray(data.results)||!Number.isSafeInteger(data.total)||data.total<0||data.results.length>size||(total!==undefined&&total!==data.total))throw Error('Invalid/inconsistent discovery pagination');total=data.total;
   for(const row of data.results){if(!row||String(row.ProductID)!==String(scope.productId)||row.ProductName!==scope.product||row.TemplateName!==scope.project||String(row.TemplateID)!==String(scope.templateId)||row.TemplateType!=='Ebug'||row.IsIF3Project!==true||row.IsValid!==true||row.IsPhaseOut!==false||!id(row.IF3TemplateID))throw Error('Out-of-scope/invalid ProjectTemplate row');const key=String(row.IF3TemplateID);if(seen.has(key))throw Error('Duplicate discovery row');seen.add(key);rows.push(row);}
   if(rows.length===total){complete=true;break;}if(!data.results.length||rows.length>total!)throw Error('Incomplete discovery pagination');
  }
  if(!complete||rows.length!==1)throw Error('Template discovery incomplete or ambiguous');
  const if3TemplateId=rows[0].IF3TemplateID,data=await query(TEMPLATE,[term('FormCode','OTID'+if3TemplateId)],1,1);
  if(!Array.isArray(data.results)||data.results.length!==1||data.results[0].FormCode!=='OTID'+if3TemplateId)throw Error('TemplateData identity mismatch');
  return {scope,if3TemplateId,checkedAt:(runtime.now??(()=>new Date().toISOString()))(),sourceRefs:[PROJECT,TEMPLATE],projectTemplate:rows[0],definition:parseTemplateDefinition(data.results[0].DataJSON),authority:'metadata evidence only; current create-form observations required',remoteMutation:false as const};
 }finally{token='';}
}




