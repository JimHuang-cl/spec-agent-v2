# Observations — 2026-12-18-r6-full

## O-1 · knowledge · TC-001 · R6-b
On 17.0.0 (2612161) the Stage Launcher shows a 「STAGE」 pill at the top right of the Home banner (beside the bell) instead of a yellow top bar; testserver.config present in /sdcard/cyberlink/PDR/. Partly contradicts KP-005 (「On Stage the Launcher's top bar is yellow」).
Evidence: screenshots/r6a-launcher.png
Outcome: knowledge — I-341 → KP-005 (STAGE pill)

## O-2 · knowledge · TC-049 · R6-b
On 2612161 Text to Image's 「Add to Timeline」 writes a gallery copy (Pictures/cyberlink/PowerDirector/Text to Image/1_<task id>.png, labelled with the switch Off) even for a result already saved with the download icon; on 2611301 (R5 TC-049) Add to Timeline wrote no copy for an already-saved result. Refines KF-006 / KP-079 / KP-080.
Evidence: files/crops/TC-049-copy-tl.png
Outcome: knowledge — KF-006 (automatic gallery copies on 2612161)

## O-3 · knowledge · TC-092 · R6-d
On 17.0.0 (2612161, Stage, Pro) Image to Video offers 13 models: Kling 4.0 (default), Kling O3, Pixverse V6, HappyWan, HappyWan Prime, Wan 3.0, Gemini Omni Flash 1.2, Happy Horse 1.1, Seedance 2.5, Seedance 2.0, Veo 3.1, Vidu Q2, Wan 2.7. New since KP-117 (2611251, 11 models): HappyWan and HappyWan Prime; Gemini Omni Flash is 1.2 (was 1.1). Still no Flux or Hailuo (TC-092 / TC-095 n/a). Prices read this segment: Veo 3.1 Standard 4 s 32, Kling O3 5 s 25, Vidu Q2 15, Pixverse V6 5 s 20, Wan 2.7 5 s 40, Seedance 2.0 Standard 5 s 40. Contradicts KP-117 (model list out of date).
Evidence: screenshots/r6c-models.png screenshots/r6c-models-2.png screenshots/r6c-models-3.png
Outcome: knowledge — I-342 → KP-283 / KP-284 (13 Image to Video models)

## O-4 · finding · TC-114 · R6-d
On 17.0.0 (2612161) the Video Edit by Chat result page has no 「Save」 when the Kling O3 task 「Video Edit by Chat - 2」 (landscape 1660 × 1244 result, 10 s U_VIDEO keyboard clip) is opened with 「View」 from the tool's own task list (Launcher › Video Edit by Chat › Recent tasks) right after it finished: only a full-width 「Full Editor」 (full_editor_button) and Regenerate, opened twice. The Gemini task 「Video Edit by Chat - 1」 (portrait) on the same list shows 「Full Editor」 + 「Save」 (add_to_timeline_button / save_button), and the same Kling task opened through AI Magic › My Artwork › Video Edit by Chat › View shows 「Save」 too. The app had already written the result to the gallery by itself (KP-079). Whether the page drops Save for landscape results or for the first open from the task list is not settled.
Evidence: screenshots/r6d-vec2-nosave.png screenshots/r6d-vec1-from-tasklist.png screenshots/TC-114-result-ma.png
Outcome: ebug — ISS-AWA-44 (ebugs/2026-12-18-r6); knowledge I-347 → KP-285

## O-5 · finding · TC-032 · R6-d
On 17.0.0 (2612161, Stage, Pro, A55) AI Storytelling still fails 2 of 2 on its own status polling: the server answers HTTP 429 TooManyRequests to the app's 0.5 s polls (10:53:56, 10:57:20) and the app logs StoryTellingRepository: executeMyCreationWorkflow: polling failed, the history card shows only 「View Details」 › 「Need Help?」, and each story's 25 credits stay charged with no returned row (genscript_60_sec_cyberlink 02:53:10Z, 02:56:33Z; checked 10:58). Same as R5 O-9 on 2611301 (KP-175): unchanged on this build. Candidate eBug (stories charged and lost to the app's own polling rate); recheck the ledger later for a sweep refund (KP-174) before drafting.
Evidence: screenshots/TC-032-failed2.png screenshots/TC-032-ledger2.png
Outcome: ticket — DRA262612P0225 (RDResolved, same 429 root cause, still 2/2 on 2612161) and DRA262612P0140; no returned row of 25 at 20:33 (9.6 h later); R5 draft ISS-AWA-33 dropped as duplicate

## O-6 · knowledge · TC-101 · R6-e
On 17.0.0 (2612161, Stage, Pro, A55) Text to Video offers 11 models: Kling 4.0 (default), HappyWan, HappyWan Prime, Wan 3.0, Seedance 2.5, Seedance 2.0, Gemini Omni Flash, Happy Horse 1.1, Wan 2.7, Veo 3.1, Kling O3. New since KP-117 / R5 (2611301, 9 models): HappyWan and HappyWan Prime. Still no Flux, Vidu, Hailuo or Pixverse (TC-101/103/104/105 n/a), although Image to Video offers Vidu Q2 and Pixverse V6 (O-3). Prices read: Kling O3 9:16 5s 1080p 30, Veo 3.1 16:9 4s Fast 28, Seedance 2.0 9:16 5s Fast 720p 40, Wan 2.7 9:16 5s 1080p 40; Kling 4.0 default 70. Contradicts KP-117 (model list out of date).
Evidence: screenshots/r6e-ttv-models.png screenshots/r6e-ttv-models-2.png screenshots/r6e-ttv-models-3.png
Outcome: knowledge — I-350 → KP-283 / KP-284 (11 Text to Video models)

## O-7 · knowledge · TC-059 · R6-g
On 17.0.0 (2612161) each My AI Music row has a fourth control, ⋮ (btn_more), whose sheet holds only 「Report」: still no Download, songs are still written to /sdcard/Music/cyberlink/PowerDirector/AI Music Generator/ by themselves, now with a 「 (1)」 suffix when the name exists (「01. Cooking, Dreamy, Acoustic (1).m4a」). Refines KP-087 (play, favourite, + only). On the SM-A5560 Samsung's soundpicker player is absent: a song opens by VIEW on its MediaStore URI in com.sec.android.app.voicenote/.activity.QuickPlayerActivity (Voice Recorder quick player), which plays the 96 kHz AAC (refines KP-096).
Evidence: screenshots/TC-059-more.png screenshots/TC-059-player.png
Outcome: knowledge — KP-087 (My AI Music ⋮ Report, songs written to Music)

## O-8 · environment · TC-083 · R6-g
On 17.0.0 (2612161, Stage, Pro, A55) Image to Video Vidu Q2 failed 2 of 2 at 12:41 and 12:44 with the non-AI camera photo 20251125_152425.jpg and the same prompt that Vidu Q2 generated from in R6-c (09:2x): 「View Details」 › 「An Error Has Occurred / Credits have been refunded. Modify the prompt or image, and then try again.」 about 40 s after Generate; logcat: create session, S3 upload and apply effect all 200, then 「applyEffect status: Error null」. Each 15 credits came back within a minute (ledger -15 / +15 twice), so the failure handling works; the cause is server-side (Vidu Q2 then, Pixverse V6 right after worked on the same photo). Relates to KP-120 (fast failures) and KP-007 (refunds).
Evidence: screenshots/TC-083-task.png screenshots/TC-083-fail-details.png screenshots/TC-083-ledger3.png
Outcome: none — server-side Vidu Q2 failure; both 15 returned within a minute (KP-120, KP-007); not a defect of the build

## O-9 · knowledge · TC-186 · R6-j
On 17.0.0 (2612161, Stage, Pro, A55) Image to Video's default model Kling 4.0 now prices ◆30 with a Video Quality Standard / Pro row (Launcher AI Magic tab, Editor › AI Magic and the AI Art result entry alike); R5 (2611301) and KP-135 read Kling 4.0 ◆70 with Duration 5s / 10s. Other Image to Video prices this segment: Kling O3 25 (Pro 30, 10s 50, 15s 75, sound Off 20), Pixverse V6 20, HappyWan 30, HappyWan Prime 40, Wan 3.0 50, Gemini Omni Flash 1.2 25, Happy Horse 1.1 40, Seedance 2.5 45 (R5 150), Seedance 2.0 40, Veo 3.1 32, Vidu Q2 15 (Pro 25, 8s 24), Wan 2.7 40. Video Edit by Chat still offers Gemini Omni Flash 1.1 (not 1.2) at 8/s. Contradicts KP-135 / KP-168 (prices out of date).
Evidence: screenshots/TC-184-primary.png screenshots/TC-186-m-Kling_4_0.png screenshots/TC-186-m-Seedance_2_5.png
Outcome: knowledge — KP-284 (Image and Text to Video prices on 2612161, supersedes KP-135)

## O-10 · finding · TC-228 · R6-j
On 17.0.0 (2612161, Stage, Pro, A55) Text to Video's model sheet lists 11 models, and HappyWan Prime cannot be chosen: tapping its card closes the sheet with 「HappyWan」 on the Model row (the reopened sheet then outlines both HappyWan and HappyWan Prime as selected), the prompt counter reads 0/25000 as for HappyWan; both HappyWan models show 「Generate」 with no credit price, even with a prompt typed (the other nine show one: Kling 4.0 70, Wan 3.0 50, Seedance 2.5 45 Standard 720p, Seedance 2.0 40, Gemini Omni Flash 25, Happy Horse 1.1 40, Wan 2.7 40, Veo 3.1 28 Fast 4s, Kling O3 30). The same from Launcher › AI Magic tab › Text to Video and from Editor › Global toolbar › AI Magic › Text to Video (TC-228). Nothing was generated with either HappyWan model. Candidate finding (a model that cannot be picked, a Generate button without a price); refines O-6.
Evidence: screenshots/TC-228-m-HappyWan.png screenshots/TC-228-m-HappyWan_Prime.png screenshots/TC-228-sheet-prime.png screenshots/r6j-ref-m-HappyWan_Prime.png
Outcome: ticket — DRA262612P0227 (HappyWan Prime selection) and DRA262612P0226 (HappyWan no price), both Assigned on 2612151

## O-11 · knowledge · TC-264 · R6-l
On 17.0.0 (2612161, Stage, Pro, A55) Text to Image offers 8 models from both Launcher › AI Magic tab and Editor › Global › AI Magic, each with its prompt limit and 1K price: GPT-Image-2.6 Sunburst 32000 ◆3, GPT-Image-2.6 Flare 32000 ◆3, Kling Image 4.0 21000 ◆5, Seedream 5.5 300 ◆2, GPT-Image-2.5 Sunburst 32000 ◆3, GPT-Image-2.5 Flare 32000 ◆3, GPT-Image-2 8000 ◆3, Nano Banana 2 (Gemini 3.1) 2500 ◆3; Kling Image 4.0 and Seedream 5.5 are new since R5 (2611301, 6 models). The settings sheet now offers Aspect Ratio 9:16 / 16:9 / 1:1 / 4:3 / 3:4 (R5: three) and 1K / 2K (2K doubles the price, 3:4 · 2K ◆6). Refines KP-253 (model list and ratios out of date).
Evidence: screenshots/TC-264-m3.png screenshots/TC-264-m4.png screenshots/TC-264-ratios.png
Outcome: knowledge — I-359 → KP-286 (Text to Image models and settings)

## O-12 · knowledge · TC-246 · R6-l
On 17.0.0 (2612161, Stage, Pro, A55) Talking Avatar: (1) Step 1 offers 9 preset avatars in a scrolling row (woman on orange, man in glasses, woman in glasses, man in white tee, man in suit, anime princess, kimono girl, anime man in suit, woman in grey), not the 4 of 2611301 (KP-126); each plays in the preview when picked. (2) The keyboard bar's 「Next」 that enables 「Generate for ◆ 10」 after typing (KP-126) first makes a free voice preview (「Generating… Please keep the app open」 with a percentage, then a 「Preview」 waveform; estimate 5 s → 7 s, no charge). (3) From the audio clip toolbar (the 6.22 s speech recording) the task took ~13.7 min (16:17:34 → 16:31:16, card 「3 minutes left…」), against 2.3 min for the By Text task from Global › AI Magic 9 min earlier; it finished with one charge of 10. Refines KP-126 and KP-121 (generation times).
Evidence: screenshots/TC-246-avatars-end.png screenshots/TC-246-avatars-mid2.png screenshots/TC-247-ready.png screenshots/TC-253-after-gen.png
Outcome: knowledge — I-360 → KP-126 / KP-121 (Talking Avatar)

## O-13 · environment · TC-277 · R6-l
On Stage, 2612161, A55, from 17:03 to about 17:40 the credit system failed for this account: CreditSystemManager logged refreshMemberToken / getMemberAuthServerKey 「Unsuccessful response」 then 「checkCreditRemain:REMAIN_EXPIRED」, the credit pills read 「--」, and Text to Image's 「Generate image ~ 3」 (PIP Photo › Tools entry, TC-277) did nothing at all on two taps (no dialog, no toast, no charge, 17:10:09 and 17:10:43). Two relaunches (17:11) did not clear it; a relaunch at 17:40 did (getMemberAuthServerKey answered, totalRemain=351, the balance before the outage). Network was up (ping OK). AI Cartoon / AI Sketch styles worked throughout (no credit call on Pro). It started ~1 min after the 17:02 Text to Image charge and ~9 min after the Pro test subscription purchase; KP-067 describes the same log lines right after launches and purchases but not a silent Generate for ~37 min. A silent Generate with no error message when the credit system is down is the finding.
Evidence: screenshots/TC-277-ready.png screenshots/TC-277-nogen.png screenshots/r6l-aimagic2.png
Outcome: knowledge — I-362 → KP-067; not drafted: Stage credit outage seen once, cleared by a relaunch, no client step repeats it (listed under Not raised in ebugs/2026-12-18-r6)

## O-14 · finding · TC-359 · R6-n
On 17.0.0 (2612161, A55) My AI Music keeps an earlier song's row in its playing look (pause icon II, progress ring, waveform with its time 00:02–00:03) after another song is started: with three songs played one after another (TC-343, TC-351, TC-359; one stopped by its stop icon, one left to end), the list showed two or three rows with the pause icon at once, while audio_flinger listed only one 96 kHz MediaPlayer started. Not checked whether tapping such a stale row's icon resumes or restarts it.
Evidence: screenshots/TC-351-playing.png screenshots/TC-359-playing.png
Outcome: ebug — ISS-AWA-45 (ebugs/2026-12-18-r6)

## O-15 · knowledge · TC-373 · R6-n
On 17.0.0 (2612161, Stage, A55) the editor completion banner's way back left the editor: banner 「View」 (in 「Project 12-18(7)」) › result page › system Back opened Image to Video's task list, and the next system Back went to the Launcher Home (STAGE pill), not back to the editor; the project was intact when reopened from the Project tab. Contradicts KP-115 (2611301: the next Back returns to the editor).
Evidence: screenshots/TC-373-after-back.png
Outcome: knowledge — I-366 → KP-287 (supersedes KP-115)

## O-16 · environment · TC-372 · R6-n
On Stage, 2612161, A55, an Image to Video task (Pixverse V6 5s, ◆20, camera photo, from Editor › AI Magic, Custom 13, 19:08:47) stayed 「Processing… 1 minute left…」 (bar at 95) for about 45 min while the server answered 「applyEffect status: Applying 0」 to every poll (19:08:57 – 19:54:08); it then failed (logcat ImageToVideo run: status Error, 「External Error」 error_code 4000 / 「general error」 4001) and its 20 credits were returned (ledger 「Generation failed, credits returned +20」 19:54, balance 257 → 277 by 19:57; task list 「View Details」 → 「An Error Has Occurred / Credits have been refunded…」). No completion banner or push came for it. Two Kling O3 tasks from the same entry at 19:48 and 19:54 finished in ~2 min each. The 「1 minute left…」 estimate stayed on the card the whole 45 min.
Evidence: screenshots/TC-372-tasklist3.png screenshots/TC-372-pix-failed.png screenshots/TC-372-ledger.png
Outcome: knowledge — I-367 → KP-288 (stuck Image to Video task fails and refunds); not a defect of the build

## O-17 · knowledge · TC-008 · wrap-up
After pm clear on 2612161 (20:25) with the Play Pro test subscription lapsed, the app came up Free (Christmas Special offer, Upgrade banner, Remove watermark row shown) and 「Remove AIGC Watermark」 still read On, signed out and after Google sign-in. KF-014 ties the On-after-reset to a Play account holding Pro; here it is On without Pro: the default is On after any reset (contradicts KF-014's condition). Credits 277 → 254 at re-sign-in: the 23 left of the Pro monthly bonus no longer counted once Free.
Evidence: screenshots/TC-008-menu-signedout.png screenshots/TC-008-signedin.png
Outcome: knowledge — I-368 → KF-028 (supersedes KF-014); TC-008 cites DRA262611P0227
