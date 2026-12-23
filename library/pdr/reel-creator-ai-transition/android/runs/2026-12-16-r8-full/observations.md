# Observations — 2026-12-16-r8-full

## O-1 · environment · TC-004 · R8-a
Mine went from Pro 309 to Free 309 after reset. Shared balance reached 249 after relaunch without generation (KP-173).
Evidence: screenshots/tier.png screenshots/mine001.png screenshots/shelf004.png
Outcome: none — Account state only. No paid action or Pro-only check in R8-a.

## O-2 · environment · TC-010 · R8-a
TC-010 reset got Account Not Found. Switch Account then same Google button restored PDRA with 249 without another reset (KP-093).
Evidence: screenshots/do-fail-20261216-152340.png screenshots/mine010.png
Outcome: none — Transient, recovered using same Google login.

## O-3 · finding · TC-080 · R8-c
Memory Quest run 2 showed Retry at 16:28:23 while cache read Waiting with ten uploads, then returned to Processing… without a tap by 16:28:36 (KP-268, DRA262612P0093).
Evidence: screenshots/c802-done.png screenshots/c802-check.png
Outcome: ticket — DRA262612P0093 verified on newer 2612111.

## O-4 · environment · TC-080 · R8-c
At 16:38 while A55 remained on its second Memory Quest, the shared ledger gained Credit Pack +50 and Cinematic Reel Creator -72. The two Memory Quest tasks charged 90 each. Pro test subscription +100 at 16:43 took 47 to 147.
Evidence: screenshots/c-pro-ledger.png
Outcome: none — Unrelated shared account movements, reconciled from timed ledger rows.

## O-5 · finding · TC-054 · R8-c
TC-054 Memory Quest ApplyFail after 10 uploads showed View Details → Need Help? only, neither reason nor refund information. 147 before, after and on reopen. Creative Reel -90 16:44 matched Generation failed, credits returned +90 17:01 (KF-006).
Evidence: screenshots/c54-view.png screenshots/c54-fail.png screenshots/c54-ledger.png
Outcome: ticket — DRA262612P0216 Assigned on 2612101.

## O-6 · finding · TC-084 · R8-d
Travel Recap 01 initially showed Retry, then Processing… without a tap (same as O-3).
Evidence: screenshots/d84task.png screenshots/d84after.png
Outcome: ticket — DRA262612P0093 verified on newer 2612111.

## O-7 · tooling · TC-085 · R8-d
TC-085 replay included a 500-credit purchase after My Artwork. Limited replay to first 32 steps in R8-d-01-scoped.steps. Pack setup separately verified.
Outcome: fixed — Scoped local replay through screenshot 5 only. Original replay preserved.

## O-8 · environment · TC-088 · R8-d
After the test pack took 67 to 567, shared ledger showed a separate +50, Creative Reel −90 at 18:36, refund +90 at 18:37. Balance reached 617 before Travel Recap 02.
Evidence: screenshots/d88ledger.png screenshots/d88gen.png
Outcome: none — Shared activity, matched separately from this run.

## O-9 · environment · TC-090 · R8-d
Stage push caught the tap on ? at 18:44:15, NotificationCheck routed to click_vip. A subsequent control call opened the Video Enhance intro. Back to Launcher, reopened the same project and reran from the Photo toolbar (KP-264).
Evidence: screenshots/do-fail-20261216-184417.png screenshots/d90state.png recordings/d90interrupted.mp4
Outcome: none — Known notification overlay, repeated with no banner.

## O-10 · finding · TC-094 · R8-d
All three editor entries briefly showed Retry on Travel Recap before Processing… resumed automatically, as did AI Magic (O-6).
Evidence: screenshots/d88task.png screenshots/d88after.png screenshots/d91task.png screenshots/d91after.png screenshots/d94task.png screenshots/d94after.png
Outcome: ticket — DRA262612P0093, older build than the verified fix.
