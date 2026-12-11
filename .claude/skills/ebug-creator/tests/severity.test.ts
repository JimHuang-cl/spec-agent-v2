import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { CRITERIA, SEVERITY_POLICY, severityGaps, type SeverityAssessment } from '../scripts/severity.ts';

const sample=()=>JSON.parse(fs.readFileSync(new URL('../examples/severity.sample.json',import.meta.url),'utf8'));
test('every functional and UI/UX criterion maps to its documented level, not remote wording',()=>{
  for(const [criterion,ordinal] of Object.entries(CRITERIA)){
    const c=sample(),a=c.severityAssessment as SeverityAssessment;
    a.category=criterion.startsWith('functional.')?'functional':'ui-ux';a.criteria=[criterion as keyof typeof CRITERIA];a.level=`S${ordinal}` as SeverityAssessment['level'];
    a.remote.label=`${ordinal} ${['','Critical/Blocking','Major','Normal','Minor (Other)'][ordinal]}`;c.severity=a.remote.label;
    assert.deepEqual(severityGaps(a,{...c.ebugTarget,severity:c.severity}),[],criterion);
  }
});
test('highest supported impact wins and categories cannot be mixed',()=>{
  const c=sample(),a=c.severityAssessment;a.criteria=['ui-ux.low-user-impact','ui-ux.core-task-blocked'];
  assert.ok(severityGaps(a,{...c.ebugTarget,severity:c.severity}).some(x=>x.includes('highest-impact')));
  a.level='S1';a.remote.label='1 Critical/Blocking';c.severity=a.remote.label;
  assert.deepEqual(severityGaps(a,{...c.ebugTarget,severity:c.severity}),[]);
  a.criteria.push('functional.requirement-or-monetization');assert.ok(severityGaps(a,{...c.ebugTarget,severity:c.severity}).some(x=>x.includes('category')));
});
test('insufficient evidence is separate from a provisional S3 and cannot pass filing',()=>{
  const c=sample(),a=c.severityAssessment;a.category='functional';a.criteria=['functional.hard-to-notice-or-unclear-evidence'];a.evidence.status='insufficient';a.evidence.limitations=['Symptom impact is not established'];
  const g=severityGaps(a,{...c.ebugTarget,severity:c.severity});assert.ok(g.some(x=>x.includes('insufficient')));assert.ok(!g.some(x=>x.includes('highest-impact')));
  a.level='undetermined';a.criteria=[];assert.ok(severityGaps(a,{...c.ebugTarget,severity:c.severity}).some(x=>x.includes('undetermined')));
});
test('mapping requires actual template/options, rationale and exact chosen label',()=>{
  for(const change of [
    (a:SeverityAssessment)=>{a.remote.templateId='wrong'},
    (a:SeverityAssessment)=>{a.remote.confirmed=false},
    (a:SeverityAssessment)=>{a.remote.observedRefs=[]},
    (a:SeverityAssessment)=>{a.remote.rationale=''},
    (a:SeverityAssessment)=>{a.remote.value=''},
    (a:SeverityAssessment)=>{a.remote.label='2 Major'},
    (a:SeverityAssessment)=>{a.rationale=''},
    (a:SeverityAssessment)=>{a.evidence.refs=[]}
  ]){const c=sample();change(c.severityAssessment);assert.ok(severityGaps(c.severityAssessment,{...c.ebugTarget,severity:c.severity}).length>0)}
});
test('non-PDR mapping uses reviewed semantic rationale, not PDR numeric assumptions',()=>{
  const c=sample();c.ebugTarget.product='MyEdit';c.severity='Must Fix';c.severityAssessment.remote.field='Severity';c.severityAssessment.remote.label='Must Fix';c.severityAssessment.remote.value='2';c.severityAssessment.remote.rationale='Synthetic reviewed mapping: the product template uses its own scale';
  assert.deepEqual(severityGaps(c.severityAssessment,{...c.ebugTarget,severity:c.severity}),[]);
});
test('legacy/malformed assessments stay gaps without inventing a grade',()=>{
  for(const a of [undefined,null,{}, {policy:SEVERITY_POLICY,criteria:[null,'unknown'],evidence:null,remote:[]}])assert.ok(severityGaps(a,{product:'PowerDirector',templateId:'legacy',severity:'3 Normal'}).length>0);
});
