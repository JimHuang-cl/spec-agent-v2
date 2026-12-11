import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {descriptionGaps} from '../scripts/description.ts';
import {draftGaps} from '../scripts/check-draft.ts';
import {reviewCard} from '../scripts/review-card.ts';
import type {Issue} from '../scripts/batch.ts';
import {transferGaps} from '../scripts/check-transfer.ts';
import {fileURLToPath} from 'node:url';
const sample=(name:string)=>JSON.parse(fs.readFileSync(new URL('../examples/'+name,import.meta.url),'utf8'));
test('new QA examples validate both functional and UI/UX grading with ordered summaries',()=>{
  for(const name of ['writing.sample.json','writing-functional.sample.json']){
    const c=sample(name);assert.deepEqual(draftGaps(c),[]);
    assert.deepEqual(descriptionGaps(c.description,c.source),[]);
  }
});
test('QA layout catches section reorder, incomplete summary and broken object quotes',()=>{
  const c=sample('writing.sample.json');
  assert.ok(descriptionGaps(c.description.replace('Summary:','Technical Notes:'),c.source).length);
  assert.ok(descriptionGaps(c.description.replace(/\n預期：[^\n]+/,''),c.source).some(g=>g.includes('two lines')));
  assert.ok(descriptionGaps(c.description.replace('"Generator"','"Generator'),c.source).some(g=>g.includes('Unpaired')));
});
test('CRLF QA text is checked and rendered without changing receipt bytes',()=>{
  const c=sample('writing.sample.json');c.description=c.description.replace(/\n/g,'\r\n');
  const before=Buffer.from(c.description);assert.deepEqual(draftGaps(c),[]);
  const i={...c,id:'CRLF',title:c.shortDescription,attachments:[],requiredFixturePaths:[],target:{},reproduction:{status:'unverified'}} as unknown as Issue;
  assert.ok(reviewCard(i,[],'.').includes('<h2>控制項間距不一致。</h2>'));assert.deepEqual(Buffer.from(i.description),before);
});
test('duplicate headings, reversed summary labels and skipped step numbers fail QA layout',()=>{
  const c=sample('writing.sample.json');
  assert.ok(descriptionGaps(c.description+'\nSummary:\nActual: other\nExpected: other','spec').some(g=>g.includes('Duplicate')));
  assert.ok(descriptionGaps(c.description.replace('實際：','預期：'),'spec').some(g=>g.includes('label actual')));
  assert.ok(descriptionGaps(c.description.replace('1. Inspect','2. Inspect'),'spec').some(g=>g.includes('consecutively')));
  assert.ok(descriptionGaps(c.description.replace('"Generator"','"Generator') ,'spec').length);
});
test('review surfaces the new two-line summary without rewriting the exact Description',()=>{
  const c=sample('writing.sample.json');
  const i={...c,id:'SYNTHETIC',title:c.shortDescription,attachments:[],requiredFixturePaths:[],target:{},reproduction:{status:'unverified'}} as unknown as Issue;
  const html=reviewCard(i,[],'.');assert.ok(html.includes('<h2>控制項間距不一致。</h2>'));assert.ok(html.includes('控制項應依規格對齊。'));assert.equal(i.description,c.description);
});
test('RD originals bypass QA layout and remain untouched, while old QA inputs remain supported',()=>{
  const original='RD 原文\r\n1. Open "unfinished quote\r\nNo QA layout';
  assert.deepEqual(descriptionGaps(original,'rd-pm'),[]);assert.equal(original,'RD 原文\r\n1. Open "unfinished quote\r\nNo QA layout');
  const c=sample('writing.sample.json');delete c.descriptionLayout;c.description='Historical unchanged body';assert.deepEqual(draftGaps(c),[]);
});
test('opting RD input into QA layout never permits changing its source bytes',()=>{
  const c=sample('transfer.sample.json');c.descriptionLayout='qa-v2';
  const base=fileURLToPath(new URL('../examples/',import.meta.url));
  assert.deepEqual(transferGaps(c,base),[]);
  c.description='Summary:\nActual: reformatted\nExpected: rewritten\n'+c.description;
  assert.ok(transferGaps(c,base).some(g=>g.includes('differs from')));
});
