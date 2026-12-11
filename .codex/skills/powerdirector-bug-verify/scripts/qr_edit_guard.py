"""Offline plan/readback gate for an authorized edit of one existing QR. No UI/network."""
import copy
import json
import sys
from acceptance_scope import fingerprint, qr_summary, require, text

def check_summary(fields, build):
    require(text(build), 'observed build missing; prepare edit plan again')
    rows = fields['bug_results'].values()
    require(fields['test_result'] == qr_summary(build, sum(v == 'OK' for v in rows),
                                              sum(v == 'NG' for v in rows)),
            'QR Test Result must match observed build and all selected rows and omit zero counts; '
            'regenerate with qr_summary()')

def plan(config):
    before, desired, behavior = config['before'], config['desired_fields'], config['behavior']
    require(all(text(before.get(k)) for k in ('qr_id','tr','run_id','source_ref','observed_at')), 'actual existing QR identity/readback required')
    require(text(config.get('authority_ref')), 'explicit existing-QR correction authority reference required; verify human message')
    require(behavior.get('operation') == 'edit_save' and text(behavior.get('source_ref')), 'edit behavior must be observed separately from Create')
    effect = behavior.get('effect')
    require(effect in ('append_all','replace','none','unknown'), 'unsupported edit comment effect')
    require(text(config.get('observed_build')) and text(config.get('target_build')), 'observed/target builds required')
    old = before['fields']; codes = set(old['bug_results'])
    require(codes and set(desired['bug_results']) == codes and set(desired['reasons']) == codes, 'keep existing QR scope; no extra/held bug')
    require(desired.get('bug_comments') == {c:'' for c in codes}, 'independent bug comments stay blank')
    require(all(v in ('OK','NG') for v in desired['bug_results'].values()), 'only reviewed completed results')
    require(all(text(desired['reasons'][c]) for c in codes), 'full current comment text required for every affected row')
    check_summary(desired, config['observed_build'])
    for c in codes:
        rows = before['comments'][c]
        require(all(text(x.get('id')) and text(x.get('content')) and x.get('kind') in ('current','history') for x in rows), 'inventory all run-owned current/history rows')
        current = [x for x in rows if x['kind']=='current']
        require(len(current)==1 and current[0]['content']==old['reasons'][c], 'reconcile existing duplicate/stale comments before edit')
        require(len({x['id'] for x in rows})==len(rows), 'duplicate identity')
    require(old['test_result'].endswith('('+config['observed_build']+')'), 'do not relabel the observed version')
    version_note = '實測 '+config['observed_build']+('；目標版 '+config['target_build']+' 未實測' if config['target_build'] != config['observed_build'] else '')
    history = {c:'【QR 更正同步歷史｜非另一輪驗證】'+before['qr_id']+'／'+c+'\n修改既有 QR 自動產生此列；本案 '+old['bug_results'][c]+' → '+desired['bug_results'][c]+'。完整目前結論見原驗證留言的更正版。'+version_note+'。此列不是新的產品實測。' for c in sorted(codes)} if effect=='append_all' else {}
    return {'schema':'pdr-qr-edit-v1','status':'blocked' if effect=='unknown' else 'prepared','authority_ref':config['authority_ref'],
            'before':copy.deepcopy(before),'behavior':copy.deepcopy(behavior),'desired_fields':copy.deepcopy(desired),
            'observed_build':config['observed_build'],
            'payload_sha256':fingerprint(desired),'history_texts':history,
            'next_action':'read applicable edit behavior; do not probe by saving' if effect=='unknown' else 'persist begin; Save the same QR once; reconcile automatic rows before Modify; never Create/add-comment/delete',
            'limitation':'Offline plan is not authority, remote success, or permission to retest.'}

def reconcile(prepared, actual):
    require(prepared.get('schema')=='pdr-qr-edit-v1' and prepared.get('status')=='prepared', 'checked edit plan required')
    require(fingerprint(prepared['desired_fields'])==prepared['payload_sha256'], 'edit plan drift')
    before=prepared['before']; desired=prepared['desired_fields']
    check_summary(desired, prepared.get('observed_build'))
    require(all(actual.get(k)==before[k] for k in ('qr_id','tr','run_id')), 'must reuse same QR/TR/run')
    require(text(actual.get('source_ref')) and text(actual.get('observed_at')), 'actual saved readback required')
    require(actual.get('saved') is True and actual.get('fields')==desired, 'full saved QR fields differ/missing')
    codes=set(desired['bug_results']);require(set(actual['comments'])==codes,'audit every affected bug, including unchanged rows')
    for c in codes:
        oldrows=before['comments'][c]; rows=actual['comments'][c]
        require(len({x['id'] for x in rows})==len(rows),'duplicate final identity')
        current=[x for x in rows if x.get('kind')=='current']
        require(len(current)==1 and current[0].get('content')==desired['reasons'][c], 'exactly one full current comment required')
        oldcurrent=next(x for x in oldrows if x['kind']=='current')
        if current[0]['id']!=oldcurrent['id']:
            lineage=actual.get('modify_lineage',{}).get(c,{})
            require(lineage.get('from_id')==oldcurrent['id'] and lineage.get('to_id')==current[0]['id'] and lineage.get('old_retired') is True and text(lineage.get('source_ref')), 'actual original-comment Modify lineage required, not a new post')
        prior=[x for x in oldrows if x['kind']=='history']
        require(all(x in rows for x in prior), 'preserve prior history verbatim')
        extra=[x for x in rows if x['id'] not in {p['id'] for p in prior} and x is not current[0]]
        if prepared['behavior']['effect']=='append_all':
            require(len(extra)==1 and extra[0].get('kind')=='history' and extra[0].get('content')==prepared['history_texts'][c], 'auto row must be history-only, not duplicate full conclusion')
        else: require(not extra, 'unexpected automatic comment; stop and reconcile, never delete/resend')
        require(actual['tr_results'].get(c)==desired['bug_results'][c], 'TR result mismatch')
    return {'status':'confirmed','qr_id':before['qr_id'],'payload_sha256':prepared['payload_sha256'],
            'source_ref':actual['source_ref'],'observed_at':actual['observed_at'],'current_comments':len(codes),
            'history_rows_added':len(prepared['history_texts']),'limitation':'Recorded UI observations only; no new publication or product execution.'}

if __name__=='__main__':
    try:
        action=sys.argv[1]; config=json.loads(open(sys.argv[2],encoding='utf-8-sig').read())
        require(action in ('plan','check'),'use plan/check')
        result=plan(config) if action=='plan' else reconcile(config['plan'],config['actual'])
        print(json.dumps(result,ensure_ascii=False,indent=2))
    except (ValueError,KeyError,TypeError,IndexError,OSError) as e:
        print('QR edit gate: '+str(e),file=sys.stderr);raise SystemExit(1)
