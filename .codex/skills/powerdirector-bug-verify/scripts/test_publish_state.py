"""Publication recovery tests; synthetic website observations, no external effects."""
import copy
import importlib.util
import json
from pathlib import Path
import tempfile
import unittest
import subprocess
import sys
from unittest import mock

SPEC = importlib.util.spec_from_file_location('journal', Path(__file__).with_name('publish_state.py'))
j = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(j)


class PublicationTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name)
        self.context = {'run_id': 'test-run', 'tr': 'TR-test', 'build': 'test-build',
                        'bugs': ['BUG-test'], 'authorization_source': 'synthetic user source, not real authority'}
        self.state = j.initial(self.context)

    def event(self, action, **fields):
        event = dict(action=action, revision=self.state['revision'], observation='synthetic website observation', **fields)
        self.state = j.update(self.state, event)
        return self.state

    def policy(self, route='ebug'):
        self.event('policy', bug='BUG-test', route=route)

    def prepare(self, kind, content='planned text'):
        self.event('prepare', kind=kind, bug='BUG-test' if kind == 'comment' else None, content=content, before=[])
        return kind + ':' + ('BUG-test' if kind == 'comment' else 'TR-test')

    def begin(self, key, **extra):
        self.event('begin', key=key, authorization_reference='synthetic source', **extra)

    def confirm(self, key, **extra):
        item = dict(id='remote-1', url='https://example.invalid/remote-1', hash=self.state['operations'][key]['hash'], saved=True, **extra)
        self.event('reconcile', key=key, matches=[item])

    def test_begin_survives_restart_and_prevents_resend(self):
        self.policy()
        key = self.prepare('comment')
        self.begin(key)
        self.state = json.loads(json.dumps(self.state))
        with self.assertRaises(ValueError): self.begin(key)
        self.confirm(key)
        with self.assertRaises(ValueError): self.prepare('comment')

    def test_upload_size_limit_on_prepare_and_begin(self):
        path = self.root / 'evidence.html'
        with path.open('wb') as evidence:
            evidence.truncate(100_000_000)
        self.event('prepare', kind='upload', bug='BUG-test', file=str(path), before=[])
        key = next(iter(self.state['operations']))
        self.assertEqual(self.state['operations'][key]['payload']['size'], 100_000_000)
        with path.open('ab') as evidence:
            evidence.write(b'x')
        with self.assertRaisesRegex(ValueError, r'evidence\.html.*100,000,001 bytes.*100 MB'):
            self.begin(key)
        with self.assertRaisesRegex(ValueError, r'evidence\.html.*100,000,001 bytes.*100 MB'):
            self.event('prepare', kind='upload', bug='BUG-test', file=str(path), before=[])
        self.assertEqual(self.state['operations'][key]['status'], 'ready')

    def test_upload_input_clear_delay_and_hash_dedup(self):
        image = self.root / 'evidence.html'
        image.write_bytes(b'test evidence')
        self.event('prepare', kind='upload', bug='BUG-test', file=str(image), before=['old-row'])
        key = next(iter(self.state['operations']))
        self.begin(key)
        self.event('reconcile', key=key, matches=[])
        self.assertEqual(self.state['operations'][key]['status'], 'unknown')
        with self.assertRaises(ValueError): self.event('prepare', kind='upload', bug='BUG-test', file=str(image), before=[])
        self.confirm(key)
        image2 = self.root / 'renamed.html'
        image2.write_bytes(image.read_bytes())
        with self.assertRaises(ValueError): self.event('prepare', kind='upload', bug='BUG-test', file=str(image2), before=[])

    def test_file_changed_before_upload(self):
        file = self.root / 'e.html'
        file.write_bytes(b'original')
        self.event('prepare', kind='upload', bug='BUG-test', file=str(file), before=[])
        file.write_bytes(b'changed')
        with self.assertRaises(ValueError): self.begin(next(iter(self.state['operations'])))

    def test_blank_qr_fields_and_unknown_route(self):
        key = self.prepare('qr_submit')
        with self.assertRaises(ValueError): self.begin(key, qr_bug_comments={'BUG-test': ''})
        self.policy()
        with self.assertRaises(ValueError): self.begin(key, qr_bug_comments={'BUG-test': 'prefilled'})
        with self.assertRaises(ValueError): self.begin(key, qr_bug_comments={})

    def test_ebug_route_then_qr_then_audit(self):
        self.policy()
        comment = self.prepare('comment')
        self.begin(comment)
        self.confirm(comment)
        qr = self.prepare('qr_submit', 'QR fields')
        self.begin(qr, qr_bug_comments={'BUG-test': ''})
        self.confirm(qr, submitted=True)
        observed = [{'id': 'remote-1', 'hash': self.state['operations'][comment]['hash']}]
        self.event('audit', bug='BUG-test', comments=observed, tr_result='observed OK at test time')
        self.assertEqual(self.state['audits']['BUG-test']['status'], 'confirmed')
        self.event('audit', bug='BUG-test', comments=observed * 2, tr_result='OK')
        self.assertEqual(self.state['audits']['BUG-test']['status'], 'blocked')

    def test_auto_route_never_posts_extra_ebug_comment(self):
        self.policy('qr_auto')
        comment = self.prepare('comment')
        with self.assertRaises(ValueError): self.begin(comment)
        qr = self.prepare('qr_submit', 'QR fields')
        self.begin(qr, qr_bug_comments={'BUG-test': ''})
        self.confirm(qr, submitted=True)
        self.confirm(comment)
        self.assertEqual(self.state['operations'][comment]['attempts'], 0)
        self.event('audit', bug='BUG-test', comments=[{'id': 'remote-1', 'hash': self.state['operations'][comment]['hash']}], tr_result='observed OK')
        self.assertEqual(self.state['audits']['BUG-test']['status'], 'confirmed')

    def test_timeout_absence_requires_basis(self):
        self.policy()
        key = self.prepare('comment')
        self.begin(key)
        with self.assertRaises(ValueError): self.event('reconcile', key=key, matches=[], absence_confirmed=True)
        self.event('reconcile', key=key, matches=[], absence_confirmed=True, absence_basis='synthetic authoritative absence')
        self.begin(key)
        self.assertEqual(self.state['operations'][key]['attempts'], 2)

    def test_duplicate_candidates_block_without_deleting(self):
        self.policy()
        key = self.prepare('comment')
        self.begin(key)
        self.event('reconcile', key=key, matches=[{'id': 'one'}, {'id': 'two'}])
        self.assertEqual(self.state['operations'][key]['status'], 'blocked')
        with self.assertRaises(ValueError): self.begin(key)

    def test_wrong_hash_unsaved_and_draft_cannot_confirm(self):
        self.policy('qr_auto')
        self.prepare('comment')
        key = self.prepare('qr_submit')
        self.begin(key, qr_bug_comments={'BUG-test': ''})
        for bad in ({'hash': 'wrong', 'saved': True, 'submitted': True}, {'hash': self.state['operations'][key]['hash'], 'saved': False, 'submitted': True}, {'hash': self.state['operations'][key]['hash'], 'saved': True, 'submitted': False}):
            self.event('reconcile', key=key, matches=[dict(id='x', url='https://example.invalid/x', **bad)])
            self.assertEqual(self.state['operations'][key]['status'], 'blocked')

    def test_revision_context_and_authority_reference(self):
        self.policy()
        key = self.prepare('comment')
        with self.assertRaises(ValueError): self.event('begin', key=key)
        with self.assertRaises(ValueError): j.update(self.state, {'revision': 0, 'action': 'begin', 'key': key, 'observation': 'test'})
        self.assertEqual(self.state['context'], self.context)

    def test_atomic_save_failure_lock_and_no_reinitialize(self):
        path = self.root / 'state.json'
        j.transact(path, context=self.context)
        original = path.read_bytes()
        with self.assertRaises(ValueError): j.transact(path, context=self.context)
        with mock.patch.object(j.os, 'replace', side_effect=OSError('simulated failure')):
            with self.assertRaises(OSError): j.transact(path, event={'action': 'policy', 'revision': 0, 'bug': 'BUG-test', 'route': 'ebug', 'observation': 'test'})
        self.assertEqual(path.read_bytes(), original)
        lock = path.with_suffix('.json.lock')
        lock.write_text('another writer')
        with self.assertRaises(FileExistsError): j.transact(path, context=self.context)
        self.assertEqual(lock.read_text(), 'another writer')

    def test_update_draft_must_reuse_identity(self):
        self.policy()
        key = self.prepare('qr_save', 'version one')
        self.begin(key, qr_bug_comments={'BUG-test': ''})
        self.confirm(key)

        self.prepare('qr_save', 'version two')
        self.begin(key, qr_bug_comments={'BUG-test': ''})
        self.event('reconcile', key=key, matches=[{'id': 'different-QR', 'url': 'https://example.invalid/qr', 'hash': self.state['operations'][key]['hash'], 'saved': True}])
        self.assertEqual(self.state['operations'][key]['status'], 'blocked')
        self.confirm(key)

    def test_later_publication_invalidates_old_audit(self):
        self.policy()
        key = self.prepare('comment')
        self.begin(key)
        self.confirm(key)
        self.event('audit', bug='BUG-test', comments=[{'id': 'remote-1', 'hash': self.state['operations'][key]['hash']}])
        self.assertEqual(self.state['audits']['BUG-test']['status'], 'confirmed')
        self.prepare('qr_save', 'new draft')
        self.assertEqual(self.state['audits'], {})

    def test_pending_evidence_blocks_comment(self):
        self.policy()
        file = self.root / 'evidence.html'
        file.write_bytes(b'evidence')
        self.event('prepare', kind='upload', bug='BUG-test', file=str(file), before=[])
        key = self.prepare('comment')
        with self.assertRaises(ValueError): self.begin(key)


    def test_confirmed_duplicate_absence_cannot_reset(self):
        self.policy()
        key = self.prepare('comment')
        self.begin(key)
        self.confirm(key)
        self.event('reconcile', key=key, matches=[{'id': 'remote-1'}, {'id': 'duplicate'}])
        self.event('reconcile', key=key, matches=[], absence_confirmed=True, absence_basis='single empty list')
        self.assertEqual(self.state['operations'][key]['status'], 'blocked')
        with self.assertRaises(ValueError): self.prepare('comment')
        with self.assertRaises(ValueError): self.begin(key)

    def test_v115_history_preserves_success(self):
        self.policy()
        key = self.prepare('comment')
        self.begin(key)
        self.confirm(key)
        self.state['operations'][key].pop('confirmed_id', None)
        self.state['operations'][key]['status'] = 'blocked'
        self.state['operations'][key]['remote'] = [{'id': 'remote-1'}, {'id': 'duplicate'}]
        self.event('reconcile', key=key, matches=[], absence_confirmed=True, absence_basis='test')
        self.assertEqual(self.state['operations'][key]['status'], 'blocked')

    def test_confirmed_identity_cannot_change(self):
        self.policy()
        key = self.prepare('comment')
        self.begin(key)
        self.confirm(key)
        self.event('reconcile', key=key, matches=[{'id': 'replacement', 'url': 'https://example.invalid/2', 'hash': self.state['operations'][key]['hash'], 'saved': True}])
        self.assertEqual(self.state['operations'][key]['status'], 'blocked')
        self.event('audit', bug='BUG-test', comments=[{'id': 'replacement', 'hash': self.state['operations'][key]['hash']}])
        self.assertEqual(self.state['audits']['BUG-test']['status'], 'blocked')

    def test_unknown_draft_blocks_submit(self):
        self.policy()
        comment = self.prepare('comment')
        self.begin(comment)
        self.confirm(comment)
        draft = self.prepare('qr_save')
        self.begin(draft, qr_bug_comments={'BUG-test': ''})
        submit = self.prepare('qr_submit')
        with self.assertRaises(ValueError): self.begin(submit, qr_bug_comments={'BUG-test': ''})

    def test_submission_requires_same_saved_qr(self):
        self.policy()
        comment = self.prepare('comment')
        self.begin(comment)
        self.confirm(comment)
        draft = self.prepare('qr_save')
        self.begin(draft, qr_bug_comments={'BUG-test': ''})
        self.confirm(draft)
        submit = self.prepare('qr_submit')
        self.begin(submit, qr_bug_comments={'BUG-test': ''})
        self.event('reconcile', key=submit, matches=[{'id': 'another-QR', 'url': 'https://example.invalid/other', 'hash': self.state['operations'][submit]['hash'], 'saved': True, 'submitted': True}])
        self.assertEqual(self.state['operations'][submit]['status'], 'blocked')
        self.confirm(submit, submitted=True)
        with self.assertRaises(ValueError): self.prepare('qr_save', 'new draft')

    def test_automatic_route_stops_remote_draft_save(self):
        self.policy('qr_auto')
        key = self.prepare('qr_save')
        with self.assertRaises(ValueError): self.begin(key, qr_bug_comments={'BUG-test': ''})

    def test_route_frozen_after_draft_or_adopted_comment(self):
        self.policy()
        key = self.prepare('qr_save')
        self.begin(key, qr_bug_comments={'BUG-test': ''})
        with self.assertRaises(ValueError): self.policy('qr_auto')


    def test_boolean_float_and_negative_revisions_rejected(self):
        for revision in (False, True, 0.0, -1, '0', None):
            with self.subTest(revision=revision):
                with self.assertRaises(ValueError):
                    j.update(self.state, {'action': 'policy', 'revision': revision, 'observation': 'synthetic', 'bug': 'BUG-test', 'route': 'ebug'})
        self.assertEqual(self.state['revision'], 0)

    def test_invalid_keys_and_paths_are_validation_errors(self):
        for key in ([], {}, None, 1, '', 'missing'):
            with self.subTest(key=key):
                with self.assertRaises(ValueError): self.event('begin', key=key)
                with self.assertRaises(ValueError): self.event('reconcile', key=key, matches=[])
        for file in (None, [], 5, ''):
            with self.assertRaises(ValueError): self.event('prepare', kind='upload', bug='BUG-test', file=file, before=[])

    def test_invalid_state_header_and_show_are_rejected(self):
        for bad in ([], None, {'schema': True}, dict(self.state, revision=False), dict(self.state, history=None)):
            with self.assertRaises(ValueError): j.summary(bad)

    def test_unused_key_cannot_break_other_event_history(self):
        self.event('policy', bug='BUG-test', route='ebug', key=[])
        self.assertEqual(self.state['revision'], 1)
        self.assertNotIn('operation_status', self.state['history'][-1])

    def test_cli_invalid_event_preserves_state_without_traceback(self):
        state = self.root / 'state.json'
        event = self.root / 'event.json'
        j.transact(state, context=self.context)
        original = state.read_bytes()
        event.write_text(json.dumps({'action': 'begin', 'revision': 0, 'observation': 'synthetic', 'key': []}), encoding='utf-8')
        process = subprocess.run([sys.executable, '-B', str(Path(j.__file__)), 'apply', str(state), str(event)], capture_output=True, text=True, encoding='utf-8')
        self.assertEqual(process.returncode, 1)
        self.assertIn('Operation key', process.stderr)
        self.assertNotIn('Traceback', process.stderr)
        self.assertEqual(state.read_bytes(), original)
        self.assertFalse(state.with_suffix('.json.lock').exists())

    def test_stale_submission_after_draft_update_is_rejected(self):
        self.policy()
        comment = self.prepare('comment')
        self.begin(comment)
        self.confirm(comment)
        draft = self.prepare('qr_save', 'version one')
        self.begin(draft, qr_bug_comments={'BUG-test': ''})
        self.confirm(draft)
        submit = self.prepare('qr_submit', 'version one')
        self.prepare('qr_save', 'version two')
        self.begin(draft, qr_bug_comments={'BUG-test': ''})
        self.confirm(draft)
        with self.assertRaises(ValueError): self.begin(submit, qr_bug_comments={'BUG-test': ''})
        self.prepare('qr_submit', 'version two')
        self.begin(submit, qr_bug_comments={'BUG-test': ''})
        self.confirm(submit, submitted=True)

    def test_recovered_submission_pins_draft_even_without_begin(self):
        self.policy()
        draft = self.prepare('qr_save', 'same fields')
        self.begin(draft, qr_bug_comments={'BUG-test': ''})
        self.confirm(draft)
        submit = self.prepare('qr_submit', 'same fields')
        self.event('reconcile', key=submit, matches=[{'id': 'other-QR', 'url': 'https://example.invalid/other', 'hash': self.state['operations'][submit]['hash'], 'saved': True, 'submitted': True}])
        self.assertEqual(self.state['operations'][submit]['status'], 'blocked')
        self.assertIsNone(j.known_id(self.state, submit))
        self.confirm(submit, submitted=True)
        self.assertEqual(self.state['operations'][submit]['status'], 'confirmed')

    def test_recovered_submission_cannot_skip_unknown_draft(self):
        self.policy()
        draft = self.prepare('qr_save', 'same fields')
        self.begin(draft, qr_bug_comments={'BUG-test': ''})
        submit = self.prepare('qr_submit', 'same fields')
        self.confirm(submit, submitted=True)
        self.assertEqual(self.state['operations'][submit]['status'], 'blocked')
        self.assertIsNone(j.known_id(self.state, submit))

    def test_recovered_stale_submission_is_blocked_durably(self):
        self.policy()
        draft = self.prepare('qr_save', 'new fields')
        self.begin(draft, qr_bug_comments={'BUG-test': ''})
        self.confirm(draft)
        submit = self.prepare('qr_submit', 'old fields')
        self.confirm(submit, submitted=True)
        self.assertEqual(self.state['operations'][submit]['status'], 'blocked')
        self.assertIn('latest saved QR content', self.state['operations'][submit]['problem'])

    def test_disagreement_is_durable_and_clears_old_audit(self):
        self.policy()
        key = self.prepare('comment')
        self.begin(key)
        self.confirm(key)
        self.event('audit', bug='BUG-test', comments=[{'id': 'remote-1', 'hash': self.state['operations'][key]['hash']}])
        path = self.root / 'state.json'
        j.atomic_write(path, self.state)
        event = {'revision': self.state['revision'], 'action': 'reconcile', 'observation': 'synthetic changed remote text', 'key': key, 'matches': [{'id': 'remote-1', 'url': 'https://example.invalid/1', 'hash': 'changed', 'saved': True}]}
        j.transact(path, event=event)
        self.state = json.loads(path.read_text(encoding='utf-8'))
        self.assertEqual(self.state['operations'][key]['status'], 'blocked')
        self.assertEqual(self.state['audits'], {})
        self.assertIn('differs', j.summary(self.state))
        self.assertEqual(j.known_id(self.state, key), 'remote-1')
        with self.assertRaises(ValueError): self.begin(key)

    def test_failed_readback_does_not_create_success_history(self):
        self.policy()
        key = self.prepare('comment')
        self.begin(key)
        self.event('reconcile', key=key, matches=[{'id': 'wrong-content', 'url': 'https://example.invalid/1', 'hash': 'wrong', 'saved': True}])
        self.assertIsNone(j.known_id(self.state, key))
        self.state = json.loads(json.dumps(self.state))
        self.assertIsNone(j.known_id(self.state, key))
        self.assertEqual(self.state['history'][-1]['operation_status'], 'blocked')

    def test_successful_object_disappearance_blocks_durably(self):
        self.policy()
        key = self.prepare('comment')
        self.begin(key)
        self.confirm(key)
        self.event('audit', bug='BUG-test', comments=[{'id': 'remote-1', 'hash': self.state['operations'][key]['hash']}])
        self.event('reconcile', key=key, matches=[])
        self.assertEqual(self.state['operations'][key]['status'], 'blocked')
        self.assertEqual(self.state['audits'], {})
        self.assertEqual(j.known_id(self.state, key), 'remote-1')
        self.confirm(key)
        self.assertEqual(self.state['operations'][key]['status'], 'confirmed')
        self.assertNotIn('problem', self.state['operations'][key])


if __name__ == '__main__':
    unittest.main()
