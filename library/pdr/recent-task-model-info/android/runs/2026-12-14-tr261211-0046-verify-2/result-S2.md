# Result S2 — TR261211-0046 verify round 2 (17.0.0.2612111, SM-A5360 / Android 15, Stage, cltqauiap2)

2026-12-14 13:20–14:09. Build read 2612111 at start; media volume 0; the logcat capture from S1 was still running.
Credits 27,650 at start (Free). Fixture made for P0080: `/sdcard/Movies/rc-verify/ve-verify-3s.mp4` (720×1280,
3 s, ffmpeg testsrc2, media-scanned).

## DRA262610P0388 — chat update: failed scene images show no 「!」 and keep their credits

**Verdict: OK (proposed)** — when the lost connection made both updated scene images fail, each failed scene's page
read 「Couldn't create image / Something went wrong. Give it another try.」 with Edit (no refund promise), the card marked
both scenes as failed, and nothing in the chat said they were updated. Those images had not been charged, and the
ledger has no row for them. When Wi-Fi went off *after* the images were charged, they finished after reconnect.

RD note: one failure message for every image failure, so a lost connection after a charge still said 「Your credits have
been refunded」 → refund promised only for a server error code (4xxx/5xxx/6xxx); any other failure (lost connection)
shows 「Couldn't create image / Something went wrong. Give it another try.」.

What I did (History › 「Forbidden Romance」, the drama from round 1; credit pill 27650)
- Opening it resumed round 1's cut-off 「Create the rest of the video」 turn on its own (Other observations 1). It
  finished at 13:22 with no charge. Then the three tries:
1. **Try 1**: 「Make Scene 2 and Scene 4 heavy rain」 › Send › update card 「Create storyboard ◆10」 › Generate 13:25:10 ›
   Wi-Fi off 13:26:16, 12 s after both scene images were charged, while they were still being made › 1 min › on
   13:27:17. **Both scene images finished after reconnect** (13:27:48–49, rain shown). The voice (TTS) poll gave up
   (`TextToSpeech failed: Network: poll:-1`). Chat: 「Here's your storyboard」, all six scenes have images. ◆10 charged.
2. **Try 2**: 「Make Scene 3 and Scene 5 heavy snow」 › ◆13 › Generate 13:29:28 › Wi-Fi off 13:30:37 (1 s after the last
   scene-image charge) › **4 min** offline › on 13:34:32. **Both images finished after reconnect** (13:35:11–12). The
   TTS failed as in try 1. ◆13 charged.
3. **Try 3**: 「Make Scene 1 and Scene 6 at sunset」 › ◆13 › Generate 13:36:58 › Wi-Fi off 13:38:45, 6 s after the two
   scene images were sent (during their createSession+upload) › on 13:39:31. **Both scene images failed**
   (`MiniDramaFail … EditImageGPT2 … generation_failed - Network`, `{"error_message":"","status_code":0}`; no server
   error code). The two location relights had finished and were charged.
4. After try 3: Storyboard Result card: Scene 1 and Scene 6 show a circular-arrows placeholder instead of a picture.
   There is no 「!」 badge, but each opens the failure page. The other four scenes have pictures. Above the card, Iris's
   「Scene 1 and Scene 6 have been updated to sunset.」 is her reply to the script change, before the 「Create storyboard」
   bubble. After the images she only says 「Here's your storyboard」. Nothing claims the images updated.
   Scene 6 › 「Couldn't create image」 / 「Something went wrong. Give it another try.」 / Edit; ✕; Scene 1 › same.
5. Credit pill 27621. Pill › Details: 13:38 two 「AI Mini Drama Image Generation -3」 (locations); no rows for the
   two failed scene images; no refund rows. Every row from the three tries adds up: 27650 − 10 − 13 − 6 = 27621.
6. One step past: Scene 6 › Edit › Done › 「Regenerate Image ◆7」 › the scene image came back (13:43:08); 4 charged
   (Other observations 3).

Server error-code branch (refund still promised): **not seen** (no 4xxx/5xxx/6xxx failure happened by itself in 3 tries;
not forced, as briefed).

Evidence: `17.0.0.2612111_DRA262610P0388_chat_card_failed_scenes.png`, `17.0.0.2612111_DRA262610P0388_scene6_message.png`,
`17.0.0.2612111_DRA262610P0388_scene1_message.png`, `17.0.0.2612111_DRA262610P0388_details.png` (pill 27621 in
`…_pill_after.png`), `logs/17.0.0.2612111_DRA262610P0388_log.txt` (all three tries, charges, failures, regenerate).
Working shots: `p388_try1_*`, `p388_try2_*`, `p388_try3_offline.png`.

Side effects: none seen in the failure UI (places checked: message box and Edit on the scene page, no clipping; card
placeholders aligned; the Edit page and its 525/1000 counter). See Other observations 2 (voice failure is silent) and 3
(◆7 vs 3).

Note for the orchestrator: the filed case (charged, then the connection lost, then a false refund line) can no
longer be made to fail. In 2 of 3 tries the charged images recovered after reconnect, even after 4 min offline. The
failure we did get happened before any charge. Either way no refund was promised or owed.

## DRA262610P0415 — failed storyboard images claim a refund, credits never return

**Verdict: OK (proposed)** — all six scene images of a new storyboard failed when Wi-Fi went off while they were being
sent. Each failed scene reads 「Couldn't create image / Something went wrong. Give it another try.」 with Edit; none says
credits were refunded. The ledger shows no charge for the six failed images and no refund row, so nothing is owed.

RD note: same as P0388 (PR #3144): a lost connection after an image was charged still said 「Your credits have been
refunded」 → refund promised only on a server error code; a lost connection shows 「Something went wrong. Give it another
try.」.

What I did
1. AI Mini Drama › Forbidden Office Romance › Make my version › English › Yes, include captions › Generate. The chat
   asked for a look for Nathan Reed (Other observations 4); picked one in Choose Character › ✓ › 「The characters look
   great! Ready to create the storyboard?」 › Create storyboard ◆41 (「You'll have 27576 left」). Credit pill 27617.
2. Generate 13:51:34. Six location images, one after another, until 13:58:16, ◆18. Then six scene images and five
   voices were sent at 13:58:16; the voices were charged (◆5). The scene images were still in createSession+upload
   (~72 s) when Wi-Fi went off at 13:59:27.
3. All six scene images failed at 13:59:27: three `tti=apply_failed type=Others code=-1` (the order request was going
   out when the link dropped) and three `generation_failed - Network`. Wi-Fi back on at 14:00:18 (51 s offline).
4. Storyboard finished in that state: 「Here's your storyboard」. Every scene on the Storyboard Result card has the
   circular-arrows placeholder. Storyboard Preview: red ⓘ 「Storyboard preview unavailable. Complete the image generation
   above first to view the preview.」
5. Scene 1 › 「Couldn't create image」 / 「Something went wrong. Give it another try.」 / Edit; › Scene 2 › same; ✕.
6. Credit pill 27594 (27617 − 18 locations − 5 voices). Pill › Details: five 「AI Mini Drama Speech Generation -1」
   (13:58), six 「AI Mini Drama Image Generation -3」 (13:53–13:57). No scene-image rows and no refund rows. The filed 30-min
   refund wait does not apply: nothing was charged for the failed images and nothing was promised.

Only one try of this path was needed (failures on the first). The post-charge drop was tried on P0388's path (tries
1–2): charged images recover there. Server error-code branch: not seen.

Evidence: `17.0.0.2612111_DRA262610P0415_storyboard_failed_bottom.png` (card and preview-unavailable line),
`17.0.0.2612111_DRA262610P0415_scene1_message.png`, `17.0.0.2612111_DRA262610P0415_scene2_message.png`,
`17.0.0.2612111_DRA262610P0415_details.png` (pill before: `…_pill_before.png`),
`logs/17.0.0.2612111_DRA262610P0415_log.txt`.

Side effects: none seen (places checked: the six placeholders, the red preview line and the disabled preview tile,
scene page message and Edit, ‹ › between scenes).

## DRA262611P0080 — Video Enhance completion banner View opens a black Result

**Verdict: OK (proposed)** — twice, 「View」 on the completion banner opened that task's Result, already loaded. The
Result tab was selected and the time read 「00:00/00:03」. Play ran it (00:01 → 00:02 with the pause icon), and the
Original tab showed and played the source.

RD note: not reproducible on the current build (stage); no code change.

What I did
1. A Free account sees 「Unlock Pro to Enhance」 for every setting, so Pro is needed for this path. Unlock Pro to Enhance
   › PowerDirector Pro page › 「NT$240/Month」 › Continue › Google Play sheet 「PowerDirector Monthly Subscription …
   NT$240.00/5 min … Test card, always approves … This is a test subscription」 (SKU
   `monthlysubscription_christmas_2611`) › Subscribe (14:02). Pro active; +100 credits (giveaway_monthly).
2. Try 1: Launcher › AI Video Enhance › 3 s `ve-verify-3s.mp4` › Enhance ◆4 (14:03:31) › Recent task 「Processing… 4
   minutes left…」 › ⌂ (`btnHome`) › Launcher, app in front › banner 「Good news! Your AI Video Enhance task has been
   completed. Tap here to view your results.」 at 14:05:05 › 「View」 at 14:05:14 (screen recorded). Result page drawn
   within 3 s (the download finished at 14:05:17) › play › Original › play.
3. Try 2: the same, Enhance 14:06:12 › ⌂ › banner 14:07:34 › View › Result plays (00:01/00:03) › Original plays to
   00:03.

Evidence: `17.0.0.2612111_DRA262611P0080_banner.png`, `17.0.0.2612111_DRA262611P0080_result_3s.png`,
`17.0.0.2612111_DRA262611P0080_result_playing.png`, `17.0.0.2612111_DRA262611P0080_original_tab.png` (also
`…_original_playing.png`, `…_banner_2.png`, `…_result_playing_2.png`); recordings
`recordings/P0080-banner-view-1.mp4`, `P0080-banner-view-2.mp4`; `logs/17.0.0.2612111_DRA262611P0080_log.txt`.

Side effects: none seen (places checked: banner Close/View, Original/Result switch, time label, Save Result / Add to
Timeline / Enhance More row). Second try also logged a harmless `DownloadUriTask: IllegalArgumentException: URI is not
absolute` at Apply Effect (14:06:32). Nothing visible came of it.

## Other observations

1. **A cut-off turn resumes when its drama is opened.** Round 1 left 「Forbidden Romance」 generating the rest of the
   video, and the app was later relaunched. Opening it from History at 13:20 showed 「Generating the remaining video
   scenes.」 and logged `[SYS] pending_resume detected, resuming turn`. RefToVideo was dispatched for 4 clips at
   13:22:07 and the turn completed at once with 「Here's your drama.」. No new charge (27650 before and after). Expected
   behaviour as far as seen; noted.
2. **The storyboard voice failure is silent.** In P0388 tries 1–2 the preview narration (TextToSpeech) failed after the
   drop (`poll:-1`, `[TURN] failure`). Its 1 credit was charged and kept each time, with no refund row. The chat showed
   no message, and the Storyboard Preview card stayed as before (0:43). Whether a failed narration should say so (and
   refund) is a question for the orchestrator. It is not part of either bug. Log in `…P0388_log.txt`.
3. **「Regenerate Image ◆7」 vs 「Charge 3 credits per image」.** On a failed scene's Edit page the button reads ◆7 under
   which the line says 3 per image. The regenerate charged 4 (3 image + 1 voice). Screenshot `p388_after_done.png`.
   For the orchestrator (possible price-display bug).
4. **「1 characters isn't set yetThey need a look before you can continue.」** The new template drama stopped here with
   Nathan Reed blank. The text has 「1 characters」 and no space after 「yet」. Screenshot `O_characters_not_set_text.png`.
   Round 1's run of the same template did not ask. Possible UI string bug; not judged here.
5. **The logcat capture died at 13:39:12** when the script restarted UiAutomator2 (`UiAutomator2 gone … restarting`).
   Restarted at 13:43:15. The ring-buffer dump in `pull-logs S2` and the P0388 excerpt (taken from the phone's buffer)
   cover the gap.

## Knowledge (parked: I-229 – I-236)

- Storyboard image polling survives Wi-Fi drops of 1–4 min on 2612111. Failures come only when the drop hits
  upload/apply, and those images are not charged. The TTS poll gives up (poll:-1).
- Failed-scene UI: circular-arrows placeholder on the card (no 「!」), the scene page's message + Edit, the red
  preview-unavailable line.
- A History drama resumes a cut-off turn (`pending_resume`).
- `MyCreation receipt submitted … consumeTaskId` = a charge. Ledger row names for Image (-3) and Speech (-1)
  Generation.
- Regenerate Image ◆7 vs 3 per image. The 「1 characters isn't set yet」 step.
- Video Enhance needs Pro on Free accounts. A test monthly sub renews every 5 min and grants 100 credits. Recent task
  has btnBack and btnHome.
- The logcat capture stops when UiAutomator2 is restarted: check `logcat status` after a 「UiAutomator2 gone」 line.

## State at the end (14:09)

PowerDirector on the Launcher Home tab (selected), English (system en-US, never changed), Wi-Fi on (17F_QA_Wifi_5G;
it was off three times for P0388 and once for P0415, always turned back on), media volume 0.
**The account is now Pro** through the Google Play test subscription bought at 14:02. It is
`monthlysubscription_christmas_2611`, renewing every 5 min with no charge. It was not cancelled, because that is a Play
account setting. Later segments that expect Free should know this. Cancel it in Play › Subscriptions, or let the test
sub lapse, if Free is needed.
Credits 27,650 → 27,686: −29 P0388 tries, −4 regenerate, −41 storyboard requested (−23 charged: 18 locations + 5
voices), +100 Pro grant, −8 two enhances. Logs pulled with `pull-logs S2` (capture still running for the next
segment). No background commands left running.
