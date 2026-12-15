# Run plan — Reel Creator — Opus5.5 templates Android, MUI phase (2026-12-10)

Table: approved v1 (`library/pdr/reel-creator-opus/android/cases.csv`), phase `MUI` of `drafts/20261204-153133/phases.json`
(27 rows: TC-099 from the APK, TC-100 – TC-125 one truncation walk per language; asked by the user 2026-12-10, REQ-021).
Run folder: `runs/2026-12-10-mui/`. Nothing is filed: eBug drafts and the review page only; filing waits for the user.

**Status (2026-12-10): MUI phase done: 27 rows, 0 Pass, 27 Fail (defect); 19 eBug drafts in `ebugs/2026-12-10-mui/` (review page built, nothing filed); report.md (written by the orchestrator from the wrap-up reply if absent).**

Rules: `.claude/skills/spec-agent-v2/SKILL.md`, `references/run.md`, `references/run-android.md`, `references/mui.md` §2–§4;
the product profile (`node scripts/profile.ts pdr/reel-creator-opus spec-agent-v2 --platform android`); `preferences/runs.md`; the
knowledge brief (`node scripts/knowledge.ts pdr/reel-creator-opus android --for run`); `../fixtures.md`.
Orchestrator: the chat the user started the run in; each segment is its own subagent, run without asking between segments.

## Segments
| Segment | Rows | What |
|---|---|---|
| MUI-apk | TC-099 | `node scripts/mui-strings.ts pdr/reel-creator-opus --apk ~/.spec-agent-v2/android/apks/com.cyberlink.powerdirector.DRA140225_01-2612041-original.apk --out <run dir>/mui` (prefix `reel_creator_` in mui.json plus the table's quoted strings); no phone. Judge every string per language (mui.md §3); doubts in `mui-doubts.md`. Run in one subagent together with the other Reel Creator feature's MUI-apk row (same build, same strings), each recorded in its own run folder. |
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

## No Photos & Videos templates on Stage (REQ-017)
Each walk segment rechecks Reel Creator Home first. While Home lists no Photos & Videos template, the screens only such a
template shows (the 「Photos & Videos」 type row, the 「{n}/{N} files · Video …」 counter, the file / video limit toasts, the
Language and Aspect Ratio settings card) are walked on what a photo template shows instead; each row's result names the
screens it could not reach (「not reached: no Photos & Videos template on Stage, O-3 of R2」) and is judged on the rest.

## Log
- 2026-12-10: plan written, run folder initialised (27 rows Not run). Usage at the start (UTC 08:45): 5-hour 77 %, weekly 64 % (6.25× Team seat).
- 2026-12-10: MUI-apk (TC-099) done, no phone: Fail (defect), all 18 reel_creator_* strings untranslated in all 26 languages (468, probe confirmed, `mui/mui-strings.md`); 16 translation doubts TD-1…TD-16 in `mui-doubts.md` (TD-1 the What is Reel Creator? body is the old Cinematic Reel text in all 26). Status: MUI-apk done; next MUI-CHT-KOR.
- 2026-12-10: MUI-CHT-KOR (TC-100 – TC-104) done 19:48–20:16 local on the A55: 0 Pass, 5 Fail (defect). Home still lists no Photos & Videos template (REQ-017): walks on Selfie Shake / Walking Shift, Photos & Videos screens named as not reached. Reel Creator Home section titles clipped in all five (the sister run's ISS-RCAT-12); ESP Walking Shift description cut with 「…」 and no More (DRA262612P0082); JPN Pro paywall link wraps inside 「プライバシー ポリシー」 (O-1, off-feature). Doubts TD-17 (CHS 你/您, = sister TD-17), TD-18 (CHS paywall 「熱門」), TD-19 (ESP tú/usted, = sister TD-18). Recipes copied from the sister and split (mui-walk-3.steps = the Generate tap after the pill check); balance 44 throughout, every Generate opened the Pro paywall, nothing generated. Logs MUI-CHT-KOR-20261210-201555 sliced. Next MUI-DEU-PTB.
- 2026-12-10: MUI-DEU-PTB (TC-105 – TC-109) done 20:16–20:46 local on the A55: 0 Pass, 5 Fail (defect). Home still lists no Photos & Videos template (REQ-017): walks on Selfie Shake / Walking Shift, Photos & Videos screens named as not reached. Home section titles clipped in all five (DEU 「Übergänge」, FRA 「Cinématographique」, ITA 「Cinematografico」, RUS 「Кинематографический」, PTB 「Transições」 cedilla; ISS-RCAT-12 of the sister run); descriptions cut with 「…」 and no More (DRA262612P0082): ITA Selfie Shake, RUS both, PTB Walking Shift. Off-feature: Pro paywall footer links break inside the word in DEU and RUS (O-1 extended). Doubts TD-20 (DEU paywall 「Unbegrenze」), TD-21 / TD-22 (FRA, = sister TD-19 / TD-21), TD-23 (ITA paywall subtitle), TD-24 (RUS, = sister TD-22). Balance 44 throughout, every Generate opened the Pro paywall, nothing generated or bought. Logs MUI-DEU-PTB-20261210-204610 sliced. Next MUI-NLD-ESM.
- 2026-12-10: MUI-NLD-ESM (TC-110 – TC-115) done 20:46–21:21 local on the A55: 0 Pass, 6 Fail (defect). Home still lists no Photos & Videos template (REQ-017): walks on Selfie Shake / Walking Shift, Photos & Videos screens named as not reached. Home section titles clipped: NLD 「Overgangen」 (g tails), THA both titles, HIN 「ट्रांज़िशन」 (loses ्र); IND / MAY / ESM letters whole, emojis cut flat (ISS-RCAT-12 of the sister run). Descriptions cut with 「…」 and no More (DRA262612P0082): NLD and IND both templates, MAY and ESM Walking Shift. English beyond TC-099's list: MAY CMS content, ESM Feedback 「1. AI Feature Name*」. Off-feature O-1 extended: THA paywall footer links break inside the word. Doubts TD-25 – TD-32: five reuse the sister run's wording (TD-25 = sister TD-23 NLD title case, TD-27 / TD-28 = TD-24 / TD-25 IND, TD-29 = TD-26 THA, TD-30 = TD-27 MAY), three new paywall doubts (TD-26 NLD 「59% UIT」, TD-31 HIN 「असीमित गुण」, TD-32 ESM 「59% DESACTIVADO」 / 「Video Mejorar」). Balance 44 throughout, every Generate opened the Pro paywall, nothing generated or bought. Logs MUI-NLD-ESM-20261210-212112 sliced. Next MUI-ARA-FAR.
- 2026-12-10: MUI-ARA-FAR (TC-116 – TC-120) done 21:21–21:52 local on the A55: 0 Pass, 5 Fail (defect). Home still lists no Photos & Videos template (REQ-017): walks on Selfie Shake / Walking Shift, Photos & Videos screens named as not reached. Findings and wording reuse the sister run's TC-112 – TC-116 (same strings): Home section titles clipped in all five (ARA 「سينمائي」 reads 「سنمائ」, VIT 「Điên ảnh」, PLK y / j tails, TRK 「Gecisler」, FAR 「سنمای」); raw `<font color="#F44056">` markup on the Send Feedback AI-tab labels in ARA and TRK; descriptions cut with 「…」 and no More (DRA262612P0082): PLK both templates plus the Walking Shift name 「Przesunięcie podczas chodze…」, TRK Walking Shift. English beyond TC-099's list: VIT Send Feedback consent line. ARA / FAR show Arabic-Indic / Persian digits inside the English strings (「Select ٦ photos」, counter 「٦/٦」, 「۶/۶」; the recipe's ?expect 6/6 skipped without stopping); RTL text in the English layout expected (KP-151). Feedback asterisks white in PLK and FAR (style only). Off-feature O-2 new: VIT Launcher shortcut 「Hoán Đổi Chuyển Động Nhân Vật」 cut to 2 lines with no 「…」. Doubts TD-33 – TD-41: four reuse the sister run's wording (TD-33 = sister TD-28 ARA 「لا يوجد」, TD-35 / TD-36 = TD-30 / TD-31 VIT 「Ko」 / 「Mọi」, TD-38 = TD-32 PLK 「opuścić?」, TD-40 = TD-33 TRK 「Medya yok」), four new paywall doubts (TD-34 ARA 「59% إيقاف」, TD-37 VIT 「59% TẮT」 / 「Ko Dấu chìm」 / 「Video Cải thiện」, TD-39 PLK 「Brak Znak wodny」 / 「Wideo Ulepszenie」, TD-41 TRK 「59% KAPALI」 / 「Video İyileştir」); FAR none. PLK: UiAutomator2 dropped once at walk-2 step 72 (restarted by the tool, last 6 steps by hand). Balance 44 throughout, every Generate opened the Pro paywall, nothing generated or bought. Logs MUI-ARA-FAR-20261210-215149 sliced (no FATAL). Next MUI-HEB-UKR.
- 2026-12-10: MUI-HEB-UKR (TC-121 – TC-125) done 21:52–22:24 local on the A55: 0 Pass, 5 Fail (defect). Home still lists no Photos & Videos template (REQ-017). Same findings and wording as the sister run's TC-117 – TC-121: Home titles clipped in all five (HEB ק, SVE / DAN / NOR g tails, UKR р ф д), white Feedback asterisks in all five, UKR Walking Shift description cut with no More (DRA262612P0082); HEB RTL text in the English layout expected (KP-151). Off-feature O-1 extended: NOR paywall footer 「Personvernerklærin/g」. Doubts TD-42 – TD-47 (TD-43 / TD-45 = sister TD-35 / TD-36; new paywall doubts SVE, DAN, NOR, UKR). Balance 44, nothing generated or bought. Logs MUI-HEB-UKR-20261210-222409 sliced (no FATAL).
- 2026-12-10: MUI phase wrap-up: 27 Fail (defect), wall 5 h 36 m, test 2 h 36 m. Deduped against the sister feature's unfiled MUI drafts first: ISS-RCAT-12 – ISS-RCAT-35 cover every Reel Creator finding of this run (same strings, same screens; `dedupe.txt`), so only Opus's own are drafted: ISS-RCO-18 – ISS-RCO-31 (Pro page translations, PC-Doc, one per language) and ISS-RCO-32 – ISS-RCO-36 (Pro page footer links break mid-word, RD); format check 0 errors, review page `ebugs/2026-12-10-mui/20261210_eBug_review_Reel-Creator-Opus-MUI_17.0.0.html`. No open question touched. Nothing filed or committed.
