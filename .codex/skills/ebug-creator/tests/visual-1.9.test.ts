import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {fileURLToPath} from 'node:url';
import {render,type Batch} from '../scripts/batch.ts';
import {prepareSourceBundle} from '../scripts/source-bundle.ts';
import {currentStatus,renderCurrentStatus,type ProgressEvent} from '../scripts/current-status.ts';
const examples=fileURLToPath(new URL('../examples/',import.meta.url));
const sample=():Batch=>JSON.parse(fs.readFileSync(path.join(examples,'workflow.sample.json'),'utf8')).batch;
test('receipts-v1 content review does not misclassify pending execution dedupe as a content gap; legacy gates stay',()=>{
 const b=sample(),page=render(b,examples);assert.ok(page.includes('data-eligible="false"'));assert.ok(page.includes('New QA requires evidencePolicy=semantic-v1'),'Fresh review surfaces missing current policies, independently of pending execution dedupe');assert.ok(!page.includes('Before-file remote dedupe not observed'));assert.ok(page.includes('workflow resume'));
 delete b.executionPolicy;const legacy=render(b,examples);assert.ok(legacy.includes('Before-file remote dedupe not observed'));assert.ok(legacy.includes('data-eligible="false"'));
});
test('Source review exposes independent size/member/hash expectations and does not leak control marker into summary',t=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'ebug-visual-190-'));t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
 const receipt=prepareSourceBundle(JSON.parse(fs.readFileSync(path.join(examples,'source-bundle.sample.json'),'utf8')),examples,path.join(dir,'source'));
 const b=sample(),i=b.issues[0],original=i.description;fs.writeFileSync(path.join(dir,'actual.txt'),'Synthetic evidence bytes');i.attachments=[{path:path.join(dir,'actual.txt'),group:'actual',sourceRefs:['synthetic']},...receipt.attachments as typeof i.attachments];i.sourcePolicy='source-zip-v1';i.sourceBundle=receipt;
 const page=render(b,examples);assert.ok(page.includes(receipt.sha256));for(const m of receipt.members)assert.ok(page.includes(m.sha256));assert.ok(page.includes('100,000,000'));assert.ok(page.includes('來源成員 2 件；含空檔 1 件'));assert.ok(!page.includes('<h2>Synthetic result &lt;Codex Reviewed&gt;</h2>'));assert.ok(page.includes('&lt;Codex Reviewed&gt;'));assert.equal(i.description,original);
});
test('current status retains and escapes held reason without altering immutable events',()=>{
 const events:ProgressEvent[]=[{sequence:1,issueId:'SYNTHETIC',reviewVersion:'r5',contentDigest:'a'.repeat(64),kind:'held',reason:'<script>missing fixture</script>',receiptRef:'synthetic/'+('long-receipt/'.repeat(20))+'receipt.json'}];const before=JSON.stringify(events);
 assert.equal(currentStatus(events).SYNTHETIC.reason,events[0].reason);const page=renderCurrentStatus(events);assert.ok(page.includes('&lt;script&gt;missing fixture&lt;/script&gt;'));assert.ok(!page.includes('<script>'));assert.ok(page.includes('暫緩原因'));assert.equal(JSON.stringify(events),before);
});
