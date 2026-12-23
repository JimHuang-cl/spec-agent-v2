# Result S3 — TR261211-0046 verify round 2 (17.0.0.2612111, SM-A5360 / Android 15, Stage, cltqauiap2 Free)

2026-12-14 14:38–14:52. `restart` R5CTB22S05Y, build read 2612111, media volume 0, `logcat start` after the restart.
Credits 27,594 at start and end (nothing spent in S3).

## Setup — Instagram installed (user-approved)

- `pm list packages`: no com.instagram.android at start.
- `am start … market://details?id=com.instagram.android` first showed the system 「Open with」 chooser (Galaxy Store /
  Google Play Store); Back, then the same with `-p com.android.vending` (no default app set). Play sheet: 「Instagram」,
  developer 「Instagram」, 「Contains ads · In-app purchases」, 142 MB, Install with no price (`screenshots/s3_play_instagram.png`).
  Tapped Install; no prompt, no password, no purchase. Download ran ~9 min (14:39 → 14:48).
- Installed 14:48:29: com.instagram.android versionName 457.0.0.55.73, installer com.android.vending. Left installed.

## DRA262612P0097 — Share to lacks 「IG Reels」 and 「Instagram」

**Verdict: OK (proposed)** — with Instagram installed, Share to reads Shorts · YouTube · **IG Reels · Instagram** ·
Facebook · More, IG Reels right before Instagram (History › View on Micro Cinema 02 and on Paper Play); with it not
installed (S1) neither shows. IG Reels hands the video to Instagram through the same share sheet as the Instagram item;
Instagram (signed out) received it and stopped at its terms / log-in page.

RD note: the result page built Share to without an IG Reels item; Instagram was missing only because it was not
installed (intended install check) → IG Reels right before Instagram when Instagram is installed, sharing through the
Instagram app the same way as the Instagram item.

What I did
1. `launch` › Cinematic Reel Creator › history icon › 「View」 on Micro Cinema 02 › read `text_share`, screenshot; drag
   the row left, screenshot.
2. Tapped IG Reels › share sheet › Instagram › Instagram's target menu › Reels › Instagram opened. Stopped there (did
   not tap Continue, no sign-in). Back to PowerDirector.
3. Tapped Instagram › same sheet › Instagram › target menu › Feed › Instagram opened (a first try landed on Messages
   because the menu had reordered; redone with Feed). Back to PowerDirector.
4. History › 「View」 on Paper Play › `text_share` again.
5. System log (ActivityTaskManager START lines) for what each tap launched.

What I saw
- **Order** (`text_share`, left to right): Shorts, YouTube, IG Reels, Instagram, Facebook, More. Before scrolling,
  Facebook is cut at the right edge and More is off screen (a scrolling row); after a drag: YouTube … More. Same order
  on Paper Play.
- **No copyright / notice dialog** for either item.
- **IG Reels** → `android.intent.action.CHOOSER` (system share sheet 「1 video」, file 「ImageToVideo -…30954065.mp4」,
  targets only 「Instagram」 and 「More」). Instagram there opens its target menu Feed / Stories / Reels / Edits;
  Reels → `SEND video/mp4` to `com.instagram.share.handleractivity.ReelShareHandlerActivity` → Instagram (signed out)
  shows 「Meta Terms and Privacy Policy」 with Continue and the toast 「You must log in before you can share on
  Instagram」.
- **Instagram** → the same CHOOSER sheet with the same two targets; target menu now Reels / Messages / Feed / Stories /
  Edits (recent use first). Feed → `SEND video/mp4` to `com.instagram.share.handleractivity.ShareHandlerActivity` →
  the same Instagram terms / log-in page. (Messages → `DirectExternalMediaShareActivityVideo` → the same page.)
- So both items share the same way (system sheet limited to Instagram), as RD's Solution says. IG Reels does not go
  straight to Instagram's Reels composer; the user still picks Reels in the sheet. The filed Expect only asked for the
  item to be present; the orchestrator may decide whether a direct-to-Reels handoff is wanted (Design).
- Not-installed branch: S1's `17.0.0.2612111_DRA262612P0097_share_to_no_instagram.png` (Shorts · YouTube · Facebook ·
  More).

Evidence: `17.0.0.2612111_DRA262612P0097_share_to_with_instagram.png`,
`17.0.0.2612111_DRA262612P0097_share_to_scrolled.png`, `17.0.0.2612111_DRA262612P0097_ig_reels_sheet.png`,
`17.0.0.2612111_DRA262612P0097_ig_reels_targets.png`, `17.0.0.2612111_DRA262612P0097_ig_reels_handoff.png`,
`17.0.0.2612111_DRA262612P0097_instagram_sheet.png`, `17.0.0.2612111_DRA262612P0097_instagram_handoff.png`,
`17.0.0.2612111_DRA262612P0097_share_to_no_instagram.png` (S1); `logs/17.0.0.2612111_DRA262612P0097_log.txt`
(START lines of each handoff). Working shots: `s3_instagram_targets.png`, `s3_instagram_messages_handoff.png`,
`s3_paperplay_share.png`.

Side effects: none seen (places checked: the six tiles' icons and labels, no clipping beyond the row's normal scroll
edge; 「IG Reels」 and 「Instagram」 labels fit their tiles; Quick actions row below unchanged; returning from Instagram
with Back lands on the same result page with the row still scrolled; Paper Play's row the same).

## Other observations

1. **Shared file is named 「ImageToVideo - Dec 14 - 1 - 1797230954065.mp4」** for a Reel Creator (Micro Cinema) result,
   as shown in the share sheet (`17.0.0.2612111_DRA262612P0097_ig_reels_sheet.png`). Another feature's prefix in the
   file name; minor, not judged — for the orchestrator.

## Knowledge (parked: I-237, I-238)

- Share to order with Instagram installed, both items via the system CHOOSER limited to Instagram; Instagram's
  sub-target decides the activity (Reels → ReelShareHandlerActivity); the share file name prefix 「ImageToVideo」.
- Instagram 457 signed out on a received video: Meta terms page + 「You must log in…」 toast; opening the Play page
  with `-p com.android.vending` avoids the Galaxy Store / Play chooser on the A53.

## State at the end (14:52)

PowerDirector on the Launcher Home tab (selected), English (system locale en-US, never changed), Wi-Fi on
(17F_QA_Wifi_5G), media volume 0. **Instagram 457.0.0.55.73 installed and left installed** (never signed in, terms not
accepted). No other setting changed; no default app set (the 「Open with」 chooser was backed out of). Logs pulled with
`pull-logs S3 --end` (`logs/S3-20261214-145147/`); `logcat status`: not running. No background commands left.
