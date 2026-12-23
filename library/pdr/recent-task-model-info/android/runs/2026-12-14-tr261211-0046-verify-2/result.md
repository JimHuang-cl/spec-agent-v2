# TR261211-0046 verify, round 2 — 17.0.0 (2612111), Android — 2026-12-14

Same phone, build and server as round 1 (`../2026-12-14-tr261211-0046-verify/`, QR261214-0028). Account
cltqauiap2@gmail.com, Free at the start; S2 bought the Pro test subscription (Google Play test sheet) for Video Enhance,
so the account is now Pro (renews every 5 min, no charge; cancel in Play › Subscriptions if Free is needed).
Scope: the 9 ETHAN_HSU eBugs attached after round 1. Proposed: **OK 7, Fail 1, Hold 1** (`qr-draft.json`, `qr-review.html`).

| Bug | Verdict |
|---|---|
| DRA262610P0388, DRA262610P0415 | OK — held to RD's solution (no refund claim on a lost connection); charged images always finished after reconnect |
| DRA262611P0080 | OK (2/2) — RD made no code change |
| DRA262612P0090, P0092, P0093, P0099 | OK |
| DRA262612P0094 | **Fail** — card frozen at 「7 minutes left…」 / half bar for 4 min 39 s; the elapsed estimate (14 min) never passes the server's 50 % on a 5-min task |
| DRA262612P0097 | Hold — Instagram not installed on the A53 (or the A55); install asked of the user |

Other observations (not filed): Photos templates show no panel at 0 picks; narration fails silently after a Wi-Fi drop
(1 credit kept); Regenerate button 7 vs 「Charge 3 credits per image」; 「1 characters isn't set yetThey need…」; a Transitions
card ignored taps for 20 s while its cover failed to load (possibly the P0092 change).
Credits: 27,698 → 27,686 (incl. +100 from Pro). Log capture still running (S3 may follow).

## QA Report (filed 2026-12-14)
QR261214-0030 — https://ecl.cyberlink.com/IF3/qr/BPM/FormView/QR261214-0030 — OK 7, Fail 1, approved by the tester
("File it"). Evidence uploaded to each eBug first (`upload.log`, `files-readback.txt`); read back identical to
`qr-text.txt`. Tickets: 7 Close, DRA262612P0094 Fail, DRA262612P0097 left on Not yet verified (Instagram not installed).
Log capture stopped (`pull-logs S2 --end`). Receipt: `qr-receipt.json`.

## Round 3: DRA262612P0097 (2026-12-14, user: 「Install and verify」)
Instagram 457.0.0.55.73 installed on the A53 from Google Play (free, not signed in, terms not accepted; left installed).
Share to now reads Shorts, YouTube, IG Reels, Instagram, Facebook, More; IG Reels and Instagram both open the share sheet
with Instagram and hand the video over (Reels / Feed), stopping at Instagram's sign-in. Proposed OK. Draft `qr3/qr-draft.json`,
review `qr3/qr-review.html`. Filed as QR261214-0036 (OK 1, approved 「File it」), read back, DRA262612P0097 Close (`qr3/qr-receipt.json`). Seen: the shared file is named 「ImageToVideo - …mp4」 for a Reel Creator result.
