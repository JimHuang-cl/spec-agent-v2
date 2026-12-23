# Observations — 2026-12-15-r6-full

## O-1 · tooling · TC-008 · R6-b
R6-a-01 stopped at step 20 because Recent Task had no cards after pm clear. The first credit visit also showed a popup. R6-a-01 continued at TC-123 after manual history and credit checks.
Evidence: screenshots/flow1.png screenshots/credits8.png
Outcome: none — History is expected to be empty after reset. Manually completed controls and resumed at step 67.

## O-2 · finding · TC-008 · R6-b
First visit to My Credits showed “-- free credits are available daily. Remember to check back tomorrow!” despite 184 credits on the page, following an offline launch and online relaunch.
Evidence: screenshots/credits8.png
Outcome: ebug — ISS-RCAT6A-02

## O-3 · knowledge · TC-028 · R6-b
Snap & Sway contradicts KF-010 tip after first pick on A55 2612101: mediaPickerStoryboardTip reads “1 clip selected”.
Evidence: screenshots/b28later.png
Outcome: knowledge — KF-010 correction submitted via knowledge inbox, differing builds 2612101 and 2612111

## O-4 · environment · TC-080 · R6-c
At 19:25:49 Memory Quest preview still advertised 70 with balance 74. Generate opened Christmas Special packs, then returning showed 90 for the same ten photos before any language change. No charge on gated attempt. Check Stage price refresh before judging.
Evidence: screenshots/c804ready.png screenshots/c804price.png screenshots/c804return.png
Outcome: none — Server prices are variable. Recheck the displayed price immediately before future charges.

## O-5 · tooling · TC-094 · R6-d
Android actions.jsonl exists but taps.jsonl was not written. Coverage is row-based only, with no scored tap proof.
Outcome: none — Coverage report labels row-based counts explicitly. A new tap capture would need an instrumented run.
