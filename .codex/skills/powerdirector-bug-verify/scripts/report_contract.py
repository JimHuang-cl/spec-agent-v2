"""Bind generated report narrative/native images to the same reviewed result facts."""
import copy
import base64
import hashlib
import html
from html.parser import HTMLParser
import json
from pathlib import Path

MARKER = 'pdr-report-contract'


def digest(value):
    return hashlib.sha256(json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(',', ':')).encode('utf-8')).hexdigest()


def require(ok, message):
    if not ok:
        raise ValueError('Report contract: ' + message)


def facts(data, bug):
    keys = ('problem', 'bug', 'build', 'status', 'attempts', 'rechecks', 'reopens', 'result', 'limitations', 'scope',
            'old', 'steps', 'checkpoints', 'extension_status', 'extension_result', 'extension_seconds', 'extension_time_note')
    return {'schema': 'pdr-report-facts-v1', **{k: data[k] for k in ('run_id', 'tr', 'date', 'build', 'publication')},
            'bug': {k: bug[k] for k in keys if k in bug},
            'native_review_sha256': digest(bug.get('evidence_review')),
            'execution_sha256': digest(bug.get('execution'))}


def canonical_overview(data, bug):
    import publication_gate as pg
    return {'problem': bug['problem'], 'expected': '\n'.join(p['expected'] for p in bug['checkpoints']), 'verdict': {'PASS': 'OK', 'FAIL': 'NG', 'NOT RUN': '未執行'}.get(bug['status'], '未完成'),
            'result': bug['result'], 'limitations': bug['limitations'],
            'provenance': f"{data['run_id']}｜{data['tr']}｜實測 {data['build']}｜{data['date']}" + ('｜' + pg.notice(data) if pg.notice(data) else '')}


def required_media_links(bug):
    import execution_gate
    return {ref: next((link['url'] for link in bug.get('published_evidence', []) if link.get('asset_ref') == ref), '')
            for ref in sorted(execution_gate.media_refs(bug))}


def prepare(input_data, source):
    """Called only for explicit bound input. No rendered file needed at this phase."""
    import verification_result as vr
    import publication_gate as pg
    path = Path(input_data['result_source'])
    if not path.is_absolute():
        path = source.parent/path
    raw = path.read_bytes()
    data = json.loads(raw.decode('utf-8-sig'))
    require(pg.strict(data), 'bound reports require publication-v3 result')
    vr.validate(data, report_ready=False)
    matches = [b for b in data['bugs'] if b['bug'] == input_data.get('bug')]
    require(len(matches) == 1, 'select one exact Bug Code from result')
    bug = matches[0]
    normalized = copy.deepcopy(input_data)
    if bug['old']['status'] in ('skipped','not_run'):
        mode, old_record = 'new_only', {'status':bug['old']['status'], 'reason':bug['old']['note']}
        if bug['old']['status']=='skipped': old_record['authorization_refs']=bug['old']['exception_authorization_refs']
    else:
        mode, old_record = 'comparison', None
    require('verification_mode' not in normalized or normalized['verification_mode']==mode,
            'report mode differs from actual old-version execution status')
    normalized['verification_mode']=mode
    if old_record is not None:
        require('old_verification' not in normalized or normalized['old_verification']==old_record,
                'report old-version limitation/authority differs from result')
        normalized['old_verification']=old_record
    overview = normalized.setdefault('overview', {})
    require(isinstance(overview, dict), 'overview must be an object')
    for key, value in canonical_overview(data, bug).items():
        require(key not in overview or overview[key] == value, 'overview differs from result: ' + key)
        overview[key] = value
    require(bug['bug'] in normalized.get('title', ''), 'report title must identify the exact bug')
    normalized['bound_extension_note'] = f"加測 {bug['extension_status']}：{bug['extension_result']}"
    media_links = required_media_links(bug)
    videos = normalized.setdefault('videos', [])
    require(all(v.get('asset_ref') in bug['evidence_review']['assets'] for v in videos), 'bound video needs exact reviewed asset_ref')
    for ref, url in media_links.items():
        item = next((v for v in videos if v.get('asset_ref') == ref), None)
        if item is None:
            videos.append({'asset_ref': ref, 'name': Path(bug['evidence_review']['assets'][ref]['path']).name,
                           'purpose': '必要動態／音訊判定證據，依原生審核定位播放確認', 'url': url})
        else:
            require(item.get('url', '') == url, 'report video URL differs from exact native asset link')
    # Always show original/extension result and unfinished checkpoints from source.
    normalized.setdefault('sections', []).insert(0, {'title': '統一結果：舊版、原始案例與加測',
        'text': f"舊版 {bug['old'].get('build', '')}：{bug['old']['status']}；{bug['old']['note']}\n"
                f"原始案例 {bug['status']}：{bug['result']}\n加測 {bug['extension_status']}：{bug['extension_result']}\n"
                + '\n'.join('尚缺確認：' + p['expected'] + '；' + p['observation'] for p in bug['checkpoints'] if p['status'] == 'unknown')})
    # Native picture bytes must already belong to this run's reviewed assets.
    assets = bug['evidence_review']['assets']
    baselines = {i['id']:i.get('source_ref') for g in normalized.get('evidence_groups', [])
                 if g.get('layout')=='reference' for i in g.get('images', []) if i.get('side')=='baseline'}
    image_hashes = []
    for image in normalized.get('images', []):
        image_path = Path(image['path'])
        if not image_path.is_absolute():
            image_path = source.parent/image_path
        image_hash = hashlib.sha256(image_path.read_bytes()).hexdigest()
        if image['id'] in baselines:
            baseline_asset=assets.get(baselines[image['id']], {})
            require(baseline_asset.get('sha256')==image_hash and baseline_asset.get('scope')=='expected',
                    'reference baseline must bind its exact reviewed expected/source asset')
        else:
            require(any(a.get('sha256') == image_hash and a.get('scope') != 'expected'
                        and (mode != 'new_only' or a.get('scope') != 'old') for a in assets.values()),
                    'image is not a reviewed native asset: ' + image['id'])
        image_hashes.append(image_hash)
    contract = {'schema': 'pdr-report-contract-v1', 'facts': facts(data, bug),
                'input_sha256': hashlib.sha256(source.read_bytes()).hexdigest(),
                'image_sha256': image_hashes, 'media_links': media_links, 'narrative_sha256': digest(normalized)}
    return normalized, contract, path, raw


def marker(contract):
    raw = json.dumps(contract, ensure_ascii=False, sort_keys=True).replace('<', '\\u003c').replace('>', '\\u003e').replace('&', '\\u0026')
    return f"<script type='application/json' id='{MARKER}'>" + raw + '</script>'


class ContractParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.contracts = []
        self.active = False
        self.payload = ''
        self.image_hashes = []

    def handle_starttag(self, tag, attrs):
        attributes = dict(attrs)
        if tag == 'img':
            uri = attributes.get('src', '')
            require(uri.startswith('data:image/') and ';base64,' in uri, 'native report images must remain embedded')
            raw = base64.b64decode(uri.split(';base64,', 1)[1], validate=True)
            self.image_hashes.append(hashlib.sha256(raw).hexdigest())
        if tag == 'script' and dict(attrs).get('id') == MARKER:
            self.active, self.payload = True, ''

    def handle_data(self, value):
        if self.active:
            self.payload += value

    def handle_endtag(self, tag):
        if tag == 'script' and self.active:
            self.contracts.append(json.loads(self.payload))
            self.active = False


def validate(data, bug, report):
    binding = report.get('historical_result_binding')
    if binding is not None:
        publication = data.get('publication', {})
        require(publication.get('result_origin') == 'historical_reuse', 'historical HTML requires declared result reuse')
        import execution_gate
        execution_gate.require_authority(data, 'reuse_results', [bug['bug']], publication.get('authorization_refs'))
        path = Path(binding.get('path', ''))
        require(path.is_absolute() and path.is_file() and hashlib.sha256(path.read_bytes()).hexdigest() == binding.get('sha256'), 'historical result binding changed/missing')
        source = json.loads(path.read_text(encoding='utf-8-sig'))
        require(source['run_id'] == data['run_id'] and source['tr'] == publication.get('source_tr')
                and source['build'] == data['build'], 'historical report source identity mismatch')
        rows = [b for b in source['bugs'] if b['bug'] == bug['bug']]
        require(len(rows) == 1, 'unique historical report bug required')
        prior = rows[0]
        require(not prior.get('html_report', {}).get('historical_result_binding'), 'nested historical report reuse is unsupported')
        before, after = facts(source, prior), facts(data, bug)
        for key in ('tr', 'publication'):
            before.pop(key); after.pop(key)
        require(before == after, 'historical reuse cannot change tested facts/native review/execution')
        require(all(report.get(k) == prior['html_report'].get(k) for k in ('path', 'sha256', 'input_path', 'consistency_review')),
                'retain exact historical HTML and its review binding')
        return validate(source, prior, prior['html_report'])
    parser = ContractParser()
    parser.feed(Path(report['path']).read_text(encoding='utf-8-sig'))
    require(len(parser.contracts) == 1, 'exactly one generated report contract required; legacy HTML cannot be adopted as new proof')
    contract = parser.contracts[0]
    require(contract.get('schema') == 'pdr-report-contract-v1' and contract.get('facts') == facts(data, bug),
            'report contains stale/different result facts')
    require(contract.get('media_links') == required_media_links(bug), 'required video URLs changed/missing from generated report; regenerate')
    require(sorted(parser.image_hashes) == sorted(contract.get('image_sha256', [])), 'embedded native image bytes differ from reviewed report input')
    input_path = Path(report.get('input_path', ''))
    require(input_path.is_absolute() and input_path.is_file(), 'retain report input JSON')
    require(hashlib.sha256(input_path.read_bytes()).hexdigest() == contract.get('input_sha256'), 'report narrative input changed')
    review = report.get('consistency_review', {})
    require(isinstance(review, dict) and isinstance(review.get('findings'), list),
            'explicit narrative consistency findings required; inspect text/captions before recording an empty list')
    require(not review['findings'], 'unresolved narrative consistency findings block publication; correct and regenerate the report')
    require(isinstance(review, dict) and review.get('verdict') == 'supported'
            and review.get('facts_sha256') == digest(contract['facts'])
            and review.get('input_sha256') == contract['input_sha256']
            and review.get('artifact_sha256') == report['sha256']
            and all(isinstance(review.get(k), str) and review[k].strip() for k in ('reviewer', 'reviewed_at', 'observation', 'source_ref')),
            'actual narrative/result consistency review required; do not copy a reviewed flag')
    # The reviewer inspects all authored captions/comparisons as well as canonical summary.
    require(report.get('reviewed') is True, 'native report inspection required')
    return contract
