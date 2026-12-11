"""Offline, opt-in acceptance scope; retain original observations and statuses."""
import hashlib
import json

def require(ok, message):
    if not ok: raise ValueError('Acceptance scope: ' + message)

def text(x): return isinstance(x, str) and bool(x.strip())
def fingerprint(value):
    return hashlib.sha256(json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(',', ':')).encode()).hexdigest()

def observation(bug, ref):
    if ref == 'extension':
        return {k: bug.get(k) for k in ('extension_status','extension_result','extension_evidence')}
    matches = [p for p in bug['checkpoints'] if ref == 'checkpoint:' + p['id']]
    require(len(matches) == 1, 'unknown/ambiguous observed branch')
    return matches[0]

def assess(data, bug):
    scope = bug.get('acceptance_scope')
    if scope is None:
        require(data.get('acceptance_policy') != 'source-scope-v1', 'record scope for every selected bug')
        return {'status': bug['status'], 'note': ''}
    require(data.get('acceptance_policy') == 'source-scope-v1' and isinstance(scope, dict), 'declare source-scope-v1')
    require(all(text(scope.get(k)) for k in ('reviewer','reviewed_at','rationale')), 'actual scope review required')
    basis = scope.get('basis', [])
    require(isinstance(basis, list) and basis, 'original issue acceptance basis required')
    require(all(isinstance(x, dict) and all(text(x.get(k)) for k in ('id','source_ref','rule','owner','source_date')) for x in basis), 'source wording, owner/date/ref required')
    basis_ids = {x['id'] for x in basis}
    require(len(basis_ids) == len(basis), 'duplicate basis id')
    branches = scope.get('branches')
    require(isinstance(branches,list) and branches, 'explicit branch membership required')
    seen, included, excluded = set(), [], []
    for row in branches:
        require(isinstance(row,dict) and text(row.get('observation_ref')), 'observed branch ref required')
        ref = row['observation_ref']; require(ref not in seen, 'duplicate observed branch'); seen.add(ref)
        require(row.get('membership') in ('included','excluded'), 'membership must be included/excluded')
        require(text(row.get('reason')) and isinstance(row.get('basis_ids'),list) and row['basis_ids'] and set(row['basis_ids']).issubset(basis_ids), 'branch needs applicable source basis')
        observed = observation(bug,ref)
        require(row.get('observation_sha256') == fingerprint(observed), 'changed observation; review again without rewriting history')
        if ref == 'extension':
            state = {'PASS':'passed','FAIL':'failed'}.get(bug['extension_status'],'unknown')
            require(state == 'unknown' or bool(bug.get('extension_evidence')), 'extension proof missing')
        else:
            state = observed['status']
            if row['membership'] == 'included' and state != 'unknown':
                ids = observed.get('step_ids') or [x['id'] for x in bug['steps']]
                require(bool(ids) and set(ids).issubset({x['id'] for x in bug['steps'] if x['completed']}), 'included branch actions incomplete')
        if row['membership'] == 'included': included.append(state)
        else: excluded.append(ref + '：' + observed.get('observation',observed.get('extension_result','')))
    require({'checkpoint:'+p['id'] for p in bug['checkpoints']}.issubset(seen), 'all original checkpoints must have membership')
    require(bool(included), 'excluding everything cannot yield PASS')
    status = 'FAIL' if 'failed' in included else 'INCOMPLETE' if 'unknown' in included else 'PASS'
    require(scope.get('status') == status, 'decision conflicts with included branch observations')
    history = scope.get('correction')
    if status != bug['status'] or history is not None:
        require(isinstance(history,dict) and history.get('from_status') == bug['status'] and all(text(history.get(k)) for k in ('authority_ref','reason','changed_at','previous_record_ref')), 'scope change requires explicit correction authority and retained prior record')
    note = '驗收範圍判定 '+status+'；原實測紀錄 '+bug['status']+'（保留，不改寫）。'+scope['rationale']
    note += '\n原單依據：'+'；'.join(x['source_ref']+' ['+x['owner']+' '+x['source_date']+'] '+x['rule'] for x in basis)
    if excluded: note += '\n範圍外觀察（不計 OK／NG）：'+'；'.join(excluded)
    if history: note += '\n更正歷史：'+history['from_status']+' → '+status+'；'+history['changed_at']+'；'+history['reason']+'；'+history['previous_record_ref']
    note += '\n原始證據／報告保留原判定；目前驗收結論以本範圍說明為準。沒有新增實測。'
    return {'status':status,'note':note}


def qr_summary(build, ok, ng, *, include_zero=False):
    counts = [f"{label}={count}" for label, count in (("OK", ok), ("NG", ng))
              if count or include_zero]
    summary = " [" + " & ".join(counts) + "]" if counts else ""
    return f"Bug Verify{summary} ({build})"
