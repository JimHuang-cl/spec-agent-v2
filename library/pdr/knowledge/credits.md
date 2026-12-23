# Credits

## KP-007 A failed generation refunds its credits
- kind: rule · platform: both · use: analysis, run, ebug · tags: credits, refund · authority: team
- source: run.md step 8 (user, 2026-10-19); AIGC Watermark Android run 2026-11-17-r1-full O-7; AIGC Watermark Android run 2026-11-23-r2-changed O-7; AIGC Watermark Android run 2026-12-01-r5-full O-8, O-19, O-22; Reel Creator Opus Android run 2026-12-09-r2-full O-10, O-11 (moderation failures refunded +36); AIGC Watermark iOS run 2026-12-09-r2-full O-3, O-25, O-26 (AI Art +6, Image / Text to Video +25, AI Anime Video +40 after ~3 h, inbox I-070, I-102, I-137); Reel Creator AI Transition Android run 2026-12-15-r5-full O-6 (+70 after an ApplyFail); AIGC Watermark iOS run 2026-12-17-r3-full O-16, O-22 (AI Anime Video +40 after ~3.5 h; Vidu failures refunded at once; inbox I-345) · verified: 17.0.0 build 2612041 (2026-12-10); iOS 16.9.0 build 190163 (2026-12-18); 17.0.0 build 2612101 (2026-12-15)

A failed item costs nothing net; a partial failure costs only the items that succeeded. A missing or wrong refund is
a defect with its own eBug, even when the failure itself is already filed. A refund can arrive hours late (KP-174): read the ledger again before filing a missing one.

## KP-008 Reading the credits ledger
- kind: howto · platform: both · use: run · tags: credits, refund, ledger
- source: run.md step 8 (user, 2026-10-19); Video Enhance Android run 2026-11-10-r1-full O-16, O-17, O-25; Reel Creator AI Transition Android run 2026-12-04-r1-full O-10b (Image To Video -25 from another device); AIGC Watermark iOS run 2026-12-09-r2-full (ledger reads after each segment); Reel Creator AI Transition Android run 2026-12-11-r2-full O-7, TC-084, TC-094 (ledger matched by time; the Free pill stayed 262 through a charge and refund); Reel Creator AI Transition Android run 2026-12-15-recheck-tc058 O-3, O-4 (ledger matched by time; inbox I-245) · verified: 17.0.0 build 2612101 (2026-12-15); iOS 16.8.6 build 190051 (2026-12-10)

Mine › Credits › Details lists charge rows by tool (Text to Image / Text to Speech / AI Video Generator / Video
Enhancer) with the platform (「PowerDirector (Android)」) and a refund row 「Generation failed, credits returned +N」.
The account is shared: rows nobody in the run made appear (a 「Credit Pack (2000 credits) +2000」 on 2026-11-10), so
match rows by time and amount, never by balance difference alone. Balances lag: the credit pill is stale until its
screen is reopened, and the Pro tab can trail one charge behind the ledger (Android); quote the next fresh pill.
On Android the ledger opens from Mine's credit figure, not the 「Credits」 label (KP-269).

## KP-041 Daily free credits
- kind: fact · platform: both · use: analysis, run · tags: credits, claim
- source: exploration KB mine-page.md (2026-09-07 PDRM TestFlight, and 2026-09-29, 16.9.0 build 189315, Free); Android: Video Enhance run 2026-11-10-r1-full O-27 (offer seen, not claimed); Christmas & New Year Sales Android run 2026-11-26-r3-lowbalance O-5 (inbox I-031); AIGC Watermark Android run 2026-12-01-r5-full (inbox I-052); Reel Creator Opus Android run 2026-12-09-r2-full R2-a TC-008 (inbox I-109); Reel Creator Opus Android run 2026-12-10-r3-full O-1, TC-008 (inbox I-152); Reel Creator AI Transition Android run 2026-12-11-r2-full TC-059; Reel Creator AI Transition Android run 2026-12-15-r5-full TC-059; Reel Creator Opus Android run 2026-12-16-r5-full O-7 · verified: 17.0.0 build 2612101 (2026-12-15); 17.0.0 build 2612151 (2026-12-16)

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

## KP-067 Credits can read 「--」 or 0 right after a launch
- kind: quirk · platform: android · use: run · tags: credits, billing, logs, launch
- source: Video Enhance Android run 2026-11-10-r1-full O-1; AIGC Watermark Android run 2026-11-17-r1-full O-1, O-20 (seen without a purchase: corrected); AIGC Watermark Android run 2026-11-26-e1-entries O-4 (inbox I-012); Recent Task Model Info Android run 2026-11-30-mui O-7; Reel Creator Opus Android run 2026-12-04-r1-full O-2, TC-055 / TC-057; Reel Creator AI Transition Android run 2026-12-04-r1-full O-8 (corrected: only CreativeReel fails); Reel Creator Opus Android run 2026-12-09-r2-full O-2, TC-007, TC-055, TC-064; Reel Creator Opus Android run 2026-12-10-r3-full O-4, TC-007, TC-055; Reel Creator AI Transition Android run 2026-12-11-r2-full TC-007, TC-052 (pill 「--」 after an offline launch until a relaunch; corrected: CreativeReel generates on 2612101); Reel Creator AI Transition Android run 2026-12-15-r5-full TC-007; Reel Creator AI Transition Android 2026-12-15-r6-full TC-008 O-2; Reel Creator AI Transition Android run 2026-12-16-r7-full TC-007; Reel Creator Opus Android run 2026-12-15-r4-full; AIGC Watermark Android run 2026-12-18-r6-full O-13, TC-277 (inbox I-362) · verified: 17.0.0 build 2612161 (2026-12-18)

At some launches (right after a Google Play purchase, but also after a plain relaunch or a `locale reset`),
CreditSystemManager logs `getCreditRemain error, creditSystemUUID is null`, `refreshMemberToken error` and
`checkFeatureCredit … JsonSyntaxException` right after the Play Integrity (StandardIntegrity) call: the pill shows
「--」, AI Magic may say 「No Internet Connection」 and tool pages 0 credits while online, or a wrong price (2611251: Text to
Video Kling 4.0 「Generate ◆ 25」 instead of ◆70 once; My Artwork's pill 「--」 after each MUI language launch, and the
Image to Video Model row late, KP-146). A plain relaunch fixes it;
relaunch before reading prices or the pill.
An offline launch also leaves the pill at 「--」 after Wi-Fi returns (25 s, and leaving and reopening a tool) until a
relaunch (2612041). `checkFeatureCredit … getCreditSystemFeatureListByFeature … JsonSyntaxException` is logged at every Reel Creator
preview open and Generate (2612041, 2612101) and stops nothing by itself: every template family generates after it on
2612101 (on 2612041 CreativeReel's 「An error has occurred」, DRA262612P0080, was a build defect, KP-189). Do not
relaunch for that line.
After an offline launch and an online relaunch, the first My Credits popup read 「-- free credits are available daily.
Remember to check back tomorrow!」 even with 184 credits shown. Check the daily allowance separately from the balance.
On 2612161 (Stage, 17:03–17:40) refreshMemberToken / getMemberAuthServerKey 「Unsuccessful response」 then
`checkCreditRemain:REMAIN_EXPIRED` lasted ~37 min: pills 「--」 and Text to Image's 「Generate image ~ 3」 did nothing at all
(no dialog, toast or charge); two relaunches did not clear it, one 37 min later did. Relaunch and read `totalRemain`
before judging a dead Generate; the silent Generate itself is a finding (O-13).


## KP-070 Credit Details drops the current month after local midnight
- kind: quirk · platform: android · use: run, ebug · tags: credits, ledger, date
- source: Video Enhance Android run 2026-11-18-r2-full O-25, O-31; Video Enhance Android run 2026-11-24-r3-full O-17; Video Enhance Android run 2026-11-26-r4-full O-25; Video Enhance Android run 2026-12-01-r5-full O-17 · verified: 16.9.0 build 2611301 (2026-12-02)

Between local midnight (UTC+8) and the server's UTC date change, Mine › Credits › Details opened on the previous
month's group with no current-month group, also after a relaunch, while logcat `getCreditHistory` listed the new
charges; before midnight they showed. Read ledger rows in daytime or from logcat; recheck across a month boundary
before filing.

## KP-071 Buying credits is followed by an offer and a backup dialog
- kind: fact · platform: android · use: analysis, run · tags: credits, buy-more, dialog
- source: Video Enhance Android run 2026-11-18-r2-full O-12; Video Enhance Android run 2026-11-24-r3-full O-5; Video Enhance Android run 2026-11-26-r4-full O-12; AIGC Watermark Android run 2026-12-01-r5-full O-20 (inbox I-048); Reel Creator Opus Android run 2026-12-04-r1-full R1-c (TC-055); Reel Creator Opus Android run 2026-12-09-r2-full R2-c – R2-f (nine 50-credit packs: a 200-credit offer, no backup dialog); Reel Creator AI Transition Android run 2026-12-11-r2-full TC-060, TC-091 (inbox I-194); Reel Creator AI Transition Android run 2026-12-15-r5-full TC-060 (offer, no backup dialog); Reel Creator AI Transition Android run 2026-12-16-r7-full TC-060 (50 pack: 100-credit offer, no backup dialog); Reel Creator Opus Android run 2026-12-16-r4-full O-22, TC-065 (50 pack: 1000-credit offer, no backup dialog); Reel Creator Opus Android run 2026-12-15-r4-full R4-f TC-065 (inbox I-290) · verified: 17.0.0 build 2612151 (2026-12-16)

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

## KP-091 Credit prices seen on Android (Free, Stage)
- kind: fact · platform: android · use: analysis, run · tags: credits, price
- source: AIGC Watermark Android run 2026-11-17-r1-full O-2..O-25 (charges matched pill and log); AIGC Watermark Android run 2026-11-23-r2-changed O-9, O-14 · verified: 16.9.0 build 2611193 (2026-11-23)

Text to Image 3, AI Art 6, Text to Speech 2, Talking Avatar 10, AI Music Generator 5 a song; Image to Video Veo 3.1
4 s 32, Vidu Q2 15, Kling O3 25, Pixverse V6 20, Wan 2.7 40; Text to Video Kling O3 30, Veo 3.1 4 s Fast 28, Wan 2.7
720p 25; AI Anime Video Vivid 10 s 40; Video Edit by Chat Gemini Omni Flash 1.1 72, Kling O3 45; Character Motion Swap
Wan 2.2 Animate 39, Kling Motion Control 60; Cinematic Reel 70. AI Cartoon and AI Sketch charged nothing although the
feature list prices them at 1. On 2611193: Text to Video Veo 3.1 4 s Fast 28, Kling O3 5 s 1080p 30, Wan 2.7 5 s 1080p 40;
Video Edit by Chat Gemini Omni Flash 1.1 8 a second (40 for 5 s), Kling O3 5 a second (25); Motion Swap Wan 2.2
Animate 3 a second (39), Kling Motion Control 6 a second (60); Cinematic Reel Horror Movie 70, Micro Cinema / Handheld
Camera / One-Take Shot / Time Lapse 48, Fast Cut 72; Pro Seedance 2.0 5 s 40 (I2V Standard, T2V Fast 720p); I2V Gemini
Omni Flash 1.1 5 s 25. Prices are server-set: recheck on each build (Image / Text to Video on 2611251: KP-135).

## KP-092 Reading the balance from the Android log
- kind: howto · platform: android · use: run · tags: credits, logs
- source: AIGC Watermark Android run 2026-11-17-r1-full O-1, O-7, O-18, O-25; AIGC Watermark Android run 2026-11-23-r2-changed · verified: 16.9.0 build 2611231 (2026-11-25)

CreditSystemManager logs `totalRemain=<n>` after each launch and each charge; it matched the credit pill every time,
so a charge can be checked by clock time in logcat without opening Mine › Credits.

## KP-095 The credit-history log line names each charge's model
- kind: howto · platform: android · use: run, ebug · tags: credits, logs, models, cinematic-reel
- source: AIGC Watermark Android run 2026-11-23-r2-changed O-7, O-9, O-14 · verified: 16.9.0 build 2611193 (2026-11-23)

The ledger's log line (`getCreditHistory … actionId=…`) names each charge's provider and model (e.g.
AICinematicShorts genvideo_1_sec_kling_o3pro_enable_1080p, bytedance seedance2.0fast). It is the only place Cinematic
Reel's model shows.

## KP-135 Video generation prices on 2611251
- kind: fact · platform: android · use: analysis, run · tags: credits, price, image-to-video, text-to-video, video-edit-by-chat
- source: Recent Task Model Info Android run 2026-11-26-r1-full (inbox I-024, I-027); AIGC Watermark Android run 2026-11-26-e1-entries O-3 (inbox I-009); AIGC Watermark Android run 2026-12-01-r5-full O-14 (Text to Video, inbox I-044) · verified: 16.9.0 build 2611251 (2026-11-26); Text to Video 2611301 (2026-12-02)
- status: superseded by KP-284

Image to Video 5 s: Kling 4.0 70, Kling O3 25, Pixverse V6 20, Wan 3.0 50, Gemini Omni Flash 1.1 25, Happy Horse 1.1
40, Seedance 2.5 150, Seedance 2.0 40, Veo 3.1 32, Vidu Q2 15, Wan 2.7 40; templates 15 or 25. Text to Video 9:16 5 s
1080p: Kling 4.0 70, Wan 3.0 50, Seedance 2.5 150, Seedance 2.0 40, Gemini Omni Flash 25, Happy Horse 1.1 40, Wan 2.7
40, Veo 3.1 28, Kling O3 30. Video Edit by Chat Seedance 2.5 14 a second, Kling O3 5. Others as KP-091.

## KP-162 Stage ran a Black Friday Not Enough Credit dialog on 2026-11-26
- kind: fact · platform: android · use: run, analysis · tags: credits, campaign, server, date · authority: observed
- source: Christmas & New Year Sales Android run 2026-11-26-r3-lowbalance O-3 (inbox I-031; scope: seen from Image to Video, the dialog is the app's credit gate) · verified: 16.9.0 build 2611251 (2026-11-26)

On the real date 2026-11-26 Stage showed no Christmas or New Year theme, and Generate with too few credits opened a
Black Friday dialog (purple card, 「Black Friday」 「SALE」, 「More Credits Needed!」, 「Grab Discount Now!」, ⓧ closes it
with no charge). So a real-date run on Stage is not a "regular" baseline while another campaign is live. The dialog is
not in the accessibility tree: read its texts from the screenshot. Version-bound; check the date's campaign first.

## KP-168 Prices on 2611301 (Pro, Stage)
- kind: fact · platform: android · use: analysis, run · tags: credits, price
- source: AIGC Watermark Android run 2026-12-01-r5-full O-14, O-18, O-21, O-22, O-26 (inbox I-044, I-047, I-048, I-049, I-051) · verified: 16.9.0 build 2611301 (2026-12-02)

As KP-091 / KP-135: Text to Video Kling O3 5 s 1080p 30, Veo 3.1 4 s Fast 28, Seedance 2.0 5 s Fast 720p 40, Wan 2.7
5 s 40 / 10 s 80 / 15 s 120 / 720p 25; Cinematic Reel 70 / 72 / 48; AI Anime Video 40; Text to Image 3; TTS 2. New
readings: Image to Video Vidu Q2 5 s 15 / 8 s 24 / Pro 25, Seedance 2.5 150; Video Edit by Chat PixVerse V6 3 a second;
Text to Image 2K 6; AI Art per style (6, Figure 2), as on the Launcher. AI Cartoon, AI Sketch, AI Voice Changer: free.
Image and Text to Video on 2612161: KP-284.

## KP-173 The balance can change with no action of the run
- kind: quirk · platform: android · use: run, ebug · tags: credits, giveaway, logs
- source: AIGC Watermark Android run 2026-12-01-r5-full O-28, O-29, O-33 (inbox I-052); Reel Creator Opus Android run 2026-12-04-r1-full R1-a, R1-c (156 → 87 → 39 with no charge by the run); Reel Creator AI Transition Android run 2026-12-04-r1-full O-10b (300 → 275, 「Image To Video -25」, inbox I-066), Reel Creator AI Transition Android run 2026-12-14-r4-full O-2; Reel Creator AI Transition Android run 2026-12-15-recheck-tc058 O-3 (「Credit Pack (100 credits) +100」 and 「Cinematic Reel Creator -72」 from another device, 10:55 – 10:56); Reel Creator AI Transition Android run 2026-12-15-r5-full O-2 (65 → 11 with no Generate); Reel Creator AI Transition Android run 2026-12-16-r7-full O-3, O-4, O-7 (monthly bonus +100, 「AI Transition -72」 and loyalty bonus +30, none from this phone); Reel Creator AI Transition Android run 2026-12-16-r8-full O-1, O-4, O-8 · verified: 17.0.0 build 2612101 (2026-12-16)

A 40-credit `category=give_away, eventId=giveaway_monthly` bucket appeared (07:42) and vanished 11 min later with 35
unspent; another +30 came with no matching action. The account is shared and Stage sweeps run (KP-174): match charges
by time and `actionId`, never by balance difference (KP-008).

## KP-174 Refunds can come from a server sweep hours later
- kind: fact · platform: android · use: run, ebug · tags: credits, refund, ledger, logs
- source: AIGC Watermark Android run 2026-12-01-r5-full O-8, O-19, O-22 and its logs (ledger read at the wrap-up 2026-12-02) · verified: 16.9.0 build 2611301 (2026-12-02)

A Character Motion Swap upload failure's 39 came back as `returned +39` ~3 h after the charge, and an abandoned AI Anime
Video task's 40 as `returned +40` ~3 h later, while tool failures are usually returned within 15 s. A refund lands in
the bonus bucket it came from: 35 of that 40 then expired with the test subscription's bonus (`category=refund,
categoryWording=Expired`). Wait for the sweep before filing a missing refund (KP-007); AI Storytelling's charges were not
returned even after 8 h (KP-175).

## KP-189 Reel Creator's three template families bill as three features
- kind: fact · platform: android · use: analysis, run, ebug · tags: reel-creator, credits, price, ledger, models, stage
- source: Reel Creator AI Transition Android run 2026-12-04-r1-full O-8, O-9, O-10, TC-052, TC-088, TC-091 (inbox I-063); Reel Creator Opus KF-005; Reel Creator Opus Android run 2026-12-09-r2-full R2-c – R2-f (inbox I-129, I-135); Reel Creator Opus Android run 2026-12-10-r3-full R3-c – R3-e; Reel Creator AI Transition Android run 2026-12-11-r2-full O-5, TC-052, TC-054, TC-080, TC-084 – TC-094 (inbox I-191, I-193; corrected: CreativeReel generates on 2612101); Reel Creator AI Transition Android run 2026-12-14-r3-full TC-084 – TC-094 (Travel Recap from every editor entry 「AI Transition -90」, genvideo_1_sec_bytedance_seedance2.5std_enable_720p; inbox I-224); Reel Creator AI Transition Android run 2026-12-15-recheck-tc058 TC-058, O-3 (Memory Quest generated three times on Free, ledger 「Creative Reel -70」; inbox I-243); Reel Creator AI Transition Android 2026-12-15-r6-full O-4, TC-080, TC-083–084 (I-258); Reel Creator AI Transition Android run 2026-12-16-r7-full O-2, TC-038, TC-045, TC-049, TC-052, TC-084 (inbox I-261); Reel Creator Opus Android run 2026-12-16-r4-full O-7, O-14, TC-055, TC-057 (Paper Play); Reel Creator Opus Android run 2026-12-15-r4-full TC-057, TC-064, O-7, O-14 (inbox I-291); AIGC Watermark Android run 2026-12-18-r6-full R6-d, R6-j, TC-107, TC-111, TC-112, TC-196, TC-198, TC-204, TC-210 (getCreditHistory; inbox I-346, I-357) · verified: 17.0.0 build 2612161 (2026-12-18)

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


## KP-263 Buy More's Christmas Special packs (Pro, Stage, 2026-12-14)
- kind: fact · platform: android · use: analysis, run · tags: credits, price, purchase, pro, christmas
- source: Reel Creator AI Transition Android run 2026-12-14-r3-full TC-084 purchase and ledger (inbox I-224) · verified: 17.0.0 build 2612101 (2026-12-14)

Pro › Credits › Buy More shows a Christmas Special page: 50 / 100 / 200 / 500 / 1000 / 2000 credits at TWD 170 / 300 /
540 / 1190 / 2010 / 3350 (Pro half price) and an Annual Auto Pass 1000+1000 at 2490. After a pack the Play sheet offers
a 100-credit add-on (decline with 暫時不要, KP-071). Seasonal values: read them again per run.

## KP-284 Image and Text to Video prices on 2612161 (Pro, Stage)
- kind: fact · platform: android · use: analysis, run · tags: credits, price, image-to-video, text-to-video, video-edit-by-chat
- source: AIGC Watermark Android run 2026-12-18-r6-full O-3, O-6, O-9, O-10, TC-092, TC-101, TC-186, TC-228 (inbox I-342, I-350) · verified: 17.0.0 build 2612161 (2026-12-18)

Image to Video 5 s: Kling 4.0 30 (now with a Video Quality Standard / Pro row; 70 up to 2611301), Kling O3 25 (Pro 30,
10 s 50, 15 s 75, sound Off 20), Pixverse V6 20, HappyWan 30, HappyWan Prime 40, Wan 3.0 50, Gemini Omni Flash 1.2 25,
Happy Horse 1.1 40, Seedance 2.5 45 (was 150), Seedance 2.0 Standard 40, Veo 3.1 Standard 4 s 32, Vidu Q2 15 (Pro 25,
8 s 24), Wan 2.7 40. Text to Video: Kling 4.0 70, Wan 3.0 50, Seedance 2.5 Standard 720p 45, Seedance 2.0 9:16 5 s Fast
720p 40, Gemini Omni Flash 25, Happy Horse 1.1 40, Wan 2.7 9:16 5 s 1080p 40, Veo 3.1 16:9 4 s Fast 28, Kling O3 9:16 5 s
1080p 30; HappyWan and HappyWan Prime show 「Generate」 with no price. Video Edit by Chat Gemini Omni Flash 1.1 8 a
second; its other models not reread (KP-135, KP-168). Server values: read them again per build.
