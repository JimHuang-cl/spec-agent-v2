import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
export type GuideSegment={start:number;end:number;speed:number;kind:'operation'|'wait'|'result';label:string;sourceRefs:string[];visuallyChecked?:boolean};
export type GuidePlan={source:string;sourceSha256:string;durationSeconds:number;segments:GuideSegment[]};
export function guideTimeline(plan:GuidePlan) {
  if (!Number.isFinite(plan.durationSeconds)||plan.durationSeconds<=0||!plan.segments.length) throw Error('Invalid guide duration/segments');
  let original=0,output=0;
  const timeline=plan.segments.map(s=>{
    if(![s.start,s.end,s.speed].every(Number.isFinite)||Math.abs(s.start-original)>.002||s.end<=s.start||s.speed<1||s.speed>16||!['operation','wait','result'].includes(s.kind)||!s.label||!s.sourceRefs.length)throw Error('Guide must cover source in order without gaps, drops or invalid speed');
    if(s.speed!==1&&(s.kind!=='wait'||s.visuallyChecked!==true))throw Error('Accelerate only visually checked unchanged waits');
    const outputStart=output;output+=(s.end-s.start)/s.speed;original=s.end;
    return {...s,outputStart,outputEnd:output};
  });
  if(Math.abs(original-plan.durationSeconds)>.002)throw Error('Guide must preserve complete original span');
  return timeline;
}
/** Approximate chapter positions; final encoded frame rounding is checked separately. */
export function guideChapters(plan:GuidePlan) {
  const timeline=guideTimeline(plan);
  return timeline.filter((s,n)=>n===0||s.label!==timeline[n-1].label).map(s=>({seconds:s.outputStart,label:s.label,sourceRefs:[...s.sourceRefs]}));
}
export function guideRecordingGaps(plan:GuidePlan,recording:{durationSeconds:number;index:{seconds:number;label:string}[]}):string[] {
  const timeline=guideTimeline(plan),chapters=guideChapters(plan),gaps:string[]=[];
  // Encoding each segment at30fps can add at most one frame per boundary.
  const roundingAllowance=Math.max(.1,timeline.length/30);
  if(!Number.isFinite(recording.durationSeconds)||Math.abs(recording.durationSeconds-timeline.at(-1)!.outputEnd)>roundingAllowance)gaps.push('Guide duration differs from source speed plan');
  if(!Array.isArray(recording.index)||recording.index.length!==chapters.length||chapters.some((c,n)=>{const actual=recording.index[n];return !actual||actual.label!==c.label||!Number.isFinite(actual.seconds)||Math.abs(actual.seconds-c.seconds)>Math.max(.1,timeline.filter(s=>s.outputStart<c.seconds).length/30);}))gaps.push('Guide chapter index differs from source speed plan');
  return gaps;
}
export function createGuide(plan:GuidePlan,output:string,ffmpeg:string) {
  const timeline=guideTimeline(plan),hash=(b:Buffer)=>createHash('sha256').update(b).digest('hex');
  if(hash(fs.readFileSync(plan.source))!==plan.sourceSha256)throw Error('Original recording hash mismatch');
  if(fs.existsSync(output)||fs.existsSync(output+'.segments')||fs.existsSync(output+'.json'))throw Error('Refuse overwriting guide/work directory/receipt');
  const work=output+'.segments';fs.mkdirSync(work,{recursive:true});
  const run=(args:string[])=>{const r=spawnSync(ffmpeg,args,{encoding:'utf8',windowsHide:true});if(r.status!==0)throw Error(r.stderr||'FFmpeg failed');};
  for(const [n,s] of timeline.entries()) {
    if(!/^[A-Za-z0-9 .()_/>+-]+$/.test(s.label))throw Error('Use plain ASCII overlay labels; localize review captions separately');
    const label=`${s.label}  |  ${s.speed===1?'NORMAL 1x':'WAIT '+s.speed+'x'}  |  SOURCE ${s.start.toFixed(1)}-${s.end.toFixed(1)}s`;
    run(['-v','error','-n','-ss',String(s.start),'-t',String(s.end-s.start),'-i',plan.source,'-an','-vf',`setpts=(PTS-STARTPTS)/${s.speed},fps=30,pad=iw:ih+64:0:0:color=black,drawtext=font=Arial:text='${label}':fontcolor=white:fontsize=26:x=20:y=h-48`,'-c:v','libx264','-preset','fast','-crf','23','-pix_fmt','yuv420p','-threads','2',path.join(work,`${n}.mp4`)]);
  }
  fs.writeFileSync(path.join(work,'concat.txt'),timeline.map((_,n)=>`file '${n}.mp4'`).join('\n'));
  run(['-v','error','-n','-f','concat','-safe','0','-i',path.join(work,'concat.txt'),'-c','copy','-movflags','+faststart',output]);
  if(hash(fs.readFileSync(plan.source))!==plan.sourceSha256)throw Error('Original changed during guide generation');
  const receipt={...plan,timeline,output,sourceDurationSeconds:plan.durationSeconds,outputDurationSeconds:timeline.at(-1)!.outputEnd,sha256:hash(fs.readFileSync(output)),limitations:['Derived navigation copy; original unmodified and retained','No audio in navigation copy; source remains authoritative','Planned output time is approximate until probe; frame rounding may differ','Times derive from segment boundaries; review output visually before distribution']};
  fs.writeFileSync(output+'.json',JSON.stringify(receipt,null,2));return receipt;
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  try {const [config,output,ffmpeg]=process.argv.slice(2);const plan=JSON.parse(fs.readFileSync(config,'utf8'));console.log(JSON.stringify(createGuide(plan,path.resolve(output),ffmpeg),null,2));}
  catch(e){console.error(String(e));process.exitCode=1;}
}
