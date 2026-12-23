# Verify plan — TR261215-0042 (PDR-i 16.9.0.190146), 2026-12-16

Asked by the user 2026-12-16 (「請優先處理 Bug verify & SideEffect check」). Scope: the tester's bugs on the TR (Creator
ETHAN_HSU): one bug. Phone: QA iPhone 16 Plus (UDID 00008140-00117D2C210B001C), build 16.9.0 (190146) installed over
189872 from TestFlight 2026-12-16 (nothing uninstalled; PowerDirector must never be uninstalled on the QA iPhone).

## DRI261900P0005 — Image to Video: finished results are written to Photos without tapping Save

- Filed: editor › AI Magic › Image to Video, photo, model Vidu Q3, Generate, close the page back to the editor, wait
  ~1 min for the task to finish → the finished video is already the newest item in Photos.
- Expect: written to Photos only when the user taps Save or a share target.
- RD note: root cause = the in-app task-done notification (GenVideoNotificationManager) called handleAutoDownload for
  every feature without checking enableAutoDownload(); Image to Video had auto-save turned off by spec in 2026-07.
  Solution = handleAutoDownload still downloads the result (so View opens it at once) but saves to Photos only when
  enableAutoDownload() is true; the notification deep link still completes. Impact: none named.
- PM (GARY_HSIEH): results are written to Photos only on Save or Share; same for Image to Video and four other video
  tools. RD (SEAN_KAO): the other four tools (Text to Video, Character Motion Swap, Super Slow Motion, AI Video
  Enhance) are not part of this fix; they may still auto-save on iOS — observation only, never a Fail of this bug.

## Journey (one session, in this order)

0. Read the account from the Launcher ☰ (e-mail + tier) and the credit balance. Note the newest item in Photos
   (screenshot of the Photos library grid, newest first) as the baseline.
1. **Filed path (notification while in the editor).** New Project, a video, Next, AI Magic › Image to Video, a photo,
   Vidu Q3, Generate, close the page back to the editor, wait until the task finishes (the in-app notification shows).
   Do not tap Save. Open Photos: the newest item must still be the baseline. → the bug's own check.
2. **The notification's deep link (side effect).** Tap the in-app notification / its View: the result must open at
   once (downloaded) and play; Photos still unchanged.
3. **One step past the fix.** On the result, tap Save: Photos now gets the video (newest item), and any
   「Saved to Photos」 message shows. If the result page offers Share, check that Share still works (open the sheet,
   cancel) — no need to post anywhere.
4. **Other way into the same code.** A second generation where the user stays on the Image to Video page (or the
   task list) until it finishes: no write to Photos without Save. Only if credits allow; never held to save credits.
5. Off-scope observation only: none required. Do not generate with the other four tools for this TR.

Cost: two Vidu Q3 generations (credits as the page shows; buy only through the product's test-purchase rule).
Evidence per step: screenshots of the task-done notification, the Photos grid before/after, the result page, the
Save step; log excerpt of the save / no-save if the app logs it.
