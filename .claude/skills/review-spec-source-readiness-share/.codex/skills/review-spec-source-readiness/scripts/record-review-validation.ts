import {existsSync,readFileSync,writeFileSync} from 'node:fs';
import path from 'node:path';
import {Script} from 'node:vm';
import YAML from 'yaml';
import {localPath,map} from './pm-source.ts';
import {sha} from './review-supplements.ts';
const arg=(n:string)=>process.argv.includes(n)?process.argv[process.argv.indexOf(n)+1]:null;
if(!arg('--feature-root'))throw Error('--feature-root is required');
const root=path.resolve(arg('--feature-root')!),file=path.join(root,'review-validation.yaml');
const report=existsSync(file)?map(YAML.parse(readFileSync(file,'utf8'))):{schema_version:'completeness_trial_validation/v1',checks:{}};
if(report.schema_version!=='completeness_trial_validation/v1')throw Error('Invalid validation report schema');
const check=arg('--check')??'static_html';if(!['data','static_html','interaction','visual'].includes(check))throw Error('Invalid check');
const artifact=check==='data'?'spec-open-questions.yaml':arg('--html')??'spec-completeness-review.html';
const target=localPath(root,artifact);let status=arg('--status')??'passed',note=arg('--note'),evidence=arg('--evidence');
if(!['passed','failed','blocked','not_run'].includes(status))throw Error('Invalid status');
if(check==='static_html'&&status==='passed'){
 const html=readFileSync(target,'utf8'),catalog=map(YAML.parse(readFileSync(path.join(root,'spec-open-questions.yaml'),'utf8')));
 const ids=[...html.matchAll(/<article[^>]*id="([^"]+)"/g)].map(m=>m[1]);
 if(ids.length!==catalog.questions.length||new Set(ids).size!==ids.length||catalog.questions.some((q:any)=>!ids.includes(q.id)))throw Error('HTML question IDs differ from catalog');
 for(const m of html.matchAll(/href="#([^"]+)"/g))if(!ids.includes(m[1]))throw Error('Broken internal question link');
 const assets=JSON.parse(html.match(/<script type="application\/json" id="image-assets">([\s\S]*?)<\/script>/)?.[1]??'{}');
 const validImage=(u:any)=>typeof u==='string'&&/^data:image\/(png|jpeg|webp);base64,/.test(u)&&Buffer.from(u.split(',')[1],'base64').length>=50;
 for(const m of html.matchAll(/<img[^>]*src="([^"]+)"/g))if(!validImage(m[1]))throw Error('Missing embedded image');
 for(const m of html.matchAll(/<img[^>]*data-image-key="([^"]+)"/g))if(!validImage(assets[m[1]]))throw Error('Missing embedded image asset');
 for(const m of html.matchAll(/class="reply-link" href="([^"]+)"/g)){const u=new URL(m[1].replaceAll('&amp;','&'));if(!['https:','http:'].includes(u.protocol))throw Error('Unsafe reply URL');}
 for(const m of html.matchAll(/<script>([\s\S]*?)<\/script>/g))new Script(m[1]);
 note='問題 ID、內部跳轉、內嵌圖片、回覆 URL 與程式語法檢查通過；未執行畫面或互動驗收。';
}else {
 if(!note)throw Error('--note is required for manual status');
 if(status==='passed'&&!evidence)throw Error('Passed manual checks require --evidence (actual test results or screenshots)');
 if(evidence&&!existsSync(localPath(root,evidence)))throw Error('Evidence does not exist');
}
report.checks=map(report.checks);report.checks[check]={status,checked_at:new Date().toISOString(),artifact,artifact_sha256:sha(target),note,...(evidence?{evidence}:{} )};
for(const name of ['data','static_html','interaction','visual'])report.checks[name]??={status:'not_run',note:'尚未執行。'};
writeFileSync(file,YAML.stringify(report));console.log(`${check}: ${status}`);
