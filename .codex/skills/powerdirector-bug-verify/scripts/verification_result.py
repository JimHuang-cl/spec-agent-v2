"""Offline result/projection gate and creator handoff. Never operates PDR or eBug."""
import hashlib
import importlib.util
import datetime
import json
import os
from pathlib import Path
import sys
import publication_gate as pg
import acceptance_scope
from urllib.parse import urlparse


STATUSES = {'PASS', 'FAIL', 'BLOCKED', 'NOT RUN', 'INCOMPLETE'}


def require(ok, message):
    if not ok:
        raise ValueError(message)


def text(value):
    return isinstance(value, str) and bool(value.strip())


def digest(payload):
    return hashlib.sha256(payload).hexdigest()


def read(path):
    return json.loads(Path(path).read_text(encoding='utf-8-sig'))


def refs(value):
    return isinstance(value, list) and bool(value) and all(text(x) for x in value)


def https_url(value):
    if not text(value) or any(c.isspace() for c in value):
        return False
    try:
        parsed = urlparse(value)
        parsed.port
        return parsed.scheme == 'https' and bool(parsed.hostname) and not parsed.username and not parsed.password
    except ValueError:
        return False


def validate(data, report_ready=True, offline_materials=None):
    require(isinstance(data, dict) and data.get('schema') == 'pdr-result-v1', 'Use pdr-result-v1')
    require(text(data.get('run_id')) and text(data.get('tr')), 'run_id/tr required')
    require(text(data.get('build')), 'Observed full build required')
    require(text(data.get('date')), 'Report date required')
    require(data.get('qr_reason_mode') in (None, 'brief', 'full_comment'), 'Unsupported QR Reason mode')
    if data.get('qr_reason_mode') == 'full_comment':
        require(data.get('publication', {}).get('comment_route') == 'qr_auto', 'Full QR Reason needs observed automatic-comment route')
    require(datetime.datetime.strptime(data['date'], '%Y/%m/%d').strftime('%Y/%m/%d') == data['date'], 'Use YYYY/MM/DD')
    require(data.get('acceptance_policy') in (None, 'source-scope-v1'), 'Unsupported acceptance policy')
    bugs = data.get('bugs')
    require(isinstance(bugs, list) and bool(bugs), 'bugs required')
    seen = set()
    for bug in bugs:
        require(isinstance(bug, dict) and text(bug.get('bug')), 'BugCode required')
        require(bug['bug'] not in seen, 'Duplicate BugCode')
        seen.add(bug['bug'])
        status = bug.get('status')
        require(status in STATUSES, 'Invalid original status')
        require(bug.get('build') == data['build'], 'Observed build mismatch')
        require(text(bug.get('result')) and text(bug.get('limitations')), 'Result/limitations required')
        require(type(bug.get('attempts')) is int and bug['attempts'] >= 0, 'Invalid attempts')
        require(isinstance(bug.get('old'), dict), 'Old-version record required')
        old = bug['old']
        require(old.get('status') in ('reproduced', 'not_reproduced', 'skipped', 'not_run'), 'Invalid old status')
        require(text(old.get('note')), 'Old-version limitation/result required')
        if old['status'] in ('reproduced', 'not_reproduced'):
            require(text(old.get('build')) and refs(old.get('evidence')), 'Old build/evidence required')
        if old['status'] == 'skipped':
            require(refs(old.get('exception_authorization_refs')), 'Skipped old verification requires actual authority reference')
        if status in ('PASS', 'FAIL'):
            require(old['status'] == 'reproduced' or refs(old.get('exception_authorization_refs')),
                    'Old version exception requires trusted-message reference, manually verify authority')
            require(bug['attempts'] > 0, 'Executed result needs attempts')
        if status == 'NOT RUN':
            require(bug['attempts'] == 0, 'NOT RUN cannot have attempts')
        steps = bug.get('steps')
        require(isinstance(steps, list) and bool(steps), 'Ordered necessary steps required')
        require(all(isinstance(s, dict) and s.get('id') == str(i + 1) and text(s.get('action'))
                    and type(s.get('completed')) is bool for i, s in enumerate(steps)), 'Invalid ordered steps')
        points = bug.get('checkpoints')
        require(isinstance(points, list) and bool(points), 'Necessary checkpoints required')
        ids = set()
        for point in points:
            require(isinstance(point, dict) and text(point.get('id')) and point['id'] not in ids,
                    'Checkpoint IDs must be unique')
            ids.add(point['id'])
            require(text(point.get('expected')) and refs(point.get('expected_refs')), 'Expected source required')
            require(point.get('status') in ('passed', 'failed', 'unknown'), 'Invalid checkpoint status')
            require(text(point.get('observation')), 'Observation or explicit gap required')
            if point['status'] != 'unknown':
                require(refs(point.get('evidence')), 'Decisive evidence required')
        require(all(not s['completed'] or refs(s.get('evidence')) for s in steps), 'Executed steps need evidence')
        if status == 'PASS':
            require(all(s['completed'] for s in steps), 'Original steps incomplete')
            require(all(p['status'] == 'passed' for p in points), 'PASS requires every checkpoint')
        if status == 'FAIL':
            require(any(p['status'] == 'failed' for p in points), 'FAIL requires original failure evidence')
            require(any(s['completed'] for s in steps), 'FAIL requires executed original actions')
            require(all(p['status'] != 'failed' or refs(p.get('step_ids')) and
                        all(i in {s['id'] for s in steps if s['completed']} for i in p['step_ids'])
                        for p in points), 'Failure must cite completed original steps')
        if status in ('BLOCKED', 'INCOMPLETE'):
            require(not any(p['status'] == 'failed' for p in points),
                    'Observed original failure cannot be hidden as unfinished; reconcile scope first')
        if status == 'NOT RUN':
            require(not any(s['completed'] for s in steps) and all(p['status'] == 'unknown' for p in points),
                    'NOT RUN conflicts with executed observations')
        require(bug.get('extension_status') in STATUSES, 'Separate extension status required')
        require(text(bug.get('extension_result')), 'Extension result/gap required')
        if bug['extension_status'] in ('PASS', 'FAIL'):
            require(refs(bug.get('extension_evidence')), 'Executed extension result requires evidence references')
        for key in ('rechecks', 'reopens'):
            require(type(bug.get(key, 0)) is int and bug.get(key, 0) >= 0, 'Invalid separate count: ' + key)
        if 'scope' in bug:
            require(text(bug['scope']) and not any(c in bug['scope'] for c in '\r\n【】'), 'Invalid visible result scope')
        if 'extension_time_note' in bug:
            require(text(bug['extension_time_note']), 'Extension timing must be an observed note, not an empty value')
        links = bug.get('published_evidence', [])
        require(isinstance(links, list), 'published_evidence must be a list')
        for link in links:
            require(isinstance(link, dict) and text(link.get('label')) and https_url(link.get('url'))
                    and link.get('scope') in ('original', 'old', 'extension', 'combined')
                    and refs(link.get('readback_refs')), 'Invalid formal evidence link/readback')
    for bug in bugs:
        acceptance_scope.assess(data, bug)
    require(data.get('evidence_policy') in (None, 'semantic-v1'), 'Unsupported evidence policy')
    if data.get('evidence_policy') == 'semantic-v1':
        spec = importlib.util.spec_from_file_location('pdr_evidence_review', Path(__file__).with_name('evidence_review.py'))
        module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(module)
        module.validate_review(data)
    require(data.get('publication_policy') in (None, pg.POLICY, pg.CURRENT_POLICY), 'Unsupported publication policy')
    if pg.enabled(data):
        require(data.get('evidence_policy') == 'semantic-v1', 'New publication requires semantic review')
        pg.validate_result(data, report_ready=report_ready, offline_materials=offline_materials)
    return data


def project(data, offline_materials=None):
    """Generate exact outward text from one result, without semantic inference."""
    validate(data, offline_materials=offline_materials)
    comments, reasons = {}, {}
    decisions = {b['bug']: acceptance_scope.assess(data,b) for b in data['bugs']}
    publication_notice = pg.notice(data) if pg.enabled(data) else ''
    for bug in data['bugs']:
        decision = decisions[bug['bug']]
        old_label = {'reproduced': '已重現', 'not_reproduced': '未重現', 'skipped': '經同意略過', 'not_run': '未執行'}[bug['old']['status']]
        scope = '｜' + bug['scope'] if text(bug.get('scope')) else ''
        extension = '' if bug['extension_status'] == 'NOT RUN' else f"｜加測 {bug['extension_status']}"
        links = '\n\n'.join(x['label'] + '\n' + x['url'] for x in bug.get('published_evidence', []))
        counts = f"原案確認 {bug['attempts']} 次；獨立重查 {bug.get('rechecks', 0)} 次；重開確認 {bug.get('reopens', 0)} 次"
        body = (f"【{decision['status']}{scope}{extension}】{data['date']}\n" +
                ((decision['note']+'\n\n原始實測觀察（保留）：') if decision['note'] else '') + f"{bug['result']}\n\n"
                f"版本：{data['build']}\n• 測試：{counts}。\n"
                f"• 舊版：{old_label} {bug['old'].get('build', '')}；{bug['old']['note']}\n"
                f"• 加測：{bug['extension_result']}\n• 限制：{bug['limitations']}" +
                ('\n\n' + links if links else '\n\n證據尚未發布／核對；僅本機草稿。'))
        if publication_notice:
            body = publication_notice + '\n\n' + body
        comments[bug['bug']] = body
        reasons[bug['bug']] = (f"{decision['status']} ({data['build']})；{bug['result']}；"
                               f"原案確認 {bug['attempts']} 次；限制：{bug['limitations']}")
        if decision['note']:
            reasons[bug['bug']] += '；' + decision['note']
        if data.get('qr_reason_mode') == 'full_comment':
            reasons[bug['bug']] = body
    details = []
    for index, bug in enumerate(data['bugs'], 1):
        decision = decisions[bug['bug']]
        pending = [p['expected'] + '：' + p['observation'] for p in bug['checkpoints'] if p['status'] == 'unknown']
        links = '\n\n'.join(x['label'] + '\n' + x['url'] for x in bug.get('published_evidence', []))
        details.append(f"【{index}】{decision['status']}" + ('｜' + bug['scope'] if text(bug.get('scope')) else '') +
                       f"｜{bug['bug']}\n" + ((decision['note']+'\n\n原始實測觀察（保留）：') if decision['note'] else '') + f"{bug['result']}\n\n"
                       f"• 舊版：{bug['old'].get('build', '')}；{bug['old']['note']}\n"
                       f"• 新版：{data['build']}；{bug['result']}；原案確認 {bug['attempts']} 次；獨立重查 {bug.get('rechecks', 0)} 次；重開確認 {bug.get('reopens', 0)} 次。\n"
                       f"• 加測：{bug['extension_status']}；{bug['extension_result']}\n"
                       f"• 限制：{bug['limitations']}\n"
                       f"• 時間：{bug.get('extension_time_note', '未提供分段計時；詳見本批工作紀錄。')}\n\n"
                       + (links if links else '證據尚未發布／核對；僅本機草稿。') +
                       ('\n\n尚缺原始確認：\n' + '\n'.join(pending) if pending else ''))
    return {'comments': comments, 'qr': {
        **({'short_description': ((publication_notice + ' ') if publication_notice else '') + data['qr_short_description']} if text(data.get('qr_short_description')) else {}),
        'test_result': acceptance_scope.qr_summary(
            data['build'], sum(d['status'] == 'PASS' for d in decisions.values()),
            sum(d['status'] == 'FAIL' for d in decisions.values())),
        'details': ((publication_notice + '\n\n') if publication_notice else '') + '\n\n---\n\n'.join(details),
        'reasons': reasons,
        'bug_results': {b['bug']: {'PASS': 'OK', 'FAIL': 'NG'}.get(decisions[b['bug']]['status'], '未完成') for b in data['bugs']},
        'bug_comments': {b['bug']: '' for b in data['bugs']}}}


def check(data, outgoing, offline_materials=None):
    expected = project(data, offline_materials=offline_materials)
    require(outgoing.get('qr', {}).get('test_result') == expected['qr']['test_result'],
            'QR Test Result must match canonical counts/build and omit zero counts; '
            'regenerate with qr_summary()')
    require(outgoing == expected, 'Outgoing comment/QR differs from canonical result; regenerate or revise result')
    return {'status': 'consistent', 'result_sha256': digest(json.dumps(data, ensure_ascii=False, sort_keys=True).encode()),
            'limitation': 'Structure and exact projections only; not product proof, authority or remote readback'}


def handoff(config, base):
    """Import only historical creator facts; missing fields remain planning gaps."""
    require(isinstance(config, dict), 'Handoff config must be an object')
    snapshots = {}
    def snapshot(path):
        path = path.resolve()
        if path not in snapshots:
            snapshots[path] = path.read_bytes()
        return json.loads(snapshots[path].decode('utf-8-sig'))
    manifest_path = (base / config['manifest']).resolve()
    manifest = snapshot(manifest_path)
    require(isinstance(manifest, dict), 'Manifest must be an object')
    ebug = manifest.get('ebug', {})
    require(isinstance(ebug, dict), 'Malformed published identity')
    require(text(ebug.get('bugCode')), 'Published manifest BugCode required')
    source, source_path = manifest, manifest_path
    if 'batch' in config:
        source_path = (base / config['batch']).resolve()
        batch = snapshot(source_path)
        require(isinstance(batch, dict) and isinstance(batch.get('issues'), list)
                and all(isinstance(x, dict) for x in batch['issues']), 'Malformed batch issues')
        matches = [x for x in batch['issues'] if x.get('id') == config.get('issue_id')]
        require(len(matches) == 1, 'Select one exact batch issue')
        source = matches[0]
    remote_path = (base / config['remote_snapshot']).resolve()
    remote = snapshot(remote_path)
    require(isinstance(remote, dict), 'Remote snapshot must be an object')
    require(remote.get('bug_code') == ebug['bugCode'] and refs(remote.get('source_refs')),
            'Remote snapshot identity/source mismatch')
    description = source.get('description', manifest.get('description'))
    reproduction = source.get('reproduction', manifest.get('reproduction', {})) or {}
    require(isinstance(reproduction, dict), 'Malformed reproduction record')
    require(isinstance(reproduction.get('requiredFiles', []), list), 'Malformed starting files')
    gaps = []
    if source is not manifest:
        if text(manifest.get('description')) and source.get('description') != manifest['description']:
            gaps.append('Selected batch issue differs from published manifest Description')
        source_bug = source.get('bugCode') or (source.get('ebug') or {}).get('bugCode')
        if source_bug and source_bug != ebug['bugCode']:
            gaps.append('Selected batch issue belongs to another BugCode')
    if not text(description):
        gaps.append('Creator exact Description missing')
    elif description != remote.get('description'):
        gaps.append('Current remote Description differs from creator source')
    expected = source.get('expectedSourceRefs', manifest.get('expectedSourceRefs', []))
    if not refs(expected):
        gaps.append('Expected source references missing')
    if not reproduction.get('startingState') or not reproduction.get('stepSources'):
        gaps.append('Starting state/ordered action provenance missing; resolve before testing')
    else:
        steps = reproduction['stepSources']
        require(isinstance(steps, dict), 'Malformed ordered step provenance')
        if set(steps) != {str(i + 1) for i in range(len(steps))} or not all(refs(v) for v in steps.values()):
            gaps.append('Ordered step sources must be contiguous and nonempty')
    require(isinstance(reproduction.get('startingState', {}), dict), 'Malformed starting state')
    if reproduction.get('descriptionSha256') != digest((description if text(description) else '').encode('utf-8')):
        gaps.append('Replay receipt is missing or bound to different Description bytes')
    historical_build = source.get('fullBuild', manifest.get('fullBuild'))
    if not text(historical_build) or reproduction.get('build') != historical_build:
        gaps.append('Replay build is missing or differs from historical fullBuild')
    files = []
    # A fallback receipt retains the manifest base, even when other fields came from batch.
    receipt_base = source_path.parent if 'reproduction' in source else manifest_path.parent
    path_map = config.get('path_map', {})
    require(isinstance(path_map, dict) and all(text(k) and text(v) for k, v in path_map.items()),
            'path_map must map exact historical path strings to local paths')
    required_paths = {row.get('path') for row in reproduction.get('requiredFiles', [])
                      if isinstance(row, dict) and text(row.get('path'))}
    require(set(path_map).issubset(required_paths), 'path_map contains an undeclared starting file')
    def starting_path(value):
        return (base / path_map[value]).resolve() if value in path_map else (receipt_base / value).resolve()
    for row in reproduction.get('requiredFiles', []):
        require(isinstance(row, dict) and text(row.get('path')) and text(row.get('sha256')), 'Malformed starting file')
        path = starting_path(row['path'])
        actual = digest(path.read_bytes()) if path.is_file() else None
        if actual != row.get('sha256') or actual is None:
            gaps.append('Starting file missing/changed: ' + row['path'])
        files.append({'source_path': row['path'], 'resolved_path': str(path), 'mapped': row['path'] in path_map,
                      'declared_sha256': row.get('sha256'), 'observed_sha256': actual})
    if len({x['resolved_path'] for x in files}) != len(files):
        gaps.append('Duplicate required starting file')
    if reproduction.get('startingState', {}).get('kind') == 'saved-project':
        project = reproduction['startingState'].get('projectFile')
        if not text(project) or str(starting_path(project)) not in {x['resolved_path'] for x in files}:
            gaps.append('Saved project is not bound to required starting files')
    for path, raw in snapshots.items():
        require(path.read_bytes() == raw, 'Source changed during handoff; retry from current sources')
    for row in files:
        path = Path(row['resolved_path'])
        current = digest(path.read_bytes()) if path.is_file() else None
        require(current == row['observed_sha256'], 'Starting file changed during handoff')
    return {'schema': 'pdr-creator-handoff-v1', 'bug': ebug['bugCode'],
            'status': 'needs_resolution' if gaps else 'ready_for_planning', 'gaps': gaps,
            'sources': [{'path': str(p), 'sha256': digest(raw)} for p, raw in snapshots.items()],
            'historical': {'description': description, 'target': source.get('target', manifest.get('ebugTarget')),
                           'reproduction': reproduction, 'expected_refs': expected,
                           'verificationContract': source.get('verificationContract', manifest.get('verificationContract')),
                           'starting_files': files},
            'path_map': path_map,
            'current_remote_snapshot': remote,
            'current_verification': {'status': 'NOT RUN', 'attempts': 0},
            'limitation': 'Historical facts only. Manually verify current remote snapshot, native evidence and authority; no test/publication grant.'}


def save_output(target, output):
    target = Path(target)
    payload = json.dumps(output, ensure_ascii=False, indent=2).encode('utf-8')
    created = False
    try:
        with target.open('xb') as stream:
            created = True
            stream.write(payload)
            stream.flush()
            os.fsync(stream.fileno())
    except OSError:
        if created:
            target.unlink(missing_ok=True)
        raise


def main():
    action = sys.argv[1]
    input_path = Path(sys.argv[2]).resolve()
    data = read(input_path)
    if action == 'check-offline':
        import offline_reconstruction
        output = offline_reconstruction.check_offline(data, input_path.parent)
        if len(sys.argv) > 3:
            save_output(sys.argv[3], output)
        else:
            print(json.dumps(output, ensure_ascii=False, indent=2))
        return
    if action == 'check':
        print(json.dumps(check(data, read(sys.argv[3])), ensure_ascii=False))
        return
    require(action in ('project', 'handoff'), 'Use project/check/check-offline/handoff')
    output = project(data) if action == 'project' else handoff(data, input_path.parent)
    target = Path(sys.argv[3]).resolve()
    # Exclusive creation preserves historical reviews and every source file.
    save_output(target, output)


if __name__ == '__main__':
    try:
        main()
    except (ValueError, OSError, KeyError, TypeError, IndexError) as error:
        print('Offline gate failed: ' + str(error), file=sys.stderr)
        raise SystemExit(1)
