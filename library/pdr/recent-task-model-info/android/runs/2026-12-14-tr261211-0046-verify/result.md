# TR261211-0046 verify — 17.0.0 (2612111), Android — 2026-12-14

Phone: Samsung Galaxy A53 (SM-A5360) / Android 15. Build from the TR's OneDrive folder (MD5 checked), installed with
`adb install -r` over 17.0.0 (2612081). Stage server. Account: cltqauiap2@gmail.com (Free), read from Mine at the
start. Tester: Ethan Hsu; phone driven by Claude Opus 5.5 (five segments, `result-S1.md` … `result-S5.md`).

Scope: the 33 eBugs created by ETHAN_HSU (`bugs.md`). Proposed: **OK 33, Fail 0, Hold 0** (`qr-draft.json`,
`qr-review.html`). QR not filed yet: waiting for the tester's approval.

## For the tester to decide
- DRA262612P0096: back online the card waits for Retry (RD's solution); the filed Expect also wanted it to turn View by itself.
- DRA262611P0387 (THA) / P0395 (SVE): RD fixed the app strings; the Pixverse V6 / Wan 3.0 descriptions and the SVE AI Magic card / shortcut names are CMS text RD asked to file separately to PM/PMA.
- DRA262611P0398 / P0399 / P0400 / P0401: the Cinematic Reel Creator photo tips sheet is gone on 17.0; the strings RD changed were checked where they still show (AIGC watermark info sheet, AI Anime Video tips page).
- DRA262612P0086: no 2-10 Photos template on Stage today; the 4-photo Selfie Shake template checked instead.

## Left on the phone
- Test media `/sdcard/Pictures/rc-verify/` (40 photos), `/sdcard/Movies/rc-verify/` (4 clips) — made by `tools/make-rc-verify-media.py`.
- One editor project made by Add Text (P0424); new AI Mini Drama, Text to Video, Text to Image and Reel Creator tasks.
- Credits 28,468 → 27,698. App language English, Wi-Fi on, notification permission granted, volume 0; log capture stopped.

## QA Report (filed 2026-12-14)
QR261214-0028 — https://ecl.cyberlink.com/IF3/qr/BPM/FormView/QR261214-0028 — OK 33, Fail 0, approved by the tester
("File it"). Evidence uploaded to each eBug first (83 files, `upload.log`, `files-readback.txt`). Read back: every
field and Reason matches `qr-text.txt`; all 33 eBugs Close on the TR. Receipt: `qr-receipt.json`.
Not on this QR: 9 more ETHAN_HSU eBugs attached to the TR after the verify started (DRA262610P0388, P0415,
DRA262611P0080, DRA262612P0090, P0092, P0093, P0094, P0097, P0099) — still Not yet verified.
