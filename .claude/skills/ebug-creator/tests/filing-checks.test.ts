import test from 'node:test';
import assert from 'node:assert/strict';
import {filingCheckSummary,filingBindingGaps,filingCheckGaps,linkedReadbackGaps,suggestedOwner,type FilingChecks} from '../scripts/filing-checks.ts';
export const checks=():FilingChecks=>({
 minimal:{status:'not-checked',reason:'Existing replay uses a project; no simplification run authorized.',sourceRefs:[]},
 bilingual:{actualEnglish:'The button is misaligned.',actualChinese:'按鈕未對齊。',expectedEnglish:'The button should align.',expectedChinese:'按鈕應對齊。',reviewed:true,sourceRefs:['synthetic reviewed source']},
 routing:{category:'function',proposedOwner:'RD',reason:'Functional implementation issue.',liveOptionRefs:['synthetic RD option']},
 linked:{status:'none',searchRefs:['synthetic query'],reason:'No related issue in synthetic search.',items:[]}
});
const issue=(c=checks())=>({source:'spec',filingPolicy:'review-v1',filingChecks:c,owner:c.routing.proposedOwner,description:'Result:\n'+c.bilingual.actualEnglish+'\n中文摘要：'+c.bilingual.actualChinese+'\n\nExpect Result:\n'+c.bilingual.expectedEnglish+'\n中文摘要：'+c.bilingual.expectedChinese+'\n\n'});
test('minimal assessment cannot claim simplification without evidence; not checked remains explicit',()=>{
 const c=checks();assert.deepEqual(filingCheckGaps(issue(c)),[]);
 c.minimal.status='confirmed';assert.ok(filingCheckGaps(issue(c)).some(x=>x.includes('Minimal')));
 c.minimal.sourceRefs=['actual simplified replay'];assert.deepEqual(filingCheckGaps(issue(c)),[]);
 c.minimal.status='project-dependent';assert.deepEqual(filingCheckGaps(issue(c)),[]);
 c.minimal.reason='';assert.ok(filingCheckGaps(issue(c)).length);
});
test('bilingual text, strict review boolean, unknown policy and owner changes fail closed',()=>{
 const c=checks();const i=issue(c);i.description=i.description.replace('按鈕未對齊。','沒有問題');assert.ok(filingCheckGaps(i).length);
 (c.bilingual as unknown as {reviewed:unknown}).reviewed='true';assert.ok(filingCheckGaps(issue(c)).length);
 assert.ok(filingCheckGaps({...issue(),filingPolicy:'future'}).length);
 assert.ok(filingCheckGaps({...issue(),owner:'PM'}).length);
 assert.deepEqual(filingCheckGaps({source:'spec',owner:'RD',description:'historical'}),[]);
 assert.deepEqual(filingCheckGaps({source:'rd-pm',filingPolicy:'future',owner:'PM',description:'RD original\r\nunchanged'}),[]);
});
test('routing maps categories, requires live options and supports documented exceptions',()=>{
 for(const [category,owner] of [['function','RD'],['ux','PM'],['translation','PC-Doc'],['advertising','Marketing']] as const){const c=checks();c.routing.category=category;c.routing.proposedOwner=owner;assert.equal(suggestedOwner(category),owner);assert.deepEqual(filingCheckGaps(issue(c)),[]);}
 const c=checks();c.routing.proposedOwner='PM';assert.ok(filingCheckGaps(issue(c)).length);c.routing.overrideReason='Confirmed cross-team ownership';assert.deepEqual(filingCheckGaps(issue(c)),[]);c.routing.liveOptionRefs=[];assert.ok(filingCheckGaps(issue(c)).length);
});
test('related tickets require differences; publication requires actual linked-code readback',()=>{
 const c=checks();c.linked={status:'related',reason:'Different trigger',searchRefs:['search'],items:[{bugCode:'VDE261027P0018',difference:'Different Undo trigger and affected object.',readbackRefs:[]}]};
 assert.deepEqual(filingCheckGaps(issue(c),true),[]);assert.ok(linkedReadbackGaps(c,[]).length);
 c.linked.items[0].readbackRefs=['observed Linked Ebug field'];assert.ok(linkedReadbackGaps(c,[]).length);assert.deepEqual(linkedReadbackGaps(c,['VDE261027P0018']),[]);
 assert.ok(linkedReadbackGaps(c,['VDE261027P0018','VDE261027P0019']).length);
 c.linked.items[0].difference='';assert.ok(filingCheckGaps(issue(c)).length);
 c.linked.status='none';assert.ok(filingCheckGaps(issue(c)).length);assert.ok(linkedReadbackGaps(c,[]).length);
 c.linked.status='unknown';assert.ok(filingCheckGaps(issue(c)).length);
});


test('inherited object keys cannot masquerade as supported routing categories',()=>{
 for(const name of ['constructor','toString','__proto__','hasOwnProperty','unknown']){
  const c=checks();(c.routing as {category:string}).category=name;c.routing.overrideReason='A reason cannot create a new category';
  assert.equal(suggestedOwner(name),undefined);assert.ok(filingCheckGaps(issue(c)).some(g=>g.includes('Routing')));
 }
});
test('linked readback rejects duplicate, malformed and unsupported plans as well as actual-code drift',()=>{
 const c=checks();c.linked={status:'related',searchRefs:['query'],reason:'Related',items:[{bugCode:'VDE261027P0018',difference:'Different trigger',readbackRefs:['actual field']}]};
 assert.deepEqual(linkedReadbackGaps(c,['VDE261027P0018']),[]);
 c.linked.items.push({...c.linked.items[0]});assert.ok(linkedReadbackGaps(c,['VDE261027P0018']).length);
 c.linked.items.pop();c.linked.items[0].difference='';assert.ok(linkedReadbackGaps(c,['VDE261027P0018']).length);
 c.linked.items[0].difference='Different trigger';c.linked.items[0].bugCode='INVALID';assert.ok(linkedReadbackGaps(c,['INVALID']).length);
 c.linked.items[0].bugCode='VDE261027P0018';c.linked.searchRefs=[];assert.ok(linkedReadbackGaps(c,['VDE261027P0018']).length);
});
test('bilingual results must occur once at actual section boundaries and cannot hide in another sentence',()=>{
 const i=issue();assert.ok(filingCheckGaps({...i,description:'Wrong '+i.description}).length);
 assert.ok(filingCheckGaps({...i,description:'Result:\nDifferent text\n\n'+i.description}).length);
 const c=checks();c.bilingual.actualEnglish+='\rInjected';assert.ok(filingCheckGaps(issue(c)).length);
});
test('nested review metadata cannot silently lose outer policy; publication permits only readback additions',()=>{
 const c=checks();const i={source:'spec',filingPolicy:'review-v1',filingChecks:c,humanDelivery:{filingChecks:structuredClone(c)}};
 assert.deepEqual(filingBindingGaps(i),[]);
 assert.ok(filingBindingGaps({...i,filingPolicy:undefined,filingChecks:undefined}).length);
 c.linked={status:'related',reason:'Related',searchRefs:['search'],items:[{bugCode:'VDE261027P0018',difference:'Different trigger',readbackRefs:['new readback']}]};
 i.humanDelivery.filingChecks=structuredClone(c);i.humanDelivery.filingChecks.linked.items[0].readbackRefs=[];
 assert.ok(filingBindingGaps(i).length);assert.deepEqual(filingBindingGaps(i,true),[]);
 c.linked.items[0].difference='Changed approved trigger';assert.ok(filingBindingGaps(i,true).length);
 assert.deepEqual(filingBindingGaps({source:'rd-pm',humanDelivery:{filingChecks:c}}),[]);
});

test('malformed linked items stay readable as gaps instead of crashing review rendering',()=>{
 const c=checks();(c.linked as unknown as {items:unknown}).items='invalid';assert.ok(filingCheckGaps(issue(c)).length);assert.ok(filingCheckSummary(c).includes('缺少關聯清單'));
 (c.linked as unknown as {items:unknown}).items=[null];assert.ok(filingCheckGaps(issue(c)).length);assert.ok(filingCheckSummary(c).includes('關聯資料不完整'));
});
