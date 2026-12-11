"""Build a single-file evidence report: python build_evidence_html.py input.json output.html."""
import base64
import hashlib
import html
import json
import math
import os
import tempfile
from pathlib import Path
import sys
from urllib.parse import urlparse


def esc(value):
    return html.escape(str(value), quote=True)


def group_layout(group):
    """Use declared evidence roles, never guess versions from names or pixels."""
    if 'layout' in group:
        return group['layout']
    items = group.get('images', [])
    roles = {i.get('side') for i in items if isinstance(i, dict)}
    if 'old' in roles and 'new' in roles:
        return 'comparison'
    return 'single' if len(items) == 1 else 'sequence'


def validate(data):
    def obj(value, label):
        if not isinstance(value, dict):
            raise ValueError(label + " must be an object")
    def text(value, label):
        if not isinstance(value, str) or not value.strip():
            raise ValueError(label + " must be a nonblank string")
    def rows(key):
        value = data.get(key, [])
        if not isinstance(value, list):
            raise ValueError(key + " must be an array")
        for item in value:
            obj(item, key + " item")
        return value
    obj(data, "input")
    text(data.get("title"), "title")
    obj(data.get("overview"), "overview")
    for key in ("summary", "video_note", "evidence_note"):
        if key in data:
            text(data[key], key)
    for key, fields in (("comparison", ("item", "baseline", "new", "basis") if data.get('verification_mode')=='new_only' else ("item", "baseline", "old", "new", "basis")),
                        ("images", ("id", "path", "title", "explanation")),
                        ("sections", ("title", "text")),
                        ("videos", ("name", "purpose")),
                        ("evidence_groups", ("title", "conclusion", "scope"))):
        for row in rows(key):
            for field in fields:
                text(row.get(field), key + "." + field)
    for image in data.get("images", []):
        for key in ("focus", "annotation_note"):
            if key in image:
                text(image[key], "image." + key)
        regions = image.get("regions", [])
        if not isinstance(regions, list):
            raise ValueError("image.regions must be an array")
        for region in regions:
            obj(region, "region")
            text(region.get("label"), "region.label")
            if region.get("role") not in ("old_issue", "new_state", "other"):
                raise ValueError("region.role must identify old_issue / new_state / other")
            for field in ("x", "y", "width", "height"):
                value = region.get(field)
                if type(value) not in (int, float) or not math.isfinite(value):
                    raise ValueError("region." + field + " must be a finite number in percent")
            if not (0 <= region["x"] < 100 and 0 <= region["y"] < 100
                    and region["width"] > 0 and region["height"] > 0
                    and region["x"] + region["width"] <= 100
                    and region["y"] + region["height"] <= 100):
                raise ValueError("Region must remain inside the original image (0..100 percent)")
    for group in data.get("evidence_groups", []):
        layout = group_layout(group)
        if layout not in ('comparison', 'reference', 'sequence', 'single', 'gallery'):
            raise ValueError('Unknown evidence group layout')
        if 'conditions' in group:
            text(group['conditions'], 'group.conditions')
        if not isinstance(group.get("images"), list):
            raise ValueError("group.images must be an array")
        for item in group["images"]:
            obj(item, "group image")
            text(item.get("id"), "group image.id")
            text(item.get("label"), "group image.label")
            if 'side' in item and item['side'] not in ('old', 'new', 'baseline'):
                raise ValueError('Declared image side must be old, new or baseline')
            if item.get('side') == 'baseline' and layout != 'reference':
                raise ValueError('Baseline source requires explicit reference layout, never an old-build label')
        if layout == 'reference':
            if len(group['images']) != 2 or {i.get('side') for i in group['images']} != {'baseline','new'}:
                raise ValueError('Reference requires one baseline source and one new observation')
            for item in group['images']:
                if item['side'] == 'baseline': text(item.get('source_ref'), 'baseline.source_ref')
        if layout == 'comparison' and (len(group['images']) != 2 or {i.get('side') for i in group['images']} != {'old', 'new'}):
            raise ValueError('Comparison requires one explicit old and one new image of the same checkpoint; use single/sequence for missing evidence')
        if layout == 'single' and len(group['images']) != 1:
            raise ValueError('Single layout requires exactly one image')
    for video in data.get("videos", []):
        url = video.get("url", "")
        if not isinstance(url, str):
            raise ValueError("video.url must be a string")
        if url:
            parsed = urlparse(url)
            # Accessing port validates numeric syntax and the 0..65535 range.
            parsed.port
            if (parsed.scheme != "https" or not parsed.hostname or parsed.username
                    or parsed.password or any(char.isspace() for char in url)):
                raise ValueError("Video link must be a formal HTTPS attachment URL without credentials")
    if not data.get("images"):
        text(data.get("evidence_note"), "evidence_note (no images)")
    if data.get('verification_mode', 'comparison') not in ('comparison', 'new_only'):
        raise ValueError('verification_mode must be comparison or new_only')
    if data.get('verification_mode') == 'new_only':
        record = data.get('old_verification', {})
        if not isinstance(record, dict) or record.get('status') not in ('skipped','not_run'):
            raise ValueError('New-only report requires explicit unexecuted old status')
        text(record.get('reason'), 'old_verification.reason')
        if record['status'] == 'skipped':
            if not isinstance(record.get('authorization_refs'),list) or not record['authorization_refs'] or not all(isinstance(r,str) and r.strip() for r in record['authorization_refs']):
                raise ValueError('Skipped old report requires actual scoped authorization references, not a layout flag')
        if any(i.get('side') == 'old' for g in data.get('evidence_groups', []) for i in g['images']):
            raise ValueError('New-only report cannot label images as current old-build execution; use baseline/reference for sourced history')


def build(source, target):
    source, target = Path(source), Path(target)
    input_raw = source.read_bytes()
    data = json.loads(input_raw.decode("utf-8-sig"))
    contract, result_path, result_raw = None, None, None
    if isinstance(data, dict) and 'result_source' in data:
        import report_contract
        data, contract, result_path, result_raw = report_contract.prepare(data, source)
    validate(data)
    assets = Path(__file__).resolve().parent.parent / "assets"
    viewer_css = (assets / "evidence-viewer.css").read_text(encoding="utf-8")
    viewer_js = (assets / "evidence-viewer.js").read_text(encoding="utf-8")
    target = target.resolve()
    if target.suffix.lower() not in (".html", ".htm"):
        raise ValueError("Output must use .html or .htm")
    protected = ([result_path.resolve()] if result_path else []) + [source.resolve()] + [(source.parent / image["path"]).resolve() for image in data.get("images", [])]
    if contract:
        result_data = json.loads(result_raw.decode('utf-8-sig'))
        protected += [Path(a['path']).resolve() for b in result_data['bugs'] for a in b['evidence_review']['assets'].values()]
    if target in protected or any(target.exists() and item.exists() and target.samefile(item) for item in protected):
        raise ValueError("Output must not overwrite input JSON or source evidence")
    required = ("problem", "expected", "verdict", "result", "limitations", "provenance")
    overview = data.get("overview", {})
    for key in required:
        if not isinstance(overview.get(key), str) or not overview[key].strip():
            raise ValueError("overview." + key + " is required; unknown facts must be stated explicitly")
    if overview["verdict"] not in ("OK", "NG", "未完成", "未執行"):
        raise ValueError("Use an explicit original-case verdict: OK / NG / 未完成 / 未執行")
    images = data.get("images", [])
    image_ids = [image["id"] for image in images]
    if len(image_ids) != len(set(image_ids)):
        raise ValueError("Image IDs must be unique")
    groups = data.get("evidence_groups", [])
    used = []
    for group in groups:
        for key in ("title", "conclusion", "scope", "images"):
            if not group.get(key):
                raise ValueError("Each evidence group requires " + key)
        if group["scope"] not in ("original", "extension", "environment"):
            raise ValueError("Evidence group scope must be original, extension or environment")
        for item in group["images"]:
            if item.get("id") not in image_ids or not item.get("label"):
                raise ValueError("Each group image needs an existing ID and an observation label")
            used.append(item["id"])
    if (images and not groups) or set(used) != set(image_ids) or len(used) != len(set(used)):
        raise ValueError("Assign each image to exactly one evidence group")
    # Render and number by reading order, never by the input inventory order.
    groups = [g for scope in ('original', 'extension', 'environment') for g in groups if g['scope'] == scope]
    for group in groups:
        if group_layout(group) in ('comparison','reference'):
            group['images'] = sorted(group['images'], key=lambda i: i['side'] == 'new')
    image_map = {image['id']: image for image in images}
    images = [image_map[item['id']] for group in groups for item in group['images']]
    comparisons = data.get("comparison", [])
    new_only = data.get('verification_mode') == 'new_only'
    comparison_fields = ('item','baseline','new','basis') if new_only else ('item','baseline','old','new','basis')
    for row in comparisons:
        for key in comparison_fields:
            if not row.get(key):
                raise ValueError("Each comparison needs " + key)
    if not comparisons:
        raise ValueError("comparison is required; mark untested/unconfirmed cells explicitly")
    parts = ["<!doctype html><html lang='zh-Hant'><meta charset='utf-8'>",
             "<meta name='viewport' content='width=device-width,initial-scale=1'>",
             "<meta name='pdr-evidence-layout' content='verification-comparison-v1'>",
             "<title>" + esc(data["title"]) + "</title>",
             "<style>body{font:17px/1.65 system-ui,sans-serif;color:#182638;background:#f2f5f9;margin:0;overflow-wrap:anywhere}main{max-width:1180px;margin:auto;padding:24px}section,header,details{background:white;padding:24px;margin:18px 0;border-radius:12px}h1{font-size:28px;margin:0 0 12px}h2{font-size:22px;margin:0 0 10px}h3{font-size:18px}img{display:block;max-width:100%;height:auto;margin:12px auto}p{white-space:pre-wrap;margin:8px 0}figcaption{overflow-wrap:anywhere;font-size:13px;color:#465568}a{color:#075ba8}table{border-collapse:collapse;width:100%;font-size:15px}th,td{border:1px solid #cbd5e1;padding:10px;text-align:left;vertical-align:top;white-space:pre-wrap}.table-wrap{overflow:auto}.pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px}figure{margin:0;min-width:0}.verdict{font-size:22px;font-weight:700;border-left:5px solid #245ba5;padding:8px 14px;background:#edf4ff}.limit{background:#fff5dc;padding:10px 14px}.meta{font-size:14px;color:#465568}summary{cursor:pointer;font-weight:700}details section{padding:0}details figure{margin:18px 0}@media(max-width:740px){.pair{grid-template-columns:1fr}main{padding:12px}section,header,details{padding:16px}}@media print{body{background:white}main{padding:0}.pair{grid-template-columns:1fr}figure{break-inside:avoid}details{display:block}}</style><main>",
             "<header><h1>" + esc(data["title"]) + "</h1>",
             "<h2>原來的問題</h2><p>" + esc(overview["problem"]) + "</p>",
             "<h2>修好後應該怎樣</h2><p>" + esc(overview["expected"]) + "</p>",
             "<div class='verdict'>" + ('新版原案：' if new_only else '原始案例：') + esc(overview["verdict"]) + "</div><p>" + esc(overview["result"]) + "</p>",
             ("<p class='limit old-not-executed'>舊版未驗證：" + esc(data['old_verification']['reason']) + ('｜略過授權來源：' + esc('、'.join(data['old_verification']['authorization_refs'])) if data['old_verification']['status']=='skipped' else '｜未執行紀錄本身不是略過授權；執行仍須適用授權。') + '｜本報告不宣稱完成修復前後對照。</p>' if new_only else ''),
             ("<p class='bound-extension'>" + esc(data["bound_extension_note"]) + "</p>" if contract else ""),
             "<p class='limit'>判讀限制：" + esc(overview["limitations"]) + "</p><p class='meta'>紀錄來源：" + esc(overview["provenance"]) + "</p></header>",
             "<section><h2>" + ('預期基準與新版實際結果' if new_only else '操作前、舊版與新版的差異') + "</h2><div class='table-wrap'><table><thead><tr><th>觀察位置</th><th>操作前／預期基準</th>" + ('' if new_only else '<th>舊版原問題</th>') + "<th>新版實際結果</th><th>依據／限制</th></tr></thead><tbody>"]
    for row in comparisons:
        parts.append("<tr>" + "".join("<td>" + esc(row[key]) + "</td>" for key in comparison_fields) + "</tr>")
    parts.append("</tbody></table></div></section>")
    parts.append("<style>.reference-pair{grid-template-columns:minmax(0,1fr)}.reference-heading,.reference-media{min-width:0}.reference-controls .image-controls{margin:0}@supports(grid-template-rows:subgrid){@media screen and (min-width:741px){.reference-pair{grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:repeat(4,auto);row-gap:10px}.reference-pair>.image-card{display:grid;grid-row:span 4;grid-template-rows:subgrid;align-items:start}}}</style>")
    parts.append("<style>.evidence-group{border-top:1px solid #d8e2ee;padding:22px 0}.evidence-group:first-of-type{border:0}.evidence-conclusion{border-left:4px solid #245ba5;padding:8px 12px;background:#f0f5fc}.image-card{border:1px solid #d8e2ee;border-radius:8px;padding:12px;background:#fafcff}.image-card h4{margin:4px 0;font-size:16px}.evidence-side{display:inline-block;font-size:13px;font-weight:700;padding:2px 10px;background:#e5edf7;border-radius:4px}.sequence,.single{display:grid;grid-template-columns:minmax(0,1fr);gap:20px;max-width:900px;margin:auto}.evidence-nav{display:flex;gap:12px;flex-wrap:wrap;padding:12px 0}.group-conditions{font-size:14px;color:#465568}.image-card figcaption{font-size:14px;line-height:1.6;margin-top:10px}@media(max-width:740px){.image-card{padding:10px}.pair{gap:20px}}</style>")
    parts.append("<nav class='evidence-nav' aria-label='證據閱讀順序'>" + ''.join("<a href='#evidence-" + scope + "'>" + label + "</a>" for scope, label in (('original','新版原案' if new_only else '原案對照'),('extension','加測'),('environment','版本與環境')) if any(g['scope'] == scope for g in groups)) + "</nav>")
    parts.append("<style>" + viewer_css + "</style><noscript><p>圖片互動需啟用 JavaScript；未啟用時，原圖下方列出完整圖說，不顯示框線與箭頭。原始圖片與雜湊仍可閱讀。藍色注意區域為獨立說明圖層，不代表測試失敗，也不是原圖內容。</p></noscript>")
    figures, originals = {}, []
    if data.get("evidence_note"):
        parts.append("<section><h2>證據說明與缺口</h2><p>" + esc(data["evidence_note"]) + "</p></section>")
    for index, image in enumerate(images, 1):
        path = Path(image["path"])
        if not path.is_absolute():
            path = source.parent / path
        content = path.read_bytes()
        if content.startswith(b"\x89PNG\r\n\x1a\n"):
            mime = "image/png"
        elif content.startswith(b"\xff\xd8\xff"):
            mime = "image/jpeg"
        elif content[:4] == b"RIFF" and content[8:12] == b"WEBP":
            mime = "image/webp"
        else:
            raise ValueError("Only original PNG/JPEG/WebP evidence images are supported")
        image_tag = "<img alt='" + esc(image["title"]) + "' src='data:" + mime + ";base64," + base64.b64encode(content).decode("ascii") + "'>"
        regions = image.get("regions", [])
        names = {"old_issue": "原問題觀察", "new_state": "新版觀察", "other": "確認重點"}
        overlay = "<div class='annotations' aria-label='說明用注意區域圖層'>"
        if regions:
            overlay += "<div class='callout-rail' tabindex='0' aria-label='圖說，可捲動閱讀'>"
            for number, region in enumerate(regions, 1):
                overlay += "<div class='callout-label' data-label='" + str(number) + "'>" + esc(str(number) + "｜" + names[region["role"]] + "：" + region["label"]) + "</div>"
            overlay += "</div><div class='focus-regions'>"
            for number, region in enumerate(regions, 1):
                style = ";".join(key + ":" + str(region[field]) + "%" for key, field in (("left", "x"), ("top", "y"), ("width", "width"), ("height", "height")))
                overlay += "<div class='focus-region' data-region='" + str(number) + "' style='" + style + "'></div>"
            overlay += "</div><svg class='callout-arrows' xmlns='http://www.w3.org/2000/svg' aria-hidden='true'>"
            for number in range(1, len(regions) + 1):
                overlay += "<g data-callout='" + str(number) + "'><line vector-effect='non-scaling-stroke'/><polygon/></g>"
            overlay += "</svg>"
        overlay += "</div>"
        controls = "<div class='image-controls'><button type='button' class='open-image'>放大檢視</button>"
        if regions:
            controls += "<label><input type='checkbox' class='toggle-regions' checked>顯示注意區域</label>"
        controls += "</div>"
        note = ""
        if image.get("focus"):
            note += "<p class='annotation-note'>判讀重點：" + esc(image["focus"]) + "</p>"
        if image.get("annotation_note"):
            note += "<p class='annotation-note'>定位說明：" + esc(image["annotation_note"]) + "</p>"
        classes = "image-stage has-callouts" if regions else "image-stage"
        interactive = controls + "<div class='" + classes + "'>" + image_tag + overlay + "</div>" + note
        figures[image["id"]] = (index, interactive, image, controls, "<div class='" + classes + "'>" + image_tag + overlay + "</div>" + note)
        originals.append("<p>圖 " + str(index) + "｜" + esc(path.name) + "<br>SHA-256：" + hashlib.sha256(content).hexdigest() + "</p>")
    for scope, heading in (("original", "新版原案的實測證據" if new_only else "原始案例的圖片對照"), ("extension", "延伸測試：另列結果"), ('environment', '版本與環境：證據來源')):
        selected = [group for group in groups if group["scope"] == scope]
        if not selected:
            continue
        parts.append("<section id='evidence-" + scope + "'><h2>" + heading + "</h2>")
        for group in selected:
            layout = group_layout(group)
            parts.append("<article class='evidence-group' data-layout='" + layout + "'><h3>" + esc(group["title"]) + "</h3><p class='evidence-conclusion'><strong>" + esc(group["conclusion"]) + "</strong></p>")
            if group.get('conditions'):
                parts.append("<p class='group-conditions'>對照條件：" + esc(group['conditions']) + "</p>")
            parts.append("<div class='" + ('pair reference-pair' if layout=='reference' else 'pair' if layout in ('comparison', 'gallery') else layout) + "'>")
            for item in group["images"]:
                index, tag, image, controls, media = figures[item["id"]]
                side = "<span class='evidence-side'>" + ('舊版' if item['side'] == 'old' else '基準來源（非本次舊版實測）' if item['side']=='baseline' else '新版') + "</span>" if layout in ('comparison','reference') else ''
                if layout=='reference' and item['side']=='baseline': side += "<p class='group-conditions'>來源：" + esc(item['source_ref']) + '</p>'
                heading=side + "<h4>" + esc(item["label"]) + "</h4>"
                if layout=='reference':
                    content="<div class='reference-heading'>" + heading + "</div><div class='reference-controls'>" + controls + "</div><div class='reference-media'>" + media + '</div>'
                else:
                    content=heading+tag
                parts.append("<figure class='image-card' id='figure-" + str(index) + "'>" + content + "<figcaption>圖 " + str(index) + "｜" + esc(image["explanation"]) + "</figcaption></figure>")
            parts.append("</div></article>")
        parts.append("</section>")
    parts.append("<section><h2>必要影片（獨立附件）</h2>")
    videos = data.get("videos", [])
    if not videos:
        parts.append("<p>" + esc(data.get("video_note", "未提供影片；不得因此宣稱已確認動態行為。")) + "</p>")
    for video in videos:
        url = video.get("url", "")
        if url and (urlparse(url).scheme != "https" or not urlparse(url).netloc):
            raise ValueError("Video link must be a formal HTTPS attachment URL")
        parts.append("<p>" + esc(video["name"]) + "：" + esc(video["purpose"]) + ("<br><a href='" + esc(url) + "'>開啟影片附件</a>" if url else "（待上傳，尚無正式網址）") + "</p>")
    parts.append("</section><details><summary>詳細紀錄：版本、步驟、來源與原始檔資訊</summary>")
    if data.get("summary"):
        parts.append("<p>" + esc(data["summary"]) + "</p>")
    for section in data.get("sections", []):
        parts.append("<section><h3>" + esc(section["title"]) + "</h3><p>" + esc(section["text"]) + "</p></section>")
    parts.extend(originals)
    parts.append("</details></main>")
    parts.append("""<dialog id="image-viewer" aria-labelledby="viewer-title">
<h2 id="viewer-title">圖片檢視</h2>
<div class="viewer-toolbar">
<button type="button" id="viewer-zoom-in">放大＋</button><button type="button" id="viewer-zoom-out">縮小−</button>
<button type="button" id="viewer-fit">適合視窗</button><button type="button" id="viewer-actual">原始大小 100%</button>
<output id="viewer-percent" aria-live="polite">100%</output>
<label><input type="checkbox" id="viewer-regions" checked>顯示注意區域</label>
<button type="button" id="viewer-close">關閉</button></div>
<div id="viewer-viewport" aria-label="圖片檢視區，可拖曳移動"></div>
<p id="viewer-help">按放大／縮小或使用滑鼠滾輪；拖曳移動圖片。按適合視窗還原位置；Esc 關閉。注意區域及箭頭跟隨圖片縮放；圖說位於圖片外，長圖說可獨立捲動閱讀，不改動原圖。</p>
</dialog>""")
    parts.append("<script id='evidence-viewer-script'>" + viewer_js + "</script></html>")
    if contract:
        parts.append(report_contract.marker(contract))
        if source.read_bytes() != input_raw:
            raise ValueError('Report input changed during generation')
        if result_path.read_bytes() != result_raw:
            raise ValueError('Result source changed during report generation')
    # Finish rendering/encoding before touching an existing report.
    payload = "\n".join(parts).encode("utf-8")
    temporary = None
    try:
        with tempfile.NamedTemporaryFile(dir=target.parent, prefix=".evidence-", suffix=".tmp", delete=False) as stream:
            temporary = Path(stream.name)
            stream.write(payload)
            stream.flush()
            os.fsync(stream.fileno())
        os.replace(temporary, target)
        temporary = None
    finally:
        if temporary is not None:
            temporary.unlink(missing_ok=True)
    print(str(target.resolve()))


if __name__ == "__main__":
    if len(sys.argv) != 3:
        raise SystemExit("Usage: build_evidence_html.py input.json output.html")
    try:
        build(sys.argv[1], sys.argv[2])
    except (ValueError, OSError, KeyError, TypeError, IndexError) as error:
        print("Cannot build evidence report: " + str(error), file=sys.stderr)
        raise SystemExit(1)
