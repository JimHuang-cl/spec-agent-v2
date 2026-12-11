"""Check recorded semantic judgments and their byte/context bindings, not vision.

Reviewers must inspect native evidence. This module cannot establish truth or authority.
"""
import hashlib
import json
from pathlib import Path


def require(ok, message):
    if not ok:
        raise ValueError('Evidence review: ' + message)


def nonempty(value):
    return isinstance(value, str) and bool(value.strip())


def claim_hash(claim):
    return hashlib.sha256(json.dumps(claim, ensure_ascii=False, sort_keys=True,
                                     separators=(',', ':')).encode('utf-8')).hexdigest()


def claims(bug, strict=False, execution_strict=False):
    """Every executed assertion, including negative old-version and extension results."""
    rows = []
    for step in bug['steps']:
        if step['completed']:
            require(step.get('effective') is True, 'completed step must be observed effective: ' + step['id'])
            rows.append(('step:' + step['id'], step, step['evidence'], 'original', bug['build']))
    done = {s['id'] for s in bug['steps'] if s['completed'] and s.get('effective') is True}
    for point in bug['checkpoints']:
        if point['status'] != 'unknown':
            dependencies = point.get('step_ids')
            require(isinstance(dependencies, list) and dependencies and
                    all(isinstance(i, str) and i in done for i in dependencies),
                    'checkpoint needs effective original steps: ' + point['id'])
            rows.append(('checkpoint:' + point['id'], point, point['evidence'], 'original', bug['build']))
    if bug['status'] in ('PASS', 'FAIL'):
        summary = {k: bug.get(k) for k in ('status', 'result', 'limitations', 'scope', 'attempts', 'build')}
        if execution_strict:
            summary['problem'] = bug.get('problem')
        if strict:
            summary.update({k: bug.get(k, 0) if k in ('rechecks', 'reopens') else bug.get(k) for k in ('bug', 'rechecks', 'reopens')})
        evidence = sorted({ref for p in bug['checkpoints'] if p['status'] != 'unknown' for ref in p['evidence']})
        rows.append(('summary', summary, evidence, 'original', bug['build']))
    if bug['old']['status'] in ('reproduced', 'not_reproduced'):
        rows.append(('old', bug['old'], bug['old']['evidence'], 'old', bug['old']['build']))
    if bug['extension_status'] in ('PASS', 'FAIL'):
        claim = {k: v for k, v in bug.items() if k.startswith('extension_')}
        rows.append(('extension', claim, bug['extension_evidence'], 'extension', bug['build']))
    if execution_strict:
        execution = dict(bug.get('execution', {}))
        execution['expected_refs'] = execution.get('original_source_refs', []) + execution.get('fix_source_refs', [])
        evidence = execution.get('environment_refs', []) + execution.get('materials_review_refs', []) + execution.get('anomaly_review_refs', [])
        rows.append(('execution', execution, list(dict.fromkeys(evidence)), 'original', bug['build']))
        for anomaly in bug.get('execution', {}).get('anomalies', []):
            search = anomaly.get('known_search', {})
            rows.append(('anomaly_search:' + str(anomaly.get('id')), search, search.get('source_refs', []), 'original', bug['build']))
    return rows


def validate_review(data):
    require(data.get('evidence_policy') == 'semantic-v1', 'semantic-v1 required')
    for bug in data['bugs']:
        rows = claims(bug, strict=data.get('publication_policy') in ('publication-v2', 'publication-v3'), execution_strict=data.get('publication_policy') == 'publication-v3')
        review = bug.get('evidence_review', {})
        require(isinstance(review, dict), 'review must be an object')
        require(review.get('run_id') == data['run_id'] and review.get('build') == bug['build'],
                'run/build mismatch')
        assets, judgments = review.get('assets'), review.get('judgments')
        require(isinstance(assets, dict) and isinstance(judgments, dict), 'assets/judgments required')
        require(set(judgments) == {r[0] for r in rows}, 'missing or stale judgments')
        for key, claim, evidence, scope, build in rows:
            judgment = judgments[key]
            require(isinstance(judgment, dict) and judgment.get('claim_sha256') == claim_hash(claim),
                    'claim changed: ' + key)
            require(judgment.get('verdict') == 'supported', 'unsupported/unknown judgment: ' + key)
            require(all(nonempty(judgment.get(k)) for k in ('reviewer', 'reviewed_at', 'observation')),
                    'actual reviewer/date/observation required: ' + key)
            locators = judgment.get('locators')
            require(isinstance(locators, dict), 'native evidence locators required: ' + key)
            references = [(ref, scope, build) for ref in evidence]
            references += [(ref, 'expected', None) for ref in claim.get('expected_refs', [])]
            for ref, expected_scope, expected_build in references:
                asset = assets.get(ref)
                require(isinstance(asset, dict) and asset.get('run_id') == data['run_id'] and
                        asset.get('scope') == expected_scope and
                        (expected_build is None or asset.get('build') == expected_build),
                        'evidence context mismatch: ' + ref)
                require(nonempty(locators.get(ref)), 'page/frame/time/line locator missing: ' + ref)
                filename = asset.get('path')
                require(nonempty(filename) and Path(filename).is_absolute(), 'absolute local evidence path required')
                require(Path(filename).is_file(), 'evidence missing: ' + ref)
                actual = hashlib.sha256(Path(filename).read_bytes()).hexdigest()
                require(actual == asset.get('sha256'), 'evidence changed: ' + ref)
    return data
