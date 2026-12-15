#!/usr/bin/env python3
# Writes ../boxes.json: one red box (fractions of the frame) per wrong element, found by tesseract OCR on each staged
# frame ('ocr' specs: language, text) or fixed fractions read from the page source / actions.jsonl element boxes
# (SM-A5560, 1080 × 2340). Run after build.py; read a boxed frame back after make_filing_sheets.py.
import csv, io, json, os, subprocess, sys, glob
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); BATCH = os.path.dirname(HERE)
IMG = glob.glob(os.path.join(BATCH, '*_images'))[0]
FILES = {os.path.basename(p): p for p in glob.glob(os.path.join(IMG, '*', '*.jpg'))}

def ocr(path, lang, sub, pad=0.008):
    W, H = Image.open(path).size
    out = subprocess.run(['tesseract', path, '-', '-l', lang, '--psm', '11', 'tsv'], capture_output=True, text=True).stdout
    words = [r for r in csv.DictReader(io.StringIO(out), delimiter='\t', quoting=csv.QUOTE_NONE) if (r.get('text') or '').strip()]
    s = sub.replace(' ', '').lower()
    for i in range(len(words)):
        acc, box = '', None
        for j in range(i, min(i + 14, len(words))):
            w = words[j]
            if j > i and abs(int(w['top']) - int(words[i]['top'])) > 45: break
            acc += w['text'].lower()
            l, t, ww, hh = int(w['left']), int(w['top']), int(w['width']), int(w['height'])
            box = [l, t, l + ww, t + hh] if box is None else [min(box[0], l), min(box[1], t), max(box[2], l + ww), max(box[3], t + hh)]
            if acc.startswith(s) or s.startswith(acc) and len(acc) >= len(s):
                return [round(max(0, box[0] / W - pad), 3), round(max(0, box[1] / H - pad), 3),
                        round(min(1, box[2] / W + pad), 3), round(min(1, box[3] / H + pad), 3)]
            if not s.startswith(acc): break
    return None

SPECS = json.load(open(os.path.join(HERE, 'boxes-spec.json'), encoding='utf-8'))
res, miss = {}, []
for name, specs in SPECS.items():
    if name not in FILES: miss.append(f'{name}: no such frame'); continue
    boxes = []
    for sp in specs:
        if isinstance(sp, list): boxes.append(sp); continue
        b = ocr(FILES[name], sp['lang'], sp['text'])
        if b is None and 'fallback' in sp: b = sp['fallback']
        if b is None: miss.append(f'{name}: {sp["text"]!r} not found'); continue
        if 'grow' in sp:  # widen to the given x range (whole label row)
            b = [min(b[0], sp['grow'][0]), b[1], max(b[2], sp['grow'][1]), b[3]]
        boxes.append(b)
    res[name] = boxes
for f in FILES:
    if f not in SPECS: miss.append(f'{f}: no spec')
json.dump(res, open(os.path.join(BATCH, 'boxes.json'), 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
print(len(res), 'frames boxed'); print('\n'.join(miss) or 'nothing missing')
