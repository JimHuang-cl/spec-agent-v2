"""Explicit offline-only material retention policy; never rewrites execution facts.

Default check/project/publication continue to require retained original paths.
Only check-offline constructs this resolver from hash-bound, reviewed records.
"""
import hashlib
import json
from datetime import datetime, timezone
from pathlib import Path


def require(ok, message):
    if not ok:
        raise ValueError('Offline reconstruction: ' + message)


def read(path):
    return json.loads(path.read_text(encoding='utf-8-sig'))


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def bound(binding):
    require(isinstance(binding, dict), 'file binding required')
    path = Path(binding.get('path', ''))
    require(path.is_absolute() and path.is_file() and not path.is_symlink(), 'absolute retained file required')
    require(digest(path) == binding.get('sha256'), 'bound file changed: ' + str(path))
    return path


def stamp(value):
    require(isinstance(value, str), 'timestamp required')
    result = datetime.fromisoformat(value)
    require(result.tzinfo is not None, 'timestamp needs timezone')
    return result


class OfflineMaterials:
    def __init__(self, data, result_path, bindings):
        require(isinstance(bindings, list), 'reconstructions must be an explicit list')
        self.mapping, self.rows = {}, []
        bugs = {b['bug']: b for b in data['bugs']}
        for binding in bindings:
            manifest_path = bound(binding)
            m = read(manifest_path)
            require(m.get('schema') == 'pdr-posthoc-material-reconstruction-v1'
                    and m.get('mode') == 'posthoc-reconstruction', 'explicit posthoc schema/mode required')
            require(m.get('originals_recovered') is False and m.get('product_retested') is False
                    and m.get('remote_publication_authorized') is False, 'preserve loss/no-retest/no-publication declarations')
            require(m.get('run_id') == data['run_id'] and m.get('build') == data['build']
                    and m.get('bug') in bugs, 'manifest run/build/bug mismatch')
            require(bound(m['result_binding']).samefile(result_path), 'manifest belongs to another result')
            require(isinstance(m.get('limitations'), list) and m['limitations']
                    and all(isinstance(s, str) and s.strip() for s in m['limitations']), 'visible reconstruction limitations required')
            bug = bugs[m['bug']]
            history_path = bound(m['historical_materials'])
            assets = bug['evidence_review']['assets']
            require(any(ref in assets and Path(assets[ref]['path']) == history_path
                        and assets[ref].get('sha256') == digest(history_path)
                        and assets[ref].get('run_id') == data['run_id']
                        and assets[ref].get('build') == data['build']
                        and assets[ref].get('scope') == 'original'
                        for ref in bug['execution']['materials_review_refs']),
                    'history must already be bound as this execution material review asset')
            history = read(history_path)
            require(history.get('bug') == bug['bug'], 'historical bug mismatch')
            require(history.get('reviewed_at') == m['historical_materials'].get('reviewed_at')
                    and stamp(history['reviewed_at']) < stamp(m['first_missing_observation']) < stamp(m['created_at']),
                    'historical review must predate loss and reconstruction')
            require(stamp(m['created_at']) <= datetime.now(timezone.utc), 'reconstruction cannot be dated in the future')
            identities = history.get('identities', [])
            require(isinstance(identities, list) and all(isinstance(r, dict) for r in identities), 'historical identities required')
            historical = {r.get('role'): r for r in identities}
            roles = {'source', 'new'} | ({'old'} if bug['old']['status'] in ('reproduced', 'not_reproduced') else set())
            require(len(historical) == len(identities) and set(historical) == roles, 'exact unique historical roles required')
            require(all(type(r.get('ino')) is int and r['ino'] > 0 and r.get('nlink') == 1 for r in identities)
                    and len({r['ino'] for r in identities}) == len(roles), 'historical independent file identities required')
            originals = bug['execution']['project_copies']
            source = bound(m['source'])
            expected = m['source']['sha256']
            require(source == Path(originals['source']['path']) and source.stat().st_size == m['source'].get('bytes'), 'retained source mismatch')
            for role in roles:
                require(Path(historical[role]['path']) == Path(originals[role]['path'])
                        and historical[role]['sha256'] == originals[role]['sha256'] == expected,
                        'historical path/hash must match unchanged execution and source')
            copies = m.get('copies')
            require(isinstance(copies, list) and copies, 'reconstructed copies required')
            current = [source]
            for row in copies:
                require(isinstance(row, dict), 'copy identity must be an object')
                role = row.get('role')
                key = (bug['bug'], role)
                require(role in roles - {'source'} and key not in self.mapping, 'duplicate/unsupported reconstruction role')
                original = Path(originals[role]['path'])
                require(Path(row['original_path']) == original and not original.exists() and not original.is_symlink()
                        and row.get('original_status') == 'missing-not-recovered', 'only missing originals may be reconstructed')
                path = bound(row)
                require(path.resolve().is_relative_to(manifest_path.parent.resolve())
                        and 'POSTHOC-RECONSTRUCTED' in path.name and path != original, 'use a separate explicitly labelled reconstruction path')
                stat = path.stat()
                require(stat.st_size == row.get('bytes') == m['source']['bytes']
                        and row['sha256'] == expected and stat.st_nlink == row.get('current_nlink') == 1
                        and stat.st_ino == row.get('current_ino'), 'reconstructed bytes/current identity/link count mismatch')
                require(stamp(m['first_missing_observation']) < stamp(row['created_at']) <= stamp(m['created_at']), 'reconstruction creation time must follow loss')
                require(all(not path.samefile(p) for p in current), 'source/old/new must remain physically independent')
                current.append(path)
                self.mapping[key] = path
                self.rows.append({'bug': bug['bug'], 'role': role, 'original_path': str(original),
                                  'original_retention': 'missing', 'offline_material_status': 'posthoc_reconstructed',
                                  'path': str(path), 'sha256': expected, 'historical_identity': historical[role],
                                  'current_identity': {'ino': stat.st_ino, 'nlink': stat.st_nlink},
                                  'manifest': str(manifest_path), 'manifest_sha256': digest(manifest_path)})
        self.used = set()

    def resolve(self, bug, role, original):
        key = (bug, role)
        if key in self.mapping:
            self.used.add(key)
            return self.mapping[key]
        return Path(original['path'])


def check_offline(config, base=None):
    import verification_result as vr
    require(config.get('schema') == 'pdr-offline-check-v1', 'use pdr-offline-check-v1')
    result_path, outgoing_path = bound(config['result']), bound(config['outgoing'])
    data, outgoing = read(result_path), read(outgoing_path)
    require(data.get('publication_policy') == 'publication-v3' and data.get('evidence_policy') == 'semantic-v1',
            'offline reconstruction requires an existing v3 semantic-reviewed result; do not migrate legacy history')
    resolver = OfflineMaterials(data, result_path, config.get('reconstructions', []))
    # All native claims, execution facts, report contracts and exact projection checks
    # still operate on canonical data. Only file resolution is substituted explicitly.
    checked = vr.check(data, outgoing, offline_materials=resolver)
    require(resolver.used == set(resolver.mapping), 'unused reconstruction mapping')
    import publication_gate
    for bug in data['bugs']:
        publication_gate.display_review(bug['html_report'])
    try:
        original_check = {'status': 'passed', 'result': vr.check(data, outgoing)}
    except (ValueError, OSError, KeyError, TypeError) as error:
        original_check = {'status': 'blocked', 'reason': str(error)}
    # Re-read inputs and material bindings after all checks; receipts are current.
    bound(config['result']); bound(config['outgoing'])
    repeated = OfflineMaterials(data, result_path, config.get('reconstructions', []))
    require(repeated.rows == resolver.rows, 'materials changed during offline check')
    for row in config.get('reconstructions', []):
        bound(row)
    material_rows = []
    reconstructed = {(r['bug'], r['role']): r for r in resolver.rows}
    for bug in data['bugs']:
        copies = bug['execution']['project_copies']
        if copies.get('not_applicable') is True:
            material_rows.append({'bug': bug['bug'], 'offline_material_status': 'not_applicable', 'reason': copies['reason']})
            continue
        roles = ('source', 'new') + (('old',) if bug['old']['status'] in ('reproduced', 'not_reproduced') else ())
        for role in roles:
            material_rows.append(reconstructed.get((bug['bug'], role),
                {'bug': bug['bug'], 'role': role, 'original_retention': 'retained',
                 'offline_material_status': 'original_retained', **copies[role]}))
    return {'schema': 'pdr-offline-check-receipt-v1', 'observed_at': datetime.now(timezone.utc).isoformat(),
            'status': 'passed_with_reconstruction' if resolver.rows else 'passed_original_retained',
            'canonical_original_retention_check': original_check, 'offline_check': checked,
            'material_rows': material_rows, 'result_binding': config['result'], 'outgoing_binding': config['outgoing'],
            'originals_recovered': False if resolver.rows else None, 'product_retested': False,
            'publication_authorized': False, 'publication_lifecycle_certified': False,
            'limitation': 'Offline retention check only. Missing originals remain missing; reconstructed files are not runtime evidence. Default publication gates still require original retained paths.'}
