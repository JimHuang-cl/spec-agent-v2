import test from 'node:test';
import assert from 'node:assert/strict';
import { routingGaps, type MasterRouting } from '../scripts/master-routing.ts';
import { guideTimeline, guideChapters, guideRecordingGaps, type GuidePlan } from '../scripts/video-guide.ts';
import { reviewHeader } from '../scripts/review-header.ts';
import type { Batch } from '../scripts/batch.ts';
test('SubSR routes only to observed same-family/version/build Master TR',()=>{
  const r:MasterRouting={sourceSR:'VDE261005-02',sourceTR:'TR261021-0002',masterSR:'VDE261005-01',masterTR:'TR261021-0001',sourceVersion:'25.0.11',masterVersion:'25.0.11',sourceBuild:'1020',masterBuild:'1020',familyVerified:true,observedRefs:['synthetic family receipt']};
  const t={trCode:r.masterTR,version:r.masterVersion,buildNo:r.masterBuild};
  assert.deepEqual(routingGaps(r,t),[]);
  assert.ok(routingGaps(r,{...t,trCode:r.sourceTR}).length);
  assert.ok(routingGaps({...r,masterBuild:'1022'},t).length);
  assert.ok(routingGaps({...r,familyVerified:false},t).length);
  assert.deepEqual(routingGaps(undefined,t),[],'legacy input compatibility');
});
const plan=():GuidePlan=>({source:'original.mkv',sourceSha256:'a'.repeat(64),durationSeconds:20,segments:[{start:0,end:5,speed:1,kind:'operation',label:'Step 1',sourceRefs:['action']},{start:5,end:15,speed:4,kind:'wait',label:'Wait',sourceRefs:['frames'],visuallyChecked:true},{start:15,end:20,speed:1,kind:'result',label:'Result',sourceRefs:['result']}]});
test('guide preserves complete source order and maps accelerated waits to original time',()=>{
  const t=guideTimeline(plan());assert.equal(t[1].outputStart,5);assert.equal(t[2].outputStart,7.5);assert.equal(t.at(-1)!.outputEnd,12.5);
  assert.throws(()=>guideTimeline({...plan(),segments:plan().segments.slice(1)}),/without gaps/);
  const gap=plan();gap.segments[1].start=6;assert.throws(()=>guideTimeline(gap),/without gaps/);
  const spedOperation=plan();spedOperation.segments[0].speed=4;assert.throws(()=>guideTimeline(spedOperation),/only visually checked/);
  const unchecked=plan();unchecked.segments[1].visuallyChecked=false;assert.throws(()=>guideTimeline(unchecked),/only visually checked/);
  assert.throws(()=>guideTimeline({...plan(),durationSeconds:21}),/complete original/);
});
test('header distinguishes known records from eligible drafts and escapes account/target',()=>{
  const b={id:'synthetic',creator:'<BILL>',method:'browser',creatorProvenance:'observed',maxAttachmentBytes:1,limitSource:'test',findings:[],issues:[{id:'known',disposition:'known',findingIds:[],target:{trCode:'TR1'}},{id:'draft',disposition:'draft',findingIds:[],target:{trCode:'TR2'}}]} as unknown as Batch;
  const h=reviewHeader(b,{known:['known'],draft:[]},'digest');assert.ok(h.includes('&lt;BILL&gt;'));assert.ok(!h.includes('<BILL>'));assert.ok(!h.includes('id="creator-confirm"'));assert.ok(h.includes('<b>1</b>本地無缺口草稿'));assert.ok(h.includes('<b>1</b>已知問題'));assert.ok(!h.includes('id="revision-tools"'));assert.ok(!h.includes('type="radio"'),'no unverified transport switch');
});

test('declared SubSR cannot omit Master receipt or disguise it as self-routing',()=>{
 const source={kind:'subsr' as const,srCode:'SUB',trCode:'SUB-TR',version:'25.0.11',buildNo:'1020'};const target={trCode:'MASTER-TR',version:'25.0.11',buildNo:'1020'};assert.ok(routingGaps(undefined,target,source).length);
 const r:MasterRouting={sourceSR:'SUB',sourceTR:'SUB-TR',masterSR:'MASTER',masterTR:'MASTER-TR',sourceVersion:'25.0.11',masterVersion:'25.0.11',sourceBuild:'1020',masterBuild:'1020',familyVerified:true,observedRefs:['observed family']};assert.deepEqual(routingGaps(r,target,source),[]);assert.ok(routingGaps({...r,masterSR:'SUB'},target,source).length);assert.ok(routingGaps({...r,observedRefs:[' ']},target,source).length);assert.ok(routingGaps(r,target,{...source,srCode:'OTHER-SUB'}).length);assert.ok(routingGaps(r,undefined,source).length);
});

test('Launcher idle4x preserves context/input guards and recomputes downstream chapter times',()=>{
 const p:GuidePlan={source:'synthetic.mkv',sourceSha256:'0'.repeat(64),durationSeconds:50,segments:[{start:0,end:4,speed:1,kind:'operation',label:'Launcher context',sourceRefs:['synthetic']},{start:4,end:34,speed:4,kind:'wait',label:'Launcher idle',sourceRefs:['synthetic full frames'],visuallyChecked:true},{start:34,end:41,speed:1,kind:'operation',label:'Before click',sourceRefs:['synthetic']},{start:41,end:50,speed:1,kind:'operation',label:'Step 1 - Open Project',sourceRefs:['synthetic action']}]};const original=JSON.stringify(p);const timeline=guideTimeline(p);assert.equal(timeline[1].outputStart,4);assert.equal(timeline[1].outputEnd,11.5);assert.equal(timeline[3].outputStart,18.5);assert.equal(timeline.at(-1)!.outputEnd,27.5);assert.equal(JSON.stringify(p),original,'source plan is not rewritten');const wrong=structuredClone(p);wrong.segments[3].speed=4;assert.throws(()=>guideTimeline(wrong),/only visually checked/);
});

test('guide chapter/duration validation rejects a stale pre-Launcher index but tolerates frame rounding',()=>{
 const p:GuidePlan={source:'original.mkv',sourceSha256:'a'.repeat(64),durationSeconds:50,segments:[{start:0,end:4,speed:1,kind:'operation',label:'Context',sourceRefs:['synthetic']},{start:4,end:34,speed:4,kind:'wait',label:'Launcher idle',sourceRefs:['synthetic'],visuallyChecked:true},{start:34,end:41,speed:1,kind:'operation',label:'Guard',sourceRefs:['synthetic']},{start:41,end:50,speed:1,kind:'operation',label:'Open Project',sourceRefs:['synthetic']}]};
 const index=guideChapters(p);assert.equal(index[3].seconds,18.5);assert.deepEqual(guideRecordingGaps(p,{durationSeconds:27.533,index}),[]);const stale=structuredClone(index);stale[3].seconds=41;assert.ok(guideRecordingGaps(p,{durationSeconds:27.533,index:stale}).some(g=>g.includes('index')));assert.ok(guideRecordingGaps(p,{durationSeconds:50,index}).some(g=>g.includes('duration')));assert.ok(guideRecordingGaps(p,{durationSeconds:27.5,index:index.slice(1)}).length);
});
