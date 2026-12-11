"""Synthetic scope and existing-QR edit regressions; no product/remote actions."""
import copy
import json
from pathlib import Path
import subprocess
import sys
import unittest
import tempfile
import acceptance_scope as scope
import verification_result as vr
import qr_edit_guard as edit
from test_verification_result import fixture

def scoped():
    d=fixture();d['acceptance_policy']='source-scope-v1';b=d['bugs'][0]
    b['status']='FAIL';b['checkpoints'][0].update(status='failed',step_ids=['1'])
    b.update(extension_status='PASS',extension_result='Synthetic fresh project endpoints preserved')
    refs=['checkpoint:clip','extension']
    b['acceptance_scope']={'reviewer':'synthetic','reviewed_at':'2026-11-10','rationale':'Synthetic original issue excludes legacy project; fresh project is acceptance branch',
      'basis':[{'id':'source-rule','source_ref':'SYNTHETIC issue comment','rule':'Legacy project excluded; fresh project accepted','owner':'synthetic owner','source_date':'2026-11-04'}],
      'branches':[{'observation_ref':r,'membership':'excluded' if r.startswith('checkpoint') else 'included','basis_ids':['source-rule'],'reason':'Original source scope','observation_sha256':scope.fingerprint(scope.observation(b,r))} for r in refs],
      'status':'PASS','correction':{'from_status':'FAIL','authority_ref':'SYNTHETIC HUMAN ONLY','reason':'apply original scope','changed_at':'2026-11-10','previous_record_ref':'synthetic historical result'}}
    return d

def edit_config():
    codes=['BUG-a','BUG-b'];old={'test_result':'Bug Verify [OK=1 & NG=1] (OLD)','details':'old','short_description':'reuse OLD; NEXT untested',
        'reasons':{c:'original full '+c for c in codes},'bug_results':{'BUG-a':'NG','BUG-b':'OK'},'bug_comments':{c:'' for c in codes}}
    desired=copy.deepcopy(old);desired.update(test_result='Bug Verify [OK=2] (OLD)',details='corrected; NEXT untested');desired['bug_results']['BUG-a']='OK';desired['reasons']['BUG-a']='corrected full BUG-a; legacy failure retained'
    return {'before':{'qr_id':'QR-existing','tr':'TR-existing','run_id':'synthetic','source_ref':'synthetic actual UI','observed_at':'2026-11-10','fields':old,
       'comments':{c:[{'id':'original-'+c,'content':old['reasons'][c],'kind':'current'}] for c in codes}},
       'desired_fields':desired,'observed_build':'OLD','target_build':'NEXT','authority_ref':'SYNTHETIC human edit grant',
       'behavior':{'operation':'edit_save','effect':'append_all','source_ref':'synthetic edit behavior observation'}}

def actual_for(p):
    b=p['before'];a={k:b[k] for k in ('qr_id','tr','run_id')};a.update(saved=True,source_ref='synthetic final readback',observed_at='2026-11-10',fields=copy.deepcopy(p['desired_fields']),tr_results=copy.deepcopy(p['desired_fields']['bug_results']),comments={})
    for c in a['tr_results']:
        a['comments'][c]=[{'id':'original-'+c,'kind':'current','content':p['desired_fields']['reasons'][c]}]
        if c in p['history_texts']:a['comments'][c].append({'id':'auto-'+c,'kind':'history','content':p['history_texts'][c]})
    return a

class ScopeTests(unittest.TestCase):
    def test_excluded_failure_retained_in_all_projections(self):
        d=scoped();before=copy.deepcopy(d);out=vr.project(d)
        self.assertEqual(d,before);self.assertEqual(d['bugs'][0]['status'],'FAIL')
        self.assertIn('[OK=1]',out['qr']['test_result']);self.assertEqual(out['qr']['bug_results']['BUG-test'],'OK')
        for text in (out['comments']['BUG-test'],out['qr']['reasons']['BUG-test'],out['qr']['details']):
            self.assertIn('範圍外觀察',text);self.assertIn('FAIL → PASS',text);self.assertIn('SYNTHETIC issue comment',text)
        self.assertEqual(vr.check(d,out)['status'],'consistent')
    def test_in_scope_failure_still_fails(self):
        d=scoped();b=d['bugs'][0];b['acceptance_scope']['branches'][0]['membership']='included';b['acceptance_scope']['status']='FAIL'
        self.assertIn('NG=1',vr.project(d)['qr']['test_result'])
    def test_unknown_in_scope_not_pass(self):
        d=scoped();b=d['bugs'][0];b['extension_status']='INCOMPLETE';r=b['acceptance_scope']['branches'][1];r['observation_sha256']=scope.fingerprint(scope.observation(b,'extension'));b['acceptance_scope']['status']='INCOMPLETE'
        self.assertEqual(vr.project(d)['qr']['bug_results']['BUG-test'],'未完成')
    def test_reject_missing_basis_membership_authority_and_all_excluded(self):
        mutations=[lambda b:b['acceptance_scope'].update(basis=[]),lambda b:b['acceptance_scope']['branches'].pop(0),lambda b:b['acceptance_scope']['correction'].pop('authority_ref'),lambda b:b['acceptance_scope']['branches'][1].update(membership='excluded'),lambda b:b['acceptance_scope'].update(status='FAIL')]
        for mutate in mutations:
            d=scoped();mutate(d['bugs'][0])
            with self.subTest(mutate=mutate),self.assertRaises(ValueError):vr.project(d)
    def test_changed_observation_requires_review(self):
        d=scoped();d['bugs'][0]['extension_result']+=' drift'
        with self.assertRaises(ValueError):vr.project(d)
    def test_policy_requires_every_bug_scope(self):
        d=scoped();d['bugs'][0].pop('acceptance_scope')
        with self.assertRaises(ValueError):vr.project(d)
    def test_legacy_unchanged_and_no_in_place_pass_rewrite(self):
        d=fixture();self.assertIn('OK=1',vr.project(d)['qr']['test_result'])
        d=scoped();d['bugs'][0]['status']='PASS'
        with self.assertRaises(ValueError):vr.project(d)

class QREditTests(unittest.TestCase):
    def test_old_or_zero_count_edit_plan_cannot_certify_new_save(self):
        prepared = edit.plan(edit_config())
        prepared.pop('observed_build')
        with self.assertRaisesRegex(ValueError, 'prepare edit plan again'):
            edit.reconcile(prepared, actual_for(prepared))
        prepared = edit.plan(edit_config())
        prepared['desired_fields']['test_result'] = 'Bug Verify [OK=2 & NG=0] (OLD)'
        prepared['payload_sha256'] = scope.fingerprint(prepared['desired_fields'])
        with self.assertRaisesRegex(ValueError, 'omit zero counts'):
            edit.reconcile(prepared, actual_for(prepared))

    def test_edit_requires_canonical_summary_but_accepts_historical_before(self):
        for results, canonical, zero_format in (
                ({'BUG-a': 'OK', 'BUG-b': 'OK'}, 'Bug Verify [OK=2] (OLD)',
                 'Bug Verify [OK=2 & NG=0] (OLD)'),
                ({'BUG-a': 'NG', 'BUG-b': 'NG'}, 'Bug Verify [NG=2] (OLD)',
                 'Bug Verify [OK=0 & NG=2] (OLD)'),
                ({'BUG-a': 'OK', 'BUG-b': 'NG'}, 'Bug Verify [OK=1 & NG=1] (OLD)', None)):
            with self.subTest(results=results):
                config = edit_config()
                config['before']['fields']['bug_results'] = {'BUG-a': 'OK', 'BUG-b': 'OK'}
                config['before']['fields']['test_result'] = 'Bug Verify [OK=2 & NG=0] (OLD)'
                config['desired_fields'].update(bug_results=results, test_result=canonical)
                before = copy.deepcopy(config)
                prepared = edit.plan(config)
                self.assertEqual(config, before)
                self.assertEqual(edit.reconcile(prepared, actual_for(prepared))['status'], 'confirmed')
                actual = actual_for(prepared)
                actual['fields']['test_result'] = zero_format or 'Bug Verify [OK=0 & NG=2] (OLD)'
                with self.assertRaises(ValueError):
                    edit.reconcile(prepared, actual)
                if zero_format:
                    config['desired_fields']['test_result'] = zero_format
                    with self.assertRaisesRegex(ValueError, 'omit zero counts'):
                        edit.plan(config)

    def test_append_all_includes_unchanged_rows_and_one_current(self):
        c=edit_config();before=copy.deepcopy(c);p=edit.plan(c);self.assertEqual(c,before)
        self.assertEqual(set(p['history_texts']),{'BUG-a','BUG-b'})
        self.assertEqual(edit.reconcile(p,actual_for(p))['status'],'confirmed')
    def test_create_observation_cannot_admit_edit(self):
        c=edit_config();c['behavior']['operation']='create'
        with self.assertRaises(ValueError):edit.plan(c)
    def test_unknown_blocks_without_probe_or_new_comment(self):
        c=edit_config();c['behavior']['effect']='unknown';p=edit.plan(c);self.assertEqual(p['status'],'blocked')
        with self.assertRaises(ValueError):edit.reconcile(p,actual_for(p))
    def test_reject_duplicate_current_or_wrong_history(self):
        p=edit.plan(edit_config())
        for kind in ('duplicate','full_history','missing_peer'):
            a=actual_for(p)
            if kind=='duplicate':a['comments']['BUG-a'].append({'id':'extra','kind':'current','content':p['desired_fields']['reasons']['BUG-a']})
            if kind=='full_history':a['comments']['BUG-b'][1]['content']=p['desired_fields']['reasons']['BUG-b']
            if kind=='missing_peer':a['comments'].pop('BUG-b')
            with self.subTest(kind=kind),self.assertRaises(ValueError):edit.reconcile(p,a)
    def test_same_qr_full_fields_and_tr_required(self):
        p=edit.plan(edit_config())
        for kind in ('new_id','field','tr','save'):
            a=actual_for(p)
            if kind=='new_id':a['qr_id']='QR-new'
            if kind=='field':a['fields']['details']='truncated'
            if kind=='tr':a['tr_results']['BUG-a']='NG'
            if kind=='save':a['saved']=False
            with self.subTest(kind=kind),self.assertRaises(ValueError):edit.reconcile(p,a)
    def test_comment_identity_changes_need_observed_modify_lineage(self):
        p=edit.plan(edit_config());a=actual_for(p);a['comments']['BUG-a'][0]['id']='modified'
        with self.assertRaises(ValueError):edit.reconcile(p,a)
        a['modify_lineage']={'BUG-a':{'from_id':'original-BUG-a','to_id':'modified','old_retired':True,'source_ref':'synthetic Modify UI'}}
        self.assertEqual(edit.reconcile(p,a)['status'],'confirmed')
    def test_counts_and_held_scope_cannot_drift(self):
        for mode in ('counts','extra','comment'):
            c=edit_config()
            if mode=='counts':c['desired_fields']['test_result']='Bug Verify [OK=1 & NG=1] (OLD)'
            if mode=='extra':c['desired_fields']['bug_results']['HELD']='OK'
            if mode=='comment':c['desired_fields']['bug_comments']['BUG-a']='duplicate'
            with self.subTest(mode=mode),self.assertRaises(ValueError):edit.plan(c)
    def test_none_route_rejects_unexpected_append_and_prior_history_loss(self):
        c=edit_config();c['behavior']['effect']='none';p=edit.plan(c);a=actual_for(p);self.assertEqual(edit.reconcile(p,a)['status'],'confirmed')
        a['comments']['BUG-a'].append({'id':'unplanned','kind':'history','content':'unexpected'})
        with self.assertRaises(ValueError):edit.reconcile(p,a)
        c=edit_config();c['before']['comments']['BUG-a'].append({'id':'retained','kind':'history','content':'original history'});p=edit.plan(c)
        with self.assertRaises(ValueError):edit.reconcile(p,actual_for(p))
    def test_documented_portable_example_cli(self):
        path=Path(__file__).parents[1]/'examples/scope-and-qr-edit.sample.json';sample=json.loads(path.read_text(encoding='utf-8'));self.assertEqual(vr.project(sample['result'])['qr']['bug_results']['BUG-test'],'OK');p=edit.plan(sample['edit']);a=actual_for(p);self.assertEqual(edit.reconcile(p,a)['status'],'confirmed')
        with tempfile.TemporaryDirectory() as directory:
            root=Path(directory);source=root/'edit.json';source.write_text(json.dumps(sample['edit']),encoding='utf-8')
            command=[sys.executable,'-X','utf8','-B',str(Path(edit.__file__))]
            run=subprocess.run(command+['plan',str(source)],capture_output=True,text=True,encoding='utf-8',check=True)
            planned=json.loads(run.stdout);check=root/'check.json';check.write_text(json.dumps({'plan':planned,'actual':actual_for(planned)}),encoding='utf-8')
            result=subprocess.run(command+['check',str(check)],capture_output=True,text=True,encoding='utf-8',check=True)
            self.assertEqual(json.loads(result.stdout)['status'],'confirmed')
            self.assertEqual(json.loads(source.read_text(encoding='utf-8')),sample['edit'])
    def test_same_build_history_does_not_claim_untested(self):
        c=edit_config();c['target_build']='OLD';p=edit.plan(c)
        self.assertTrue(all('未實測' not in x for x in p['history_texts'].values()))


if __name__=='__main__':unittest.main()
