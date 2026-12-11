import {readFileSync,appendFileSync} from 'node:fs';
import path from 'node:path';
import YAML from 'yaml';
import {localPath} from './pm-source.ts';
const arg=(name:string)=>process.argv[process.argv.indexOf(name)+1];
if(!process.argv.includes('--feature-root')||!process.argv.includes('--record'))throw Error('--feature-root and --record are required');
const root=path.resolve(arg('--feature-root'));
const record=YAML.parse(readFileSync(localPath(root,arg('--record')),'utf8'));
if(record.schema_version!=='completeness_trial_work/v1'||!record.run_id||!record.stage||!record.evidence)throw Error('Work record requires schema, run_id, stage and evidence');
readFileSync(localPath(root,record.evidence));
for(const k of ['elapsed_ms','source_reads','pages_read','pages_reread','pages_reused','correction_rounds'])if(!Number.isFinite(record[k])||record[k]<0)throw Error(`Invalid ${k}`);
if(!Number.isInteger(record.correction_rounds)||record.correction_rounds>2)throw Error('At most two correction rounds');
if(record.token_usage!=null&&(!Number.isInteger(record.token_usage)||record.token_usage<0||!record.token_telemetry_evidence))throw Error('Token usage requires authoritative telemetry evidence');
if(record.token_usage!=null)readFileSync(localPath(root,record.token_telemetry_evidence));
appendFileSync(path.join(root,'review-metrics.jsonl'),JSON.stringify({...record,recorded_at:new Date().toISOString(),measurement:'reviewer_recorded_not_automatically_observed',token_usage:record.token_usage??null,
  reuse_ratio:record.pages_read+record.pages_reused?record.pages_reused/(record.pages_read+record.pages_reused):null})+'\n');
