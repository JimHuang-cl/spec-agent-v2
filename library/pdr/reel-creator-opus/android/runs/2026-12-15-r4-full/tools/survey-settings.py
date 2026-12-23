#!/usr/bin/env python3
# Settings-card survey of Reel Creator templates: from an open template preview, for each template in turn tap 「Use」,
# pick ten photos (tools/pick-dur.py photo 10), 「Next」, read the preview page's settings card (which dropdown labels
# and values it holds, e.g. 「Language」 / 「Aspect Ratio」), the template name, its input label and length, then ‹ to
# Add Media, ‹ to the template preview, and swipe up to the next template. Stops after COUNT templates, when a name
# repeats, or when the template is not a 「Photos & Videos」 one (its Add Media differs).
# Usage: python3 tools/survey-settings.py [COUNT] [--swipe "X1 Y1 X2 Y2"]   (prints one line per template)
# Serves R4-c TC-052 (and TC-043, TC-135, TC-054, TC-053 / TC-055 that cite it): is there a template with 「Aspect
# Ratio」, or one without 「Language」?
# Drives the phone only through scripts/device-android.ts (taps logged and named to the running case); coordinates
# are the Sony XQ-BT52's (1080 × 2520): 「Use」 913,1978, ‹ 79,70 (preview) / 90,80 (Add Media).
import os, re, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__)); RUN = os.path.dirname(HERE)
ROOT = RUN
while not os.path.exists(os.path.join(ROOT, 'scripts', 'device-android.ts')):
    ROOT = os.path.dirname(ROOT)
DEV = ['node', os.path.join(ROOT, 'scripts', 'device-android.ts'), RUN]
def dev(*a, timeout=240):
    r = subprocess.run(DEV + list(a), capture_output=True, text=True, timeout=timeout)
    return r.stdout + r.stderr
args = sys.argv[1:]
swipe = '540 1500 540 400'
if '--swipe' in args:
    i = args.index('--swipe'); swipe = args[i + 1]; del args[i:i + 2]
count = int(args[0]) if args else 30
seen = []
for n in range(count):
    t = dev('texts')
    lines = [l for l in t.splitlines() if l.strip()]
    if 'Use' not in lines:
        print('stop: not on a template preview:', lines[:6]); break
    i = lines.index('Use')
    name = lines[1] if len(lines) > 1 else '?'
    kind = 'Photos & Videos' if 'Photos & Videos' in lines else next((l for l in lines if re.match(r'^\d+ Photos?$', l)), '?')
    length = next((l for l in lines if re.match(r'^\d+:\d\d$', l)), '?')
    if name in seen:
        print(f'stop: {name} again'); break
    seen.append(name)
    if kind != 'Photos & Videos':
        print(f'{n + 1:2d}. {name} | {kind} {length} | photo template: not surveyed, stop'); break
    dev('tap', '913', '1978', '--on', 'tv_use')
    w = dev('waitfor', 'Select photos & videos', '--timeout', '20')
    if 'found' not in w:
        print(f'{n + 1:2d}. {name}: Add Media did not open: {w.strip()[:120]}'); break
    p = subprocess.run(['python3', os.path.join(HERE, 'pick-dur.py'), 'photo', '10'], capture_output=True, text=True, timeout=600).stdout
    dev('lbl', 'Next')
    w = dev('waitfor', 'Your media', '--timeout', '20')
    els = dev('els', 'reelCreator')
    labels = re.findall(r'reelCreatorDropdownSelectLabel \| ([^|]*) \|', els)
    values = re.findall(r'reelCreatorDropdownSelectValue \| ([^|]*) \|', els)
    price = re.findall(r'reelCreatorPreviewGeneratePrice \| ([^|]*) \|', els)
    card = 'card: ' + ', '.join(f'{l.strip()} = {v.strip()}' for l, v in zip(labels, values)) if labels else 'no settings card'
    print(f'{n + 1:2d}. {name} | {kind} {length} | {card} | Generate {price[0].strip() if price else "?"}', flush=True)
    dev('tap', '79', '70', '--on', 'iv_back'); dev('waitfor', 'Select photos & videos', '--timeout', '15')
    dev('tap', '90', '80'); dev('waitfor', 'tv_use', '--timeout', '15')
    x1, y1, x2, y2 = swipe.split()
    dev('fingerdrag', x1, y1, x2, y2, '12')
    dev('waitfor', 'tv_use', '--timeout', '15')
