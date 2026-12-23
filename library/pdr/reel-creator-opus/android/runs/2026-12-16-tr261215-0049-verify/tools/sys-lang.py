#!/usr/bin/env python3
# sys-lang.py — switch the Android 12 system language on the Sony XQ-BT52 through Settings › System › Languages
# (`device-android.ts launch --lang` fails on this phone, R4 O-2). Written 2026-12-16 for V-MUI-A of
# TR261215-0049-verify; reuse it in the next MUI segments.
#
# Usage (run from anywhere; paths come from this file's folder):
#   python3 <run dir>/tools/sys-lang.py top "<native label>"            drag that row of the list to the top
#   python3 <run dir>/tools/sys-lang.py add "<English name>" [<English region>]
#        brings English (United States) to the top first (the picker's search and content-descs follow the UI
#        language), adds the language (search by English name, then the region if a region list shows), then
#        drags it to the top. Example: add "Simplified Chinese" China ; add Japanese ; add Spanish Mexico
#   python3 <run dir>/tools/sys-lang.py restore     en-US first, th-TH second, every other language removed
#   python3 <run dir>/tools/sys-lang.py status      getprop persist.sys.locale + settings system_locales
# Rows are found by their label text (the language's own native name, the same in every UI language), e.g.
# 「English (United States)」, 「ไทย (ไทย)」, 「简体中文（中国）」, 「日本語 (日本)」. The row is dragged by its handle
# with `fingerdrag` (adb motionevent); a plain Appium drag does not move it. After a switch: force-stop and relaunch
# PowerDirector (`device-android.ts launch`, no --lang) and read `status` back.
import os, re, subprocess, sys, time
here = os.path.dirname(os.path.abspath(__file__)); rd = os.path.dirname(here)
root = rd
while not os.path.exists(os.path.join(root, 'scripts', 'device-android.ts')):
    p = os.path.dirname(root)
    if p == root: sys.exit('repo root not found')
    root = p
rel = os.path.relpath(rd, root)
serial = open(os.path.join(rd, '.serial')).read().strip()

def dev(*a):
    return subprocess.run(['node', 'scripts/device-android.ts', rel, *a], cwd=root, capture_output=True, text=True).stdout
def adb(*a):
    return subprocess.run(['adb', '-s', serial, 'shell', *a], capture_output=True, text=True).stdout.strip()
def els():
    out = []
    for line in dev('els').splitlines():
        p = [s.strip() for s in line.split('|')]
        if len(p) >= 5 and re.match(r'-?\d+,-?\d+,\d+,\d+$', p[4]):
            x, y, w, h = map(int, p[4].split(','))
            out.append(dict(cls=p[0], id=p[1], text=p[2], desc=p[3], cx=x + w // 2, cy=y + h // 2, y=y, h=h))
    return out
def tap(e): adb('input', 'tap', str(e['cx']), str(e['cy'])); time.sleep(2)
def find(pred, tries=1):
    for _ in range(tries):
        for e in els():
            if pred(e): return e
        time.sleep(1.5)
    return None
def open_list():
    adb('am', 'start', '-a', 'android.settings.LOCALE_SETTINGS'); time.sleep(2.5)
    for _ in range(3):  # a picker page left open on top of the list: Back out of it
        if find(lambda e: e['id'] == 'dragList', 2): return
        adb('input', 'keyevent', 'KEYCODE_BACK'); time.sleep(1.5)
    sys.exit('Languages list not shown')
def labels(): return [e for e in els() if e['id'] == 'label']
def top(native):
    open_list()
    for _ in range(4):
        rows = labels()
        if rows and rows[0]['text'] == native: return
        row = next((r for r in rows if r['text'] == native), None)
        if not row: sys.exit(f'row {native!r} not in the list: {[r["text"] for r in rows]}')
        # the handle sits right in LTR and left in RTL UI languages (V-MUI-C, Arabic on top): take its own x
        hx = next((str(e['cx']) for e in els() if e['id'] == 'dragHandle' and e['y'] == row['y']), '988')
        dev('fingerdrag', hx, str(row['cy']), hx, str(rows[0]['y'] + 40), '14'); time.sleep(3)
    sys.exit('drag did not take')
def search(text):
    for _ in range(3):
        time.sleep(1.5)
        if not find(lambda e: e['id'] == 'search_src_text'):
            s = find(lambda e: e['id'] == 'locale_search_menu', 3)
            if s: tap(s)
        if find(lambda e: e['id'] == 'search_src_text', 2):
            adb('input', 'text', text.replace(' ', '%s')); time.sleep(2); return
    sys.exit('search box did not open')
def add(name, region=None):
    top('English (United States)')
    tap(find(lambda e: e['id'] == 'add_language', 3))
    # V-MUI-E: adb cannot type 「å」: search by the ASCII start of the name (「Norwegian Bokm」)
    search(re.match(r'[\x20-\x7e]*', name).group().strip())
    tap(find(lambda e: e['id'] == 'locale' and e['desc'] == name, 3) or sys.exit(f'{name!r} not found'))
    added = None
    if region and not find(lambda e: e['id'] == 'dragList', 2):  # V-MUI-E: some languages have no region list
        r = find(lambda e: e['id'] == 'locale' and e['desc'] == region, 2)
        for _ in range(10):  # long region lists (Spanish) have no search box: scroll down to the region
            if r or find(lambda e: e['id'] == 'locale_search_menu'): break
            adb('input', 'swipe', '540', '2000', '540', '900', '400'); time.sleep(1.5)
            r = find(lambda e: e['id'] == 'locale' and e['desc'] == region)
        if not r:
            search(region)
            r = find(lambda e: e['id'] == 'locale' and e['desc'] == region, 3)
        if not r: sys.exit(f'region {region!r} not found')
        tap(r)
    if not find(lambda e: e['id'] == 'dragList', 3):
        regions = [e['desc'] for e in els() if e['id'] == 'locale']
        sys.exit(f'a region list shows; pass one of: {regions}')
    rows = labels()
    added = rows[-1]['text']
    top(added)
    print('added and on top:', added)
def remove_others(keep):
    open_list()
    tap(find(lambda e: e['desc'] == 'More options', 2))
    tap(find(lambda e: e['text'] == 'Remove', 3))
    # in remove mode the rows are CheckBoxes (id checkbox) holding the same native label text
    for r in [e for e in els() if e['id'] == 'checkbox']:
        if r['text'] not in keep: tap(r)
    tap(find(lambda e: e['desc'] == 'Remove' and e['cls'] == 'TextView', 3))
    ok = find(lambda e: e['text'].upper() == 'REMOVE' and e['cls'] == 'Button', 3)
    if ok: tap(ok)
def status():
    print('persist.sys.locale', adb('getprop', 'persist.sys.locale'))
    print('system_locales', adb('settings', 'get', 'system', 'system_locales'))

cmd = sys.argv[1] if len(sys.argv) > 1 else 'status'
if cmd == 'top': top(sys.argv[2])
elif cmd == 'add': add(sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else None)
elif cmd == 'restore':
    top('ไทย (ไทย)'); top('English (United States)')
    if len(labels()) > 2: remove_others({'English (United States)', 'ไทย (ไทย)'})
elif cmd != 'status': sys.exit(__doc__)
if cmd != 'status':
    # Settings left behind the app came to the front over PowerDirector's Send Feedback once (KOR, 2026-12-16)
    adb('input', 'keyevent', 'KEYCODE_HOME'); adb('am', 'force-stop', 'com.android.settings')
status()
