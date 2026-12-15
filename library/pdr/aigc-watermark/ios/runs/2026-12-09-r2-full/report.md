# AIGC Watermark (iOS) — round R2 (full run) — report

Build: PowerDirector 16.8.6 (190051), TR261208-0048, installed from TestFlight over 16.9.0 without uninstalling.
Phone: QADM_iPhone_17_Air, Developer Server, tier Pro+, no CyberLink account signed in. Table: approved v9 (306 rows).
Run: 2026-12-09 09:44 – 2026-12-10 13:21, segments R2-a … R2-m and R2-h (`../RUN-PLAN-20261209-R2.md`).

## Summary

| Result | Count | Split |
|---|---|---|
| Pass | 231 | |
| Fail | 40 | 33 table questions, 7 defects (5 eBug drafts) |
| Blocked | 35 | 15 test data (Instagram not signed in, models the build lacks, no reinstall), 15 questions, 5 observability |
| Not run | 0 | |

The AI label and Content Credentials work as specified for every image and video save:

- **Switch Off:** the label is in the top-left at 0.0 s and 1.9 s and gone at 2.1 s. The box and its margins take 12% of the short side.
- **Switch On:** there is no label.
- **Signature:** every save has one valid CyberLink manifest and no ingredient.

The defects are outside the label itself: an overcharge, the songs' signature, results written to Photos with no Save tap, and two generation-failure paths.

## eBug drafts (`../../ebugs/2026-12-10-r2/`)

These are drafts only; nothing is filed. The iOS pool (1,258 tickets) was searched and none is a duplicate. The review page is `20261210_eBug_review_AIGC-Watermark-R2_16.8.6.html`, with TR261208-0048 prefilled for you to confirm. The format check found 0 errors.

| Draft | Owner | Sev | Finding | Recheck |
|---|---|---|---|---|
| ISS-AWA-34 | RD | S2 | Video Edit by Chat, Happy Horse: charges ◆108 for a 6 s clip under 「Charge 8 credits per second」 (would be 48) | Reproduced 2026-12-10 |
| ISS-AWA-35 | RD | S3 | Every generated song (5/5, Music Generator and the 3 editor entries) carries one Google LLC manifest and no CyberLink manifest | None needed |
| ISS-AWA-36 | PM | S3 (UX) | Image to Video, Text to Video, Video Object Removal, Character Motion Swap and Cinematic Reel Creator results are written to Photos with no Save tap, 2–5 s after the download (23 of 27 results) | None needed |
| ISS-AWA-37 | RD | — | AI Cartoon, Police style: ends with no message when the request times out, and the photo is left unchanged | **Needed:** it applied fine on 2026-12-10; a forced timeout is needed |
| ISS-AWA-38 | RD | — | AI Anime Video: the 40 credits taken at Generate are held for about 3 h after backing out of the trim page; the Error task's Retry does nothing | **Needed:** look for a warning dialog and try the Continue path |

Not raised:

- **O-20**, the black editor preview after deleting an overlay: it did not reproduce.
- **Video Edit by Chat, AI Anime Video and Talking Avatar auto-saves:** the table's note expects them.

## Table questions for the next draft

Each is recorded as a Fail or Blocked with the question reason.

- **No AI label in the editor preview:** affects 13 rows. The developers' note on the TR says the preview stays badge-free, so assumption Q-10 is wrong.
- **No AIGC dialog for music:** KF-011 is Won't Fix. TC-054/055/056, TC-311/317/323 and TC-126 rest on it.
- **Entries found elsewhere than the rows say:**
  - Video Edit by Chat and Cinematic Reel Creator are on the clip, PIP and photo toolbars' first level, not under Effects.
  - AI Cartoon and AI Sketch from the Launcher open the editor's AI Style Transfer panel.
  - Talking Avatar is only under the editor's AI Magic.
  - AI Storytelling saves through Export › Produce and is not in My Artwork.
  - TC-156 lists the entries that `requirements.md` doesn't have.
- **Lengths are rounded up:** a 7.08 s clip shows 0:08, and the price follows the rounded length (TC-163, TC-218, TC-233).
- **Models the build lacks:**
  - Flux and Hailuo (Image to Video and Text to Video).
  - Vidu and Pixverse (Text to Video).
  - No Google model in Video Edit by Chat.
  - No BytePlus Cinematic Reel template.
- **Navigation:**
  - From the Music tab entry, ‹ goes back to the Music page (TC-324).
  - AI Anime's ‹ shows the tips sheet first.
- **Completion banner:** none appeared for an Image to Video task that finished while the editor was open (TC-331, so TC-332 and TC-333 are Blocked).
- **Export with no AI content:** it carries no C2PA manifest at all (TC-334). This is a question for PM.
- **Text to Speech from AI Magic:** cancelling it leaves an empty 「Tap to Edit」 text (TC-271, TC-276).
- **AI Voice Changer from the Audio menu:**
  - Closing it leaves the main clip selected (TC-286).
  - It is hidden when the playhead is past the clip's end.

## Open questions (`../../question-status.json`)

14 are determined; Q-1, Q-14 and Q-16 were not reached; none needed filing.

## Coverage (`coverage.html`)

2,657 taps:

- **Controls:** 6 with proof, 2 ran, 1 blocked, 32 n/a.
- **Arrows:** 2 with proof, 7 ran, 1 blocked.
- **Notes:** 32/32.

## Time, AI usage, credits

- **Time:** wall 28h 11m; test time 14h 15m; idle 13h 56m (overnight, and the WDA reinstall pause on 2026-12-10).
- **Tokens:** 4,543 messages, 2.14 M output, 9.98 M cache-write, 1,104 M cache-read; 16.8 round trips per case.
- **Usage (6.25× Pro seat):** weekly 24% → 50% (`../usage.jsonl`).
- **Credits:** 2000 → 615.
  - One Vidu Q2 generation (15) was started by mistake while scrolling a model sheet.
  - One song (10) was started by a mis-tap and was used for TC-310.
  - Refusals and failures were all refunded (errorCode 4000).

## Incidents

- **2026-12-10 before R2-k:** WDA would not launch (xcodebuild 65), and Appium had removed it from the phone. It was reinstalled with `device.ts install-wda` from `_wda-debug-20261209/`, and the user re-trusted the Developer App certificate. Each failed launch removes WDA again, so later briefs stop at the first BLOCKER.
- **R2-i:** TC-190 was first left Blocked because a brief said never to repeat a model. That rule was wrong, and R2-j ran TC-190, which passes.

## Knowledge

I-069 – I-163 are parked in the inbox for the domain-knowledge pass. KF-012 says Video Object Removal is out of scope, but its saves carry the label and the signature (O-11).

## Phone state at the end

- 「Remove AIGC Watermark」 is On, the tier is Pro+, and no Pink switch was changed. 615 credits.
- **One-way:** the export dialog's 「Don't show again」 is ticked (TC-127, O-36). Later runs on this phone won't see the export AIGC dialog unless the app data is reset.
- The WDA profile (com.qawork200) expires 2026-12-11 03:33Z (11:33 local).
