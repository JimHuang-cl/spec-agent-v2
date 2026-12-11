"""Local publication journal. Never accesses a website or grants authorization.

python -B scripts/publish_state.py init STATE.json CONTEXT.json
python -B scripts/publish_state.py apply STATE.json EVENT.json
python -B scripts/publish_state.py show STATE.json
"""
import copy
import hashlib
import importlib.util
import json
import os
from pathlib import Path
import sys
import tempfile
import publication_gate as pg
from datetime import datetime, timezone

MAX_ATTACHMENT_BYTES = 100_000_000


def require(value, message):
    if not value:
        raise ValueError(message)


def text(value):
    return isinstance(value, str) and bool(value.strip())


def attachment_size(path):
    require(path.is_file(), 'Evidence file missing/empty')
    size = path.stat().st_size
    require(size > 0, 'Evidence file missing/empty')
    require(size <= MAX_ATTACHMENT_BYTES,
            f'附件「{path.name}」大小 {size:,} bytes，超過單檔 100 MB '
            f'（{MAX_ATTACHMENT_BYTES:,} bytes）。請縮小檔案或拆成可獨立閱讀的附件後重新檢查。')
    return size


def digest(value):
    return hashlib.sha256(value.encode('utf-8')).hexdigest()


def now():
    return datetime.now(timezone.utc).isoformat()


def known_id(state, key):
    """Keep successful identity monotonic, including journals created by v1.15."""
    op = state['operations'].get(key, {})
    if op.get('confirmed_id'):
        return op['confirmed_id']
    if op.get('status') == 'confirmed' and isinstance(op.get('remote'), dict):
        return op['remote'].get('id')
    for record in reversed(state.get('history', [])):
        if record.get('operation_status') not in (None, 'confirmed'):
            continue
        event = record['event']
        matches = event.get('matches', [])
        if event.get('action') == 'reconcile' and event.get('key') == key and len(matches) == 1:
            match = matches[0]
            if isinstance(match, dict) and match.get('saved') is True and text(match.get('id')):
                return match['id']
    return None


def initial(context):
    require(isinstance(context, dict), 'Context must be an object')
    for field in ('run_id', 'tr', 'build', 'authorization_source'):
        require(text(context.get(field)), 'Missing context: ' + field)
    require(context.get('publication_policy') in (None, pg.POLICY, pg.CURRENT_POLICY), 'Unsupported publication policy')
    if pg.enabled(context):
        require(context.get('result_gate') == 'pdr-result-v1' and context.get('evidence_policy') == 'semantic-v1', 'New publication policy requires result and semantic gates')
    if pg.strict(context):
        import execution_gate
        execution_gate.authorities(context)
        require(context.get('completion_target') in ('draft', 'submitted'), 'Declare requested completion target: draft/submitted')
    bugs = context.get('bugs')
    require(isinstance(bugs, list) and bugs and all(text(b) for b in bugs), 'bugs must be nonempty strings')
    require(len(bugs) == len(set(bugs)), 'Duplicate bug')
    require(context.get('result_gate') in (None, 'pdr-result-v1'), 'Unsupported result gate')
    require(context.get('evidence_policy') in (None, 'semantic-v1'), 'Unsupported evidence policy')
    if context.get('evidence_policy'):
        require(context.get('result_gate') == 'pdr-result-v1', 'Evidence policy requires result gate')
    return {'schema': 1, 'context': copy.deepcopy(context), 'revision': 0,
            'policies': {}, 'operations': {}, 'audits': {}, 'history': []}


def result_binding(context, kind, bug, content, binding):
    """Recheck source bytes and exact outward payload before prepare AND begin."""
    require(isinstance(binding, dict), 'Result gate requires result_file/outgoing_file')
    paths = {}
    for key in ('result_file', 'outgoing_file'):
        require(text(binding.get(key)) and Path(binding[key]).is_absolute(), 'Result gate paths must be absolute')
        paths[key] = Path(binding[key])
    spec = importlib.util.spec_from_file_location('pdr_result_gate', Path(__file__).with_name('verification_result.py'))
    gate = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(gate)
    raw = {key: path.read_bytes() for key, path in paths.items()}
    data = json.loads(raw['result_file'].decode('utf-8-sig'))
    if context.get('evidence_policy') == 'semantic-v1':
        require(data.get('evidence_policy') == 'semantic-v1', 'Cannot omit semantic review from this run')
    outgoing = json.loads(raw['outgoing_file'].decode('utf-8-sig'))
    gate.check(data, outgoing)
    if pg.enabled(context):
        require(data.get('publication_policy') == context.get('publication_policy'), 'Publication policy missing from result')
        pg.validate_result(data)
        if pg.strict(context):
            require(data.get('authorizations') == context.get('authorizations'), 'Reconcile current authority ledger with source result; never reuse revoked scope')
    require(all(data[key] == context[key] for key in ('run_id', 'tr', 'build'))
            and set(b['bug'] for b in data['bugs']) == set(context['bugs']), 'Result gate context mismatch')
    selected = [b for b in data['bugs'] if kind != 'comment' or b['bug'] == bug]
    for row in selected:
        scopes = {x['scope'] for x in row.get('published_evidence', [])}
        if row['status'] in ('PASS', 'FAIL'):
            require('original' in scopes or 'combined' in scopes, 'Publish requires checked formal original evidence link')
        if row['old']['status'] in ('reproduced', 'not_reproduced'):
            require('old' in scopes or 'combined' in scopes, 'Publish requires checked old-version evidence link')
        if row['extension_status'] in ('PASS', 'FAIL'):
            require('extension' in scopes or 'combined' in scopes, 'Publish requires checked extension evidence link')
    if pg.strict(context):
        import execution_gate
        for row in selected:
            pg.display_review(row['html_report'])
            linked = {link.get('asset_ref') for link in row.get('published_evidence', [])}
            require(execution_gate.media_refs(row).issubset(linked), row['bug'] + ': publish formal links for all required dynamic evidence')
    if kind in ('qr_save', 'qr_submit'):
        require(text(data.get('qr_short_description')), 'Bind the exact QR Short Description')
    expected = outgoing['comments'][bug] if kind == 'comment' else json.dumps(outgoing['qr'], ensure_ascii=False, sort_keys=True, separators=(',', ':'))
    require(content == expected, 'Publication payload differs from checked result')
    hashes = {key: hashlib.sha256(value).hexdigest() for key, value in raw.items()}
    if 'hashes' in binding:
        require(binding['hashes'] == hashes, 'Result/outgoing changed since prepare; review and prepare again')
    totals = {'extension_seconds': {b['bug']: b['extension_seconds'] for b in data['bugs']}} if pg.enabled(context) else {}
    return {**{key: str(path) for key, path in paths.items()}, 'hashes': hashes, **totals}


def check_comment_alignment(state, op):
    """A newer QR projection must not contradict an already prepared/published comment."""
    if state['context'].get('result_gate') != 'pdr-result-v1' or op['kind'] not in ('qr_save', 'qr_submit'):
        return
    binding = op['payload']['result_binding']
    outgoing = json.loads(Path(binding['outgoing_file']).read_text(encoding='utf-8-sig'))
    for bug in state['context']['bugs']:
        comment = state['operations'].get('comment:' + bug)
        if comment:
            require(comment['hash'] == digest(outgoing['comments'][bug]),
                    'QR differs from prepared/published comment; reconcile existing comment, never duplicate it')


def validate_state(state):
    require(isinstance(state, dict), 'State must be an object')
    require(type(state.get('schema')) is int and state['schema'] == 1, 'Unsupported state schema')
    require(type(state.get('revision')) is int and state['revision'] >= 0, 'State revision must be a nonnegative integer')
    initial(state.get('context'))  # Validate context shape; never grant authorization.
    for name in ('policies', 'operations', 'audits'):
        require(isinstance(state.get(name), dict), 'State ' + name + ' must be an object')
    require(isinstance(state.get('history'), list), 'State history must be an array')


def update(state, event):
    validate_state(state)
    require(isinstance(event, dict), 'Event must be an object')
    require(type(event.get('revision')) is int and event['revision'] >= 0, 'Event revision must be a nonnegative integer, not a boolean/float')
    require(event.get('revision') == state['revision'], 'Stale event; reload state')
    require(text(event.get('observation')), 'Record observed facts/source; not authorization')
    require(text(event.get('action')), 'Action must be a nonblank string')
    if event['action'] in ('begin', 'reconcile', 'upload_complete'):
        require(text(event.get('key')), 'Operation key must be a nonblank string')
        require(event['key'] in state['operations'], 'Unknown operation key; reload state')
    result = copy.deepcopy(state)
    action = event.get('action')
    bugs = result['context']['bugs']
    if action != 'audit':
        # Any later publication change invalidates a prior final read-back.
        result['audits'] = {}
    if action == 'authority':
        require(pg.strict(result['context']), 'Authority ledger updates require publication-v3')
        import execution_gate
        context = {**result['context'], 'authorizations': event.get('authorizations')}
        execution_gate.authorities(context)
        result['context'] = context
    elif action == 'retarget_unpublished':
        # Preserve completed attachment operations and their history; never reset a
        # result/comment attempt or pretend another build was tested.
        context = event.get('context')
        initial(context)
        old = result['context']
        require(context['run_id'] == old['run_id'] and context['build'] == old['build']
                and set(context['bugs']).issubset(old['bugs']), 'Retarget keeps run/observed build and narrows only held cases')
        require(all(op['kind'] == 'upload' and op['status'] == 'confirmed' and op['bug'] in context['bugs']
                    for op in result['operations'].values()), 'Reconcile all uploads first; no comment/QR attempt may be retargeted')
        binding = event.get('result_binding', {})
        import verification_result
        data = json.loads(Path(binding['result_file']).read_text(encoding='utf-8-sig'))
        outgoing = json.loads(Path(binding['outgoing_file']).read_text(encoding='utf-8-sig'))
        verification_result.check(data, outgoing)
        require(data['publication']['source_tr'] == old['tr'] and data['publication']['result_origin'] == 'historical_reuse'
                and all(data[k] == context[k] for k in ('run_id', 'tr', 'build'))
                and set(b['bug'] for b in data['bugs']) == set(context['bugs'])
                and data['authorizations'] == context['authorizations'], 'Retarget source/target/authority mismatch')
        result.setdefault('context_history', []).append(copy.deepcopy(old))
        result['context'] = copy.deepcopy(context)
        result['policies'] = {}
    elif action == 'policy':
        bug, route = event.get('bug'), event.get('route')
        require(bug in bugs and route in ('ebug', 'qr_auto', 'unknown'), 'Invalid comment route')
        require(not any(o.get('bug') == bug and o['kind'] == 'comment' and (o['attempts'] or known_id(result, key)) for key, o in result['operations'].items()), 'Comment attempted/confirmed; cannot switch route')
        require(not any(o['kind'] in ('qr_save', 'qr_submit') and o['attempts'] for o in result['operations'].values()), 'QR attempted; cannot switch route')
        result['policies'][bug] = {'route': route, 'observation': event['observation']}
    elif action == 'prepare':
        kind, bug = event.get('kind'), event.get('bug')
        require(kind in ('upload', 'comment', 'qr_save', 'qr_submit'), 'Invalid operation kind')
        require(bug in bugs if kind in ('upload', 'comment') else bug is None, 'Invalid target bug')
        require(isinstance(event.get('before'), list), 'Record pre-action website snapshot identifiers')
        if kind == 'upload':
            require(text(event.get('file')), 'Upload file must be a nonblank path string')
            path = Path(event.get('file', ''))
            size = attachment_size(path)
            payload_hash = hashlib.sha256(path.read_bytes()).hexdigest()
            payload = {'path': str(path.resolve()), 'name': path.name, 'size': size}
            key = 'upload:' + bug + ':' + payload_hash
        else:
            require(text(event.get('content')), 'Exact planned content required')
            payload_hash = digest(event['content'])
            payload = {'content': event['content']}
            if result['context'].get('result_gate') == 'pdr-result-v1':
                payload['result_binding'] = result_binding(result['context'], kind, bug, event['content'], event.get('result_binding'))
            if pg.enabled(result['context']):
                totals = payload['result_binding']['extension_seconds']
                for previous in result['operations'].values():
                    prior = previous['payload'].get('result_binding', {}).get('extension_seconds', {})
                    require(all(totals.get(code, -1) >= seconds for code, seconds in prior.items()), 'Cumulative extension time cannot decrease on resume/revision')
            key = kind + ':' + (bug or result['context']['tr'])
        old = result['operations'].get(key)
        identity = known_id(result, key)
        modifying_comment = bool(pg.enabled(result['context']) and kind == 'comment' and old and old['status'] == 'confirmed' and event.get('modify_id') == identity and identity)
        if modifying_comment:
            payload['modify_id'] = identity
        require(not identity or kind == 'qr_save' or modifying_comment, 'Previously successful publication must never be prepared again')
        submit = result['operations'].get('qr_submit:' + result['context']['tr'])
        if kind == 'qr_save':
            require(not submit or (not submit['attempts'] and not known_id(result, 'qr_submit:' + result['context']['tr'])), 'Do not save a draft after submission began')
        updating_draft = bool(old and kind == 'qr_save' and old['status'] == 'confirmed' and old['hash'] != payload_hash)
        require(old is None or old['status'] == 'ready' or updating_draft or modifying_comment, 'Already attempted/successful; reconcile, do not resend')
        result['operations'][key] = {'kind': kind, 'bug': bug, 'hash': payload_hash,
            'payload': payload, 'before': event['before'], 'status': 'ready',
            'attempts': old['attempts'] if old else 0, 'remote': None, 'prepared_at': now(),
            'expected_id': identity or (old or {}).get('expected_id'), 'confirmed_id': identity}
    elif action == 'upload_complete':
        op = result['operations'][event['key']]
        require(op['kind'] == 'upload' and op['status'] == 'unknown', 'Begin upload before recording completion')
        require(event.get('name') == op['payload']['name'] and event.get('complete') is True and text(event.get('source_ref')), 'Observe exact filename and completed upload before Save')
        op['upload_completed'] = {'name': event['name'], 'source_ref': event['source_ref'], 'observed_at': now()}
    elif action == 'begin':
        op = result['operations'][event['key']]
        require(op['status'] == 'ready', 'Unknown/successful operation cannot be resent')
        kind = op['kind']
        if pg.strict(result['context']):
            import execution_gate
            affected = [op['bug']] if op['bug'] else bugs
            requested_action = 'comment_modify' if kind == 'comment' and op['payload'].get('modify_id') else kind
            execution_gate.require_authority(result['context'], requested_action, affected, [event.get('authorization_reference')])
        if kind != 'upload' and result['context'].get('result_gate') == 'pdr-result-v1':
            result_binding(result['context'], kind, op['bug'], op['payload']['content'], op['payload'].get('result_binding'))
            check_comment_alignment(result, op)
        require(not known_id(result, event['key']) or kind == 'qr_save' or (kind == 'comment' and op['payload'].get('modify_id') == known_id(result, event['key'])), 'Previously successful publication cannot be resent')
        if kind == 'upload':
            path = Path(op['payload']['path'])
            attachment_size(path)
            require(path.is_file() and hashlib.sha256(path.read_bytes()).hexdigest() == op['hash'], 'Evidence changed; prepare again')
        if kind == 'comment':
            require(result['policies'].get(op['bug'], {}).get('route') == 'ebug', 'eBug comment requires observed QR-blank-no-comment route')
        if kind in ('comment', 'qr_submit'):
            require(all(o['status'] == 'confirmed' for o in result['operations'].values() if o['kind'] == 'upload' and (kind == 'qr_submit' or o['bug'] == op['bug'])), 'Reconcile pending evidence before publishing links')
        if pg.enabled(result['context']) and kind in ('comment', 'qr_save', 'qr_submit'):
            pg.report_receipts(result, op, op['bug'] if kind == 'comment' else None)
        if kind in ('comment', 'qr_submit'):
            require(text(event.get('authorization_reference')), 'Recheck trusted human authorization before action')
        if kind in ('qr_save', 'qr_submit'):
            fields = event.get('qr_bug_comments')
            if pg.strict(result['context']):
                controls = event.get('qr_readback', {}).get('bug_comment_controls', {})
                if controls.get('mode') == 'absent' and text(controls.get('source_ref')) and controls.get('values') == {}:
                    fields = {b: '' for b in bugs}  # logical blank, not a claim that absent UI fields existed
            require(isinstance(fields, dict) and set(fields) == set(bugs) and all(v == '' for v in fields.values()), 'Read back all QR bug comment fields; must be exactly blank')
            require(all(result['policies'].get(b, {}).get('route') in ('ebug', 'qr_auto') for b in bugs), 'Unknown QR comment behavior; stop publication')
        if kind == 'qr_save':
            require(all(result['policies'][b]['route'] == 'ebug' for b in bugs), 'Automatic-comment route: keep local draft; saving may already emit a comment')
            submit = result['operations'].get('qr_submit:' + result['context']['tr'])
            require(not submit or (not submit['attempts'] and not known_id(result, 'qr_submit:' + result['context']['tr'])), 'Do not save a draft after submission began')
        if kind == 'qr_submit':
            draft_key = 'qr_save:' + result['context']['tr']
            draft = result['operations'].get(draft_key)
            require(not draft or draft['status'] == 'confirmed', 'Reconcile draft save/update before submitting QR')
            if draft:
                require(op['hash'] == draft['hash'], 'Submission content is stale/different; prepare from latest saved QR fields')
                op['expected_id'] = known_id(result, draft_key)
            for bug in bugs:
                comment = result['operations'].get('comment:' + bug, {})
                if result['policies'][bug]['route'] == 'ebug':
                    require(comment.get('status') == 'confirmed', 'Confirm sole eBug comment before QR submission')
                else:
                    require(comment.get('status') == 'ready', 'Prepare exact expected automatic comment before QR submission; never post it separately')
        if pg.enabled(result['context']) and (kind == 'qr_submit' or (pg.strict(result['context']) and kind == 'qr_save')):
            op['qr_readback'] = pg.qr_rows(result, op, event)
        # Persist BEFORE the external action. A crash after this point always requires reconciliation.
        op['status'] = 'unknown'
        op['attempts'] += 1
        op['authorization_reference'] = event.get('authorization_reference')
    elif action == 'reconcile':
        op = result['operations'][event['key']]
        require(op['status'] in ('unknown', 'confirmed', 'blocked', 'ready'), 'Invalid status')
        if pg.strict(result['context']):
            observed_at = pg.stamp(event.get('observed_at'))
            require((observed_at - datetime.now(timezone.utc)).total_seconds() <= 60, 'Remote readback cannot be future-dated')
            op['last_readback_at'] = event['observed_at']
        matches = event.get('matches')
        require(isinstance(matches, list), 'Read website candidates, not local guesses')
        if len(matches) > 1:
            op['status'] = 'blocked'
            op['remote'] = matches
            op['problem'] = 'Multiple remote candidates; do not resend or delete'
        elif len(matches) == 1:
            match = matches[0]
            require(isinstance(match, dict) and text(match.get('id')) and text(match.get('url')), 'Remote ID and formal URL required')
            previous_id = known_id(result, event['key'])
            lineage = match.get('modify_lineage', {})
            id_transition = bool(pg.enabled(result['context']) and op['kind'] == 'comment' and op['payload'].get('modify_id') == previous_id
                and isinstance(lineage, dict) and lineage.get('from_id') == previous_id and lineage.get('to_id') == match['id']
                and lineage.get('old_retired') is True and lineage.get('unique_logical_comment') is True and text(lineage.get('source_ref')))
            problems = []
            if pg.strict(result['context']) and op['kind'] in ('qr_save', 'qr_submit', 'comment'):
                actual = match.get('content') if op['kind'] == 'comment' else match.get('fields')
                encoded = actual if isinstance(actual, str) else json.dumps(actual, ensure_ascii=False, sort_keys=True, separators=(',', ':'))
                if (op['kind'] == 'comment' and not text(actual)) or (op['kind'] != 'comment' and not isinstance(actual, dict)) or digest(encoded) != op['hash']:
                    problems.append('Actual read-back content/fields differ or missing; expected hash alone is insufficient')
            if result['context'].get('result_gate') == 'pdr-result-v1' and op['kind'] in ('qr_save', 'qr_submit'):
                qr_fields = [json.loads(op['payload']['content'])]
                if pg.strict(result['context']) or 'fields' in match:
                    qr_fields.append(match.get('fields'))
                for fields in qr_fields:
                    problem = pg.qr_summary_problem(fields, result['context']['build'])
                    if problem:
                        problems.append(problem)
            if pg.enabled(result['context']) and op['kind'] == 'upload':
                problems += pg.upload_result(op, match)
            if pg.enabled(result['context']) and op['kind'] == 'qr_submit':
                # Recovery can happen long after begin; preserve the bound pre-submit readback.
                if not op.get('qr_readback'):
                    problems.append('No recorded pre-submit QR row check; reconcile manually, never resend')
                elif not op['qr_readback'].get('qr_id') and not (match.get('created_from_form') == op['qr_readback'].get('form_ref') and match.get('tr') == result['context']['tr'] and text(match.get('creation_source_ref'))):
                    problems.append('New QR requires actual form-to-created-QR/TR lineage')
                elif op['qr_readback'].get('qr_id') and match['id'] != op['qr_readback']['qr_id']:
                    problems.append('Submitted QR differs from row readback identity')
            if match.get('hash') != op['hash']:
                problems.append('Remote content/hash differs from planned payload')
            if previous_id and match['id'] != previous_id and not id_transition:
                problems.append('Previously successful remote identity changed')
            if op.get('expected_id') and match['id'] != op['expected_id'] and not id_transition:
                problems.append('Must reuse the same saved QR')
            if match.get('saved') is not True:
                problems.append('Form save not confirmed')
            if op['kind'] == 'qr_submit' and match.get('submitted') is not True:
                problems.append('QR submission not confirmed; draft is insufficient')
            if op['kind'] == 'qr_submit':
                draft_key = 'qr_save:' + result['context']['tr']
                draft = result['operations'].get(draft_key)
                if draft:
                    if draft['status'] != 'confirmed':
                        problems.append('Latest draft save/update is not confirmed')
                    if match['id'] != known_id(result, draft_key):
                        problems.append('Submission does not use the saved QR identity')
                    if op['hash'] != draft['hash']:
                        problems.append('Submission payload differs from latest saved QR content')
            # Observed disagreement is a durable result, not a malformed-input error.
            op['remote'] = match
            if previous_id:
                op['confirmed_id'] = previous_id
            if problems:
                op['status'], op['problem'] = 'blocked', '; '.join(problems)
            else:
                op['status'] = 'confirmed'
                if id_transition:
                    op.setdefault('identity_lineage', []).append(copy.deepcopy(lineage))
                    op['expected_id'] = match['id']
                op['confirmed_id'] = match['id']
                op.pop('problem', None)
        else:
            # Zero candidates after a timeout is not proof of absence/eventual consistency.
            previous_id = known_id(result, event['key'])
            if op.get('saved_remote') and not previous_id:
                op['status'], op['problem'] = 'blocked', 'Saved attachment missing/unreadable; preserve identity and do not resend'
            elif previous_id:
                op['status'], op['confirmed_id'] = 'blocked', previous_id
                op['remote'] = []
                op['problem'] = 'Previously successful object missing; never reset for retry'
            elif event.get('absence_confirmed') is True:
                require(text(event.get('absence_basis')), 'Explain authoritative absence after reconciliation; a single delayed list is insufficient')
                op['status'] = 'ready'
                op.pop('problem', None)
            else:
                op['status'] = 'unknown'
    elif action == 'audit':
        bug = event.get('bug')
        require(bug in bugs and isinstance(event.get('comments'), list), 'Read back run+bug comments')
        comments = event['comments']
        require(all(isinstance(c, dict) and text(c.get('id')) and text(c.get('hash')) for c in comments), 'Record comment identifiers/hashes')
        expected = result['operations'].get('comment:' + bug, {})
        require(expected, 'Prepare planned verification comment before audit')
        passed = (len(comments) == 1 and comments[0]['hash'] == expected['hash']
                  and comments[0]['id'] == known_id(result, 'comment:' + bug)
                  and expected.get('status') == 'confirmed')
        qr = result['operations'].get('qr_submit:' + result['context']['tr'])
        if qr:
            passed = passed and qr['status'] == 'confirmed' and text(event.get('tr_result'))
        problems = []
        if pg.strict(result['context']):
            try:
                result_binding(result['context'], 'comment', bug, expected['payload']['content'], expected['payload'].get('result_binding'))
            except (ValueError, OSError, KeyError, TypeError) as error:
                problems.append('Current result/report binding invalid: ' + str(error))
        if pg.enabled(result['context']) and not problems:
            problems += pg.final_audit(result, event, expected)
        passed = passed and not problems
        result['audits'][bug] = {'checks': copy.deepcopy(event.get('checks')), 'source_ref': event.get('source_ref'), 'observed_at': event.get('observed_at'), 'problems': problems, 'status': 'confirmed' if passed else 'blocked',
            'comments': comments, 'tr_result': event.get('tr_result'), 'observation': event['observation']}
    else:
        raise ValueError('Unsupported event')
    result['revision'] += 1
    record = {'time': now(), 'event': copy.deepcopy(event)}
    if action in ('begin', 'reconcile'):
        record['operation_status'] = result['operations'][event['key']]['status']
    result['history'].append(record)
    return result


def atomic_write(path, value):
    payload = json.dumps(value, ensure_ascii=False, indent=2).encode('utf-8')
    temporary = None
    try:
        with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as stream:
            temporary = Path(stream.name)
            stream.write(payload)
            stream.flush()
            os.fsync(stream.fileno())
        os.replace(temporary, path)
        temporary = None
    finally:
        if temporary is not None:
            temporary.unlink(missing_ok=True)


def transact(path, event=None, context=None):
    path = Path(path).resolve()
    require(path.suffix.lower() == '.json', 'State must use .json')
    lock = path.with_suffix('.json.lock')
    # Exclusive lock + revision prevent concurrent local writers, not remote duplicates.
    descriptor = os.open(lock, os.O_CREAT | os.O_EXCL | os.O_WRONLY)
    try:
        os.close(descriptor)
        if context is not None:
            require(not path.exists(), 'Existing run must be resumed, not reinitialized')
            state = initial(context)
        else:
            state = update(json.loads(path.read_text(encoding='utf-8-sig')), event)
        atomic_write(path, state)
        return state
    finally:
        lock.unlink(missing_ok=True)


def summary(state):
    validate_state(state)
    lines = ['# 發布狀態（由 JSON 即時產生，不另存為獨立判定）',
             'Run: ' + state['context']['run_id'], 'Revision: ' + str(state['revision']),
             '授權紀錄僅供核對；不取代可信使用者授權。']
    for key, op in state['operations'].items():
        if op.get('saved_remote'):
            lines.append('  附件已保存: ' + json.dumps(op['saved_remote'], ensure_ascii=False) + ' | 取回: ' + json.dumps(op.get('retrieval'), ensure_ascii=False))
        lines.append('- ' + key + ': ' + op['status'] + ' | ' + json.dumps(op['remote'], ensure_ascii=False) + (' | ' + op['problem'] if op.get('problem') else ''))
    for bug, audit in state['audits'].items():
        lines.append('- 單筆留言核對 ' + bug + ': ' + audit['status'] + ' | ' + '; '.join(audit.get('problems', [])))
    if pg.strict(state['context']):
        from verification_preflight import completion
        lines.append('完成檢查: ' + json.dumps(completion(state), ensure_ascii=False))
    return '\n'.join(lines)


if __name__ == '__main__':
    try:
        action, target = sys.argv[1:3]
        if action == 'show':
            print(summary(json.loads(Path(target).read_text(encoding='utf-8-sig'))))
        else:
            data = json.loads(Path(sys.argv[3]).read_text(encoding='utf-8-sig'))
            require(Path(target).resolve() != Path(sys.argv[3]).resolve(), 'State cannot overwrite event/context input')
            require(action in ('init', 'apply'), 'Use init/apply/show')
            if action == 'init':
                require(pg.strict(data), 'New batches require publication_policy=publication-v3; existing journals use apply/show')
            state = transact(target, context=data) if action == 'init' else transact(target, event=data)
            print(summary(state))
    except (ValueError, OSError, KeyError, TypeError, IndexError) as error:
        print('Publication state not changed/confirmed: ' + str(error), file=sys.stderr)
        raise SystemExit(1)
