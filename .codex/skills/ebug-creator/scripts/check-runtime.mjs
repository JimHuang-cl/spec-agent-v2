import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {pathToFileURL} from 'node:url';
import {spawnSync} from 'node:child_process';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const pkg=JSON.parse(fs.readFileSync(path.join(root,'package.json'),'utf8'));
const require=createRequire(path.join(root,'package.json')),gaps=[],packages={};
const [major,minor]=process.versions.node.split('.').map(Number);
if(major<22||(major===22&&minor<14))gaps.push('Node.js 22.14 or newer is required');
for(const [name,expected] of Object.entries(pkg.dependencies)){
 try{const target=require.resolve(name+'/package.json');
  if(!target.startsWith(path.join(root,'node_modules')+path.sep))throw Error('outside skill');
  const actual=JSON.parse(fs.readFileSync(target,'utf8')).version;packages[name]=actual;
  if(actual!==expected)gaps.push(name+' version differs from package.json');
 }catch{gaps.push(name+' is missing from this skill; run npm ci --ignore-scripts inside the extracted ebug-creator folder')}
}
if(process.argv.includes('--capabilities')){
 const resolved={};for(const name of Object.keys(pkg.dependencies)){try{resolved[name]=Boolean(require.resolve(name+'/package.json'));}catch{resolved[name]=false;}}
 const nativeProbes={};if(process.argv.includes('--probe-native'))for(const name of ['source-bundle','task-policy']){
  const url=pathToFileURL(path.join(root,'scripts',name+'.ts')).href;
  const result=spawnSync(process.execPath,['--input-type=module','-e',`await import(${JSON.stringify(url)})`],{encoding:'utf8',timeout:5000,maxBuffer:1024*1024});nativeProbes[name]={moduleLoadPassed:result.status===0,scope:'Actual native module load only; no CLI action, fixture, network or publication execution'};
 }
 const runnable=Object.values(resolved).every(Boolean),nativePartial=Object.values(nativeProbes).some(p=>p.moduleLoadPassed);
 console.log(JSON.stringify({status:gaps.length?(runnable||nativePartial?'partial':'blocked'):'ready',dependencyCompliance:gaps.length?'not-compliant':'compliant',node:process.versions.node,nativeTypeScript:process.features.typescript??'unavailable',nativeProbes,commands:{review:{dependenciesResolved:runnable,execution:'not-probed'},sourceBundle:{dependenciesResolved:resolved.tsx,nativeModuleLoad:nativeProbes['source-bundle']??'not-probed',execution:'not-probed'},runtimeCheck:{execution:'observed'}},packages,resolved,gaps,scope:'Read-only resolution/current runtime and optional safe native import probes only; individual CLI actions require their own fixture verification; no installation or token access',publicationAuthorized:false},null,2));
}else console.log(JSON.stringify({status:gaps.length?'blocked':'ready',node:process.versions.node,packages,gaps,scope:'Offline runtime prerequisites only; no token, browser, network or publication check',publicationAuthorized:false},null,2));
if(gaps.length)process.exitCode=1;
