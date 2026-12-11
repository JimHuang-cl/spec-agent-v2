"""Synthetic reuse of retained HTML/uploads; no external publication."""
import copy
import hashlib
import json
import unittest
import test_complete_gates as complete
import verification_result as vr
import publish_state as journal


class HistoricalPublicationResume(unittest.TestCase):
    def setUp(self):
        self.f = complete.CompleteGates(unittest.defaultTestLoader.getTestCaseNames(complete.CompleteGates)[0])
        self.f.setUp(); self.addCleanup(self.f.doCleanups)
        self.data = copy.deepcopy(self.f.data)
        source = self.f.result
        self.data['bugs'][0]['html_report']['historical_result_binding'] = {
            'path': str(source), 'sha256': hashlib.sha256(source.read_bytes()).hexdigest()}
        old_tr = self.data['tr']; self.data['tr'] = 'TR-next'
        self.data['publication'].update(source_tr=old_tr, target_tr='TR-next', target_build='NEXT',
            result_origin='historical_reuse', authorization_refs=['SYNTHETIC-USER-NOT-REAL-AUTHORITY'], comment_route='qr_auto')
        for a in self.data['authorizations']:a['trs'].append('TR-next')
        self.data['qr_reason_mode'] = 'full_comment'

    def test_reuse_keeps_source_report_and_full_auto_comment(self):
        before = self.f.html.read_bytes()
        out = vr.project(self.data)
        self.assertEqual(out['comments'], out['qr']['reasons'])
        self.assertIn('未實測', out['qr']['details'])
        self.assertEqual(before, self.f.html.read_bytes())

    def test_reuse_rejects_changed_observation_and_source(self):
        self.data['bugs'][0]['result'] += ' changed'
        with self.assertRaises(ValueError):vr.project(self.data)
        self.data['bugs'][0]['result'] = self.f.data['bugs'][0]['result']
        self.data['bugs'][0]['html_report']['historical_result_binding']['sha256'] = '0'*64
        with self.assertRaises(ValueError):vr.project(self.data)

    def test_requires_explicit_scope_and_auto_route(self):
        self.data['authorizations'] = []
        with self.assertRaises(ValueError):vr.project(self.data)
        self.data['authorizations'] = copy.deepcopy(self.f.data['authorizations'])
        self.data['publication']['comment_route'] = 'ebug'
        with self.assertRaises(ValueError):vr.project(self.data)

    def test_retarget_preserves_journal_and_rejects_unconfirmed_upload(self):
        result = self.f.root/'target.json'; output = self.f.root/'target-output.json'
        out = vr.project(self.data)
        result.write_text(json.dumps(self.data), encoding='utf-8');output.write_text(json.dumps(out), encoding='utf-8')
        context = {**self.f.state['context'], 'tr':'TR-next', 'authorizations':self.data['authorizations']}
        event = {'revision':self.f.state['revision'],'action':'retarget_unpublished','context':context,
                 'result_binding':{'result_file':str(result),'outgoing_file':str(output)},'observation':'SYNTHETIC explicit reuse authorization and actual target'}
        prior = copy.deepcopy(self.f.state)
        changed = journal.update(prior,event)
        self.assertEqual(changed['context']['tr'],'TR-next')
        self.assertEqual(changed['context_history'][0],prior['context'])
        self.assertEqual(prior,self.f.state)
        prior['operations']['upload:fake']={'kind':'upload','status':'unknown','bug':'BUG-test'}
        with self.assertRaises(ValueError):journal.update(prior,event)

    def test_auto_create_requires_observed_form_lineage(self):
        f = self.f
        f.event('policy', bug='BUG-test', route='qr_auto')
        f.upload(); f.prepare('comment'); key = f.prepare('qr_submit')
        snapshot = {'form_ref':'synthetic unsaved form', 'source_ref':'synthetic UI', 'observed_at':journal.now(),
            'payload_hash':f.state['operations'][key]['hash'], 'test_result':f.output['qr']['test_result'],
            'fields':f.output['qr'], 'rows':[{'bug':'BUG-test','selected':True,'result':'OK'}],
            'bug_comment_controls':{'mode':'absent','values':{},'source_ref':'synthetic absent'}}
        f.begin(key, qr_readback=snapshot)
        match = {'id':'QR-created','url':'https://example.invalid/QR-created','saved':True,'submitted':True,
                 'hash':f.state['operations'][key]['hash'],'fields':f.output['qr']}
        f.event('reconcile',key=key,matches=[match])
        self.assertEqual(f.state['operations'][key]['status'],'blocked')
        match.update(created_from_form='synthetic unsaved form',tr='TR-test',creation_source_ref='synthetic actual transition')
        f.event('reconcile',key=key,matches=[match])
        self.assertEqual(f.state['operations'][key]['status'],'confirmed')


if __name__ == '__main__':unittest.main()
