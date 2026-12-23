# Verify plan — TR261214-0095, PowerDirector iOS 16.9.0.190130

Scope: the tester's own bugs on the TR (Creator ETHAN_HSU): **DRI261900P0008** only. The other 22 bugs on the TR
(creators ANGOL_HUANG, JAMIE_YEH) are not in scope.

Phone: QADM_iPhone_17_Air (iPhone Air, iOS 26.2.1), on USB; build installed from TestFlight over 16.9.0 (190090), no uninstall.

## DRI261900P0008 — 「Remove AIGC Watermark」 switch shown in Menu › Settings

- Filed on 16.8.6.190051 (TR261208-0048). Expect: no UI to switch the AIGC watermark; the row is not shown.
- RD note: root cause — 16.8.6 ships C2PA metadata only, the AI badge comes later, but Settings still offered the
  switch and turning it off would badge exports → Solution: the row is left out of the settings section, and
  `AIGCWatermarkSetting.isBadgeEnabled` (false) keeps exports unbadged even when an earlier build stored the switch
  Off. Might impact: none. Comments: none.
- Today's spec: KF-026 (ruling 2026-12-10, Remus) is the bug's own Expect; nothing newer.

Checks, in one pass:
1. Home › ☰ Menu › Settings: the rows under Settings; 「Remove AIGC Watermark」 (`settingsAIGCWatermarkCell`) absent.
   The bug was 3/3 on Free / Pro / Pro+; the fix is not tier-dependent (row removed from the section), so the current
   tier is checked and named.
2. Solution's second branch (stored Off ignored): the phone's stored value is Off from R2-h on 190051 (TC-126). Save an
   existing Text to Image result from My Artwork (no credits) and pull it: no AI label top-left (`tools/icheck.sh`).
3. Side effects: the Settings section around the removed row (other rows, spacing, no blank gap).

Cost: no credits, no tier switch, no settings change to restore.
