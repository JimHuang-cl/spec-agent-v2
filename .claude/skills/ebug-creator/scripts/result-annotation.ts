export type ResultAnnotation={width:number;height:number;boxes:{x:number;y:number;width:number;height:number}[];visuallyChecked:boolean;sourceRefs:string[]};
export function imageSize(b:Buffer):{width:number;height:number}{
 if(b.subarray(0,8).toString('hex')==='89504e470d0a1a0a'&&b.length>=24)return {width:b.readUInt32BE(16),height:b.readUInt32BE(20)};
 if(b[0]===255&&b[1]===216){let at=2;while(at+4<=b.length){if(b[at++]!==255)throw Error('Invalid JPEG marker');while(b[at]===255)at++;const marker=b[at++];if(marker===0xd9||marker===0xda)break;const length=b.readUInt16BE(at);if(length<2||at+length>b.length)break;if([0xc0,0xc1,0xc2,0xc3,0xc5,0xc6,0xc7,0xc9,0xca,0xcb,0xcd,0xce,0xcf].includes(marker)&&length>=7)return{height:b.readUInt16BE(at+3),width:b.readUInt16BE(at+5)};at+=length;}}
 if(b.subarray(0,4).toString()==='RIFF'&&b.subarray(8,12).toString()==='WEBP'){
  const kind=b.subarray(12,16).toString();if(kind==='VP8X'&&b.length>=30)return {width:b.readUIntLE(24,3)+1,height:b.readUIntLE(27,3)+1};
  if(kind==='VP8 '&&b.length>=30&&b.subarray(23,26).toString('hex')==='9d012a')return{width:b.readUInt16LE(26)&0x3fff,height:b.readUInt16LE(28)&0x3fff};
  if(kind==='VP8L'&&b.length>=25&&b[20]===0x2f){const n=b.readUInt32LE(21);return{width:(n&0x3fff)+1,height:((n>>>14)&0x3fff)+1};}
 }
 throw Error('Unsupported image dimensions for Result annotation');
}
export function annotationBoxes(a:ResultAnnotation|undefined,bytes:Buffer):{left:number;top:number;width:number;height:number}[]{
 if(!a||a.visuallyChecked!==true||!Array.isArray(a.sourceRefs)||!a.sourceRefs.length||!a.sourceRefs.every(x=>typeof x==='string'&&x.trim()))throw Error('Primary Result requires visually checked red boxes and source refs');
 const size=imageSize(bytes);if(size.width!==a.width||size.height!==a.height||a.width<=0||a.height<=0)throw Error('Result annotation dimensions differ from original');
 if(!Array.isArray(a.boxes)||!a.boxes.length||a.boxes.length>20)throw Error('Result requires 1–20 boxes');
 return a.boxes.map(r=>{if(![r.x,r.y,r.width,r.height].every(Number.isSafeInteger)||r.x<0||r.y<0||r.width<=0||r.height<=0||r.x+r.width>a.width||r.y+r.height>a.height)throw Error('Result red box outside original image');const n=(x:number,total:number)=>Number((100*x/total).toFixed(6));return{left:n(r.x,a.width),top:n(r.y,a.height),width:n(r.width,a.width),height:n(r.height,a.height)};});
}
export const boxSpans=(boxes:ReturnType<typeof annotationBoxes>)=>boxes.map(b=>`<span class="issue-box" style="left:${b.left}%;top:${b.top}%;width:${b.width}%;height:${b.height}%"></span>`).join('');
