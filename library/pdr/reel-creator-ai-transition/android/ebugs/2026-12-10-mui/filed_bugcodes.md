# Reel Creator — AI Transition — Android — MUI eBugs filed 2026-12-11

Creator ETHAN_HSU (read back) · method API (create + attachment upload) · source tag [AIAgent] · TR [TR261204-0027](https://ecl.cyberlink.com/IF3/tr/BPM/FormView/TR261204-0027) · 17.0.0 build 2612041 (TR header 「17.0.0.2612041 (Deluxe)」, PowerDirector Mobile for Android, re-read before filing) · Stage server · template Generic v17.0 (23178), the TR's own · due 2026-12-16 (the TR's due date) · decisions: `decisions.md` (user, 2026-12-11: 「file all of them」)

MUI phase (`runs/2026-12-10-mui/report.md`).

**Reviewer changes against the drafts:** none; every card filed as drafted. The translation doubts on the review page are not cards and were not filed.

**Read back:** Creator, severity, belong, type tag, TR, version 17.0.0, build 2612041 and template match what was sent; every cited attachment is on its page (`ecl_if3.py files`). Status 「BugNeedReview」. Format check before filing: 0 errors, 0 warnings (`--mui`). Dedupe re-run just before filing: no new same-OS match since 2026-12-10 (`dedupe.txt` keeps the matches left unfiled). No existing ticket was commented on.

**Still to do on the web form:** OS Language (the API cannot set it).

| BugCode | Card | Sev | Belong | Files | Short Description |
|---|---|---|---|---|---|
| [DRA262612P0143](https://ecl.cyberlink.com/IF3/ebug/BPM/FormView/DRA262612P0143) | F-1 ISS-RCAT-12 | 3 | RD | 5 | PDR-A 17.0.0 - [AIAgent][UI] Reel Creator: Home section titles are cut off at the bottom in every language |
| [DRA262612P0144](https://ecl.cyberlink.com/IF3/ebug/BPM/FormView/DRA262612P0144) | F-2 ISS-RCAT-13 | 3 | RD | 2 | PDR-A 17.0.0 - [AIAgent][PLK] Reel Creator: 「Przesunięcie podczas chodzenia」 template name is truncated |
| [DRA262612P0145](https://ecl.cyberlink.com/IF3/ebug/BPM/FormView/DRA262612P0145) | F-3 ISS-RCAT-14 | 2 | PC-Doc | 7 | PDR-A 17.0.0 - [AIAgent][MUI] Reel Creator: 「Use」, 「Your media」, Add Media titles and toasts are not translated |
| [DRA262612P0146](https://ecl.cyberlink.com/IF3/ebug/BPM/FormView/DRA262612P0146) | F-4 ISS-RCAT-15 | 3 | PC-Doc | 2 | PDR-A 17.0.0 - [AIAgent][ARA][TRK] Reel Creator: Send Feedback field labels show raw 「<font color=…>」 markup |
| [DRA262612P0147](https://ecl.cyberlink.com/IF3/ebug/BPM/FormView/DRA262612P0147) | F-5 ISS-RCAT-16 | 3 | PC-Doc | 4 | PDR-A 17.0.0 - [AIAgent][PLK][FAR][HEB][SVE][DAN][NOR][UKR] Reel Creator: Send Feedback 「*」 is white, not red |
| [DRA262612P0148](https://ecl.cyberlink.com/IF3/ebug/BPM/FormView/DRA262612P0148) | F-6 ISS-RCAT-17 | 3 | PC-Doc | 1 | PDR-A 17.0.0 - [AIAgent][CHS] Reel Creator: Send Feedback mixes 「你」 and 「您」 |
| [DRA262612P0149](https://ecl.cyberlink.com/IF3/ebug/BPM/FormView/DRA262612P0149) | F-7 ISS-RCAT-18 | 3 | PC-Doc | 3 | PDR-A 17.0.0 - [AIAgent][ESP] Reel Creator: Send Feedback and Recent Task switch between tú and usted |
| [DRA262612P0150](https://ecl.cyberlink.com/IF3/ebug/BPM/FormView/DRA262612P0150) | F-8 ISS-RCAT-19 | 3 | PC-Doc | 2 | PDR-A 17.0.0 - [AIAgent][KOR] Reel Creator: feature name differs between the 「?」 sheet and its pages |
| [DRA262612P0151](https://ecl.cyberlink.com/IF3/ebug/BPM/FormView/DRA262612P0151) | F-9 ISS-RCAT-20 | 3 | PC-Doc | 1 | PDR-A 17.0.0 - [AIAgent][DEU] Reel Creator: feature name 「Reel-Creator」 vs 「Reel Creator」 |
| [DRA262612P0152](https://ecl.cyberlink.com/IF3/ebug/BPM/FormView/DRA262612P0152) | F-10 ISS-RCAT-21 | 3 | PC-Doc | 3 | PDR-A 17.0.0 - [AIAgent][FRA] Reel Creator: sheet title, Auto Pass banner and Feedback field 3 are mistranslated |
| [DRA262612P0153](https://ecl.cyberlink.com/IF3/ebug/BPM/FormView/DRA262612P0153) | F-11 ISS-RCAT-22 | 3 | PC-Doc | 2 | PDR-A 17.0.0 - [AIAgent][ITA] Reel Creator: feature name differs between screens |
| [DRA262612P0154](https://ecl.cyberlink.com/IF3/ebug/BPM/FormView/DRA262612P0154) | F-12 ISS-RCAT-23 | 3 | PC-Doc | 3 | PDR-A 17.0.0 - [AIAgent][RUS] Reel Creator: title case and imperative 「Выберите」 |
| [DRA262612P0155](https://ecl.cyberlink.com/IF3/ebug/BPM/FormView/DRA262612P0155) | F-13 ISS-RCAT-24 | 3 | PC-Doc | 3 | PDR-A 17.0.0 - [AIAgent][NLD] Reel Creator: English title case in three strings |
| [DRA262612P0156](https://ecl.cyberlink.com/IF3/ebug/BPM/FormView/DRA262612P0156) | F-14 ISS-RCAT-25 | 3 | PC-Doc | 1 | PDR-A 17.0.0 - [AIAgent][IND] Reel Creator: Send Feedback title and field 3 are wrong |
| [DRA262612P0157](https://ecl.cyberlink.com/IF3/ebug/BPM/FormView/DRA262612P0157) | F-15 ISS-RCAT-26 | 3 | PC-Doc | 1 | PDR-A 17.0.0 - [AIAgent][THA] Reel Creator: 「Order Issues」 tab means sorting problems |
| [DRA262612P0158](https://ecl.cyberlink.com/IF3/ebug/BPM/FormView/DRA262612P0158) | F-16 ISS-RCAT-27 | 3 | PC-Doc | 3 | PDR-A 17.0.0 - [AIAgent][MAY] Reel Creator: Home titles, template names and descriptions are in English |
| [DRA262612P0159](https://ecl.cyberlink.com/IF3/ebug/BPM/FormView/DRA262612P0159) | F-17 ISS-RCAT-28 | 3 | PC-Doc | 2 | PDR-A 17.0.0 - [AIAgent][ESM] Reel Creator: Send Feedback 「1. AI Feature Name」 is in English |
| [DRA262612P0160](https://ecl.cyberlink.com/IF3/ebug/BPM/FormView/DRA262612P0160) | F-18 ISS-RCAT-29 | 3 | PC-Doc | 2 | PDR-A 17.0.0 - [AIAgent][ARA] Reel Creator: leave dialog 「لا يوجد」 and 「٧ يومًا」 |
| [DRA262612P0161](https://ecl.cyberlink.com/IF3/ebug/BPM/FormView/DRA262612P0161) | F-19 ISS-RCAT-30 | 3 | PC-Doc | 3 | PDR-A 17.0.0 - [AIAgent][VIT] Reel Creator: Send Feedback consent line is in English |
| [DRA262612P0162](https://ecl.cyberlink.com/IF3/ebug/BPM/FormView/DRA262612P0162) | F-20 ISS-RCAT-31 | 3 | PC-Doc | 1 | PDR-A 17.0.0 - [AIAgent][PLK] Reel Creator: leave dialog 「Czy na pewno chcesz opuścić?」 is incomplete |
| [DRA262612P0163](https://ecl.cyberlink.com/IF3/ebug/BPM/FormView/DRA262612P0163) | F-21 ISS-RCAT-32 | 3 | PC-Doc | 1 | PDR-A 17.0.0 - [AIAgent][TRK] Reel Creator: leave dialog No reads 「Medya yok」 |
| [DRA262612P0164](https://ecl.cyberlink.com/IF3/ebug/BPM/FormView/DRA262612P0164) | F-22 ISS-RCAT-33 | 3 | PC-Doc | 2 | PDR-A 17.0.0 - [AIAgent][DAN] Reel Creator: English title case on the failed-task dialog and template names |
| [DRA262612P0165](https://ecl.cyberlink.com/IF3/ebug/BPM/FormView/DRA262612P0165) | F-23 ISS-RCAT-34 | 3 | PC-Doc | 2 | PDR-A 17.0.0 - [AIAgent][NOR] Reel Creator: English title case on the failed-task dialog and template names |
| [DRA262612P0166](https://ecl.cyberlink.com/IF3/ebug/BPM/FormView/DRA262612P0166) | F-24 ISS-RCAT-35 | 3 | PC-Doc | 2 | PDR-A 17.0.0 - [AIAgent][UKR] Reel Creator: feature name differs between screens |

| Feature | Platform | AI Found # | Created # | Known # |
|---|---|---|---|---|
| Reel Creator — AI Transition | Android | 28 | 24 | 4 |
