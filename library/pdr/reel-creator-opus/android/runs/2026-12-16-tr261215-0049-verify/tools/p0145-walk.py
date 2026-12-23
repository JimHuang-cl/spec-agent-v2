#!/usr/bin/env python3
# p0145-walk.py — one language of DRA262612P0145 (V-MUI-E, TR261215-0049 verify): captures every screen the bug names.
# Usage: python3 <run dir>/tools/p0145-walk.py <TAG> [<part>]      part: all (default) | photos | files
# Starts anywhere (relaunches the app; the system language is already the wanted one, see sys-lang.py).
# Ends on the Reel Creator Home. Generates nothing: never taps Generate.
# Captures screenshots/17.0.0.2612151_DRA262612P0145_<TAG>_<what>.png and collects the texts in p0145-texts.json:
#   sheet (「?」), tpl (fixed-photo template: Use, 4 Photos), am1 (1/4), mintoast, am4 (4/4), maxtoast, preview (4/4),
#   preview3 (3/4), pvtpl (Photos & Videos template), pvam (title, files counter), pvvideotoast, pvmintoast.
# Positions are the Sony XQ-BT52's (1080 × 2520), Stage shelf of 2026-12-16 (Paper Play first, Transitions 4th shelf).
import json, os, re, subprocess, sys, time
here = os.path.dirname(os.path.abspath(__file__)); rd = os.path.dirname(here)
root = rd
while not os.path.exists(os.path.join(root, 'scripts', 'device-android.ts')): root = os.path.dirname(root)
rel = os.path.relpath(rd, root); tag = sys.argv[1]; part = sys.argv[2] if len(sys.argv) > 2 else 'all'
store = os.path.join(rd, 'p0145-texts.json')
def dev(*a):
    r = subprocess.run(['node', 'scripts/device-android.ts', rel, *a], cwd=root, capture_output=True, text=True)
    if r.returncode == 75: print(r.stdout, r.stderr); sys.exit(75)
    return r.stdout
def els():
    out = []
    for l in dev('els').splitlines():
        p = [s.strip() for s in l.split(' | ')]
        m = re.search(r'\| (-?\d+),(-?\d+),(\d+),(\d+)', l)
        if len(p) >= 4 and m:
            t = l.split(' | ', 2)[2].split(' |  | ')[0].strip() if ' |  | ' in l else p[2]
            out.append(dict(id=p[1], text=t, b=list(map(int, m.groups()))))
    return out
def fail(m): dev('shot', f'V-MUI-E_{tag}_stuck'); sys.exit(f'{tag}: {m}')
def wait(idv, t=25):
    if 'found' not in dev('waitfor', idv, '--timeout', str(t)): fail(f'{idv} not shown')
def cap(what, keep=()):
    n = f'17.0.0.2612151_DRA262612P0145_{tag}_{what}'
    dev('shot', n)
    if keep:
        data = json.load(open(store)) if os.path.exists(store) else {}
        e = els(); data.setdefault(tag, {})[what] = {x['id']: [x['text'], x['b']] for x in e if x['id'] in keep}
        json.dump(data, open(store, 'w'), ensure_ascii=False, indent=1)
        for k, v in data[tag][what].items(): print(f'  {what:9} {k}: {v[0]}')
        return data[tag][what]
def home():
    for _ in range(6):
        ids = [x['id'] for x in els()]
        if 'text_theme_name' in ids: return
        dev('back'); time.sleep(2)
    fail('Home not reached')
dev('launch'); time.sleep(12); dev('tapif', 'cancel_button')
RX = re.compile(r'ショート動画|reel|rol[ek]|릴|リール|रील|ريل|ریل|ריל|רילס|ролик|рилс|短影音|短视频|รีล|thước|Makara|rulle', re.I)
# right after a language switch the Launcher first draws its old CMS layout, then moves the shortcuts (CHT): re-read and retry
x = None
for attempt in range(4):
    names = [e for e in els() if e['id'] == 'tv_name']
    c = [e for e in names if RX.search(e['text'])] or names[4:5]
    if not c: time.sleep(4); continue
    e = c[0]; dev('tap', str(e['b'][0] + e['b'][2] // 2), str(e['b'][1] + 20))
    if 'found' in dev('waitfor', 'image_template_card', '--timeout', '15'): x = e; break
    if not [n for n in els() if n['id'] == 'tv_name']: dev('back')
    time.sleep(2)
if not x: fail('Reel Creator did not open: ' + str([n['text'] for n in names]))
print(tag, 'shortcut', x['text']); time.sleep(2)
if part in ('all', 'photos'):
    dev('id', 'iv_tutorial'); time.sleep(3)
    cap('sheet', ('tv_title', 'tv_content')); dev('id', 'iv_close'); time.sleep(2)
    dev('fingerdrag', '540', '2000', '540', '800'); time.sleep(2)
    # the first card differs per language (CHT: a ski template, Selfie Shake second) and a tap can miss while the list settles
    for x in ('218', '218', '597', '597'):
        dev('tap', x, '1835', '--on', 'image_template_card')
        if 'found' not in dev('waitfor', 'tv_use', '--timeout', '15'): continue
        time.sleep(1)
        r = cap('tpl', ('tv_name', 'tv_input_type', 'tv_use', 'tv_duration', 'tv_description'))
        if re.search('[4٤۴]', r.get('tv_input_type', [''])[0]): break
        dev('back'); time.sleep(2)
    else: fail('no 4-photo template')
    dev('tap', '913', '1978', '--on', 'tv_use'); wait('photo_switch'); time.sleep(3)
    dev('tap', '198', '760'); time.sleep(1)
    cap('am1', ('top_toolbar_title', 'library_menu_photo_text', 'mediaPickerStoryboardTip', 'mediaPickerStoryboardOK'))
    dev('id', 'mediaPickerStoryboardOK'); cap('mintoast')
    for p in (('881', '760'), ('539', '1100'), ('198', '1440')): dev('tap', *p)
    time.sleep(3); cap('am4', ('mediaPickerStoryboardTip', 'mediaPickerStoryboardOK'))
    dev('tap', '539', '1440'); cap('maxtoast')
    dev('id', 'mediaPickerStoryboardOK'); wait('reelCreatorPreviewYourMediaTitle'); time.sleep(3)
    K = ('reelCreatorPreviewYourMediaTitle', 'reelCreatorPreviewCounter', 'reelCreatorPreviewInputTypeLabel', 'reelCreatorPreviewGenerateLabel', 'reelCreatorPreviewTemplateName')
    cap('preview', K)
    dev('tap', '401', '771', '--on', 'reelCreatorPreviewMediaDelete'); time.sleep(1); cap('preview3', K)
    home(); dev('fingerdrag', '540', '800', '540', '2200'); time.sleep(2)
if part in ('all', 'files'):
    dev('tap', '218', '600', '--on', 'image_template_card'); wait('tv_use'); time.sleep(1)
    cap('pvtpl', ('tv_name', 'tv_input_type', 'tv_use'))
    dev('tap', '913', '1978', '--on', 'tv_use'); wait('video_switch'); time.sleep(3)
    dev('id', 'video_switch'); time.sleep(2); dev('tap', '539', '1000'); time.sleep(1)
    cap('pvam', ('top_toolbar_title', 'library_menu_all_text', 'library_menu_video_text', 'library_menu_photo_text', 'mediaPickerStoryboardTip', 'mediaPickerStoryboardOK'))
    dev('tap', '198', '1700'); cap('pvvideotoast'); time.sleep(3)
    dev('id', 'mediaPickerStoryboardOK'); cap('pvmintoast')
    home()
print(tag, 'done')
