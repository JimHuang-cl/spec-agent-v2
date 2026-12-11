"""Synthetic offline-only reconstruction checks; no PDR, browser or eBug."""
import copy
import hashlib
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import unittest

import offline_reconstruction as offline
import verification_result as vr
import test_complete_gates as complete


class OfflineReconstructionTests(unittest.TestCase):
    def setUp(self):
        name = unittest.defaultTestLoader.getTestCaseNames(complete.CompleteGates)[0]
        self.fixture = complete.CompleteGates(name)
        self.fixture.setUp()
        self.addCleanup(self.fixture.doCleanups)
        f = self.fixture
        self.root, self.data, self.bug = f.root, f.data, f.bug
        history = {'bug': self.bug['bug'], 'reviewed_at': '2026-11-05T10:04:00+08:00',
                   'identities': [{'role': role, **row, 'ino': Path(row['path']).stat().st_ino,
                                   'nlink': Path(row['path']).stat().st_nlink} for role, row in f.copies.items()]}
        self.history = self.root/'material-log'
        self.history.write_text(json.dumps(history), encoding='utf-8')
        f.refresh_review(); f.build_report(); f.write_output()
        self.directory = self.root/'reconstruction'
        self.directory.mkdir()
        rows = []
        for role in ('old', 'new'):
            old = Path(f.copies[role]['path'])
            path = self.directory/(role+'-POSTHOC-RECONSTRUCTED.pds')
            shutil.copyfile(old, path)
            rows.append({'role': role, 'original_path': str(old), 'original_status': 'missing-not-recovered',
                         **self.binding(path), 'bytes': path.stat().st_size, 'current_ino': path.stat().st_ino,
                         'current_nlink': 1, 'created_at': '2026-11-05T10:07:00+08:00'})
            old.unlink()
        self.manifest_path = self.directory/'manifest.json'
        self.manifest = {'schema': 'pdr-posthoc-material-reconstruction-v1', 'mode': 'posthoc-reconstruction',
                         'run_id': self.data['run_id'], 'bug': self.bug['bug'], 'build': self.data['build'],
                         'originals_recovered': False, 'product_retested': False, 'remote_publication_authorized': False,
                         'first_missing_observation': '2026-11-05T10:06:00+08:00', 'created_at': '2026-11-05T10:08:00+08:00',
                         'result_binding': self.binding(f.result),
                         'historical_materials': {**self.binding(self.history), 'reviewed_at': history['reviewed_at']},
                         'source': {**self.binding(Path(f.copies['source']['path'])), 'bytes': Path(f.copies['source']['path']).stat().st_size},
                         'copies': rows, 'limitations': ['SYNTHETIC posthoc files, originals still missing; no product proof.']}
        self.config = {'schema': 'pdr-offline-check-v1', 'result': self.binding(f.result),
                       'outgoing': self.binding(f.outgoing), 'reconstructions': []}
        self.save_manifest()

    def binding(self, path):
        return {'path': str(path), 'sha256': hashlib.sha256(path.read_bytes()).hexdigest()}

    def save_manifest(self):
        self.manifest_path.write_text(json.dumps(self.manifest), encoding='utf-8')
        self.config['reconstructions'] = [self.binding(self.manifest_path)]

    def reject(self):
        self.save_manifest()
        with self.assertRaises((ValueError, OSError, KeyError, TypeError)):
            offline.check_offline(self.config)

    def test_supported_without_rewriting_facts_or_projection(self):
        before = self.fixture.result.read_bytes()
        result = offline.check_offline(self.config)
        self.assertEqual(result['status'], 'passed_with_reconstruction')
        self.assertEqual(result['canonical_original_retention_check']['status'], 'blocked')
        self.assertEqual(result['offline_check']['status'], 'consistent')
        self.assertEqual(sum(r['offline_material_status'] == 'posthoc_reconstructed' for r in result['material_rows']), 2)
        self.assertEqual(sum(r['offline_material_status'] == 'original_retained' for r in result['material_rows']), 1)
        self.assertFalse(result['originals_recovered'])
        self.assertFalse(result['publication_lifecycle_certified'])
        self.assertEqual(before, self.fixture.result.read_bytes())
        with self.assertRaises(ValueError):
            vr.project(self.data)

    def test_default_check_ignores_embedded_offline_permission(self):
        self.data['offline_reconstruction'] = self.config
        with self.assertRaisesRegex(ValueError, 'missing project copy'):
            vr.check(self.data, self.fixture.output)
        with self.assertRaisesRegex(ValueError, 'missing project copy'):
            self.fixture.prepare('comment')

    def test_original_retained_mode(self):
        for row in self.manifest['copies']:
            shutil.copyfile(row['path'], row['original_path'])
        self.config['reconstructions'] = []
        self.assertEqual(offline.check_offline(self.config)['status'], 'passed_original_retained')

    def test_retained_original_cannot_be_relabelled_missing(self):
        row = self.manifest['copies'][0]
        shutil.copyfile(row['path'], row['original_path'])
        self.reject()

    def test_wrong_context_and_recovered_claim(self):
        for key, value in [('run_id', 'another-run'), ('bug', 'another-bug'), ('build', 'another-build'),
                           ('originals_recovered', True), ('product_retested', True), ('remote_publication_authorized', True)]:
            with self.subTest(key=key):
                saved = self.manifest[key]; self.manifest[key] = value
                self.reject(); self.manifest[key] = saved

    def test_changed_result_outgoing_or_history_binding(self):
        for binding in ('result_binding', 'historical_materials'):
            saved = self.manifest[binding]['sha256']; self.manifest[binding]['sha256'] = '0'*64
            self.reject(); self.manifest[binding]['sha256'] = saved
        self.config['outgoing']['sha256'] = '0'*64
        self.reject()

    def test_history_must_be_existing_reviewed_asset(self):
        raw = self.history.read_bytes()
        changed = json.loads(raw); changed['identities'][0]['ino'] += 1
        self.history.write_text(json.dumps(changed), encoding='utf-8')
        self.manifest['historical_materials'].update(self.binding(self.history))
        self.reject()

    def test_temporal_and_identity_forgery(self):
        for key, value in [('first_missing_observation', '2026-11-05T10:03:00+08:00'),
                           ('created_at', '2026-11-05T10:05:00+08:00')]:
            saved = self.manifest[key]; self.manifest[key] = value
            self.reject(); self.manifest[key] = saved
        self.manifest['copies'][0]['current_ino'] += 1
        self.reject()

    def test_changed_reconstruction_and_missing_file(self):
        path = Path(self.manifest['copies'][0]['path'])
        raw = path.read_bytes(); path.write_bytes(b'CHANGED')
        self.reject(); path.write_bytes(raw); path.unlink()
        self.reject()

    def test_duplicate_role_source_role_alias_and_hardlink(self):
        saved = copy.deepcopy(self.manifest['copies'])
        for role in ('source', 'new'):
            self.manifest['copies'][0]['role'] = role; self.reject()
            self.manifest['copies'] = copy.deepcopy(saved)
        a,b = [Path(r['path']) for r in saved]
        b.unlink(); os.link(a,b)
        self.manifest['copies'][1]['current_ino'] = b.stat().st_ino
        self.reject()

    def test_unrelated_evidence_cannot_be_reconstructed(self):
        (self.root/'new-native.png').unlink()
        self.reject()

    def test_missing_mapping_stale_manifest_and_outgoing_edit(self):
        self.config['reconstructions'] = []
        with self.assertRaisesRegex(ValueError, 'missing project copy'):
            offline.check_offline(self.config)
        self.save_manifest()
        self.config['reconstructions'][0]['sha256'] = '0'*64
        with self.assertRaisesRegex(ValueError, 'bound file changed'):
            offline.check_offline(self.config)
        self.save_manifest()
        outgoing = copy.deepcopy(self.fixture.output)
        outgoing['comments'][self.bug['bug']] += ' fabricated result'
        self.fixture.outgoing.write_text(json.dumps(outgoing), encoding='utf-8')
        self.config['outgoing'] = self.binding(self.fixture.outgoing)
        with self.assertRaisesRegex(ValueError, 'differs from canonical'):
            offline.check_offline(self.config)

    def test_history_source_alias_and_duplicate_manifests(self):
        self.config['reconstructions'] *= 2
        with self.assertRaisesRegex(ValueError, 'duplicate'):
            offline.check_offline(self.config)
        self.config['reconstructions'] = self.config['reconstructions'][:1]
        self.manifest['copies'][0]['path'] = self.manifest['source']['path']
        self.reject()

    def test_cli_exclusive_receipt_preserves_inputs(self):
        config = self.root/'offline-config.json'; config.write_text(json.dumps(self.config), encoding='utf-8')
        output = self.root/'receipt.json'
        args = [sys.executable, '-B', str(Path(vr.__file__)), 'check-offline', str(config), str(output)]
        one = subprocess.run(args, capture_output=True, text=True)
        self.assertEqual(one.returncode, 0, one.stderr)
        original = output.read_bytes()
        self.assertNotEqual(subprocess.run(args, capture_output=True).returncode, 0)
        self.assertEqual(output.read_bytes(), original)


if __name__ == '__main__':
    unittest.main()
