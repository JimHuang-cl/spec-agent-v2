import {RunFiles} from './run-files.ts';
/** Deterministic engineering evidence, not generated product pixels or measurement inference. */
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import zlib from 'node:zlib';
import {pathToFileURL} from 'node:url';
import {crc32,decodePng,encodePngBytes,drawText,fillRect,strokeRect,type PngImage,type CropRect,type Color} from './highlight.ts';
import {zonedTime} from './preflight.ts';
import type {Batch,Issue} from './batch.ts';

type Side={path:string;originalPath?:string;sha256:string;crop:CropRect;pixelsPerUnit:number;baseline:{x:number;y:number};capturedAt:string;sourceRefs:string[];scaleEvidenceRefs:string[]};
type Span={from:number;to:number;at:number};
export type FigmaComparisonPlan={
 policy:'figma-comparison-v1';id:string;title:string;summary:string;mode:'layout'|'appearance';
 fullBuild:string;environment:string;baselineLabel:string;displayScale:number;
 actual:Side;expected:Side&{figmaUrl:string;nodeId:string};
 measurements:{id:string;label:string;axis:'x'|'y';actual:Span;expected:Span;sourceRefs:string[]}[];
 regions?:{label:string;actual:CropRect;expected:CropRect;sourceRefs:string[]}[];
};
export type FigmaComparisonReceipt={
 policy:'figma-comparison-v1';plan:FigmaComparisonPlan;
 image:{path:string;sha256:string;width:number;height:number};
 values:{id:string;actual:number;expected:number;delta:number;unit:'px'}[];
 review?:{imageSha256:string;planSha256:string;reviewer:string;reviewedAt:string;verdict:'supported'|'unknown'|'contradicted';sourceRefs:string[]};
};
export type FigmaAssessment={category:'layout'|'appearance'|'interaction';receipt?:FigmaComparisonReceipt;notApplicable?:{reason:string;sourceRefs:string[]}};
const hash=(v:Buffer|string)=>createHash('sha256').update(v).digest('hex');
const need=(v:unknown,m:string):void=>{if(!v)throw Error(m);};
const text=(v:unknown):v is string=>typeof v==='string'&&!!v.trim();
const refs=(v:unknown):v is string[]=>Array.isArray(v)&&v.length>0&&v.every(text);
const ascii=(v:unknown,max=120)=>text(v)&&v.length<=max&&/^[A-Za-z0-9 .:/+*=()\-]+$/.test(v);
const sha=(v:unknown)=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v);
const white:Color=[241,245,249],yellow:Color=[255,216,0],red:Color=[255,105,90],dark:Color=[20,29,41];
const num=(v:number)=>String(Math.round(v*100)/100);

/** No sibling search, no token access, no downloads. Inputs must already be authorized snapshots. */
function source(side:Side,base:string,io:RunFiles):PngImage{
 need(side&&text(side.path)&&sha(side.sha256)&&/\.png$/i.test(side.path),'Source PNG path/hash required');
 const file=path.resolve(base,side.path),stat=fs.statSync(file);
 need(stat.isFile()&&stat.size>0&&stat.size<=64*1024*1024,'Source must be an existing PNG below 64 MiB');
 const b=io.read(file);need(io.hash(file)===side.sha256,'Source bytes changed: '+side.path);
 need(b.length>=33&&b.subarray(0,8).toString('hex')==='89504e470d0a1a0a','Invalid PNG signature');
 let offset=8,header=false,end=false,idat=false,expectedBytes=0;const compressed:Buffer[]=[];
 while(offset<b.length){
  need(offset+12<=b.length,'Truncated PNG chunk');const n=b.readUInt32BE(offset),type=b.toString('ascii',offset+4,offset+8);
  need(offset+12+n<=b.length,'Truncated PNG payload');
  need(crc32(b.subarray(offset+4,offset+8+n))===b.readUInt32BE(offset+8+n),'PNG CRC mismatch');
  if(!header){need(type==='IHDR'&&n===13,'PNG IHDR must be first');header=true;const width=b.readUInt32BE(offset+8),height=b.readUInt32BE(offset+12),color=b[offset+17];need(width>0&&height>0&&width*height<=16000000,'Source exceeds 16 megapixels');need(b[offset+16]===8&&[2,6].includes(color)&&b[offset+20]===0,'Use non-interlaced 8-bit RGB/RGBA PNG');expectedBytes=height*(width*(color===6?4:3)+1);}
  else need(type!=='IHDR','Duplicate PNG IHDR');
  if(type==='IDAT'){idat=true;compressed.push(b.subarray(offset+8,offset+8+n));}
  offset+=12+n;
  if(type==='IEND'){need(n===0&&offset===b.length,'PNG IEND/trailing bytes invalid');end=true;break;}
 }
 need(header&&idat&&end,'Incomplete PNG');need(zlib.inflateSync(Buffer.concat(compressed),{maxOutputLength:expectedBytes}).length===expectedBytes,'Incomplete PNG scanlines');return decodePng(file);
}
function rectInside(r:CropRect,bounds:CropRect):boolean{
 return !!r&&[r.x,r.y,r.width,r.height].every(Number.isSafeInteger)&&r.width>0&&r.height>0&&r.x>=bounds.x&&r.y>=bounds.y&&r.x+r.width<=bounds.x+bounds.width&&r.y+r.height<=bounds.y+bounds.height;
}
function validatePlan(p:FigmaComparisonPlan,base:string,io:RunFiles){
 need(p?.policy==='figma-comparison-v1'&&/^[A-Za-z0-9][A-Za-z0-9_-]{0,59}$/.test(p.id),'Invalid comparison policy/id');
 need(ascii(p.title,100)&&ascii(p.summary,180)&&ascii(p.environment,100)&&ascii(p.baselineLabel,50),'Use concise ASCII evidence headings; original screenshot text is preserved');
 need(['layout','appearance'].includes(p.mode)&&text(p.fullBuild)&&/^[0-9A-Za-z. -]+$/.test(p.fullBuild)&&p.fullBuild.length<=50,'Comparison mode/build required');
 need(Number.isFinite(p.displayScale)&&p.displayScale>=1&&p.displayScale<=8,'Display scale must be 1–8');
 const images=([p.actual,p.expected] as Side[]).map(side=>{
  need(side&&refs(side.sourceRefs)&&refs(side.scaleEvidenceRefs)&&zonedTime(side.capturedAt),'Snapshot time/source/scale evidence required');
  need(Number.isFinite(side.pixelsPerUnit)&&side.pixelsPerUnit>=0.5&&side.pixelsPerUnit<=8&&p.displayScale>=side.pixelsPerUnit,'Source scale must be known; do not downsample or independently fit panels');
  const image=source(side,base,io);need(rectInside(side.crop,{x:0,y:0,width:image.width,height:image.height}),'Crop outside original PNG');
  need(side.baseline&&[side.baseline.x,side.baseline.y].every(Number.isSafeInteger)&&side.baseline.x>=side.crop.x&&side.baseline.x<=side.crop.x+side.crop.width&&side.baseline.y>=side.crop.y&&side.baseline.y<=side.crop.y+side.crop.height,'Baseline outside source crop');return image;
 });
 const u=new URL(p.expected.figmaUrl);const node=u.searchParams.get('node-id');
 need(u.protocol==='https:'&&['figma.com','www.figma.com'].includes(u.hostname)&&/^\/(design|file)\/[A-Za-z0-9]+(?:\/|$)/.test(u.pathname)&&!u.username&&!u.password,'Actual Figma Design URL required');
 need(text(p.expected.nodeId)&&/^[0-9]+[:-][0-9]+$/.test(p.expected.nodeId)&&node?.replace(/-/g,':')===p.expected.nodeId.replace(/-/g,':'),'Figma URL and nodeId differ');
 need(p.expected.sourceRefs.includes(p.expected.figmaUrl),'Expected provenance must include the exact Figma node URL');
 for(const axis of ['x','y'] as const)need(Math.abs((p.actual.baseline[axis]-p.actual.crop[axis])/p.actual.pixelsPerUnit-(p.expected.baseline[axis]-p.expected.crop[axis])/p.expected.pixelsPerUnit)<1e-8,'Align crops to the same baseline in logical units');
 need(Array.isArray(p.measurements)&&p.measurements.length<=8&&(p.mode!=='layout'||p.measurements.length>0),'Layout comparisons require measured spans; do not fabricate px for appearance');
 need(new Set(p.measurements.map(m=>m.id)).size===p.measurements.length,'Duplicate measurement id');
 for(const m of p.measurements){
  need(ascii(m.id,16)&&ascii(m.label,22)&&['x','y'].includes(m.axis)&&refs(m.sourceRefs),'Measurement identity/source required');
  for(const key of ['actual','expected'] as const){
   const side=p[key],span=m[key],axis=m.axis,crop=side.crop;
   need(span&&[span.from,span.to,span.at].every(Number.isSafeInteger),'Measurement coordinates must reference original source pixels');
   const min=axis==='x'?crop.x:crop.y,max=min+(axis==='x'?crop.width:crop.height),crossMin=axis==='x'?crop.y:crop.x,crossMax=crossMin+(axis==='x'?crop.height:crop.width);
   need(span.from===side.baseline[axis]&&span.from>=min&&span.from<=max&&span.to>=min&&span.to<=max&&span.at>=crossMin&&span.at<=crossMax,'Measurements must use the declared common baseline inside each crop');
  }
 }
 need(p.regions===undefined||Array.isArray(p.regions)&&p.regions.length<=8,'Invalid focus regions');
 if(p.mode==='appearance')need(p.regions?.length,'Appearance comparisons require matched focus regions and reviewed observations, not invented px');
 for(const r of p.regions??[])need(ascii(r.label,16)&&refs(r.sourceRefs)&&rectInside(r.actual,p.actual.crop)&&rectInside(r.expected,p.expected.crop),'Matched focus region outside crop or missing source');
 return images;
}
export function comparisonPlanHash(plan:FigmaComparisonPlan):string{return hash(JSON.stringify(plan));}
export function comparisonValues(p:FigmaComparisonPlan):FigmaComparisonReceipt['values']{
 return p.measurements.map(m=>{const actual=(m.actual.to-m.actual.from)/p.actual.pixelsPerUnit,expected=(m.expected.to-m.expected.from)/p.expected.pixelsPerUnit;return {id:m.id,actual,expected,delta:actual-expected,unit:'px'};});
}
function line(image:PngImage,x1:number,y1:number,x2:number,y2:number,color:Color,dashed=false){
 const steps=Math.max(1,Math.ceil(Math.max(Math.abs(x2-x1),Math.abs(y2-y1))));
 for(let n=0;n<=steps;n++)if(!dashed||Math.floor(n/5)%2===0)fillRect(image,x1+(x2-x1)*n/steps,y1+(y2-y1)*n/steps,1,1,color);
}
function textLines(value:string,width:number,scale:number):string[]{
 const chars=Math.max(1,Math.floor(width/(6*scale)));let offset=0;
 const result:string[]=[];while(offset<value.length){let end=Math.min(value.length,offset+chars);if(end<value.length){const space=value.lastIndexOf(' ',end);if(space>offset)end=space;}result.push(value.slice(offset,end));offset=end;while(value[offset]===' ')offset++;}return result;
}
function wrapped(image:PngImage,value:string,x:number,y:number,width:number,scale=2,color:Color=white,preserveCase=false){
 for(const line of textLines(value,width,scale)){drawText(image,line,x,y,scale,color,preserveCase);y+=scale*10;}
 return y;
}
/** Same unit scale on both panels, nearest-neighbor pixels, padding rather than independent fitting. */
export function renderFigmaComparison(p:FigmaComparisonPlan,base:string,io=new RunFiles()):{bytes:Buffer;width:number;height:number;values:FigmaComparisonReceipt['values']}{
 const sources=validatePlan(p,base,io),scale=p.displayScale;
 const panelWidth=Math.max(420,...[p.actual,p.expected].map(s=>Math.ceil(s.crop.width/s.pixelsPerUnit*scale)));
 const panelHeight=Math.max(140,...[p.actual,p.expected].map(s=>Math.ceil(s.crop.height/s.pixelsPerUnit*scale)));
 const width=panelWidth*2+72,title=p.id+' / '+p.title,actualHeading='ACTUAL / BUILD '+p.fullBuild,expectedHeading='EXPECTED / FIGMA NODE '+p.expected.nodeId;
 const headings=Math.max(textLines(actualHeading,panelWidth,2).length,textLines(expectedHeading,panelWidth,2).length)*20;
 const summaryY=24+textLines(title,width-48,3).length*30,headingY=summaryY+textLines(p.summary,width-48,2).length*20+12,top=headingY+headings+12;
 const values=comparisonValues(p),metricText=values.map((v,n)=>p.measurements[n].label+': ACTUAL '+num(v.actual)+' PX / FIGMA '+num(v.expected)+' PX / DELTA '+num(v.delta)+' PX');
 const footer=['FIGMA FILE: '+new URL(p.expected.figmaUrl).pathname.split('/')[2]+' / NODE '+p.expected.nodeId,'BASELINE: '+p.baselineLabel+' / COMMON DISPLAY SCALE '+num(scale)+'X',p.environment+' / NORMALIZED NEAREST PIXELS / PADDED CANVAS',p.mode==='layout'?'PX VALUES ARE SOURCE UI/DESIGN UNITS - ROUNDED TO 2 DECIMALS. ORIGINALS RETAINED.':'APPEARANCE COMPARISON. NO UNMEASURED PIXEL CLAIMS. ORIGINALS RETAINED.'];
 const height=top+panelHeight+40+metricText.reduce((h,t)=>h+textLines(t,width-48,2).length*20+8,0)+(p.regions?.length??0)*24+footer.reduce((h,t)=>h+textLines(t,width-48,1).length*10+6,0);
 need(width<=4096&&height<=4096&&width*height<=16000000,'Comparison canvas too large; choose a meaningful source crop');
 const image:PngImage={width,height,rgba:Buffer.alloc(width*height*4)};fillRect(image,0,0,width,height,dark);
 wrapped(image,title,24,20,width-48,3);wrapped(image,p.summary,24,summaryY,width-48,2);
 wrapped(image,actualHeading,24,headingY,panelWidth,2);wrapped(image,expectedHeading,48+panelWidth,headingY,panelWidth,2);
 ([p.actual,p.expected] as Side[]).forEach((side,index)=>{
  const x=index?48+panelWidth:24,y=top,src=sources[index],factor=scale/side.pixelsPerUnit;
  fillRect(image,x,y,panelWidth,panelHeight,[38,41,48]);
  const w=Math.ceil(side.crop.width*factor),h=Math.ceil(side.crop.height*factor);
  for(let yy=0;yy<h;yy++)for(let xx=0;xx<w;xx++){
   const from=((side.crop.y+Math.min(side.crop.height-1,Math.floor(yy/factor)))*src.width+side.crop.x+Math.min(side.crop.width-1,Math.floor(xx/factor)))*4;
   src.rgba.copy(image.rgba,((y+yy)*width+x+xx)*4,from,from+4);
  }
  const px=(v:number)=>x+(v-side.crop.x)*factor,py=(v:number)=>y+(v-side.crop.y)*factor;
  for(const axis of new Set(p.measurements.map(m=>m.axis))){if(axis==='x')line(image,px(side.baseline.x),y,px(side.baseline.x),y+h-1,yellow,true);else line(image,x,py(side.baseline.y),x+w-1,py(side.baseline.y),yellow,true);}
  for(const m of p.measurements){
   const s=index?m.expected:m.actual;const a=m.axis==='x'?[px(s.from),py(s.at)]:[px(s.at),py(s.from)],b=m.axis==='x'?[px(s.to),py(s.at)]:[px(s.at),py(s.to)];
   line(image,a[0],a[1],b[0],b[1],red);
   if(m.axis==='x'){line(image,a[0],a[1]-3,a[0],a[1]+3,red);line(image,b[0],b[1]-3,b[0],b[1]+3,red);}else {line(image,a[0]-3,a[1],a[0]+3,a[1],red);line(image,b[0]-3,b[1],b[0]+3,b[1],red);}
   const label=m.id+': '+num((s.to-s.from)/side.pixelsPerUnit)+' PX',lx=Math.max(x,Math.min(x+panelWidth-label.length*6-6,Math.max(a[0],b[0])+6)),ly=Math.max(y,Math.min(y+panelHeight-12,Math.min(a[1],b[1])-12));
   fillRect(image,lx-2,ly-2,label.length*6+4,12,dark);drawText(image,label,lx,ly,1,yellow);
  }
  for(const r of p.regions??[]){const box=index?r.expected:r.actual;strokeRect(image,px(box.x),py(box.y),box.width*factor,box.height*factor,red,2);}
 });
 let y=top+panelHeight+16;
 for(const t of metricText){y=wrapped(image,t,24,y,width-48,2,yellow);y+=8;}
 for(const r of p.regions??[]){drawText(image,'FOCUS: '+r.label,24,y,2,red);y+=24;}
 for(const t of footer){y=wrapped(image,t,24,y,width-48,1,white,true);y+=6;}
 const png=encodePngBytes(image),metadata=Buffer.from(JSON.stringify({policy:p.policy,issueId:p.id,fullBuild:p.fullBuild,figmaUrl:p.expected.figmaUrl,nodeId:p.expected.nodeId,baseline:p.baselineLabel,displayScale:scale,actual:{sha256:p.actual.sha256,pixelsPerUnit:p.actual.pixelsPerUnit,crop:p.actual.crop,capturedAt:p.actual.capturedAt},expected:{sha256:p.expected.sha256,pixelsPerUnit:p.expected.pixelsPerUnit,crop:p.expected.crop,capturedAt:p.expected.capturedAt},measurements:values}), 'utf8');
 const payload=Buffer.concat([Buffer.from('FigmaComparison'),Buffer.alloc(5),metadata]),type=Buffer.from('iTXt'),length=Buffer.alloc(4),crc=Buffer.alloc(4);length.writeUInt32BE(payload.length);crc.writeUInt32BE(crc32(Buffer.concat([type,payload])));
 return {bytes:Buffer.concat([png.subarray(0,png.length-12),length,type,payload,crc,png.subarray(png.length-12)]),width,height,values};
}
/** Generates NEW local output only; cannot upload or grant visual acceptance. */
export function prepareFigmaComparison(plan:FigmaComparisonPlan,base:string,out:string):FigmaComparisonReceipt{
 need(!fs.existsSync(out),'Output must be new; never overwrite evidence');
 const rendered=renderFigmaComparison(plan,base),imageName='[Evidence] '+plan.id+'-Actual-vs-Figma.png';
 const portable=structuredClone(plan),originals=[plan.actual,plan.expected].map(s=>fs.readFileSync(path.resolve(base,s.path)));
 for(const [n,side] of [portable.actual,portable.expected].entries()){side.originalPath=path.resolve(base,side.path);side.path='sources/'+(n?'figma':'actual')+'.png';}
 const receipt:FigmaComparisonReceipt={policy:'figma-comparison-v1',plan:portable,image:{path:imageName,sha256:hash(rendered.bytes),width:rendered.width,height:rendered.height},values:rendered.values};
 fs.mkdirSync(out,{recursive:true});fs.mkdirSync(path.join(out,'sources'));for(const [n,side] of [portable.actual,portable.expected].entries())fs.writeFileSync(path.join(out,side.path),originals[n],{flag:'wx'});
 fs.writeFileSync(path.join(out,imageName),rendered.bytes,{flag:'wx'});
 fs.writeFileSync(path.join(out,'figma-comparison.json'),JSON.stringify(receipt,null,2)+'\n',{flag:'wx'});
 fs.writeFileSync(path.join(out,'issue-patch.json'),JSON.stringify({findingAgent:'figma',figmaComparison:{category:plan.mode,receipt},attachments:[{path:imageName,role:'evidence',group:'actual',visuallyChecked:false,sourceRefs:[...plan.actual.sourceRefs,...plan.expected.sourceRefs]}]},null,2)+'\n',{flag:'wx'});
 return receipt;
}
/** Review is an operator observation, not an additional user permission. */
export function comparisonReceiptGaps(r:FigmaComparisonReceipt,base:string,io=new RunFiles()):string[]{
 const gaps:string[]=[];
 try{
  need(r?.policy==='figma-comparison-v1','Comparison receipt missing/unsupported');
  const rendered=renderFigmaComparison(r.plan,base,io),file=path.resolve(base,r.image.path),delivered=io.read(file);
  if(!delivered.equals(rendered.bytes)||r.image.sha256!==io.hash(file)||r.image.width!==rendered.width||r.image.height!==rendered.height)gaps.push('Comparison PNG differs from source/scale/measurements');
  if(JSON.stringify(r.values)!==JSON.stringify(rendered.values))gaps.push('Comparison measurement values/deltas changed');
  const review=r.review;
  if(!review||review.verdict!=='supported'||review.imageSha256!==r.image.sha256||review.planSha256!==comparisonPlanHash(r.plan)||!text(review.reviewer)||!zonedTime(review.reviewedAt)||!refs(review.sourceRefs))gaps.push('Comparison visual/measurement review missing or stale');
 }catch(e){gaps.push('Figma comparison invalid: '+String(e));}
 return gaps;
}
/** Compare local identities consistently for portable receipt path spellings. */
export function sameComparisonPath(base:string,a:unknown,b:unknown):boolean{
 if(!text(a)||!text(b))return false;
 const left=path.resolve(base,a),right=path.resolve(base,b);if(left===right)return true;
 try{
  if(fs.realpathSync.native(left)===fs.realpathSync.native(right))return true;
  const l=fs.statSync(left,{bigint:true}),r=fs.statSync(right,{bigint:true});
  return l.isFile()&&r.isFile()&&l.ino!==0n&&l.dev===r.dev&&l.ino===r.ino;
 }catch{return false;}
}
/** Normalize URL hosts before checking textual provenance; ConfigMap is not Figma. */
function figmaProvenance(value:unknown):boolean{
 if(typeof value!=='string')return false;
 const official=(raw:string)=>{
  try{
   const normalized=raw.replace(/\\/g,'/'),url=normalized.startsWith('//')?new URL(normalized,'https://source.invalid'):new URL(normalized);
   const host=url.hostname.toLowerCase().replace(/\.$/,'');
   return ['https:','http:'].includes(url.protocol)&&(host==='figma.com'||host.endsWith('.figma.com'));
  }catch{return false;}
 };
 // Whole references use the same absolute URL parsing as receipt plans. Scan
 // labelled references too, including the ASCII controls removed by URL parsing.
 let found=official(value);
 for(const match of value.matchAll(/(?:https?:[\\/]*|[\\/]{2})[^ <>"'\])\f\v]+/gi))if(official(match[0]))found=true;
 // Keep normal whitespace boundaries for labels, so the next line's source
 // label is not swallowed into a preceding, unrelated URL.
 const labels=value.replace(/(?:https?:[\\/]*|[\\/]{2})[^\s<>"'\])]+/gi,()=> ' ');
 return found||/(?:^|[^A-Za-z0-9])figma(?:agent|spec|design)?(?:$|[^A-Za-z0-9])/i.test(labels);
}
/** Signal comes from provenance, not tested runtime framework or a filename alone. */
export function needsFigmaComparison(batch:Batch,issue:Issue):boolean{
 if(issue.source==='rd-pm'||issue.disposition!=='draft')return false;
 const provenance=[...issue.expectedSourceRefs,...issue.attachments.flatMap(a=>a.sourceRefs),...(Array.isArray(issue.reproduction?.sourceRefs)?issue.reproduction.sourceRefs:[]),...(Array.isArray(issue.reproduction?.replay?.evidenceRefs)?issue.reproduction.replay.evidenceRefs:[]),...(Array.isArray(issue.reproduction?.semanticReview?.assets)?issue.reproduction.semanticReview.assets:[]).flatMap(a=>a?[a.ref,a.locator]:[]),...batch.findings.filter(f=>issue.findingIds.includes(f.id)).flatMap(f=>f.sourceRefs)];
 return issue.findingAgent==='figma'||!!issue.figmaComparison||provenance.some(figmaProvenance);
}
export function figmaPreparationGaps(batch:Batch,issue:Issue):string[]{
 if(issue.disposition!=='draft')return [];
 if(issue.findingAgent!==undefined&&!['figma','spec','exploration','manual'].includes(issue.findingAgent))return ['Unsupported findingAgent; preserve the actual finding provenance'];
 if(issue.source==='rd-pm'&&issue.findingAgent==='figma')return ['Figma Agent findings cannot use the RD verbatim exemption'];
 if(!needsFigmaComparison(batch,issue))return [];
 const c=issue.figmaComparison;
 if(!c)return ['Figma finding requires comparison applicability and reviewed Actual / Figma PNG'];
 if(!['layout','appearance','interaction'].includes(c.category))return ['Figma comparison category missing/unsupported'];
 if(c.category==='interaction'&&c.notApplicable&&text(c.notApplicable.reason)&&refs(c.notApplicable.sourceRefs)&&!c.receipt)return [];
 if(!c.receipt)return ['Figma visual finding requires a measured/layout or appearance comparison receipt'];
 if(c.notApplicable)return ['Figma comparison cannot be both delivered and not applicable'];
 if(c.category!=='interaction'&&c.receipt.plan?.mode!==c.category)return ['Figma comparison category differs from reviewed plan'];
 return [];
}
export function figmaReceiptPaths(issue:Issue):string[]{
 const r=issue.figmaComparison?.receipt;return r?[r.plan?.actual?.path,r.plan?.expected?.path,r.image?.path].filter(text):[];
}
export function figmaIssueGaps(issue:Issue,base:string,io=new RunFiles()):string[]{
 const c=issue.figmaComparison;if(!c)return [];
 if(issue.source==='rd-pm')return ['RD verbatim transfer must not manufacture QA Figma comparison'];
 if(!['layout','appearance','interaction'].includes(c.category))return ['Invalid Figma comparison category'];
 if(c.category==='interaction'&&c.notApplicable&&text(c.notApplicable.reason)&&refs(c.notApplicable.sourceRefs)&&!c.receipt)return [];
 if(!c.receipt)return ['Figma comparison receipt missing'];
 const r=c.receipt,gaps=comparisonReceiptGaps(r,base,io);
 if(c.notApplicable||c.category!=='interaction'&&r.plan?.mode!==c.category)gaps.push('Figma comparison applicability/plan conflict');
 if(r.plan?.id!==issue.id||r.plan?.fullBuild!==issue.fullBuild)gaps.push('Figma comparison issue/build differs from filed issue');
 const assets=Array.isArray(issue.reproduction?.semanticReview?.assets)?issue.reproduction.semanticReview.assets:[];
 if(!refs(r.plan?.expected?.sourceRefs)||!assets.some(a=>a&&a.scope==='expected'&&a.sha256===r.plan.expected.sha256&&r.plan.expected.sourceRefs.includes(a.ref)&&issue.expectedSourceRefs.includes(a.ref)))gaps.push('Figma comparison Expected PNG is not bound to semantic issue sources');
 if(!refs(r.plan?.actual?.sourceRefs)||!assets.some(a=>a&&a.scope==='actual'&&a.sha256===r.plan.actual.sha256&&a.build===issue.fullBuild&&r.plan.actual.sourceRefs.includes(a.ref)&&Array.isArray(issue.reproduction?.replay?.evidenceRefs)&&issue.reproduction.replay.evidenceRefs.includes(a.ref)))gaps.push('Figma comparison Actual PNG is not bound to semantic replay/build');
 const a=text(r.image?.path)?issue.attachments.find(a=>sameComparisonPath(base,a.path,r.image.path)):undefined;
 if(!a||a.archivedIn||a.visuallyChecked!==true)gaps.push('Reviewed comparison PNG missing from delivery inventory');
 if(a?.embeddedIn&&!(a.embeddedIn.kind==='html-image'&&Array.isArray(issue.humanDelivery?.images)&&issue.humanDelivery.images.some(im=>im&&sameComparisonPath(base,im.path,a.path)&&im.sha256===r.image.sha256)))gaps.push('Comparison PNG is not a verified HTML image member');
 gaps.push(...comparisonDuplicateGaps(r,base,issue.attachments,issue.humanDelivery,io));
 return gaps;
}
/** Identify duplicate delivery by bytes, including a renamed PNG already embedded in HTML. */
export function comparisonDuplicateGaps(r:FigmaComparisonReceipt,base:string,attachments:{path:string;archivedIn?:unknown;embeddedIn?:unknown}[],human?:{htmlPath:string;images:{path:string;sha256:string}[]},io=new RunFiles()):string[]{
 if(!sha(r.image?.sha256))return [];
 let size:number;try{size=fs.statSync(path.resolve(base,r.image.path)).size;}catch{return [];}
 const same=attachments.filter(a=>!a.archivedIn&&!a.embeddedIn).filter(a=>{try{const file=path.resolve(base,a.path);return fs.statSync(file).size===size&&io.hash(file)===r.image.sha256;}catch{return false;}});
 const embedded=Array.isArray(human?.images)&&human.images.some(im=>im?.sha256===r.image.sha256)&&attachments.some(a=>sameComparisonPath(base,a.path,human.htmlPath)&&!a.archivedIn&&!a.embeddedIn);
 return same.length+(embedded?1:0)>1?['Figma comparison duplicate delivery: retain one direct PNG or the verified HTML member']:[];
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){
 try{const [command,file,out]=process.argv.slice(2);need(file,'Usage: figma-comparison.ts prepare plan.json NEW-dir | check receipt.json');const input=JSON.parse(fs.readFileSync(file,'utf8')),base=path.dirname(path.resolve(file));
  if(command==='prepare'){need(out,'New output directory required');const r=prepareFigmaComparison(input,base,path.resolve(out));console.log(JSON.stringify({image:r.image,review:'pending actual visual inspection',remoteMutation:false}));}
  else if(command==='check'){const io=new RunFiles(),gaps=comparisonReceiptGaps(input,base,io);io.verifyStable();console.log(JSON.stringify({gaps,remoteMutation:false}));if(gaps.length)process.exitCode=2;}
  else throw Error('Unknown command');
 }catch(e){console.error(String(e));process.exitCode=1;}
}
