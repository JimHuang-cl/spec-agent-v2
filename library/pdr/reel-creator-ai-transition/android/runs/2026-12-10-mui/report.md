# Reel Creator — AI Transition Android — MUI phase report (table v1, TC-095 – TC-121)

- Build 17.0.0 (2612041), TR261204-0027, Stage. Phone Samsung SM-A5560 (Galaxy A55), R5CXA1FBTFJ. Account PDRA.
  Table v1, draft 20261204-153133, phase MUI (REQ-002; run asked as REQ-006). 2026-12-10 08:48–11:38Z.
  Nothing generated, bought, filed or committed. (Written by the orchestrator from results.csv, run-state.md and the
  plan's Log: the wrap-up subagent could not write this file.)

## Final tally
**0 Pass, 27 Fail (all `defect`), 0 Blocked, 0 Not run.**

| Segment | Rows | Pass | Fail | Test time |
|---|---|---|---|---|
| MUI-apk (APK strings, no phone) | TC-095 | 0 | 1 | — |
| MUI-CHT-KOR | TC-096 – TC-100 | 0 | 5 | 52 m |
| MUI-DEU-PTB | TC-101 – TC-105 | 0 | 5 | 37 m |
| MUI-NLD-ESM | TC-106 – TC-111 | 0 | 6 | 29 m |
| MUI-ARA-FAR | TC-112 – TC-116 | 0 | 5 | 26 m |
| MUI-HEB-UKR | TC-117 – TC-121 | 0 | 5 | 25 m |

Wall 2 h 49 m, idle 0. TC-096 – TC-098 and TC-100 were first recorded Pass and re-judged Fail from their own
screenshots once MUI-DEU-PTB found the Home title clipping.

## Findings
| Finding | Rows | eBug draft |
|---|---|---|
| All 18 `reel_creator_*` strings untranslated in all 26 languages (「Use」, 「Your media」, 「Language」, type rows, 「Select …」, counters, limit toasts); What is Reel Creator? body is the old Cinematic Reel text in every language (TD-1) | TC-095, seen on every walk | ISS-RCAT-14 `[MUI]` (PC-Doc). Shared with Reel Creator Opus: file once |
| Reel Creator Home section titles clipped by the 62 px title box (descenders, dots, marks); English clips too (R1 rc-home2.png), so one layout bug | TC-096 – TC-121 | ISS-RCAT-12 `[UI]` (RD) |
| Template description cut with 「…」 and no More (11 languages) | e.g. TC-099, TC-103, TC-121 | existing DRA262612P0082 (not drafted) |
| PLK template name 「Przesunięcie podczas chodze…」 truncated | TC-114 | ISS-RCAT-13 `[PLK]` (RD) |
| Send Feedback labels show raw `<font color=…>` markup | TC-112 ARA, TC-115 TRK | ISS-RCAT-15 `[ARA][TRK]` |
| Send Feedback required 「*」 white, not red | PLK, FAR, HEB, SVE, DAN, NOR, UKR | ISS-RCAT-16 |
| Per-language translation bugs (doubts with a better wording; MAY CMS text in English, ESM field 1 in English, VIT consent line in English) | 19 languages | ISS-RCAT-17 – ISS-RCAT-35 (PC-Doc) |

Not counted: ARA / FAR / HEB layout not mirrored (KP-151); result-page Quick actions row scrolls sideways; 「Premium»
source badge (NAB, DRA262612P0085); PLK / SVE shorter Launcher names (NAB, DRA262611P0402).

Not reachable on Stage in any walk: Language / Aspect Ratio menus, the 2–10 photo panel, 「… More」, first-time hint,
completion notice (no task finished during a walk).

## eBugs and doubts
24 drafts in `ebugs/2026-12-10-mui/` (2 RD, 22 PC-Doc), format check 0 errors, 63 frames boxed, review page
`20261210_eBug_review_Reel-Creator-AI-Transition-MUI_17.0.0.html`. 36 doubts (TD-1 – TD-36) in `mui-doubts.md`;
9 wait for the user on the review page (TD-2, TD-8 – TD-14, TD-16). Nothing filed.

## Notes
- The PDRA balance moved outside the walks (22 → 18 → 6 → 2 → 48 → 44): another session uses the account. Every reading
  stayed below the template price, so each Generate opened the credit page.
- Recipes `recipes/mui-walk-1.steps`, `mui-walk-2.steps` (pass `$5`, the Launcher shortcut label) and `tools/mui-screen.py`
  were made and fixed during the run (HIN View Details pill, ARA digits in the counter).
- Usage (6.25× seat): 5-hour 77 % → 99 % before the 10:40Z reset, weekly 64 % → 68 %.
- Knowledge parked: I-172 – I-183.
