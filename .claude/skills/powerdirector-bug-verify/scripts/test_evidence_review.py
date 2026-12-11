"""Synthetic judgments test binding/enforcement, never certify visual understanding."""
import copy
import importlib.util
import json
from pathlib import Path
import tempfile
import unittest

from test_verification_result import gate, fixture

spec = importlib.util.spec_from_file_location('semantic_test', Path(__file__).with_name('evidence_review.py'))
reviewer = importlib.util.module_from_spec(spec)
spec.loader.exec_module(reviewer)
spec = importlib.util.spec_from_file_location('semantic_publish', Path(__file__).with_name('publish_state.py'))
publish = importlib.util.module_from_spec(spec)
spec.loader.exec_module(publish)


def reviewed(root):
    data = fixture()
    data['evidence_policy'] = 'semantic-v1'
    bug = data['bugs'][0]
    bug['steps'][0]['effective'] = True
    bug['checkpoints'][0]['step_ids'] = ['1']
    review = {'run_id': data['run_id'], 'build': data['build'], 'assets': {}, 'judgments': {}}
    bug['evidence_review'] = review
    for key, claim, evidence, scope, build in reviewer.claims(bug):
        refs = [(r, scope, build) for r in evidence]
        refs += [(r, 'expected', None) for r in claim.get('expected_refs', [])]
        for ref, asset_scope, asset_build in refs:
            file = root/ref
            file.write_bytes(('SYNTHETIC ONLY: ' + ref).encode())
            review['assets'][ref] = {'path': str(file), 'sha256': gate.digest(file.read_bytes()),
                                     'run_id': data['run_id'], 'build': asset_build, 'scope': asset_scope}
        review['judgments'][key] = {'claim_sha256': reviewer.claim_hash(claim), 'verdict': 'supported',
            'reviewer': 'synthetic-test', 'reviewed_at': '2026-11-02T12:00:00+08:00',
            'observation': 'Synthetic attestation, no real product observation',
            'locators': {r: 'synthetic line 1' for r, _, _ in refs}}
    return data


class SemanticTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        self.data = reviewed(self.root)

    def test_supported_claims_project_without_changing_original_extension_counts(self):
        output = gate.project(self.data)
        self.assertIn('[OK=1]', output['qr']['test_result'])
        self.assertEqual(gate.check(self.data, output)['status'], 'consistent')

    def test_missing_contradicted_unknown_stale_reviews_rejected(self):
        for change in ('missing', 'contradicted', 'unknown', 'stale', 'locator', 'reviewer', 'expected'):
            data = copy.deepcopy(self.data)
            review = data['bugs'][0]['evidence_review']
            judgment = review['judgments']['checkpoint:clip']
            if change == 'missing': del review['judgments']['checkpoint:clip']
            elif change in ('contradicted', 'unknown'): judgment['verdict'] = change
            elif change == 'stale': data['bugs'][0]['checkpoints'][0]['observation'] = 'different observation'
            elif change == 'locator': judgment['locators'] = {}
            elif change == 'reviewer': judgment['reviewer'] = ''
            elif change == 'expected': del review['assets']['published-expected']
            with self.subTest(change=change), self.assertRaises(ValueError): gate.project(data)

    def test_wrong_run_build_scope_and_old_evidence_block_current_pass(self):
        for field, value in (('run_id', 'historical'), ('build', '25.1.1020.0'), ('scope', 'old')):
            data = copy.deepcopy(self.data)
            data['bugs'][0]['evidence_review']['assets']['new-native.png'][field] = value
            with self.subTest(field=field), self.assertRaises(ValueError): gate.project(data)

    def test_changed_or_missing_bytes_block_even_unchanged_outgoing(self):
        output = gate.project(self.data)
        file = self.root/'new-native.png'
        file.write_bytes(b'wrong screenshot substituted')
        with self.assertRaises(ValueError): gate.check(self.data, output)
        file.unlink()
        with self.assertRaises(ValueError): gate.project(self.data)

    def test_ineffective_precondition_or_missing_dependencies_cannot_pass_or_fail(self):
        for status in ('PASS', 'FAIL'):
            for change in ('ineffective', 'missing', 'unknown-step'):
                data = copy.deepcopy(self.data)
                bug = data['bugs'][0]
                bug['status'] = status
                if status == 'FAIL': bug['checkpoints'][0]['status'] = 'failed'
                if change == 'ineffective': bug['steps'][0]['effective'] = False
                elif change == 'missing': del bug['steps'][0]['effective']
                else: bug['checkpoints'][0]['step_ids'] = ['2']
                with self.subTest(status=status, change=change), self.assertRaises(ValueError): gate.project(data)

    def test_old_and_extension_judgments_required(self):
        for key in ('old', 'extension', 'step:1'):
            data = copy.deepcopy(self.data)
            del data['bugs'][0]['evidence_review']['judgments'][key]
            with self.subTest(key=key), self.assertRaises(ValueError): gate.project(data)

    def test_publish_prepare_and_begin_recheck_policy_and_bytes_preserve_unknown(self):
        data = self.data
        output = gate.project(data)
        binding = {'result_file': str(self.root/'result.json'), 'outgoing_file': str(self.root/'out.json')}
        def write():
            Path(binding['result_file']).write_text(json.dumps(data), encoding='utf-8')
            Path(binding['outgoing_file']).write_text(json.dumps(output), encoding='utf-8')
        write()
        context = {k: data[k] for k in ('run_id', 'tr', 'build', 'evidence_policy')}
        context.update(bugs=['BUG-test'], authorization_source='synthetic', result_gate='pdr-result-v1')
        state = publish.initial(context)
        state = publish.update(state, {'revision': 0, 'action': 'policy', 'bug': 'BUG-test', 'route': 'ebug', 'observation': 'synthetic'})
        state = publish.update(state, {'revision': 1, 'action': 'prepare', 'kind': 'comment', 'bug': 'BUG-test',
            'content': output['comments']['BUG-test'], 'before': [], 'observation': 'synthetic', 'result_binding': binding})
        begin = {'revision': 2, 'action': 'begin', 'key': 'comment:BUG-test', 'authorization_reference': 'synthetic', 'observation': 'synthetic'}
        unknown = publish.update(state, begin)
        self.assertEqual(unknown['operations']['comment:BUG-test']['status'], 'unknown')
        before = copy.deepcopy(unknown)
        (self.root/'action.log').write_bytes(b'changed')
        with self.assertRaises(ValueError): publish.update(state, begin)
        self.assertEqual(unknown, before)
        del data['evidence_policy']
        write()
        with self.assertRaises(ValueError): publish.result_binding(context, 'comment', 'BUG-test', output['comments']['BUG-test'], binding)

    def test_legacy_remains_supported_without_claiming_semantic_acceptance(self):
        self.assertNotIn('evidence_policy', fixture())
        gate.project(fixture())
        with self.assertRaises(ValueError): publish.initial({'run_id': 'r', 'tr': 't', 'build': 'b',
            'bugs': ['x'], 'authorization_source': 's', 'evidence_policy': 'semantic-v1'})


if __name__ == '__main__':
    unittest.main()
