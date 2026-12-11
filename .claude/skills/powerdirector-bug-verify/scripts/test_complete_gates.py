"""Complete synthetic lifecycle and adversarial gates; no website/product effects."""
import base64
import contextlib
import copy
import hashlib
import io
import json
from pathlib import Path
import tempfile
import unittest

from test_evidence_review import reviewed, reviewer, publish as j
from test_verification_result import gate
from test_build_evidence_html import builder
import execution_gate as eg
import publication_gate as pg
import report_contract as rc
import verification_preflight as preflight


class CompleteGates(unittest.TestCase):
    def test_resumed_legacy_qr_payload_cannot_pass_saved_readback_or_final_audit(self):
        self.upload(); self.comment(); key = self.qr()
        op = self.state['operations'][key]
        fields = copy.deepcopy(self.output['qr'])
        fields['test_result'] = 'Bug Verify [OK=1 & NG=0] (' + self.data['build'] + ')'
        # Recreate a pre-fix journal whose payload and actual fields agree.
        content = json.dumps(fields, ensure_ascii=False, sort_keys=True, separators=(',', ':'))
        op['payload']['content'] = content
        op['hash'] = j.digest(content)
        actual = copy.deepcopy(self.qr_match)
        actual.update(fields=fields, hash=op['hash'])
        self.event('reconcile', key=key, matches=[actual])
        self.assertEqual(self.state['operations'][key]['status'], 'blocked')
        self.assertIn('omit zero counts', str(self.state['operations'][key]))
        # Matching a stale outgoing file must not certify completion either.
        self.output['qr'] = fields
        self.outgoing.write_text(json.dumps(self.output), encoding='utf-8')
        self.audit()
        self.assertEqual(self.state['audits']['BUG-test']['status'], 'blocked')
        self.assertIn('omit zero counts', str(self.state['audits']['BUG-test']['problems']))

    def test_saved_qr_readback_rejects_zero_counts_after_canonical_prepare(self):
        self.upload(); self.comment(); key = self.qr()
        actual = copy.deepcopy(self.qr_match)
        actual['fields']['test_result'] = 'Bug Verify [OK=1 & NG=0] (' + self.data['build'] + ')'
        self.event('reconcile', key=key, matches=[actual])
        self.assertEqual(self.state['operations'][key]['status'], 'blocked')
        self.assertIn('omit zero counts', str(self.state['operations'][key]))

    def test_new_qr_save_and_submit_reject_zero_count_payload(self):
        self.output['qr']['test_result'] = 'Bug Verify [OK=1 & NG=0] (' + self.data['build'] + ')'
        self.outgoing.write_text(json.dumps(self.output), encoding='utf-8')
        before = copy.deepcopy(self.state)
        for kind in ('qr_save', 'qr_submit'):
            with self.subTest(kind=kind), self.assertRaisesRegex(ValueError, 'omit zero counts'):
                self.prepare(kind)
            self.assertEqual(self.state, before)

    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name)
        self.data = reviewed(self.root)
        self.data['publication_policy'] = pg.CURRENT_POLICY
        self.data['publication'] = {'source_tr': 'TR-test', 'target_tr': 'TR-test',
            'observed_build': self.data['build'], 'target_build': self.data['build'], 'result_origin': 'current_run'}
        self.data['authorizations'] = [{'source_ref': 'SYNTHETIC-USER-NOT-REAL-AUTHORITY', 'status': 'approved',
            'review_ref': 'Synthetic scope fixture only', 'extension_limit_seconds': 2400, 'actions': ['upload', 'comment', 'comment_modify', 'qr_save', 'qr_submit', 'skip_old', 'alternate_build', 'reuse_results', 'extend_budget'],
            'bugs': ['BUG-test'], 'trs': ['TR-test'], 'builds': [self.data['build']]}]
        self.bug = self.data['bugs'][0]
        self.bug['problem'] = 'Synthetic original issue'
        self.bug['checkpoints'][0]['evidence_requirement'] = 'static'
        self.bug.update(extension_status='NOT RUN', extension_result='Risk assessment: no extension needed in this synthetic fixture', extension_seconds=0)
        self.copies = {}
        for role in ('source', 'old', 'new'):
            path = self.root/(role+'.pds')
            path.write_bytes(b'SYNTHETIC PROJECT ONLY')
            self.copies[role] = {'path': str(path), 'sha256': hashlib.sha256(path.read_bytes()).hexdigest()}
        self.bug['execution'] = {
            'original_source_refs': ['original-description'], 'fix_source_refs': ['fix-snapshot'],
            'environment_refs': ['about-current'], 'materials_review_refs': ['material-log'], 'anomaly_review_refs': ['anomaly-log'],
            'version_basis': 'observed_ui', 'environment': {'build': self.data['build'], 'sr': 'SYNTHETIC-SR', 'edition': '365', 'language': 'English', 'os': 'Synthetic Windows'},
            'project_copies': self.copies,
            'timeline': [{'phase': 'old', 'start': '2026-11-05T10:00:00+08:00', 'end': '2026-11-05T10:01:00+08:00', 'build': self.bug['old']['build'], 'evidence_refs': ['old-native.png']},
                         {'phase': 'new', 'start': '2026-11-05T10:02:00+08:00', 'end': '2026-11-05T10:03:00+08:00', 'build': self.data['build'], 'evidence_refs': ['new-native.png']}],
            'risk_plan': {'basis_refs': ['fix-snapshot'], 'reason': 'Synthetic assessment only, no real product claim', 'items': []}, 'anomalies': []}
        (self.root/'new-native.png').write_bytes(base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a8mcAAAAASUVORK5CYII='))
        self.refresh_review()
        self.result = self.root/'result.json'
        self.outgoing = self.root/'outgoing.json'
        self.input = self.root/'report-input.json'
        self.html = self.root/'report.html'
        self.build_report()
        self.write_output()
        context = {k: self.data[k] for k in ('run_id', 'tr', 'build', 'evidence_policy', 'publication_policy', 'authorizations')}
        context.update(bugs=['BUG-test'], result_gate='pdr-result-v1', authorization_source='SYNTHETIC', completion_target='draft')
        self.state = j.initial(context)
        self.event('policy', bug='BUG-test', route='ebug')

    def refresh_review(self):
        review = self.bug['evidence_review']
        review['judgments'] = {}
        for key, claim, evidence, scope, build in reviewer.claims(self.bug, strict=True, execution_strict=True):
            references = [(r, scope, build) for r in evidence] + [(r, 'expected', None) for r in claim.get('expected_refs', [])]
            for ref, ref_scope, ref_build in references:
                path = self.root/ref
                if not path.exists():
                    path.write_bytes(('SYNTHETIC ' + ref).encode())
                review['assets'][ref] = {'path': str(path), 'sha256': hashlib.sha256(path.read_bytes()).hexdigest(),
                    'run_id': self.data['run_id'], 'scope': ref_scope, 'build': ref_build}
            review['judgments'][key] = {'claim_sha256': reviewer.claim_hash(claim), 'verdict': 'supported',
                'reviewer': 'synthetic-reviewer', 'reviewed_at': '2026-11-05T10:04:00+08:00', 'observation': 'Synthetic only',
                'locators': {ref: 'synthetic line 1' for ref, _, _ in references}}

    def build_report(self):
        self.result.write_text(json.dumps(self.data), encoding='utf-8')
        self.report_input = {'result_source': str(self.result), 'bug': 'BUG-test', 'title': 'BUG-test Synthetic report',
            'overview': {},
            'comparison': [{'item': 'Clip', 'baseline': 'Expected source', 'old': self.bug['old']['note'], 'new': self.bug['result'], 'basis': 'Synthetic observations'}],
            'images': [{'id': 'native', 'path': str(self.root/'new-native.png'), 'title': 'Synthetic native', 'explanation': 'Synthetic evidence only'}],
            'evidence_groups': [{'title': 'Original observation', 'scope': 'original', 'conclusion': self.bug['result'], 'images': [{'id': 'native', 'label': 'New'}]}],
            'video_note': 'No dynamic result claimed in this synthetic fixture'}
        self.input.write_text(json.dumps(self.report_input), encoding='utf-8')
        with contextlib.redirect_stdout(io.StringIO()):
            builder.build(self.input, self.html)
        parser = rc.ContractParser()
        parser.feed(self.html.read_text(encoding='utf-8'))
        contract = parser.contracts[0]
        report_hash = hashlib.sha256(self.html.read_bytes()).hexdigest()
        self.bug['html_report'] = {'path': str(self.html), 'sha256': report_hash, 'input_path': str(self.input),
            'reviewed': True, 'review_ref': 'Synthetic report inspection',
            'display_review': {'status': 'verified', 'mode': 'browser_remote', 'artifact_sha256': report_hash, 'source_ref': 'SYNTHETIC browser observation, not real execution', 'observation': 'Synthetic identity/readability fixture', 'observed_at': '2026-11-05T10:05:00+08:00'},
            'consistency_review': {'verdict': 'supported', 'findings': [], 'facts_sha256': rc.digest(contract['facts']),
                'input_sha256': contract['input_sha256'], 'artifact_sha256': report_hash, 'reviewer': 'synthetic-reviewer',
                'reviewed_at': '2026-11-05T10:05:00+08:00', 'observation': 'Synthetic full narrative check', 'source_ref': 'synthetic native inspection'}}

    def write_output(self):
        self.output = gate.project(self.data)
        self.result.write_text(json.dumps(self.data), encoding='utf-8')
        self.outgoing.write_text(json.dumps(self.output), encoding='utf-8')

    def event(self, action, **fields):
        fields.setdefault('observed_at', j.now())
        self.state = j.update(self.state, dict(action=action, revision=self.state['revision'], observation='Synthetic website source', **fields))

    def prepare(self, kind):
        content = self.output['comments']['BUG-test'] if kind == 'comment' else json.dumps(self.output['qr'], ensure_ascii=False, sort_keys=True, separators=(',', ':'))
        self.event('prepare', kind=kind, bug='BUG-test' if kind == 'comment' else None, before=[], content=content,
            result_binding={'result_file': str(self.result), 'outgoing_file': str(self.outgoing)})
        return kind + ':' + ('BUG-test' if kind == 'comment' else 'TR-test')

    def begin(self, key, **extra):
        self.event('begin', key=key, authorization_reference=self.data['authorizations'][0]['source_ref'], **extra)

    def upload(self):
        self.event('prepare', kind='upload', bug='BUG-test', file=str(self.html), before=[])
        key = next(k for k in self.state['operations'] if k.startswith('upload:'))
        self.begin(key)
        self.event('upload_complete', key=key, name=self.html.name, complete=True, source_ref='Synthetic upload completed')
        received = self.root/'received.html'
        received.write_bytes(self.html.read_bytes())
        match = {'id': 'ATT-1', 'url': self.bug['published_evidence'][0]['url'], 'saved': True, 'hash': self.bug['html_report']['sha256'],
            'retrieval': {'mode': 'download', 'status': 'verified', 'bug': 'BUG-test', 'content_checked': True,
                'sha256': self.bug['html_report']['sha256'], 'retrieved_path': str(received), 'source_ref': 'Synthetic actual bytes', 'observed_at': j.now()}}
        self.event('reconcile', key=key, matches=[match])
        self.upload_match = match
        return key

    def comment(self):
        key = self.prepare('comment')
        self.begin(key)
        self.event('reconcile', key=key, matches=[{'id': 'COMMENT-1', 'url': 'https://example.invalid/comment', 'saved': True,
            'hash': self.state['operations'][key]['hash'], 'content': self.output['comments']['BUG-test']}])
        return key

    def qr(self, kind='qr_save'):
        key = self.prepare(kind)
        snapshot = {'qr_id': 'QR-1' if kind == 'qr_submit' else None, 'form_ref': 'Synthetic unsaved form',
            'source_ref': 'Synthetic actual UI readback', 'observed_at': j.now(), 'payload_hash': self.state['operations'][key]['hash'],
            'test_result': self.output['qr']['test_result'], 'rows': [{'bug': 'BUG-test', 'selected': True, 'result': 'OK'}],
            'fields': self.output['qr'], 'bug_comment_controls': {'mode': 'absent', 'values': {}, 'source_ref': 'Synthetic absent independent controls'}}
        self.begin(key, qr_readback=snapshot)
        match = {'id': 'QR-1', 'url': 'https://example.invalid/qr', 'saved': True, 'submitted': kind == 'qr_submit',
            'hash': self.state['operations'][key]['hash'], 'fields': copy.deepcopy(self.output['qr'])}
        self.event('reconcile', key=key, matches=[match])
        self.qr_match = match
        return key

    def audit(self, **extra):
        event = {'bug': 'BUG-test', 'comments': [{'id': 'COMMENT-1', 'hash': self.state['operations']['comment:BUG-test']['hash']}],
            'checks': {k: True for k in ('attachment_present', 'comment_saved', 'url_in_comment', 'html_retrieved')},
            'source_ref': 'Synthetic final UI readback', 'observed_at': j.now(), 'tr_result': 'OK', **extra}
        self.event('audit', **event)

    def test_complete_draft_lifecycle_without_submit_authority(self):
        self.upload(); self.comment(); self.qr(); self.audit()
        self.assertTrue(preflight.completion(self.state)['complete'])
        self.assertNotIn('qr_submit:TR-test', self.state['operations'])

    def test_complete_submitted_lifecycle_requires_actual_fields(self):
        self.state['context']['completion_target'] = 'submitted'
        self.upload(); self.comment(); self.qr(); self.qr('qr_submit'); self.audit()
        self.assertTrue(preflight.completion(self.state)['complete'])
        bad = copy.deepcopy(self.qr_match); del bad['fields']
        self.event('reconcile', key='qr_submit:TR-test', matches=[bad])
        self.assertEqual(self.state['operations']['qr_submit:TR-test']['status'], 'blocked')
        self.assertFalse(preflight.completion(self.state)['complete'])

    def test_draft_is_not_submitted_completion(self):
        self.state['context']['completion_target'] = 'submitted'
        self.upload(); self.comment(); self.qr(); self.audit()
        self.assertFalse(preflight.completion(self.state)['complete'])

    def test_source_change_after_confirmed_publication_invalidates_audit_durably(self):
        self.upload(); self.comment(); self.qr(); self.audit()
        self.data['bugs'][0]['result'] = 'Changed result without native review'
        self.result.write_text(json.dumps(self.data), encoding='utf-8')
        self.audit()
        self.assertEqual(self.state['audits']['BUG-test']['status'], 'blocked')
        self.assertIn('binding invalid', str(self.state['audits']['BUG-test']['problems']))

    def test_missing_download_after_confirmation_does_not_leave_success(self):
        key = self.upload()
        Path(self.upload_match['retrieval']['retrieved_path']).unlink()
        self.event('reconcile', key=key, matches=[self.upload_match])
        self.assertEqual(self.state['operations'][key]['status'], 'blocked')
        self.assertEqual(self.state['operations'][key]['saved_remote']['id'], 'ATT-1')

    def test_full_qr_readback_rejects_details_missing_evidence_url(self):
        self.upload(); self.comment()
        key = self.prepare('qr_save')
        snapshot = {'form_ref': 'Synthetic form', 'source_ref': 'Synthetic UI', 'observed_at': j.now(),
            'payload_hash': self.state['operations'][key]['hash'], 'test_result': self.output['qr']['test_result'],
            'rows': [{'bug': 'BUG-test', 'selected': True, 'result': 'OK'}], 'fields': copy.deepcopy(self.output['qr']),
            'bug_comment_controls': {'mode': 'absent', 'values': {}, 'source_ref': 'Synthetic absence'}}
        snapshot['fields']['details'] = 'Evidence links were omitted'
        with self.assertRaisesRegex(ValueError, 'full actual QR'):
            self.begin(key, qr_readback=snapshot)

    def test_reuse_scoped_authority_and_reject_revocation(self):
        self.upload()
        key = self.prepare('comment')
        ledger = copy.deepcopy(self.data['authorizations']); ledger[0]['status'] = 'revoked'
        self.event('authority', authorizations=ledger)
        with self.assertRaisesRegex(ValueError, 'authority'):
            self.begin(key)

    def test_cross_scope_authority_cannot_authorize_upload(self):
        self.state['context']['authorizations'][0]['bugs'] = ['OTHER']
        self.event('prepare', kind='upload', bug='BUG-test', file=str(self.html), before=[])
        key = next(iter(self.state['operations']))
        with self.assertRaisesRegex(ValueError, 'authority'):
            self.begin(key)

    def test_old_new_order_copies_environment_and_time_budget(self):
        for case in ('order', 'copies', 'environment', 'version_basis', 'seconds', 'sources', 'risk'):
            data = copy.deepcopy(self.data); bug = data['bugs'][0]; ex = bug['execution']
            if case == 'order': ex['timeline'].reverse()
            elif case == 'copies': ex['project_copies']['new'] = ex['project_copies']['source']
            elif case == 'environment': ex['environment']['build'] = 'different'
            elif case == 'version_basis': ex['version_basis'] = 'filename'
            elif case == 'seconds': bug['extension_seconds'] = 5
            elif case == 'sources': ex['fix_source_refs'] = []
            else: ex['risk_plan'] = {}
            with self.subTest(case=case), self.assertRaises(ValueError): eg.validate(data)

    def test_report_refuses_stale_or_unbound_legacy_html(self):
        raw = self.html.read_bytes()
        for case in ('stale_result', 'legacy_html', 'input_changed', 'review_missing'):
            data = copy.deepcopy(self.data); bug = data['bugs'][0]
            if case == 'stale_result': bug['result'] = 'different claim'
            elif case == 'legacy_html': self.html.write_text('<html>BUG-test</html>', encoding='utf-8')
            elif case == 'input_changed': self.input.write_text('{}', encoding='utf-8')
            else: bug['html_report']['consistency_review'] = {}
            with self.subTest(case=case), self.assertRaises(ValueError): rc.validate(data, bug, bug['html_report'])
            self.html.write_bytes(raw); self.input.write_text(json.dumps(self.report_input), encoding='utf-8')

    def test_report_summary_is_generated_not_handwritten(self):
        data = copy.deepcopy(self.report_input)
        data['overview']['result'] = 'Yes not confirmed despite source passing'
        self.input.write_text(json.dumps(data), encoding='utf-8')
        original = self.html.read_bytes()
        with self.assertRaisesRegex(ValueError, 'overview differs'):
            builder.build(self.input, self.html)
        self.assertEqual(self.html.read_bytes(), original)

    def test_ux_batch_choice_is_scoped_and_does_not_auto_skip_ui(self):
        data=copy.deepcopy(self.data)
        data['bugs']=[{'bug':'UX-A','title':'[UX] Label','old':{'status':'not_run'}},
                      {'bug':'UX-B','title':'[ux] Stateful workflow','old':{'status':'not_run'}},
                      {'bug':'UI-C','title':'[UI] not UX','old':{'status':'not_run'}}]
        data['authorizations']=[]
        before=copy.deepcopy(data)
        r=preflight.ux_old_preflight(data)
        self.assertEqual(r['ask_once_for'],['UX-A','UX-B'])
        self.assertEqual(r['pause_only'],['UX-A','UX-B'])
        self.assertTrue(r['continue_independent_work'])
        self.assertEqual(data,before)
        data['ux_old_prompt_history']=[{'tr':data['tr'],'build':data['build'],'bugs':['UX-A','UX-B'],'status':'pending','source_ref':'Synthetic asked question'}]
        r=preflight.ux_old_preflight(data)
        self.assertEqual(r['ask_once_for'],[])
        self.assertEqual(r['pending_existing_question'],['UX-A','UX-B'])
        data['ux_old_prompt_history'][0]['build']='OTHER'
        self.assertEqual(preflight.ux_old_preflight(data)['ask_once_for'],['UX-A','UX-B'])

    def test_ux_existing_authority_reused_only_in_scope_and_keep_old_not_reasked(self):
        data=copy.deepcopy(self.data); data['bugs'][0]['title']='[UX] Synthetic'
        data['bugs'][0]['old']['status']='not_run'
        self.assertEqual(preflight.ux_old_preflight(data)['already_authorized'],['BUG-test'])
        data['authorizations'][0]['status']='revoked'
        self.assertEqual(preflight.ux_old_preflight(data)['ask_once_for'],['BUG-test'])
        data['ux_old_prompt_history']=[{'tr':data['tr'],'build':data['build'],'bugs':['BUG-test'],'status':'keep_old','source_ref':'Synthetic reply'}]
        self.assertEqual(preflight.ux_old_preflight(data)['keep_old'],['BUG-test'])
        data['bugs'][0]['old']['status']='reproduced'
        self.assertEqual(preflight.ux_old_preflight(data)['ask_once_for'],[])

    def test_bound_skipped_old_selects_new_only_without_faking_old_result(self):
        self.bug['old']={'status':'skipped','note':'Synthetic scoped user approval','exception_authorization_refs':['SYNTHETIC-USER-NOT-REAL-AUTHORITY']}
        self.bug['execution']['timeline']=[s for s in self.bug['execution']['timeline'] if s['phase']!='old']
        self.refresh_review();self.build_report();self.write_output()
        text=self.html.read_text(encoding='utf-8')
        self.assertIn('新版原案：OK',text)
        self.assertIn('舊版未驗證',text)
        self.assertNotIn('<th>舊版原問題</th>',text)
        wrong=copy.deepcopy(self.report_input)
        wrong['images'][0]['path']=str(self.root/'old-native.png')
        self.input.write_text(json.dumps(wrong),encoding='utf-8')
        with self.assertRaisesRegex(ValueError,'not a reviewed native asset'):builder.build(self.input,self.html)
        self.report_input['verification_mode']='comparison'
        self.input.write_text(json.dumps(self.report_input),encoding='utf-8')
        with self.assertRaisesRegex(ValueError,'mode differs'):builder.build(self.input,self.html)

    def test_reference_picture_binds_exact_expected_asset_instead_of_any_source(self):
        ref='expected-native.png'; path=self.root/ref
        path.write_bytes((self.root/'new-native.png').read_bytes())
        self.bug['checkpoints'][0]['expected_refs'].append(ref)
        self.refresh_review();self.result.write_text(json.dumps(self.data),encoding='utf-8')
        data=copy.deepcopy(self.report_input)
        data['images'].append({'id':'spec','path':str(path),'title':'Synthetic source','explanation':'Synthetic expected image only'})
        data['evidence_groups'][0].update(layout='reference',images=[{'id':'spec','side':'baseline','label':'Synthetic source','source_ref':ref},
             {'id':'native','side':'new','label':'Synthetic new'}])
        self.input.write_text(json.dumps(data),encoding='utf-8')
        with contextlib.redirect_stdout(io.StringIO()):builder.build(self.input,self.html)
        self.assertIn('基準來源（非本次舊版實測）',self.html.read_text(encoding='utf-8'))
        data['evidence_groups'][0]['images'][0]['source_ref']='original-description'
        self.input.write_text(json.dumps(data),encoding='utf-8')
        with self.assertRaisesRegex(ValueError,'exact reviewed expected'):builder.build(self.input,self.html)

    def test_report_rejects_unreviewed_picture(self):
        other = self.root/'other.png'; other.write_bytes(b'Unreviewed bytes')
        data = copy.deepcopy(self.report_input); data['images'][0]['path'] = str(other)
        self.input.write_text(json.dumps(data), encoding='utf-8')
        with self.assertRaisesRegex(ValueError, 'not a reviewed native asset'):
            builder.build(self.input, self.html)

    def test_preflight_keeps_independent_work_and_groups_actual_exceptions(self):
        data = copy.deepcopy(self.data)
        bad = copy.deepcopy(data['bugs'][0]); bad['bug'] = 'SECOND'; bad['execution']['fix_source_refs'] = []
        data['bugs'].append(bad)
        output = eg.plan(data)
        self.assertEqual(len(output['bugs']), 2)
        self.assertFalse(output['bugs'][0]['gaps'])
        self.assertTrue(output['bugs'][1]['gaps'])
        self.assertFalse(output['grouped_required_decisions'])
        self.assertTrue(all(not a['needs_confirmation'] for a in output['continue_without_confirmation']))

    def test_retrieval_timeout_auth_and_security_have_bounded_different_paths(self):
        cases = [({'download_event_timeout': True, 'candidates': [{'mode': 'new_tab', 'identity_checked': True, 'bytes_checked': True, 'content_checked': True}]}, 'reconcile_existing_attachment'),
                 ({'authentication_error': 'ERR_INVALID_AUTH_CREDENTIALS', 'known_authorized_session': True}, 'use_existing_authorized_browser_session_read_only'),
                 ({'policy_denied': True, 'known_authorized_session': True}, 'stop_blocked_surface'),
                 ({'readback_passes': 2}, 'record_unresolved_and_continue'),
                 ({'candidates': [{'mode': 'new_tab', 'content_checked': True}]}, 'retain_actual_bytes_if_supported')]
        for observation, expected in cases:
            with self.subTest(expected=expected):
                self.assertEqual(preflight.retrieval_next(observation)['action'], expected)

    def test_same_build_different_source_tr_needs_no_extra_confirmation(self):
        self.data['publication']['source_tr'] = 'TR-package-source'
        eg.validate(self.data)
        self.assertEqual(pg.notice(self.data), '')
        self.assertFalse(eg.plan(self.data)['grouped_required_decisions'])

    def test_historical_reuse_and_wrong_target_tr_require_scoped_authority(self):
        data = copy.deepcopy(self.data)
        data['publication']['result_origin'] = 'historical_reuse'
        with self.assertRaisesRegex(ValueError, 'reuse_results'):
            eg.validate(data)
        data['publication']['authorization_refs'] = [data['authorizations'][0]['source_ref']]
        eg.validate(data)
        data['authorizations'][0]['trs'] = ['OTHER-TR']
        with self.assertRaisesRegex(ValueError, 'authority'): eg.validate(data)

    def test_current_running_budget_stops_at_limit_without_stopping_other_bugs(self):
        self.bug['extension_seconds'] = 1790
        self.bug['execution']['active_extension_start'] = '2026-11-05T11:00:00+08:00'
        output = eg.budget(self.data, 'BUG-test', '2026-11-05T11:00:10+08:00')
        self.assertEqual(output['remaining_seconds'], 0)
        self.assertEqual(output['action'], 'stop_extension_and_continue_other_bugs')
        self.assertFalse(output['needs_confirmation'])
        self.bug['extension_budget_authorization_refs'] = [self.data['authorizations'][0]['source_ref']]
        output = eg.budget(self.data, 'BUG-test', '2026-11-05T11:00:10+08:00')
        self.assertEqual(output['remaining_seconds'], 600)
        self.data['authorizations'][0]['status'] = 'revoked'
        self.assertEqual(eg.budget(self.data, 'BUG-test', '2026-11-05T11:00:10+08:00')['remaining_seconds'], 0)

    def test_motion_checkpoint_cannot_be_certified_by_only_still_images(self):
        self.bug['checkpoints'][0]['evidence_requirement'] = 'motion'
        with self.assertRaisesRegex(ValueError, 'static images/logs'):
            eg.validate(self.data)

    def test_report_embedded_bytes_are_checked_even_if_outer_hash_is_recomputed(self):
        raw = self.html.read_text(encoding='utf-8')
        needle = base64.b64encode((self.root/'new-native.png').read_bytes()).decode()
        self.html.write_text(raw.replace(needle, base64.b64encode(b'WRONG NATIVE BYTES').decode()), encoding='utf-8')
        self.bug['html_report']['sha256'] = hashlib.sha256(self.html.read_bytes()).hexdigest()
        with self.assertRaisesRegex(ValueError, 'embedded native image'):
            rc.validate(self.data, self.bug, self.bug['html_report'])

    def test_builder_cannot_overwrite_expected_snapshot(self):
        expected = self.root/'published-expected'
        target = self.root/'protected.html'
        # A real hardlink alias to the native Expected source remains protected.
        try:
            target.hardlink_to(expected)
        except OSError:
            self.skipTest('Hardlinks unavailable')
        before = expected.read_bytes()
        with self.assertRaisesRegex(ValueError, 'must not overwrite'):
            builder.build(self.input, target)
        self.assertEqual(expected.read_bytes(), before)

    def test_legitimate_modify_id_transition_requires_retired_original_and_lineage(self):
        self.upload(); key = self.comment()
        self.bug['published_evidence'][0]['label'] = 'Revised synthetic label'
        self.write_output()
        kwargs = {'kind': 'comment', 'bug': 'BUG-test', 'before': ['COMMENT-1'], 'modify_id': 'COMMENT-1',
            'content': self.output['comments']['BUG-test'],
            'result_binding': {'result_file': str(self.result), 'outgoing_file': str(self.outgoing)}}
        self.event('prepare', **kwargs); self.begin(key)
        match = {'id': 'COMMENT-2', 'url': 'https://example.invalid/comment-2', 'saved': True,
            'hash': self.state['operations'][key]['hash'], 'content': self.output['comments']['BUG-test']}
        self.event('reconcile', key=key, matches=[match])
        self.assertEqual(self.state['operations'][key]['status'], 'blocked')
        match['modify_lineage'] = {'from_id': 'COMMENT-1', 'to_id': 'COMMENT-2', 'old_retired': True,
                                  'unique_logical_comment': True, 'source_ref': 'Synthetic observed Modify revision relationship'}
        self.event('reconcile', key=key, matches=[match])
        self.assertEqual(self.state['operations'][key]['status'], 'confirmed')
        self.assertEqual(j.known_id(self.state, key), 'COMMENT-2')
        self.assertEqual(self.state['operations'][key]['identity_lineage'][0]['from_id'], 'COMMENT-1')

    def test_qr_save_readback_missing_link_stays_blocked_after_reconcile(self):
        self.upload(); self.comment(); key = self.qr()
        bad = copy.deepcopy(self.qr_match)
        bad['fields']['details'] = 'Missing formal URLs'
        self.event('reconcile', key=key, matches=[bad])
        self.assertEqual(self.state['operations'][key]['status'], 'blocked')
        self.assertEqual(self.state['operations'][key]['confirmed_id'], 'QR-1')

    def test_qr_save_missing_report_url_blocked_before_begin(self):
        self.upload(); self.comment()
        key = self.prepare('qr_save')
        bad_fields = copy.deepcopy(self.output['qr'])
        bad_fields['details'] = bad_fields['details'].replace(self.bug['published_evidence'][0]['url'], '')
        snapshot = {'form_ref': 'Synthetic local unsaved form', 'source_ref': 'Synthetic readback',
            'observed_at': j.now(), 'payload_hash': self.state['operations'][key]['hash'],
            'test_result': self.output['qr']['test_result'], 'fields': bad_fields,
            'rows': [{'bug': 'BUG-test', 'selected': True, 'result': 'OK'}],
            'bug_comment_controls': {'mode': 'absent', 'values': {}, 'source_ref': 'Synthetic absence'}}
        with self.assertRaisesRegex(ValueError, 'full actual QR fields'):
            self.begin(key, qr_readback=snapshot)
        self.assertEqual(self.state['operations'][key]['attempts'], 0)

    def test_report_known_contradiction_blocks_even_with_supported_verdict(self):
        self.bug['html_report']['consistency_review']['findings'] = [
            {'observation': 'Synthetic Yes summary unconfirmed but later paragraph says passed'}]
        self.result.write_text(json.dumps(self.data), encoding='utf-8')
        with self.assertRaisesRegex(ValueError, 'unresolved narrative consistency'):
            self.prepare('comment')

    def test_report_requires_explicit_findings_review(self):
        del self.bug['html_report']['consistency_review']['findings']
        with self.assertRaisesRegex(ValueError, 'explicit narrative consistency'):
            gate.project(self.data)

    def test_download_inventory_distinguishes_retained_duplicate_and_overwrite(self):
        obs = {'directory': str(self.root), 'report_stem': 'BUG-test_report', 'bug': 'BUG-test'}
        p = self.root/'BUG-test_report.html'; p.write_text('BUG-test retained', encoding='utf-8')
        first = preflight.download_inventory(obs)
        self.assertEqual(first['freshness'], 'baseline_required')
        obs['before'] = first['files']
        self.assertEqual(preflight.download_inventory(obs)['new_or_changed_count'], 0)
        (self.root/'BUG-test_report (1).html').write_bytes(p.read_bytes())
        self.assertEqual(preflight.download_inventory(obs)['new_or_changed_count'], 1)
        obs['before'] = preflight.download_inventory(obs)['files']
        p.write_text('BUG-test changed', encoding='utf-8')
        self.assertEqual(preflight.download_inventory(obs)['new_or_changed_count'], 1)

    def test_download_inventory_does_not_accept_other_reports_or_wildcards(self):
        obs = {'directory': str(self.root), 'report_stem': 'BUG-test_report', 'bug': 'BUG-test'}
        (self.root/'BUG-test_report-old.html').write_text('BUG-test', encoding='utf-8')
        self.assertEqual(preflight.download_inventory(obs)['files'], [])
        obs['report_stem'] = 'BUG-test*'
        with self.assertRaises(ValueError): preflight.download_inventory(obs)

    def test_no_project_workflow_has_explicit_reviewed_na_instead_of_dummy_files(self):
        self.bug['execution']['project_copies'] = {'not_applicable': True, 'reason': 'Synthetic launcher-only workflow', 'source_refs': ['material-log']}
        eg.validate(self.data)
        self.bug['execution']['project_copies']['reason'] = ''
        with self.assertRaises(ValueError): eg.validate(self.data)

    def test_preflight_groups_skip_decisions_before_attempting_new_version(self):
        self.bug['old']['status'] = 'not_reproduced'
        self.bug['attempts'] = 0
        self.data['authorizations'][0]['actions'].remove('skip_old')
        output = eg.plan(self.data)
        self.assertEqual(output['grouped_required_decisions'], [{'action': 'skip_old', 'bugs': ['BUG-test']}])
        self.assertTrue(output['continue_without_confirmation'])

    def test_downloaded_bytes_without_upload_baseline_do_not_trigger_repeat_download(self):
        observation = {'download_event_timeout': True, 'candidates': [{'mode': 'new_tab', 'content_checked': True,
                        'bytes_retained': True, 'baseline_missing': True}]}
        self.assertEqual(preflight.retrieval_next(observation)['action'], 'record_missing_baseline_and_continue')

    def test_completion_rereads_artifacts_instead_of_trusting_old_green_audit(self):
        self.upload(); self.comment(); self.qr(); self.audit()
        self.assertTrue(preflight.completion(self.state)['complete'])
        self.html.unlink()
        self.assertFalse(preflight.completion(self.state)['complete'])

    def test_in_original_minimal_anomaly_check_can_resume_original_without_reclassifying_time(self):
        timeline = self.bug['execution']['timeline']
        timeline[1]['end'] = '2026-11-05T10:02:10+08:00'
        timeline += [{'phase': 'extension', 'start': '2026-11-05T10:02:10+08:00', 'end': '2026-11-05T10:02:20+08:00', 'build': self.data['build'], 'evidence_refs': ['anomaly-log']},
                     {'phase': 'new', 'start': '2026-11-05T10:02:20+08:00', 'end': '2026-11-05T10:03:00+08:00', 'build': self.data['build'], 'evidence_refs': ['new-native.png']}]
        self.bug.update(extension_seconds=10, extension_status='INCOMPLETE', extension_result='Minimal anomaly check only; selected coverage incomplete')
        eg.validate(self.data)

    def test_next_case_that_does_not_fit_is_deferred_without_asking_mid_case(self):
        self.bug['extension_seconds'] = 1790
        output = eg.budget(self.data, 'BUG-test', '2026-11-05T11:00:00+08:00', next_case_seconds=20)
        self.assertEqual(output['action'], 'defer_case_and_continue_other_work')
        self.assertEqual(output['remaining_seconds'], 10)
        self.assertFalse(output['needs_confirmation'])

    def test_static_only_report_can_be_prepared_but_not_published_as_rendered(self):
        self.bug['html_report'].pop('display_review')
        self.write_output()  # Local draft remains available.
        with self.assertRaisesRegex(ValueError, 'rendered HTML'):
            self.prepare('comment')

    def test_existing_readback_rejects_download_as_original_and_its_hardlink(self):
        import existing_readback
        sample = {'historical_observed_build': self.data['build'],
            'qr': {'test_result': self.output['qr']['test_result'], 'rows': [{'bug': 'BUG-test', 'selected': True, 'result': 'OK'}], 'evidence_urls_in_details': ['https://example.invalid/report.html']},
            'tr': {'rows': {'BUG-test': 'OK'}}, 'bugs': [{'bug': 'BUG-test', 'attachment_url': 'https://example.invalid/report.html',
            'attachment_saved_observed': True, 'comment_text': 'https://example.invalid/report.html', 'verification_comment_count': 1,
            'retrieved_path': str(self.html), 'sha256': self.bug['html_report']['sha256'], 'qr_result': 'OK'}]}
        self.assertTrue(existing_readback.audit(sample)['readback_confirmed'])
        self.assertFalse(existing_readback.audit(sample)['new_publication_lifecycle_certified'])
        historical = copy.deepcopy(sample)
        historical['qr']['test_result'] = 'Bug Verify [OK=1 & NG=0] (' + self.data['build'] + ')'
        before = copy.deepcopy(historical)
        self.assertTrue(existing_readback.audit(historical)['readback_confirmed'])
        self.assertEqual(historical, before)
        for same in (self.html, self.root/'alias.html'):
            if same != self.html:
                same.hardlink_to(self.html)
            sample['bugs'][0]['posthoc_source'] = {'path': str(same), 'provenance_ref': 'Synthetic purported original'}
            result = existing_readback.audit(sample)
            self.assertFalse(result['readback_confirmed'])
            self.assertEqual(result['bugs'][0]['posthoc_comparison'], 'invalid_same_file')

    def test_identical_download_copies_do_not_force_an_unnecessary_retry(self):
        candidate = {'mode': 'download', 'identity_checked': True, 'bytes_checked': True, 'content_checked': True,
                     'attachment_id': 'ATT-1', 'url': 'https://example.invalid/report.html', 'sha256': self.bug['html_report']['sha256']}
        observation = {'candidates': [candidate, copy.deepcopy(candidate)]}
        self.assertEqual(preflight.retrieval_next(observation)['action'], 'reconcile_existing_attachment')
        observation['candidates'][1]['sha256'] = 'different'
        self.assertEqual(preflight.retrieval_next(observation)['action'], 'disambiguate_read_only')

    def test_final_audit_cannot_reuse_an_observation_from_before_publication(self):
        self.upload(); self.comment(); self.qr()
        self.audit(observed_at='2026-01-01T00:00:00+00:00')
        self.assertEqual(self.state['audits']['BUG-test']['status'], 'blocked')
        self.assertIn('predates', str(self.state['audits']['BUG-test']['problems']))

    def test_fractional_native_timestamps_are_retained_and_cumulative_budget_rounds_up(self):
        self.bug['execution']['timeline'].append({'phase': 'extension', 'start': '2026-11-05T10:03:00.100+08:00',
            'end': '2026-11-05T10:03:00.350+08:00', 'build': self.data['build'], 'evidence_refs': ['anomaly-log']})
        self.bug.update(extension_seconds=1, extension_status='INCOMPLETE', extension_result='Synthetic preparation blocked after 0.25 seconds')
        eg.validate(self.data)
        self.bug['extension_seconds'] = 0
        with self.assertRaisesRegex(ValueError, 'must equal recorded segments'): eg.validate(self.data)

    def test_required_video_link_is_generated_and_media_receipt_matches_exact_asset(self):
        # Container signature is synthetic; this test never certifies a playable video.
        video = self.root/'motion.mp4'; video.write_bytes(b'\x00\x00\x00\x18ftypisomSYNTHETIC_CONTAINER_ONLY')
        self.bug['checkpoints'][0].update(evidence_requirement='motion', evidence=['motion.mp4'])
        link = {'label': 'Synthetic motion', 'url': 'https://example.invalid/motion.mp4', 'scope': 'original',
                'readback_refs': ['synthetic readback'], 'asset_ref': 'motion.mp4'}
        self.bug['published_evidence'].append(link)
        self.refresh_review(); self.build_report(); self.write_output()
        self.assertIn('https://example.invalid/motion.mp4', self.html.read_text(encoding='utf-8'))
        self.upload()
        key = self.prepare('comment')
        self.state['operations']['upload:synthetic-video'] = {'kind': 'upload', 'bug': 'BUG-test', 'status': 'confirmed',
            'hash': 'WRONG_NATIVE_HASH', 'remote': {'url': link['url']}, 'payload': {}}
        with self.assertRaisesRegex(ValueError, 'reviewed native asset'):
            pg.report_receipts(self.state, self.state['operations'][key], 'BUG-test')

    def test_browser_readback_preserves_sources_and_report_helper_never_certifies_old_lifecycle(self):
        import existing_readback
        sample = {'historical_observed_build': self.data['build'],
            'qr': {'test_result': self.output['qr']['test_result'], 'rows': [{'bug': 'BUG-test', 'selected': True, 'result': 'OK'}]},
            'tr': {'rows': {'BUG-test': 'OK'}}, 'bugs': [{'bug': 'BUG-test', 'attachment_url': 'https://example.invalid/report.html',
            'attachment_saved_observed': True, 'comment_text': 'https://example.invalid/report.html', 'verification_comment_count': 1,
            'retrieved_path': str(self.html), 'sha256': self.bug['html_report']['sha256'], 'qr_result': 'OK'}]}
        retained = self.root/'retained-source.html'; retained.write_bytes(self.html.read_bytes())
        sample['bugs'][0]['posthoc_source'] = {'path': str(retained), 'provenance_ref': 'Synthetic retained source provenance'}
        result = existing_readback.audit(sample)
        self.assertTrue(result['readback_confirmed'])
        self.assertEqual(result['bugs'][0]['posthoc_comparison'], 'current_bytes_match')
        self.assertEqual(result['bugs'][0]['upload_integrity'], 'unknown')
        self.assertFalse(result['new_publication_lifecycle_certified'])

    def test_extension_failure_requires_classification_search_and_preserves_original_ok(self):
        self.bug.update(extension_status='FAIL', extension_result='Synthetic adjacent failure, original still passed', extension_seconds=60)
        self.bug['execution']['timeline'].append({'phase': 'extension', 'start': '2026-11-05T10:03:00+08:00',
            'end': '2026-11-05T10:04:00+08:00', 'build': self.data['build'], 'evidence_refs': ['extension-native.png']})
        self.bug['execution']['risk_plan']['items'] = [{'id': 'redo', 'risk': 'Unexpected move', 'change': 'Redo restored',
            'invariant': 'Clip count', 'method': 'Compare native snapshots', 'status': 'FAIL', 'evidence_requirement': 'static', 'evidence_refs': ['extension-native.png']}]
        self.bug['execution']['anomalies'] = [{'id': 'new-1', 'classification': 'relation_unknown', 'impact': 'Adjacent UI failure',
            'evidence_refs': ['extension-native.png'], 'next_action': 'Local draft only; root cause not confirmed',
            'known_search': {'status': 'blocked', 'scope': 'Synthetic related project search; no assumed absence', 'source_refs': ['query-blocker']}}]
        self.refresh_review(); self.build_report(); self.write_output()
        self.assertEqual(self.output['qr']['bug_results']['BUG-test'], 'OK')
        self.assertIn('加測 FAIL', self.output['comments']['BUG-test'])
        self.assertIn('anomaly_search:new-1', self.bug['evidence_review']['judgments'])
        Path(self.bug['evidence_review']['assets']['query-blocker']['path']).write_bytes(b'CHANGED QUERY SNAPSHOT')
        with self.assertRaisesRegex(ValueError, 'evidence changed'): gate.project(self.data)

    def test_explicit_extra_budget_limit_is_enforced_not_unlimited_approval(self):
        self.bug.update(extension_status='INCOMPLETE', extension_result='Synthetic preparation incomplete', extension_seconds=1850)
        segment = {'phase': 'extension', 'start': '2026-11-05T10:03:00+08:00', 'end': '2026-11-05T10:33:50+08:00',
                   'build': self.data['build'], 'evidence_refs': ['material-log']}
        self.bug['execution']['timeline'].append(segment)
        with self.assertRaisesRegex(ValueError, 'authority'): eg.validate(self.data)
        self.bug['extension_budget_authorization_refs'] = [self.data['authorizations'][0]['source_ref']]
        eg.validate(self.data)
        self.bug['extension_seconds'] = 2401
        segment['end'] = '2026-11-05T10:43:01+08:00'
        with self.assertRaisesRegex(ValueError, 'exceeds explicitly authorized budget'): eg.validate(self.data)

    def test_initial_completion_reports_missing_work_without_an_opaque_payload_error(self):
        result = preflight.completion(self.state)
        self.assertFalse(result['complete'])
        self.assertIn('planned verification comment not prepared', str(result['gaps']))

    def test_preflight_partial_fields_and_duplicate_scope_are_collected_without_stopping(self):
        data = copy.deepcopy(self.data)
        data['bugs'][0]['extension_seconds'] = None
        data['bugs'].append(copy.deepcopy(data['bugs'][0]))
        result = eg.plan(data)
        self.assertTrue(result['batch_gaps'])
        self.assertEqual(len(result['bugs']), 2)
        self.assertTrue(all(b['gaps'] for b in result['bugs']))
        self.assertTrue(result['continue_without_confirmation'])

    def test_preflight_does_not_reuse_another_batches_publication_journal(self):
        state = copy.deepcopy(self.state)
        state['context']['tr'] = 'OTHER-TR'
        result = eg.plan(self.data, state)
        self.assertIn('another batch', str(result['batch_gaps']))

    def test_auto_comment_route_finishes_only_authorized_local_drafts_without_asking_to_submit(self):
        self.data['authorizations'][0]['actions'].remove('qr_submit')
        self.state['context']['authorizations'] = copy.deepcopy(self.data['authorizations'])
        self.write_output()
        self.event('policy', bug='BUG-test', route='qr_auto')
        self.upload(); self.prepare('comment'); self.prepare('qr_save')
        result = preflight.completion(self.state)
        self.assertTrue(result['complete'], result['gaps'])
        self.assertEqual(result['mode'], 'local_draft_only')
        self.assertFalse(result['remote_publication_complete'])
        self.assertNotIn('qr_submit:TR-test', self.state['operations'])
        self.assertFalse(self.state['operations']['qr_save:TR-test']['attempts'])
        self.html.unlink()
        self.assertFalse(preflight.completion(self.state)['complete'])


if __name__ == '__main__':
    unittest.main()
