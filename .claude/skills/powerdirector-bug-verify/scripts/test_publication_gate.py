"""Synthetic UI snapshots only; never contact eCL or certify product behavior."""
import copy
import hashlib
import json
from pathlib import Path
import tempfile
import unittest
from datetime import datetime, timezone, timedelta

from test_evidence_review import reviewed, publish as j
from test_verification_result import gate
import publication_gate as pg


class PublicationV2Tests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        self.data = reviewed(self.root)
        self.data['publication_policy'] = pg.POLICY
        self.data['publication'] = {'source_tr': 'TR-test', 'target_tr': 'TR-test',
            'observed_build': self.data['build'], 'target_build': self.data['build']}
        self.report = self.root/'BUG-test.html'
        self.report.write_text('<html>BUG-test SYNTHETIC ONLY</html>', encoding='utf-8')
        self.bug = self.data['bugs'][0]
        self.bug['extension_seconds'] = 120
        self.bug['html_report'] = {'path': str(self.report), 'sha256': hashlib.sha256(self.report.read_bytes()).hexdigest(),
            'reviewed': True, 'review_ref': 'synthetic report inspection'}
        # Extension claim binds every extension_* field.
        from test_evidence_review import reviewer
        for key, claim, *_ in reviewer.claims(self.bug, strict=True):
            self.bug['evidence_review']['judgments'][key]['claim_sha256'] = reviewer.claim_hash(claim)
        self.result_file, self.outgoing_file = self.root/'result.json', self.root/'outgoing.json'
        self.write_result()
        self.context = {k: self.data[k] for k in ('run_id', 'tr', 'build', 'evidence_policy', 'publication_policy')}
        self.context.update(bugs=['BUG-test'], result_gate='pdr-result-v1', authorization_source='synthetic only')
        self.state = j.initial(self.context)
        self.event('policy', bug='BUG-test', route='ebug')

    def write_result(self):
        self.output = gate.project(self.data)
        self.result_file.write_text(json.dumps(self.data), encoding='utf-8')
        self.outgoing_file.write_text(json.dumps(self.output), encoding='utf-8')

    def event(self, action, **extra):
        self.state = j.update(self.state, dict(action=action, revision=self.state['revision'], observation='synthetic UI source', **extra))

    def prepare(self, kind):
        content = self.output['comments']['BUG-test'] if kind == 'comment' else json.dumps(self.output['qr'], ensure_ascii=False, sort_keys=True, separators=(',', ':'))
        self.event('prepare', kind=kind, bug='BUG-test' if kind == 'comment' else None, before=[], content=content,
            result_binding={'result_file': str(self.result_file), 'outgoing_file': str(self.outgoing_file)})
        return kind + ':' + ('BUG-test' if kind == 'comment' else 'TR-test')

    def upload(self, status='verified', mode='download'):
        self.event('prepare', kind='upload', bug='BUG-test', file=str(self.report), before=[])
        key = 'upload:BUG-test:' + self.bug['html_report']['sha256']
        self.event('begin', key=key)
        self.event('upload_complete', key=key, name=self.report.name, complete=True, source_ref='synthetic completed upload')
        retrieved = self.root/'retrieved.html'
        retrieved.write_bytes(self.report.read_bytes())
        self.match = dict(id='ATT-1', url=self.bug['published_evidence'][0]['url'], saved=True,
            hash=self.bug['html_report']['sha256'], retrieval={'mode': mode, 'status': status, 'bug': 'BUG-test',
            'content_checked': True, 'retrieved_path': str(retrieved), 'sha256': self.bug['html_report']['sha256'], 'observed_at': j.now(),
            'source_ref': 'synthetic authenticated retrieval', 'error': 'synthetic authentication error' if status != 'verified' else ''})
        self.event('reconcile', key=key, matches=[self.match])
        return key

    def comment(self):
        key = self.prepare('comment')
        self.event('begin', key=key, authorization_reference='synthetic')
        self.event('reconcile', key=key, matches=[dict(id='COMMENT-1', url='https://example.invalid/comment', saved=True, hash=self.state['operations'][key]['hash'])])
        return key

    def qr_ready(self):
        self.upload()
        self.comment()
        key = self.prepare('qr_submit')
        snapshot = dict(qr_id='QR-1', payload_hash=self.state['operations'][key]['hash'], observed_at=j.now(), source_ref='synthetic QR UI',
            test_result=self.output['qr']['test_result'], rows=[{'bug': 'BUG-test', 'selected': True, 'result': 'OK'}])
        return key, snapshot

    def submit(self, key, snapshot):
        self.event('begin', key=key, authorization_reference='synthetic', qr_bug_comments={'BUG-test': ''}, qr_readback=snapshot)

    def test_complete_flow_and_structured_final_audit(self):
        key, snapshot = self.qr_ready()
        self.submit(key, snapshot)
        self.event('reconcile', key=key, matches=[dict(id='QR-1', url='https://example.invalid/qr', saved=True, submitted=True, hash=self.state['operations'][key]['hash'])])
        audit = dict(bug='BUG-test', comments=[dict(id='COMMENT-1', hash=self.state['operations']['comment:BUG-test']['hash'])],
            tr_result='OK', checks={k: True for k in ('attachment_present', 'comment_saved', 'url_in_comment', 'html_retrieved')})
        self.event('audit', **audit)
        self.assertEqual(self.state['audits']['BUG-test']['status'], 'confirmed')
        audit['tr_result'] = 'NG'
        self.event('audit', **audit)
        self.assertEqual(self.state['audits']['BUG-test']['status'], 'blocked')
        audit['tr_result'] = 'OK'
        audit['checks']['html_retrieved'] = False
        self.event('audit', **audit)
        self.assertIn('html_retrieved', self.state['audits']['BUG-test']['problems'])

    def test_missing_html_operation_cannot_publish(self):
        key = self.prepare('comment')
        with self.assertRaisesRegex(ValueError, 'mandatory HTML'):
            self.event('begin', key=key, authorization_reference='synthetic')

    def test_wrong_receipt_url_blocks(self):
        self.upload()
        self.state['operations'][next(k for k in self.state['operations'] if k.startswith('upload:'))]['remote']['url'] = 'https://example.invalid/other'
        key = self.prepare('comment')
        with self.assertRaisesRegex(ValueError, 'receipt'):
            self.event('begin', key=key, authorization_reference='synthetic')

    def test_auth_failure_preserves_saved_identity_and_no_retry(self):
        key = self.upload('failed')
        op = self.state['operations'][key]
        self.assertEqual(op['saved_remote']['id'], 'ATT-1')
        self.assertEqual(op['status'], 'blocked')
        self.event('reconcile', key=key, matches=[], absence_confirmed=True, absence_basis='synthetic absence')
        self.assertEqual(self.state['operations'][key]['status'], 'blocked')
        with self.assertRaises(ValueError): self.event('begin', key=key)
        self.match['retrieval']['status'] = 'verified'
        self.event('reconcile', key=key, matches=[self.match])
        self.assertEqual(self.state['operations'][key]['status'], 'confirmed')

    def test_new_tab_and_same_tab_retrieval_supported(self):
        for mode in ('new_tab', 'same_tab'):
            self.setUp()
            key = self.upload(mode=mode)
            self.assertEqual(self.state['operations'][key]['status'], 'confirmed')

    def test_upload_requires_completion_before_save_confirmation(self):
        self.event('prepare', kind='upload', bug='BUG-test', file=str(self.report), before=[])
        key = next(k for k in self.state['operations'] if k.startswith('upload:'))
        self.event('begin', key=key)
        with self.assertRaises(ValueError):
            self.event('upload_complete', key=key, name='wrong.html', complete=True, source_ref='synthetic')
        # A premature save is a durable blocked observation, retaining the saved ID.
        match = dict(id='ATT-1', url='https://example.invalid/report.html', saved=True, hash=self.bug['html_report']['sha256'], retrieval=dict(mode='download', status='failed', source_ref='synthetic', observed_at=j.now(), error='not retrieved'))
        self.event('reconcile', key=key, matches=[match])
        self.assertEqual(self.state['operations'][key]['status'], 'blocked')
        self.assertEqual(self.state['operations'][key]['saved_remote']['id'], 'ATT-1')

    def test_row_negative_cases_preserve_ready_state(self):
        key, good = self.qr_ready()
        cases = []
        for mutation in ('missing', 'duplicate', 'unselected', 'wrong', 'count', 'outside', 'hash', 'old', 'future'):
            bad = copy.deepcopy(good)
            if mutation == 'missing': bad['rows'] = []
            elif mutation == 'duplicate': bad['rows'] *= 2
            elif mutation == 'unselected': bad['rows'][0]['selected'] = False
            elif mutation == 'wrong': bad['rows'][0]['result'] = 'NG'
            elif mutation == 'count': bad['test_result'] = 'OK=2'
            elif mutation == 'outside': bad['rows'].append(dict(bug='OTHER', selected=True, result='OK'))
            elif mutation == 'hash': bad['payload_hash'] = 'stale'
            elif mutation == 'old': bad['observed_at'] = (datetime.now(timezone.utc)-timedelta(minutes=20)).isoformat()
            else: bad['observed_at'] = (datetime.now(timezone.utc)+timedelta(minutes=1)).isoformat()
            cases.append((mutation, bad))
        for mutation, bad in cases:
            before = copy.deepcopy(self.state)
            with self.subTest(mutation=mutation), self.assertRaises(ValueError): self.submit(key, bad)
            self.assertEqual(self.state, before)
        good['rows'].append(dict(bug='OTHER', selected=False))
        self.submit(key, good)

    def test_submitted_qr_must_match_row_snapshot_identity(self):
        key, snapshot = self.qr_ready()
        self.submit(key, snapshot)
        self.event('reconcile', key=key, matches=[dict(id='QR-other', url='https://example.invalid/qr', saved=True, submitted=True, hash=self.state['operations'][key]['hash'])])
        self.assertEqual(self.state['operations'][key]['status'], 'blocked')

    def test_cross_tr_build_needs_authority_and_visible_notice(self):
        self.data['publication'].update(source_tr='TR-old', target_build='25.0.1104.1')
        with self.assertRaisesRegex(ValueError, 'exception'): gate.project(self.data)
        self.data['publication']['authorization_refs'] = ['synthetic trusted-message reference; not real authority']
        output = gate.project(self.data)
        for value in (output['qr']['short_description'], output['qr']['details'], output['comments']['BUG-test']):
            self.assertIn('25.0.1104.1 未實測', value)
            self.assertIn('TR-old', value)
        self.assertIn(self.data['build'], output['qr']['test_result'])

    def test_changed_report_or_wrong_bug_blocks(self):
        self.report.write_text('OTHER', encoding='utf-8')
        with self.assertRaisesRegex(ValueError, 'HTML changed'): gate.project(self.data)
        self.bug['html_report']['sha256'] = hashlib.sha256(self.report.read_bytes()).hexdigest()
        with self.assertRaisesRegex(ValueError, 'Bug Code missing'): gate.project(self.data)

    def test_extension_budget_and_bad_policy_block(self):
        # Direct policy validation isolates timing from the semantic claim binding.
        for seconds in (True, -1, 0, 1801):
            self.bug['extension_seconds'] = seconds
            with self.subTest(seconds=seconds), self.assertRaises(ValueError): pg.validate_result(self.data)
        self.bug['extension_seconds'] = 1801
        self.bug['extension_budget_authorization_refs'] = ['synthetic extra budget authority']
        pg.validate_result(self.data)
        self.context['evidence_policy'] = None
        with self.assertRaises(ValueError): j.initial(self.context)

    def test_four_bug_rows_and_each_negative_case(self):
        expected = {'BUG-' + str(i): 'OK' for i in range(4)}
        summary = 'Bug Verify [OK=4] (' + self.state['context']['build'] + ')'
        op = {'hash': 'synthetic-hash', 'prepared_at': j.now(), 'payload': {'content': json.dumps({'bug_results': expected, 'test_result': summary})}}
        observed = dict(qr_id='QR-4', source_ref='synthetic', observed_at=j.now(), payload_hash=op['hash'],
            test_result=summary, rows=[dict(bug=code, selected=True, result='OK') for code in expected])
        pg.qr_rows(self.state, op, {'qr_readback': observed})
        for code in expected:
            bad = copy.deepcopy(observed)
            bad['rows'] = [row for row in bad['rows'] if row['bug'] != code]
            with self.subTest(code=code), self.assertRaisesRegex(ValueError, code):
                pg.qr_rows(self.state, op, {'qr_readback': bad})

    def test_modify_reuses_comment_identity_and_blocks_replacement(self):
        self.upload()
        key = self.comment()
        self.bug['published_evidence'][0]['label'] = 'Revised synthetic evidence label'
        self.write_result()
        kwargs = dict(kind='comment', bug='BUG-test', before=['COMMENT-1'], content=self.output['comments']['BUG-test'],
            result_binding={'result_file': str(self.result_file), 'outgoing_file': str(self.outgoing_file)})
        with self.assertRaises(ValueError): self.event('prepare', **kwargs)
        self.event('prepare', modify_id='COMMENT-1', **kwargs)
        self.event('begin', key=key, authorization_reference='synthetic authorized Modify')
        match = dict(id='NEW-COMMENT', url='https://example.invalid/comment', saved=True, hash=self.state['operations'][key]['hash'])
        self.event('reconcile', key=key, matches=[match])
        self.assertEqual(self.state['operations'][key]['status'], 'blocked')
        match['id'] = 'COMMENT-1'
        self.event('reconcile', key=key, matches=[match])
        self.assertEqual(self.state['operations'][key]['status'], 'confirmed')

    def test_actual_retrieved_bytes_are_checked_and_disagreement_is_durable(self):
        key = self.upload()
        Path(self.match['retrieval']['retrieved_path']).write_bytes(b'Wrong content despite expected hash field')
        self.event('reconcile', key=key, matches=[self.match])
        self.assertEqual(self.state['operations'][key]['status'], 'blocked')
        self.assertIn('Actual retrieved file', self.state['operations'][key]['problem'])

    def test_new_cli_init_rejects_legacy_context_without_creating_state(self):
        import subprocess
        import sys
        context_file, state_file = self.root/'context.json', self.root/'state.json'
        context = dict(self.context)
        del context['publication_policy']
        context_file.write_text(json.dumps(context), encoding='utf-8')
        run = subprocess.run([sys.executable, '-X', 'utf8', '-B', str(Path(j.__file__)), 'init', str(state_file), str(context_file)], capture_output=True)
        self.assertNotEqual(run.returncode, 0)
        self.assertFalse(state_file.exists())
        current_context = dict(self.context, publication_policy=pg.CURRENT_POLICY, authorizations=[], completion_target='draft')
        context_file.write_text(json.dumps(current_context), encoding='utf-8')
        run = subprocess.run([sys.executable, '-X', 'utf8', '-B', str(Path(j.__file__)), 'init', str(state_file), str(context_file)], capture_output=True)
        self.assertEqual(run.returncode, 0, run.stderr)

    def test_cumulative_time_cannot_reset_on_revision(self):
        self.prepare('comment')
        self.bug['extension_seconds'] = 30
        from test_evidence_review import reviewer
        for key, claim, *_ in reviewer.claims(self.bug, strict=True):
            self.bug['evidence_review']['judgments'][key]['claim_sha256'] = reviewer.claim_hash(claim)
        self.write_result()
        with self.assertRaisesRegex(ValueError, 'cannot decrease'):
            self.prepare('comment')

    def test_extra_evidence_url_also_needs_receipt(self):
        self.upload()
        self.bug['published_evidence'].append(dict(label='Video', url='https://example.invalid/video.mp4', scope='extension', readback_refs=['synthetic']))
        self.write_result()
        key = self.prepare('comment')
        with self.assertRaisesRegex(ValueError, 'every published attachment'):
            self.event('begin', key=key, authorization_reference='synthetic')

    def test_recheck_counts_and_bug_identity_are_semantically_bound(self):
        for field, value in (('rechecks', 5), ('reopens', 2), ('bug', 'OTHER-BUG')):
            data = copy.deepcopy(self.data)
            data['bugs'][0][field] = value
            with self.subTest(field=field), self.assertRaisesRegex(ValueError, 'claim changed'):
                gate.project(data)


if __name__ == '__main__':
    unittest.main()
