# Observations — 2026-12-17-r3-full

## O-1 · finding · TC-116 · R3-b
Text to Image (16.9.0 190163) flags ordinary prompts that contain the word 「a」/「A」 with the red 「Some of the text in the description may violate our terms. For more information, please review our Terms of Service.」 and greys out 「Generate Image for ◆ 3」: 「A red tulip in a glass vase on a wooden table」, 「A glass vase」, 「A red flower」, 「A flower」, 「A vase on a wooden table」 are all flagged, while 「flower」, 「red flower」, 「The flower」, 「flower in vase」, 「one red tulip on wooden table by sunny window」 are not. The R2 prompt 「A photoreal red tulip in a glass vase on a…」 generated on 16.8.6 (190051). Even the field's own placeholder 「e.g. A photoreal style of a bright and colorful flower」 starts with 「A」. Text set with setval; the check runs when the field loses focus.
Evidence: screenshots/TC-116-03-t2i-ready.png screenshots/TC-116-04-t2i-prompt.png
Outcome: ticket — DRI261901P0002 (Text to Image counts 「a」 as forbidden, Assigned; KP-278)

## O-2 · tooling · - · R3-c
On 16.9.0 (190163) on the iPhone Air the Launcher's debug ⋯ button (launchpadViewController.UIButton.debugSettingBtn) never appeared: app-setup.ts devserver failed twice (「Debug ⋯ button not revealed (burst 267,95 on the Launcher top)」) and bursts of 10–20 taps at (267,95), (273,86), (300,95), (240,95), (340,95), (90,64) on the header view revealed nothing (two bursts that reached the banner opened Text to Video, one on the new 「Credit Special Offer」 chip opened the credit offer page; each was backed out, nothing bought). So Write Log could not be read on the debug page and pull-logs cannot run. Workaround: the app is still writing logs (new files in Library/Application Support/Log from the 17:31 launch, so Write Log is ON), copied with xcrun devicectl device copy from --domain-type appDataContainer --source "Library/Application Support/Log" into logs/R3-b-container-<time>/Log. The header now holds the 「Credit Special Offer」 chip (proPlusFreeTrialBar, 67–220 × 79–111), new since R2.
Outcome: knowledge — KP-002 corrected (debug ⋯ not revealed on 16.9.0), KP-277 (devicectl log copy)

## O-3 · environment · - · R3-c
Mine on the QA iPhone (16.9.0 190163) reads 「Pro+ · You're on the highest plan.」 while no CyberLink account is signed in. Where the tier comes from was not checked in this run. C2PA rows do not depend on the tier.
Outcome: knowledge — Pro+ shown with no sign-in agrees with KP-039; nothing new filed

## O-4 · environment · TC-088 · R3-c
Image to Video inputs on 16.9.0 (190163): a real portrait (IMG_4410.JPG, 3035 × 4096, no C2PA) is stopped at upload with 「Celebrity face detected in the uploaded image and it may violate our terms. Please choose another one.」 (Veo 3.1, no charge), and the R3-b AI Art child (IMG_4606.JPG, the input R2 used on 16.8.6) gave Veo 3.1 task Custom 23 「Error」 › View Details 「Try Different Content / The credits have been refunded. Your content may violate our terms of service. Modify the prompt or image, and then try again.」 (balance stayed 1856). A flower image (IMG_4605, R3-b Text to Image) works with every model; use it for the C2PA rows.
Evidence: screenshots/TC-088-09-progress.png screenshots/TC-088-14-error.png
Outcome: knowledge — KP-279 (celebrity check, inputs for the QA iPhone)

## O-5 · finding · TC-091 · R3-c
Image to Video › Kling O1 › Generate with a tulip photo (IMG_4605.JPG, no person) showed 「Celebrity face detected in the uploaded image and it may violate our terms. Please choose another one.」 at 18:15:33 (no charge, 1759 kept); the same Generate with nothing changed went through at 18:16:27 (Custom 27). The celebrity check fires on an image with no face, and not every time.
Evidence: screenshots/TC-091-02-dialog.png screenshots/TC-091-03-form.png
Outcome: knowledge — KP-279 (a timed-out celebrity check shows the celebrity message)

## O-6 · tooling · TC-088 · R3-c
device.ts lbl View on the Image to Video task list pressed an older task's View (Custom 22 of 2026-12-16, prompt 「The woman raises her eyebrows and smiles.」) instead of the newest Custom 24; the rows' View buttons share the label. Tap the newest row's View by its position (357,257 under the first task) and check the result's Description.
Outcome: knowledge — KP-280 (every Image to Video task row is labelled View)

## O-7 · finding · TC-108 · R3-d
AI Storytelling (16.9.0 190163) refuses its own default Video Topic: Hobby & Life › Try Now › media › 「1 Free Trial」 with the prefilled topic 「Create a personal lifestyle video that highlights the user’s selected activity or meaningful moment. Keep the story natural, warm, and engaging, … and a memorable everyday-life atmosphere.」 showed 「Try Different Content / Your content may violate our terms of service. Please use another photo or video and then try again.」 twice: with four AT clips of people (20:27:53) and with only a baseball photo + a shuttle-launch clip (20:30:28). With the same baseball + shuttle media and the topic rewritten without the word 「a」 (「Create one personal lifestyle video that highlights the selected activity. Keep the story natural, warm and engaging.」) the generation started at once (20:31:58). Same pattern as O-1 (Text to Image flags any prompt containing 「a」): the default path of AI Storytelling cannot be used on this build, and the dialog blames the photo or video, not the text. No credit taken (free trial, balance 1193 throughout).
Evidence: screenshots/TC-108-13-gen.png screenshots/TC-108-16-form.png screenshots/TC-108-17-gen.png
Outcome: ebug — ISS-AWA-40

## O-8 · finding · TC-106 · R3-e
Results are still written to Photos with no Save tap on 16.9.0 (190163), as KP-200 / ISS-AWA-36 on 16.8.6: Character Motion Swap Wan 2.2 Animate (IMG_4614, 18:43:47) and Kling Motion Control (IMG_4616, 18:56:34), Video Object Removal (IMG_4618, 19:12:29), Video Edit by Chat Kling O3 (IMG_4620, 19:22:40), AI Anime Video (IMG_4623, 20:16:01) and Talking Avatar (IMG_4625, 20:23:00), each within seconds of the task finishing while its task list was in front. None of the five Cinematic Reel results nor AI Storytelling was written. Each auto-written file carries one CyberLink manifest marked compositeWithTrainedAlgorithmicMedia, while the Save-tap copies of the same results are marked trainedAlgorithmicMedia (Video Object Removal's Save copy is byte-identical to the auto copy and also composite).
Evidence: files/TC-106-auto-c2pa.json files/TC-112-auto-c2pa.json
Outcome: ebug — ISS-AWA-41 (Character Motion Swap, Video Object Removal); Text to Video part is DRI261889-0064; KP-200, KP-282

## O-9 · environment · TC-107 · R3-e
Video Object Removal (16.9.0 190163) runs the celebrity check on the source video: the AT clip IMG_2862.MP4 (a real celebrity) stopped at Remove with 「Celebrity face detected in the uploaded image and it may violate our terms. Please choose another one.」 (no charge); the person-free IMG_0209.MOV went through. Inputs for the remaining video rows: IMG_0209.MOV (shuttle) for edits, IMG_2863.MP4 worked for AI Anime Video and as a project clip.
Evidence: screenshots/TC-107-07-celebrity.png
Outcome: knowledge — KP-279 (Video Object Removal celebrity check)

## O-10 · finding · TC-118 · R3-g
AI Music Generator (16.9.0 190163): a failed song's ⚠ › View Details shows 「An Error Has Occurred / The server may be busy, or your photo may not meet our terms of service. Please try again later or use a different photo.」, although the form was text only (no reference image imported). Log 28733861 status=Error errorCode=4000 desc=External Error; refunded +5. The message blames a photo the user never gave.
Evidence: screenshots/TC-118-05-details.png
Outcome: ticket — DRI261901P0005 (music error dialog blames a photo, Assigned)

## O-11 · knowledge · TC-154 · R3-i
AI Anime Video started from the editor (clip › Effects › AI Anime Video, 190163) did not replace the source clip on the timeline when the task finished (R2 on 16.8.6 saw it replaced); the result had to be put on with the result page's 「Add to Timeline」, which appended it after the source clip. The task took about 20 min (21:26:30 → 21:46:27 downloadFile) for an 8 s clip.
Evidence: screenshots/TC-154-19-editor-anime.png screenshots/TC-154-23-timeline.png
Outcome: knowledge — KP-211 corrected (AI Anime Video leaves the source clip on the timeline)

## O-12 · environment · TC-165 · R3-i
Video Edit by Chat (16.9.0 190163) runs the celebrity check on the source video too: editor Global › AI Magic › Video Edit by Chat with IMG_2861.MP4 (AT clip of a real person; R2 generated with it on 16.8.6) and PixVerse V6 stopped at 「Generate Video ◆ 32」 (22:31:16) with 「Celebrity face detected in the uploaded image and it may violate our terms. Please choose another one.」 OK; no charge (908 kept). The person-free IMG_0209.MOV went through. Same check as O-9 (Video Object Removal); the message says 「image」 for a video.
Evidence: screenshots/TC-165-02-submitted.png screenshots/TC-165-03-after-ok.png
Outcome: knowledge — KP-279 (Video Edit by Chat celebrity check)

## O-13 · finding · TC-219 · R3-j
AI Anime Video from the editor's clip › Effects (16.9.0 190163) does not always take the selected clip: after the tool page's Terms of Use / Privacy Policy (Safari) and history visits, 「Generate for ◆ 40」 (Aesthetic, 00:51:57) charged 40 at the tap (cl_myedit 00:52:00 createSession vani total_credit 40), then showed the 「Create AI Anime Video」 tips sheet and 「Select Media」 asking for a video; ‹ there only shows 「Please select a video to generate your AI Anime Video」 OK, so a video must be picked (IMG_0209 was, and the generation ran, TC-220). On a fresh entry at 01:20:59 the same button went straight to the trim page with the selected clip (as R2). Before the first 「Generate for」 every entry also showed the 「Unfinished Task」 dialog (Later).
Evidence: screenshots/TC-219-13-trim-after-generate-for.png screenshots/TC-219-14-after-continue.png screenshots/TC-219-15-after-picker-back.png screenshots/TC-219-19-trim.png
Outcome: ticket — DRI261900P0007 (charge at Generate for); the Select Media path was seen once and not on a fresh entry, recorded in KP-211

## O-14 · knowledge · TC-195 · R3-k
On 16.9.0 (190163) the editor's 「Good news! Your <Task> task has been completed. Tap here to view your results.」 banner (Close / View) showed for every task started from an editor entry in R3-j when the editor came back after the task had finished: Cinematic Reel Creator (TC-195, TC-200), Video Object Removal (TC-205, TC-210), Text to Video (TC-215), AI Anime Video (TC-225), Talking Avatar (TC-230). R2 on 16.8.6 saw it only for AI Anime Video, and R3-i TC-190 saw none for Cinematic Reel (there the editor was shown before the task ended). Results never touched the timeline. The AI Anime Video task list reached through 「Select Media」 (TC-220) had ⌂ instead of ✕ and went to the Launcher's Project tab, not the editor. Relates to KP-055 / KP-211.
Evidence: screenshots/TC-195-06-editor.png screenshots/TC-205-06-editor.png screenshots/TC-215-04-back.png screenshots/TC-220-06-editor.png
Outcome: knowledge — KP-211 / KP-055 (completion banner rules on 16.9.0)

## O-15 · knowledge · TC-230 · R3-k
Talking Avatar (16.9.0 190163): after a script is typed, 「Generate for ◆ 10」 stays greyed until the new 「Generate Voice」 button under Select Voice is pressed (free: cl_myedit ttsp session with no credit; then 「Estimated duration」 updates 0:07 → 0:08 and a Preview waveform appears). R2 on 16.8.6 ran 「Generating your speech...」 by itself when the keyboard closed.
Evidence: screenshots/TC-230-01-ready.png screenshots/TC-230-02-voice.png
Outcome: knowledge — KP-213 (Generate Voice before Generate for)

## O-16 · finding · TC-219 · R3-k
TC-219 follow-up: the 40 credits AI Anime Video took at 「Generate for」 (01:21, Vivid Error task) came back as 「Generation failed, credits returned +40」 at 2026-12-18 04:51, about 3.5 h later (ledger read at 08:51 in R3-k, ledger/TC-219-recheck-20261218-085137.json; balance 511 → 551). As R2 on 16.8.6: refunded, but hours late; the charge-at-tap defect (DRI261900P0007) stands.
Evidence: screenshots/TC-234-18-ledger.png ledger/TC-219-recheck-20261218-085137.json
Outcome: ticket — DRI261900P0007 (refund ~3.5 h later, as R2)

## O-17 · spec · TC-244 · R3-k
Text to Image on 16.9.0 (190163) offers a fourth model, 「Nano Banana 2 (Gemini 3.1)」 (Pro-grade intelligence with flash-speed…; ◆ 3 at 1K, ◆ 5 at 2K), beside GPT-Image-2.5 Sunburst / Flare and GPT-Image-2 (R2 on 16.8.6 listed three), at both the Launcher › AI Magic entry and the editor's Global › AI Magic entry. No row reads the C2PA of a Google-made image: the AI Music songs (also Google) carry Google's manifest only (TC-117 / TC-118), so a Nano Banana 2 image may too. Suggest a C2PA row per Text to Image model at the next draft.
Evidence: screenshots/TC-244-01-models.png screenshots/TC-244-15-primary-models.png
Outcome: table — next draft: a C2PA row per Text to Image model, Nano Banana 2 included (KP-208)

## O-18 · environment · TC-258 · R3-k
16.9.0 (190163) runs the celebrity check in AI Style Transfer (AI Cartoon from the Launcher's AI Magic tab): IMG_0521.JPEG (AT album portrait that R2 styled on 16.8.6) was refused at the first style press with 「Celebrity face detected in the uploaded image and it may violate our terms. Please choose another one.」 (no charge); IMG_0085.JPG (two ordinary people) passed every style. As O-4 / O-9 / O-12 for the video tools; fixtures.md should name a non-celebrity portrait (IMG_0085) for the portrait tools.
Evidence: screenshots/TC-259-style-Elf.png
Outcome: knowledge — KP-279 / KP-217 (IMG_0085 for the portrait tools); fixtures.md at the next draft

## O-19 · finding · TC-264 · R3-k
AI Style Transfer › AI Sketch (Launcher entry, 16.9.0 190163, IMG_0085): two styles were slow, Colorful ~151 s and Graffiti over 152 s with 「Working our magic」 still in the page (other styles 23–32 s); after Graffiti showed its result, ⌀ (none) pressed twice and a play left the Graffiti look in the preview, while ⌀ cleared Oil Painting right after (and Police/Cowboy in AI Cartoon). Possibly the slow job was still running and ⌀ was ignored meanwhile; read the 10:16–10:24 log lines (createSession ani) before deciding whether it is a defect.
Evidence: screenshots/TC-264-style-Graffiti.png screenshots/TC-264-08-none2.png screenshots/TC-264-12-oil-none.png
Outcome: none — seen once; ⌀ cleared Oil Painting and the AI Cartoon styles right after; not raised

## O-20 · finding · TC-280 · R3-l
AI Text to Speech (16.9.0 190163, editor Text toolbar › Text to Speech) refuses the table's own script 「Hello, this is a test of the AI voice.」 (TC-277 / TC-280 precondition): 「Generate voice for ◆ 2」 at 10:55:54 ended about 2 min later in 「Try Different Content / Your content may violate our terms of service. Please use another photo or video and then try again.」 (OK), no voice added, nothing charged (pill 526 before and after). The same title with 「a」 replaced (「Hello, this is one test of the AI voice.」) generated at 10:59:09 (2 credits). R2 on 16.8.6 generated the original title. Same pattern as O-1 (Text to Image) and O-7 (AI Storytelling): any text with the word 「a」 is refused, now also in Text to Speech, and the dialog blames a photo or video for a text-only input (as O-10). The refusal took ~2 min with no progress cue on the Select Voice page.
Evidence: screenshots/TC-280-01-after.png screenshots/TC-280-02-after-ok.png
Outcome: ebug — ISS-AWA-40

## O-21 · finding · TC-324 · R3-m
AI Music Generator opened from the editor's Global › Audio › Music tab returns with ‹ to the Music page when nothing was generated, but straight to the editor (skipping the Music page) after a generation that went through 「Go to My AI Music」 and back (TC-322 → TC-324-01). The back stack depends on the visit.
Evidence: screenshots/TC-324-01-after-gen-back.png screenshots/TC-324-04-back.png
Outcome: table — TC-324 question for the next draft (back stack depends on the visit)

## O-22 · environment · TC-331 · wrap-up
Image to Video from the editor's Global › AI Magic (16.9.0 190163, 2026-12-18 12:35–12:59): three tasks on Vidu Q3 (×2) and Vidu Q2 with the tulip IMG_4605, which generated on Vidu Q3 the day before (R3-i), each failed within 30 s with status=Error errorCode=4000 desc=External Error (View Details 「An Error Has Occurred」); each charge was refunded at once (ledger −12/+12, −12/+12, −15/+15). Kling O1 on the same input then generated. Provider-side outage of Vidu at that time.
Evidence: screenshots/TC-331-20-errordetails.png screenshots/TC-331-26-tasklist3.png
Outcome: none — provider-side Vidu outage, each charge refunded at once; Kling O1 used
