## Already drafted in the sister batch (not drafted again)

| Item | What | Where |
|---|---|---|
| TC-100 – TC-125 | Reel Creator Home section titles cut at the bottom of the 62 px title box (every language; English too) | ISS-RCAT-12 (RD), sister batch |
| TC-118 | PLK template name 「Przesunięcie podczas chodze…」 truncated | ISS-RCAT-13 (RD), sister batch |
| TC-099, every walk | 18 `reel_creator_*` strings untranslated in all 26 languages (「Use」, 「Your media」, 「Select 6 photos」, counters, toasts); TD-1 stale What is Reel Creator? body | ISS-RCAT-14 `[MUI]` (PC-Doc), sister batch: the same strings, file once |
| TC-116, TC-119 | Send Feedback raw 「<font color=…>」 markup, ARA, TRK | ISS-RCAT-15, sister batch |
| TC-118, TC-120 – TC-125 | Send Feedback required 「*」 white, PLK, FAR, HEB, SVE, DAN, NOR, UKR | ISS-RCAT-16, sister batch |
| Per language | CHS 你/您, ESP tú/usted, KOR / DEU / ITA / UKR names, FRA, RUS, NLD, IND, THA, MAY, ESM, ARA, VIT, PLK, TRK, DAN, NOR wordings (this run's TD-3 – TD-5, TD-7, TD-15, TD-17, TD-19, TD-21, TD-22, TD-24, TD-25, TD-27 – TD-30, TD-33, TD-35, TD-36, TD-38, TD-40, TD-43, TD-45) | ISS-RCAT-17 – ISS-RCAT-35, sister batch (`dedupe.txt` maps each) |

## Not raised (cited or ruled)

| Item | What | Why |
|---|---|---|
| TC-103, TC-107 – TC-111, TC-113, TC-115, TC-118, TC-119, TC-125 | Template description over two lines cut with 「…」, no 「… More」 | TC-019's defect, open same-OS ticket DRA262612P0082 (`dedupe.txt`). |
| TC-118 – TC-125 | Add Media 「Premium」 source badge at the right edge | Source row ruled NAB on Android (DRA262612P0085). |
| TC-100 – TC-125 | Launcher tile / AI Magic card names from the CMS (e.g. SVE 「Cinematic Reel-skapare」) | CMS text (KP-184); the English card is DRA262612P0081. |
| TC-118, TC-122 | PLK 「Filmowe rolki」, SVE 「Filmiska reels」 on the Launcher, shorter than the page name | Ruled NAB 2026-12-01 (DRA262611P0402). |
| TC-116, TC-120 | ARA / FAR digits inside the English strings (「Select ٦ photos」, 「۶/۶」) | Part of the untranslated strings (ISS-RCAT-14). |
| TC-116, TC-120, TC-121 | Layout keeps the English order in ARA / FAR / HEB | Expected (KP-151): not a fail, doubt or eBug. |
| TC-117 (O-2) | VIT Launcher shortcut 「Hoán Đổi Chuyển Động Nhân Vật」 (AI Character Motion Swap) cut to 2 lines with no 「…」 | Another feature's shortcut, not Reel Creator's: parked for that feature's knowledge, not drafted in this batch. |
| Photos & Videos screens | 「Photos & Videos」 type row, 「n/N files · Video …」 counter, file / video limit toasts, 「Select photos & videos」, Language and Aspect Ratio menus | Not reached: no Photos & Videos template on Stage (REQ-017, ISS-RCO-16 of R2); the APK read (TC-099) covers their strings. |

## Translation doubts

None of this batch waits for your call. Opus's own doubts (the 「PowerDirector Pro」 page: TD-18, TD-20, TD-23, TD-26, TD-31, TD-32, TD-34, TD-37, TD-39, TD-41, TD-42, TD-44, TD-46, TD-47) were shown on screen and have a plainly better wording, so they are filed above (`mui.md` §4). The APK pre-reads TD-2, TD-8 – TD-14 and TD-16 are the same strings and wordings as the sister run's and wait in the sister batch's Translation doubts panel: decide them there once for both features.

## Reconciliation against the run

Every row of the MUI phase (27, all Fail `defect`) and every translation doubt (TD-1 – TD-47, `runs/2026-12-10-mui/mui-doubts.md`).

### Row-by-row map

| Row | Lang | Result | Where it went |
|---|---|---|---|
| TC-099 | all | Fail (defect) | ISS-RCAT-14 (sister; 18 strings × 26 languages; TD-1 – TD-16 from the APK) |
| TC-100 | CHT | Fail (defect) | ISS-RCAT-12, ISS-RCAT-14 |
| TC-101 | CHS | Fail (defect) | ISS-RCAT-12, ISS-RCAT-14, ISS-RCAT-17; ISS-RCO-18 (TD-18) |
| TC-102 | JPN | Fail (defect) | ISS-RCAT-12, ISS-RCAT-14; ISS-RCO-32 (O-1) |
| TC-103 | ESP | Fail (defect) | ISS-RCAT-12, ISS-RCAT-14, ISS-RCAT-18, DRA262612P0082 |
| TC-104 | KOR | Fail (defect) | ISS-RCAT-12, ISS-RCAT-14, ISS-RCAT-19 |
| TC-105 | DEU | Fail (defect) | ISS-RCAT-12, ISS-RCAT-14, ISS-RCAT-20; ISS-RCO-19 (TD-20), ISS-RCO-33 (O-1) |
| TC-106 | FRA | Fail (defect) | ISS-RCAT-12, ISS-RCAT-14, ISS-RCAT-21 |
| TC-107 | ITA | Fail (defect) | ISS-RCAT-12, ISS-RCAT-14, ISS-RCAT-22, DRA262612P0082; ISS-RCO-20 (TD-23) |
| TC-108 | RUS | Fail (defect) | ISS-RCAT-12, ISS-RCAT-14, ISS-RCAT-23, DRA262612P0082; ISS-RCO-34 (O-1) |
| TC-109 | PTB | Fail (defect) | ISS-RCAT-12, ISS-RCAT-14, DRA262612P0082 |
| TC-110 | NLD | Fail (defect) | ISS-RCAT-12, ISS-RCAT-14, ISS-RCAT-24, DRA262612P0082; ISS-RCO-21 (TD-26) |
| TC-111 | IND | Fail (defect) | ISS-RCAT-12 (emojis), ISS-RCAT-14, ISS-RCAT-25, DRA262612P0082 |
| TC-112 | THA | Fail (defect) | ISS-RCAT-12, ISS-RCAT-14, ISS-RCAT-26; ISS-RCO-35 (O-1) |
| TC-113 | MAY | Fail (defect) | ISS-RCAT-12 (emojis), ISS-RCAT-14, ISS-RCAT-27, DRA262612P0082 |
| TC-114 | HIN | Fail (defect) | ISS-RCAT-12, ISS-RCAT-14; ISS-RCO-22 (TD-31) |
| TC-115 | ESM | Fail (defect) | ISS-RCAT-12 (emojis), ISS-RCAT-14, ISS-RCAT-28, DRA262612P0082; ISS-RCO-23 (TD-32) |
| TC-116 | ARA | Fail (defect) | ISS-RCAT-12, ISS-RCAT-14, ISS-RCAT-15, ISS-RCAT-29; ISS-RCO-24 (TD-34) |
| TC-117 | VIT | Fail (defect) | ISS-RCAT-12, ISS-RCAT-14, ISS-RCAT-30; ISS-RCO-25 (TD-37) |
| TC-118 | PLK | Fail (defect) | ISS-RCAT-12, ISS-RCAT-13, ISS-RCAT-14, ISS-RCAT-16, ISS-RCAT-31, DRA262612P0082; ISS-RCO-26 (TD-39) |
| TC-119 | TRK | Fail (defect) | ISS-RCAT-12, ISS-RCAT-14, ISS-RCAT-15, ISS-RCAT-32, DRA262612P0082; ISS-RCO-27 (TD-41) |
| TC-120 | FAR | Fail (defect) | ISS-RCAT-12, ISS-RCAT-14, ISS-RCAT-16 |
| TC-121 | HEB | Fail (defect) | ISS-RCAT-12, ISS-RCAT-14, ISS-RCAT-16 |
| TC-122 | SVE | Fail (defect) | ISS-RCAT-12, ISS-RCAT-14, ISS-RCAT-16; ISS-RCO-28 (TD-42) |
| TC-123 | DAN | Fail (defect) | ISS-RCAT-12, ISS-RCAT-14, ISS-RCAT-16, ISS-RCAT-33; ISS-RCO-29 (TD-44) |
| TC-124 | NOR | Fail (defect) | ISS-RCAT-12, ISS-RCAT-14, ISS-RCAT-16, ISS-RCAT-34; ISS-RCO-30 (TD-46), ISS-RCO-36 (O-1) |
| TC-125 | UKR | Fail (defect) | ISS-RCAT-12, ISS-RCAT-14, ISS-RCAT-16, ISS-RCAT-35, DRA262612P0082; ISS-RCO-31 (TD-47) |

### Owner split

| Owner | Entries |
|---|---|
| PC-Doc | ISS-RCO-18 – ISS-RCO-31 (Pro page translations, one per language) |
| RD | ISS-RCO-32 – ISS-RCO-36 (Pro page footer links break inside a word, one per language) |
| PM | — |

### Open questions

The MUI rows assert R-112 / R-113 (REQ-002), which carry no Q-id; no MUI row cites one. Q-18 (Photos & Videos limits) stays `not-reached` from R3 for the same reason the MUI walks skipped those screens (REQ-017), and the MUI phase does not change it. This phase opens no new question. Nothing is left open.

### Filing order

On TR261204-0027 (17.0.0.2612041), after your decisions and after the sister batch: file ISS-RCAT-12 – ISS-RCAT-35 once from the sister batch (they cover this feature's screens too), then ISS-RCO-18 – ISS-RCO-31 (PC-Doc) and ISS-RCO-32 – ISS-RCO-36 (RD) from here.
