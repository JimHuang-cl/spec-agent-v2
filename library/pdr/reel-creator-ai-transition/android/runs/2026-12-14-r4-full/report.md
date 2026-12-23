# Reel Creator AI Transition · Android · R4

The fourth run of the approved v1 table covered 108 non-MUI rows on 14 December 2026. Samsung A55 SM-A5560, Android 17, Stage, English, PDRA, PowerDirector 17.0.0 (2612101). The TR261210-0057 header confirms the build. No Figma refresh or ticket filing.

**One new finding merits review.** TC-058 showed nine distinct inputs in the one-minute Memory Quest result. The lake returned twice and the color-bar image never appeared. The Preview spec requires all selected media. The [local review](../../ebugs/2026-12-14-r4/20261214_eBug_review_Reel-Creator-AI-Transition-R4_17.0.0.html) shows the 10/40 input and final grid. The full playback is in recordings/c58.mp4. One generation was assessed for this requirement.

| Segment | Pass | Fresh Fail | Carried Fail | Blocked |
|---|---:|---:|---:|---:|
| R4-a | 26 | 1 | 2 | 0 |
| R4-b | 20 | 9 | 0 | 2 |
| R4-c | 21 | 9 | 1 | 4 |
| R4-d | 10 | 2 | 1 | 0 |
| **R4** | **77** | **21** | **4** | **6** |

All 108 rows have outcomes. 98 received fresh Pass or Fail verdicts. Of 25 failures, 17 are classified as defects and 8 as questions. No Inconclusive or Not run rows remain. TC-048/053/055/057/131 lacked the required Aspect Ratio or 16:9 fixture. TC-066 needs a moderation fixture. Available-control passes on TC-083/087/090/093 use Cover Story with a ten-file minimum, as in R3. They do not establish support for Aspect Ratio or an exact 2–10 photo workflow.

## Changes and qualifications

- R3 had 78 Pass, 24 Fail and 6 Blocked. TC-058 changed from Pass to Fail. TC-013 still failed on the second card, although the opening black page was not observed in this sample.
- TC-001/018/075/082 were carried. O-1 and O-3 show why the carried Launcher label needs rechecking. The same build changed from “Cinematic Reel Creator” to “Reel Creator” with NEW. AI Magic retained “Cinematic Reel Creator”. No carried result was overwritten.
- TC-080 took 887, 796, 753, 757 and 774 seconds from Generate to completion notice, averaging 793.3 seconds against five minutes. Observed View times include agent interactions. Upload and server processing could not be isolated.
- TC-056 briefly showed Retry and returned a square Micro Cinema result without a ratio selector. Fixed portrait output remains unverified. TC-072/076 did not show Instagram or IG Reels. Installation state can affect those targets. The absence alone does not establish a regression.
- TC-088/091/094 preserved the clips and selection but moved the editor to 00:09, 00:09 and 00:08 respectively on a five-second timeline, compared with 00:05 in R3. DRA262612P0191 already covers this. Both selected-photo toolbars still expose Reel Creator directly outside Effects (TC-089/092).
- TC-085 replay stopped at step 14 on the wrong Back locator. Manual navigation confirmed the result and return. Later Project actions in that replay were unnecessary.

## Evidence and review

The [draft reconciliation](../../ebugs/2026-12-14-r4/20261214_eBug_drafts_Reel-Creator-AI-Transition-R4_17.0.0.md) maps failures and observations. The question register lists 18 determined and five filed. Android ticket title searches and closure comments showed P0083, P0090, P0093, P0097 and P0099 verified on newer 2612111. R4 cannot establish a recurrence after those fixes. No Memory Quest ticket surfaced. P0131 concerns Selfie Shake, a different template. Confirm its scope before filing. Automatic approval review blocked the full draft-based deduplication command because of potential disclosure of QA content.

[Coverage](../../coverage.html) reports 70 controls exercised, 65 N/A and four blocked, with 51 arrows walked, six N/A and one blocked. 13 of 127 notes were classified. Android records actions.jsonl. The page reports zero separate taps and no independent dismissed-input count.

Device activity spanned 16:44:08–20:27:47 Taiwan time. run-log counted 3 h 28 min active and 16 min idle in a 3 h 44 min window. The idle gap included a 15 min 53 s push wait. See usage.csv and case-time.txt for orchestrator accounting, including work outside that window. Account-plan usage is shared.

PDRA started Free at 203 and became Pro during TC-052. Test packs added 850 credits. Generations cost 898 credits (seven × 70, one × 48 and four × 90). Shared-account activity is detailed in O-2. The final balance was 213 at 20:27. No real payment was made. Capture stopped after R4-d-20261214-202734, locale reset to system zh-Hant-TW, media volume 0.

Knowledge review closed I-239 under KP-234 and KP-012. O-2 reconfirmed KP-173. KP-171, KP-195, KF-003 and KF-004 had verification updates. All 273 entries passed validation. Ten unrelated inbox items remain open.

## Accounting and comparison

The [usage snapshot](usage.csv) through 09:00 Taiwan time on 15 December measured 42,136,692 Codex tokens including cached input across orchestration and four workers. Weekly account usage moved from 2% to 5% across the shared account. No five-hour reading was available. The 16 h 18 min wall interval includes the overnight gap after worker wrap-up at 20:35. Setup through worker wrap-up took 3 h 53 min. Per-case figures allocate worker samples between successive result records. Overlapping tests and waits limit attribution. Segment totals include their case and wrap-up rows. Account percentages cannot be summed.

Run comparison counted 207 phone minutes including 85 minutes waiting, versus 203 including 39 waiting in R3. Only TC-058 changed verdict. R3 weighted usage cannot be compared directly with raw Codex tokens. The review page passed draft validation. Browser permission was declined, so its 600 px rendering remains unchecked.
