#!/usr/bin/env python3
# Writes generators/tail.md for build.py: Not raised, Translation doubts (the doubts left for the reviewer, rows copied
# from the run's mui-doubts.md), the row-by-row map from results.csv, owner split, open questions, filing order.
import csv, os, re
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = HERE
while not os.path.exists(os.path.join(ROOT, 'scripts', 'ebug-review.ts')):
    ROOT = os.path.dirname(ROOT)
RUN = os.path.join(ROOT, 'library/pdr/reel-creator-ai-transition/android/runs/2026-12-10-mui')

LEFT = ['TD-2', 'TD-8', 'TD-9', 'TD-10', 'TD-11', 'TD-12', 'TD-13', 'TD-14', 'TD-16']
FILED = {  # doubt -> entry
    'TD-1': 'ISS-RCAT-14 ([MUI], all 26)', 'TD-3': 'ISS-RCAT-19 (KOR)', 'TD-4': 'ISS-RCAT-22 (ITA)', 'TD-5': 'UKR entry',
    'TD-7': 'ISS-RCAT-20 (DEU)', 'TD-15': 'ISS-RCAT-18 (ESP), ISS-RCAT-28 (ESM)',
    'TD-17': 'ISS-RCAT-17 (CHS)', 'TD-18': 'ISS-RCAT-18 (ESP)', 'TD-19': 'ISS-RCAT-21 (FRA)', 'TD-20': 'ISS-RCAT-21 (FRA)',
    'TD-21': 'ISS-RCAT-21 (FRA)', 'TD-22': 'ISS-RCAT-23 (RUS)', 'TD-23': 'ISS-RCAT-24 (NLD)', 'TD-24': 'ISS-RCAT-25 (IND)',
    'TD-25': 'ISS-RCAT-25 (IND)', 'TD-26': 'ISS-RCAT-26 (THA)', 'TD-27': 'ISS-RCAT-27 (MAY)', 'TD-28': 'ISS-RCAT-29 (ARA)',
    'TD-29': 'ISS-RCAT-29 (ARA)', 'TD-30': 'ISS-RCAT-30 (VIT)', 'TD-31': 'ISS-RCAT-30 (VIT)', 'TD-32': 'ISS-RCAT-31 (PLK)',
    'TD-33': 'ISS-RCAT-32 (TRK)', 'TD-35': 'ISS-RCAT-33 (DAN)', 'TD-36': 'ISS-RCAT-34 (NOR)',
}
exec(open(os.path.join(HERE, 'tail-extra.py'), encoding='utf-8').read()) if os.path.exists(os.path.join(HERE, 'tail-extra.py')) else None

rows = [l for l in open(os.path.join(RUN, 'mui-doubts.md'), encoding='utf-8') if l.startswith('| TD-')]
left = [l.rstrip('\n') for l in rows if l.split('|')[1].strip() in LEFT]
WHY_LEFT = {
    'TD-2': 'possible intended name (whether the local names keep 「Cinematic」): your call',
    'TD-8': 'not shown on any walk (processing notice and first-time hint not reached on Stage)',
    'TD-9': 'not shown (first-time hint not reached)', 'TD-10': 'not shown (first-time hint not reached)',
    'TD-11': 'not shown (「Create another one」 not on the walked screens)', 'TD-12': 'not shown (same)',
    'TD-13': 'not shown (same)', 'TD-14': 'not shown (same)',
    'TD-16': 'not shown (「Attach Screenshots」 below the walked part of Send Feedback)',
}

res = {}
for r in csv.DictReader(open(os.path.join(RUN, 'results.csv'), encoding='utf-8-sig')):
    res[r['ID']] = r
LANG_TAG = ['', 'CHT', 'CHS', 'JPN', 'ESP', 'KOR', 'DEU', 'FRA', 'ITA', 'RUS', 'PTB', 'NLD', 'IND', 'THA', 'MAY', 'HIN', 'ESM',
            'ARA', 'VIT', 'PLK', 'TRK', 'FAR', 'HEB', 'SVE', 'DAN', 'NOR', 'UKR']
MORE = {'ESP', 'ITA', 'RUS', 'PTB', 'NLD', 'IND', 'MAY', 'ESM', 'PLK', 'TRK', 'UKR'}
HOME = set(LANG_TAG[1:]) - {'IND', 'MAY', 'ESM'}
PERLANG = {'CHS': '17', 'ESP': '18', 'KOR': '19', 'DEU': '20', 'FRA': '21', 'ITA': '22', 'RUS': '23', 'NLD': '24', 'IND': '25',
           'THA': '26', 'MAY': '27', 'ESM': '28', 'ARA': '29', 'VIT': '30', 'PLK': '31', 'TRK': '32', 'DAN': '33',
           'NOR': '34'}
PERLANG.update(globals().get('PERLANG_EXTRA', {}))
AST = {'PLK', 'FAR', 'HEB', 'SVE', 'DAN', 'NOR', 'UKR'}
mp = ['| Row | Lang | Result | Where it went |', '|---|---|---|---|',
      '| TC-095 | all | Fail (defect) | ISS-RCAT-14 (18 strings × 26 languages; TD-1 – TD-16 from the APK) |']
for i in range(1, 27):
    cid = f'TC-{95 + i:03d}'; t = LANG_TAG[i]; r = res.get(cid, {})
    went = []
    if t in HOME: went.append('ISS-RCAT-12 (Home titles)')
    else: went.append('ISS-RCAT-12 (emojis only)')
    if t == 'PLK': went.append('ISS-RCAT-13 (name)')
    went.append('ISS-RCAT-14 (English strings)')
    if t in MORE: went.append('DRA262612P0082 (no More; dedupe.txt)')
    if t in ('ARA', 'TRK'): went.append('ISS-RCAT-15')
    if t in AST: went.append('ISS-RCAT-16')
    if t in PERLANG: went.append(f'ISS-RCAT-{PERLANG[t]}')
    mp.append(f'| {cid} | {t} | {r.get("Result", "?")} ({r.get("Disposition", "")}) | {", ".join(went)} |')

out = f'''---

## Not raised (cited or ruled)

| Item | What | Why |
|---|---|---|
| TC-099, TC-103 – TC-107, TC-109, TC-111, TC-114, TC-115, TC-121 | Template description over two lines cut with 「…」, no 「… More」 (ESP, ITA, RUS, PTB, NLD, IND, MAY, ESM, PLK, TRK, UKR) | TC-019's defect, open same-OS ticket DRA262612P0082 (dedupe.txt): the missing 「More」 is the bug, the language only makes the text long enough to need it. |
| TC-114, TC-115, TC-117 – TC-121 | Add Media 「Premium」 source badge runs past the right edge (PLK, TRK, HEB, SVE, DAN, NOR, UKR) | The gettyimages \\| iStock \\| Premium source row scrolls sideways; the row itself was ruled NAB on Android (DRA262612P0085, closed: 「Android: Local + 3rd party」). |
| TC-102 – TC-104, TC-118 – TC-121 | Result page Quick actions: the 4th / 5th tile half past the right edge | Sideways-scrolling row (as in English), not a truncation. |
| TC-096 – TC-121 | Launcher tile / AI Magic card names from the CMS (e.g. SVE 「Cinematic Reel-skapare」, DAN 「Cinematic Reel-skaber」) | CMS text (KP-184); the English card is DRA262612P0081 (dedupe.txt). The app's own name forms are filed per language. |
| TC-114, TC-118 (TD-6, TD-34) | PLK Launcher 「Filmowe rolki」, SVE 「Filmiska reels」: shorter than the name on the feature's pages | Ruled: RD keeps shorter Launcher names to avoid truncation (DRA262611P0402, NAB 2026-12-01, citing DRA262607-0122; dedupe.txt). ITA, UKR are filed only for their 「?」 sheet vs page names. |
| TC-112, TC-116 | ARA / FAR show Arabic-Indic / Persian digits inside the English strings (「Select ٦ photos」, 「۶/۶」) | Part of the untranslated strings (ISS-RCAT-14); localised digits are right once the strings are translated. |
| TC-112, TC-116, TC-117 | Layout keeps the English order in ARA / FAR / HEB | Expected (KP-151): not a fail, doubt or eBug. |
| Credits | Balance moved 22 → 18 → 6 → 2 → 48 → 44 during the walks with no task or credit call from this phone | Another session on the PDRA account; nothing was generated or charged by the walks (every Generate opened the credit page). Not a finding. |

## Translation doubts

{len(LEFT)} doubts wait for your call (File or Fine as is). The other {len(FILED)} were filed above because a walk showed the string and the better wording is plain (`mui.md` §4): {', '.join(f'{k} → {v}' for k, v in FILED.items())}. Why each of these is left: {'; '.join(f'{k} {v}' for k, v in WHY_LEFT.items() if k in LEFT)}.

| ID | Language | Screen | English | App shows | Why it seems off | Better wording |
|---|---|---|---|---|---|---|
''' + '\n'.join(left) + f'''

## Reconciliation against the run

Every row of the MUI phase (27) and every translation doubt (TD-1 – TD-{len(set(l.split('|')[1].strip() for l in rows))}).

### Row-by-row map

''' + '\n'.join(mp) + '''

### Owner split

| Owner | Entries |
|---|---|
| RD | ISS-RCAT-12 (Home titles, every language), ISS-RCAT-13 (PLK name) |
| PC-Doc | ISS-RCAT-14 – ISS-RCAT-16, and one per language from ISS-RCAT-17 on |
| PM | — |

### Open questions

The MUI rows assert R-100 / R-101 (REQ-002), which carry no Q-id. Q-1 – Q-23 of `requirements.md` are all settled by R1 (determined or filed, `question-status.json`); this phase touches none of them and opens none. Nothing is left open.

### Filing order

On TR261204-0027 (17.0.0.2612041; the R1 batch was filed there), after your decisions: ISS-RCAT-12, 13 (RD), then 14 – 16 and the per-language entries (PC-Doc). ISS-RCAT-14 is the same strings as the Reel Creator Opus MUI run: file it once.
'''
open(os.path.join(HERE, 'tail.md'), 'w', encoding='utf-8').write(out)
print('tail.md written,', len(left), 'doubts left')
