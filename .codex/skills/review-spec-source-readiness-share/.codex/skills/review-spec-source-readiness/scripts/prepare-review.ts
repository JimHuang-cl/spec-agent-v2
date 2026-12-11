import {existsSync,readFileSync,writeFileSync} from 'node:fs';
import path from 'node:path';
import YAML from 'yaml';
import {map,localPath} from './pm-source.ts';
import {buildIndex,planReview,writeIndex} from './review-source-index.ts';
import {recordMetrics} from './review-performance.ts';
import {sha} from './review-supplements.ts';
const started=performance.now(),arg=(n:string)=>process.argv.includes(n)?process.argv[process.argv.indexOf(n)+1]:null;
if(!arg('--feature-root'))throw Error('--feature-root is required');const root=path.resolve(arg('--feature-root')!);
const index=buildIndex(root),baselinePath=localPath(root,arg('--baseline')??'source-index-baseline.json');
const baseline=existsSync(baselinePath)?JSON.parse(readFileSync(baselinePath,'utf8')):null;
const plan=planReview(index,baseline);writeIndex(root,index);writeFileSync(path.join(root,'review-plan.json'),JSON.stringify(plan,null,2));
if(process.argv.includes('--accept-reviewed-baseline')){
 const file=path.join(root,'review-validation.yaml');const report=existsSync(file)?map(YAML.parse(readFileSync(file,'utf8'))):{};
 const data=map(map(report.checks).data);
 if(data.status!=='passed'||data.artifact!=='spec-open-questions.yaml'||data.artifact_sha256!==sha(path.join(root,'spec-open-questions.yaml'))||!data.evidence||!existsSync(localPath(root,data.evidence)))throw Error('Baseline acceptance requires current data validation and evidence; human source review must already be complete.');
 index.review_completed=true;
 writeFileSync(baselinePath,JSON.stringify(index,null,2));
}
recordMetrics(root,'prepare',started,{pages:index.pages.length,recheck_pages:plan.recheck_pages.length,reuse_pages:plan.reuse_pages.length,mode:plan.mode});console.log(JSON.stringify({mode:plan.mode,pages:index.pages.length,recheck_pages:plan.recheck_pages.length,reuse_pages:plan.reuse_pages.length,reason:plan.reason}));
