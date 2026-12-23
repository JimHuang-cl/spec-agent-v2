// No network traffic. The two roles and operation names reflect the published KC tool metadata.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { ROOT, COLUMNS } from '../lib/library.ts';
import { writeRecords } from '../lib/csv.ts';
import { parseQuestions, isPmQuestion } from '../lib/questions.ts';
import { confirmUnsent, pmStatus, pmProblems, linkPm, reservePm } from '../lib/pm-questions.ts';
import { questionList } from '../lib/run-finish.ts';
import { main, options, projectId } from '../kc-pm.ts';
import { pmArguments, pmPreview, run, transport } from '../lib/kc-client.ts';

const md = '## Open questions\n- Q-1 [PM] Should credits be returned\n  when a user cancels?\n- Q-2 Observe the existing control (TC-002).\n## Other\n';
const [pm, device] = parseQuestions(md);
const project = 'fixture_mobile', spec = project + '/features/Cancel.md';
const inputs = { project, question: 'Should credits be returned?', summary: 'Cancellation has no rule. Should credits be returned?', clarification: 'Cancelling before processing starts.', spec, kbResult: 'none' };

test('only an explicit PM marker diverts a question from execution', () => {
  assert.equal(isPmQuestion(pm), true);
  assert.equal(isPmQuestion(device), false);
  assert.equal(isPmQuestion({text: 'Observe the PM-specified label.'}), false);
  assert.deepEqual(device.rows, ['TC-002']);
  assert.deepEqual(pmProblems([pm, device], [{ ID: 'TC-002', Notes: 'Covered by Q-2' }]), []);
  assert.ok(pmProblems([pm, pm], []).length);
  assert.ok(pmProblems([{...pm, rows:['TC-001']}], []).length);
  const bad = { ID:'TC-001', Notes:'Q-1', 'Expected Result':'Fail (question)' };
  assert.equal(pmProblems([pm], [bad]).length, 1);
  assert.deepEqual(pmProblems([pm], [{...bad, Change:'removed'}]), []);
});

test('receipt survives a draft, separates platforms and prevents concurrent or uncertain duplicate sends', t => {
  const table = mkdtempSync(join(tmpdir(), 'kc-queue-'));
  t.after(() => rmSync(table, { recursive: true, force: true }));
  writeFileSync(join(table, 'requirements.md'), md);
  const states = () => questionList(table, '', 'ios').map(q => q.state);
  assert.deepEqual(states(), ['pm-pending', 'open']);
  reservePm(table, pm, project);
  assert.deepEqual(states(), ['pm-check', 'open']);
  assert.throws(() => reservePm(table, pm, project), /EEXIST/);
  assert.throws(() => confirmUnsent(table, pm, 'another-project'));
  confirmUnsent(table, pm, project);
  assert.deepEqual(states(), ['pm-pending', 'open']);
  reservePm(table, pm, project);
  assert.throws(() => linkPm(table, pm, 'other', '41'));
  assert.throws(() => linkPm(table, {...pm, text:pm.text + ' Changed.'}, project, '41'));
  linkPm(table, pm, project, '41');
  assert.throws(() => confirmUnsent(table, pm, project));
  assert.deepEqual(states(), ['pm-submitted', 'open']);
  assert.equal(questionList(table, '', 'ios')[0].by, 'Knowledge Center #41');
  assert.equal(pmStatus(join(table, 'other'), pm).state, 'pm-pending');
  assert.equal(pmStatus(table, {...pm, text:pm.text + ' Edited.'}).state, 'pm-check');
  assert.equal(pmStatus(table, pm, undefined, undefined, ['existing']).state, 'filed');
  assert.equal(pmStatus(table, pm, {question:pm.text,answer:'yes',status:'open',by:'QA',at:'now',platform:'ios'}).state,'answered');
  assert.throws(() => linkPm(table, pm, project, '99'));
  assert.throws(() => reservePm(table, device, project));
  assert.doesNotMatch(readFileSync(join(table,'kc-questions/Q-1.json'),'utf8'), /credits|token|email/);
});

test('preview is offline by default and product mappings never fall back to a different platform', () => {
  assert.equal(options(['pdr/feature','ios','--draft','20261222-111000']).mode, 'preview');
  for (const args of [['--send'],['--send','all'],['--check','--send','Q-1'],['--draft','../android'],['--send','Q-1','--yes']])
    assert.throws(() => options(['pdr/feature','ios',...args]));
  assert.equal(projectId('pdr/feature','android'), 'powerdirector_mobile');
  assert.equal(projectId('phd/feature','ios'), 'photodirector_mobile');
  assert.equal(projectId('pdr/feature','pc'), '');
  assert.throws(() => transport('unverified'));
});

test('a PM request needs a real clarification, a search outcome and an explicit spec decision', () => {
  const a = pmArguments(inputs);
  assert.equal(a.assignedFunction,'pm');
  for (const key of ['function','assignedTo','notDuplicate','noSpec']) assert.ok(!(key in a));
  assert.deepEqual(a.clarification.userAnswers, [inputs.clarification]);
  assert.equal(a.clarification.originalQuestion, inputs.question);
  assert.ok('specPath' in a && a.specPath === spec);
  const unrelated = pmArguments({...inputs, spec: 'NO SPEC'});
  assert.ok('noSpec' in unrelated && unrelated.noSpec && !('specPath' in unrelated));
  for (const bad of [{spec:''},{spec:'other/features/Cancel.md'},{spec:project+'/features/../file.md'},{summary:'x'.repeat(301)},
    {clarification:' '},{kbResult:''},{kbResult:'found'}]) assert.throws(() => pmArguments({...inputs,...bad}));
  assert.equal(pmArguments({...inputs,kbResult:'found',suggestedAnswer:'Yes per rule 1'}).suggestedAnswer, 'Yes per rule 1');
});

test('an offline projection has the same destination and text but no fabricated answer, lookup or spec decision', () => {
  const preview = pmPreview(inputs.question), actual = pmArguments(inputs);
  assert.equal(preview.assignedFunction, 'pm');
  assert.equal(preview.assignedFunction, actual.assignedFunction);
  assert.equal(preview.question, actual.question);
  assert.equal(preview.sourceQuery, actual.sourceQuery);
  assert.deepEqual(preview.clarification.questionsAsked, actual.clarification.questionsAsked);
  assert.equal(preview.clarification.userAnswers, null);
  assert.equal(preview.specPath, null);
  assert.equal(preview.summary, null);
  assert.equal(preview.kbResult, null);
  assert.ok(!('noSpec' in preview || 'function' in preview || 'notDuplicate' in preview));
});

test('dry run cannot be combined with live access, credentials or receipt changes', async () => {
  let calls = 0;
  for (const flags of [['--send','Q-1'],['--link','Q-1','42'],['--confirm-unsent','Q-1'],['--check'],['--it-sha256','abcd']]) {
    for (const args of [[...flags,'--dry-run'],['--dry-run',...flags]]) {
      await assert.rejects(main(['sample/feature','ios',...args],async()=>{ calls++; }), /--dry-run/);
    }
  }
  assert.equal(calls,0);
});

const str = {type:'string'}, strings = {type:'array',items:str}, role = {type:'string',enum:['pm','rd','qa']};
const schema = {type:'object', required:['question'], properties:{
  question:str, summary:str, assignedTo:str, assignedFunction:role, function:role, suggestedAnswer:str, sourceQuery:str,
  specPath:str, noSpec:{type:'boolean'},kbResult:{type:'string',enum:['none','found']},
  clarification:{type:'object',properties:{originalQuestion:str,questionsAsked:strings,userAnswers:strings}}
}};

async function offline(mode: string, write: boolean, confirm = 'SEND PM') {
  const mail='offline@example.invalid', dummy='SYNTHETIC_NON_CREDENTIAL';
  const replies = [mail,dummy,'SEARCH','none',spec,inputs.clarification,inputs.summary,confirm];
  const calls: string[]=[], out: string[]=[], posted: Record<string,any>[]=[];
  const ask = async (_:string, hidden?:boolean) => {
    if (replies[0]===dummy) assert.ok(hidden);
    return replies.shift() ?? '';
  };
  const fake: Parameters<typeof run>[0] = async (path, headers, msg) => {
    calls.push(msg?.params?.name ?? msg?.method ?? path);
    if (!headers) return {status:401,data:{}};
    assert.equal(headers.Authorization, 'Bearer '+dummy);
    assert.equal(headers['X-MCP-Account'],mail);
    assert.ok(!Object.keys(headers).some(h=>/client-app|relay-/i.test(h)));
    if (path==='/auth/check') return {status:mode==='denied'?403:200,data:{app:'cyberlink-mobile-knowledge-center',account:mail}};
    if (path==='/projects') return {status:200,data:{projects:[{id:'other'}, {id:project,displayName:'QA'}]}};
    assert.equal(path,'/mcp');
    assert.equal(headers['X-MCP-Project'],project);
    const ok=(result:object)=>({status:200,data:{jsonrpc:'2.0',id:msg!.id,result}});
    if(msg!.method==='initialize') return {...ok({protocolVersion:'2025-11-25'}),session:'fixture'};
    assert.equal(headers['Mcp-Session-Id'],'fixture');
    if(msg!.method==='notifications/initialized')return {status:202,data:{}};
    if(msg!.method==='tools/list'){
      if(!msg!.params.cursor)return ok({tools:[{name:'search_knowledge',inputSchema:{type:'object',properties:{query:str}}}],nextCursor:'more'});
      const s=structuredClone(schema);
      if(mode==='person-only')s.properties.assignedFunction.enum=['rd'];
      if(mode==='schema-change')s.required.push('extra');
      return ok({tools:[{name:'ask_question',inputSchema:s}]});
    }
    assert.equal(msg!.method,'tools/call');
    if(msg!.params.name==='search_knowledge'){
      assert.deepEqual(msg!.params.arguments,{query:inputs.question});
      return ok({isError:mode==='search-error',content:[{type:'text',text:'No result'}]});
    }
    assert.equal(msg!.params.name,'ask_question');
    posted.push(msg!.params.arguments);
    if(mode==='timeout')throw new Error('timeout');
    return ok({content:[{type:'text',text:'Fixture '+dummy}]});
  };
  let error='';
  try {
    await run(fake,ask,write,s=>out.push(s),{project:mode==='wrong-project'?'missing':project,question:inputs.question,
      beforeSend:()=>{calls.push('reserve');if(mode==='stale')throw new Error('Changed question');}});
  }catch(e){error=(e as Error).message;}
  assert.ok(!out.join('').includes(dummy));
  return {calls,out,posted,error};
}

test('read-only discovery lists the group without invoking any tools',async()=>{
  const r=await offline('ok',false);
  assert.equal(r.error,'');
  assert.deepEqual(r.calls,['/auth/check','/auth/check','/projects','initialize','notifications/initialized','tools/list','tools/list']);
  assert.match(r.out.join(' '),/assignedFunction=pm/);
});
test('only a confirmed PM dispatch can reserve and issue a single ask_question',async()=>{
  const r=await offline('ok',true);
  assert.equal(r.error,'');
  assert.deepEqual(r.calls.slice(-3),['search_knowledge','reserve','ask_question']);
  assert.deepEqual(r.posted,[pmArguments(inputs)]);
  assert.ok(r.out.some(l=>l.includes('"assignedFunction": "pm"')));
  const cancelled=await offline('ok',true,'yes');
  assert.equal(cancelled.posted.length,0);
  assert.ok(!cancelled.calls.includes('reserve'));
});
for(const mode of ['denied','person-only','wrong-project','schema-change','search-error','stale'])
  test('nothing posted on '+mode,async()=>{
    const r=await offline(mode,true);
    assert.ok(r.error);
    assert.equal(r.posted.length,0);
  });
test('ambiguous result never triggers a second write',async()=>{
  const r=await offline('timeout',true);
  assert.match(r.error,/uncertain/);
  assert.equal(r.posted.length,1);
});

// Exercise the real CLI with a disposable library, never a user's approved table.
test('preview, review answers, draft, check and link work without changing any cases', t => {
  const dir=mkdtempSync(join(tmpdir(),'kc-library-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const product=join(dir,'library','sample'),table=join(product,'feature','ios');
  mkdirSync(join(table,'drafts','d1'),{recursive:true});
  mkdirSync(join(dir,'.claude','skills'),{recursive:true});
  mkdirSync(join(dir,'.codex','skills'),{recursive:true});
  cpSync(join(ROOT,'scripts','lib'),join(dir,'scripts','lib'),{recursive:true});
  for(const name of ['kc-pm.ts','check.ts','questions.ts'])cpSync(join(ROOT,'scripts',name),join(dir,'scripts',name));
  writeFileSync(join(dir,'package.json'),'{"type":"module"}');
  writeFileSync(join(product,'product.json'),JSON.stringify({ios:{kc_project:project}}));
  for(const p of [table,join(table,'drafts','d1')])writeFileSync(join(p,'requirements.md'),'# Rules\n- R-001 [source] Cancel is visible.\n'+md);
  const csv=writeRecords(COLUMNS,[{ID:'TC-002',Section:'Open',Action:'Observe',Precondition:'Ready','Expected Result':'Cancel is visible.',Priority:'P1','Spec Ref':'R-001',Notes:''}]);
  writeFileSync(join(table,'cases.csv'),csv);
  writeFileSync(join(table,'drafts','d1','draft.csv'),csv);
  const exec=(args:string[])=>{
    const r=spawnSync(process.execPath,args,{cwd:dir,encoding:'utf8',timeout:15000});
    assert.equal(r.status,0,r.stderr+' '+r.stdout);
    return r.stdout;
  };
  const cli=['scripts/kc-pm.ts','sample/feature','ios'];
  const report=JSON.parse(exec(['scripts/check.ts',...cli.slice(1)]));
  assert.doesNotMatch(report.warnings.join(' '),/Open questions no row observes/);
  assert.deepEqual(report.pm_questions,['Q-1']);
  assert.equal(report.pm_preview,'node scripts/kc-pm.ts sample/feature ios');
  assert.match(exec(['scripts/questions.ts',...cli.slice(1)]), /Q-1 \[pm-pending\]/);
  const list=exec([...cli,'--draft','d1']);
  assert.match(list,/Q-1 pm-pending/);
  assert.doesNotMatch(list,/Q-2/);
  const snapshot = () => JSON.parse(exec(['scripts/kc-pm.ts','--dry-run']));
  const offline = snapshot();
  assert.deepEqual(offline.totals, {tables:1,questions:2,previews:1,review:1,held:0,excluded:0});
  assert.equal(offline.tables[0].draft,'d1');
  assert.equal(offline.tables[0].project,project);
  assert.equal(offline.tables[0].review[0].id,'Q-2');
  assert.ok(!('arguments' in offline.tables[0].review[0]));
  const projected=offline.tables[0].previews[0];
  assert.equal(projected.id,'Q-1');
  assert.equal(projected.tool,'ask_question');
  assert.equal(projected.arguments.question,'[sample/feature · iOS] Should credits be returned when a user cancels?');
  assert.equal(JSON.parse(exec([...cli,'--dry-run'])).tables[0].draft,null);
  assert.equal(existsSync(join(table,'kc-questions')),false);
  const localDispatch = `
    import { main } from './scripts/kc-pm.ts';
    import assert from 'node:assert/strict';
    const args = ['sample/feature','ios','--draft','d1','--send'];
    let attempts = 0;
    const fake = async (pin,write,target) => {
      assert.equal(pin,undefined);
      assert.equal(write,true);
      assert.equal(target.project,'fixture_mobile');
      assert.equal(target.question,'[sample/feature · iOS] Should credits be returned when a user cancels?');
      attempts++;
      target.beforeSend();
    };
    await assert.rejects(main([...args,'Q-2'],fake),/not a .*PM/);
    await main([...args,'Q-1'],fake);
    await assert.rejects(main([...args,'Q-1'],fake),/pm-check/);
    assert.equal(attempts, 1);`;
  exec(['--input-type=module','-e',localDispatch]);
  assert.match(exec(cli),/Q-1 pm-check/);
  assert.deepEqual(snapshot().tables[0].held,[{id:'Q-1',state:'pm-check'}]);
  exec([...cli,'--confirm-unsent','Q-1']);
  assert.match(exec(cli),/Q-1 pm-pending/);
  exec([...cli,'--draft','d1','--link','Q-1','93']);
  assert.match(exec(cli),/pm-submitted Knowledge Center #93/);
  assert.equal(snapshot().totals.previews,0);
  const save="import {saveAnswers} from './scripts/lib/questions.ts';const save=(platform,answer)=>saveAnswers('sample/feature',platform,{items:[{id:'Q-1',question:"+JSON.stringify(pm.text)+",answer}]});";
  exec(['--input-type=module','-e',save+"save('android','Other platform');"]);
  assert.doesNotMatch(exec(cli),/answered/);
  exec(['--input-type=module','-e',save+"save('ios','First answer');"]);
  assert.match(exec(cli),/Q-1 answered/);
  assert.match(exec(['scripts/questions.ts','sample/feature','android']),/Other platform/);
  assert.doesNotMatch(exec(['scripts/questions.ts','sample/feature','ios']),/Other platform/);
  writeFileSync(join(table,'question-status.json'),JSON.stringify({'Q-2':{state:'determined'}}));
  assert.deepEqual(snapshot().totals,{tables:1,questions:2,previews:0,review:0,held:1,excluded:1});
  assert.equal(readFileSync(join(table,'cases.csv'),'utf8'),csv);
});
