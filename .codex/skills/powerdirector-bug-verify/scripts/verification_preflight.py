"""Read-only batch preflight and bounded retrieval recovery; never clicks/writes eCL."""
import json
import hashlib
import re
from pathlib import Path
import sys
import execution_gate


def ux_old_preflight(data):
    """One scoped choice before old-version execution; never changes authority/results."""
    if not isinstance(data.get('bugs'), list) or not data.get('tr') or not data.get('build'):
        raise ValueError('Actual batch bugs, TR and target build required')
    codes = [b.get('bug') for b in data['bugs']]
    if not all(isinstance(c, str) and c.strip() for c in codes) or len(codes) != len(set(codes)):
        raise ValueError('Unique explicit Bug Codes required')
    choice, approved, pending, keep = [], [], [], []
    for bug in data['bugs']:
        title = str(bug.get('title', '')) + ' ' + str(bug.get('short_description', ''))
        tags = bug.get('tags', [])
        is_ux = bool(re.search(r'\[UX\]', title, re.I)) or isinstance(tags, list) and any(str(t).upper() in ('UX', '[UX]') for t in tags)
        if not is_ux or bug.get('old', {}).get('status') in ('reproduced', 'not_reproduced'):
            continue
        code = bug['bug']
        if execution_gate.authorized({**data, 'authorizations': data.get('authorizations', [])}, 'skip_old', [code]):
            approved.append(code)
            continue
        previous = [h for h in data.get('ux_old_prompt_history', []) if isinstance(h,dict) and isinstance(h.get('source_ref'),str) and h['source_ref'].strip() and h.get('tr') == data['tr']
                    and h.get('build') == data['build'] and code in h.get('bugs', []) and h.get('status') in ('pending', 'keep_old')]
        if previous:
            (pending if previous[-1]['status'] == 'pending' else keep).append(code)
        else:
            choice.append(code)
    return {'mode': 'ux_old_batch_choice', 'ask_once_for': choice, 'already_authorized': approved,
            'pending_existing_question': pending, 'keep_old': keep,
            'question': (f"本批有 {len(choice)} 筆 [UX] 案件：" + ', '.join(choice) +
                '。是否略過這些案件的舊版重現，僅依原單步驟與 Expected 驗證新版？報告將明示舊版未驗證，不宣稱完成修復前後對照。' if choice else None),
            'choices': ['僅驗新版，略過明列案件的舊版重現', '保留舊版重現', '指定部分案件略過'] if choice else [],
            'pause_only': choice + pending, 'continue_independent_work': True, 'remote_actions': [],
            'note': '[UX] is a prompt trigger, not authority. Review each fix/risk first; stateful/project/Undo workflows may benefit from old comparison. Prompt history suppresses repeated questions but cannot grant skip_old.'}


def download_inventory(observation):
    """Snapshot only the explicitly supplied download folder and exact report stem.

    Local existence is not evidence of a fresh click, URL provenance or rendering.
    Call before and after a UI attempt and feed the first `files` into `before`.
    """
    directory = Path(observation['directory'])
    stem, bug = observation['report_stem'], observation['bug']
    if not directory.is_absolute() or not directory.is_dir():
        raise ValueError('Explicit absolute existing download directory required')
    if not isinstance(stem, str) or not stem or any(c in stem for c in '/\\*?[]') or not isinstance(bug, str) or not bug or bug not in stem:
        raise ValueError('Exact report stem containing Bug Code required')
    before = observation.get('before')
    if before is not None and (not isinstance(before, list) or not all(isinstance(x, dict) and isinstance(x.get('path'), str) for x in before)):
        raise ValueError('before must contain the prior inventory files')
    previous = {x['path']: x for x in before or []}
    files = []
    for path in sorted(directory.iterdir()):
        # Chrome duplicate suffix is optional; do not accept arbitrary same-prefix reports.
        import re
        if not re.fullmatch(re.escape(stem) + r'(?: \(\d+\))?\.html', path.name) or path.is_symlink() or not path.is_file():
            continue
        raw, stat = path.read_bytes(), path.stat()
        item = {'path': str(path), 'bytes': len(raw), 'sha256': hashlib.sha256(raw).hexdigest(),
                'mtime_ns': stat.st_mtime_ns, 'bug_code_present': bug in raw.decode('utf-8-sig', errors='replace')}
        old = previous.get(str(path))
        item['new_or_changed'] = None if before is None else old is None or any(old.get(k) != item[k] for k in ('bytes', 'sha256', 'mtime_ns'))
        files.append(item)
    fresh = None if before is None else sum(x['new_or_changed'] is True for x in files)
    return {'mode': 'local_download_inventory', 'files': files, 'new_or_changed_count': fresh,
            'freshness': 'baseline_required' if before is None else 'observed_file_change' if fresh else 'no_file_change',
            'next_action': 'inspect_fresh_candidate_identity_and_content' if fresh else 'check_observed_attachment_tabs_and_retained_bytes',
            'limitation': 'No file change does not identify browser/server root cause. Existing bytes do not prove a fresh download or formal URL; verify UI separately.',
            'remote_actions': []}


def retrieval_next(observation):
    """Choose from observed outcomes; a timeout alone is not failure or permission."""
    if observation.get('policy_denied'):
        return {'action': 'stop_blocked_surface', 'continue_other_bugs': True,
                'reason': 'Respect policy denial; do not route around it. Inspect already retrieved static bytes only if permitted.'}
    candidates = observation.get('candidates', [])
    if not isinstance(candidates, list):
        raise ValueError('candidates must be an array of observed UI/local-file results')
    good = [c for c in candidates if isinstance(c, dict) and c.get('identity_checked') is True
            and c.get('bytes_checked') is True and c.get('content_checked') is True
            and c.get('mode') in ('download', 'new_tab', 'same_tab')]
    if len(candidates) > 1:
        identities = {(c.get('attachment_id'), c.get('url'), c.get('sha256')) for c in good}
        if len(good) == len(candidates) and len(identities) == 1 and all(all(isinstance(v, str) and v for v in identity) for identity in identities):
            return {'action': 'reconcile_existing_attachment', 'continue_other_bugs': True,
                    'reason': 'Multiple retained copies are the same observed attachment ID/URL/bytes, not duplicate remote publications.'}
        return {'action': 'disambiguate_read_only', 'continue_other_bugs': True, 'reason': 'Never select an ambiguous candidate by filename or one success flag alone.'}
    if len(good) == 1:
        return {'action': 'reconcile_existing_attachment', 'continue_other_bugs': True,
                'reason': 'Actual retained bytes and content checked; stop waiting for a missing download event.'}
    if any(isinstance(c, dict) and c.get('bytes_retained') is True and c.get('baseline_missing') is True for c in candidates):
        return {'action': 'record_missing_baseline_and_continue', 'continue_other_bugs': True, 'reason': 'Retrieved bytes retained; do not repeat download or invent an upload-original hash.'}
    if observation.get('authentication_error'):
        return {'action': 'use_existing_authorized_browser_session_read_only' if observation.get('known_authorized_session') else 'record_auth_blocker',
                'continue_other_bugs': True, 'reason': 'Keep saved attachment ID; do not re-upload, weaken security or assume root cause.'}
    if any(isinstance(c, dict) and c.get('content_checked') for c in candidates):
        return {'action': 'retain_actual_bytes_if_supported', 'continue_other_bugs': True,
                'reason': 'Preview works; byte verification still pending. Do not label it a failed attachment.'}
    passes = observation.get('readback_passes', 0)
    if type(passes) is not int or passes < 0:
        raise ValueError('readback_passes must be a nonnegative integer')
    return {'action': 'one_bounded_readback' if passes < 2 else 'record_unresolved_and_continue',
            'continue_other_bugs': True, 'reason': 'Check new tabs, actual Downloads candidates and saved attachment row before considering a retry.'}


def completion(state):
    bugs = state['context']['bugs']
    target = state['context'].get('completion_target', 'draft')
    import publication_gate as pg
    local_auto = target == 'draft' and all(state.get('policies', {}).get(code, {}).get('route') == 'qr_auto' for code in bugs)
    if pg.strict(state['context']) and local_auto:
        import publish_state as journal
        gaps = []
        try:
            journal.validate_state(state)
            draft = state['operations'].get('qr_save:' + state['context']['tr'], {})
            if draft.get('status') != 'ready' or draft.get('attempts') != 0 or draft.get('confirmed_id'):
                gaps.append('Automatic-comment route requires an untouched, checked local QR draft')
            else:
                journal.result_binding(state['context'], 'qr_save', None, draft['payload']['content'], draft['payload']['result_binding'])
                journal.check_comment_alignment(state, draft)
            for code in bugs:
                comment = state['operations'].get('comment:' + code, {})
                if comment.get('status') != 'ready' or comment.get('attempts') != 0 or comment.get('confirmed_id'):
                    gaps.append(code + ': automatic comment must stay a local prepared draft')
                    continue
                journal.result_binding(state['context'], 'comment', code, comment['payload']['content'], comment['payload']['result_binding'])
                pg.report_receipts(state, comment, code)
            for key, op in state['operations'].items():
                if op.get('status') in ('unknown', 'blocked') or op.get('kind') == 'qr_submit' and op.get('attempts'):
                    gaps.append(key + ': reconcile current operation; local draft is insufficient')
        except (ValueError, OSError, KeyError, TypeError) as error:
            gaps.append('local draft binding invalid: ' + str(error))
        return {'complete': not gaps, 'target': target, 'mode': 'local_draft_only', 'remote_publication_complete': False,
                'gaps': gaps, 'pending_remote': ['automatic verification comments and QR were not saved/submitted'],
                'next_action': 'deliver checked local drafts; do not ask for QR submission just to complete an unrequested remote action'}
    kind = 'qr_submit' if target == 'submitted' else 'qr_save'
    qr = state.get('operations', {}).get(kind + ':' + state['context']['tr'], {})
    gaps = [code + ': final readback missing/blocked' for code in bugs if state.get('audits', {}).get(code, {}).get('status') != 'confirmed']
    if qr.get('status') != 'confirmed':
        gaps.append(kind + ': not confirmed')
    gaps += [key + ': ' + op['status'] for key, op in state.get('operations', {}).items() if op['status'] in ('unknown', 'blocked')]
    if pg.strict(state['context']):
        import publish_state as journal
        try:
            journal.validate_state(state)
        except (ValueError, OSError, KeyError, TypeError) as error:
            gaps.append('invalid current journal: ' + str(error))
        for code in bugs:
            expected = state.get('operations', {}).get('comment:' + code, {})
            recorded = state.get('audits', {}).get(code, {})
            if not expected:
                gaps.append(code + ': planned verification comment not prepared')
                continue
            try:
                journal.result_binding(state['context'], 'comment', code, expected['payload']['content'], expected['payload']['result_binding'])
                gaps += [code + ': ' + message for message in pg.final_audit(state, {'bug': code, **recorded}, expected)]
            except (ValueError, OSError, KeyError, TypeError) as error:
                gaps.append(code + ': current artifacts/binding invalid: ' + str(error))
    return {'complete': not gaps, 'target': target, 'gaps': gaps,
            'limitation': 'Recorded facts only; does not prove unobserved UI or authorize external actions.'}


def main():
    action = sys.argv[1]
    data = json.loads(Path(sys.argv[2]).read_text(encoding='utf-8-sig'))
    if action == 'existing':
        import existing_readback
        output = existing_readback.audit(data)
    elif action == 'retrieval':
        output = retrieval_next(data)
    elif action == 'inventory':
        output = download_inventory(data)
    elif action == 'ux-old':
        output = ux_old_preflight(data)
    elif action == 'budget':
        output = execution_gate.budget(data['result'], data['bug'], data['observed_at'], data.get('next_case_seconds'))
    elif action == 'completion':
        output = completion(data)
    elif action == 'plan':
        state = json.loads(Path(sys.argv[3]).read_text(encoding='utf-8-sig')) if len(sys.argv) > 3 else None
        output = execution_gate.plan(data, state)
    else:
        raise ValueError('Use plan/ux-old/retrieval/inventory/budget/completion/existing; stdout only, inputs never overwritten')
    print(json.dumps(output, ensure_ascii=False, indent=2))


if __name__ == '__main__':
    try:
        main()
    except (ValueError, OSError, KeyError, TypeError, IndexError) as error:
        print('Preflight incomplete: ' + str(error), file=sys.stderr)
        raise SystemExit(1)
