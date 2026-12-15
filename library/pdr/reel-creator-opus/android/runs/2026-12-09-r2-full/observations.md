# Observations — R2 (2026-12-09-r2-full)

- **O-1 (TC-017, as R1 O-1).** First pass: after muting 「Paper Play」 and swiping up, 「Color Rush」 showed the unmuted
  speaker icon; one tap on it then left the icon unmuted and the app's AudioTrack at mutedState none, so the new
  template had started muted behind an unmuted icon. Second pass (Color Rush muted → swipe down → Paper Play) showed the
  muted icon and AudioTrack mutedState clientVolume, matching. Evidence: screenshots/TC-017-next.png, look/TC-017-icons.jpg.
- **O-2 (TC-007, as R1 O-2).** After an offline launch the Reel Creator credit pill reads 「--」 and still reads 「--」 12 s after
  Wi-Fi and data come back (screenshots/TC-007-online.png); R1 saw it fill only after a relaunch.
- **O-3 (R2-c start, before TC-043; TO FILE, user 2026-12-10).** Still so at 19:26 (ten relaunches) and 2026-12-10 08:50 (screenshots/recheck-20261210-home.png). From 18:48 the Stage CMS serves Reel Creator Home with only 「Cinematic 📽️」 and
  「Transitions 🎞️」: the Photos & Videos categories (Trending, Year-End Recap, Daily: Paper Play, Color Rush … all 20
  templates R2-b used up to 18:44) are gone, the first card is now 「One-Take Shot」 (1 Photo, 0:08). Same from the Launcher
  and AI Magic › Cinematic Reel Creator, after 6 relaunches 18:49–18:56 (tools/wait-cms.sh), Stage (yellow bar,
  testserver.config present), en-US, build 2612041. Log: nothing about the template list; only the usual
  checkFeatureCredit JsonSyntaxException. Evidence: screenshots/R2c-home.png, R2c-home2.png, R2c-home-aimagic.png,
  R2c-blocker-home.png, do-fail-20261209-184849.png; logs in the R2-c pull.
- **O-4 (R2-c TC-055, 2026-12-10 09:12).** Generate on the photo template 「One-Take Shot」 (◆48) made the task 「One-Take Shot 01」;
  the Recent Task list first showed it with a 「Retry」 button for about 5 s while its photo uploaded (log: Upload to S3
  09:13:16–27, two inputs input.1.jpg / input.2.jpg for one photo), then 「Processing… 14 minutes left…」. A 「Retry」 on a task
  that has not failed may mislead (compare KP-100). Evidence: screenshots/TC-055-gen2.png, TC-055-gen3.png.
- **O-5 (R2-c, photo templates).** Transitions 「Selfie Shake」 (4 Photos) and Cinematic 「One-Take Shot」 (1 Photo) preview
  pages have no settings card (no Language / Aspect Ratio); Add Media's panel reads 「N clips selected」 for photos, and a
  1-photo template's Add Media (title 「Add Media」) goes straight to the preview page on the first pick. Evidence:
  screenshots/TC-133-preview.png, TC-051-addmedia1.png, TC-133-picked.png.
- **O-6 (R2-d TC-078, 2026-12-10 09:19).** 「Save」 on the Reel Creator result page writes the reel as
  `/sdcard/Movies/cyberlink/PowerDirector/Video Enhance/ImageToVideo - Dec 10 - 1 - <ms>.mp4` (1080 × 1920, 8.04 s, no
  audio track): a Reel Creator result under a 「Video Enhance」 folder with an 「ImageToVideo」 name; the share sheets also
  name it 「ImageToVideo -…mp4」 and the editor's clip is 「ImageToVideo - Dec 10 - 1 - …mp4」. Evidence:
  screenshots/TC-078-saved.png, TC-081-more.png, TC-079-editor.png, exports/TC-078-saved.mp4.
- **O-7 (R2-d TC-081, 2026-12-10 09:25).** System Back on the 「Before sharing to YouTube / Facebook」 notice (music
  copyright note, 「Don't show again」, 「OK」) does not cancel: the share goes on (Google account chooser / system share
  sheet) and the result page under it closes, so Recent Task shows when the sheet is closed. Evidence:
  screenshots/TC-081-youtube.png, TC-081-youtube2.png, TC-081-facebook.png, TC-081-facebook-back.png.
- **O-8 (R2-d TC-075, 2026-12-10 09:46).** AI Magic › My Artwork › 「Reel Creator」 row showed a 「Processing...」 tile while
  Recent Task listed every task finished (Selfie Shake 01 / 02, Snap & Sway 01, One-Take Shot 01 all 「View」).
  Evidence: screenshots/TC-075-myartwork.png, TC-075-recent.png.
- **O-9 (R2-d TC-076, 2026-12-10 09:54).** The result page opened from the push notification showed only a spinner for
  about 85 s (09:54:25 → 09:55:52): the session query answered Done at 09:54:43 but the file was downloaded only at
  09:55:50 (log ImageToVideo / DownloadUriTask). Opened from 「View」 the same kind of result loads in 1–3 s.
  Evidence: screenshots/TC-076-opened.png, TC-076-wait.png, logs R2-d pull.
- **O-10 (R2-d TC-070, 2026-12-10 10:05).** 「Selfie Shake 05」 (four rc-opus test-pattern photos, the same kind of picks
  that generated four times before, TC-058 – TC-062) failed on the server with 4000 「External Error」 / 4002 「moderation
  error」 and was refunded (+36, 10:05); card 「View Details」 → 「Try Different Content」. The phone was offline at the time
  (TC-070), but the failure is the server's moderation answer. Evidence: screenshots/TC-070-now.png, TC-070-details.png,
  TC-070-ledger.png.
- **O-11 (R2-e TC-095, 2026-12-10 10:37).** 「Selfie Shake 08」 (four rc-opus test-pattern photos, the first four cells of
  the Photo grid, the same picks that generated Selfie Shake 06 and 07 minutes before) failed on the server after ~4.5 min
  (log `applyEffect status: Error` 10:41:56); card 「View Details」 → 「Try Different Content」 「Credits have been refunded.
  Your content may violate our terms of service…」. Ledger: AI Transition −36 10:37, 「Generation failed, credits returned」
  +36 10:41; pill 88 before and after. Second moderation failure on identical inputs that pass at other times (O-10):
  the moderation answer is not stable for the same photos. Rerun with four other test-pattern photos (Selfie Shake 09).
  Evidence: screenshots/TC-095-done.png, TC-095-wait.png, TC-095-ledger.png.
