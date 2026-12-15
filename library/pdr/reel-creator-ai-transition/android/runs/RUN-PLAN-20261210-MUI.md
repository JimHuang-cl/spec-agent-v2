# Run plan — Reel Creator — AI Transition templates Android, MUI phase (2026-12-10)

Table: approved v1 (`library/pdr/reel-creator-ai-transition/android/cases.csv`), phase `MUI` of `drafts/20261204-153133/phases.json`
(27 rows: TC-095 from the APK, TC-096 – TC-121 one truncation walk per language; asked by the user 2026-12-10, REQ-006).
Run folder: `runs/2026-12-10-mui/`. Nothing is filed: eBug drafts and the review page only; filing waits for the user.

**Status (2026-12-10): MUI phase done — 27 of 27: 0 Pass, 27 Fail (defect). eBug drafts and review page in `ebugs/2026-12-10-mui/` (24 entries), nothing filed.**

Rules: `.claude/skills/spec-agent-v2/SKILL.md`, `references/run.md`, `references/run-android.md`, `references/mui.md` §2–§4;
the product profile (`node scripts/profile.ts pdr/reel-creator-ai-transition spec-agent-v2 --platform android`); `preferences/runs.md`; the
knowledge brief (`node scripts/knowledge.ts pdr/reel-creator-ai-transition android --for run`); `../fixtures.md`.
Orchestrator: the chat the user started the run in; each segment is its own subagent, run without asking between segments.

## Segments
| Segment | Rows | What |
|---|---|---|
| MUI-apk | TC-095 | `node scripts/mui-strings.ts pdr/reel-creator-ai-transition --apk ~/.spec-agent-v2/android/apks/com.cyberlink.powerdirector.DRA140225_01-2612041-original.apk --out <run dir>/mui` (prefix `reel_creator_` in mui.json plus the table's quoted strings); no phone. Judge every string per language (mui.md §3); doubts in `mui-doubts.md`. Run in one subagent together with the other Reel Creator feature's MUI-apk row (same build, same strings), each recorded in its own run folder. |
| MUI-CHT-KOR | CHT, CHS, JPN, ESP, KOR | truncation walks, one per language |
| MUI-DEU-PTB | DEU, FRA, ITA, RUS, PTB | 〃 |
| MUI-NLD-ESM | NLD, IND, THA, MAY, HIN, ESM | 〃 |
| MUI-ARA-FAR | ARA, VIT, PLK, TRK, FAR | 〃 (ARA and FAR: right-to-left text, layout keeps the English order: not a fail, KP-151) |
| MUI-HEB-UKR | HEB, SVE, DAN, NOR, UKR | 〃 (HEB as ARA) |

## Already known before the walks (orchestrator's APK probe, 2026-12-10)
All 18 `reel_creator_*` string resources of 17.0.0 (2612041) have no translation in any of the 26 languages (468 missing:
English shown everywhere: 「Use」, 「Your media」, 「Language」, the Add Media type rows, 「Select …」 panel titles, the counters and
the limit / minimum toasts). The MUI-apk row confirms and records it; the walks still judge truncation of every screen,
and name each English string they see so the translation eBug lists its screens.

## Setup
- Phone: Samsung SM-A5560 (Galaxy A55), adb serial R5CXA1FBTFJ (`.serial` in the run folder; the SM-A5360 R5CTB22S05Y is also
  plugged in and is not used). Stay awake on, USB.
- Build: 17.0.0 (2612041), TR261204-0027, installed (versionCode 2612041 read 2026-12-10). Stage server (yellow Launcher bar):
  confirm at each segment start.
- Account: PDRA, signed in. Tier as Mine shows; nothing is generated in the walks (mui.md §2): they reuse the tasks already
  in Recent Task (finished and failed ones left by R1–R3). The completion notice is walked only if a task finishes during the
  walk; otherwise listed as not reached.
- Language: each row `device-android.ts <run dir> launch --lang <code>` (the row's Precondition), `locale status` to confirm,
  and every segment ends with `locale reset` (the phone's own system language is zh-Hant; reset restores it).
- Gallery fixtures: `/sdcard/Pictures/rc-opus`, `/sdcard/Movies/rc-opus` for Add Media (pick, never generate).
- Recipes: `library/pdr/reel-creator-opus/android/recipes/` (launch-to-launcher, open-add-media, open-recent-task, …) may be used.
- Each segment: `logcat start` at its start, `pull-logs <segment>` and `log-slice.ts` at its end, then checkpoint.


## Log
- 2026-12-10: plan written, run folder initialised (27 rows Not run). Usage at the start (UTC 08:45): 5-hour 77 %, weekly 64 % (6.25× Team seat).
- 2026-12-10: MUI-apk (TC-095) done, no phone: Fail (defect), all 18 reel_creator_* strings untranslated in all 26 languages (468, probe confirmed, `mui/mui-strings.md`); 16 translation doubts TD-1…TD-16 in `mui-doubts.md` (TD-1 the What is Reel Creator? body is the old Cinematic Reel text in all 26). Status: MUI-apk done; next MUI-CHT-KOR.
- 2026-12-10: MUI-CHT-KOR (TC-096 – TC-100) on the A55: 4 Pass, 1 Fail. TC-099 ESP Fail (defect): Walking Shift's description cut with 「…」 and no 「More」 (TC-019's defect, Spanish pushes it past 2 lines). No other truncation, clipping or overlap in CHT, CHS, JPN, ESP, KOR; English on screen as TC-095 lists (Use, N Photos, Select 6 photos, Your media, the three toasts, the preview-page one shown on ✕ below the minimum). New doubts TD-17 (CHS Feedback 你/您), TD-18 (ESP Feedback tú/usted); TD-3 (KOR name) seen on screen. Not reachable on Stage: Language / Aspect Ratio menus, 2–10 panel, 「… More」, hint, completion notice. Walk recipes `android/recipes/mui-walk-1.steps` + `mui-walk-2.steps` (args in their headers; only with balance < ◆54, 22 now), helper `tools/mui-screen.py`. locale reset done, logs pulled and sliced, knowledge parked I-173 – I-176.
- 2026-12-10: MUI-DEU-PTB (TC-101 – TC-105) on the A55: 0 Pass, 5 Fail (defect). New in all five: Reel Creator Home's section titles (text_theme_name, 62 px) clip glyph descenders (DEU 「Übergänge」, FRA 「Cinématographique」, ITA 「Cinematografico」, RUS 「Кинематографический」, PTB 「Transições」 cedilla); page source shows the text whole, only screenshots catch it. The earlier CHT and ESP home screenshots show the same (CHT 電影感 bottom strokes, ESP 「Cinematográfico」): TC-096–TC-098 and TC-100, recorded Pass, need re-judging from their existing screenshots. TC-019's description cut (「…」, no More) also in ITA, RUS (both templates), PTB. New doubts TD-19–TD-22 (FRA ×3, RUS); TD-4 (ITA) and TD-7 (DEU) seen on screen. Recipe mui-walk-2.steps now takes $5 (the shortcut label in the Launcher's other CMS layout). Balance 22, nothing charged. locale reset done, logs pulled and sliced (logs/MUI-DEU-PTB-20261210-181514), knowledge parked I-177.
- 2026-12-10: Re-judge, no phone: TC-096 CHT, TC-097 CHS, TC-098 JPN, TC-100 KOR now Fail (defect) for the Home section-title clipping on their existing home screenshots (crops `*-home-header-crop.png`); the R1 English Home (`2026-12-04-r1-full/screenshots/rc-home2.png`) clips the same, so the 62 px title box is short in every language. MUI-NLD-ESM (TC-106 – TC-111) on the A55: 0 Pass, 6 Fail (defect). Home titles clipped in NLD (「Overgangen」), THA (bottom loops), HIN (subscript ra of 「ट्रांज़िशन」 lost); IND, MAY, ESM letters whole (emojis cut). TC-019's description cut (「…」, no More) in NLD and IND (both templates), MAY and ESM (Walking Shift). MAY gets Reel Creator's CMS content in English (Home titles, template names, descriptions); ESM Send Feedback 「1. AI Feature Name」 in English. New doubts TD-23 – TD-27 (NLD title case, IND 「Prom」 and 「Layanan Pelanggan」, THA 「เรียงลำดับ」, MAY 「kami..」). Recipe fix: `mui-walk-2.steps` taps the failed pill at x 900 (HIN pill starts at x 769). Balance 22, nothing charged. locale reset done, logs pulled and sliced (`logs/MUI-NLD-ESM-20261210-184645`), knowledge parked I-178, I-179.
- 2026-12-10: MUI-ARA-FAR (TC-112 – TC-116) on the A55: 0 Pass, 5 Fail (defect). Home section titles clipped in all five (ARA 「سينمائي」 reads 「سنمائ」, VIT 「Điện」 reads 「Điên」, PLK 「Przejścia」 j / y tails, TRK 「Geçişler」 cedillas, FAR ی / ر / ن tails). TC-019's description cut (「…」, no More) in PLK (both; PLK also cuts the Walking Shift name 「Przesunięcie podczas chodze…」) and TRK (Walking Shift). Send Feedback field labels show raw `<font color="#F44056">` markup in ARA and TRK; VIT's Feedback consent line is in English; ARA / FAR put Arabic-Indic / Persian digits into the untranslated English strings (「Select ٦ photos」, 「۶/۶」). RTL layout unmirrored as expected (KP-151). New doubts TD-28 – TD-33 (leave dialog No: ARA 「لا يوجد」, VIT 「Ko」, TRK 「Medya yok」; ARA 「٧ يومًا」, VIT 「Mọi」, PLK 「opuścić?」). Recipe fix: `mui-walk-2.steps` `?expect 6/6`. Balance 22 → 18 during TC-116 with no task or credit call from this phone (4 credits taken outside the walk; still < ◆54). locale reset done, logs pulled and sliced (`logs/MUI-ARA-FAR-20261210-191312`), knowledge parked I-180 – I-182.
- 2026-12-10: MUI-HEB-UKR (TC-117 – TC-121) on the A55: 0 Pass, 5 Fail (defect). Home section titles clipped in all five (HEB ק tail, SVE 「Överaånaar」, DAN 「Overqanqe」, NOR 「Overqanqer」, UKR р / ф / д); UKR Walking Shift description cut, no More (TC-019); Send Feedback 「*」 white in HEB / SVE / DAN / NOR / UKR (and PLK / FAR; aapt2: styled strings lost color=#F44056). New doubts TD-34 – TD-36. Balance 6 → 2 → 48 → 44 moved outside the walks; nothing generated. locale reset done, logs pulled and sliced (`logs/MUI-HEB-UKR-20261210-193759`, no crash), knowledge parked I-183.
- 2026-12-10: MUI phase wrap-up: 27 rows, 0 Pass, 27 Fail (defect); wall 2 h 49 m, idle 0. eBug drafts `ebugs/2026-12-10-mui/` (24 entries: ISS-RCAT-12 Home titles for every language and ISS-RCAT-13 PLK name to RD; ISS-RCAT-14 [MUI] 18 untranslated strings + TD-1, ISS-RCAT-15 [ARA][TRK] markup, ISS-RCAT-16 white 「*」 in 7 languages and 19 per-language translation bugs to PC-Doc), format check 0 errors, red boxes on 63 frames, review page built (served at http://127.0.0.1:4396/), 9 doubts left for the user. Dedupe: TC-019's no-More in 11 languages = DRA262612P0082; PLK / SVE Launcher short names ruled NAB (DRA262611P0402). No Open question touched; no coverage page (MUI presses only R1's controls). report.md to be written by the orchestrator (the subagent's report-file write is refused). Nothing filed.
