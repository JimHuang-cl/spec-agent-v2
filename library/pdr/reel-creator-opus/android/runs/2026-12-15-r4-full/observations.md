# Observations — R4 (2026-12-15, 17.0.0 2612101, Sony XQ-BT52)

- **O-1 (TC-017)** After muting on one template and swiping to the next, the next template plays muted but its volume
  icon shows the unmuted speaker; one tap unmutes it and the icon does not change (as R1–R3 O-1 / O-2).
  Evidence: screenshots/TC-017-icons.png, tools/track-volume.sh readings in TC-017.
- **O-2 (setup)** The Sony's system language was Thai (th-TH only) at the start of R4-a, and `launch --lang en-US`
  failed on it (Appium Settings 8.4.3: `NoSuchMethodException … IActivityManager … updateConfiguration`). English
  (United States) was added in Settings › Languages and moved first (Thai second) at 11:33; restore Thai first at the
  run's end if the user wants it back.
- **O-3 (TC-021)** Template 〈Golden Year〉 (Year-End Recap card 2, Photos & Videos, 1:00) never plays its example: the
  preview shows one still picture (the red envelope and gold seal) with no blue timeline and no play icon, unchanged after
  15 s, at two openings (12:38 and 12:40); the log shows no ExoPlayer Init for it (the other templates log one at each
  opening). Other templates of the row play. Evidence: screenshots/TC-021-after.png, screenshots/O-3-golden-year-still.png.
  To draft as an eBug at the wrap-up if it still holds (CMS example video or app).
- **O-4 (TC-038)** Two 7-byte GIFs already on the Sony (`2021-09-15-17-44-29-106.gif`, `…-17-54-13-557.gif`; MediaStore
  width/height null) show as grey placeholder tiles in Add Media with no 「Unsupported File Format」 mask; a tap is refused
  with the toast 「The media clip's file format is not supported.」 (13:19:57). For Q-11 / DRA262612P0089 (unsupported-file
  conditions): the app does refuse a broken file, but only by toast, not by the Design's mask. Evidence:
  screenshots/TC-038-bysize.png.
- **O-5 (TC-055)** The Stage CMS changed the Reel Creator Home's card art during R4-c (between 14:44 and 15:25): Trending card 1
  now shows 〈Latte Days〉 art, card 2 〈Cafe Files〉, card 3 〈Neon Old Town〉, and the Year-End Recap cards changed too, while
  the opened templates are still 〈Paper Play〉 / 〈Year in Pages〉 (in zh-Hant the first Trending card opened 〈年度頁面〉). The
  TC-052 settings survey (tools/survey-settings-R4c.txt) predates it: R4-d should re-read the shelf before naming templates.
  Evidence: screenshots/TC-055-home4.png.
- **O-6 (TC-061, TC-055)** On 2612101 / Stage a photos & videos task generates only when it holds no photo: 〈Paper Play〉
  with ten 5-s clips generated (TC-061: 1080 × 1920, 60.0 s, charged 70, not refunded), while every input with photos
  failed — six photos + four clips (TC-057, TC-059 in 中文 (台灣)), ten photos (TC-062), and R4-c's four tries (TC-055).
  Refines TC-055's eBug draft: the failure follows the photos. The app logs no S3 upload and no applyEffect line for
  any photos & videos task (photo templates log both), so the cause is not visible on the phone.
  Evidence: screenshots/TC-061-result.png, TC-061-frames.png, TC-062-failed.png.
- **O-7 (TC-055, TC-057)** TC-055's 「nothing charged」 is net, not literal: Credit Details shows each failed photos &
  videos task charged 「Creative Reel -70」 at Generate and 「Generation failed, credits returned +70」 about 1 min later
  (R4-c 14:21/14:22, 15:29/15:30; R4-d 15:44/15:45, 16:16/16:17, 16:56/16:57), before the card turns to 「View Details」;
  the credit pill never showed the dip. The refund works; the failure card still says nothing about it (only 「Need
  Help?」). Evidence: screenshots/TC-057-ledger.png, TC-059-ledger.png, TC-062-ledger.png.
- **O-8 (TC-061, TC-067)** A photos & videos card shows only 「Processing…」 with an empty bar and no 「N minutes left」 line
  for its whole run (13.5 min for TC-061's clips-only task, 16:35–16:49), while photo-template cards show 「N minutes
  left…」 and a moving bar; photos & videos cards also carry no counter in their name (「Paper Play」, not 「Paper Play
  01」). For the wait rule (no wait over 10 s without a moving indicator) and TC-067's card rule on photos & videos
  templates once they generate. Evidence: screenshots/TC-061-m1.png … TC-061-m8.png, TC-057-rt.png.
- **O-9 (TC-077, TC-081, TC-083)** 2612101 changed the result page: 「Share to」 gained 「Shorts」 and 「Instagram」 (now
  Shorts, YouTube, TikTok, Instagram, Facebook, More; still no 「IG Reels」), and Send Feedback gained an 「Attach
  Screenshots (Images)」 section (「0 MB of 5 MB used」, ＋ only, no screenshot attached). DRA262612P0097 and P0099 are
  fixed in part. Evidence: screenshots/TC-077-share-scrolled.png, TC-083-attach.png.
- **O-10 (TC-086, TC-001)** On 2612101 the Launcher shortcut reads 「Reel Creator」 but the AI Magic tab's AI Creation card
  still reads 「Cinematic Reel Creator」 (both CMS names, KP-184): DRA262612P0081 is fixed for the Launcher tile only.
  Evidence: screenshots/R4e-start.png, TC-086-aimagic.png.
- **O-11 (TC-087, TC-091, TC-094, TC-097)** On the Sony the preview page's Language box (784,2066) opens its menu at once,
  but an `els` page read or an element click (`id reelCreatorDropdownSelectBox`) right after can hang ~2 min (KF-011);
  tapping the box and the items by coordinates (日本語 697,1515; English 697,1365) does not. Tool timing only.
- **O-12 (TC-064, TC-136)** On 2612101 the 「PowerDirector Pro」 page that 「Generate」 opens on Free with too few credits is a
  「Christmas Special」 page offering 「NT$1210/Year … with 7-day free trial」 and 「Receive 35 credits during free trial」 (Mine
  also reads 「Try Pro 7 days for free」 for acda.test7 on the Sony). R2/R3 on 2612041 (Samsung) showed the same page with no
  trial text. R-086 says 「沒有免費試用」: TC-064's card now covers both the Pro page and the trial. Evidence:
  screenshots/TC-064-after.png.
- **O-13 (TC-066)** System Back from the preview page returns to Add Media with every pick cleared (「0/40 files」), so the
  ten files had to be picked again. Expected: Q-15 (determined, Design) and TC-050 / TC-133 say ‹ and Back on the preview page
  return to Add Media with nothing selected. Evidence: none kept (seen 18:39, texts read).
- **O-14 (TC-064)** Selfie Shake (a Reel Creator photo template) is billed in Credit Details as 「AI Transition -36」, while
  photos & videos tasks read 「Creative Reel -70」. Six tasks generated in 3–7 min with several running at once (submitted
  18:28–18:30). Evidence: screenshots/TC-084-ledger2.png.
