"""Synthetic offline regressions; no product execution or remote authority."""
import copy
import importlib.util
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
from unittest import mock

SPEC = importlib.util.spec_from_file_location('result_gate', Path(__file__).with_name('verification_result.py'))
gate = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(gate)


def fixture():
    return {'schema': 'pdr-result-v1', 'date': '2026/11/02', 'qr_short_description': 'Synthetic QR only', 'run_id': 'synthetic', 'tr': 'TR-test', 'build': '25.1.1027.0',
            'bugs': [{'bug': 'BUG-test', 'build': '25.1.1027.0', 'status': 'PASS', 'attempts': 1,
                      'result': 'Original action restored the clip', 'limitations': 'Only declared project',
                      'old': {'status': 'reproduced', 'build': '25.1.1020.0', 'note': 'Original reproduced once',
                              'evidence': ['old-native.png']},
                      'steps': [{'id': '1', 'action': 'Undo', 'completed': True, 'evidence': ['action.log']}],
                      'checkpoints': [{'id': 'clip', 'expected': 'Clip restored', 'expected_refs': ['published-expected'],
                                       'status': 'passed', 'observation': 'Clip restored', 'evidence': ['new-native.png']}],
                      'published_evidence': [{'label': '① 合成測試報告（非真實證據）', 'url': 'https://example.invalid/report.html',
                                              'scope': 'combined', 'readback_refs': ['synthetic-readback']}],
                      'extension_status': 'FAIL', 'extension_result': 'Separate Redo issue', 'extension_evidence': ['extension-native.png']}]}


class ResultTests(unittest.TestCase):
    def test_new_qr_canonical_count_matrix_and_zero_rejection(self):
        for ok, ng, expected in ((3, 0, '[OK=3]'), (0, 2, '[NG=2]'),
                                 (2, 1, '[OK=2 & NG=1]'), (0, 0, '')):
            with self.subTest(ok=ok, ng=ng):
                data = fixture()
                template = data['bugs'][0]
                data['bugs'] = []
                # One incomplete case remains in Details but contributes no OK/NG.
                for index, status in enumerate(['PASS'] * ok + ['FAIL'] * ng + ['INCOMPLETE']):
                    bug = copy.deepcopy(template)
                    bug.update(bug=f'BUG-{index}', status=status)
                    if status == 'FAIL':
                        bug['checkpoints'][0].update(status='failed', step_ids=['1'])
                    if status == 'INCOMPLETE':
                        bug.update(attempts=0)
                        bug['steps'][0].update(completed=False, evidence=[])
                        bug['checkpoints'][0].update(status='unknown', evidence=[])
                    data['bugs'].append(bug)
                outgoing = gate.project(data)
                summary = 'Bug Verify' + (' ' + expected if expected else '') + ' (' + data['build'] + ')'
                self.assertEqual(outgoing['qr']['test_result'], summary)
                self.assertEqual(outgoing['qr']['bug_results'][f'BUG-{ok + ng}'], '未完成')
                self.assertEqual(gate.check(data, outgoing)['status'], 'consistent')
                if ok == 0 or ng == 0:
                    outgoing['qr']['test_result'] = f"Bug Verify [OK={ok} & NG={ng}] ({data['build']})"
                    with self.assertRaisesRegex(ValueError, 'omit zero counts'):
                        gate.check(data, outgoing)

    def test_extension_failure_does_not_change_original_counts(self):
        data = fixture()
        output = gate.project(data)
        self.assertIn('[OK=1]', output['qr']['test_result'])
        self.assertEqual(output['qr']['bug_comments'], {'BUG-test': ''})
        self.assertEqual(gate.check(data, output)['status'], 'consistent')

    def test_reject_incomplete_or_unsupported_pass(self):
        for mutate in (lambda b: b['steps'][0].update(completed=False),
                       lambda b: b['checkpoints'][0].update(status='unknown'),
                       lambda b: b['checkpoints'][0].update(evidence=[]),
                       lambda b: b.update(build='wrong'),
                       lambda b: b.update(attempts=True),
                       lambda b: b['old'].update(status='not_reproduced')):
            with self.subTest(mutate=mutate):
                data = fixture()
                mutate(data['bugs'][0])
                with self.assertRaises(ValueError):
                    gate.project(data)

    def test_reject_outward_drift(self):
        for section in ('comment', 'counts', 'reason', 'details', 'result', 'qr_comment'):
            data = fixture()
            output = gate.project(data)
            if section == 'comment': output['comments']['BUG-test'] += ' extra'
            if section == 'counts': output['qr']['test_result'] = 'OK=0 & NG=1'
            if section == 'reason': output['qr']['reasons']['BUG-test'] = 'Different build'
            if section == 'details': output['qr']['details'] = 'Different attempts'
            if section == 'result': output['qr']['bug_results']['BUG-test'] = 'NG'
            if section == 'qr_comment': output['qr']['bug_comments']['BUG-test'] = 'duplicate'
            with self.subTest(section=section), self.assertRaises(ValueError):
                gate.check(data, output)

    def test_failed_requires_original_failure(self):
        data = fixture()
        data['bugs'][0]['status'] = 'FAIL'
        with self.assertRaises(ValueError): gate.project(data)
        data['bugs'][0]['checkpoints'][0]['status'] = 'failed'
        data['bugs'][0]['checkpoints'][0]['step_ids'] = ['1']
        self.assertIn('[NG=1]', gate.project(data)['qr']['test_result'])

    def test_unfinished_excluded_and_duplicate_rejected(self):
        for status in ('BLOCKED', 'INCOMPLETE', 'NOT RUN'):
            data = fixture()
            data['bugs'][0].update(status=status, attempts=0)
            data['bugs'][0]['checkpoints'][0].update(status='unknown', evidence=[])
            data['bugs'][0]['steps'][0].update(completed=False, evidence=[])
            self.assertNotIn('[', gate.project(data)['qr']['test_result'])
        data = fixture()
        data['bugs'].append(copy.deepcopy(data['bugs'][0]))
        with self.assertRaises(ValueError): gate.project(data)

    def test_cli_exclusive_and_check(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            source, output = root/'result.json', root/'out.json'
            source.write_text(json.dumps(fixture()), encoding='utf-8')
            command = [sys.executable, '-B', str(Path(gate.__file__))]
            subprocess.run(command + ['project', str(source), str(output)], check=True, capture_output=True)
            subprocess.run(command + ['check', str(source), str(output)], check=True, capture_output=True)
            before = output.read_bytes()
            self.assertNotEqual(subprocess.run(command + ['project', str(source), str(output)], capture_output=True).returncode, 0)
            self.assertEqual(output.read_bytes(), before)

    def test_publication_gate_rechecks_context_payload_and_mutation(self):
        spec = importlib.util.spec_from_file_location('publish_gate_test', Path(gate.__file__).with_name('publish_state.py'))
        journal = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(journal)
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            data = fixture()
            output = gate.project(data)
            result_file, outgoing_file = root/'result.json', root/'out.json'
            result_file.write_text(json.dumps(data), encoding='utf-8')
            outgoing_file.write_text(json.dumps(output), encoding='utf-8')
            context = {k: data[k] for k in ('run_id', 'tr', 'build')}
            context.update(bugs=['BUG-test'], authorization_source='synthetic', result_gate='pdr-result-v1')
            state = journal.initial(context)
            binding = {'result_file': str(result_file), 'outgoing_file': str(outgoing_file)}
            event = {'revision': 0, 'action': 'prepare', 'observation': 'synthetic', 'before': [],
                     'kind': 'comment', 'bug': 'BUG-test', 'content': output['comments']['BUG-test'], 'result_binding': binding}
            with self.assertRaises(ValueError): journal.update(state, dict(event, result_binding=None))
            with self.assertRaises(ValueError): journal.update(state, dict(event, content='wrong'))
            state = journal.update(state, event)
            state = journal.update(state, {'revision': 1, 'action': 'policy', 'bug': 'BUG-test', 'route': 'ebug', 'observation': 'synthetic'})
            begin = {'revision': 2, 'action': 'begin', 'key': 'comment:BUG-test', 'observation': 'synthetic', 'authorization_reference': 'synthetic'}
            self.assertEqual(journal.update(state, begin)['operations']['comment:BUG-test']['status'], 'unknown')
            result_file.write_text(json.dumps(data) + '\n', encoding='utf-8')
            with self.assertRaises(ValueError): journal.update(state, begin)
            result_file.write_text(json.dumps(data), encoding='utf-8')
            context['tr'] = 'OTHER'
            with self.assertRaises(ValueError): journal.result_binding(context, 'comment', 'BUG-test', event['content'], binding)
            context['tr'] = data['tr']
            qr = json.dumps(output['qr'], ensure_ascii=False, sort_keys=True, separators=(',', ':'))
            self.assertIn('hashes', journal.result_binding(context, 'qr_save', None, qr, binding))

    def test_partial_original_failure_is_ng_without_hiding_unfinished_branch(self):
        data = fixture()
        bug = data['bugs'][0]
        bug['status'] = 'FAIL'
        bug['steps'].append({'id': '2', 'action': 'Second original path not reached', 'completed': False})
        bug['checkpoints'][0].update(status='failed', step_ids=['1'])
        bug['checkpoints'].append({'id': 'other', 'expected': 'Other path', 'expected_refs': ['spec'],
                                   'status': 'unknown', 'observation': 'Not reached'})
        self.assertIn('NG=1', gate.project(data)['qr']['test_result'])
        bug['checkpoints'][0]['step_ids'] = ['2']
        with self.assertRaises(ValueError): gate.project(data)

    def test_projection_preserves_existing_plain_chinese_and_url_format(self):
        data = fixture()
        data['bugs'][0].update(rechecks=2, reopens=1)
        output = gate.project(data)
        comment = output['comments']['BUG-test']
        self.assertIn('舊版：已重現', comment)
        self.assertIn('獨立重查 2 次；重開確認 1 次', comment)
        self.assertIn('\nhttps://example.invalid/report.html', comment)
        self.assertNotIn('new-native.png', comment)
        self.assertNotIn('Evidence:', comment)
        self.assertEqual(output['qr']['short_description'], data['qr_short_description'])
        details = output['qr']['details']
        self.assertLess(details.index('• 舊版：'), details.index('• 新版：'))
        self.assertLess(details.index('• 限制：'), details.index('• 時間：'))
        data['bugs'][0]['scope'] = '限原附件專案'
        self.assertIn('【PASS｜限原附件專案｜加測 FAIL】', gate.project(data)['comments']['BUG-test'])

    def test_no_extension_tag_when_not_run(self):
        data = fixture()
        data['bugs'][0]['extension_status'] = 'NOT RUN'
        self.assertTrue(gate.project(data)['comments']['BUG-test'].startswith('【PASS】'))

    def test_skipped_old_version_never_implies_unrecorded_approval(self):
        data = fixture()
        data['bugs'][0]['old']['status'] = 'skipped'
        data['bugs'][0]['status'] = 'INCOMPLETE'
        with self.assertRaises(ValueError): gate.project(data)
        data['bugs'][0]['old']['exception_authorization_refs'] = ['synthetic trusted-message reference']
        self.assertIn('經同意略過', gate.project(data)['comments']['BUG-test'])

    def test_output_write_failure_removes_partial_preserves_existing(self):
        with tempfile.TemporaryDirectory() as directory:
            target = Path(directory)/'new.json'
            with mock.patch.object(gate.os, 'fsync', side_effect=OSError('synthetic disk failure')):
                with self.assertRaises(OSError): gate.save_output(target, {'ok': True})
            self.assertFalse(target.exists())
            target.write_bytes(b'original')
            with self.assertRaises(FileExistsError): gate.save_output(target, {'ok': True})
            self.assertEqual(target.read_bytes(), b'original')

    def test_invalid_link_date_counts_fail_closed(self):
        for key, value in (('url', 'https://user:secret@example.invalid/file'),
                           ('url', 'file:///C:/evidence.png'), ('readback_refs', [])):
            data = fixture()
            data['bugs'][0]['published_evidence'][0][key] = value
            with self.assertRaises(ValueError): gate.project(data)
        data = fixture()
        data['date'] = '2026/02/30'
        with self.assertRaises(ValueError): gate.project(data)
        data = fixture()
        data['bugs'][0]['rechecks'] = True
        with self.assertRaises(ValueError): gate.project(data)

    def test_publication_requires_links_and_qr_title_and_comment_alignment(self):
        spec = importlib.util.spec_from_file_location('publish_extra', Path(gate.__file__).with_name('publish_state.py'))
        journal = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(journal)
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            data = fixture()
            context = {k: data[k] for k in ('run_id', 'tr', 'build')}
            context.update(bugs=['BUG-test'], authorization_source='synthetic', result_gate='pdr-result-v1')
            binding = {'result_file': str(root/'result.json'), 'outgoing_file': str(root/'out.json')}
            def prepare_files():
                output = gate.project(data)
                Path(binding['result_file']).write_text(json.dumps(data), encoding='utf-8')
                Path(binding['outgoing_file']).write_text(json.dumps(output), encoding='utf-8')
                return output
            data['bugs'][0]['published_evidence'] = []
            output = prepare_files()
            with self.assertRaises(ValueError): journal.result_binding(context, 'comment', 'BUG-test', output['comments']['BUG-test'], binding)
            data = fixture()
            del data['qr_short_description']
            output = prepare_files()
            with self.assertRaises(ValueError): journal.result_binding(context, 'qr_save', None, json.dumps(output['qr']), binding)
            data = fixture()
            output = prepare_files()
            state = journal.initial(context)
            op = {'kind': 'qr_save', 'payload': {'result_binding': binding}}
            state['operations']['comment:BUG-test'] = {'hash': journal.digest('stale confirmed comment')}
            with self.assertRaises(ValueError): journal.check_comment_alignment(state, op)
            state['operations']['comment:BUG-test']['hash'] = journal.digest(output['comments']['BUG-test'])
            journal.check_comment_alignment(state, op)

    def test_gated_publication_lifecycle_both_routes_and_restart(self):
        spec = importlib.util.spec_from_file_location('publish_lifecycle', Path(gate.__file__).with_name('publish_state.py'))
        journal = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(journal)
        for route in ('ebug', 'qr_auto'):
            with self.subTest(route=route), tempfile.TemporaryDirectory() as directory:
                root = Path(directory)
                data, output = fixture(), gate.project(fixture())
                binding = {'result_file': str(root/'result.json'), 'outgoing_file': str(root/'out.json')}
                Path(binding['result_file']).write_text(json.dumps(data), encoding='utf-8')
                Path(binding['outgoing_file']).write_text(json.dumps(output), encoding='utf-8')
                context = {k: data[k] for k in ('run_id', 'tr', 'build')}
                context.update(bugs=['BUG-test'], authorization_source='synthetic', result_gate='pdr-result-v1')
                state = journal.initial(context)
                def event(action, **fields):
                    nonlocal state
                    state = journal.update(json.loads(json.dumps(state)), dict(revision=state['revision'],
                                           action=action, observation='synthetic readback', **fields))
                def prepare(kind, content, bug=None):
                    event('prepare', kind=kind, bug=bug, content=content, before=[], result_binding=binding)
                    return kind + ':' + (bug or context['tr'])
                def begin(key):
                    event('begin', key=key, authorization_reference='synthetic authority reference', qr_bug_comments={'BUG-test': ''})
                def confirm(key, identity):
                    event('reconcile', key=key, matches=[{'id': identity, 'url': 'https://example.invalid/observed',
                          'hash': state['operations'][key]['hash'], 'saved': True, 'submitted': True}])
                event('policy', bug='BUG-test', route=route)
                comment = prepare('comment', output['comments']['BUG-test'], 'BUG-test')
                if route == 'ebug':
                    begin(comment)
                    # Reconciliation remains possible after source loss; never repeat the action.
                    saved = Path(binding['result_file']).read_bytes()
                    Path(binding['result_file']).unlink()
                    confirm(comment, 'comment-1')
                    Path(binding['result_file']).write_bytes(saved)
                qr = json.dumps(output['qr'], ensure_ascii=False, sort_keys=True, separators=(',', ':'))
                if route == 'ebug':
                    draft = prepare('qr_save', qr)
                    begin(draft)
                    confirm(draft, 'qr-1')
                submit = prepare('qr_submit', qr)
                begin(submit)
                confirm(submit, 'qr-1')
                if route == 'qr_auto': confirm(comment, 'comment-1')
                event('audit', bug='BUG-test', comments=[{'id': 'comment-1', 'hash': state['operations'][comment]['hash']}], tr_result='Observed TR result')
                self.assertEqual(state['audits']['BUG-test']['status'], 'confirmed')
                with self.assertRaises(ValueError): begin(comment)


class HandoffTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        (self.root/'clip.pds').write_bytes(b'fixture-only')
        self.source = {'description': 'Exact historical steps\r\nExpected: restored', 'fullBuild': '25.1.1020.0',
                       'expectedSourceRefs': ['accepted-spec'],
                       'reproduction': {'startingState': {'kind': 'saved-project', 'projectFile': 'clip.pds'},
                                        'stepSources': {'1': ['native-action']},
                                        'requiredFiles': [{'path': 'clip.pds', 'sha256': gate.digest(b'fixture-only')}]}}
        self.source['reproduction']['descriptionSha256'] = gate.digest(self.source['description'].encode('utf-8'))
        self.source['reproduction']['build'] = self.source['fullBuild']
        self.manifest = dict(self.source, ebug={'bugCode': 'BUG-test'})
        self.remote = {'bug_code': 'BUG-test', 'description': self.source['description'], 'source_refs': ['current-readback']}

    def run_handoff(self, batch=False):
        (self.root/'manifest.json').write_text(json.dumps(self.manifest), encoding='utf-8')
        (self.root/'remote.json').write_text(json.dumps(self.remote), encoding='utf-8')
        config = {'manifest': 'manifest.json', 'remote_snapshot': 'remote.json'}
        if batch:
            (self.root/'batch.json').write_text(json.dumps({'issues': [dict(self.source, id='one')]}), encoding='utf-8')
            config.update(batch='batch.json', issue_id='one')
        return gate.handoff(config, self.root)

    def test_manifest_and_exact_batch_import_preserve_history(self):
        for batch in (False, True):
            result = self.run_handoff(batch)
            self.assertEqual(result['status'], 'ready_for_planning')
            self.assertEqual(result['historical']['description'], self.source['description'])
            self.assertEqual(result['current_verification'], {'status': 'NOT RUN', 'attempts': 0})
            self.assertEqual(result['historical']['reproduction'], self.source['reproduction'])

    def test_remote_drift_and_changed_fixture_hold(self):
        self.remote['description'] = 'Changed remotely'
        (self.root/'clip.pds').write_bytes(b'changed')
        result = self.run_handoff()
        self.assertEqual(result['status'], 'needs_resolution')
        self.assertEqual(len(result['gaps']), 2)

    def test_missing_legacy_data_remains_gap(self):
        self.manifest = {'ebug': {'bugCode': 'BUG-test'}}
        result = self.run_handoff()
        self.assertEqual(result['status'], 'needs_resolution')
        self.assertEqual(len(result['gaps']), 5)

    def test_wrong_remote_bug_rejected(self):
        self.remote['bug_code'] = 'OTHER'
        with self.assertRaises(ValueError): self.run_handoff()

    def test_replay_description_and_build_drift_are_gaps(self):
        self.manifest['reproduction']['descriptionSha256'] = '0' * 64
        self.manifest['reproduction']['build'] = 'wrong'
        result = self.run_handoff()
        self.assertEqual(result['status'], 'needs_resolution')
        self.assertEqual(len(result['gaps']), 2)

    def test_noncontiguous_steps_and_unbound_project_hold(self):
        self.manifest['reproduction']['stepSources'] = {'2': ['action']}
        self.manifest['reproduction']['startingState']['projectFile'] = 'other.pds'
        result = self.run_handoff()
        self.assertEqual(len(result['gaps']), 2)

    def test_foreign_batch_description_cannot_override_manifest(self):
        self.manifest['description'] = 'Actual published issue'
        result = self.run_handoff(batch=True)
        self.assertEqual(result['status'], 'needs_resolution')
        self.assertTrue(any('published manifest' in x for x in result['gaps']))

    def test_batch_fallback_receipt_keeps_manifest_relative_base(self):
        self.run_handoff()
        folder = self.root/'nested'
        folder.mkdir()
        (folder/'batch.json').write_text(json.dumps({'issues': [{'id': 'one', 'description': self.source['description']}]}), encoding='utf-8')
        result = gate.handoff({'manifest': 'manifest.json', 'batch': 'nested/batch.json',
                               'issue_id': 'one', 'remote_snapshot': 'remote.json'}, self.root)
        self.assertEqual(result['status'], 'ready_for_planning')
        self.assertEqual(result['historical']['starting_files'][0]['observed_sha256'], gate.digest(b'fixture-only'))

    def test_required_file_changed_mid_handoff_rejected(self):
        self.run_handoff()
        original = gate.digest
        def change_after_hash(payload):
            result = original(payload)
            if payload == b'fixture-only':
                (self.root/'clip.pds').write_bytes(b'changed during collection')
            return result
        with mock.patch.object(gate, 'digest', side_effect=change_after_hash):
            with self.assertRaisesRegex(ValueError, 'changed during handoff'):
                gate.handoff({'manifest': 'manifest.json', 'remote_snapshot': 'remote.json'}, self.root)

    def test_zero_byte_required_fixture_preserved(self):
        (self.root/'clip.pds').write_bytes(b'')
        self.manifest['reproduction']['requiredFiles'][0]['sha256'] = gate.digest(b'')
        result = self.run_handoff()
        self.assertEqual(result['status'], 'ready_for_planning')
        self.assertEqual(result['historical']['starting_files'][0]['observed_sha256'], gate.digest(b''))

    def test_explicit_path_map_relocates_without_rewriting_historical_receipt(self):
        historical = 'C:/synthetic-unavailable-author/fixture.pds'
        self.manifest['reproduction']['requiredFiles'][0]['path'] = historical
        self.manifest['reproduction']['startingState']['projectFile'] = historical
        self.run_handoff()
        config = {'manifest': 'manifest.json', 'remote_snapshot': 'remote.json',
                  'path_map': {historical: 'clip.pds'}}
        before = (self.root/'manifest.json').read_bytes()
        result = gate.handoff(config, self.root)
        self.assertEqual(result['status'], 'ready_for_planning')
        self.assertTrue(result['historical']['starting_files'][0]['mapped'])
        self.assertEqual(result['historical']['reproduction']['requiredFiles'][0]['path'], historical)
        self.assertEqual((self.root/'manifest.json').read_bytes(), before)
        self.assertEqual(result['current_verification']['status'], 'NOT RUN')

    def test_path_map_rejects_undeclared_or_wrong_bytes(self):
        self.run_handoff()
        config = {'manifest': 'manifest.json', 'remote_snapshot': 'remote.json', 'path_map': {'typo.pds': 'clip.pds'}}
        with self.assertRaises(ValueError): gate.handoff(config, self.root)
        (self.root/'wrong.pds').write_bytes(b'not the declared source')
        config['path_map'] = {'clip.pds': 'wrong.pds'}
        self.assertEqual(gate.handoff(config, self.root)['status'], 'needs_resolution')


if __name__ == '__main__':
    unittest.main()
