# Result A — TR261216-0056 verify, English (2026-12-17 11:52–11:59)

- Build: 17.0.0 (2612161), read by `device-android.ts build`. Samsung Galaxy A53 5G SM-A5360 (R5CTB22S05Y), Android 15.
- Server: Stage. The Launcher shows a yellow 「STAGE」 badge (no yellow bar across the top on this build); `[AID]Stage_Server` in the page source.
- Account: cltqauiap2@gmail.com (qau2 CLT). Free with 24383 credits at the start. Free shows 「Unlock Pro to Enhance」 with no price, so the
  Pro monthly test subscription was bought at 11:54 (Play sheet: 「Test card, always approves」, 「You will not be charged」, NT$240.00/5 min; +100 credits → 24483, Pro).

## DRA262611P0076 — NOT FIXED
- Steps: pushed the ticket's five clips, picked each in AI Video Enhance › Add Media, read Selected Length and the button price; then enhanced the 30 s clip and read the ledger. Standard / Natural / 30fps / 720p, 「Charge 1 credit per second」 for every clip.

| Clip | ffprobe | MediaStore on the A53 | Preview time | Selected Length | Button | Expected |
|---|---|---|---|---|---|---|
| source_1s | 1.000 s | 1033 ms | 00:01 | 00:02 | Enhance 2 | 1 |
| source_3s | 3.000 s | 3033 ms | 00:03 | 00:04 | Enhance 4 | 3 |
| source_30s | 30.000 s | 30033 ms | 00:30 | 00:31 | Enhance 31 | 30 |
| source_3min | 180.000 s | 180033 ms | 03:00 | 03:01 | Enhance 181 | 180 |
| control_1s_no-padding | 1.000 s | 1000 ms | 00:01 | 00:01 | Enhance 1 | 1 |

- Charge: Enhance on source_30s at 11:56:50; balance 24483 → 24452 (−31) at 11:57:01; ledger 「Video Enhancer −31, 2026/12/17 11:57」; the task card reads 「0:31」. It finished normally.
- Evidence: screenshots/17.0.0.2612161_DRA262611P0076_01 … _06 (1 s, 3 s, 30 s, 3 min, control, ledger); 17.0.0.2612161_DRA262611P0076_log.txt
- RD note: not reproducible on a Pixel 9a, suspects the A53 reports a longer video track → no change made (Solution N/A). The readings agree with that suspicion: MediaStore on
  this A53 gives each source clip 33 ms more and the control none, and the app's length follows it (one second up). The source clips have an edit list starting at 1024/15360, the
  control at 0 (ffprobe); that this causes the 33 ms is an inference, and which value the app reads was not seen in the log. The app's own preview time shows the right length.
- Side effects: not applicable (nothing was changed).
- Not checked: a non-Samsung phone.
