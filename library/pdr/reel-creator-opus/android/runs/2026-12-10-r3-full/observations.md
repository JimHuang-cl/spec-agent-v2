# Observations — R3 (2026-12-10, runs/2026-12-10-r3-full)

- **O-1 (R3-a, TC-008).** After a `pm clear` the 「Use credits to enjoy AI features」 dialog over My Credits again offers
  「Claim daily credits」 although today's claim was already taken (R2-c, 09:12); tapping it closes the dialog with no toast
  and no credit (log 12:00:58 `getDailyBonus, getDailyBonusSuccess: 1, totalRemain: 0`), and My Credits reads 「Claimed」.
  The offer follows local app data, not the account's claim. Evidence: screenshots/TC-008-credit.png, TC-008-mycredits.png.
- **O-2 (R3-a, TC-017; as R1 and R2 O-1).** With the template preview muted, a swipe to the next template keeps the
  sound muted (dumpsys mutedState:clientVolume) while that template's volume icon shows the unmuted speaker; one tap
  then gives sound and the icon stays unchanged. Evidence: screenshots/TC-017-next.png, TC-017-unmuted.png.
- **O-3 (R3 start; R2's O-3 still open, to file).** Reel Creator Home on Stage still lists only 「Cinematic」 and
  「Transitions」 (photo templates) at R3-a's start (11:55, tools/wait-cms.sh 1 0 Trending, screenshots/R3a-home.png):
  no Photos & Videos template since 2026-12-09 18:48. Result texts citing 「O-3」 mean this outage (REQ-017).
- **O-4 (R3-a, TC-007; as R1 / R2 O-2).** After an offline launch the Reel Creator credit pill stays 「--」 for at least
  12 s after Wi-Fi returns, on the Home that was opened offline (KP-067). Evidence: screenshots/TC-007-online.png.
- **O-5 (R3-b start).** The en-US launch at 12:27 (tools/wait-cms.sh) opened a full-screen 「AI Mini Drama」 intro
  (opening_looper_view: video pager, 「Turn your ideas and characters into captivating mini dramas.」, 「Continue」, ✕
  cancel_button) before the Pro page and the Launcher; ✕ closed it. R3-a's launches did not show it. Evidence:
  screenshots/R3b-home.png was first taken on it (overwritten); the helper now closes it.
- **O-6 (R3-d, TC-070; as R2 O-10, KF-024).** Task 「Selfie Shake 07」 (four rc-opus test-pattern photos, Generate 13:29:02)
  failed on the server with Error 4000 「External Error」 / 4002 「moderation error」 (log 13:36:57; refunded +36 at 13:31),
  while the same four photos generated six Selfie Shake reels earlier today (12:42 – 13:26). Moderation answers are not
  stable for the same photos. Evidence: screenshots/TC-070-details.png, TC-070-ledger.png.
- **O-7 (R3-e, TC-092; as O-6, KF-024).** Task 「Selfie Shake 09」 (four other rc-opus test-pattern photos: grid cells
  200,1780 / 540,1780 / 880,1440 / 880,1100 of 「All」; Generate 13:55:0x from the editor's Global › AI Magic entry) failed on the
  server (log `applyEffect status: Error null` 13:57:58); 「View Details」 → 「Try Different Content / Credits have been
  refunded. Your content may violate our terms of service…」. Credit Details: 「AI Transition -36 13:55」 and 「Generation
  failed, credits returned +36 13:57」; totalRemain 114 before and after. Rerun with TC-088's four photos. Evidence:
  screenshots/TC-092-failed.png, TC-092-details.png, TC-092-ledger.png.
- **O-8 (R3-e, TC-092 / TC-095 / TC-098).** After an editor entry's round trip that generated and viewed a reel (Reel Creator ›
  … › result › ‹ back to the editor), the editor's playhead stood at 00:04/00:05 instead of 00:00 (the reel's length is
  0:04); clips, selection and Undo were unchanged. A round trip without a generation (TC-090, TC-093) left it at 00:00.
  Position only, no edit; not a row's subject. Evidence: screenshots/TC-090-back.png, TC-092-editor.png, TC-095-editor.png, TC-098-editor.png.
