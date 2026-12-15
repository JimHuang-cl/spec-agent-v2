# Add Media and the preview page

## KF-001 Stage templates allow 40 files and 05:00 of video
- kind: fact · platform: android · use: analysis, run · tags: add-media, limits, cms, stage, test-data
- source: Reel Creator Opus Android run 2026-12-04-r1-full R1-b, TC-039 (inbox I-059); runs 2026-12-09-r1b-manual and 2026-12-09-r1b-scripts (TC-024, TC-039); Reel Creator Opus Android run 2026-12-09-r2-full TC-039 · verified: 17.0.0 build 2612041 (2026-12-09)

Every photos & videos template on Stage takes up to 40 files ({N}) and 05:00 of video in total ({M}); no template has
other limits, so rows needing a different limit are Blocked test-data until the CMS adds one.

## KF-002 A photos & videos template needs at least 10 files
- kind: fact · platform: android · use: analysis, run, ebug · tags: add-media, preview, minimum, toast
- source: Reel Creator Opus Android run 2026-12-04-r1-full TC-025, TC-029, TC-046, TC-047 (inbox I-059) · verified: 17.0.0 build 2612041 (2026-12-04)
- status: superseded by KF-013

Below 10 files Add Media's 「Next」 and the preview page answer 「At least 10 files are required.」 (red counter,
Generate disabled); 10 photos alone or 10 clips alone are accepted (Q-26).

## KF-003 Add Media keeps no picks after leaving
- kind: fact · platform: android · use: analysis, run · tags: add-media, navigation, selection
- source: Reel Creator Opus Android run 2026-12-04-r1-full R1-b (inbox I-059); runs 2026-12-09-r1b-manual and 2026-12-09-r1b-scripts (TC-027, TC-041); Reel Creator Opus Android run 2026-12-09-r2-full TC-027, TC-133; Reel Creator Opus Android run 2026-12-10-r3-full TC-041 · verified: 17.0.0 build 2612041 (2026-12-10)

Leaving Add Media with ‹, or with Back and 「Use」 again from the template preview, opens it with nothing picked.

## KF-004 Stage templates offer Language only
- kind: fact · platform: android · use: analysis, run · tags: preview, settings, language, aspect-ratio, cms, test-data
- source: Reel Creator Opus Android run 2026-12-04-r1-full R1-c, TC-043, TC-051 – TC-054, TC-135 (inbox I-060) · verified: 17.0.0 build 2612041 (2026-12-04)

All 20 photos & videos templates (Trending 6, Year-End Recap 5, Daily 6, Sport 3) show the preview settings card with
「Language」 only, defaulting to the app language, a menu of 28 languages each in its own wording; none offers Aspect
Ratio, so Aspect Ratio rows are Blocked test-data. The Cinematic and Transitions themes hold photo templates, which have no settings card at all (KF-016).

## KF-005 A reel costs 70 credits on Stage
- kind: fact · platform: android · use: analysis, run · tags: credits, price, stage
- source: Reel Creator Opus Android run 2026-12-04-r1-full R1-c / R1-d, logcat creditSystemFeatureList (inbox I-060) · verified: 17.0.0 build 2612041 (2026-12-04)

The preview page reads 「Generate ◆70」 on every template; the credit feature list names it CreativeReel
`genvideo_60_sec_anthropic_claudeopus5.5` credit=70 (`120_sec` 90). Prices are server values: record, never assert.

## KF-006 Add Media's grid moves after each tab switch and pick
- kind: quirk · platform: android · use: run · tags: add-media, scroll, automation
- source: Reel Creator Opus Android run 2026-12-04-r1-full O-5; run 2026-12-07-recheck-questions O-3 (inbox I-067); run 2026-12-09-r1b-scripts O-4 (inbox I-090) · verified: 17.0.0 build 2612041 (2026-12-09)

The Video and Photo type tabs open scrolled to the top on every switch from another tab (re-tapping the tab already
selected keeps its scroll), and the bottom panel scrolls to its last item
after each pick: re-read the grid before the next tap rather than reuse positions. The gallery also gains files
between runs (2026-12-07: three new 00:06 clips head the Video tab), so `recipes/pick-4clips-6photos.steps` picked
the wrong clips: re-read its positions before reuse.

## KF-007 The preview page's ✕ is hit only at its lower left
- kind: quirk · platform: android · use: run · tags: preview, delete, tap-target, automation
- source: Reel Creator Opus Android run 2026-12-04-r1-full O-6 (TC-046) · verified: 17.0.0 build 2612041 (2026-12-04)

Each item's ✕ (`reelCreatorPreviewMediaDelete`) has a 31 × 26 px target at the lower left of the drawn circle; a tap
on the circle's right half does nothing. Tap the element by id or its bounds.

## KF-008 The album picked in Add Media stays selected
- kind: quirk · platform: android · use: run · tags: add-media, album, fixtures, navigation
- source: Reel Creator Opus Android runs 2026-12-09-r1b-manual O-1 (TC-038, TC-042; inbox I-074) and 2026-12-09-r1b-scripts O-2 (TC-041) · verified: 17.0.0 build 2612041 (2026-12-09)

The album chosen in Add Media's dropdown (e.g. 「rc-opus」) is still selected when Add Media opens again from 「Use」,
also from another template, although the picks are cleared (KF-003): set it back to 「All」 after any row that changes it.

## KF-009 Faded Add Media thumbnails still read enabled in the page source
- kind: quirk · platform: android · use: run · tags: add-media, disabled, automation, page-source
- source: Reel Creator Opus Android run 2026-12-09-r1b-manual O-3 (TC-030 – TC-037; inbox I-074) · verified: 17.0.0 build 2612041 (2026-12-09)

Disabled (faded) thumbnails keep `enabled="true"` and `clickable="true"`; check the greying by pixels or by the tap's
toast, never by the enabled flag.

## KF-010 The video total cuts down to whole seconds; a clip's tag rounds up
- kind: fact · platform: android · use: analysis, run · tags: add-media, counter, duration, limits
- source: Reel Creator Opus Android run 2026-12-04-r1-full O-4 (TC-029, TC-033, TC-038; Q-27 determined); run 2026-12-09-r1b-manual O-4 (TC-038; inbox I-074); Reel Creator Opus Android run 2026-12-09-r2-full R2-b · verified: 17.0.0 build 2612041 (2026-12-09)

The counter adds the clips' real lengths and shows whole seconds cut down (00:10 + 1 s → 00:11, + 0.5 s → still
00:11), while a 0.5-s clip's own tag reads 「00:01」; a set adding up to exactly 05:00 fits.

## KF-011 Element clicks hang about 2 min on pages that play a video
- kind: quirk · platform: android · use: run · tags: automation, appium, preview, tap-target
- source: Reel Creator Opus Android run 2026-12-09-r1b-scripts O-1 (TC-027, TC-029, TC-033; inbox I-090); Reel Creator Opus Android run 2026-12-09-r2-full R2-a TC-012, R2-c TC-055 (inbox I-110, I-131); Reel Creator Opus Android run 2026-12-10-r3-full TC-012, TC-040, TC-088, TC-136 · verified: 17.0.0 build 2612041 (2026-12-10)

On the template preview and the preview page an Appium element click (`id tv_use`, `id iv_back`) can return only after
~2 min although the tap landed at once; tap by coordinates there (SM-A5560: ‹ 79,156; 「Use」 916,2064; the preview page's 「Generate」 540,2098). Related: KP-192.
The paywall close `lbl [AID]IAP_Back` hangs the same way when the paywall opens over the preview page: tap it by
coordinates (~90,191).

## KF-012 Add Media's grid is hidden from `els` while the bottom panel shows
- kind: quirk · platform: android · use: run · tags: add-media, automation, page-source, selection
- source: Reel Creator Opus Android run 2026-12-09-r1b-scripts O-3 (all rows; inbox I-090); Reel Creator Opus Android run 2026-12-09-r2-full R2-b TC-026 (inbox I-118) · verified: 17.0.0 build 2612041 (2026-12-09)

With the picks panel up, `els`, `expect` and `waitfor` drop the grid cells as covered; read the cells and their state
from `source` (`select_view` `selected="true|false"`), as the run's `tools/pick-until.py` does.
Under the panel the element at a grid cell reads as `album_area`, so a tap guarded `--on select_view` is refused:
guard grid taps with `--on "select_view|source_image_view|album_area"`.

## KF-013 A template's file minimum is its own
- kind: decision · platform: android · use: analysis, run, ebug · tags: add-media, preview, minimum, toast
- source: eCL DRA262612P0087 closed NAB, spec changed (GARY_HSIEH 2026-12-08, read 2026-12-10, inbox I-147); Reel Creator Opus Android run 2026-12-04-r1-full TC-025, TC-029, TC-046, TC-047 (inbox I-059); Reel Creator Opus Android run 2026-12-09-r2-full TC-025, TC-029 (Q-19); Reel Creator AI Transition Android run 2026-12-11-r2-full TC-052 (Memory Quest enables Next from 10 files; inbox I-191) · verified: 17.0.0 build 2612101 (2026-12-11)

The minimum number of files follows each template's own minimum, not the board's 「最少 1 個素材」. Every Stage photos &
videos template needs 10: below it Add Media's 「Next」 and the preview page answer 「At least 10 files are required.」 (red
counter, Generate disabled); 10 photos alone or 10 clips alone are accepted (Q-26). Not a bug; TC-025 and TC-029
change at the next draft.

## KF-014 Add Media's camera button has no content-desc
- kind: quirk · platform: android · use: run · tags: add-media, camera, automation, ids
- source: Reel Creator Opus Android run 2026-12-09-r1b-raw (TC-042, TC-039, TC-026; inbox I-103); Reel Creator Opus Android run 2026-12-09-r2-full TC-042 · verified: 17.0.0 build 2612041 (2026-12-09)

The camera button is resource-id `btn_camera` (an ImageView with no content-desc) holding a TextView 「Open Camera」, so
a content-desc lookup finds nothing: tap it by id or text. It opens the phone's camera; Back returns to Add Media with
nothing selected.

## KF-015 Preview-page thumbnails can show a file's older image
- kind: quirk · platform: android · use: run · tags: preview, thumbnails, test-data, fixtures
- source: Reel Creator Opus Android run 2026-12-09-r1b-raw (inbox I-103) · verified: 17.0.0 build 2612041 (2026-12-09)

After a file is overwritten at the same path, the preview page's item thumbnails can still show its older image while
Add Media's grid shows the new one: give regenerated test files new names.

## KF-016 Photo templates have no settings card and count 「clips」
- kind: fact · platform: android · use: analysis, run · tags: preview, settings, add-media, photo-template, counter
- source: Reel Creator Opus Android run 2026-12-09-r2-full R2-c O-5, TC-133, TC-051 (inbox I-128); Reel Creator Opus Android run 2026-12-10-r3-full R3-a – R3-f (inbox I-153) · verified: 17.0.0 build 2612041 (2026-12-10)

Cinematic and Transitions photo templates (One-Take Shot, Selfie Shake, Snap & Sway) show no settings card on the
preview page: no Language, no Aspect Ratio. Their Add Media reads 「Select N photos」 with the panel 「N clips selected」
(not 「n/N files」); a 1-photo template's Add Media is titled 「Add Media」 and opens the preview page on the first pick. Their Sort by
sheet has no Duration key (Name / Date / Resolution / File size).

## KF-026 Stage photo templates on 2612041
- kind: fact · platform: android · use: analysis, run · tags: cms, stage, templates, photo-template, test-data
- source: Reel Creator Opus Android run 2026-12-10-r3-full R3-a TC-008 – TC-018, R3-b – R3-e (inbox I-152, I-153) · verified: 17.0.0 build 2612041 (2026-12-10)

Stage's 「Cinematic」 row: One-Take Shot, Handheld Camera, Micro Cinema, Time Lapse, Fast Cut (0:08) and Horror Movie
(0:10), all 1 Photo. 「Transitions」 holds Travel Recap, Walking Shift and Selfie Shake (4 Photos, 0:04, 「Generate ◆36」)
among others. While Photos & Videos templates are missing (KF-017) rows run on these and say so.

## KF-027 A photo template refuses a pick over its own count
- kind: fact · platform: android · use: analysis, run · tags: add-media, limits, toast, photo-template
- source: Reel Creator Opus Android run 2026-12-10-r3-full R3-b TC-132, TC-042 (inbox I-153) · verified: 17.0.0 build 2612041 (2026-12-10)

On Selfie Shake (4 Photos) the other photos fade at 4/4 and a fifth tap gives the toast 「Up to 4 photos for this
template.」 (not the photos & videos 「You can add up to {N} files…」); system Back during the toast returns to the
template preview.

## KF-028 The template preview's timeline drag shows one still frame
- kind: quirk · platform: android · use: run, ebug · tags: preview, timeline, drag, photo-template
- source: Reel Creator Opus Android run 2026-12-10-r3-full R3-a TC-016, recordings/TC-016-drag.mp4 (inbox I-151); open eBug DRA262612P0091 · verified: 17.0.0 build 2612041 (2026-12-10)

Dragging the template preview's timeline on photo template One-Take Shot (0:08) dims the picture and shows one still
frame for the whole drag, forward or back; playback goes on from the released point. On a 20-s Photos & Videos example
(R2) only a few frames changed (~4 s apart): the drag preview looks keyframe-only. A known defect, not a new eBug.
