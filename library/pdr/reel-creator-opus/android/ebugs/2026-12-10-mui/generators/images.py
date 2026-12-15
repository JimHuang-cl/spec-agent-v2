#!/usr/bin/env python3
# Stages each draft entry's frames (JPEG copies of the run's screenshots) and writes ../boxes.json (red boxes as
# fractions of the 1080 x 2340 frame, read from the screenshots by eye). Run from anywhere.
import json, os
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); BATCH = os.path.dirname(HERE)
RUN = os.path.normpath(os.path.join(BATCH, '../../runs/2026-12-10-mui/screenshots'))
IMG = os.path.join(BATCH, '20261210_eBug_drafts_Reel-Creator-Opus-MUI_17.0.0_images')
# entry folder: [(jpg name, source screenshot, [boxes])]
E = json.load(open(os.path.join(HERE, 'images.json'), encoding='utf-8'))
boxes = {}
for folder, frames in E.items():
    d = os.path.join(IMG, folder); os.makedirs(d, exist_ok=True)
    for name, src, bx in frames:
        Image.open(os.path.join(RUN, src)).convert('RGB').save(os.path.join(d, name), quality=88)
        boxes[name] = bx
json.dump(boxes, open(os.path.join(BATCH, 'boxes.json'), 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
print(len(boxes), 'frames staged and boxed')
