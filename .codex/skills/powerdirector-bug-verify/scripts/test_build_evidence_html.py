"""Local regression checks; synthetic fixtures are test data, never QA evidence.
Run: python -B -m unittest discover -s scripts -p "test_*.py" -v
"""
import base64
import contextlib
import copy
import importlib.util
import io
import json
from pathlib import Path
import re
import subprocess
import sys
import tempfile
import unittest
import hashlib
from unittest import mock

SPEC = importlib.util.spec_from_file_location("evidence_builder", Path(__file__).with_name("build_evidence_html.py"))
builder = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(builder)


class ReportTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        self.source = self.root / "input.json"
        self.output = self.root / "report.html"
        # 1x1 PNG synthetic test fixture, never used in a real report.
        self.image = self.root / "synthetic.png"
        self.image.write_bytes(base64.b64decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a8mcAAAAASUVORK5CYII="))
        self.data = {"title": "Synthetic test only", "overview": {"problem": "original issue", "expected": "expected state", "verdict": "未完成", "result": "not executed", "limitations": "synthetic fixture", "provenance": "unit test"}, "comparison": [{"item": "target", "baseline": "before", "old": "not tested", "new": "not tested", "basis": "synthetic"}], "images": [{"id": "before", "path": "synthetic.png", "title": "test image", "explanation": "not evidence"}], "evidence_groups": [{"title": "comparison", "conclusion": "no real verdict", "scope": "original", "images": [{"id": "before", "label": "before"}]}], "videos": [], "video_note": "No real video"}

    def run_build(self, data=None, target=None):
        self.source.write_text(json.dumps(self.data if data is None else data), encoding="utf-8")
        with contextlib.redirect_stdout(io.StringIO()):
            builder.build(self.source, target or self.output)
        return (target or self.output).read_text(encoding="utf-8")

    def test_valid_verdicts_and_embedded_bytes(self):
        for verdict in ("OK", "NG", "未完成", "未執行"):
            with self.subTest(verdict=verdict):
                data = copy.deepcopy(self.data)
                data["overview"]["verdict"] = verdict
                result = self.run_build(data)
                self.assertIn(verdict, result)
                embedded = re.search(r"base64,([^']+)", result).group(1)
                self.assertEqual(base64.b64decode(embedded), self.image.read_bytes())

    def test_bad_types(self):
        for field in ("title", "overview", "comparison", "images", "evidence_groups", "sections", "videos"):
            with self.subTest(field=field):
                data = copy.deepcopy(self.data)
                data[field] = None
                with self.assertRaises(ValueError): self.run_build(data)
        for data in ([], None, "invalid"):
            with self.assertRaises(ValueError): self.run_build(data if data is not None else [])

    def test_blank_fields(self):
        for field in ("problem", "expected", "verdict", "result", "limitations", "provenance"):
            with self.subTest(field=field):
                data = copy.deepcopy(self.data)
                data["overview"][field] = " "
                with self.assertRaises(ValueError): self.run_build(data)
        for section, field in (("images", "explanation"), ("comparison", "basis"), ("evidence_groups", "conclusion")):
            data = copy.deepcopy(self.data)
            data[section][0][field] = " "
            with self.assertRaises(ValueError): self.run_build(data)

    def test_group_integrity(self):
        for mutation in ("missing", "duplicate", "unused", "scope"):
            with self.subTest(mutation=mutation):
                data = copy.deepcopy(self.data)
                if mutation == "missing": data["evidence_groups"][0]["images"][0]["id"] = "absent"
                if mutation == "duplicate": data["evidence_groups"][0]["images"] *= 2
                if mutation == "unused": data["evidence_groups"] = []
                if mutation == "scope": data["evidence_groups"][0]["scope"] = "wrong"
                with self.assertRaises(ValueError): self.run_build(data)

    def test_explicit_pair_orders_old_left_and_numbers_by_reading_order(self):
        data = copy.deepcopy(self.data)
        data['images'] = [dict(data['images'][0], id='new'), dict(data['images'][0], id='old')]
        data['evidence_groups'][0].update(layout='comparison', images=[
            {'id':'new','label':'New right','side':'new'}, {'id':'old','label':'Old left','side':'old'}])
        text = self.run_build(data)
        self.assertLess(text.index('Old left'),text.index('New right'))
        self.assertRegex(text, r"id='figure-1'.*?Old left")
        self.assertRegex(text, r"id='figure-2'.*?New right")

    def test_comparison_rejects_missing_or_duplicate_side(self):
        for items in ([{'id':'before','label':'old','side':'old'}],
                      [{'id':'before','label':'old','side':'old'},{'id':'before','label':'also old','side':'old'}]):
            data = copy.deepcopy(self.data)
            data['evidence_groups'][0].update(layout='comparison',images=items)
            with self.assertRaisesRegex(ValueError,'Comparison requires'): self.run_build(data)

    def test_original_extension_environment_are_separate_and_in_reading_order(self):
        data = copy.deepcopy(self.data)
        data['images'] = [dict(data['images'][0],id=k) for k in ('env','ext','orig')]
        data['evidence_groups'] = [{'title':k,'conclusion':'Synthetic only','scope':scope,'layout':'single',
            'images':[{'id':k,'label':k+' label'}]} for k,scope in [('env','environment'),('ext','extension'),('orig','original')]]
        text = self.run_build(data)
        self.assertLess(text.index("id='evidence-original'"),text.index("id='evidence-extension'"))
        self.assertLess(text.index("id='evidence-extension'"),text.index("id='evidence-environment'"))
        self.assertRegex(text,r"id='figure-1'.*?orig label")

    def test_new_only_sequence_has_no_comparison_badge(self):
        data = copy.deepcopy(self.data)
        data['evidence_groups'][0].update(scope='extension',layout='sequence',conditions='New build only')
        text = self.run_build(data)
        self.assertIn("data-layout='sequence'",text)
        self.assertNotIn("<span class='evidence-side'>",text)

    def test_default_layout_uses_declared_old_new_roles_and_reorders_reading(self):
        data = copy.deepcopy(self.data)
        data['images'] = [dict(data['images'][0],id='new'),dict(data['images'][0],id='old')]
        data['evidence_groups'][0]['images'] = [
            {'id':'new','label':'Right new','side':'new'}, {'id':'old','label':'Left old','side':'old'}]
        output = self.run_build(data)
        self.assertIn("data-layout='comparison'",output)
        self.assertLess(output.index('Left old'),output.index('Right new'))
        self.assertRegex(output,r"id='figure-1'.*?Left old")

    def test_default_missing_version_roles_do_not_guess_a_pair(self):
        data = copy.deepcopy(self.data)
        self.assertIn("data-layout='single'",self.run_build(data))
        data['images'].append(dict(data['images'][0],id='next'))
        data['evidence_groups'][0]['images'].append({'id':'next','label':'unidentified second observation'})
        output = self.run_build(data)
        self.assertIn("data-layout='sequence'",output)
        self.assertNotIn("<span class='evidence-side'>",output)

    def test_legacy_gallery_remains_explicit_opt_in(self):
        data = copy.deepcopy(self.data)
        data['evidence_groups'][0]['layout'] = 'gallery'
        self.assertIn("data-layout='gallery'",self.run_build(data))

    def test_default_cannot_mix_multiple_old_new_checkpoints_in_one_pair(self):
        data = copy.deepcopy(self.data)
        data['images'] = [dict(data['images'][0],id=k) for k in ('old1','new1','old2','new2')]
        data['evidence_groups'][0]['images'] = [
            {'id':k,'label':k,'side':'old' if k.startswith('old') else 'new'} for k in ('old1','new1','old2','new2')]
        with self.assertRaisesRegex(ValueError,'Comparison requires'): self.run_build(data)

    def test_new_only_honestly_labels_scope_and_removes_old_table_column(self):
        data=copy.deepcopy(self.data)
        data.update(verification_mode='new_only',old_verification={'status':'skipped','reason':'Synthetic user chose new-only','authorization_refs':['SYNTHETIC-MESSAGE']})
        del data['comparison'][0]['old']
        output=self.run_build(data)
        self.assertIn('新版原案：未完成',output)
        self.assertIn('舊版未驗證',output)
        self.assertIn('SYNTHETIC-MESSAGE',output)
        self.assertNotIn('<th>舊版原問題</th>',output)
        self.assertIn("data-layout='single'",output)
        self.assertNotIn("<span class='evidence-side'>舊版",output)

    def test_new_only_rejects_current_old_image_or_missing_skip_reference(self):
        data=copy.deepcopy(self.data)
        data.update(verification_mode='new_only',old_verification={'status':'skipped','reason':'Synthetic skip'})
        with self.assertRaisesRegex(ValueError,'authorization references'):self.run_build(data)
        data['old_verification']['authorization_refs']=['SYNTHETIC']
        data['evidence_groups'][0]['images'][0]['side']='old'
        with self.assertRaisesRegex(ValueError,'cannot label images'):self.run_build(data)

    def test_reference_is_sourced_baseline_not_a_tested_old_build(self):
        data=copy.deepcopy(self.data)
        data.update(verification_mode='new_only',old_verification={'status':'not_run','reason':'Synthetic draft only'})
        data['images'].append(dict(data['images'][0],id='new'))
        data['evidence_groups'][0].update(layout='reference',images=[
            {'id':'new','side':'new','label':'Synthetic actual new'},
            {'id':'before','side':'baseline','label':'Synthetic spec','source_ref':'SYNTHETIC SPEC'}])
        output=self.run_build(data)
        self.assertLess(output.index('<h4>Synthetic spec'),output.index('<h4>Synthetic actual new'))
        self.assertIn('基準來源（非本次舊版實測）',output)
        self.assertNotIn("<span class='evidence-side'>舊版",output)
        del data['evidence_groups'][0]['images'][1]['source_ref']
        with self.assertRaisesRegex(ValueError,'source_ref'):self.run_build(data)

    def test_video_urls(self):
        invalid = ("javascript:alert(1)", "http://example.com/video", "https://", "https://user:secret@example.com/video", "https://example.com/a b", "https://example.com:invalid/video", "https://example.com:99999/video")
        for url in invalid:
            with self.subTest(url=url):
                data = copy.deepcopy(self.data)
                data["videos"] = [{"name": "test.mp4", "purpose": "test", "url": url}]
                with self.assertRaises(ValueError): self.run_build(data)
        for url in ("", "https://example.com:443/video.mp4"):
            data = copy.deepcopy(self.data)
            data["videos"] = [{"name": "test.mp4", "purpose": "test", "url": url}]
            self.run_build(data)

    def test_note_visible_with_or_without_images(self):
        for with_images in (True, False):
            data = copy.deepcopy(self.data)
            data["evidence_note"] = "IMPORTANT_GAP"
            if not with_images:
                data["images"], data["evidence_groups"] = [], []
            self.assertIn("IMPORTANT_GAP", self.run_build(data))
        data.pop("evidence_note")
        with self.assertRaises(ValueError): self.run_build(data)

    def test_escaping(self):
        data = copy.deepcopy(self.data)
        data["overview"]["result"] = "<script>alert(1)</script>"
        result = self.run_build(data)
        self.assertNotIn("<script>", result)
        self.assertIn("&lt;script&gt;", result)

    def test_input_and_image_protection(self):
        for target in (self.source, self.image):
            original = target.read_bytes() if target.exists() else None
            with self.assertRaises(ValueError): self.run_build(target=target)
            if target == self.image: self.assertEqual(target.read_bytes(), original)
        link = self.root / "image-link.html"
        try: link.hardlink_to(self.image)
        except OSError as error: self.skipTest("Hard links unavailable: " + str(error))
        original = self.image.read_bytes()
        with self.assertRaises(ValueError): self.run_build(target=link)
        self.assertEqual(self.image.read_bytes(), original)

    def test_encoding_failure_preserves_existing(self):
        self.output.write_bytes(b"previous report")
        data = copy.deepcopy(self.data)
        data["overview"]["result"] = "\ud800"
        with self.assertRaises(UnicodeError): self.run_build(data)
        self.assertEqual(self.output.read_bytes(), b"previous report")

    def test_replace_failure_preserves_existing_and_cleans_temp(self):
        self.output.write_bytes(b"previous report")
        with mock.patch.object(builder.os, "replace", side_effect=OSError("simulated failure")):
            with self.assertRaises(OSError): self.run_build()
        self.assertEqual(self.output.read_bytes(), b"previous report")
        self.assertEqual(list(self.root.glob(".evidence-*.tmp")), [])

    def test_missing_or_unrecognized_image(self):
        for content in (None, b"not an image"):
            if content is None: self.image.unlink()
            else: self.image.write_bytes(content)
            with self.assertRaises((OSError, ValueError)): self.run_build()

    def test_cli_error_is_actionable(self):
        self.source.write_text("not JSON", encoding="utf-8")
        result = subprocess.run([sys.executable, "-B", str(Path(builder.__file__)), str(self.source), str(self.output)], capture_output=True, text=True, encoding="utf-8")
        self.assertEqual(result.returncode, 1)
        self.assertIn("Cannot build evidence report:", result.stderr)
        self.assertNotIn("Traceback", result.stderr)
        self.assertFalse(self.output.exists())

    def test_annotation_preserves_original_image_and_hash(self):
        data = copy.deepcopy(self.data)
        data['images'][0]['regions'] = [{'x':10, 'y':20, 'width':30, 'height':40, 'role':'old_issue', 'label':'舊版異常'}]
        original = self.image.read_bytes()
        result = self.run_build(data)
        self.assertEqual(base64.b64decode(re.search(r"base64,([^']+)", result).group(1)), original)
        self.assertEqual(self.image.read_bytes(), original)
        self.assertIn(hashlib.sha256(original).hexdigest(), result)
        self.assertIn('原問題觀察：舊版異常', result)
        self.assertIn('left:10%;top:20%;width:30%;height:40%', result)

    def test_regions_reject_invalid_geometry_and_role(self):
        base = {'x':10, 'y':20, 'width':30, 'height':40, 'role':'new_state', 'label':'新版'}
        for key, value in [('x',-1),('x',True),('x',float('nan')),('y',float('inf')),('width',0),('height',-1),('width',95),('role','unknown'),('label',' ')]:
            with self.subTest(key=key, value=value):
                data = copy.deepcopy(self.data)
                region = dict(base, **{key:value})
                data['images'][0]['regions'] = [region]
                with self.assertRaises(ValueError): self.run_build(data)

    def test_annotation_labels_are_escaped_not_executable(self):
        data = copy.deepcopy(self.data)
        data['images'][0]['regions'] = [{'x':0, 'y':0, 'width':100, 'height':100, 'role':'new_state', 'label':'</span><script>alert(1)</script>'}]
        result = self.run_build(data)
        self.assertNotIn('<script>alert(1)</script>', result)
        self.assertIn('&lt;script&gt;alert(1)&lt;/script&gt;', result)
        self.assertEqual(result.count("<script id='evidence-viewer-script'>"), 1)

    def test_self_contained_viewer_and_no_annotation_fallback(self):
        result = self.run_build()
        self.assertNotIn('本圖未標註確認位置', result)
        self.assertIn('<noscript>', result)
        self.assertIn('id="viewer-viewport"', result)
        self.assertIn('原始大小 100%', result)
        self.assertIn('適合視窗', result)
        self.assertNotIn('<script src=', result)
        self.assertNotIn('<link ', result)
        self.assertNotIn('fetch(', result)

    def test_callouts_have_external_labels_arrows_and_neutral_colour(self):
        data = copy.deepcopy(self.data)
        data['images'][0]['regions'] = [{'x':20, 'y':30, 'width':10, 'height':10, 'role':'new_state', 'label':'確認內容'}]
        result = self.run_build(data)
        self.assertIn("class='callout-rail'", result)
        self.assertIn("class='callout-arrows'", result)
        self.assertIn("data-region='1'", result)
        self.assertIn('#2467a8', result)
        self.assertNotIn('#d71920', result)
        self.assertNotIn('顯示紅框', result)

    def test_unannotated_image_uses_specific_focus_not_generic_warning(self):
        data = copy.deepcopy(self.data)
        data['images'][0]['focus'] = '檢查自訂色塊與操作前是否一致'
        result = self.run_build(data)
        self.assertIn('判讀重點：檢查自訂色塊', result)
        self.assertNotIn('不推測紅框', result)
        data['images'][0]['focus'] = ' '
        with self.assertRaises(ValueError): self.run_build(data)

    def test_missing_viewer_asset_preserves_old_report(self):
        self.output.write_bytes(b'previous report')
        original_read = Path.read_text
        def missing(path, *args, **kwargs):
            if path.name == 'evidence-viewer.js':
                raise FileNotFoundError('missing viewer asset')
            return original_read(path, *args, **kwargs)
        with mock.patch.object(Path, 'read_text', missing):
            with self.assertRaises(FileNotFoundError): self.run_build()
        self.assertEqual(self.output.read_bytes(), b'previous report')


if __name__ == "__main__":
    unittest.main()
