import fs from 'node:fs';import path from 'node:path';import {createHash} from 'node:crypto';
import {encodePngBytes,fillRect,drawText,type PngImage} from '../scripts/highlight.ts';
import type {FigmaComparisonPlan} from '../scripts/figma-comparison.ts';
const hash=(b:Buffer)=>createHash('sha256').update(b).digest('hex');
/** Explicitly synthetic engineering fixture; never product evidence or human authority. */
export function syntheticFigmaPlan(base:string,id='SYNTHETIC-FIGMA',build='25.0.1102.0'):FigmaComparisonPlan{
 const files=['figma-actual.synthetic.png','figma-expected.synthetic.png'];
 const buffers=files.map((name,n)=>{
  const scale=n?2:1,image:PngImage={width:300*scale,height:128*scale,rgba:Buffer.alloc(300*128*scale*scale*4)};
  fillRect(image,0,0,image.width,image.height,[38,41,48]);
  const row=n?28:20,label=n?36:28;
  ['BACKGROUND FILL','BACKGROUND REMOVER','CHROMA KEY'].forEach((text,i)=>{
   drawText(image,text,label*scale,(14+i*32)*scale,2*scale,[175,190,205]);
   fillRect(image,row*scale,(38+i*32)*scale,(282-row)*scale,scale,[65,69,76]);
  });
  fillRect(image,180*scale,100*scale,10*scale,6*scale,[50,90,160]);
  drawText(image,'SYNTHETIC ONLY',155*scale,117*scale,scale,[230,230,230]);
  const bytes=encodePngBytes(image);fs.writeFileSync(path.join(base,name),bytes,{flag:'wx'});return bytes;
 });
 const url='https://www.figma.com/design/SYNTHETIC/Fixture?node-id=1-2';
 return {policy:'figma-comparison-v1',id,title:'SYNTHETIC / SIDEBAR INSETS',summary:'Synthetic fixture only - no product run or remote approval.',mode:'layout',fullBuild:build,environment:'SYNTHETIC WINDOWS 100 PERCENT / FIGMA EXPORT 2X',baselineLabel:'SIDEBAR LEFT EDGE',displayScale:2,
 actual:{path:files[0],sha256:hash(buffers[0]),crop:{x:12,y:4,width:260,height:110},pixelsPerUnit:1,baseline:{x:12,y:4},capturedAt:'2026-11-05T01:00:00Z',sourceRefs:['synthetic-capture'],scaleEvidenceRefs:['synthetic native 1 pixel per UI unit']},
 expected:{path:files[1],sha256:hash(buffers[1]),crop:{x:24,y:8,width:520,height:220},pixelsPerUnit:2,baseline:{x:24,y:8},capturedAt:'2026-11-05T01:00:00Z',sourceRefs:[url],scaleEvidenceRefs:['synthetic Figma export 2 source pixels per design unit'],figmaUrl:url,nodeId:'1:2'},
 measurements:[{id:'ROW',label:'ROW INSET',axis:'x',actual:{from:12,to:20,at:108},expected:{from:24,to:56,at:216},sourceRefs:['synthetic coordinate observations']},{id:'LABEL',label:'LABEL INSET',axis:'x',actual:{from:12,to:28,at:8},expected:{from:24,to:72,at:16},sourceRefs:['synthetic coordinate observations']}]
 };
}
