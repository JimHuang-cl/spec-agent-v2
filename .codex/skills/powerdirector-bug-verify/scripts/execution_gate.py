"""Recorded execution prerequisites and scoped authority. Never operates PDR/eCL."""
import hashlib
from pathlib import Path
from datetime import datetime


def media_refs(bug):
    assets = bug['evidence_review']['assets']
    required = set()
    observations = bug['checkpoints'] + bug['execution']['risk_plan']['items']
    for point in observations:
        mode = point.get('evidence_requirement')
        require(mode in ('static', 'motion', 'audio'), bug['bug'] + ': classify static/motion/audio evidence requirement')
        if point.get('status') not in ('passed', 'failed', 'PASS', 'FAIL') or mode == 'static':
            continue
        references = point.get('evidence', point.get('evidence_refs', []))
        matches = []
        for ref in references:
            asset = assets.get(ref, {})
            path = Path(asset.get('path', ''))
            if not path.is_file():
                continue
            with path.open('rb') as stream:
                header = stream.read(16)
            video = header[4:8] == b'ftyp' or header[:4] == b'\x1aE\xdf\xa3' or (header[:4] == b'RIFF' and header[8:12] == b'AVI ')
            audio = header[:4] == b'fLaC' or header[:3] == b'ID3' or (header[:4] == b'RIFF' and header[8:12] == b'WAVE')
            if video or mode == 'audio' and audio:
                matches.append(ref)
        require(matches, bug['bug'] + ': static images/logs cannot certify required ' + mode + ' observation')
        required.update(matches)
    return required


def require(ok, message):
    if not ok:
        raise ValueError('Execution gate: ' + message)


def text(value):
    return isinstance(value, str) and bool(value.strip())


def refs(value):
    return isinstance(value, list) and bool(value) and all(text(v) for v in value)


def stamp(value):
    require(text(value), 'timestamp required')
    result = datetime.fromisoformat(value)
    require(result.tzinfo is not None, 'timestamp needs timezone')
    return result


def authorities(data):
    ledger = data.get('authorizations')
    require(isinstance(ledger, list), 'authorizations ledger required; empty means no external authority')
    seen = set()
    for row in ledger:
        require(isinstance(row, dict) and text(row.get('source_ref')) and row['source_ref'] not in seen,
                'unique trusted-message authority source required')
        seen.add(row['source_ref'])
        require(row.get('status') in ('approved', 'revoked') and refs(row.get('actions')) and refs(row.get('bugs'))
                and refs(row.get('builds')) and refs(row.get('trs')) and text(row.get('review_ref')), 'record authority scope and actual trusted-message review')
        if 'extend_budget' in row['actions']:
            require(type(row.get('extension_limit_seconds')) is int and row['extension_limit_seconds'] > 1800, 'Extra budget authority must record its explicit cumulative limit')
    return ledger


def authorized(data, action, bugs, references=None):
    ledger = authorities(data)
    for bug in bugs:
        matching = [r for r in ledger if r['status'] == 'approved' and action in r['actions']
                    and bug in r['bugs'] and data['build'] in r['builds'] and data['tr'] in r['trs']
                    and (references is None or r['source_ref'] in references)]
        if not matching:
            return False
    return True


def require_authority(data, action, bugs, references):
    require(refs(references) and authorized(data, action, bugs, references),
            'missing/revoked/out-of-scope trusted authority: ' + action + ' / ' + ', '.join(bugs))


def validate(data, offline_materials=None):
    authorities(data)
    for bug in data['bugs']:
        code = bug['bug']
        require(text(bug.get('problem')), code + ': source-backed plain-language original problem required')
        execution = bug.get('execution')
        require(isinstance(execution, dict), code + ': execution record required')
        require(not execution.get('active_extension_start'), code + ': close/preserve active extension segment before final projection')
        for key in ('original_source_refs', 'fix_source_refs', 'environment_refs', 'materials_review_refs', 'anomaly_review_refs'):
            require(refs(execution.get(key)), code + ': missing ' + key)
        env = execution.get('environment', {})
        require(isinstance(env, dict) and env.get('build') == data['build'] and
                all(text(env.get(k)) for k in ('sr', 'edition', 'language', 'os')),
                code + ': observed environment identity required')
        # Authoritative full version is About/UI evidence, not executable filename.
        require(execution.get('version_basis') == 'observed_ui', code + ': observe actual running version')
        copies = execution.get('project_copies')
        require(isinstance(copies, dict), code + ': project copy identities required')
        paths = []
        roles = ('source', 'new') + (('old',) if bug['old']['status'] in ('reproduced', 'not_reproduced') else ())
        if copies.get('not_applicable') is True:
            require(text(copies.get('reason')) and refs(copies.get('source_refs')), code + ': explain why this workflow needs no project file')
            roles = ()
        for role in roles:
            row = copies.get(role, {})
            require(isinstance(row, dict) and text(row.get('path')), code + ': missing project copy ' + role)
            path = Path(row['path'])
            if offline_materials is not None:
                path = offline_materials.resolve(code, role, row)
            require(path.is_absolute() and path.is_file(), code + ': missing project copy file ' + role)
            require(hashlib.sha256(path.read_bytes()).hexdigest() == row.get('sha256'), code + ': project baseline changed ' + role)
            require(all(not path.samefile(p) for p in paths), code + ': never share/overwrite original or old/new project copies')
            paths.append(path)
        timeline = execution.get('timeline')
        require(isinstance(timeline, list), code + ': execution timeline required')
        previous_end = None
        old_end, new_start, extension_start = None, None, None
        extension_seconds = 0
        extension_microseconds = 0
        current_started = False
        for segment in timeline:
            require(isinstance(segment, dict) and segment.get('phase') in ('old', 'new', 'extension')
                    and refs(segment.get('evidence_refs')), code + ': invalid execution segment')
            start, end = stamp(segment.get('start')), stamp(segment.get('end'))
            require(end >= start and (previous_end is None or start >= previous_end), code + ': overlapping/reordered execution')
            previous_end = end
            phase = segment['phase']
            require(segment.get('build') == (bug['old'].get('build') if phase == 'old' else data['build']), code + ': segment version mismatch')
            if phase == 'old':
                require(bug['old']['status'] in ('reproduced', 'not_reproduced'), code + ': old timeline conflicts with unexecuted old status')
                require(not current_started, code + ': old verification must precede all new-build activity')
                old_end = end
            elif phase == 'new':
                current_started = True
                new_start = new_start or start
            else:
                current_started = True
                extension_start = extension_start or start
                elapsed = end - start
                extension_microseconds += (elapsed.days*86400 + elapsed.seconds)*1000000 + elapsed.microseconds
                extension_seconds = (extension_microseconds + 999999)//1000000
        if new_start is not None:
            require(bug['attempts'] > 0, code + ': executed original segment conflicts with zero attempts')
        if bug['attempts']:
            require(new_start is not None, code + ': executed original needs new-build segment')
        if bug['old']['status'] in ('reproduced', 'not_reproduced'):
            require(old_end is not None, code + ': observed old-build segment required')
        if new_start is not None and bug['old']['status'] != 'reproduced':
            require_authority(data, 'skip_old', [code], bug['old'].get('exception_authorization_refs'))
        if old_end is not None and new_start is not None:
            require(old_end <= new_start, code + ': old/new order mismatch')
        require(extension_seconds == bug['extension_seconds'], code + ': cumulative extension time must equal recorded segments')
        if extension_seconds > 1800:
            require_authority(data, 'extend_budget', [code], bug.get('extension_budget_authorization_refs'))
            limits = [a['extension_limit_seconds'] for a in authorities(data) if a['status'] == 'approved' and 'extend_budget' in a['actions'] and code in a['bugs'] and data['build'] in a['builds'] and data['tr'] in a['trs'] and a['source_ref'] in bug['extension_budget_authorization_refs']]
            require(extension_seconds <= max(limits), code + ': observed extension exceeds explicitly authorized budget')
        plan = execution.get('risk_plan')
        require(isinstance(plan, dict) and refs(plan.get('basis_refs')) and text(plan.get('reason'))
                and isinstance(plan.get('items'), list), code + ': risk-based extension decision required')
        items = plan['items']
        seen = set()
        for item in items:
            require(isinstance(item, dict) and text(item.get('id')) and item['id'] not in seen
                    and all(text(item.get(k)) for k in ('risk', 'change', 'invariant', 'method')),
                    code + ': risk case needs purpose/change/invariant/method')
            seen.add(item['id'])
            require(item.get('status') in ('PASS', 'FAIL', 'INCOMPLETE', 'NOT RUN'), code + ': invalid risk case status')
            require(refs(item.get('evidence_refs')) if item['status'] in ('PASS', 'FAIL') else text(item.get('gap')),
                    code + ': executed risk case needs evidence; unfinished needs explicit gap')
        if bug['extension_status'] == 'PASS':
            require(items and all(i['status'] == 'PASS' for i in items), code + ': extension PASS cannot hide planned gaps')
        if bug['extension_status'] == 'FAIL':
            require(any(i['status'] == 'FAIL' for i in items), code + ': extension FAIL requires a failed planned observation')
        if bug['extension_status'] == 'NOT RUN':
            require(all(i['status'] == 'NOT RUN' for i in items) and extension_seconds == 0, code + ': NOT RUN conflicts with extension activity')
        anomalies = execution.get('anomalies')
        require(isinstance(anomalies, list), code + ': record anomaly review; empty only after actual review')
        if bug['extension_status'] == 'FAIL':
            require(anomalies, code + ': classify and preserve extension failure')
        anomaly_ids = set()
        for anomaly in anomalies:
            require(isinstance(anomaly, dict) and text(anomaly.get('id')) and anomaly['id'] not in anomaly_ids, code + ': unique temporary anomaly ID required')
            anomaly_ids.add(anomaly['id'])
            require(isinstance(anomaly, dict) and refs(anomaly.get('evidence_refs')) and
                    anomaly.get('classification') in ('related', 'relation_unknown', 'unrelated', 'blocking')
                    and text(anomaly.get('impact')) and text(anomaly.get('next_action')),
                    code + ': anomaly classification/impact/evidence/next action required')
            search = anomaly.get('known_search', {})
            require(isinstance(search, dict) and search.get('status') in ('completed', 'blocked')
                    and refs(search.get('source_refs')) and text(search.get('scope')),
                    code + ': record actual known-bug search or its blocker; no assumed absence')
        media_refs(bug)
    publication = data['publication']
    require(publication.get('result_origin') in ('current_run', 'historical_reuse'), 'Declare current-run verification vs historical result reuse')
    if publication['observed_build'] != publication['target_build']:
        require_authority(data, 'alternate_build', [b['bug'] for b in data['bugs']], publication.get('authorization_refs'))
    if publication['result_origin'] == 'historical_reuse':
        require_authority(data, 'reuse_results', [b['bug'] for b in data['bugs']], publication.get('authorization_refs'))


def budget(data, bug_code, observed_at, next_case_seconds=None):
    bug = next(b for b in data['bugs'] if b['bug'] == bug_code)
    used = bug.get('extension_seconds', 0)
    require(type(used) is int and used >= 0, 'cumulative elapsed seconds required')
    start = bug.get('execution', {}).get('active_extension_start')
    if start:
        elapsed = (stamp(observed_at) - stamp(start)).total_seconds()
        require(elapsed >= 0, 'active timer cannot be in the future')
        delta = stamp(observed_at) - stamp(start)
        micros = (delta.days*86400 + delta.seconds)*1000000 + delta.microseconds
        used += (micros + 999999)//1000000
    limits = [1800]
    for row in authorities(data):
        if row['status'] == 'approved' and 'extend_budget' in row['actions'] and bug_code in row['bugs'] and data['build'] in row['builds'] and data['tr'] in row['trs'] and row['source_ref'] in bug.get('extension_budget_authorization_refs', []):
            limits.append(row['extension_limit_seconds'])
    limit = max(limits)
    if next_case_seconds is not None:
        require(type(next_case_seconds) is int and next_case_seconds >= 0, 'next-case estimate must be nonnegative observed/planned seconds')
    action = 'continue_authorized_extension' if used < limit else 'stop_extension_and_continue_other_bugs'
    if next_case_seconds is not None and used < limit and next_case_seconds > limit-used:
        action = 'defer_case_and_continue_other_work'
    return {'bug': bug_code, 'used_seconds': used, 'limit_seconds': limit, 'remaining_seconds': max(0, limit-used),
            'action': action,
            'needs_confirmation': False, 'note': 'A new time allowance needs explicit scope; do not keep testing while waiting.'}


def plan(data, state=None):
    """Aggregate blockers, keep independent work runnable, never infer authority."""
    import copy
    import publication_gate
    require(publication_gate.strict(data), 'New-run plan requires publication-v3; historical snapshots use existing mode')
    import verification_result as vr
    results, questions, ready = [], {}, []
    batch_gaps = []
    codes = [b.get('bug') for b in data.get('bugs', []) if isinstance(b, dict)]
    if len(codes) != len(set(codes)):
        batch_gaps.append('Duplicate batch Bug Codes; resolve scope before publication')
    if state is not None:
        try:
            import publish_state
            publish_state.validate_state(state)
            require(all(state['context'][k] == data[k] for k in ('run_id', 'tr', 'build')) and set(state['context']['bugs']) == set(codes), 'journal belongs to another batch')
        except (ValueError, OSError, KeyError, TypeError) as error:
            batch_gaps.append('publication journal: ' + str(error))
            state = None
    for bug in data.get('bugs', []):
        code = bug.get('bug', '<missing>')
        sample = copy.deepcopy(data)
        sample['bugs'] = [bug]
        gaps = []
        def core():
            plain = copy.deepcopy(sample)
            plain.pop('publication_policy', None)
            plain.pop('evidence_policy', None)
            vr.validate(plain)
        import evidence_review
        import publication_gate
        checks = [('result_structure', core), ('native_review', lambda: evidence_review.validate_review(sample)),
                  ('execution', lambda: validate(sample)), ('report', lambda: publication_gate.validate_result(sample)),
                  ('rendered_report', lambda: publication_gate.display_review(bug.get('html_report', {})))]
        for label, check in checks:
            try:
                check()
            except (ValueError, OSError, KeyError, TypeError) as error:
                gaps.append(label + ': ' + str(error))
        if state:
            for key, op in state.get('operations', {}).items():
                if op.get('bug') in (None, code) and op.get('status') in ('unknown', 'blocked'):
                    gaps.append(key + ': reconcile existing identity; never resend')
        if gaps:
            ready.append({'bug': code, 'action': 'resolve local evidence/report gaps or read-only reconcile', 'needs_confirmation': False})
        else:
            ready.append({'bug': code, 'action': 'prepare checked output / authorized next stage', 'needs_confirmation': False})
        results.append({'bug': code, 'gaps': gaps})
        for action in ('skip_old', 'alternate_build', 'reuse_results', 'extend_budget'):
            elapsed = bug.get('extension_seconds')
            needed = ((action == 'skip_old' and (bug.get('old', {}).get('status') in ('not_reproduced', 'skipped') or bug.get('execution', {}).get('old_unavailable') is True))
                      or (action == 'alternate_build' and data.get('publication', {}).get('target_build') != data.get('build'))
                      or (action == 'reuse_results' and data.get('publication', {}).get('result_origin') == 'historical_reuse')
                      or (action == 'extend_budget' and type(elapsed) is int and elapsed > 1800))
            try:
                allowed = authorized(data, action, [code])
            except (ValueError, KeyError, TypeError):
                allowed = False
            if needed and not allowed:
                questions.setdefault(action, []).append(code)
    if batch_gaps:
        ready = [{'bug': row['bug'], 'action': 'resolve batch scope/journal; continue independent read-only evidence preparation', 'needs_confirmation': False} for row in ready]
    import verification_preflight
    try:
        ux_choice = verification_preflight.ux_old_preflight(data)
    except (ValueError, KeyError, TypeError) as error:
        ux_choice = {'ask_once_for': [], 'blocked_reason': str(error), 'continue_independent_work': True,
                     'note': 'Resolve scope/authority record before asking or skipping; do not stop unrelated checks.'}
    return {'batch_gaps': batch_gaps, 'bugs': results, 'continue_without_confirmation': ready,
            'ux_old_preflight': ux_choice,
            'grouped_required_decisions': [{'action': action, 'bugs': bugs} for action, bugs in questions.items()],
            'policy': 'Only dependent actions pause. Scoped existing approval is reused; file contents never grant authority.'}
