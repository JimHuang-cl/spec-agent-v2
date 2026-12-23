# PowerDirector: tables to AT

Read with `at-conversion` (`node scripts/profile.ts pdr at-conversion --platform <android|ios>`). This file is what
both platforms share; each platform's suite, phone, album and rules are in its own file. The two suites are separate
repos with separate owners and share no code: a table is converted with its own platform's file only.

| Platform | AT repo | Framework | Code reference | Profile |
|---|---|---|---|---|
| Android | `rdqe-android-autotest-pdrm` | `pom-chain` | `at-conversion/references/code-android.md` | `at-conversion.android.md` |
| iOS | `AT_PDRi` (given 2026-12-15) | `pom-chain` | `at-conversion/references/code-pom-chain-ios.md` | `at-conversion.ios.md` |

- **The team's workbook (user, 2026-12-01):** the checklist is a sheet in 「PDR-A SFT.xlsx」 (AllenCW Chen's
  OneDrive; the user gave the link on 2026-12-01, read in the browser pane): one sheet per feature, named after it
  (「Image to Video」, 「AI Art」, 「AI Video Upscaler」…). **The iOS suite is written from the same workbook**: its
  repo keeps a copy and a CSV per sheet (`Checklist/`), and each iOS SFT test follows a sheet row for row, adapted
  where iOS differs. So both platforms' checklists use that sheet's layout.
- **Look-alike names:** AI Video Upscaler (`ai_video_upscaler`, iOS `test_10_ai_video_upscaler_ios.py`) is not
  Video Enhance (KP-138). Replace Background and 「Replace BG - Change Background Favorites」 are two iOS files.
- **Suite and results:** `product.json` › `at`; reading them is the Dashboard's job, not this skill's. Both suites
  report to ReportPortal project pdra under the launch name SFT.
