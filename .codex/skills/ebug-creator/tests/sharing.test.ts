import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
const root=fileURLToPath(new URL('../',import.meta.url));
test('shareable dependency lock has registry integrity and no author workspace dependency',()=>{
 const pkg=JSON.parse(fs.readFileSync(path.join(root,'package.json'),'utf8'));
 const lock=JSON.parse(fs.readFileSync(path.join(root,'package-lock.json'),'utf8'));
 assert.deepEqual(pkg.dependencies,{tsx:'4.23.0',yaml:'2.9.0'});
 assert.deepEqual(lock.packages[''].dependencies,pkg.dependencies);
 for(const [name,value] of Object.entries(lock.packages) as [string,any][]){if(!name)continue;assert.ok(name.startsWith('node_modules/'));assert.equal(value.link,undefined);assert.match(value.resolved,/^https:\/\/registry\.npmjs\.org\//);assert.match(value.integrity,/^sha512-/);}
 assert.equal(pkg.private,true);assert.equal(pkg.type,'module');
});
test('fresh recipient gets actionable blocked status before dependencies and no publication authority',t=>{
 const base=fs.mkdtempSync(path.join(os.tmpdir(),'ebug-recipient-'));t.after(()=>fs.rmSync(base,{recursive:true,force:true}));
 fs.mkdirSync(path.join(base,'scripts'));fs.copyFileSync(path.join(root,'package.json'),path.join(base,'package.json'));fs.copyFileSync(path.join(root,'scripts/check-runtime.mjs'),path.join(base,'scripts/check-runtime.mjs'));
 const result=spawnSync(process.execPath,[path.join(base,'scripts/check-runtime.mjs')],{cwd:base,encoding:'utf8'});assert.equal(result.status,1,result.stderr);
 const report=JSON.parse(result.stdout);assert.equal(report.status,'blocked');assert.equal(report.publicationAuthorized,false);assert.equal(report.gaps.length,2);assert.ok(report.gaps.every((g:string)=>g.includes('npm ci --ignore-scripts')));assert.equal(fs.existsSync(path.join(base,'node_modules')),false);
});
