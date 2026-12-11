import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {runReadonlyApi,loadReadonlyApiToken,type ApiConfig,type ApiRuntime} from '../scripts/readonly-api.ts';
const code='VDE261021P0057',token='SYNTHETIC_SECRET_TOKEN',bytes=Buffer.from('SYNTHETIC log bytes');
const sha=createHash('sha256').update(bytes).digest('hex');
const json=(v:unknown,status=200,headers:Record<string,string>={})=>new Response(JSON.stringify(v),{status,headers:{'content-type':'application/json',...headers}});
function fixture(t:test.TestContext){const base=fs.mkdtempSync(path.join(os.tmpdir(),'ebug-api-'));t.after(()=>fs.rmSync(base,{recursive:true,force:true}));return base;}
function fake(options:{download?:()=>Response;form?:Record<string,unknown>;history?:unknown[];intercept?:(url:string,init:RequestInit)=>Response|undefined}={}){
 const calls:{url:string;init:RequestInit}[]=[],sleeps:number[]=[];
 const runtime:ApiRuntime={now:()=>new Date().toISOString(),sleep:async ms=>{sleeps.push(ms);},fetch:async(input,init)=>{const url=String(input),i=init!;calls.push({url,init:i});const special=options.intercept?.(url,i);if(special)return special;
 if(url.endsWith('TSR.EbugSearch'))return json({total:1,results:[{BugCode:code,ShortDescription:'candidate'}]});
 if(url.endsWith('TSR.EbugLogAndData'))return json({results:[{FormCode:code,DataJSON:JSON.stringify(options.form??{IF3TemplateID:42,DescribeIssue:'exact\ntext',Severity:3,UploadFiles:[{displayName:'user.log',fileID:7,fileURL:'https://ecl.cyberlink.com/IF3/Data/Download?o=iForm/2026/a.txt'}]})}]});
 if(url.endsWith('TemplateService.TemplateData'))return json({results:[{FormCode:'OTID42',DataJSON:JSON.stringify({template:JSON.stringify([{IsValid:1,Fields:[{FieldCode:'Severity',FieldName:'Severity(QA)',Style:'select',Items:[{ItemValue:3,ItemName:'3 Normal',IsItemHidden:false}]}]}])})}]});
 if(url.includes('/Attachments/Code/'))return json({status:'success',data:options.history??[{fileID:7,objectKey:'iForm/2026/a.txt'},{fileID:8,objectKey:'iForm/deleted.txt',displayName:'removed.txt'}]});
 if(url.includes('DownloadByToken?'))return options.download?.()??new Response(bytes,{headers:{'content-type':'text/plain'}});
 throw Error('Unexpected route');}};return {runtime,calls,sleeps};
}
function config():ApiConfig{return {outputDir:'report',search:{conditions:[{field:'ProductName',term:{query:'PowerDirector'}}]},bugCodes:[code],expected:[{bugCode:code,fields:{DescribeIssue:'exact\ntext'},attachments:[{name:'user.log',bytes:bytes.length,sha256:sha}]}]};}
test('readonly search/forms/download uses current membership, template mapping and independent hash',async t=>{
 const base=fixture(t),f=fake(),r=await runReadonlyApi(config(),base,token,f.runtime);assert.equal(r.summary.status,'passed');assert.equal(r.summary.downloads,1);assert.equal(r.report.forms[0].attachments[0].independentlyMatched,true);assert.equal(r.report.forms[0].mapping.Severity.items[0].name,'3 Normal');assert.deepEqual(fs.readFileSync(r.report.forms[0].attachments[0].path),bytes);assert.equal(f.calls.filter(c=>c.url.includes('DownloadByToken')).length,1);assert.ok(f.calls.every(c=>c.init.redirect==='manual'));assert.equal(r.summary.remoteMutation,false);assert.equal(JSON.parse(fs.readFileSync(r.summary.reportPath,'utf8')).status,r.summary.status);assert.ok(!fs.readFileSync(r.summary.reportPath,'utf8').includes(token));
 await assert.rejects(runReadonlyApi(config(),base,token,f.runtime),/Output exists/);
});
test('read-only adapter rejects foreign origin, broad product scope and bad expected identities before network',async t=>{
 for(const bad of [{...config(),baseUrl:'https://evil.example'}, {...config(),search:{conditions:[{field:'ProductName',match:{query:''}}]}},{...config(),expected:[{bugCode:code,attachments:[{name:'x',bytes:0,sha256:sha}]}]}]){const f=fake();await assert.rejects(runReadonlyApi(bad,fixture(t),token,f.runtime));assert.equal(f.calls.length,0);}
});
test('HTTP 200 error envelopes and download error text/HTML never pass',async t=>{
 for(const response of [()=>json({status:'fail'}),()=>json({Status:'Error'}),()=>json({success:false})]){const f=fake({intercept:url=>url.endsWith('TSR.EbugSearch')?response():undefined});const r=await runReadonlyApi(config(),fixture(t),token,f.runtime);assert.equal(r.summary.status,'failed');}
 for(const response of [()=>new Response('No Permission',{headers:{'content-type':'text/plain'}}),()=>new Response('No found file',{headers:{'content-type':'text/plain'}}),()=>new Response('<html>error</html>',{headers:{'content-type':'text/html'}}),()=>new Response('',{status:302,headers:{location:'https://other.example/file'}})]){const f=fake({download:response});const r=await runReadonlyApi(config(),fixture(t),token,f.runtime);assert.equal(r.summary.status,'failed');assert.equal(r.summary.downloads,0);}
});
test('pagination completes all pages, rejects cap/duplicates and never auto-downloads candidates',async t=>{
 for(const mode of ['complete','cap','duplicate']){const f=fake({intercept:(url,init)=>{if(!url.endsWith('TSR.EbugSearch'))return;const p=JSON.parse(String(init.body)).pageIndex;return json({total:2,results:[{BugCode:mode==='duplicate'||p===1?code:'VDE261021P0058'}]});}});const c:ApiConfig={outputDir:'search',search:{conditions:[{field:'ProductID',term:{query:4}}],pageSize:1,maxPages:mode==='cap'?1:2}};const r=await runReadonlyApi(c,fixture(t),token,f.runtime);assert.equal(r.summary.status,mode==='complete'?'passed':'failed');assert.equal(r.summary.downloads,0);}
});
test('shared 429 retry budget is bounded and token failures are not blindly retried',async t=>{
 let n=0;const f=fake({intercept:url=>url.endsWith('TSR.EbugSearch')&&n++===0?json({},429,{'retry-after':'1'}):undefined});assert.equal((await runReadonlyApi(config(),fixture(t),token,f.runtime)).summary.status,'passed');assert.ok(f.sleeps.includes(1000));
 const blocked=fake({intercept:()=>json({},429,{'retry-after':'20'})});assert.equal((await runReadonlyApi(config(),fixture(t),token,blocked.runtime)).summary.status,'failed');assert.equal(blocked.calls.length,1);
 const unauthorized=fake({intercept:()=>json({},401)});assert.equal((await runReadonlyApi(config(),fixture(t),token,unauthorized.runtime)).summary.status,'failed');assert.equal(unauthorized.calls.length,1);
});
test('field/hash mismatch is a gap; missing legacy form is unknown, not success',async t=>{
 const c=config();c.expected![0].fields={DescribeIssue:'different'};c.expected![0].attachments[0].sha256='0'.repeat(64);const r=await runReadonlyApi(c,fixture(t),token,fake().runtime);assert.equal(r.summary.status,'gaps');assert.ok(r.summary.gaps.some((g:string)=>g.includes('field differs')));assert.equal(r.report.forms[0].attachments[0].independentlyMatched,false);
 const f=fake({intercept:url=>url.endsWith('TSR.EbugLogAndData')?json({results:[]}):undefined});assert.equal((await runReadonlyApi(config(),fixture(t),token,f.runtime)).summary.status,'gaps');
});
test('missing current list, conflicting key and oversize/error credential bytes cannot certify delivery',async t=>{
 for(const f of [fake({form:{IF3TemplateID:42}}),fake({history:[{fileID:7,objectKey:'iForm/wrong'}]}),fake({download:()=>new Response(Buffer.alloc(1024),{headers:{'content-type':'application/octet-stream'}})}),fake({download:()=>new Response(token,{headers:{'content-type':'text/plain'}})})]){const c=config();c.maxDownloadBytes=100;const r=await runReadonlyApi(c,fixture(t),token,f.runtime);assert.equal(r.summary.status,'failed');assert.equal(r.summary.downloads,0);}
});
test('template definitions cached once per invocation and credentials omitted from reflected report text',async t=>{
 const f=fake({intercept:url=>url.endsWith('TSR.EbugSearch')?json({total:1,results:[{BugCode:code,ShortDescription:token}]}):undefined});const r=await runReadonlyApi(config(),fixture(t),token,f.runtime);assert.ok(!JSON.stringify(r).includes(token));assert.equal(f.calls.filter(c=>c.url.endsWith('TemplateService.TemplateData')).length,1);
});

test('two forms share one template read and download coverage remains explicit without expectations',async t=>{
 const c=config();delete c.expected;c.bugCodes!.push('VDE261021P0058');const f=fake({intercept:url=>url.endsWith('TSR.EbugLogAndData')?json({results:c.bugCodes!.map(FormCode=>({FormCode,DataJSON:JSON.stringify({IF3TemplateID:42,UploadFiles:[{displayName:'user.log',fileID:7,objectKey:'iForm/2026/a.txt'}]})}))}):undefined});const r=await runReadonlyApi(c,fixture(t),token,f.runtime);assert.equal(r.summary.status,'passed');assert.equal(r.summary.downloads,2);assert.equal(r.summary.independentlyMatchedDownloads,0);assert.match(r.summary.independentExpected,/not provided/);assert.equal(f.calls.filter(x=>x.url.endsWith('TemplateService.TemplateData')).length,1);
});
test('unsolicited partial content and wrong length fail download integrity',async t=>{
 for(const download of [()=>new Response(bytes,{status:206,headers:{'content-type':'text/plain'}}),()=>new Response(bytes,{headers:{'content-type':'text/plain','content-length':'999'}})]){const r=await runReadonlyApi(config(),fixture(t),token,fake({download}).runtime);assert.equal(r.summary.status,'failed');assert.equal(r.summary.downloads,0);}
});

test('documented synthetic config executes with fake responses and does not claim independent success',async t=>{
 const c=JSON.parse(fs.readFileSync(new URL('../examples/readonly-api.sample.json',import.meta.url),'utf8'));const r=await runReadonlyApi(c,fixture(t),token,fake().runtime);assert.equal(r.summary.status,'gaps');assert.equal(r.summary.independentlyMatchedDownloads,0);
});
test('CLI missing token fails before any output or network admission',t=>{
 const base=fixture(t),file=path.join(base,'config.json');fs.writeFileSync(file,JSON.stringify(config()));const result=spawnSync(process.execPath,['--import',import.meta.resolve('tsx'),fileURLToPath(new URL('../scripts/readonly-api.ts',import.meta.url)),file],{encoding:'utf8',env:{...process.env,ECL_TOKEN_FILE:'',EBUG_API_TOKEN:''}});assert.notEqual(result.status,0);assert.equal(fs.existsSync(path.join(base,'report')),false);assert.match(result.stderr,/token source/);
});

test('credential syntax and reflected credential in config are rejected before requests',async t=>{
 for(const secret of ['SYNTHETIC"SECRET','SYNTHETIC\\SECRET','   ']){const f=fake();await assert.rejects(runReadonlyApi(config(),fixture(t),secret,f.runtime),/token/);assert.equal(f.calls.length,0);}
 const c=config();c.outputDir=token;const f=fake();await assert.rejects(runReadonlyApi(c,fixture(t),token,f.runtime),/credential/);assert.equal(f.calls.length,0);
});
test('current objectKey must agree with current fileURL even without history',async t=>{
 const f=fake({form:{IF3TemplateID:42,UploadFiles:[{displayName:'user.log',objectKey:'iForm/first.txt',fileURL:'https://ecl.cyberlink.com/IF3/Data/Download?o=iForm/second.txt'}]},history:[]});const r=await runReadonlyApi(config(),fixture(t),token,f.runtime);assert.equal(r.summary.status,'failed');assert.equal(r.summary.downloads,0);
 const reflected=fake({form:{IF3TemplateID:42,UploadFiles:[{displayName:'file',objectKey:'iForm/'+token+'.txt'}]},history:[]});const held=await runReadonlyApi(config(),fixture(t),token,reflected.runtime);assert.equal(held.summary.status,'failed');assert.ok(reflected.calls.every(c=>!c.url.includes(token)));
});
test('previous form gaps remain in summary if a later attachment download fails',async t=>{
 const c=config();c.expected![0].fields={DescribeIssue:'not the observed text'};const f=fake({download:()=>new Response('No Permission',{headers:{'content-type':'text/plain'}})});const r=await runReadonlyApi(c,fixture(t),token,f.runtime);assert.equal(r.summary.status,'failed');assert.ok(r.summary.gaps.some((g:string)=>g.includes('Expected form field differs')));
});
test('unknown selected option mapping is a gap rather than a fully mapped readback',async t=>{
 const f=fake({form:{IF3TemplateID:42,Severity:99,UploadFiles:[]}});const c=config();delete c.expected;const r=await runReadonlyApi(c,fixture(t),token,f.runtime);assert.equal(r.summary.status,'gaps');assert.ok(r.summary.gaps.some((g:string)=>g.includes('mapping')));
});
test('duplicate current file IDs cannot identify two different attachments',async t=>{
 const f=fake({form:{IF3TemplateID:42,UploadFiles:[{displayName:'one.log',fileID:7,objectKey:'iForm/2026/a.txt'},{displayName:'two.log',fileID:7,objectKey:'iForm/2026/a.txt'}]}});const c=config();delete c.expected;const r=await runReadonlyApi(c,fixture(t),token,f.runtime);assert.equal(r.summary.status,'failed');assert.equal(r.summary.downloads,0);
});
test('JSON query response length is bounded before parsing',async t=>{
 const f=fake({intercept:()=>new Response('{}',{headers:{'content-type':'application/json','content-length':String(16*1024*1024+1)}})});const r=await runReadonlyApi(config(),fixture(t),token,f.runtime);assert.equal(r.summary.status,'failed');assert.ok(r.summary.gaps.some((g:string)=>g.includes('JSON response exceeds')));
});

test('malformed condition operands and unstable search totals cannot claim complete search',async t=>{
 for(const condition of [{field:'Status',term:{query:{}}},{field:'Status',isNull:'false'},{field:'CreateTime',range:{unknown:'2026-10-27'}}]){const c=config();c.search!.conditions.push(condition);const f=fake();await assert.rejects(runReadonlyApi(c,fixture(t),token,f.runtime),/condition syntax/);assert.equal(f.calls.length,0);}
 const f=fake({intercept:(url,init)=>{if(!url.endsWith('TSR.EbugSearch'))return;const page=JSON.parse(String(init.body)).pageIndex;return json({total:page===1?2:3,results:[{BugCode:page===1?code:'VDE261021P0058'}]});}});const c=config();c.search!.pageSize=1;assert.equal((await runReadonlyApi(c,fixture(t),token,f.runtime)).summary.status,'failed');
});
test('streamed oversized JSON and stream failures retain failed reports without verified files',async t=>{
 const huge=fake({intercept:()=>new Response(new ReadableStream({start(controller){controller.enqueue(new Uint8Array(16*1024*1024+1));controller.close();}}),{headers:{'content-type':'application/json'}})});assert.equal((await runReadonlyApi(config(),fixture(t),token,huge.runtime)).summary.status,'failed');
 const broken=fake({download:()=>new Response(new ReadableStream({start(controller){controller.error(Error('synthetic stream failure'));}}),{headers:{'content-type':'application/octet-stream'}})});const r=await runReadonlyApi(config(),fixture(t),token,broken.runtime);assert.equal(r.summary.status,'failed');assert.equal(r.summary.downloads,0);
});

test('tampered completion readback cannot produce passed summary or return value',async t=>{
 const base=fixture(t),original=fs.readFileSync,holder=fs as unknown as {readFileSync:(...args:unknown[])=>unknown};holder.readFileSync=(...args:unknown[])=>{const value=(original as (...a:unknown[])=>unknown)(...args);if(String(args[0]).endsWith('readonly-api-report.json'))return String(value).replace('read-only API','tampered API');return value;};
 try{await assert.rejects(runReadonlyApi(config(),base,token,fake().runtime),/completion readback failed/);}finally{fs.readFileSync=original;}
 assert.equal(JSON.parse(fs.readFileSync(path.join(base,'report/readonly-api-report.json'),'utf8')).status,'failed');assert.equal(JSON.parse(fs.readFileSync(path.join(base,'report/summary.json'),'utf8')).status,'failed');
});

test('HasText checkbox custom strings remain valid source text, not unknown numeric mapping',async t=>{
 const f=fake({form:{IF3TemplateID:42,ProblemType:['Other detail'],UploadFiles:[]},intercept:url=>url.endsWith('TemplateService.TemplateData')?json({results:[{FormCode:'OTID42',DataJSON:JSON.stringify({template:JSON.stringify([{IsValid:1,Fields:[{FieldCode:'ProblemType',FieldName:'Problem Type',Style:'checkbox',HasText:true,Items:[]}]}])})}]}):undefined});const c=config();delete c.expected;const r=await runReadonlyApi(c,fixture(t),token,f.runtime);assert.equal(r.summary.status,'passed');assert.equal(r.report.forms[0].mapping.ProblemType.items[0].customText,true);assert.equal(r.report.forms[0].mapping.ProblemType.items[0].name,'Other detail');
});

test('explicit existing token file supports BOM/Bearer safely without changing env or copying file',t=>{
 const base=fixture(t),file=path.join(base,'authorized-token.txt'),original='\uFEFFBearer '+token+'\r\n';fs.writeFileSync(file,original);const envBefore=process.env.EBUG_API_TOKEN;assert.equal(loadReadonlyApiToken(file),token);assert.equal(process.env.EBUG_API_TOKEN,envBefore);assert.equal(fs.readFileSync(file,'utf8'),original);assert.deepEqual(fs.readdirSync(base),['authorized-token.txt']);
 assert.throws(()=>loadReadonlyApiToken(path.join(base,'missing.txt')),/authorized token file/);fs.writeFileSync(file,'bad credential text');assert.throws(()=>loadReadonlyApiToken(file),/invalid API token/);
});
test('explicit missing token-file CLI does not fall back to an environment token',t=>{
 const base=fixture(t),file=path.join(base,'config.json');fs.writeFileSync(file,JSON.stringify(config()));const result=spawnSync(process.execPath,['--import',import.meta.resolve('tsx'),fileURLToPath(new URL('../scripts/readonly-api.ts',import.meta.url)),file,'--token-file',path.join(base,'missing.txt')],{encoding:'utf8',env:{...process.env,EBUG_API_TOKEN:token}});assert.notEqual(result.status,0);assert.equal(fs.existsSync(path.join(base,'report')),false);assert.ok(!result.stdout.includes(token)&&!result.stderr.includes(token));
});

test('file credentials reject empty oversized directory and UTF16 inputs without env fallback',t=>{
 const base=fixture(t),file=path.join(base,'credential.txt'),previous=process.env.EBUG_API_TOKEN;process.env.EBUG_API_TOKEN='SYNTHETIC_ENV_TOKEN';t.after(()=>{if(previous===undefined)delete process.env.EBUG_API_TOKEN;else process.env.EBUG_API_TOKEN=previous;});
 for(const bytes of [Buffer.alloc(0),Buffer.alloc(65537,65),Buffer.from('SYNTHETIC_FILE_TOKEN','utf16le')]){fs.writeFileSync(file,bytes);assert.throws(()=>loadReadonlyApiToken(file));assert.deepEqual(fs.readFileSync(file),bytes);}
 assert.throws(()=>loadReadonlyApiToken(base));fs.writeFileSync(file,'SYNTHETIC_FILE_TOKEN');assert.equal(loadReadonlyApiToken(file),'SYNTHETIC_FILE_TOKEN');assert.equal(loadReadonlyApiToken(),'SYNTHETIC_ENV_TOKEN');
});

 test('HTML attachments require independent exact bytes before persistence',async t=>{
 const html=Buffer.from('<!doctype html><html>approved evidence</html>'),digest=createHash('sha256').update(html).digest('hex');
 for(const mode of ['match','wrong-hash','no-expected']){const c=config();c.expected![0].attachments=[{name:'Evidence.html',bytes:html.length,sha256:mode==='wrong-hash'?'0'.repeat(64):digest}];if(mode==='no-expected')delete c.expected;const f=fake({form:{IF3TemplateID:42,DescribeIssue:'exact\ntext',Severity:3,UploadFiles:[{displayName:'Evidence.html',fileID:7,fileURL:'https://ecl.cyberlink.com/IF3/Data/Download?o=iForm/2026/a.txt'}]},download:()=>new Response(html,{headers:{'content-type':'text/html; charset=utf-8'}})});const r=await runReadonlyApi(c,fixture(t),token,f.runtime);assert.equal(r.summary.status,mode==='match'?'passed':'failed');assert.equal(r.summary.downloads,mode==='match'?1:0);}
 });

test('JSON attachment exception rejects error bytes and unapproved filenames before persistence',async t=>{
 const payload=Buffer.from('{"evidence":true}'),digest=createHash('sha256').update(payload).digest('hex');
 for(const mode of ['match','wrong-hash','no-expected','wrong-extension','error-envelope']){const name=mode==='wrong-extension'?'evidence.txt':'evidence.json',c=config();c.expected![0].attachments=[{name,bytes:payload.length,sha256:mode==='wrong-hash'?'0'.repeat(64):digest}];if(mode==='no-expected')delete c.expected;const f=fake({form:{IF3TemplateID:42,DescribeIssue:'exact\ntext',Severity:3,UploadFiles:[{displayName:name,fileID:7,fileURL:'https://ecl.cyberlink.com/IF3/Data/Download?o=iForm/2026/a.txt'}]},download:()=>new Response(mode==='error-envelope'?'{"status":"fail"}':payload,{headers:{'content-type':'application/json; charset=utf-8'}})});const r=await runReadonlyApi(c,fixture(t),token,f.runtime);assert.equal(r.summary.status,mode==='match'?'passed':'failed');assert.equal(r.summary.downloads,mode==='match'?1:0);}
});

test('Create API omission readback preserves the default DueDate and absent ProblemType',async t=>{
 const base=fixture(t), f=fake({form:{IF3TemplateID:42,DueDate:'0001-01-01T00:00:00',UploadFiles:[]}});
 const result=await runReadonlyApi({outputDir:'report',bugCodes:[code]},base,token,f.runtime);
 assert.equal(result.summary.status,'passed');
 const saved=JSON.parse(fs.readFileSync(result.summary.reportPath,'utf8')).forms[0].data;
 assert.equal(saved.DueDate,'0001-01-01T00:00:00');
 assert.equal(Object.hasOwn(saved,'ProblemType'),false);
});

test('ProblemType missing, null, empty and selected remain distinct after report serialization',async t=>{
 for(const value of [undefined,null,'',[],[37]]){
  const form:Record<string,unknown>={IF3TemplateID:42,UploadFiles:[]};
  if(value!==undefined)form.ProblemType=value;
  const f=fake({form,intercept:(url)=>url.endsWith('TemplateService.TemplateData')?json({results:[{FormCode:'OTID42',DataJSON:JSON.stringify({template:JSON.stringify([{IsValid:1,Fields:[{FieldCode:'ProblemType',FieldName:'Problem Type(RD)',Style:'checkbox',Items:[{ItemValue:37,ItemName:'UILayout'}]}]}])})}]}):undefined});
  const r=await runReadonlyApi({outputDir:'report',bugCodes:[code]},fixture(t),token,f.runtime);
  const saved=JSON.parse(fs.readFileSync(r.summary.reportPath,'utf8')).forms[0];
  assert.equal(Object.hasOwn(saved.data,'ProblemType'),value!==undefined);
  assert.equal(saved.mapping.ProblemType.present,value!==undefined);
  assert.equal(saved.mapping.ProblemType.items.length,value===undefined?0:Array.isArray(value)?value.length:1);
  assert.equal(Object.hasOwn(saved.mapping.ProblemType,'raw'),value!==undefined);
  if(value!==undefined)assert.deepEqual(saved.mapping.ProblemType.raw,value);
  if(value!==undefined)assert.deepEqual(saved.data.ProblemType,value);
  assert.equal(r.summary.status,'passed');
  if(Array.isArray(value)&&value.length)assert.equal(saved.mapping.ProblemType.items[0].name,'UILayout');
 }
});

test('independent field expectations distinguish absent ProblemType from each explicit empty value',async t=>{
 for(const expected of [null,'',[]]){
  const f=fake({form:{IF3TemplateID:42,UploadFiles:[]}});
  const r=await runReadonlyApi({outputDir:'report',bugCodes:[code],expected:[{bugCode:code,fields:{ProblemType:expected},attachments:[]}]},fixture(t),token,f.runtime);
  assert.ok(r.report.forms[0].gaps.includes('Expected form field differs: ProblemType'));
 }
});

test('explicit ProblemType empty states compare by exact state in both directions',async t=>{
 const states=[null,'',[]];
 for(const actual of states)for(const expected of states){
  const f=fake({form:{IF3TemplateID:42,ProblemType:actual,UploadFiles:[]},intercept:url=>url.endsWith('TemplateService.TemplateData')?json({results:[{FormCode:'OTID42',DataJSON:JSON.stringify({template:JSON.stringify([{IsValid:1,Fields:[{FieldCode:'ProblemType',FieldName:'Problem Type(RD)',Style:'checkbox',Items:[]}]}])})}]}):undefined});
  const r=await runReadonlyApi({outputDir:'report',bugCodes:[code],expected:[{bugCode:code,fields:{ProblemType:expected},attachments:[]}]},fixture(t),token,f.runtime);
  assert.equal(r.report.forms[0].gaps.includes('Expected form field differs: ProblemType'),JSON.stringify(actual)!==JSON.stringify(expected));
  assert.deepEqual(r.report.forms[0].data.ProblemType,actual);
 }
});

test('explicit empty current attachments skip history without hiding missing expectations',async t=>{
 for(const expected of [[],[{name:'user.log',bytes:bytes.length,sha256:sha}]]){
  const f=fake({form:{IF3TemplateID:42,UploadFiles:[]},intercept:url=>url.includes('/Attachments/Code/')?json({status:'fail'},404):undefined});
  const r=await runReadonlyApi({outputDir:'report',bugCodes:[code],expected:[{bugCode:code,attachments:expected}]},fixture(t),token,f.runtime);
  assert.equal(r.summary.status,expected.length?'gaps':'passed');
  assert.equal(r.summary.downloads,0);
  assert.equal(f.calls.some(c=>c.url.includes('/Attachments/Code/')||c.url.includes('DownloadByToken')),false);
  assert.equal(r.report.forms[0].gaps.includes('Expected current attachment missing'),Boolean(expected.length));
 }
});

test('missing and invalid current attachment lists never become empty success',async t=>{
 for(const value of [undefined,{},'']){
  const form:Record<string,unknown>={IF3TemplateID:42};if(value!==undefined)form.UploadFiles=value;
  const f=fake({form});
  const r=await runReadonlyApi({outputDir:'report',bugCodes:[code]},fixture(t),token,f.runtime);
  assert.equal(r.summary.status,'failed');
  assert.equal(r.summary.downloads,0);
  assert.equal(f.calls.some(c=>c.url.includes('/Attachments/Code/')),false);
 }
});

test('explicit null current membership stays null in saved raw data and never uses historical membership',async t=>{
 for(const expected of [[],[{name:'user.log',bytes:bytes.length,sha256:sha}]]){
  const f=fake({form:{IF3TemplateID:42,UploadFiles:null},history:[{fileID:7,objectKey:'iForm/old.log',displayName:'user.log'}]});
  const r=await runReadonlyApi({outputDir:'report',bugCodes:[code],expected:[{bugCode:code,attachments:expected}]},fixture(t),token,f.runtime);
  assert.equal(r.summary.status,expected.length?'gaps':'passed');
  assert.equal(r.summary.downloads,0);
  assert.equal(r.report.forms[0].data.UploadFiles,null);
  assert.equal(JSON.parse(fs.readFileSync(r.summary.reportPath,'utf8')).forms[0].data.UploadFiles,null);
  assert.equal(f.calls.some(c=>c.url.includes('/Attachments/Code/')||c.url.includes('DownloadByToken')),false);
  assert.equal(r.report.forms[0].gaps.includes('Expected current attachment missing'),Boolean(expected.length));
 }
});
