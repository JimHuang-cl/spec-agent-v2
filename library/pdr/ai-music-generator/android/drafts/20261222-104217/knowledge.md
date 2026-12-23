# Domain knowledge for pdr/ai-music-generator (android), for analysis

## rule

### KP-007 A failed generation refunds its credits (authority team)
A failed item costs nothing net; a partial failure costs only the items that succeeded. A missing or wrong refund is
a defect with its own eBug, even when the failure itself is already filed. A refund can arrive hours late (KP-174): read the ledger again before filing a missing one.

### KP-066 Android text is held to the Android equivalent of the iOS font (android, authority spec, unverified)
The Design Figma is drawn for iOS in SF Pro. On Android the standard is Roboto: SF Pro Regular 400 → Roboto Regular
400, Medium 500 → Roboto Medium 500, Semibold 600 → Roboto Medium 500 (the board labels it 「Semibold/500」). Figma's
variable SF Pro weights between these (Medium 510) count as the nearest named weight. The board gives no size mapping,
so a size in pt is the same number in sp. The design check (`scripts/design.ts`, `ANDROID_WEIGHT`) judges Android
weights this way.

### KP-139 GAI performance: upload time limit (authority team, unverified)
For a generative AI (GAI) task, uploading the source video takes less than 2.5× the video's length (a 20 s clip
uploads in under 50 s). Time it on a stable network; a slower upload is a performance failure. Measured as in KP-141.

### KP-140 GAI performance: processing time limit (authority team, unverified)
For a GAI task, processing (after the upload, until the result is ready) takes less than 5 minutes on average; longer is a
performance failure. Measured as in KP-141.

### KP-143 Non-generative AI performance: upload time limit (authority team, unverified)
A cloud non-generative AI task uploads the source in less than 2.5× the video's length, the same as GAI (KP-139): the
upload does not depend on what the server does with it. A photo or audio-only source uploads in under 30 s.
On-device tasks have no upload. Averaged over five runs (KP-141).

### KP-144 Non-generative AI performance: processing time limit (authority team, unverified)
A non-generative AI task processes faster than a GAI one, so it is held tighter: a cloud task finishes processing in
less than 2× the video's length and never over 3 minutes (a photo: under 30 s); an on-device task finishes in less
than the video's length (real time) and never over 2 minutes. Over the limit is a performance failure. Averaged over
five runs (KP-141).

## decision

### KP-118 Video Edit by Chat rounds the source length up (android)
The page shows the source length rounded up to the second and bills each rounded second: 8.28 s reads 「00:09」 (◆126,
Seedance 2.5), 5.397 s 「00:06」 (◆30, Kling O3). Leaving the page with inputs filled asks 「Leave this page?」. Expected: DRA262611P0343 was Cancelled (2026-12-02). On 2611301 a 3.0 s trim reads 「00:04」 and bills 4 s while the
result lasts 2.94 s.

### KP-151 Right-to-left languages are not supported: the layout follows the normal format
PowerDirector does not support right-to-left layout. In Arabic, Persian and Hebrew every screen keeps the English
(left-to-right) order: tabs, lists, tiles, cards (thumbnail left, 「View」 right), the bottom tab bar, close X,
chevrons, switches and dialog buttons; only the text inside a label runs right to left and the system bars mirror.
That is the expected result: an unmirrored layout is never a fail, doubt, question or eBug. Translation, truncation
and overlap are still checked in these languages as in any other.

### KP-171 Editor promotion entries do not take the selected clip (android)
The clip-toolbar entries of Video Edit by Chat and Cinematic Reel Creator are promotion entry points only: they open the
tool as from the Launcher and leave the selected clip and timeline alone. Expected, not a bug.

### KP-178 Filipino is not a supported PowerDirector language
PowerDirector does not support Filipino: the APK has no Filipino app strings (only 240 library strings under `tl`)
and `fil` is not in its localeConfig, and it is not in `product.json` › `mui`. The CMS may still serve Filipino
template names, descriptions and captions; a half-translated Filipino screen is never a finding or eBug, and Filipino
rows are dropped at the next draft (Cinematic Reel Recommendation TC-062 / TC-063).

### KP-195 Android's Add Media has no Recents or My Cloud (android)
The Media Picker's Recents and My Cloud are a PowerDirector iOS-only feature; Android's Add Media is local media (the
album dropdown 「All ▾」) plus third-party stock (KP-164) by design. A spec drawing them is not asserted on Android.

### KP-272 Photos & Videos tasks show no time left and an empty bar: proposed Won't Fix (android)
The AgentArk server gives no progress or estimate for these tasks, so the Recent Task card shows 「Processing…」 with an
empty bar and no 「N minutes left…」 until 「View」 (KP-125). Not a new eBug; photo-template tasks do show both.

### KP-273 The result page hides a share target whose app is not installed (android)
On Reel Creator's result page 「Share to」 leaves out an app that is not on the phone, by design: no store page opens. The A53
without TikTok reads Shorts, YouTube, IG Reels, Instagram, Facebook, More; the A55 in R3 had TikTok. RD's note names
Instagram only; TikTok behaving the same is what the runs saw. Install the app before judging a missing target.

## risk

### KP-077 AI Style Transfer turns portrait photos sideways (android)
AI Cartoon (Elf) and AI Sketch (Oil Painting) on an upright portrait photo (DSC_0047.JPG) return the image turned 90°
in the preview and the export; likely EXIF orientation. Use portrait photos with EXIF rotation when testing them.

### KP-148 Result page buttons have no room for longer languages (android)
On the Image / Text to Video result page the Description box's Regenerate button and 「Full Editor」 are drawn for one
short English line: PLK 「Wygeneruj ponownie」 wraps and its second line is cut at the bottom, UKR 「Перегенерувати」
breaks mid-word (「Перегенеруват」 / 「и」), SVE 「Fullständig redigerare」 and NOR 「Generer på nytt」 fill their buttons
edge to edge. Walk these buttons in every language of an MUI run that reaches the result page.

### KP-175 AI Storytelling can fail on its own polling, unrefunded (android)
The app polls the story's status every 0.5 s; the server answered HTTP 429 `TooManyRequests` and the app logged
`StoryTellingRepository: executeMyCreationWorkflow: polling failed`, though FCM said the story was almost ready. The card
offers only 「View Details」 › 「Need Help?」 and Delete, and the 25 credits were never returned: R8 (2612161) found no refund
~8 h after three such charges, so no late sweep comes (unlike KP-174). R8 failed 3 of 3 whether the history page stayed
open or was left; R7 got a story on the same build. Tickets: DRA262612P0140 (charged, no video), DRA262612P0225 (429 polling).

## question

### KP-028 No Design for the notification centre
No Design sheet covers the notification centre. Open for PM/Design: what 「Try Now」 may open (external sites, a mark
or confirmation), per-entry unread state, multi-open accordions, refresh frequency and paging.

### KP-037 VIP or Pro+
The top tier is called 「VIP」 on the Mine card and in Design F13 but 「Pro+」 on the My Cloud storage badge, the
paywall and Design F14/F17 (which also draw the subscribed bottom tab as 「Pro+」; the build keeps 「Mine」). Whether
they are one tier is for PM (ISS-MP-25); don't file the mix as a defect meanwhile.

### KP-061 Completion and error states the specs leave open
CineStory F17 says inform users 「when the task is done」 without saying server-done or downloaded. The banner button
is 「View」 in CineStory F02 and 「View Result」 in Video Object Removal F116 (the build says View). The F15 error
states 「Retry」 and 「View Details」 were never reached.
Android Reel Creator (17.0.0): the notice comes when the server finishes, before the download (KF-021).

## howto

### KP-036 Setting the appearance (unverified)
Home ☰ › Preferences › Appearance: 「Light mode」 / 「Dark mode」 / 「Device Settings」 (default Device Settings). The
app's setting overrides the phone's dark / light switch (on Android too), so a row that needs an appearance sets it
here in its Precondition. Design files often draw a themed screen (sale IAP page, banners) in both appearances with
different art per appearance; each one is its own row (`analysis.md` pass 10, *Every drawn appearance is a variant*).

### KP-141 AI performance: how to test (authority team, unverified)
Every AI feature's table (GAI or not, KP-142) has a performance row: choose the middle option of the tool's quality /
level setting (when it offers only High and Low, choose Low) and run the task five times on a stable network,
recording the upload and processing time of each run. The **average of the five** is held to the limits (KP-139 and
KP-140 for GAI, KP-143 and KP-144 otherwise); a single slow run alone is not a failure, but its times stay recorded.

### KP-271 Reel Creator's template list can be read on the phone (android)
`/sdcard/Android/data/<pkg>/files/CinematicReelCreator/reel_creator_template_cache.list` (JSON, adb-readable) is the
template list as the CMS sent it: per template `can_select_language`, `photo_quantity_minimum` / `maximum`,
`aspect_ratio_toServer` and category, plus `publishDate`. Look there first for a template with a setting a row needs.
Stage, 2026-12-16: 32 templates; the 20 Photos & Videos ones (ApiSource CreativeReel) all have Language, 10 / 40 files and
no aspect-ratio key; the photo templates are fixed at 9:16.

## quirk

### KP-069 The Sony XQ-BT52 cannot play 4K 60fps (android)
The Sony XQ-BT52 (Xperia 10 III, Snapdragon 690) hardware decoders stop at 3840×2160 30 fps (4096×2160 24, 1080p
120); a 4K 60 H.264 clip fails at decoder setup (`InsufficientResources`, 「Failed to initialize decoder」) in any
player, while 4K 30 plays. A 4K 60/120 result that will not play on it is a phone limit, not an app bug; check
4K 60 playback on the Samsung SM-A5360. Whether the app should offer 4K 60 on such phones is a PM question.
On 2611251 one Produce of two 4K clips (HEVC main + 4K overlay) failed once with 「…error while decoding the video」
(`OMX.qcom.video.decoder.avc ERROR(0x80001000)`) and worked twice after: use 1080p fixtures for export rows on the Sony.

### KP-267 Memory Quest leaves a colour-bar test image out of the reel (android)
The synthetic colour-bar image `rc-opus/rc-photo-21.jpg` (1080 × 1920) uploads and is charged with the other nine picks
but never appears in a ten-photo Memory Quest reel: as pick 10 (R4) and as pick 5 (RE1) other picks were shown twice
and the final grid had nine tiles, while ten ordinary photos were all used (KP-266). Logcat says nothing about it. A
row that checks 「uses all picks」 says which kind of image it picked; keep the colour bars out unless the row is about
them.

## fact

### KP-003 Android debug controls (android)
Android has no Pink, no fault switches, no tier switch, no Write Log and no developer-server switch. Launcher ☰ ›
Menu ends with a QA block (download all contents, scoped-storage migration, 「QA: consume all non-consumables」, 「QA:
show all subscription plans」, 「QA: purchase SKU test」, region): never tap the consume or purchase rows. Fault
switches are planned for a later build (user, 2026-10-28): recheck on each new build.

### KP-006 Android tiers and chat limits (android)
Android sells Pro, not Pro+, through Google Play billing; the tier comes from the signed-in account. Daily chat limits
are server-configured: Free 10, Pro 100.

### KP-011 Design 8/E is the leading Launcher sheet (unverified)
Of the Launcher Design sheets, 「Template Page - Launcher supports banner (TBD) (8_E)」 matches the build (three content
rows, five bottom tabs, 「View more」). Older sheets drawing 「See All」, four tabs or two rows are superseded: never
file against them. The big-shortcut list follows 8/E F14 (…Video Enhance), not F04 (…Cinematic Reel Creator).

### KP-012 Shortcut tiles come from the CMS
Which tools the Launcher's small shortcuts show (and in what order) is set on the CMS (Design: 「Shortcut on CMS」), up to
16 tiles over two pages. A tile list that differs from the Design is not a defect; reach a tool through AI Magic when
it is not on the first page.
The tile and AI Magic card names come from the CMS too: on 2612041 both read 「Cinematic Reel Creator」 while the APK
names the tool 「Reel Creator」 (KP-184); on 2612101 (Stage en-US, 2026-12-14/15) the tile reads 「Reel Creator」 with
「NEW」 while AI Magic › AI Creation still reads 「Cinematic Reel Creator」, so read each place on its own (KP-234). Without the CMS the app shows its own layout and tiles (KP-190).
DRA262612P0081's note of 2026-12-15 says the CMS data was updated, yet the card was unchanged after a fresh launch on 2026-12-16.
That evening the card read 「Reel Creator」 (2 of 2 launches, 2612151): the correction had arrived.

### KP-041 Daily free credits
My Credits carries 「Complimentary daily credits / Claim once every 24 hours / Claim」; a claim gives 5 credits
(toast 「5 Credits Received · valid for 7 days」). Yet 「Expiring within 7 days」 stays 「0 credit」 after it
(ISS-MP-27, DRI261893-0042). Android's Mine › Credit page shows the same 「Complimentary daily credits ‹Claim›」
offer (16.9.0 build 2611091). On Android (Pro, Stage, Christmas credit page, 16.9.0 build 2611251) merely opening the
credit page granted 3 credits with no tap: toast 「3 Credits Received」 「Daily free credits are valid for 7 days. Check
back again tomorrow for more!」, 「Expiring within 7 days: 3 credits」. Each new phone day may add 3 more, so re-read the
balance before a low-balance row. On a Pro account (2611301) My Credits › 「Claim」 did nothing visible.
On a Free account (2612041) opening Mine › Credits or a tool's credit pill first shows 「Use credits to enjoy AI features
/ 3 free credits are available daily…」 with 「Claim daily credits」 (+3, toast 「3 Credits Received」); My Credits then read
0 (stale) while the pill read 3. After a `pm clear` the dialog offers 「Claim daily credits」 again although the
account's claim for the day was already taken; the tap gives nothing, with no toast (log `getDailyBonusSuccess: 1,
totalRemain: 0`), and My Credits reads 「Claimed」: the offer follows local app data, not the account (2612041).
On 2612151 (Free) the claim on My Credits gave +3 (ledger 「Daily Credit Bonus +3」); while its 「3 Credits Received」 notice is up a tap on
「Details」 does nothing.

### KP-071 Buying credits is followed by an offer and a backup dialog (android)
After a 500-credit test purchase the app offers another pack, which varies between purchases (「Want to get 50
Credits, too?」 「NT$170.00」 on 2611091 and 2611251, 「Want to get 1000 Credits, too?」 「NT$2,010.00」 on 2611231), with
「Not now」;
「Not now」 then opens 「Check Backup Protection」 over My Credits (「Back up now」, 「Later」, 「Don't show again」
unticked). The pack page opens on a pre-selected server-set promotion: 「Annual Auto Pass Discount」 1000 +1000 NT$2490
(「Continue with the best deal」) on 2611231, a 「BLACK FRIDAY SALE」 header with a countdown and 「Special Offer」 1000 +1000
NT$2740 (「Get 2000 Credits for NT$2740」) on 2611251: tap the wanted pack tile first. None of this is in a feature spec; close both dialogs before the next step. On 2611301 a 200 pack was followed by 「想同時取得「500 Credits」嗎？」 (暫時不要), then the same backup dialog.
On 2612041 a 50 pack (pdrm_50_credit_paiduser) was followed by a 200-credit offer and, after declining it, no
backup dialog: expect either. On 2612101 a 50 pack was followed by a 100-credit offer and a 200 pack by a 50-credit offer,
each declined with 「暫時不要」, and no backup dialog came.
On 2612101 (Sony, Free) the pack page lists 50 / 100 / 200 / 500 / 1000 / 2000 (50 = NT$330), and a 50 pack was followed
by 「Want to get 1000 Credits, too?」 (「Not now」).
On 2612151 (Free, pdrm_50_credit_freeuser) a 50 pack was followed by a 1000-credit offer (「Not now」) and no backup dialog.

### KP-072 What a Pro purchase or sign-in changes on Android (android)
A Pro purchase adds 「Monthly Credit Bonus (for Pro Subscribers) +100」 at once (iOS: +50, KP-043; a direct purchase
gets no 35-credit trial bonus, KP-068), so a fresh Pro purchase cannot leave a low balance. It also turns the Launcher's
last tab into 「Pro」 with a VIP icon instead of 「Mine」, and the next Launcher shows a 「Use credits to enjoy AI features /
Congrats! 100 monthly credits have been added with your Pro subscription」 dialog (system Back closes it). The tier
follows the Play account, so after `pm clear` the app reads Pro before sign-in. Google-button sign-in opens
「Welcome! Enter your email to get started」 with a marketing box ticked by default and adds 「Loyalty Credit Bonus
(for PowerDirector Subscribers) +30」. Logcat's `acknowledgePurchaseResponse 2 Server error` at purchase has no
visible effect.

### KP-076 AI Anime Video from the editor is slow and adds a clip (android)
AI Anime Video started from the editor (Vivid 10 s) took about 22 minutes (「17 minutes left…」); 「Add to Timeline」
puts the result after the source clip, not in its place. Start it early in a segment.

### KP-079 Some tools save their result to the gallery by themselves (android)
Video Edit by Chat, AI Anime Video and Talking Avatar write the result to the gallery when the task finishes, with no
「Save」 tap and before the result is opened (2611193; R2 read Talking Avatar as writing at first open, R3 O-4 saw it
write at finish with the result unopened; on 2611251 one AI Anime Video copy from a PIP clip was written
20 min late, when the app returned to the Launcher). On 2611301 an editor-started AI Anime Video task wrote its copy only when
the result was opened from the task list, ~5 min after finish (KF-006). Text to Image's 「Add to Timeline」 also writes a gallery copy, which a later
「Save」 reuses (KP-080). Character Motion Swap, Cinematic Reel Creator and Text to Video do not, nor does Image to
Video's 「Full Editor」 from a never-saved result. Whether this is
intended is not in any spec.
On 2612161: AI Anime Video from the editor wrote its copy at task finish again; Video Edit by Chat wrote its result
by itself; Text to Image's 「Add to Timeline」 writes a copy even when the result was already saved (2611301: none).

### KP-080 What a second Save does (android)
On 2611301 every Save writes a new file: Text to Image (`1_<task id>_<save ms>`; up to 2611251 a second Save wrote
nothing, DRA262611P0216/P0217), AI Art, Image to Video and Text to Video, whose button then reads 「Save Successful!」,
disabled: reopen the result from the task list to save again. In Image to Video names the number after the date counts
saves. Share targets on an Image to Video result (YouTube, TikTok, Facebook, More) reuse one new file written at the
first share, and write none right after a Save (2611251: one file per target); YouTube / Facebook first warn
「Before sharing to … music copyright」 although no music was chosen.
On 2612161 YouTube and Facebook shares from an Image to Video result write a new gallery copy (「Saved to Gallery」) each
time, then the music-copyright note; with Facebook not installed it goes to the system share sheet. The ⌂ icon goes to
Launcher Home; the file-location icon shows 「Save Location」 /Movies/cyberlink/PowerDirector/Image to Video.

### KP-085 AI Storytelling results live in its own history (android)
AI Storytelling results are not in My Artwork: they are under AI Storytelling › history 「Generated Story」 and are
exported, not saved. A Free account gets one free story; more need Pro.

### KP-086 AI Music Generator on Android (android)
Android has AIMusicGeneratorV2 (log: Google Lyria 3 Pro): multi-select Genre / Mood / Theme chips with a selected
strip (✕), song length 00:00:11–00:04:50 (00:00:10–00:05:00 on 2612161, price unchanged), 1–6 songs (default 2, 「Generate for ◆ 10」, 5 credits a song); no
description box and no lyrics path, unlike the PM board (「Generate for ◆ 6」). My AI Music has Favorite / Generated
tabs and 「Copy & Generate」. The same page opens from Global › Audio, Global › AI Magic and Audio › Music (from there
‹ / Back first return to the Music library). Opening it from AI Magic creates an editor project 「AI Music Generator <MM-DD>」 behind it.
On 2612161: Genre 36, Mood 26, Theme 24 chips (「Copy & Generate」 replaces the picks); 1 song ◆5, 6 songs ◆30; a 10 s
setting gives 10.9–11.9 s songs, ready within ~20 s. The credit pill opens My Credits; in Audio › Music it is a tab
(Creator Music / Meta / AI Music Generator) and its ‹ returns to that library.

### KP-088 AI Voice Changer on a Free account (android)
On Free only the 「Effect」 tab applies: Radio 1 / Radio 2 free, Telephone / Chipmunk Pro. Every Professional /
Mellow / Bright AI voice is Pro (a tap plays a 10 s preview with 「Unlock the 10-second limit now」). An Effect voice
charges nothing.

### KP-091 Credit prices seen on Android (Free, Stage) (android)
Text to Image 3, AI Art 6, Text to Speech 2, Talking Avatar 10, AI Music Generator 5 a song; Image to Video Veo 3.1
4 s 32, Vidu Q2 15, Kling O3 25, Pixverse V6 20, Wan 2.7 40; Text to Video Kling O3 30, Veo 3.1 4 s Fast 28, Wan 2.7
720p 25; AI Anime Video Vivid 10 s 40; Video Edit by Chat Gemini Omni Flash 1.1 72, Kling O3 45; Character Motion Swap
Wan 2.2 Animate 39, Kling Motion Control 60; Cinematic Reel 70. AI Cartoon and AI Sketch charged nothing although the
feature list prices them at 1. On 2611193: Text to Video Veo 3.1 4 s Fast 28, Kling O3 5 s 1080p 30, Wan 2.7 5 s 1080p 40;
Video Edit by Chat Gemini Omni Flash 1.1 8 a second (40 for 5 s), Kling O3 5 a second (25); Motion Swap Wan 2.2
Animate 3 a second (39), Kling Motion Control 6 a second (60); Cinematic Reel Horror Movie 70, Micro Cinema / Handheld
Camera / One-Take Shot / Time Lapse 48, Fast Cut 72; Pro Seedance 2.0 5 s 40 (I2V Standard, T2V Fast 720p); I2V Gemini
Omni Flash 1.1 5 s 25. Prices are server-set: recheck on each build (Image / Text to Video on 2611251: KP-135).

### KP-098 Gemini Omni Flash 1.1 in Image to Video always generates sound (android)
With 「Gemini Omni Flash 1.1」 picked in Image to Video, 「Generate Sound by AI」 is On and its Off is greyed out; the
result has an audio track (5 s, 25 credits).

### KP-107 The toolbar sheet places every editor tool (unverified)
The sheet lists the editor's toolbars: Global (nothing selected), Video, PIP Video, Photo, PIP Photo, Audio and Text.
Each column is a first-layer button and the items under it are what that button opens. Many tools sit in several
places: Video Enhance is under Video and PIP Video › Enhance, Cinematic Reel Creator under Global › AI Magic and
Photo / PIP Photo › Effects. The newest dated tab is the reference. `node scripts/entry-points.ts pdr fetch` saves it
and `node scripts/entry-points.ts pdr "<tool>"` lists one tool's places. The primary place gets the full table and every
other place a UI pass (spec-agent-v2 `analysis.md` pass 12). Launcher, AI Magic tab, Mine and banner entries are not in the sheet.

The sheet marks platform-specific places and behaviours (user, 2026-11-27): 「(4/E IOS)」 and 「(iOS)」 are iOS only,
「Android沒有」 / 「Andorid 沒有」 are not on Android, 「only Android」 / 「android only」 are Android only, and
「(iOS 11/M; And 12/E)」 ships on both at different releases. A note 「(iOS) … (Android) …」 describes each platform
separately. An Android table never checks an iOS-only place (AI Remove, Quick Actions, Magnifier, Opacity on Video,
Face Smoother / Body Reshape / Face Reshape on Video, Mask on Text), and an iOS table never checks an Android-only one
(HSL, Skin Smoother). `node scripts/entry-points.ts pdr "<tool>" --platform ios|android` applies it.

### KP-112 AI tools started from the editor leave the timeline alone (android)
From the editor, Generate in AI Anime Video, Talking Avatar, AI Art, Text to Image, Cinematic Reel Creator or Video
Edit by Chat goes to the tool's task list or result; results land there and in My Artwork, and Back returns to the
unchanged editor (only a result's 「Add to Timeline」 adds a clip, KP-076). Cinematic Reel Creator and Video Edit by
Chat never take the selected clip (expected, KP-171); AI Anime Video from a clip's Effects goes straight to trimming that clip, Talking
Avatar from an audio clip takes it as the voice. Leaving Text to Image clears the clip selection (RTMI Q-10).
Editor ⋯ › My Artwork › a result, then system Back ×3, lands on the Launcher, not the editor.

### KP-113 AI Style Transfer on 2611251 (android)
Photo / PIP Photo › Portrait › 「AI Style Transfer」 is back (2611193 had none): tabs Favorites | AI Anime (Custom =
description box) / AI Cartoon / AI Sketch ⓘ / Tempo Effects, opening on AI Anime. No price, no charge (Pro); a result
replaces the photo in place and Undo restores it. Launcher › AI Magic › AI Cartoon / AI Sketch: intro › Try It Now ›
Add Media, then a new project 「AI Cartoon <MM-DD>」 (「…(1)」 next) opens on that panel; results are not in My Artwork.
On Free one Pro style previewed with 「Pro Only / Upgrade Now」, then even free styles opened 「Upgrade to Pro」. On 2611301 (Photo › Portrait again): 9 cartoon styles (Elf, Police, Princess, Prince, Cowboy, School, Maid, Athlete,
Warrior), 11 sketch styles, free on Pro; sketch 「Colorful」 once raised 「Regeneration needed」 (terms of service).

### KP-114 Completion banners and notifications on Android (android)
Each finished task raises its own 「Good news! Your <tool> task has been completed. Tap here to view your results.」
banner (Close / View) over any screen, editor and Launcher included, queued one per task; a system notification comes
with it (not always: none for one Cinematic Reel task). Image to Video holds its banner while its own pages are open.
Each finish logs FcmInstanceIDService 「key = Msg, value = Good news!…」 with `pdr://click_<tool>?oid=…`, usable to time
it; the notification's tap deep-links to the result and drops the page stack. Android counterpart of KP-055.

### KP-116 Text to Image runs only in the foreground (android)
‹ during a Text to Image generation asks 「Images Generating … Leaving this page will cancel the process, and the used
credits will not be restored.」 (Leave / Cancel). It sends no completion message, so it never gets a banner. Once a
label tap on 「Cancel」 left the dialog up after the image had finished; tap it by position.

### KP-122 AI Art and Text to Image result pages (2611251) (android)
AI Art results cannot be opened in the editor: no 「Full Editor」 (feedback, share, download, 「Turn the image into a
video」, which opens Image to Video with the image filled in); a rule naming 「Full Editor」 for every image result
(AIGC R-024) applies to AI Art without that step. Text to Image right after Generate shows download, share, feedback,
「Image to Video」 and 「Generate ◆3」, no 「Full Editor」, 「Add to Timeline」 or You might also like; opened from My
Artwork (editor) it adds 「Add to Timeline」. 2611193 showed 「Full Editor」 for Text to Image: recheck per build. On 2611301 AI Art's image-to-video button (toI2v_button) is an icon only, with no text or content-desc.

### KP-123 Image and Text to Video tool pages on Android (android)
Both show a 「Try It Now」 intro at every open until 「Don't show again」 is ticked (Text to Video from Editor › AI Magic
skips it). Generate goes straight to Recent tasks with a processing card already tagged with the model. Text to Video
has no ‹ (only a home icon, back to AI Magic or the editor) and after Generate its page is replaced by Recent tasks, so
‹ from a Home entry goes to Home; Image to Video keeps its page. Text to Video has no Template tab; Image to Video
template tasks are named after the template (「Breakthrough 1」).

### KP-124 Text to Image has two history pages (android)
The tool's history icon opens ‹ + home, 「Manage」 (edit mode with 「Select All」 / 「Deselect All」), date groups and
prompt rows whose copy icon refills the prompt; closing a preview returns to it. My Artwork › Text to Image opens X +
home, 「Select」 and 「Images were created」; closing a preview returns to My Artwork. From the editor a preview is an
import page (「Import 1 Image」).

### KP-125 Cinematic Reel Creator tasks (android)
Photo-template tasks (Cinematic, Transitions) are named by template and a counter (「Micro Cinema 01」, 「Travel Recap
02」…), not by date, and show 「Processing…」 「N minutes left…」 with a moving bar. On 2612101 a 「Photos & Videos」 task is
named by the template alone (「Memory Quest」), shows no 「N minutes left…」 and a bar at 0.0 until 「View」, and the app
logs no create-session, upload or apply line for it (only the FCM push and DownloadUriTask). Generate switches to the
task list; system Back on 「Analyzing & Generating」 returns to the preview while the task runs on. On 16.9 any editor
entry opens the template carousel as from the Launcher (17.0.0: the Reel Creator Home, KP-185) and never brings in the
selected photo (expected, KP-171).
On 2612151 the Photos & Videos card is the same (Paper Play); the missing time and empty bar are not a new bug (KP-272). Time its
upload and processing from the task cache (KP-254).

### KP-126 Talking Avatar's entries and voice check (android)
From an audio clip's toolbar it takes that clip as the voice (Step 2 「Edit the Voice and Format」, no By Text / By
Voice switch). A near-silent voice is refused at Generate with 「Please use speech or spoken audio, not music or singing
files.」, no charge; /sdcard/Music/Recorded_Voices/VoiceOver_20220214_180613.wav (8 s) passes. No Launcher › AI Magic
tile: the other entry is Editor › AI Magic. Its task list once read 「No Generated Videos」 though older tasks existed. From Global › AI Magic it starts from preset avatars (4 on 2611301, 9 in a scrolling row on 2612161, each playing in the
preview when picked) and an empty script (By Text / By Voice); a custom avatar (+)
first needs an over-18 / photo-rights declaration ticked. 「Generate for ◆ 10」 stayed disabled after typing until the
keyboard's 「Next」 was tapped (`hidekb` alone did not, SM-A5560).
On 2612161 that keyboard 「Next」 first makes a free voice preview (「Generating… Please keep the app open」 with a
percentage, then a 「Preview」 waveform) before Generate enables. Still no Launcher › AI Magic tab card (22 cards read).

### KP-127 Two My Artwork pages on Android (android)
☰ › My Artwork switches to the AI Magic tab's My Artwork (46 px side gutter), like iOS (KP-032). Pro / Mine › 「My
Artwork」 opens a separate page whose titles and tiles start at x = 0 with no side margin and its ‹ / title row at
y = 0. Not in a spec; compare with the Design's My Artwork board before filing.

### KP-128 Android Home on 2611251 (android)
Shortcut tiles (CMS, KP-012) page 1: Image to Video, Character Motion Swap, Cinematic Reel Creator, AI Mini Drama, AI
Storytelling, AI Video Upscaler, Text To Video, Auto Captions; page 2: Auto Edit, Photo Enhance, Replace BG, Fix Shake,
AI Anime Video, Adjust Speed, Facial Mosaic, Voice Changer. AI-Powered Creation: Movie-Style Reels, Describe & Edit,
Create with Veo3.1, Text To Video, 60s Vlog Master, Animate your image (= Image to Video); What's Trending holds Image
to Video templates (Ghost Step 15, Breakthrough / Tiny Darling 25 credits). No Text to Image entry on Home.

### KP-130 Text to Speech entries add a title first (android)
Global › Audio › Text to Speech, Global › Text › Text to Speech and Editor › AI Magic › Text to Speech first add a
「Tap to Edit」 title at the playhead and open its text editor; ✓ opens 「Select Voice」 (Preset ◆2 per 1,000
characters; Casual Voice is Pro, 「Generate Voice」 with no price). Leaving Select Voice keeps the title. With a title
selected, Text toolbar › Text to Speech opens Select Voice at once with its text. The label reads 「Text to  Speech」. With a title selected, Text toolbar › Text to Speech adds no title: the title gains a TTS mark and is cut to the
voice's length, and the voice goes on audio track 1 at the title's start.

### KP-131 A second voice on the same title (android)
When the title already has a voice, Generate asks 「Generate Another Voice? / 2 credits will be used for this
generation.」 with a 「Replace the current voice instead of adding a new one」 tick (button Generate, or Replace when
ticked). Replace moved the voice from audio track 1 to track 2.

### KP-132 AI Voice Changer on a Pro account (android)
One panel from Global › Audio, Video / PIP Video › Audio Tools and Audio clip › Audio Tools: tabs Effect / Professional
/ Mellow / Bright / Deep / Other, a Filter sheet (Type, Gender, Age, Reset, Save filter) and trash. No price shown;
Professional voices applied with no charge. The voice replaces the clip's own audio (no new track). From Global › Audio
with nothing selected it takes the main clip under the playhead and leaves it selected. Free: KP-088.
On 2612161 the panel reopens on the tab last used (Professional after a Professional voice), from all three entries;
the session's first open was on Effect. Its trash (`btn_remove_audio`) removes an applied voice (「Voice Changer Off」)
and is greyed with none applied.
A voice applied (「Applied」) but not confirmed with ✓ is discarded when the editor is left with ⌂ while the panel is
open: the reopened project's clip reads 「Voice Changer Off」 (AIGC Watermark Android run 2026-12-18-r7-full O-21, TC-313, inbox I-374).

### KP-138 AT suite folders are not spec agent v2 features by name (android, authority user, unverified)
PowerDirector Android's automated suite (Jenkins `PDR_Android_SFT`, ReportPortal project pdra, launch 「SFT」) groups
its tests in top-level folders: 1_import, 2_timeline_editing, ai_anime_video, ai_art, ai_sketch, ai_video_upscaler,
hq_denoise, image_to_video, music_room, sticker, talking_avatar, text_to_image, text_to_video, vip_benefits, bft.
A folder is linked to a spec agent v2 table only when that table's tests were put there; a similar name is no match:
`ai_video_upscaler` is AI Video Upscaler, a different feature from AI Video Enhance (`pdr/video-enhance`).

### KP-157 Intro pages before the Launcher after a reset (android)
On the second launch after `pm clear` (en-US) the app shows 「Welcome to PowerDirector」 「Get Started」 (Open intro),
then an AI Mini Drama intro (「Turn your ideas and characters into captivating mini dramas.」 「Continue」, then 「Try It
Now」 with 「Don't show again」); its back arrow goes on to the next launch page (a campaign interstitial, else the
Launcher). Rows that start from a launch walk past these pages first.
On 2612041 with a Free account any launch can show the AI Mini Drama intro (`cancel_button`, ~135,135) and then the Pro
paywall (`[AID]IAP_Back`); the Reel Creator Opus recipe `launch-to-launcher.steps` closes both.
On the Sony (2612101) a fresh install's first launch showed a holiday Pro paywall (close `iv_close`), and later launches
can show a 「New AI Models for Image to Video」 intro (close `cancel_button`).

### KP-160 No VIP Benefits page on Android Mine (android)
On a Pro account the VIP banner is the card at the top of Mine and tapping it opens nothing: there is no separate
「VIP Benefits」 page. Pro also has no upgrade (IAP page) entry, so the IAP page and its banner can only be reached on
Free.

### KP-162 Stage ran a Black Friday Not Enough Credit dialog on 2026-11-26 (android, authority observed)
On the real date 2026-11-26 Stage showed no Christmas or New Year theme, and Generate with too few credits opened a
Black Friday dialog (purple card, 「Black Friday」 「SALE」, 「More Credits Needed!」, 「Grab Discount Now!」, ⓧ closes it
with no charge). So a real-date run on Stage is not a "regular" baseline while another campaign is live. The dialog is
not in the accessibility tree: read its texts from the screenshot. Version-bound; check the date's campaign first.

### KP-164 Add Media has a Getty 「Premium」 tab on 2611301 (android)
Add Media's provider tabs gained a separate 「Premium」 tab (`pickerGettyPro`) after gettyimages | iStock; 2611251 had
none. The tabs follow the app language: in zh-Hant a 「Pro」 badge over gettyimages, then iStock and 「Pexels」 (2612041). Its clips open the 「Get Getty Images Premium Stock Media」 offer (Yearly NT$1,350.00, Monthly NT$160.00; store
prices, never asserted).
On 2612041 in English (R2, 2026-12-09) the Video tab's source row read 「gettyimages | iStock」 (Pro badge) and 「GIPHY」
(`pickerGIPHY`), the Photo tab 「gettyimages | iStock」 (Pro) and 「Pexels」 (`pickerPexels`); the All tab only the album
dropdown. Android has no Recents or My Cloud (KP-195).

### KP-168 Prices on 2611301 (Pro, Stage) (android)
As KP-091 / KP-135: Text to Video Kling O3 5 s 1080p 30, Veo 3.1 4 s Fast 28, Seedance 2.0 5 s Fast 720p 40, Wan 2.7
5 s 40 / 10 s 80 / 15 s 120 / 720p 25; Cinematic Reel 70 / 72 / 48; AI Anime Video 40; Text to Image 3; TTS 2. New
readings: Image to Video Vidu Q2 5 s 15 / 8 s 24 / Pro 25, Seedance 2.5 150; Video Edit by Chat PixVerse V6 3 a second;
Text to Image 2K 6; AI Art per style (6, Figure 2), as on the Launcher. AI Cartoon, AI Sketch, AI Voice Changer: free.
Image and Text to Video on 2612161: KP-284.

### KP-169 Model options on 2611301 (android)
Text to Video prompt limit per model: Wan 3.0 / Gemini Omni Flash 20000, Seedance 2.5 5000, Seedance 2.0 / Wan 2.7 4900,
Veo 3.1 3900, Kling 4.0 3000, Happy Horse 1.1 / Kling O3 2400. Wan 2.7 adds up to 5 reference media and 「Inspirations」
cards, and its sound Off is disabled. Image to Video Vidu Q2 has sound Off only (On disabled, ⓘ 「AI-generated sound isn’t
available for this model.」). Text to Image offers 6 models (GPT-Image-2 prompt 8000, Nano Banana 2 2500 and 14 reference images).
Text to Image on 2612161: KP-286 (8 models).

### KP-172 AI Anime Video charges at Generate, before the trim page (android)
「Generate for ~N」 takes the credits (`create session`) before the trim page; its ‹ asks 「Leave This Page? … Credits
already used won't be refunded if you leave now.」, and Leave leaves a 「<style> · Retry」 task. Yet the abandoned 40 came
back ~3 h later (KP-174). From a clip's Effects the tool shows its tips page at every open, skips the picker and trims
the selected clip (max 10 s); results go to the task list, My Artwork and the gallery, not the timeline.

### KP-185 Reel Creator's entries on 17.0.0 (android)
Every entry (Launcher shortcut, AI Magic tab card, Global › AI Magic 8th, the Photo / PIP Photo first-layer button,
KP-110) opens the new Reel Creator Home directly once the first-entry Demo has been seen, and brings nothing of the
selection in (KP-171). ‹ keeps the selection (KP-112). After generation, check the playhead separately (KP-247).

### KP-189 Reel Creator's three template families bill as three features (android)
「Photos & Videos」 templates are credit feature CreativeReel (initially ◆70), Cinematic ones AICinematicShorts (mostly Kling O3 Pro 1080p,
6 a second; not Horror Movie, below) and Transitions ones AITransition (Seedance 2.5 720p, initially 9 a second; ledger 「AI Transition -90」 for Travel
Recap; 「Creative Reel -70」 for Memory Quest). None needs Pro. Prices are server values: record. On Stage 2612041 only CreativeReel failed at Generate (「An
error has occurred」, DRA262612P0080); on 2612101 it generates (Memory Quest ◆70: 1080 × 1920 60.0 s with audio), though
`checkFeatureCredit … JsonSyntaxException` is still logged at each Generate. Photo templates (2612041): One-Take Shot
(Cinematic, 0:08) ◆48, Selfie Shake (Transitions, 0:04) ◆36, Snap & Sway (0:06) ◆54; Micro Cinema 1080 × 1920 8.04 s,
Snap & Sway 720 × 1280 6.04 s, both with audio; the ledger names them 「Cinematic Reel Creator」 and 「AI Transition」.
Credit Details names a 「Photos & Videos」 charge 「Creative Reel -70」 and a Selfie Shake one 「AI Transition -36」 (2612101).
On Stage on December 15, Travel Recap rose to ◆120, Cover Story and Memory Quest to ◆90. Memory Quest still showed
◆70 with 74 credits before Generate opened the credit packs. Returning showed ◆90 with the same ten picks and no debit.
Read the price again after leaving the packs and match the ledger before judging a charge.
On December 16 (Stage, 2612101) Transitions cost 12 a second: Snap & Sway ◆72 (◆54 on the 15th), One Shot Flow ◆120
(◆90 on the 15th), Travel Recap ◆120. Micro Cinema stays ◆48; Memory Quest, Cover Story, Paper Play, Memory Map and
Motion Scan read ◆90. The charges matched: 「AI Transition -120」, 「Creative Reel -90」, 「Cinematic Reel Creator -48」.
On 2612151 (A53, Free, December 16) Paper Play read ◆90 and each reel was charged once, 「Creative Reel -90」.
On 2612161 (Stage, 2026-12-18) Micro Cinema ◆48 bills `genvideo_1_sec_kling_o3pro_enable_1080p` but Horror Movie ◆70
`genvideo_1_sec_bytedance_seedance2.0std_enable_720p` (BytePlus). Cinematic prices with one photo: Micro Cinema 48,
Handheld Camera 48, Fast Cut 72, One-Take Shot 48, Horror Movie 70, Time Lapse 48. Character Motion Swap 「Kling Motion
Control」 ◆60 bills `genvideo_1_sec_kling_3.0pro_custom_photobg`, Wan 2.2 Animate ◆39 `genvideo_1_sec_cyberlink_wan2.2animate_custom_videobg`.

### KP-190 Without the CMS the Launcher shows the app's built-in layout (android)
When the CMS does not answer at launch, the Launcher comes up in another layout (banner 「Kling 4.0: Realistic Motion」,
Recent Projects) whose tiles are the app's fallback list: Video Edit by Chat (NEW), Image to Video (HOT), Character
Motion Swap (HOT), 「Reel Creator」 (NEW), AI Mini Drama (NEW), AI Storytelling, Text to Video (NEW), AI Video Enhance.
Tools opened from it wait on a spinner (credit 「--」) until the network returns. Judge tile names on the CMS layout (KP-012).

### KP-191 Reel Creator's home icon leaves for the Launcher (android, authority observed)
The home icon on Reel Creator's Recent Task page opens the PowerDirector Launcher Home, not the Reel Creator Home, and
the files picked on the preview page are dropped (as the other tools' task lists do, KP-115). Recent Task opened from AI
Magic › My Artwork has no home icon; it shows when opened by 「Generate」, a completion push or the Reel Creator Home's `iv_history`. The
result page has a second home icon (`iv_home`), not yet tapped.

### KP-232 Reel Creator's intro sheet and completion notice still carry the Cinematic Reel translations (android)
Reel Creator's 「What is Reel Creator?」 sheet and its completion notice reuse the old Cinematic Reel keys
cine_story_tutorial_title / cine_story_tutorial_content / cine_story_notify_description with new English; their 26
translations are still the old Cinematic Reel texts (one photo to a cinematic video). Shared by every Reel Creator
template family. On 2612111 the sheet's title shows the 17.0 short name instead (KP-258); its body was not rechecked.

### KP-244 Stage's Reel Creator Home rows can change between launches (android)
The Stage CMS can serve Reel Creator Home with only 「Cinematic」 and 「Transitions」: every 「Photos & Videos」 row (Trending,
Year-End Recap, Daily, Sport) gone, with no log line (2026-12-09 18:48 to at least 2026-12-10 14:25; 2026-12-11 until
12:16). It is read at launch: on 2026-12-11 a relaunch (12:17) brought Trending, Year-End Recap and Cinematic back. Check
the Home's rows at each segment start and relaunch once before recording a row Blocked; Opus rows still missing their
templates are Blocked `--as defect` (Opus REQ-017). On 2026-12-14 all six rows were back (Trending, Year-End Recap,
Cinematic, Transitions, Daily, Sport), still with no 「2-10 Photos」 template.

### KP-248 Text to Video's result page is locked to portrait on phones (android)
`TextToVideoProduceActivity` has `screenOrientation=portrait`, so the Text to Video result page never turns and its
landscape layouts cannot be reached on a phone; `ImageToVideoProduceActivity` has no lock and turns to landscape.

### KP-258 Reel Creator's in-app name is a 17.0 short-name string; AI Magic and shortcuts are CMS (android)
My Artwork's Reel Creator row, its Recent page title, the Recent delete dialog and the ? tutorial title use a 17.0 short
name (ITA 「Creatore di Reel」, DEU 「Reel-Creator」, NLD 「Reelmaker」, RUS 「Создатель рилсов」, SV 「Reelskapare」, DA
「Reelskaber」), not the cine_story keys (main_title_page_4, menu_cine_story, recent_task_delete_content_cine_story,
cine_story_tutorial_title). AI Magic cards and Launcher shortcuts keep CMS names that differ from the APK strings (SV
card 「Cinematic Reel-skapare」, shortcut 「Filmiska reels」; ITA 「Testo a immagine」; THA 「รูปภาพเป็นวิดีโอ」), KP-184.

### KP-259 Reel Creator has no photo tips on 17.0.0 (android)
No template page (Trending, Yearly Recap, Cinematic incl. Micro Cinema, Transitions, Daily, Sports rows), Use picker or
preview page shows a 「View photo tips」 chip; the ? icon opens 「What is AI short video」 help. Photo tips bugs from 16.9
(Cinematic Reel KF-007; MUI P0399, P0400) cannot be reached on 17.0.

### KP-263 Buy More's Christmas Special packs (Pro, Stage, 2026-12-14) (android)
Pro › Credits › Buy More shows a Christmas Special page: 50 / 100 / 200 / 500 / 1000 / 2000 credits at TWD 170 / 300 /
540 / 1190 / 2010 / 3350 (Pro half price) and an Annual Auto Pass 1000+1000 at 2490. After a pack the Play sheet offers
a 100-credit add-on (decline with 暫時不要, KP-071). Seasonal values: read them again per run.

### KP-266 Memory Quest orders the picks by content, not by pick order (android, authority observed)
Two Memory Quest reels of the same ten ordinary photos, picked in opposite orders, showed all ten in nearly the same
order of appearance (only two neighbours swapped): the AI orders by content, and neither the first nor the last pick is
dropped. Some picks also appear on the title card; the final grid has ten tiles. Judge 「uses all picks」 by matching
each pick to a frame, never by position (an image it leaves out: KP-267).

### KP-283 Models offered on Android (2612161) (android)
Image to Video (13): Kling 4.0 (default), Kling O3, Pixverse V6, HappyWan, HappyWan Prime, Wan 3.0, Gemini Omni Flash
1.2, Happy Horse 1.1, Seedance 2.5, Seedance 2.0, Veo 3.1, Vidu Q2, Wan 2.7. Text to Video (11): Kling 4.0 (default),
HappyWan, HappyWan Prime, Wan 3.0, Seedance 2.5, Seedance 2.0, Gemini Omni Flash, Happy Horse 1.1, Wan 2.7, Veo 3.1,
Kling O3. HappyWan and HappyWan Prime are new since 2611301; no Flux or Hailuo anywhere, and Text to Video has no Vidu or
Pixverse. Video Edit by Chat still offers Gemini Omni Flash 1.1. In Text to Video HappyWan Prime could not be picked (the
sheet closed on HappyWan; O-10, a candidate finding). The picker sheet keeps its scroll position between opens; Veo 3.1
fills a 9:16 frame with black bars from a 3:4 photo. Server-set: reread each build. Prices: KP-284.

### KP-284 Image and Text to Video prices on 2612161 (Pro, Stage) (android)
Image to Video 5 s: Kling 4.0 30 (now with a Video Quality Standard / Pro row; 70 up to 2611301), Kling O3 25 (Pro 30,
10 s 50, 15 s 75, sound Off 20), Pixverse V6 20, HappyWan 30, HappyWan Prime 40, Wan 3.0 50, Gemini Omni Flash 1.2 25,
Happy Horse 1.1 40, Seedance 2.5 45 (was 150), Seedance 2.0 Standard 40, Veo 3.1 Standard 4 s 32, Vidu Q2 15 (Pro 25,
8 s 24), Wan 2.7 40. Text to Video: Kling 4.0 70, Wan 3.0 50, Seedance 2.5 Standard 720p 45, Seedance 2.0 9:16 5 s Fast
720p 40, Gemini Omni Flash 25, Happy Horse 1.1 40, Wan 2.7 9:16 5 s 1080p 40, Veo 3.1 16:9 4 s Fast 28, Kling O3 9:16 5 s
1080p 30; HappyWan and HappyWan Prime show 「Generate」 with no price. Video Edit by Chat Gemini Omni Flash 1.1 8 a
second; its other models not reread (KP-135, KP-168). Server values: read them again per build.

### KP-286 Text to Image models and settings on 2612161 (android)
8 models, the same from Launcher › AI Magic tab and Editor › Global › AI Magic (prompt limit, 1K price): GPT-Image-2.6
Sunburst and Flare 32000 ◆3, Kling Image 4.0 21000 ◆5, Seedream 5.5 300 ◆2, GPT-Image-2.5 Sunburst and Flare 32000 ◆3,
GPT-Image-2 8000 ◆3, Nano Banana 2 (Gemini 3.1) 2500 ◆3. Kling Image 4.0 and Seedream 5.5 are new since 2611301 (6
models, KP-169). Settings: Aspect Ratio 9:16 / 16:9 / 1:1 / 4:3 / 3:4 (three on 2611301), 1K / 2K, 2K doubling the price
(3:4 · 2K ◆6). Server-set: reread each build. Reaching it: KP-253.
Each entry keeps the last model picked (2612161: the editor opened on GPT-Image-2, the Launcher on GPT-Image-2.6
Sunburst; after Sunburst was picked in the editor, later editor opens showed it): read the model before judging a price.
The list is an in-page dropdown scrolled to the selected model; a full-height `scrollto` sweep closes it, so pick by
name inside it (AIGC Watermark Android run 2026-12-18-r7-full O-18, TC-262, inbox I-373).

## term

### KP-023 Meme Dance Creator
The Launcher's second row is 「Meme Dance Creator」 in the build. Design 8/E and the more-content-promotion sheet also
say 「Meme Dance Generator」; use the build's name and don't file the difference (a spec self-contradiction for PM).

### KP-038 Advanced Cutout and AI Smart Cutout
One capability: the Mine Free card calls it 「Advanced Cutout」, the paywall's Compare plans 「AI Smart Cutout」.

### KP-142 GAI and non-generative AI tasks
A **GAI** task makes new content (text or image to video, AI Mini Drama, generated images, voices or music). A
**non-generative AI** task processes the user's own media (enhance, upscale, denoise, background or object removal,
slow motion, captions, stabilisation). A tool that does both is held to the GAI limits.

### KP-183 「Reel Creator」 is the new name of Cinematic Reel Creator
The Design renames the tool 「Reel Creator」 (Launcher shortcut, AI Magic card, top bar); the toolbar sheet still writes
「Cinematic Reel Creator」 under Global › AI Magic and Photo / PIP Photo › Effects, so look it up there by the old name.
On Android 2612041 the editor entries already read 「Reel Creator」 while the Launcher shortcut and the AI Magic tab card
still read 「Cinematic Reel Creator」 (CMS text, KP-184). Older entries (KP-099, KP-110, KP-125) use the old name.

Not shown: KP-082 (superseded by KP-117), KP-083 (superseded by KP-304), KP-090 (superseded by KP-122), KP-115 (superseded by KP-287), KP-117 (superseded by KP-283), KP-289 (disputed: KP-187 (verified 2612101) switches templates with a long vertical swipe y=1900 → 400; on 2612161 horizontal and vertical swipes (fingerdrag, Appium drag) did not move pager_templates. A build change or a swipe too short is not settled), KP-293 (superseded by KP-303), KP-104 (superseded by KP-106), KP-135 (superseded by KP-284), KP-245 (superseded by KP-247), KP-110 (disputed: the sheet (KP-107) puts these tools under Effects / names 「AI Text to Image」; AIGC Watermark Q-22, drafted to PM as ISS-AWA-20), KP-226 (superseded by KP-294), KP-068 (disputed: annualsubscription_newyear_2611 bought 2026-11-25 13:02 (phone time) on acda.test9 was still Pro ~25 h later (Mine 「Pro」 after relaunch, `updateSubscribingStatus: true` every launch, build 2611251); the phone date had been moved forward meanwhile, so either this SKU keeps renewing or the date shift keeps it alive. Until settled, check the tier at each segment start rather than assume a lapse)

<!-- knowledge hash: e93c7c16f5e0836a -->
