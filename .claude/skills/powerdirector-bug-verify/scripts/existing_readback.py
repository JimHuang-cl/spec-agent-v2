"""Read-only audit of observed existing publication, never a new-run certificate."""
import hashlib
from pathlib import Path
from urllib.parse import urlparse
import re
from acceptance_scope import qr_summary


def audit(data):
    if not isinstance(data, dict) or not isinstance(data.get('bugs'), list) or not data['bugs']:
        raise ValueError('Observed nonempty bug list required')
    codes = [b['bug'] for b in data['bugs']]
    if len(set(codes)) != len(codes):
        raise ValueError('Duplicate expected Bug Code')
    qr = data.get('qr', {})
    rows = qr.get('rows', [])
    if not isinstance(rows, list) or not all(isinstance(r, dict) for r in rows):
        raise ValueError('Actual QR rows required')
    selected_outside = [r.get('bug') for r in rows if r.get('bug') not in codes and r.get('selected') is True]
    totals = {'OK': 0, 'NG': 0}
    output = []
    for bug in data['bugs']:
        code = bug['bug']
        gaps, limitations = [], []
        url = bug.get('attachment_url', '')
        parsed = urlparse(url)
        if parsed.scheme != 'https' or not parsed.hostname or parsed.username or parsed.password:
            gaps.append('formal attachment URL missing/invalid')
        if bug.get('attachment_saved_observed') is not True:
            gaps.append('attachment row/save not observed')
        comment = bug.get('comment_text', '')
        if type(bug.get('verification_comment_count')) is not int or bug.get('verification_comment_count') != 1 or not isinstance(comment, str) or not url or url not in comment:
            gaps.append('unique existing verification comment with same attachment URL not confirmed')
        path = Path(bug.get('retrieved_path', ''))
        actual_hash = None
        if not path.is_absolute() or not path.is_file():
            gaps.append('actual retrieved HTML missing')
        else:
            raw = path.read_bytes()
            actual_hash = hashlib.sha256(raw).hexdigest()
            if bug.get('sha256') != actual_hash:
                gaps.append('retrieved file changed since observed inventory')
            if code not in raw.decode('utf-8-sig'):
                gaps.append('retrieved HTML Bug Code mismatch')
        baseline = bug.get('upload_original_sha256')
        integrity = 'unknown'
        if isinstance(baseline, str) and re.fullmatch('[a-f0-9]{64}', baseline):
            integrity = 'matches' if actual_hash == baseline else 'mismatch'
            if integrity == 'mismatch':
                gaps.append('original upload/readback bytes mismatch')
        else:
            limitations.append('original upload hash unavailable; retrieved hash is not an upload-original receipt')
        # A retained source can be compared now, while keeping the historical gap.
        retained = bug.get('posthoc_source')
        posthoc = 'not_provided'
        if retained:
            if not isinstance(retained, dict) or not retained.get('provenance_ref'):
                gaps.append('posthoc original-source provenance missing')
            else:
                source = Path(retained.get('path', ''))
                if source.is_absolute() and source.is_file() and path.is_file() and source.samefile(path):
                    posthoc = 'invalid_same_file'
                    gaps.append('posthoc source is the retrieved file or a hardlink alias, not an independent retained original')
                elif source.is_absolute() and source.is_file():
                    posthoc = 'current_bytes_match' if hashlib.sha256(source.read_bytes()).hexdigest() == actual_hash else 'current_bytes_mismatch'
                    if posthoc == 'current_bytes_mismatch':
                        gaps.append('retained-source/current-download byte mismatch')
                else:
                    gaps.append('retained source file missing')
            limitations.append('posthoc comparison does not reconstruct pre-upload observation or publication-v3 lifecycle')
        matching = [r for r in rows if r.get('bug') == code]
        expected = bug.get('qr_result')
        if expected not in ('OK', 'NG', '未完成'):
            gaps.append('explicit expected historical result required')
        if len(matching) != 1 or matching[0].get('selected') is not True or matching[0].get('result') != expected:
            gaps.append('QR row missing/duplicate/unselected/result mismatch')
        if expected in totals:
            totals[expected] += 1
        if data.get('tr', {}).get('rows', {}).get(code) != expected:
            gaps.append('TR result mismatch/missing')
        if url not in qr.get('evidence_urls_in_details', []):
            limitations.append('QR Details missing formal HTML evidence URL')
        for finding in data.get('findings', []):
            if finding.get('bug') == code and finding.get('status') == 'needs_correction':
                limitations.append('recorded report content inconsistency: ' + finding.get('observation', ''))
        output.append({'bug': code, 'readback_confirmed': not gaps, 'gaps': gaps, 'limitations': limitations,
                       'download_sha256': actual_hash, 'upload_integrity': integrity, 'posthoc_comparison': posthoc})
    args = (data.get('historical_observed_build', ''), totals['OK'], totals['NG'])
    batch_gaps = []
    if qr.get('test_result') not in (qr_summary(*args), qr_summary(*args, include_zero=True)):
        batch_gaps.append('QR summary/count/observed-build mismatch')
    if selected_outside:
        batch_gaps.append('QR selected outside scope: ' + ', '.join(map(str, selected_outside)))
    return {'mode': 'existing_read_only', 'remote_actions': [], 'bugs': output, 'batch_gaps': batch_gaps,
            'readback_confirmed': not batch_gaps and all(b['readback_confirmed'] for b in output),
            'new_publication_lifecycle_certified': False,
            'next_action': 'preserve observed limitations; prepare only authorized local follow-up; continue independent checks',
            'limitation': 'No init/begin/reconcile history is synthesized. Actual source observations and semantic review remain required.'}
