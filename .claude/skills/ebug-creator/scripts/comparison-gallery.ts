import {annotationBoxes,type ResultAnnotation}from'./result-annotation.ts';
import {imageSize} from './result-annotation.ts';
import type {CropRect}from'./highlight.ts';
export type FocusRegion=CropRect&{visuallyChecked:boolean;sourceRefs:string[]};
export type ImageMoment={recording?:{file:string;seconds:number;timeline:'original'|'guide'};projectPosition?:string;previewTimecode?:string;note:string;sourceRefs:string[]};
export type ComparisonExtras={focus?:FocusRegion;comparisonId?:string;moment?:ImageMoment;number?:number;supportingFor?:string;stepNumber?:number};
export type ComparisonImage=ComparisonExtras&{path:string;tag:string;caption:string;sourceRefs:string[];annotation?:ResultAnnotation};
const refs=(v:unknown)=>Array.isArray(v)&&v.length>0&&v.every(x=>typeof x==='string'&&x.trim());
const text=(v:unknown):v is string=>typeof v==='string'&&Boolean(v.trim())&&!/[\r\n]/.test(v);
const need=(v:unknown,m:string)=>{if(!v)throw Error(m);};
const esc=(s:string)=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
export const comparisonRequested=(images:ComparisonImage[])=>images.some(im=>['Before','After'].includes(im.tag)||im.focus||im.moment||im.stepNumber!==undefined);
/** Equal pixel canvases avoid independent fit-to-width scaling. Content scale still needs visual review. */
export function commonCanvasGaps(images:ComparisonImage[],read:(name:string)=>Buffer):string[]{
 const g:string[]=[];
 for(const before of images.filter(im=>im.tag==='Before'&&!im.supportingFor)){
  const after=images.find(im=>im.tag==='After'&&im.comparisonId===before.comparisonId&&!im.supportingFor);
  if(!after){g.push('Missing After canvas');continue;}
  try{const a=imageSize(read(before.path)),b=imageSize(read(after.path));if(a.width!==b.width||a.height!==b.height)g.push('Before/After require a common pixel canvas; preserve originals and label any padding/derivation');}catch{g.push('Comparison canvas dimensions unavailable');}
 }
 return g;
}
export function comparisonOrder<T extends ComparisonImage>(images:T[]):T[]{
 const mains=images.filter(im=>!im.supportingFor),pairs=new Map<string,T[]>();
 for(const im of images)need(typeof im.caption==='string'&&im.caption.trim()&&refs(im.sourceRefs),'Comparison image caption/source refs required');
 for(const im of mains){
  if(im.focus)need(im.tag!=='Spec'&&im.focus.visuallyChecked===true&&refs(im.focus.sourceRefs),'Focus requires a reviewed actual-image region and refs');
  if(im.moment){const m=im.moment;need(text(m.note)&&refs(m.sourceRefs),'Time labels require note/source refs');if(m.recording)need(text(m.recording.file)&&validRecordingSeconds(m.recording.seconds)&&['original','guide'].includes(m.recording.timeline),'Invalid recording time/file');if(m.projectPosition!==undefined)need(text(m.projectPosition),'Project position must be explicit text');if(m.previewTimecode!==undefined)need(validPreviewTimecode(m.previewTimecode),'Preview timecode required as observed; do not infer FPS');}
  if(['Before','After'].includes(im.tag)){need(typeof im.comparisonId==='string'&&/^[A-Za-z0-9][A-Za-z0-9_-]*$/.test(im.comparisonId),'Before/After require a comparison ID');const list=pairs.get(im.comparisonId!)??[];list.push(im);pairs.set(im.comparisonId!,list);}else need(!im.comparisonId,'Only Before/After can form an observed comparison; Expected is separate');
 }
 for(const list of pairs.values())need(list.length===2&&list.filter(x=>x.tag==='Before').length===1&&list.filter(x=>x.tag==='After').length===1,'Comparison requires exactly one Before and one After');
 const groups:{images:T[];step?:number}[]=[];
 const seen=new Set<string>();
 for(const image of mains){
  const id=image.comparisonId;
  if(id&&seen.has(id))continue;
  if(id)seen.add(id);
  const pair=id?pairs.get(id):undefined;
  const members=pair?[pair.find(x=>x.tag==='Before')!,pair.find(x=>x.tag==='After')!]:[image];
  const steps=members.flatMap(x=>x.stepNumber===undefined?[]:[x.stepNumber]);
  need(steps.every(n=>Number.isSafeInteger(n)&&n>0),'Step number must be a positive integer');
  need(new Set(steps).size<=1,'Before/After must refer to the same reproduction step');
  groups.push({images:members,step:steps[0]});
 }
 const numbered=groups.filter(group=>group.step!==undefined).sort((a,b)=>a.step!-b.step!);
 let next=0;
 return groups.flatMap(group=>(group.step===undefined?group:numbered[next++]).images);
}
const validRecordingSeconds=(v:unknown):v is number=>typeof v==='number'&&Number.isFinite(v)&&v>=0&&Number.isSafeInteger(Math.round(v*1000));
const validPreviewTimecode=(v:unknown)=>typeof v==='string'&&/^\d{2,}:\d{2}:\d{2}:\d{2,}$/.test(v)&&Number(v.split(':')[1])<60&&Number(v.split(':')[2])<60;
export function recordingTime(seconds:number){need(validRecordingSeconds(seconds),'Invalid recording clock');const ms=Math.round(seconds*1000),s=Math.floor(ms/1000),h=Math.floor(s/3600),m=Math.floor(s%3600/60),n=s%60;return(h?String(h).padStart(2,'0')+':':'')+String(m).padStart(2,'0')+':'+String(n).padStart(2,'0')+(ms%1000?'.'+String(ms%1000).padStart(3,'0'):'');}
export const comparisonStylesV1='.comparison-pair{grid-column:1/-1;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px}.comparison-pair .evidence-frame{width:100%}.comparison-pair .evidence-frame img{width:100%;max-height:none}.time-label{font-size:14px;color:#475569;margin:6px 0;overflow-wrap:anywhere}.phase-note{font-size:14px;color:#647180}.full-source{grid-column:1/-1}.full-source summary{cursor:pointer;padding:12px;border:1px solid #e7ebef;border-radius:10px}.issue-box::before{content:attr(data-number);position:absolute;left:-3px;top:-20px;background:#a11212;color:#fff;font:700 13px/18px system-ui;min-width:20px;text-align:center;border-radius:3px}@media(max-width:700px){.comparison-pair{grid-template-columns:1fr}}';
export const comparisonStyles='.evidence-zoom{padding-top:22px}.lightbox-view{padding-top:22px}'+comparisonStylesV1;
export function numberedBoxes(boxes:ReturnType<typeof annotationBoxes>,number:number){return boxes.map(b=>`<span class="issue-box" data-number="${number}" style="left:${b.left}%;top:${b.top}%;width:${b.width}%;height:${b.height}%"></span>`).join('');}
function mime(b:Buffer){if(b.subarray(0,8).toString('hex')==='89504e470d0a1a0a')return'image/png';if(b[0]===255&&b[1]===216)return'image/jpeg';if(b.subarray(0,4).toString()==='RIFF'&&b.subarray(8,12).toString()==='WEBP')return'image/webp';throw Error('Unsupported comparison image');}
export function comparisonGallery(images:ComparisonImage[],read:(name:string)=>Buffer,split=false,clarify=false,stepsText?:string[],preconditions?:string,compactPairCaptions=false):string{
 const mains=comparisonOrder(images);need(mains.length>0,'Comparison gallery needs evidence');mains.forEach((im,n)=>need(im.number===n+1,'Image numbers must follow display order'));
 const full=images.filter(im=>im.supportingFor);for(const im of full){const parent=mains.find(p=>p.path===im.supportingFor);need(parent?.focus&&im.tag===parent.tag&&im.number===parent.number&&!im.focus&&!im.annotation&&!im.comparisonId&&!im.moment,'Full source must match a focused main image');}
 for(const im of mains)need(full.filter(x=>x.supportingFor===im.path).length===(im.focus?1:0),'Focused image needs exactly one retained full source');
 const figure=(im:ComparisonImage)=>{need(Number.isInteger(im.number)&&im.number!>0&&im.number!<10000,'Image number invalid');const b=read(im.path),boxes=im.annotation?annotationBoxes(im.annotation,b):[],data=`data:${mime(b)};base64,${b.toString('base64')}`,phase=im.supportingFor?'完整來源':im.tag==='Before'?'操作前':im.tag==='After'?'操作後':im.tag==='Result'?'實際結果':im.tag==='Expected'?'預期依據':'規格',label=clarify?`${phase}｜${im.caption}`:`${im.number} · [${im.tag}] ${phase}｜${im.caption}`;
 const compact=compactPairCaptions&&Boolean(im.comparisonId);
 const source=compact?im.caption.match(/^步驟\s*(\d+)\s*[·｜|：:]\s*/):null;
 const description=source?im.caption.slice(source[0].length):im.caption;
 const measured=compact?description.match(/^(\d+)\s*[×xX]\s*(\d+)(?=$|[。；;，,·｜\s])/):null;
 const observation=measured?description.slice(measured[0].length).replace(/^[。；;，,·｜\s]+/,''):description;
 const sourceStep=source?.[1]??im.stepNumber;
 const heading=sourceStep===undefined?phase:`${phase} · 步驟 ${sourceStep}`;
 const canvas=compact&&!measured?imageSize(b):undefined;
 const dimensions=measured?`${measured[1]} × ${measured[2]}`:canvas?`圖片尺寸 ${canvas.width} × ${canvas.height}`:'';
 const pairCaption=compact?`<strong>${esc(heading)}</strong><p class="time-label">${esc(dimensions)}</p>${observation?`<p class="phase-note">${esc(observation)}</p>`:''}`:'';
 const m=im.moment,clock=m?.recording?`錄影位置（${m.recording.timeline==='original'?'原片':'導覽版'}）：${esc(m.recording.file)} · ${recordingTime(m.recording.seconds)}`:'錄影位置：未提供',time=im.supportingFor||!['Before','After'].includes(im.tag)&&!m?'':`<p class="time-label">${clock}</p><p class="time-label">專案位置：${esc(m?.projectPosition??'未提供')}</p>${m?.previewTimecode?`<p class="time-label">預覽時間碼：${esc(m.previewTimecode)}</p>`:''}<p class="phase-note">${esc(m?.note??'未提供時間來源；不能據此推定重現時序。')}</p>`;
 const visibleTime=stepsText===undefined?time:im.supportingFor?'':[
  m?.recording?`<p class="time-label">${clock}</p>`:'',
  m?.projectPosition?`<p class="time-label">專案位置：${esc(m.projectPosition)}</p>`:'',
  m?.previewTimecode?`<p class="time-label">預覽時間碼：${esc(m.previewTimecode)}</p>`:'',
  m?.note?`<p class="phase-note">${esc(m.note)}</p>`:'',
 ].join('');
 const action=im.stepNumber===undefined?undefined:stepsText?.[im.stepNumber-1];
 const step=preconditions!==undefined||im.stepNumber===undefined||clarify&&im.comparisonId?'':`<p class="time-label">重現步驟 ${im.stepNumber}${action?`｜${esc(action)}`: ''}</p>`;
 const walkthrough=preconditions!==undefined&&!im.comparisonId&&!im.supportingFor;
 const captionHeading=im.tag==='Spec'?'[Spec] 規格':im.tag==='Expected'?'[Expected] 預期依據':'畫面觀察';
 const caption=walkthrough?`<figcaption><strong>${captionHeading}</strong> ${esc(im.caption)}${visibleTime}</figcaption>`:'';
 return `<figure>${walkthrough?'':`<figcaption>${compact?pairCaption:`<strong>${esc(label)}</strong>${step}${visibleTime}`}</figcaption>`}<button type="button" class="evidence-zoom" data-evidence-zoom data-figure-number="${im.number}" data-boxes="${esc(JSON.stringify(boxes))}" aria-label="放大 ${esc(label)}"><span class="evidence-frame"><img src="${data}" alt="${esc(label)}">${numberedBoxes(boxes,im.number!)}</span></button>${caption}</figure>`;};
 const groups:string[]=[],seen=new Set<string>();for(const im of mains){if(im.comparisonId){if(seen.has(im.comparisonId))continue;seen.add(im.comparisonId);groups.push(`<div class="comparison-pair" data-comparison="${esc(im.comparisonId)}">${mains.filter(x=>x.comparisonId===im.comparisonId).map(figure).join('')}</div>`);}else groups.push(figure(im));}
 const original=(im:ComparisonImage)=>`<details class="full-source"><summary>${im.number} · 查看完整來源圖（保留原始內容）</summary>${figure(im)}</details>`;
 if(!split||seen.size===0)return groups.join('')+full.map(original).join('');
 const paired=mains.filter(im=>im.comparisonId);
 const pairedPaths=new Set(paired.map(im=>im.path));
 const steps=new Set(paired.flatMap(im=>im.stepNumber===undefined?[]:[im.stepNumber]));
 const comparison=groups.filter(group=>group.startsWith('<div class="comparison-pair"'));
 const process=mains.filter(im=>!im.comparisonId);
 const linkedSteps=[...steps].filter(n=>process.some(im=>im.stepNumber===n));
 const stepLinks=preconditions===undefined?'':linkedSteps.map(n=>`<p class="full-source"><a href="#step-${n}">查看步驟 ${n} 的截圖</a></p>`).join('');
 const comparisonSection=`<section class="evidence-group" id="before-after"><h3>Before／After｜操作前後對照</h3>${clarify&&preconditions===undefined?'<p class="full-source">先比較變化。下方重現步驟截圖依操作順序排列。</p>':''}${comparison.join('')}${stepLinks}${full.filter(im=>pairedPaths.has(im.supportingFor!)).map(original).join('')}</section>`;
 if(!process.length)return comparisonSection;
 if(preconditions!==undefined){
  const render=(im:ComparisonImage)=>figure(im)+full.filter(source=>source.supportingFor===im.path).map(original).join('');
  const rows=(stepsText??[]).map((action,index)=>{
   const number=index+1;
   const link=steps.has(number)?'<p><a href="#before-after">查看前後對照</a></p>':'';
   return `<li id="step-${number}"><h4>步驟 ${number}</h4><p>${esc(action)}</p>${process.filter(im=>im.stepNumber===number).map(render).join('')}${link}</li>`;
  });
  const unassigned=process.filter(im=>im.stepNumber===undefined);
  return comparisonSection+`<section class="evidence-group"><h3>前置條件</h3><p class="full-source">${esc(preconditions)}</p><a class="full-source" href="#walkthrough">跳至逐步重現</a></section><section class="evidence-group" id="walkthrough"><h3>逐步重現</h3><ol class="walkthrough">${rows.join('')}</ol>${unassigned.length?`<div class="full-source"><h4>補充截圖</h4>${unassigned.map(render).join('')}</div>`:''}</section>`;
 }

 const processFigures=process.map(im=>{
  const link=im.stepNumber!==undefined&&steps.has(im.stepNumber)?'<p><a href="#before-after">查看操作前後對照</a></p>':'';
  return figure(im).replace('</figcaption>',link+'</figcaption>');
 });
 return comparisonSection+`<section class="evidence-group"><h3>Step by Step｜重現步驟截圖</h3>${processFigures.join('')}${full.filter(im=>!pairedPaths.has(im.supportingFor!)).map(original).join('')}</section>`;
}
export function comparisonMetadata(images:(ComparisonImage&{sha256?:string;originalSha256?:string})[]):string{return '\n## Comparison presentation metadata\n```json\n'+JSON.stringify(images.map(im=>({path:im.path,sha256:im.sha256,originalSha256:im.originalSha256,tag:im.tag,caption:im.caption,sourceRefs:im.sourceRefs,focus:im.focus??null,annotation:im.annotation??null,comparisonId:im.comparisonId??null,moment:im.moment??null,number:im.number??null,supportingFor:im.supportingFor??null,...(im.stepNumber===undefined?{}:{stepNumber:im.stepNumber})})),null,2)+'\n```\n';}
