import test from 'node:test';
import {RunFiles} from '../scripts/run-files.ts';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { publicationReceiptGaps, type PublicationReceipt } from '../scripts/publication-receipt.ts';

function fixture(t: test.TestContext) {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'ebug-publication-'));
  t.after(() => fs.rmSync(base, { recursive: true, force: true }));
  const names = ['Spec.png', 'Highlight.png', 'Original.mkv', 'Repro.zip', 'Reference.zip'];
  const attachments = names.map((name, n) => {
    // Synthetic bytes test transport integrity, not valid media or ZIP encoding.
    const data = Buffer.from(`synthetic unchanged original ${n}`);
    fs.writeFileSync(path.join(base, name), data);
    return { name, bytes: data.length, sha256: crypto.createHash('sha256').update(data).digest('hex') };
  });
  const fields = { product: 'PowerDirector', templateId: '23147', version: '25.0.11', buildNo: '1020', trCode: 'TR261021-0002', creator: 'BILL_KUO', bugSource: 'QA', bugBelong: 'RD', severity: '3 Normal', priority: 'N/A', problemType: 'UILayout', reproduce: '1/1', previousBuild: 'Unknown' };
  const receipt: PublicationReceipt = {
    bugCode: 'VDE261020P0009', bugUrl: 'https://example.invalid/observed/VDE261020P0009', createdAt: '2026-10-21T09:15:13Z',
    dedupe: { checkedAt: '2026-10-21T09:10:00Z', receiptRefs: ['synthetic-query.txt'], scope: 'all relevant products/statuses', resolution: 'related trigger differs', noExactDuplicate: true },
    profile: { inherited: true, fieldsVerified: true, receiptRefs: ['synthetic-form.txt'], saved: true, saveAuthorized: true, saveSuccessObserved: true },
    expected: { title: 'PDR25.0.11 - [AIAgent][UI] Synthetic issue', description: 'Exact\r\n"Original.mkv"\r\n', fields, attachments },
    observed: { title: 'PDR25.0.11 - [AIAgent][UI] Synthetic issue', description: 'Exact\r\n"Original.mkv"\r\n', fields: { ...fields }, attachments: names.map(name => ({ name, downloadedPath: name })), receiptRefs: ['synthetic-detail.txt'] }
  };
  return { base, receipt };
}

test('five-file published receipt validates exact text, field set and downloaded bytes', t => {
  const { base, receipt } = fixture(t);
  assert.deepEqual(publicationReceiptGaps(receipt, base), []);
  // Five is this delivery plan, not a universal attachment count.
  receipt.expected.attachments.pop(); receipt.observed.attachments.pop();
  assert.deepEqual(publicationReceiptGaps(receipt, base), []);
});

test('old Profile values, omitted clear, changed newlines and unconfirmed profile save fail', t => {
  const { base, receipt } = fixture(t);
  for (const [key, wrong] of Object.entries({ buildNo: '0916', version: '25.0.10', severity: '1 Critical/Blocking', priority: 'Fix Now', problemType: 'UILayout,Produce page', reproduce: '0/0' })) {
    const r = structuredClone(receipt); r.observed.fields[key] = wrong;
    assert.ok(publicationReceiptGaps(r, base).some(g => g.includes('field mismatch')), key);
  }
  const r = structuredClone(receipt); r.observed.description = r.observed.description.replaceAll('\r\n', '\n');
  assert.ok(publicationReceiptGaps(r, base).some(g => g.includes('exact title/Description')));
  const omitted = structuredClone(receipt); delete omitted.expected.fields.severity; delete omitted.observed.fields.severity;
  assert.ok(publicationReceiptGaps(omitted, base).some(g => g.includes('Expected live field required: severity')));
  receipt.profile.saveSuccessObserved = false;
  assert.ok(publicationReceiptGaps(receipt, base).some(g => g.includes('Profile save')));
  receipt.profile.saved = false; // Form overwrite alone need not save a persistent profile.
  assert.deepEqual(publicationReceiptGaps(receipt, base), []);
});

test('duplicate search failure or post-create search cannot masquerade as pre-submit dedupe', t => {
  const { base, receipt } = fixture(t);
  receipt.dedupe.noExactDuplicate = false;
  assert.ok(publicationReceiptGaps(receipt, base).some(g => g.includes('dedupe receipt')));
  receipt.dedupe.noExactDuplicate = true; receipt.dedupe.checkedAt = '2026-10-21T10:00:00Z';
  assert.ok(publicationReceiptGaps(receipt, base).some(g => g.includes('precede create')));
});

test('missing, extra, duplicate, corrupt and unavailable attachment downloads fail', t => {
  const { base, receipt } = fixture(t);
  const missing = structuredClone(receipt); missing.observed.attachments.pop();
  assert.ok(publicationReceiptGaps(missing, base).some(g => g.includes('Missing attachment')));
  const extra = structuredClone(receipt); extra.observed.attachments.push({ name: 'Unexpected.png', downloadedPath: 'Spec.png' });
  assert.ok(publicationReceiptGaps(extra, base).some(g => g.includes('inventory mismatch')));
  const duplicate = structuredClone(receipt); duplicate.observed.attachments[4] = duplicate.observed.attachments[0];
  assert.ok(publicationReceiptGaps(duplicate, base).some(g => g.includes('Duplicate')));
  fs.writeFileSync(path.join(base, 'Original.mkv'), 'transcoded');
  assert.ok(publicationReceiptGaps(receipt, base).some(g => g.includes('byte/hash mismatch: Original.mkv')));
  fs.unlinkSync(path.join(base, 'Repro.zip'));
  assert.ok(publicationReceiptGaps(receipt, base).some(g => g.includes('unavailable: Repro.zip')));
});

test('strict recorder binds BugCode/text/inventory before writes and preserves existing history', t => {
  const { base, receipt } = fixture(t);
  const manifest = { featureName: 'Synthetic', shortDescription: receipt.expected.title, description: receipt.expected.description, ebugTarget: { product: 'PowerDirector', productId: '4', project: '(23147)PowerDirector 25.0.11', templateId: '23147', version: '25.0.11', buildNo: '1020' }, uploadFiles: receipt.expected.attachments.map(a => ({ path: a.name, bytes: a.bytes, sha256: a.sha256 })), ebug: { fixVerifications: [{ id: 'preserve' }] } };
  const mf = path.join(base, 'manifest.json'), rf = path.join(base, 'receipt.json'), cf = path.join(base, 'record.json');
  fs.writeFileSync(mf, JSON.stringify(manifest)); fs.writeFileSync(rf, JSON.stringify(receipt));
  const config = { outputDir: base, bugCode: receipt.bugCode, bugUrl: receipt.bugUrl, severity: '3 Normal', publicationReceiptPath: rf };
  const run = () => { fs.writeFileSync(cf, JSON.stringify(config)); return spawnSync(process.execPath, ['--import', import.meta.resolve('tsx'), fileURLToPath(new URL('../scripts/record-published-ebug.ts', import.meta.url)), cf], { encoding: 'utf8' }); };
  const before = fs.readFileSync(mf); config.bugCode = 'VDE261020P0010';
  assert.notEqual(run().status, 0); assert.deepEqual(fs.readFileSync(mf), before); assert.equal(fs.existsSync(path.join(base, 'published-ebug.md')), false);
  config.bugCode = receipt.bugCode; receipt.expected.attachments[0].sha256 = '0'.repeat(64); fs.writeFileSync(rf, JSON.stringify(receipt));
  assert.notEqual(run().status, 0); assert.deepEqual(fs.readFileSync(mf), before);
  receipt.expected.attachments[0].sha256 = manifest.uploadFiles[0].sha256; fs.writeFileSync(rf, JSON.stringify(receipt));
  const changedTarget = { ...manifest, ebugTarget: { ...manifest.ebugTarget, buildNo: '0916' } };
  fs.writeFileSync(mf, JSON.stringify(changedTarget)); const targetBefore = fs.readFileSync(mf);
  assert.notEqual(run().status, 0); assert.deepEqual(fs.readFileSync(mf), targetBefore);
  fs.writeFileSync(mf, before);
  const result = run(); assert.equal(result.status, 0, result.stderr);
  const saved = JSON.parse(fs.readFileSync(mf, 'utf8'));
  assert.deepEqual(saved.ebug.fixVerifications, [{ id: 'preserve' }]); assert.equal(saved.publicationReceipt.bugCode, receipt.bugCode);
  assert.equal(saved.ebug.publishVerification.detailPageOpened, false, 'receipt validation must not invent flags');
});

test('recording current TR and six-file inventory keeps route and maintenance history visible',t=>{
 const {base,receipt}=fixture(t);const manifest={featureName:'Synthetic',shortDescription:receipt.expected.title,description:receipt.expected.description,ebugTarget:{product:'PowerDirector',productId:'4',project:'PDR',templateId:'23147',version:'25.0.11',buildNo:'1020',trCode:'MASTER-TR'},uploadFiles:[...receipt.expected.attachments.map(a=>({path:a.name})),{path:'Guide.mp4'}],masterRouting:{sourceSR:'SUB',sourceTR:'SUB-TR',masterSR:'MASTER',masterTR:'MASTER-TR'},history:[{event:'preserve prior link and attachment receipts'}],ebug:{bugCode:receipt.bugCode,trCode:'OLD-TR'}};fs.writeFileSync(path.join(base,'manifest.json'),JSON.stringify(manifest));const config=path.join(base,'record.json');fs.writeFileSync(config,JSON.stringify({outputDir:base,bugCode:receipt.bugCode,bugUrl:receipt.bugUrl,severity:'3 Normal'}));const r=spawnSync(process.execPath,['--import',import.meta.resolve('tsx'),fileURLToPath(new URL('../scripts/record-published-ebug.ts',import.meta.url)),config],{encoding:'utf8'});assert.equal(r.status,0,r.stderr);const saved=JSON.parse(fs.readFileSync(path.join(base,'manifest.json'),'utf8'));assert.equal(saved.ebugTarget.trCode,'MASTER-TR');assert.equal(saved.ebug.trCode,'MASTER-TR');const md=fs.readFileSync(path.join(base,'published-ebug.md'),'utf8');assert.ok(md.includes('Guide.mp4'));assert.ok(md.includes('Filing TR: MASTER-TR'));assert.ok(md.includes('SUB-TR'));assert.ok(md.includes('preserve prior link'));
});


test('review-v1 receipt cannot complete with missing formal Linked Ebug readback',t=>{
 const {base,receipt}=fixture(t);const c=JSON.parse(fs.readFileSync(new URL('../examples/human-delivery.sample.json',import.meta.url),'utf8')).filingChecks;
 c.linked={status:'related',searchRefs:['synthetic query'],reason:'Different trigger',items:[{bugCode:'VDE261027P0018',difference:'Different source project',readbackRefs:[]}]};
 receipt.filingPolicy='review-v1';receipt.filingChecks=c;
 receipt.expected.description='Result:\n'+c.bilingual.actualEnglish+'\n中文摘要：'+c.bilingual.actualChinese+'\n\nExpect Result:\n'+c.bilingual.expectedEnglish+'\n中文摘要：'+c.bilingual.expectedChinese+'\n\n';receipt.observed.description=receipt.expected.description;
 assert.ok(publicationReceiptGaps(receipt,base).some(g=>g.includes('Linked eBug')));
 receipt.observed.linkedEbugs=['VDE261027P0018'];c.linked.items[0].readbackRefs=['synthetic actual Linked Ebug field'];assert.deepEqual(publicationReceiptGaps(receipt,base),[]);
 receipt.observed.linkedEbugs=['vde261027p0018'];assert.deepEqual(publicationReceiptGaps(receipt,base),[]);
 receipt.observed.linkedEbugs.push('VDE261027P0018');assert.ok(publicationReceiptGaps(receipt,base).includes('Unexpected/duplicate remote Linked eBug'));
 receipt.observed.linkedEbugs=[];assert.ok(publicationReceiptGaps(receipt,base).length);
});


test('review-v1 local writeback requires matching review metadata and a strict receipt before changing records',t=>{
 const {base,receipt}=fixture(t);const c=JSON.parse(fs.readFileSync(new URL('../examples/human-delivery.sample.json',import.meta.url),'utf8')).filingChecks;
 receipt.filingPolicy='review-v1';receipt.filingChecks=c;receipt.observed.linkedEbugs=[];
 receipt.expected.description='Result:\n'+c.bilingual.actualEnglish+'\n中文摘要：'+c.bilingual.actualChinese+'\n\nExpect Result:\n'+c.bilingual.expectedEnglish+'\n中文摘要：'+c.bilingual.expectedChinese+'\n\n';receipt.observed.description=receipt.expected.description;
 const manifest={filingPolicy:'review-v1',filingChecks:c,humanDelivery:{filingChecks:structuredClone(c)},featureName:'Synthetic',shortDescription:receipt.expected.title,description:receipt.expected.description,history:[{id:'keep'}],ebugTarget:{product:'PowerDirector',productId:'4',project:'PDR',templateId:'23147',version:'25.0.11',buildNo:'1020'},uploadFiles:receipt.expected.attachments.map(a=>({path:a.name,bytes:a.bytes,sha256:a.sha256}))};
 const mf=path.join(base,'manifest.json'),rf=path.join(base,'receipt.json'),cf=path.join(base,'record.json');fs.writeFileSync(mf,JSON.stringify(manifest));fs.writeFileSync(rf,JSON.stringify(receipt));
 const config:{outputDir:string;bugCode:string;bugUrl:string;severity:string;publicationReceiptPath?:string}={outputDir:base,bugCode:receipt.bugCode,bugUrl:receipt.bugUrl,severity:'3 Normal'};
 const run=()=>{fs.writeFileSync(cf,JSON.stringify(config));return spawnSync(process.execPath,['--import',import.meta.resolve('tsx'),fileURLToPath(new URL('../scripts/record-published-ebug.ts',import.meta.url)),cf],{encoding:'utf8'});};
 const before=fs.readFileSync(mf);assert.notEqual(run().status,0);assert.deepEqual(fs.readFileSync(mf),before);
 const stripped={...manifest,filingPolicy:undefined,filingChecks:undefined};fs.writeFileSync(mf,JSON.stringify(stripped));const strippedBytes=fs.readFileSync(mf);assert.notEqual(run().status,0);assert.deepEqual(fs.readFileSync(mf),strippedBytes);fs.writeFileSync(mf,before);
 config.publicationReceiptPath=rf;delete receipt.observed.linkedEbugs;fs.writeFileSync(rf,JSON.stringify(receipt));assert.notEqual(run().status,0);assert.deepEqual(fs.readFileSync(mf),before);
 receipt.observed.linkedEbugs=[];c.minimal.reason+=' changed';fs.writeFileSync(rf,JSON.stringify(receipt));assert.notEqual(run().status,0);assert.deepEqual(fs.readFileSync(mf),before);
 manifest.humanDelivery.filingChecks=structuredClone(c);fs.writeFileSync(mf,JSON.stringify(manifest));const result=run();assert.equal(result.status,0,result.stderr);const saved=JSON.parse(fs.readFileSync(mf,'utf8'));assert.deepEqual(saved.history,manifest.history);assert.deepEqual(saved.filingChecks,c);assert.ok(fs.readFileSync(path.join(base,'published-ebug.md'),'utf8').includes('Filing Review Checks'));
});

test('recorder retains the initial QA policy when later readback omits the marker',t=>{
 const {base,receipt}=fixture(t);
 const mf=path.join(base,'manifest.json'),rf=path.join(base,'receipt.json'),cf=path.join(base,'record.json');
 const manifest={source:'spec',featureName:'Synthetic',shortDescription:receipt.expected.title,description:receipt.expected.description,
  ebugTarget:{product:'PowerDirector',productId:'4',project:'PDR',templateId:'23147',version:'25.0.11',buildNo:'1020'},
  uploadFiles:receipt.expected.attachments.map(a=>({path:a.name,bytes:a.bytes,sha256:a.sha256}))};
 fs.writeFileSync(mf,JSON.stringify(manifest));
 fs.writeFileSync(cf,JSON.stringify({outputDir:base,bugCode:receipt.bugCode,bugUrl:receipt.bugUrl,severity:'3 Normal',publicationReceiptPath:rf}));
 const run=()=>{fs.writeFileSync(rf,JSON.stringify(receipt));return spawnSync(process.execPath,['--import',import.meta.resolve('tsx'),fileURLToPath(new URL('../scripts/record-published-ebug.ts',import.meta.url)),cf],{encoding:'utf8'});};
 receipt.qaFilingPolicy='rd-fields-unset-v1';
 delete receipt.expected.fields.priority;
 receipt.observed.fields.dueDate='';receipt.observed.fields.priority='Fix Now';
 const before=fs.readFileSync(mf);
 const contaminated=run();assert.notEqual(contaminated.status,0);assert.match(contaminated.stderr,/blank priority/);assert.deepEqual(fs.readFileSync(mf),before);
 receipt.expected.fields.priority=receipt.observed.fields.priority='N/A';
 receipt.expected.attachments=receipt.expected.attachments.reverse().map(a=>({...a,sha256:a.sha256.toUpperCase()}));
 const initial=run();assert.equal(initial.status,0,initial.stderr);
 const saved=JSON.parse(fs.readFileSync(mf,'utf8'));
 assert.equal(saved.qaFilingPolicy,'rd-fields-unset-v1');
 assert.equal(saved.ebug.priorityRD,'N/A');
 delete receipt.expected.fields.priority;
 delete saved.qaFilingPolicy; // v1.17.7 recorded the policy only within the validated receipt.
 saved.ebug.priorityRD='RD assigned';saved.ebug.dueDate='2026-11-30';
 fs.writeFileSync(mf,JSON.stringify(saved));
 delete receipt.qaFilingPolicy;
 receipt.observed.fields.priority='RD assigned';receipt.observed.fields.dueDate='2026-11-30';
 for(let n=0;n<2;n++){
  const result=run();assert.equal(result.status,0,result.stderr);
  const readback=JSON.parse(fs.readFileSync(mf,'utf8'));
  assert.equal(readback.qaFilingPolicy,'rd-fields-unset-v1');
  assert.equal(readback.ebug.priorityRD,'RD assigned');assert.equal(readback.ebug.dueDate,'2026-11-30');
  assert.equal(readback.description,manifest.description);
 }
});

test('QA filing policy is bound to QA source and does not replace legacy RD validation',t=>{
 const {base,receipt}=fixture(t);
 receipt.expected.fields.bugSource=receipt.observed.fields.bugSource='RD';
 assert.deepEqual(publicationReceiptGaps(receipt,base),[]);
 receipt.qaFilingPolicy='rd-fields-unset-v1';
 delete receipt.expected.fields.priority;
 receipt.observed.fields.priority=receipt.observed.fields.dueDate='';
 for(const mode of [undefined,true,false]){
  assert.ok(publicationReceiptGaps(receipt,base,mode).some(g=>g.includes('requires Bug Source QA')));
 }
 receipt.expected.fields.bugSource=receipt.observed.fields.bugSource='QA';
 assert.deepEqual(publicationReceiptGaps(receipt,base),[]);
 Object.assign(receipt,{qaFilingPolicy:'unknown'});
 assert.ok(publicationReceiptGaps(receipt,base).includes('Unknown QA filing policy'));
});

test('malformed attachment inventories report a gap and explicit empty lists remain valid',t=>{
 const {base,receipt}=fixture(t);
 receipt.expected.attachments=[];receipt.observed.attachments=[];
 assert.deepEqual(publicationReceiptGaps(receipt,base),[]);
 for(const invalid of [undefined,{},[null],[{}]]){
  Object.assign(receipt.observed,{attachments:invalid});
  assert.match(publicationReceiptGaps(receipt,base).join(' '),/inventory|inventories/);
 }
});

test('publication evidence requires nonblank reference arrays and boolean verification',t=>{
 const {base,receipt}=fixture(t);
 for(const key of ['dedupe','profile','observed'] as const){
  for(const value of ['synthetic', [' '], [true], ['\u200b\u2800'], ['\u0000']]){
   const invalid=structuredClone(receipt);
   Object.assign(invalid[key],{receiptRefs:value});
   assert.ok(publicationReceiptGaps(invalid,base).length,key);
  }
 }
 for(const [key,field] of [['dedupe','noExactDuplicate'],['profile','fieldsVerified'],['profile','saveSuccessObserved']] as const){
  const invalid=structuredClone(receipt);
  Object.assign(invalid[key],{[field]:'false'});
  assert.ok(publicationReceiptGaps(invalid,base).length,field);
 }
 assert.deepEqual(publicationReceiptGaps(receipt,base),[]);
});

test('publication timestamps use the same strict calendar and timezone rules as workflow',t=>{
 const {base,receipt}=fixture(t);
 for(const value of ['2026-10-21T09:10:00','2026-02-30T09:10:00Z','2026-10-20T24:00:00Z']){
  assert.match(publicationReceiptGaps({...receipt,dedupe:{...receipt.dedupe,checkedAt:value}},base).join(' '),/valid timestamps/);
  assert.match(publicationReceiptGaps({...receipt,createdAt:value},base).join(' '),/valid timestamps/);
 }
 receipt.dedupe.checkedAt='2026-10-21T17:10:00+08:00';
 assert.deepEqual(publicationReceiptGaps(receipt,base),[]);
});

test('matching invalid types cannot certify publication text or fields',t=>{
 const {base,receipt}=fixture(t);
 for(const [name,value] of [['title',true],['description',123]] as const){
  const invalid=structuredClone(receipt);
  Object.assign(invalid.expected,{[name]:value});Object.assign(invalid.observed,{[name]:value});
  assert.ok(publicationReceiptGaps(invalid,base).includes('Remote exact title/Description mismatch'));
 }
 for(const value of [true,42,'   ']){
  const invalid=structuredClone(receipt);
  Object.assign(invalid.expected.fields,{severity:value});Object.assign(invalid.observed.fields,{severity:value});
  assert.ok(publicationReceiptGaps(invalid,base).includes('Expected live field required: severity'));
 }
 assert.deepEqual(publicationReceiptGaps(receipt,base),[]);
});

test('publication verification reuses a file already checked in the same invocation',t=>{
 const {base,receipt}=fixture(t),io=new RunFiles();
 const first=path.join(base,receipt.expected.attachments[0].name);
 io.hash(first);
 assert.deepEqual(publicationReceiptGaps(receipt,base,undefined,false,io),[]);
 assert.equal(io.metrics.fileReads,receipt.expected.attachments.length);
 assert.equal(io.metrics.hashComputations,receipt.expected.attachments.length);
 fs.appendFileSync(first,' changed');
 assert.ok(publicationReceiptGaps(receipt,base,undefined,false,io).some(g=>g.includes('File changed')));
 assert.ok(publicationReceiptGaps(receipt,base).some(g=>g.includes('byte/hash mismatch')));
});

test('UI QA receipt rejects the default date observed after API omission',t=>{
 const {base,receipt}=fixture(t);
 receipt.qaFilingPolicy='rd-fields-unset-v1';
 receipt.expected.fields.bugSource=receipt.observed.fields.bugSource='QA';
 receipt.expected.fields.priority=receipt.observed.fields.priority='N/A';
 receipt.observed.fields.dueDate='0001-01-01T00:00:00';
 assert.ok(publicationReceiptGaps(receipt,base).some(g=>g.includes('blank duedate')));
 receipt.observed.fields.dueDate='';
 assert.deepEqual(publicationReceiptGaps(receipt,base),[]);
});

test('QA UI blank check rejects absent and default date forms without using API success as acceptance',t=>{
 const {base,receipt}=fixture(t);
 receipt.qaFilingPolicy='rd-fields-unset-v1';
 receipt.expected.fields.bugSource=receipt.observed.fields.bugSource='QA';
 receipt.expected.fields.priority=receipt.observed.fields.priority='N/A';
 for(const value of ['0001-01-01','0001-01-01T00:00:00','0001-01-01T00:00:00Z','0001-01-01T00:00:00+08:00']){
  receipt.observed.fields.dueDate=value;
  assert.ok(publicationReceiptGaps(receipt,base).some(g=>g.includes('blank duedate')));
 }
 delete receipt.observed.fields.dueDate;
 assert.ok(publicationReceiptGaps(receipt,base).some(g=>g.includes('blank duedate')));
 receipt.observed.fields.dueDate='';
 delete receipt.expected.fields.problemType;
 delete receipt.observed.fields.problemType;
 assert.ok(publicationReceiptGaps(receipt,base).includes('Expected live field required: problemType'));
});
