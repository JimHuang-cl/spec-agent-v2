import test from 'node:test';
import assert from 'node:assert/strict';
import {qtTitleGaps} from '../scripts/task-policy.ts';
import {freshQaTitleSpacingGaps,validateSpecAgentTitle} from '../scripts/spec-agent-title.ts';
import {validate,type Batch} from '../scripts/batch.ts';
import fs from 'node:fs';

test('Qt classification uses only the selected project label, with exact placement/count',()=>{
 const title='PDR25 - [AIAgent][Qt][UI] Test';
 for(const project of ['(123) PowerDirector Qt 25','PDR_Qt_Project','PDR (Qt)'])assert.deepEqual(qtTitleGaps(project,title),[]);
 for(const project of ['PDR Classic','PDR','PDR Non-Qt','PDR SQLite']){
  assert.ok(qtTitleGaps(project,title).length);assert.deepEqual(qtTitleGaps(project,title.replace('[Qt]','')),[]);
 }
 for(const value of [undefined,true,false,''])assert.ok(qtTitleGaps(value,title).length);
 for(const bad of [title.replace('[Qt]',''),title.replace('[Qt]','[Qt][Qt]'),title.replace('[Qt]','[qt]'),title.replace('[Qt]','')+' [Qt]'])assert.ok(qtTitleGaps('PDR Qt',bad).length);
 assert.deepEqual(qtTitleGaps('PDR Qt','PowerDirector 25 - [AIAgent][RD Filed][Qt] Test'),[]);
});

test('batch project wins over actual runtime flags and historical human tag decisions',()=>{
 const b=JSON.parse(fs.readFileSync(new URL('../examples/batch.sample.json',import.meta.url),'utf8')) as Batch;
 const i=b.issues.find(i=>i.disposition==='draft')!;
 i.target.project='Synthetic Qt project';i.target.qt=false;
 i.title=i.title.replace('[AIAgent]','[AIAgent][Qt]');validate(b);
 i.titleTagDecision={includeQt:false,reason:'Historical',userMessageRef:'old',userMessage:'old'};validate(b);
 i.title=i.title.replace('[Qt]','');assert.throws(()=>validate(b),/Qt filing project/);
 i.target.project='Synthetic Classic project';i.target.qt=true;validate(b);
 i.title=i.title.replace('[AIAgent]','[AIAgent][Qt]');assert.throws(()=>validate(b),/Non-Qt filing project/);
});

test('shared title validator checks the supplied filing project',()=>{
 const context={product:'PowerDirector',version:'25',project:'PDR Qt',source:'spec',originPolicy:'exclusive-v1' as const};
 assert.throws(()=>validateSpecAgentTitle('PDR25 - [AIAgent] Test',context),/requires \[Qt\]/);
 assert.doesNotThrow(()=>validateSpecAgentTitle('PDR25 - [AIAgent][Qt] Test',context));
 const classified='PDR25 - [AIAgent][Qt][HDR][DMT][UI][UX] Preview: Secondary window is blank';
 assert.doesNotThrow(()=>validateSpecAgentTitle(classified,context));
 assert.deepEqual(freshQaTitleSpacingGaps(classified,context),[]);
 assert.ok(freshQaTitleSpacingGaps(classified.replace('] Preview',']  Preview'),context).length);
 assert.throws(()=>validateSpecAgentTitle('PDR25 - [AIAgent][Qt] Test',{...context,project:'PDR Classic'}),/Non-Qt/);
});
