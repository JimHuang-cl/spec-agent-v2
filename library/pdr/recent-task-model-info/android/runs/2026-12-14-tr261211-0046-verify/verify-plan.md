# Verify plan — TR261211-0046 (17.0.0.2612111, Android)

Phone: Samsung Galaxy A53 (SM-A5360, serial R5CTB22S05Y) / Android 15 (user: "use the A53").
Build: `CL_Deluxe.17.0.0.2612111_DRA261203-01_R4.zip` from the TR's OneDrive folder, APK MD5 3FC1319F… matches
`Cyberlink.MD5`; installed with `adb install -r` over 17.0.0 (2612081) on 2026-12-14 10:38.
Server: Stage (`/sdcard/cyberlink/PDR/testserver.config` present, Launcher shows STAGE).
Account (Mine, read 2026-12-14 10:40): cltqauiap2@gmail.com, **Free**, 28,468 credits.
Media volume 0. Run folder holds all 33 bugs although they span four features (the TR spans features; most bugs
are Recent task MUI): ai-mini-drama (1), recent-task-model-info (21), cinematic-reel-recommendation (7),
reel-creator-opus / reel-creator-ai-transition (7, the Reel Creator rewrite of 17.0).

Scope: the 33 eBugs created by ETHAN_HSU (`bugs.md`). RD's notes: `rd-notes.json` — every bug has a resolve note,
fixed in 2612101 (P0418: first fixed build 2612031).

## Segments (one phone, run in order, one subagent each)

| Seg | Bugs | Stage / cost |
|---|---|---|
| S1 | P0362 (AMD), P0354 (T2V) | AI Mini Drama: one drama to its first Generate video (chat turns + one video); Text to Video: one generation (Wan 2.7). Notification permission revoked first, restored after. |
| S2 | DRA262612P0082, P0083, P0086, P0091, P0080 | Reel Creator Template Preview → Add Media → Preview (40 photos) → Generate (one reel) |
| S3 | DRA262612P0095, P0096, DRA262611P0418, P0422, P0424 | Two more reels (leave during upload; Wi-Fi off), then a finished reel's task list, result page Share to and Add Text |
| S4 | MUI A: P0380, P0400 (JPN), P0381 (ESP), P0383 (DEU), P0384, P0399 (ITA), P0385 (RUS), P0386 (NLD), P0387 (THA), P0388 (HIN), P0389 (ESM) | Per-app language per bug; needs finished Image to Video, Text to Video, Text to Image and Reel tasks in My Artwork (S1–S3 leave them) |
| S5 | MUI B: P0390 (ARA), P0391 (VIT), P0392 (PLK), P0393 (TRK), P0394 (HEB), P0395 (SVE), P0396 (DAN), P0397 (UKR), P0398 (KOR), P0401 (MAY) | same; `locale reset` at the end |

## Per bug: root cause → what the build should now do

- **DRA262610P0362** AMD first video skips 「Get notified」 pre-prompt. RD: pre-prompt never built → now the first
  video order after install shows 「Get notified when your video is ready?」 with Notify me / Not now; either answer
  sends the request; never shown again; Android 13+ Notify me asks the notification permission. Check: first Generate
  video on this install (2612081 had no pre-prompt, so the flag was never set; if no dialog shows, retry once after
  `pm clear` before calling Fail), Notify me → system permission ask → video starts; second video order: no dialog.
- **DRA262611P0354** T2V ‹ on Recent tasks after Generate goes to Launcher. RD: T2V closed its own page when entered
  from a shortcut → now kept open. Check: from the Launcher shortcut (filed path) and from AI Magic › Text to Video;
  ‹ on Recent tasks returns to Text to Video; Image to Video unchanged.
- **DRA262612P0080** Reel Creator Generate always errors. RD: R8 stripped Retrofit generics → keep rule. Check: Generate
  opens Recent Task with the task Processing, no toast, task completes.
- **DRA262612P0082** Long description no More. RD: now 「… More」 on line 2; More expands; tap collapses.
- **DRA262612P0083** Add Media no panel at 0. RD: panel stays at 0 picked with counter; Next / storyboard hidden.
- **DRA262612P0086** + cell hidden at limit. RD: + stays first at 30% opacity; tap → limit toast, no Add Media; full
  opacity after any delete (Photos & Videos file limit; 2-10 Photos photo limit).
- **DRA262612P0091** Fast timeline drag frozen. RD: scrubbing mode while dragging. Check with a screen recording.
- **DRA262612P0095** Leaving Recent Task during upload stops it. RD: app-wide scope, per-task guard. Check: Home within
  5 s, another tool, wait; task progresses / finishes while away; no second upload on return.
- **DRA262612P0096** Offline card no Retry. RD: failed status query → network error card with Retry; Retry polls
  again; View when done.
- **DRA262611P0418** Task list note/card 16 pt low. RD: PR #3964, spacing to design (4dp / 16dp). Check three states.
- **DRA262611P0422** No Shorts in Share to. RD: Shorts first when YouTube installed, shares via YouTube.
- **DRA262611P0424** Add Text black preview. RD: playhead to 0.5 s after adding the title.
- **MUI (21 bugs)**: RD's Solution lists the new strings per bug (`rd-notes.json`); the build is held to the
  Solution. Where the Solution keeps part of the filed wording on a linguist's ruling (P0381 「video」 NAB; P0384 ITA
  section titles capitalised; P0400 JPN 「OK 例 / NG 例」 per Natsuko; P0391 VIT first word only) the Solution wins.
  Where RD splits a part off as CMS text (P0387 Pixverse V6 THA description, P0395 Wan 3.0 SVE description), that part
  goes to the user before the verdict.

Hold = a path not checked. Hold rows stay off the QR.
