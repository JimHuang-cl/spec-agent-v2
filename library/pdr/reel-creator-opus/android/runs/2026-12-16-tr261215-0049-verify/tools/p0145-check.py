#!/usr/bin/env python3
# p0145-check.py — compares the on-screen texts of p0145-walk.py (p0145-texts.json) with the build's own translation and with English.
# Usage: python3 <run dir>/tools/p0145-check.py <strings.json from apk-strings.ts --json> [<TAG> …]
# Prints per language DIFF (screen ≠ APK translation), ENGLISH (equals the English text) and nothing else when all match. Toasts are read by eye.
import json, os, re, sys
rd = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = json.load(open(sys.argv[1])); T = json.load(open(os.path.join(rd, 'p0145-texts.json')))
dig = str.maketrans('٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹', '01234567890123456789')
norm = lambda s: re.sub(r'[‎‏‪-‮⁦-⁩]', '', s or '').replace('\xa0', ' ').replace(' ', ' ').translate(dig).replace('&amp;', '&').strip()
def exp(k, t, *a):
    s = A[k][t]['new']['text'].replace('\\n', '\n')
    for i, v in enumerate(a, 1): s = re.sub(rf'%{i}\$[ds]', str(v), s)
    return norm(s)
R = [('sheet', 'tv_content', 'cine_story_tutorial_content', ()), ('tpl', 'tv_use', 'reel_creator_use', ()), ('tpl', 'tv_input_type', 'reel_creator_input_type_fixed_photos', (4,)),
     ('am1', 'mediaPickerStoryboardTip', 'reel_creator_select_fixed_photos', (4,)), ('am4', 'mediaPickerStoryboardTip', 'reel_creator_select_fixed_photos', (4,)),
     ('preview', 'reelCreatorPreviewYourMediaTitle', 'reel_creator_your_media', ()), ('preview', 'reelCreatorPreviewInputTypeLabel', 'reel_creator_input_type_fixed_photos', (4,)),
     ('preview', 'reelCreatorPreviewCounter', 'reel_creator_preview_counter', (4, 4)), ('preview3', 'reelCreatorPreviewCounter', 'reel_creator_preview_counter', (3, 4)),
     ('pvtpl', 'tv_input_type', 'reel_creator_input_type_photos_and_videos', ()), ('pvtpl', 'tv_use', 'reel_creator_use', ()), ('pvam', 'top_toolbar_title', 'reel_creator_select_photos_and_videos', ()),
     ('pvam', 'mediaPickerStoryboardTip', 'reel_creator_file_and_video_counter', (1, 40, '05:00', '05:00'))]
for t in (sys.argv[2:] or T):
    bad = []
    for scr, i, k, a in R:
        got = T.get(t, {}).get(scr, {}).get(i); 
        if not got: bad.append(f'MISSING {scr}.{i}'); continue
        g, e = norm(got[0]), exp(k, t, *a); g2 = g
        if scr in ('am1', 'am4'): g2 = re.sub(r'\s*\(\d/\d\)$', '', g); (g2 == g) and bad.append(f'NO COUNTER {scr}: {g}')
        if g2 != e: bad.append(f'DIFF {scr}.{i}: {g!r} ≠ {e!r}')
        if t != 'ENU' and k != 'reel_creator_preview_counter' and g2 == exp(k, 'ENU', *a): bad.append(f'ENGLISH {scr}.{i}: {g}')
    toast = [A[k][t]['new']['text'] for k in ('reel_creator_toast_minimum_photos', 'reel_creator_toast_photo_limit', 'reel_creator_toast_video_limit', 'reel_creator_toast_minimum_files')]
    print(t, 'OK' if not bad else bad); print('   toasts:', ' | '.join(toast))
