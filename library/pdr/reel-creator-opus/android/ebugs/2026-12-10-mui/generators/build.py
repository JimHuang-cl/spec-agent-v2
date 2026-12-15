#!/usr/bin/env python3
# Writes the batch's drafts (head.md + entries + tail.md) and images.json (frames and red boxes), then images.py stages them.
import json, os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__)); BATCH = os.path.dirname(HERE)
sys.path.insert(0, HERE)
from entries import L, T, B, PAY_LINK
NAME = '20261210_eBug_drafts_Reel-Creator-Opus-MUI_17.0.0'
FIRST = 18  # ISS-RCO-18 on (R1 – R3 used up to 17)
# frame and boxes per entry: key -> (source screenshot, [boxes])
FR = {
 ('T', 'CHS'): ('TC-101-creditpage.png', [[0.83, 0.505, 0.955, 0.55]]),
 ('T', 'DEU'): ('TC-105-creditpage.png', [[0.05, 0.275, 0.94, 0.31]]),
 ('T', 'ITA'): ('TC-107-creditpage.png', [[0.05, 0.295, 0.83, 0.343]]),
 ('T', 'NLD'): ('TC-110-creditpage.png', [[0.77, 0.528, 0.94, 0.59]]),
 ('T', 'HIN'): ('TC-114-creditpage.png', [[0.05, 0.3, 0.72, 0.345]]),
 ('T', 'ESM'): ('TC-115-creditpage.png', [[0.6, 0.528, 0.94, 0.59], [0.79, 0.36, 1.0, 0.49]]),
 ('T', 'ARA'): ('TC-116-creditpage.png', [[0.79, 0.528, 0.935, 0.592]]),
 ('T', 'VIT'): ('TC-117-creditpage.png', [[0.77, 0.545, 0.93, 0.605], [0.0, 0.375, 0.21, 0.502], [0.225, 0.375, 0.495, 0.502], [0.795, 0.375, 1.0, 0.502]]),
 ('T', 'PLK'): ('TC-118-creditpage.png', [[0.225, 0.342, 1.0, 0.468]]),
 ('T', 'TRK'): ('TC-119-creditpage.png', [[0.75, 0.545, 0.935, 0.605], [0.795, 0.38, 1.0, 0.502]]),
 ('T', 'SVE'): ('TC-122-creditpage.png', [[0.05, 0.28, 0.96, 0.34], [0.25, 0.36, 1.0, 0.485]]),
 ('T', 'DAN'): ('TC-123-creditpage.png', [[0.25, 0.36, 1.0, 0.485]]),
 ('T', 'NOR'): ('TC-124-creditpage.png', [[0.78, 0.545, 0.935, 0.6], [0.26, 0.38, 1.0, 0.5]]),
 ('B', 'NOR'): ('TC-124-creditpage.png', [[0.36, 0.893, 0.64, 0.937]]),
 ('T', 'UKR'): ('TC-125-creditpage.png', [[0.54, 0.36, 1.0, 0.485]]),
 ('B', 'JPN'): ('TC-102-creditpage.png', [[0.36, 0.89, 0.64, 0.935]]),
 ('B', 'DEU'): ('TC-105-creditpage.png', [[0.01, 0.89, 0.31, 0.935]]),
 ('B', 'RUS'): ('TC-108-creditpage.png', [[0.35, 0.89, 0.65, 0.935]]),
 ('B', 'THA'): ('TC-112-creditpage.png', [[0.02, 0.885, 0.66, 0.94]]),
}
EXTRA_FR = json.load(open(os.path.join(HERE, 'extra-frames.json'), encoding='utf-8')) if os.path.exists(os.path.join(HERE, 'extra-frames.json')) else {}
for k, v in EXTRA_FR.items():
    kind, tag = k.split(':'); FR[(kind, tag)] = tuple(v)
MUI_ORDER = ['CHT','CHS','JPN','ESP','KOR','DEU','FRA','ITA','RUS','PTB','NLD','IND','THA','MAY','HIN','ESM','ARA','VIT','PLK','TRK','FAR','HEB','SVE','DAN','NOR','UKR']
T = sorted(T, key=lambda e: MUI_ORDER.index(e[0])); B = sorted(B, key=lambda e: MUI_ORDER.index(e[0]))

def steps(tag, check):
    loc, name, tc, lau, walk, nxt, gen = L[tag]
    s = ['Launch the APP signed in on a Free account with fewer than 54 credits',
         f"Set PowerDirector's app language to {name} ({loc}) in Android's per-app language settings",
         f'Tap 「{lau}」 on the Launcher', f'Tap the 「{walk}」 card', 'Tap 「Use」', 'Tap six photos',
         f'Tap 「{nxt}」', f'Tap 「{gen} ◆54」', f'Check {check} on the 「PowerDirector Pro」 page']
    return '\n'.join(f'{i}. {x}' for i, x in enumerate(s, 1))

out, imgs, rows = [], {}, []
n = 0
for kind, lst in (('T', T), ('B', B)):
    for e in lst:
        n += 1; iid = f'ISS-RCO-{FIRST + n - 1}'; tag = e[0]; loc, name, tc = L[tag][:3]
        folder = f'{n:02d}_{iid}'; src, bx = FR[(kind, tag)]
        if kind == 'T':
            _, td, title, short, check, result, zh, expect, note = e
            jpg = f'17.0.0_rco{FIRST + n - 1}_{tag.lower()}_pro_page.jpg'
            owner, mui, cls = 'PC-Doc', f'MUI: translation — {tag}', 'UI'
            qa = (f'{td} (`runs/2026-12-10-mui/mui-doubts.md`). Shared 「PowerDirector Pro」 page (IAP), reached here because Generate on a '
                  f'Free account below the price opens it (ISS-RCO-15, R2); the sister feature\'s MUI run never reached it (its balance opened '
                  f'the credit page), so this is Reel Creator Opus\'s own finding. {note}'.strip())
            body_res = f'{result}\n摘要：{zh}'; body_exp = f'Shown as {expect}.\n摘要：應修正為建議譯文。'
            rep = f'{tc} ({td})'
        else:
            _, link, how, zh = e
            title = f'{tag}: the Pro page footer link 「{link}」 breaks inside the word' if ', ' not in link else f'{tag}: the Pro page footer links 「' + '」, 「'.join(link.split(', ')) + '」 break inside the word'
            short = f'Pro page footer link 「{link}」 breaks mid-word' if ', ' not in link else 'Pro page footer links break mid-word'
            jpg = f'17.0.0_rco{FIRST + n - 1}_{tag.lower()}_pro_footer.jpg'
            owner, mui, cls = 'RD', f'MUI: truncation — {tag}', 'UI'
            check = 'the links at the bottom'
            qa = (f'Observation O-1 (`runs/2026-12-10-mui/observations.md`). The footer gives each link a third of the width and wraps '
                  f'by character, so a long link splits mid-word ({how}). Shared 「PowerDirector Pro」 page (IAP), reached from Reel '
                  f'Creator\'s Generate on Free (ISS-RCO-15); not seen in CHT, CHS, KOR or the languages with short link texts.')
            body_res = f'The link reads {how} across two lines.\n摘要：{zh}'
            body_exp = 'Each link shows whole: on one line, or wrapped between words.\n摘要：連結應完整顯示，只在字與字之間換行。'
            rep = f'{tc} (O-1)'
        imgs[folder] = [[jpg, src, bx]]
        out.append(f'## {n}. {iid} — {title}  ·  Class: {cls}  ·  Severity: S3  ·  Owner: {owner}\n\n'
                   f'**Report step:** {rep}  ·  **Reproduce:** 1/1  ·  **Verified on:** 17.0.0.2612041\n\n'
                   f'> **QA note — not pasted into eBug.** {qa}\n\n'
                   f'**Short Description:**\n\n```\nPDR-A 17.0.0 - [AIAgent][{tag}] IAP page: {short.removeprefix('Pro page ')}\n```\n\n'
                   f'**Description:**\n\n```\nRepro Steps:\n{steps(tag, check)}\n\nResult:\n{body_res}\n{{{jpg}}}\n\n'
                   f'Expect Result:\n{body_exp}\n\nNote:\nDevice: Samsung SM-A5560 (Galaxy A55) / Android 17\n{mui}\n'
                   f'Spec Link: {PAY_LINK}\n<Claude Reviewed>\n```\n\n**Images:** `{NAME}_images/{folder}/`\n\n---\n')
        rows.append((iid, tag, owner, td if kind == 'T' else 'O-1', tc))
head = open(os.path.join(HERE, 'head.md'), encoding='utf-8').read()
tail = open(os.path.join(HERE, 'tail.md'), encoding='utf-8').read()
open(os.path.join(BATCH, NAME + '.md'), 'w', encoding='utf-8').write(head.rstrip() + '\n\n---\n\n' + '\n'.join(out) + '\n' + tail)
json.dump(imgs, open(os.path.join(HERE, 'images.json'), 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
json.dump(rows, open(os.path.join(HERE, 'rows.json'), 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
subprocess.run([sys.executable, os.path.join(HERE, 'images.py')], check=True)
print(n, 'entries written')
