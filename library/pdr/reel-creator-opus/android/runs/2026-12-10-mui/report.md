# Reel Creator — Opus5.5 templates Android — MUI phase report (table v1, TC-099 – TC-125)

- Build 17.0.0 (2612041), TR261204-0027, Stage. Phone Samsung SM-A5560 (Galaxy A55), R5CXA1FBTFJ. Account PDRA, Free,
  balance 44 throughout. Table v1, draft 20261204-153133, phase MUI (REQ-002; run asked as REQ-021).
  2026-12-10 08:48–14:24Z. Nothing generated, bought, filed or committed. (Written by the orchestrator from the
  wrap-up subagent's reply: the subagent could not write this file.)

## Final tally
**0 Pass, 27 Fail (all `defect`), 0 Blocked, 0 Not run.**

| Segment | Rows | Pass | Fail | Test time |
|---|---|---|---|---|
| MUI-apk (APK strings, no phone) | TC-099 | 0 | 1 | — |
| MUI-CHT-KOR | TC-100 – TC-104 | 0 | 5 | 28 m |
| MUI-DEU-PTB | TC-105 – TC-109 | 0 | 5 | 30 m |
| MUI-NLD-ESM | TC-110 – TC-115 | 0 | 6 | 35 m |
| MUI-ARA-FAR | TC-116 – TC-120 | 0 | 5 | 31 m |
| MUI-HEB-UKR | TC-121 – TC-125 | 0 | 5 | 32 m |

Wall 5 h 36 m, test time 2 h 36 m, idle 2 h 59 m (the AI Transition walks ran on the phone between MUI-apk and the
first Opus walk). Every walk segment rechecked Reel Creator Home first: Stage still lists only the Cinematic and
Transitions photo templates (REQ-017), so the walks ran on Selfie Shake / Walking Shift and each row names the
Photos & Videos screens as not reached.

## Findings
| Finding | Rows | eBug draft |
|---|---|---|
| All 18 `reel_creator_*` strings untranslated in all 26 languages (「Use」, 「Your media」, 「Select 6 photos」, counters, limit toasts); What is Reel Creator? body is the old Cinematic Reel text (TD-1) | TC-099, every walk | sister ISS-RCAT-14 `[MUI]` (same strings, file once) |
| Reel Creator Home section titles clipped by the 62 px title box | TC-100 – TC-125 | sister ISS-RCAT-12 (RD) |
| Template description cut with 「…」, no More (ESP, ITA, RUS, PTB, NLD, IND, MAY, ESM, PLK, TRK, UKR) | e.g. TC-103, TC-118, TC-125 | existing DRA262612P0082 (not drafted) |
| PLK template name 「Przesunięcie podczas chodze…」 truncated | TC-118 | sister ISS-RCAT-13 |
| Send Feedback raw `<font color=…>` (ARA, TRK); white 「*」 (PLK, FAR, HEB, SVE, DAN, NOR, UKR) | TC-116, TC-119; TC-118, TC-120 – TC-125 | sister ISS-RCAT-15, -16 |
| Per-language wordings of the shared Reel Creator / Feedback strings | 19 languages | sister ISS-RCAT-17 – ISS-RCAT-35 |
| 「PowerDirector Pro」 page translations (only Opus reached it: Free below the price opens it, ISS-RCO-15) | TC-101, 105, 107, 110, 114 – 119, 122 – 125 | ISS-RCO-18 – ISS-RCO-31 (PC-Doc, one per language) |
| Pro page footer link breaks inside a word (JPN, DEU, RUS, THA, NOR; O-1) | TC-102, 105, 108, 112, 124 | ISS-RCO-32 – ISS-RCO-36 (RD, one per language) |

Not counted: ARA / FAR / HEB layout not mirrored (KP-151); result-page Quick actions row scrolls sideways; 「Premium」
source badge (NAB, DRA262612P0085); PLK / SVE shorter Launcher names (NAB, DRA262611P0402); VIT Launcher shortcut of
AI Character Motion Swap cut to 2 lines (O-2, another feature's string).

Not reachable on Stage in any walk: Photos & Videos type row, 「n/N files · Video …」 counter, file / video limit
toasts, 「Select photos & videos」, Language / Aspect Ratio menus, 「… More」, first-time hint, completion notice; the
Unsupported File Format mask never shows on this phone (TC-038).

## eBugs and doubts
19 drafts in `ebugs/2026-12-10-mui/` (14 PC-Doc, 5 RD), format check 0 errors, 19 frames boxed, review page
`ebugs/2026-12-10-mui/20261210_eBug_review_Reel-Creator-Opus-MUI_17.0.0.html`. Deduped first against the sister
feature's unfiled MUI drafts: 24 sister entries cover this run's Reel Creator findings (`dedupe.txt` maps each; no
Opus path needed, same screens), then against the eCL pool (no same-OS ticket on any drafted string). 47 doubts
(TD-1 – TD-47) in `mui-doubts.md`: the 14 Pro page doubts are drafted here, the Reel Creator ones go to the sister
drafts, the APK pre-reads TD-2, TD-8 – TD-14, TD-16 wait on the sister review page. Nothing filed. Open questions:
none touched or opened (R-112 / R-113 carry no Q-id).

## Notes
- Balance 44 in every segment (log totalRemain=44); every Generate opened the 「PowerDirector Pro」 paywall, never the
  credit page or a task.
- Recipes `recipes/mui-walk-1/2/3.steps` and `tools/mui-screen.py` ran every walk; per-segment Launcher labels and pill
  positions are in `run-state.md`.
- Logs: one pull per segment under `logs/`, sliced; no FATAL, no failure line, no credit charge.
