# Server and tier

## KP-004 Switching the tier on iOS
- kind: howto · platform: ios · use: analysis, run · tags: tier, pink
- source: analysis.md verdict rule 5 (spec agent v1 rules, 2026-10-19); exploration KB ai-mini-drama.md (2026-10-08: default and reset); AIGC Watermark iOS run 2026-12-09-r2-full R2-a (inbox I-069) · verified: 16.8.6 build 190051 (2026-12-09)

Launcher › Pink › ☰ › `[0] IAP` › 「status」: Follow account / Free / Pro / Pro+; it defaults to 「System (lock button
in debug mode)」 and returns to it on relaunch unless set again. Verify the tier in Mine and restore the
previous value after the tier group. No purchase or extra account is needed.
On the QA iPhone 17 Air (16.8.6) each tier change took 5–6 min and opening `[0] IAP` over 3 min; plan tier
groups to need few switches.

## KP-005 Stage or Production on Android
- kind: howto · platform: android · use: run · tags: server
- source: run-android.md › Server (user, 2026-10-28); AIGC Watermark Android run 2026-11-17-r1-full (Stage, yellow bar); AIGC Watermark Android run 2026-12-18-r6-full O-1, TC-001 (inbox I-326, I-341) · verified: 17.0.0 build 2612161 (2026-12-18)

An empty `testserver.config` in `/sdcard/cyberlink/PDR/` means Stage at the next launch; absent means Production
(`/sdcard/cyberlink/tester.config` holds the SR code and is not the switch). Put it in place before the first launch
of a fresh install: a first launch on Production creates the credit ID there and Stage then rejects signed-out turns
(`403 "Fail to verify uuid"`); `adb shell pm clear <package>` makes a new ID. On Stage the Launcher's top bar is
yellow, on Production dark (16.9.0); on 17.0.0 (2612161) Stage is a 「STAGE」 pill at the top right of the Home banner,
beside the bell (`[AID]Stage_Server`), not a yellow bar.

## KP-006 Android tiers and chat limits
- kind: fact · platform: android · use: analysis, run · tags: tier, quota, billing
- source: analysis.md verdict rule 10 (team, 2026-10-19) · verified: 16.9.0 build 2611231 (2026-11-24; chat limits not checked)

Android sells Pro, not Pro+, through Google Play billing; the tier comes from the signed-in account. Daily chat limits
are server-configured: Free 10, Pro 100.

## KP-068 A Play test subscription ends within hours
- kind: quirk · platform: android · use: run · tags: tier, billing, subscription
- source: Video Enhance Android run 2026-11-10-r1-full O-30; Video Enhance Android run 2026-11-18-r2-full O-17, O-23, O-26, O-28; AIGC Watermark Android run 2026-11-23-r2-changed (Pro from 14:22, still Pro at 15:14); AIGC Watermark Android run 2026-11-23-r3-full O-7 (bought 14:22, lapsed 17:58; no bonus clawback in the credits by 18:12); Christmas & New Year Sales Android run 2026-11-23-r1r-recheck O-11 (annualsubscription_christmas_2611 renewing every 30 min, 2611201); Video Enhance Android run 2026-11-24-r3-full O-3, O-12, O-17; AIGC Watermark Android run 2026-11-26-e1-entries O-13 (inbox I-010, I-017); Video Enhance Android run 2026-11-26-r4-full O-7, O-17, O-19, O-25; contradicted by Christmas & New Year Sales Android run 2026-11-26-r3-lowbalance O-2 (inbox I-031); AIGC Watermark Android run 2026-12-01-r5-full O-11, O-20, O-23, O-33 (bought 00:38, lapsed by 04:16; 04:19, lapsed by 08:30; FCM 「VIP benefits have ended」 at 04:10 while the Pro tab still read Pro; inbox I-048, I-049); Reel Creator AI Transition Android run 2026-12-04-r1-full O-7, O-9 (PDRA on the Samsung A55: `monthly_sub_usd6.99_202209` bought 09:43, lapsed again by R1-d; inbox I-066); Reel Creator Opus Android run 2026-12-07-recheck-questions O-1 (PDRA read 「Free」 on Mine at 16:09, Pro in R1 on 2026-12-04; inbox I-067); Reel Creator AI Transition Android run 2026-12-11-r2-full O-7 (PDRA Pro at 13:59, Free at 14:01 on 2026-12-11; inbox I-194); Reel Creator AI Transition Android run 2026-12-14-r3-full O-2 (PDRA Free at the R3-a start, 626 credits); Reel Creator AI Transition Android run 2026-12-15-recheck-tc058 (PDRA on the A55 Free on Mine at 09:44 on 2026-12-15, Pro at the end of R4 the evening before; inbox I-243); AIGC Watermark Android run 2026-12-18-r6-full O-17 (after the lapse, re-signing in took the 23 left of the Pro monthly bonus: 277 → 254; inbox I-368); AIGC Watermark Android run 2026-12-18-r7-full O-15, O-20 (SM-A5560: bought 21:03, lapsed by 02:51; re-bought 02:52, lapsed ~06:23; inbox I-377); AIGC Watermark Android run 2026-12-21-r8-full O-5, O-10 (SM-A5560: bought 17:48, lapsed by 21:20; re-bought 21:21, lapsed ~00:52) · verified: 17.0.0 build 2612161 (2026-12-22)
- status: disputed: annualsubscription_newyear_2611 bought 2026-11-25 13:02 (phone time) on acda.test9 was still Pro ~25 h later (Mine 「Pro」 after relaunch, `updateSubscribingStatus: true` every launch, build 2611251); the phone date had been moved forward meanwhile, so either this SKU keeps renewing or the date shift keeps it alive. Until settled, check the tier at each segment start rather than assume a lapse

A Play test subscription renews every 30 minutes (the test sheet reads 「NT$1,190.00/30 min」 and 「This is a test
subscription. It will recur according to this schedule.」) and ends after a few renewals: on the shared test account
(`yearly_sub_usd34.99_yfree_202307`) each purchase lasted about 3.5–5.5 h (3 h 28 min the shortest, 2611231). On 2611251 the paywall is a server-set
「BLACK FRIDAY SALE」 page (「Special Offer」 NT$1080/Year preselected, 「Continue」; 「Continue with Monthly Plan」 when
Monthly is ticked) selling `annualsubscription_bf_2610` (「NT$1,080.00/30 min」): two purchases lapsed after 3 h 35 min
and 3 h 34 min, the second with no clawback row seen. At the
lapse the ledger takes back the unused monthly bonus (「Monthly Credit Bonus (for Pro Subscribers) −N」; on 2611231 a
row 「Expired」 −100 after a 「Returned」 +20) and logcat logs `updateSubscribingStatus: false`, but
Mine and the panel keep acting Pro until the next launch shows 「Free」 「Claim offer」. Run Pro rows early, check the
tier at each segment start, and re-buy on the Play test sheet (「Test card, always approves」, no password), tapping its Subscribe button by bounds:
a label match hits the sheet's terms link (opens payments.google.com in Chrome; Back). A sheet left open for hours fails (billing responseCode 6, 「Error / Server error」), so open a fresh one.
AIGC Watermark's runs saw the same: 17:08 → ended by 22:37 (R1), 14:22 → 17:58 (R3, no clawback seen by 18:12).
On 2611251 Mine › 「Claim offer」 › 「Get 7-Day Free Trial」 opened a test sheet with 「3-minute free trial」, then
「NT$1,080.00/30 min」: the first Subscribe tap only expanded the sheet, the second subscribed, adding +35 credits at once
(`giveaway_free_trial`, the paywall's 「Receive 35 credits during free trial」; compare KP-049).
On 2611301 (real date) `annualsubscription_bf_2610` purchases lapsed (`updateSubscribingStatus: false`) 3 h 31 min
(20:07 → 23:38) and 3 h 39 min (23:48 → 03:27) after purchase; at a lapse the 100-credit Pro bucket left the balance with no ledger-visible charge, and
one re-buy added +150 before the +100 bonus; the app then opened on the BLACK FRIDAY page, Free.
On 2612161 (SM-A5560) the yearly test plan lapsed twice in one overnight run (~6 h and ~3.5 h), with the push 「Oh no ..
Your VIP benefits have ended」; until a relaunch Mine still read Pro while tool content (AI Style Transfer styles) already
showed Pro badges. Re-bought from Mine › 「Claim Holiday Deal」 › /Year › Continue on the test sheet (+100 monthly each time).

## KP-093 Sign-in after `pm clear` on Stage
- kind: quirk · platform: android · use: run, ebug · tags: server, sign-in, credits, reset
- source: AIGC Watermark Android run 2026-11-17-r1-full O-27, O-29; Christmas & New Year Sales Android run 2026-11-23-r1-christmas O-9; corrected by AIGC Watermark Android run 2026-11-23-r3-full O-11; inbox I-004 (Video Enhance Android Q1 run 2026-11-26-q1-questions O-1); Video Enhance Android run 2026-11-26-r4-full O-27; Reel Creator AI Transition Android run 2026-12-16-r8-full O-2; AIGC Watermark Android run 2026-12-21-r8-full O-16 (signed in with no password, bindMemberSuccess 0, +30; inbox I-389) · verified: 17.0.0 build 2612161 (2026-12-22)

On 2611161 (R1), after `adb shell pm clear` on Stage (testserver.config kept), the app showed 「Account Not Found」
(only 「Switch Account」) and stayed signed out; logcat: `bindMember … 403 {"detail":"invalid device identity"}`.
On 2611193 (SM-A5360, R3) the same reset signed in: Google via Chrome (no password) › 「Account Sign In」 › 「Got it」,
`bindMemberSuccess: 0`, +30 loyalty bonus (KP-072); 2611251 the same. Once (2611231) the app's Sign In page showed
「No Internet Connection / Tap to Retry」 after Chrome's 「You Are All Set!」 while online: Tap to Retry, then Google again,
signed in. On 2611201 (Christmas & New Year Sales R1 O-9) it stayed signed
out again, this time with no message at all (Mine still 「User Sign in」). Still run signed-in rows before a `pm clear` and check the log.
On 2612101, 「Account Not Found」 cleared after 「Switch Account」 and selecting the same Google account again.


## KP-137 Screens after `pm clear` on a Play account holding Pro
- kind: fact · platform: android · use: run · tags: reset, first-launch, sign-in, tier
- source: inbox I-004 (Video Enhance Android Q1 run 2026-11-26-q1-questions O-1, 2611231); Video Enhance Android run 2026-11-26-r4-full O-5, O-27; AIGC Watermark Android run 2026-12-01-r5-full O-34 (inbox I-053); Reel Creator Opus Android run 2026-12-09-r2-full R2-a, R2-b TC-040 (inbox I-120); Reel Creator Opus Android run 2026-12-10-r3-full R3-a, R3-b TC-040; Reel Creator AI Transition Android run 2026-12-11-r2-full R2-a resets, TC-126; AIGC Watermark Android run 2026-12-18-r6-full O-17, TC-008 (inbox I-368) · verified: 17.0.0 build 2612161 (2026-12-18)

After `pm clear` (testserver.config kept) the app shows 「Welcome to PowerDirector」 (Terms / Privacy, box pre-ticked,
「Get Started」), the notification permission, then the Pro offer (the paywall, 「Close」, or the 「Use credits to enjoy
AI features」 dialog when Play holds Pro, KP-072); sign-in adds 「Account Sign In」 (「Got it」, KP-093). A tool entry then
asks 「File access permission is required」 (Next, music and photos/videos). No AI or cloud consent is asked. On 2611301 the first relaunch also showed an 「AI Mini Drama」 promo (Back closes it).
On 2612041 a `pm clear` leaves every media permission denied: the first 「Use」 opens Add Media behind 「File access
permission is required」, which system Back does not close, then the system prompts (music and audio, then photos and
videos). Grant them (that flow, or `phone-settings.ts permissions grant-all`) before other Add Media rows. Editor
projects are gone too (KP-198).
On 2612161 (Free, Play Pro lapsed, Christmas window) the first screen after 「Get Started」 was the 「Christmas Special」
subscription offer (close X); the next launch showed 「New AI Models for Image to Video」 (`cancel_button`), then the offer
again.

## KP-158 Changing the Play store country with Play Billing Lab
- kind: howto · platform: android · use: run · tags: billing, country, pricing, play-billing-lab
- source: Christmas & New Year Sales Android run 2026-11-23-r1r-recheck O-4 (scope: seen on this feature; the tool is product-wide) · verified: 16.9.0 build 2611231 (2026-11-25)

Play Billing Lab (signed in as the test account, terms accepted with 「Continue as …」) sets the country the Play
sheet and the app's fetched prices use; relaunch the app to get the new prices. It asks 「Continue as …」 again after
each relaunch, and a configuration lasts 2 hours (「Active until …」). The country suggestions are not in the
accessibility tree: tap the suggestion by position (first ≈ y 662, second ≈ y 788 on the SM-A516B).
Restore the run's usual country (Taiwan) when done.

## KP-159 Reading the Play sheet's SKU
- kind: howto · platform: android · use: run, ebug · tags: billing, sku, logs
- source: Christmas & New Year Sales Android run 2026-11-23-r1r-recheck O-5 (scope: seen on this feature; product-wide billing) · verified: 16.9.0 build 2611231 (2026-11-25)

The app's logcat does not name the SKU it bills (only `launchBillingFlow: BillingResponse 0`). While the Google Play
sheet is open, `adb shell dumpsys activity activities | grep -o "iabData:[^ ]*"` prints `iabData:subs:<package>:<sku>`;
use it for every SKU check.

## KP-161 Stage AI tools fail with the phone date after 2026-12-04
- kind: quirk · platform: android · use: run, ebug · tags: server, date, certificate, credits, i2v · authority: observed
- source: Christmas & New Year Sales Android run 2026-11-26-r3-lowbalance O-1, O-4 (inbox I-036; scope: seen in Image to Video, product-wide because the server certificate is); Christmas & New Year Sales Android run R4 2026-11-26 O-1, O-4 (inbox I-032) · verified: 16.9.0 build 2611251 (2026-11-26)

A server certificate the app uses expires 2026-12-04 07:59:59 +08:00. With the phone date moved past it, Image to
Video › Custom loads no model (empty Model row, no Quality or Duration options, 「Generate」 disabled with no price) and
logcat (tag GW) logs `SSLHandshakeException … CertificateExpiredException`: a test-setup limit, not an app defect.
Workaround for rows that need Generate (Not Enough Credit): load the tool on the real date, change the phone date
(KF-003 for the sale), return with `activate` without relaunching, then tap Generate; the dialog follows the new date's
campaign. Any relaunch on a shifted date brings the error back. Lasts until the certificate is renewed. Switching the
per-app language there (`device-android.ts locale <tag>`) redraws the page in place, keeping model, photo, prompt and
price, so one load serves every language (about 12 s each).
