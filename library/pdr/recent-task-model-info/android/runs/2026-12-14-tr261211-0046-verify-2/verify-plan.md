# Verify plan — TR261211-0046 round 2 (17.0.0.2612111, Android)

Same phone, build, server and account as round 1 (`../2026-12-14-tr261211-0046-verify/`, QR261214-0028).
Scope: the 9 ETHAN_HSU eBugs attached to the TR after round 1 started (`bugs.md`, `rd-notes.json`); all resolved in 2612111.

| Seg | Bugs | Cost |
|---|---|---|
| S1 | DRA262612P0090, P0092, P0093, P0094, P0099 (+ P0097 without Instagram) | one Micro Cinema reel |
| S2 | DRA262610P0388, DRA262610P0415 (AI Mini Drama, Wi-Fi off during image generation), DRA262611P0080 (Video Enhance banner) | chat update + storyboard images, one enhance |
| S3 | DRA262612P0097 IG Reels — needs Instagram installed on the A53 (asked the user) | none |

Root cause → expected:
- P0090: Photos templates' bottom panel reads 「Select … photos (n/max)」 live; top bar 「Add Media」; other modes unchanged.
- P0092: preview page hidden until the cover has loaded; no dark frame first.
- P0093: the just-generated task shows Processing while uploading/applying; Retry only for an older stuck task.
- P0094: progress = max(server, elapsed estimate), capped 95% until done; time left follows it.
- P0097: IG Reels right before Instagram when Instagram is installed; shares through Instagram.
- P0099: feedback attaches the result preview still automatically.
- P0388 / P0415 (RD changes the expectation): a failed image promises a refund only when the server ends the task with an error code; a lost connection shows 「Couldn't create image / Something went wrong. Give it another try.」 with no refund promise. Held to that.
- P0080: RD made no change (not reproducible on stage); verify the filed path works.
