import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import YAML from 'yaml';
test('records review work and rejects token counts without telemetry',()=>{
  const root=mkdtempSync(path.join(tmpdir(),'review-work-'));
  try {
    writeFileSync(path.join(root,'log.md'),'Observed work log');
    const record:any={schema_version:'completeness_trial_work/v1',run_id:'test',stage:'source_review',evidence:'log.md',elapsed_ms:10,source_reads:2,pages_read:2,pages_reread:1,pages_reused:2,correction_rounds:0,token_usage:null};
    const run=()=>spawnSync(process.execPath,['--import','tsx','.codex/skills/review-spec-completeness-trial/scripts/record-review-work.ts','--feature-root',root,'--record','work.yaml'],{encoding:'utf8'});
    writeFileSync(path.join(root,'work.yaml'),YAML.stringify(record));
    assert.equal(run().status,0);
    const result=JSON.parse(readFileSync(path.join(root,'review-metrics.jsonl'),'utf8'));
    assert.equal(result.reuse_ratio,0.5);assert.equal(result.token_usage,null);
    record.token_usage=100;writeFileSync(path.join(root,'work.yaml'),YAML.stringify(record));assert.notEqual(run().status,0);
  }finally {rmSync(root,{recursive:true,force:true});}
});
