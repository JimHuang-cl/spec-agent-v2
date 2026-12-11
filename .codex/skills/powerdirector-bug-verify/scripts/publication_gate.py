"""Publication-v2: validate recorded UI observations, never operate a website."""
import hashlib
import json
from datetime import datetime, timezone
from pathlib import Path


POLICY = 'publication-v2'
CURRENT_POLICY = 'publication-v3'


def require(ok, message):
    if not ok:
        raise ValueError('Publication gate: ' + message)


def text(value):
    return isinstance(value, str) and bool(value.strip())


def enabled(context):
    return context.get('publication_policy') in (POLICY, CURRENT_POLICY)


def strict(context):
    return context.get('publication_policy') == CURRENT_POLICY

def stamp(value):
    require(text(value), 'observed_at required')
    try:
        parsed = datetime.fromisoformat(value)
    except ValueError:
        raise ValueError('Publication gate: invalid observed_at') from None
    require(parsed.tzinfo is not None, 'observed_at needs timezone')
    return parsed


def validate_result(data, report_ready=True, offline_materials=None):
    publication = data.get('publication')
    require(isinstance(publication, dict), 'publication source/target record required')
    for key in ('source_tr', 'target_tr', 'observed_build', 'target_build'):
        require(text(publication.get(key)), 'missing publication.' + key)
    require(publication['target_tr'] == data['tr'] and publication['observed_build'] == data['build'],
            'publication target/observed identity mismatch')
    different = publication['source_tr'] != publication['target_tr'] or publication['observed_build'] != publication['target_build']
    needs_exception = (publication['observed_build'] != publication['target_build'] or publication.get('result_origin') == 'historical_reuse') if strict(data) else different
    if needs_exception:
        require(isinstance(publication.get('authorization_refs'), list) and publication['authorization_refs']
                and all(text(r) for r in publication['authorization_refs']), 'cross-TR/build exception needs trusted authorization references')
    for bug in data['bugs']:
        seconds = bug.get('extension_seconds')
        require(type(seconds) is int and seconds >= 0, bug['bug'] + ': cumulative extension_seconds required')
        if seconds > 1800:
            refs = bug.get('extension_budget_authorization_refs')
            require(isinstance(refs, list) and refs and all(text(r) for r in refs), bug['bug'] + ': extension over 30 minutes needs authority reference')
        if bug['extension_status'] in ('PASS', 'FAIL'):
            require(seconds > 0, bug['bug'] + ': executed extension needs observed elapsed time')
        if not report_ready:
            continue
        report = bug.get('html_report')
        require(isinstance(report, dict) and text(report.get('path')), bug['bug'] + ': html_report required')
        path = Path(report['path'])
        require(path.is_absolute() and path.is_file() and path.suffix.lower() in ('.html', '.htm'), bug['bug'] + ': local HTML missing')
        raw = path.read_bytes()
        require(hashlib.sha256(raw).hexdigest() == report.get('sha256'), bug['bug'] + ': HTML changed')
        require(bug['bug'] in raw.decode('utf-8-sig'), bug['bug'] + ': HTML Bug Code missing')
        require(report.get('reviewed') is True and text(report.get('review_ref')), bug['bug'] + ': inspect HTML identity/content before publishing')
        if strict(data):
            import report_contract
            report_contract.validate(data, bug, report)
    if strict(data):
        import execution_gate
        execution_gate.validate(data, offline_materials=offline_materials)
    return different


def notice(data):
    p = data['publication']
    if p['observed_build'] == p['target_build'] and (p['source_tr'] == p['target_tr'] or strict(data) and p.get('result_origin') == 'current_run'):
        return ''
    target = ('目標版 ' + p['target_build'] + ' 未實測。') if p['observed_build'] != p['target_build'] else '本次沿用來源 TR 結果。'
    return f"沿用 {p['source_tr']} 實測 {p['observed_build']} 結果至 {p['target_tr']}；{target}"


def result_data(op):
    binding = op['payload']['result_binding']
    return json.loads(Path(binding['result_file']).read_text(encoding='utf-8-sig'))


def display_review(report):
    review = report.get('display_review', {})
    require(isinstance(review, dict) and review.get('status') == 'verified'
            and review.get('mode') in ('browser_local', 'browser_remote')
            and review.get('artifact_sha256') == report.get('sha256')
            and text(review.get('source_ref')) and text(review.get('observation')),
            'verify actual rendered HTML identity/readability before publishing comment/QR; static-only inspection remains a draft')
    stamp(review.get('observed_at'))


def report_receipts(state, op, bug=None):
    data = result_data(op)
    bugs = [b for b in data['bugs'] if bug is None or b['bug'] == bug]
    for row in bugs:
        report = row['html_report']
        key = 'upload:' + row['bug'] + ':' + report['sha256']
        upload = state['operations'].get(key, {})
        require(upload.get('status') == 'confirmed', row['bug'] + ': confirm mandatory HTML upload/retrieval')
        if strict(state['context']):
            source = Path(upload['payload']['path'])
            received = Path(upload.get('retrieval', {}).get('retrieved_path', ''))
            require(source.is_file() and hashlib.sha256(source.read_bytes()).hexdigest() == upload['hash'], row['bug'] + ': uploaded source changed/missing')
            require(received.is_file() and not received.samefile(source) and hashlib.sha256(received.read_bytes()).hexdigest() == upload['hash'], row['bug'] + ': retrieved evidence changed/missing')
        remote = upload.get('remote', {})
        for link in row.get('published_evidence', []):
            if strict(state['context']) and link.get('asset_ref'):
                asset = row['evidence_review']['assets'].get(link['asset_ref'], {})
                require(asset and any(o.get('kind') == 'upload' and o.get('bug') == row['bug'] and o.get('status') == 'confirmed' and o.get('remote', {}).get('url') == link['url'] and o.get('hash') == asset.get('sha256') for o in state['operations'].values()), row['bug'] + ': formal media receipt bytes differ from the reviewed native asset')
            require(any(o.get('kind') == 'upload' and o.get('bug') == row['bug'] and o.get('status') == 'confirmed' and o.get('remote', {}).get('url') == link['url'] for o in state['operations'].values()), row['bug'] + ': every published attachment URL needs a confirmed receipt')
        require(any(link['url'] == remote.get('url') for link in row.get('published_evidence', [])), row['bug'] + ': HTML receipt URL must appear in published evidence')


def qr_summary_problem(fields, build):
    from acceptance_scope import qr_summary
    rows = fields.get('bug_results') if isinstance(fields, dict) else None
    if not isinstance(rows, dict) or not all(v in ('OK', 'NG', '未完成') for v in rows.values()):
        return 'QR result rows missing/invalid'
    expected = qr_summary(build, sum(v == 'OK' for v in rows.values()),
                          sum(v == 'NG' for v in rows.values()))
    if fields.get('test_result') != expected:
        return 'QR Test Result must match canonical counts/build and omit zero counts'
    return None


def qr_rows(state, op, event):
    observed = event.get('qr_readback')
    require(isinstance(observed, dict), 'read actual QR Test Result rows before submission')
    creating_draft = strict(state['context']) and not op.get('expected_id') and (op.get('kind') == 'qr_save' or op.get('kind') == 'qr_submit' and not state['operations'].get('qr_save:' + state['context']['tr']) and all(state['policies'].get(b, {}).get('route') == 'qr_auto' for b in state['context']['bugs']))
    require(text(observed.get('source_ref')) and (text(observed.get('qr_id')) or creating_draft and text(observed.get('form_ref'))), 'QR identity/source or observed unsaved form required')
    expected_id = op.get('expected_id')
    draft = state['operations'].get('qr_save:' + state['context']['tr'], {})
    expected_id = expected_id or draft.get('confirmed_id')
    if expected_id:
        require(observed.get('qr_id') == expected_id, 'readback is from another QR')
    require(observed.get('payload_hash') == op['hash'], 'stale QR readback payload')
    observed_at = stamp(observed.get('observed_at'))
    age = (datetime.now(timezone.utc) - observed_at).total_seconds()
    require(0 <= age <= 900 and observed_at >= stamp(op['prepared_at']), 'QR readback stale/future; reread within 15 minutes after prepare')
    outgoing = json.loads(op['payload']['content'])
    if state['context'].get('result_gate') == 'pdr-result-v1':
        problem = qr_summary_problem(outgoing, state['context']['build'])
        require(problem is None, problem)
    require(observed.get('test_result') == outgoing['test_result'], 'QR summary/count/build mismatch')
    if strict(state['context']):
        require(observed.get('fields') == outgoing, 'Read back full actual QR fields: description/details/reasons/evidence links and rows')
        controls = observed.get('bug_comment_controls')
        require(isinstance(controls, dict) and controls.get('mode') in ('present', 'absent') and text(controls.get('source_ref')), 'Observe bug-comment controls separately from Reason fields')
        if controls['mode'] == 'present':
            require(controls.get('values') == outgoing['bug_comments'], 'All actual bug-comment fields must be blank')
        else:
            require(controls.get('values') == {}, 'Absent controls are not synthesized empty UI values')
    rows = observed.get('rows')
    require(isinstance(rows, list), 'QR rows required')
    expected, found, errors = outgoing['bug_results'], {}, []
    for row in rows:
        require(isinstance(row, dict) and text(row.get('bug')) and type(row.get('selected')) is bool, 'malformed QR row')
        code = row['bug']
        if code not in expected:
            if row['selected']:
                errors.append(code + ': selected outside scope')
            continue
        if code in found:
            errors.append(code + ': duplicate row')
        found[code] = row
        if not row['selected'] or row.get('result') != expected[code]:
            errors.append(code + ': unselected or result mismatch')
    errors += [code + ': missing row' for code in expected if code not in found]
    require(not errors, '; '.join(errors))
    return observed


def upload_result(op, match):
    """Saved attachment and retrieval are independent observations; keep saved identity."""
    problems = [] if op.get('upload_completed') else ['Missing upload_complete observation before Save']
    prior = op.get('saved_remote')
    if prior:
        if prior['id'] != match['id'] or prior['url'] != match['url']:
            return ['Saved attachment identity changed; never resend']
    if match.get('saved') is True:
        op['saved_remote'] = {'id': match['id'], 'url': match['url']}
    retrieval = match.get('retrieval')
    require(isinstance(retrieval, dict), 'record retrieval separately from saved attachment')
    require(retrieval.get('mode') in ('download', 'new_tab', 'same_tab'), 'record observed retrieval mode')
    require(text(retrieval.get('source_ref')) and text(retrieval.get('observed_at')), 'retrieval source/time required')
    stamp(retrieval['observed_at'])
    op['retrieval'] = retrieval
    if retrieval.get('status') != 'verified':
        require(text(retrieval.get('error')), 'failed retrieval needs actual error')
        return problems + ['Attachment saved but retrieval not verified: ' + retrieval['error']]
    if retrieval.get('bug') != op['bug'] or retrieval.get('content_checked') is not True:
        problems.append('Retrieved HTML/content does not match target Bug Code')
    if retrieval.get('sha256') != op['hash']:
        problems.append('Retrieved bytes/hash mismatch; visible content alone is not byte verification')
    filename = retrieval.get('retrieved_path')
    require(text(filename) and Path(filename).is_absolute(), 'retain actual retrieved file path for byte verification')
    if not Path(filename).is_file():
        return problems + ['Actual retrieved file missing; previous verification is no longer sufficient']
    path = Path(filename)
    if path.samefile(op['payload']['path']):
        problems.append('Retrieved file must be distinct from upload source')
    if hashlib.sha256(path.read_bytes()).hexdigest() != op['hash']:
        problems.append('Actual retrieved file differs from upload')
    return problems


def final_audit(state, event, expected):
    code = event['bug']
    checks = event.get('checks')
    require(isinstance(checks, dict), code + ': final checks required')
    required = ('attachment_present', 'comment_saved', 'url_in_comment', 'html_retrieved')
    missing = [key for key in required if checks.get(key) is not True]
    submit = state['operations'].get('qr_submit:' + state['context']['tr'])
    op = submit or (state['operations'].get('qr_save:' + state['context']['tr']) if strict(state['context']) else None)
    if op:
        current = json.loads(Path(expected['payload']['result_binding']['outgoing_file']).read_text(encoding='utf-8-sig'))['qr']
        if state['context'].get('result_gate') == 'pdr-result-v1':
            problem = qr_summary_problem(json.loads(op['payload']['content']), state['context']['build'])
            if problem:
                missing.append(problem)
        if json.loads(op['payload']['content']) != current:
            missing.append('QR content differs from current reviewed result')
        planned = json.loads(op['payload']['content'])['bug_results'][code]
        if submit and event.get('tr_result') != planned:
            missing.append('TR result mismatch: expected ' + planned)
    try:
        report_receipts(state, expected, code)
    except ValueError as error:
        missing.append(str(error))
    if strict(state['context']):
        require(text(event.get('source_ref')), 'Final audit needs actual source reference')
        audit_time = stamp(event.get('observed_at'))
        dependencies = [o for o in state['operations'].values() if o.get('bug') in (None, code) and o.get('last_readback_at')]
        if any(audit_time < stamp(o['last_readback_at']) for o in dependencies):
            missing.append('Final audit predates a required attachment/comment/QR readback')
    return missing
