# Observations — 2026-12-18-r4-full

## O-1 · tooling · TC-116 · R4-c
On the Text to Image page, after typing the prompt, device.ts hidekb printed 「keyboard hidden」 but the keyboard stayed up, and the first tap on 「Generate Image for ◆ 3」 (17:00:42) only refocused the prompt (one character added, no generation, no charge: cl_myedit shows no tti createSession before 17:04:57). Dismissed by tapping the empty page area (200,560); the second tap generated.
Evidence: screenshots/TC-116-05b.png
Outcome: knowledge — I-382 (Text to Image keyboard)

## O-2 · knowledge · TC-089 · R4-c
Use the wait on iOS: an Image to Video generation (Seedance 2.0, Custom 47, 17:24:10) left from its task list with ⌂ finished while the app was on other pages and was found again in Image to Video › history with 「View」, charged once (40; pill 3966 → 3926), nothing written to Photos before Save. Checks the profile's 「Not yet checked on iOS」 for Image to Video.
Evidence: screenshots/c-089-03.png screenshots/c-089-05.png screenshots/c-162-01.png
Outcome: knowledge — I-379 (Use the wait checked on iOS)

## O-3 · tooling · TC-089 · R4-c
Tooling: (1) scrollto in the Image to Video model sheet swiped the sheet closed after sweeping ("Wan 2.7" not found) — open the sheet and drag inside it instead; (2) scrollto for an old Photos file (IMG_2863) in Add Media Recents ran past 120 s (about 1,800 newer items) and was stopped; editor entry rows need a faster way to the non-AI clip (an album, or Search).
Evidence: screenshots/c-models-3.png screenshots/c-162-04.png
Outcome: knowledge — I-383 (device.ts quirks: model sheet scrollto, Add Media Recents)

## O-4 · knowledge · TC-109 · R4-d
Use the wait on iOS, Cinematic Reel Creator: four generations started one after another (Fast Cut 18:57:49, One-Take Shot 18:58:44, Time Lapse 18:59:41, Handheld Camera 19:00:37, for TC-109's vendor check) and left in the task list while TC-113 ran all finished with one charge each (3617 → 3401, 72 + 48 + 48 + 48); on reopening the list at 19:19 three showed View and One-Take Shot 1218 showed 「Downloading...」 first, so a result left during the wait is fetched only when the task list is opened again (as O-2 for Image to Video). Nothing was written to Photos by them (KP-200: never on 16.9.0).
Evidence: screenshots/TC-109-09-tasksdone.png screenshots/TC-109-10-tasksdone2.png
Outcome: knowledge — I-379 (Use the wait checked on iOS)

## O-5 · tooling · TC-100 · R4-f
Tooling (R4-e): (1) log-slice.ts found no lines for TC-097 – TC-104 although the pulled cl_myedit logs hold each task's downloadFile line (19:43:50, 19:49:06, 19:52:38, 19:57:11 local): the case windows it prints are UTC (11:41–11:58) and the iOS log stamps are local time (UTC+8), so the slices come out empty; charges were checked from the credit pill instead (3326 → 3290 → 3250 → 3220 → 3170, one per task). (2) A finished Text to Video card shows 「Downloading..」 for a few seconds after 「Processing...」 goes; the new recipe recipes/ttv-generate-save.steps tapped View too early once (TC-100) and now waits that out. (3) The first xcrun devicectl copy into a pre-made folder reported 「File received」 and wrote nothing; copying into a folder that does not exist yet worked.
Evidence: screenshots/TC-100-done.png screenshots/TC-100-stop.png
Outcome: knowledge — I-384 (log-slice.ts timezone of iOS logs; script fix pending)

## O-6 · knowledge · TC-117 · R4-g
KF-027 confirmed on 16.9.0 (190163): AI Music Generator songs (prompt-only TC-117 and lyrics TC-118, 4 songs) keep Google's single C2PA manifest (Google Media Processing Services, Valid, 0 ingredients, created+edited trainedAlgorithmicMedia); recorded Fail --as question because the rows still expect a CyberLink manifest (table change at the next draft, DRI261900P0004 NAB). Also: TC-117's Files copy shows in the Save to Files picker as 「1. Calm acoustic guitar i…20538」 8:08 PM, 2.1 MB.
Evidence: screenshots/TC-118-04-files.png
Outcome: knowledge — KF-027 confirmed on 190163; rows TC-117/118/310/316/322 change at the next draft (DRI261900P0004 in dedupe.txt)

## O-7 · tooling · TC-154 · R4-i
lbl Continue on the AI Anime Video 「You bought 10 seconds, but are only using 8…」 sheet reported 「clicked Continue」 but nothing happened: another element labelled Continue (likely the dismissed 「Unfinished Task」 dialog's) was pressed; a tap at the sheet's button position (304, 818) worked. Use the position or --on for that sheet.
Evidence: screenshots/TC-154-14.png
Outcome: knowledge — I-383 (lbl hits the wrong element)

## O-8 · finding · TC-156 · R4-i
Image to Video result page (My Artwork › Image to Video › View) › 「You might also like」 › Text to Image opens the Text to Image page; its ‹ (ttiEntryVC.UIButton.close) lands on the Launcher Home tab, not on the result page or My Artwork it was opened from (seen twice, 21:07 and 21:12; the first time the next tap opened a Recent Project in the editor). The other tools of that list were not checked for the same.
Evidence: screenshots/TC-156-12.png screenshots/TC-156-13.png screenshots/TC-156-14.png
Outcome: ebug — ISS-AWA-49

## O-9 · finding · TC-156 · R4-i
Launcher › AI-Powered Creation › 「Create with Veo3.1」 opens Image to Video with Add Media open and the model on 「Gemini Omni Flash 1.1」, not Veo 3.1 as the card says (R3 on the same build showed Veo 3.1; R2 Gemini Omni Flash 1.1): the preset model of this CMS card varies between runs.
Evidence: screenshots/TC-156-c4.png screenshots/TC-156-c4b.png
Outcome: none — CMS card preset varied between runs (R3 Veo 3.1, R2 and R4 Gemini Omni Flash 1.1) and the card itself was not captured; watch at the next run, not raised

## O-10 · tooling · TC-160 · R4-i
device.ts lbl Leave reported 「clicked Leave」 on the 「Leave this page?」 alert but the alert stayed (it hit the StaticText, not the alertController button); tapping the button's position worked. Same kind as O-7.
Evidence: screenshots/TC-156-00.png
Outcome: knowledge — I-383 (lbl hits the wrong element)

## O-11 · knowledge · TC-160 · R4-j
Use the wait, first check on iOS (profile › AIGC Watermark runs on the iPhone, 「Not yet checked on iOS」): the Video Edit by Chat generation of TC-160 (Launcher entry, 20:55:09) was left with 「Leave this page?」 › Leave while TC-156 ran; it finished (gallery copy 20:58:10) with one charge (3076 → 3036, cl_myedit one createSession VideoToVideo total_credit 40) and was found again in My Artwork › Video Edit by Chat and its task list.
Evidence: screenshots/TC-160-03.png screenshots/TC-160-07.png
Outcome: knowledge — I-379 (Use the wait checked on iOS)

## O-12 · knowledge · TC-217 · R4-j
AI Anime Video from the video toolbar › Effects (TC-217 / TC-220, 23:14 on 190163): 「Generate for ◆ 40」 opened the trim page straight on the selected timeline clip IMG_0209, with no tips sheet again and no Select Media; R3 on the same build (O-13 there) got the tips sheet and Select Media, and R2 on 16.8.6 the trim page as here. Which one the app does is not stable from run to run (perhaps whether the tips were just shown, or the 「Unfinished Task」 answer).
Evidence: screenshots/TC-220-01.png screenshots/TC-220-02.png
Outcome: knowledge — I-380 (AI Anime Video start page not stable)

## O-13 · tooling · TC-245 · R4-k
On the Text to Image page the keyboard opened by setval on the prompt stays up after device.ts hidekb (it prints 「keyboard hidden」) and after taps on the page's labels and empty area; the keyboard has no Done, and return adds a newline (removed with delete). Opening history and coming back with ‹ closes it with the prompt kept.
Outcome: knowledge — I-382 (Text to Image keyboard)

## O-14 · finding · TC-259 · R4-k
AI Cartoon (Launcher › AI Magic tab, editor AI Style Transfer panel) refused IMG_0085 five times with 「Your image may violate our Terms. For more information, please review our Terms of Service.」 while the log shows the moderation check itself failing on the server ([GenAI][moderation] phase=result, verdict=checkFailed, reason=serverFailed, 01:51–01:57); the same photo and styles applied when pressed again (verdict=safe). A failed check is shown to the user as a terms violation (compare KP-279, where a timed-out celebrity check shows the celebrity message).
Outcome: ebug — ISS-AWA-48

## O-15 · tooling · TC-259 · R4-k
device.ts hold 388 510 1500 on the AI Style Transfer compare button (rendererViewController.UIButton.compareBtn) never returned (first started in the background with &, then again with timeout 60); afterwards shot hung and device.ts restart ended in BLOCKER (device): WDA cannot launch (xcodebuild code 65). The hold was not logged to taps.jsonl.
Outcome: knowledge — I-383 (hold on the compare button, WDA BLOCKER)

## O-16 · finding · TC-264 · R4-k
AI Style Transfer panel (Launcher › AI Magic › AI Sketch entry, 「Project 12-21」): with 「Graffiti」 applied, after the tab row went AI Cartoon › AI Sketch › Body Effects › AI Sketch, ⌀ (toolRoomTopBarVC.ExtendedTouchAreaButton.resetButton) was greyed and enabled="false" while the style still showed in the preview (Report shown); a tap did nothing (TC-264-none). Pressing another style (Sweet) enabled it again and ⌀ then removed the style (TC-264-none2). In TC-259 (AI Cartoon), after AI Anime › AI Sketch › AI Cartoon (no Body Effects), ⌀ stayed enabled and worked. Not isolated which tab switch disables it; the panel is the same as the primary entry's, so it is not entry-specific.
Evidence: screenshots/TC-264-tab-body.png screenshots/TC-264-tab-sketch2.png screenshots/TC-264-none.png screenshots/TC-264-none2.png
Outcome: none — seen once, trigger not isolated (another style re-enabled ⌀); watch at the next run, not raised

## O-17 · tooling · TC-280 · R4-l
Dragging the editor's text clip toolbar sideways (device.ts drag 380,820 → 60,820) with a title selected moved the title below the frame: from then on the preview and the export showed no title, and its move handle sat at the preview's bottom edge (TC-277-02, TC-280-09, files/TC-280-f1.jpg). Not seen by hand; the toolbar drag seems to reach the text's pan gesture. Use a smaller or slower toolbar swipe, or tap the item after scrollto, when a text is selected.
Evidence: screenshots/TC-277-01.png screenshots/TC-277-02.png screenshots/TC-280-09.png
Outcome: knowledge — I-383 (toolbar drag moves the title)

## O-18 · tooling · TC-299 · R4-l
Agent slip: 「device.ts hold 388 510 2000」 meant 2 s but hold takes seconds, so WDA ran a 2000 s touchAndHold on the AI Style Transfer compare button from 10:25:3x; the command was stopped after ~2 min but WDA stayed busy (no response to shot), so the segment waited for the hold to end instead of restarting WDA (trust risk). Time lost ~33 min; not app behaviour.
Outcome: knowledge — I-383 (hold takes seconds)

## O-19 · finding · TC-324 · R4-m
AI Music Generator opened from the editor's Audio › Music › AI Music Generator tab: its ‹ went straight to the editor (skipping the Music page) after Add Media, My AI Music and My Credits had been opened from it, but returned to the Music page when pressed right after opening. The same back control leads to two places depending on what was visited (R3 and R2 saw only the Music page).
Evidence: screenshots/m-324-back1.png screenshots/m-324-back2.png
Outcome: table — TC-324 table question (back target depends on what was visited), as R3

## O-20 · tooling · TC-331 · R4-m
The editor's 「Good news! Your Image to Video task has been completed.」 banner (Close / View) shows only when the editor comes back after the task finished elsewhere (seen at about 2 s and 4 s after ‹ ‹ from the task list, Custom 56 and 57) and closes by itself within about 2–4 s; it never showed while the editor stayed open (Custom 55, done 12:04:16, editor open 12:03:56 – 12:07). Taps on its View by coordinates did not open the result: device.ts tap at about 4 s (Custom 57; the pre-tap screenshot already shows no banner), at about 2 s (Custom 58) and a 20-tap burst from about 1 s (Custom 59). The banner is not in the accessibility tree (KP-293). A faster press (no pre-tap screenshot) is needed to reach it.
Evidence: screenshots/m-331-ret2.png screenshots/m-332-banner.png screenshots/taps/20261221-121336-03.jpg
Outcome: knowledge — I-385 (editor banner timing, KP-055 / KP-293)

## O-21 · knowledge · TC-310 · wrap-up
AI Music Generator's description keyboard (KP-215) stays open after setval and hidekb, and a downward drag closes it only when the form can scroll: with Vocal Off and the short form nothing scrolls and the keyboard stays; turning Vocal On (taller form), dragging the form down, then Vocal Off again closes it (TC-310, TC-316, TC-322). Adds to KP-215.
Evidence: screenshots/m-310-filled6.png screenshots/m-310-ready.png
Outcome: knowledge — I-381 (AI Music keyboard, adds to KP-215)
