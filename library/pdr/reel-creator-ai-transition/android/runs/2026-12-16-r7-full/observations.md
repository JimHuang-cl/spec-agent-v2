# Observations — 2026-12-16-r7-full

## O-1 · tooling · TC-122 · R7-b
Sign-in after pm clear: the app's sign-in page loaded later than the recipe's fixed 4 s, so the tap on the Google button did nothing and the recipe stopped at 「You're signed in」; a second sign-in by hand went through. a55-first-entry.steps now waits for 「Forgot Password」 before the tap (changed after the last reset, not yet played).
Outcome: fixed — recipes/a55-first-entry.steps waits for the sign-in page (Forgot Password) instead of 4 s, and 8 s after the tap

## O-2 · knowledge · TC-038 · R7-c
Generate prices of the fixed-count Transitions templates rose again on Stage on 2026-12-16: Snap & Sway 72 (54 on 2026-12-15), One Shot Flow 120 (90 on 2026-12-15); Micro Cinema stays 48, Photos & Videos templates (Memory Quest, Paper Play, Memory Map, Motion Scan) 90. Adds to KP-189. Prices as shown, nothing charged.
Evidence: screenshots/b29p.png screenshots/b49.png screenshots/b45.png screenshots/b48b.png
Outcome: knowledge — inbox I-261

## O-3 · environment · TC-052 · R7-c
A +100 「Monthly Credit Bonus (for Pro Subscribers)」 entered the shared PDRA account at 2026/12/16 09:55 although this run bought nothing and Mine read Free at 09:49; balances of R7-c are matched by ledger row (272-90+100=282).
Evidence: screenshots/c52mine.png screenshots/c52ledger.png
Outcome: none — account state: the shared PDRA account got its monthly Pro bonus; charges matched by ledger row

## O-4 · environment · TC-080 · R7-c
The shared PDRA account was charged AI Transition -72 (6 units) at 2026/12/16 10:29:06 while this phone only waited on a Memory Quest task; this phone's Recent Task and task cache hold no such task, so another device is using the account. Balance went 192-90-72=30. Balances of R7-c are matched by ledger row.
Evidence: screenshots/c803view.png screenshots/c803ledger.png
Outcome: none — account state: another device on the shared account; charges matched by ledger row

## O-5 · tooling · TC-077 · R7-d
Replay flow R7-c-04 stopped four times for reasons outside the rows: the Mine tab reads 「Pro」 on a Pro account (lbl Mine), the Pro My Credits page has other ids, the Use tap at step 56 left the template preview open, and steps 99–101 tap My Artwork before AI Magic. R7-c-03 pressed Back in TC-134 before the result page loaded, and its TC-054 would tap the older card's View, so TC-054 was run by hand.
Outcome: none — the stopped rows were run by hand and pass on their own evidence; the flows are this run's files, and the causes (Pro tab label, result page still loading) are named here for the next replay.ts run

## O-6 · knowledge · TC-080 · R7-d
Memory Quest generations took 12 min 51 s to 14 min 13 s after the upload on 2612101 (five runs, average 13 min 22 s, 90 credits each); Micro Cinema took about 4 min. Confirms KP-246 with a longer average.
Evidence: quest-timing.jsonl
Outcome: knowledge — inbox I-262

## O-7 · environment · TC-088 · R7-d
A +30 「Loyalty Credit Bonus (for PowerDirector Subscribers)」 entered the shared PDRA account at 2026/12/16 11:45 while this phone only waited on Travel Recap 02: another device signed in to the account. Balance 639 - 120 + 30 = 549; charges of R7-d are matched by ledger row.
Evidence: screenshots/88ledger.png
Outcome: none — account state: a bonus from another device's sign-in (KP-072, KP-173); charges matched by ledger row

## O-8 · tooling · TC-084 · R7-d
travel-recap-three.steps stopped at 「lbl Text to Image」 in TC-084: the album list now has nine albums and Text to Image sits below the screen.
Outcome: fixed — recipes/travel-recap-three.steps scrolls to the album first (scrollto); played to the end three times after the change (TC-088, TC-091, TC-094)

## O-9 · knowledge · TC-094 · wrap-up
Travel Recap (Transitions, 3 photos, 120 credits) took 223 s, 323 s, 187 s and 217 s from Generate to the completion notice (average 238 s); KP-246 gives 3 min 45 s to 4 min 20 s, so the range is wider. All three editor returns after a generation read 00:10/00:05, as R6 (confirms KP-247).
Evidence: screenshots/88notice.png screenshots/88return.png screenshots/91return.png screenshots/94return.png
Outcome: knowledge — inbox I-262
