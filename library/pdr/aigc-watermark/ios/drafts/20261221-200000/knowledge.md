# Domain knowledge for pdr/aigc-watermark (ios), for analysis

## rule

### KF-007 CLC2PA signs CyberLink only and replaces the provider's manifest (authority team)
Since CLC2PA 1.0.1012 the app signs every saved AI result with CyberLink's manifest alone: one `c2pa.created` action
with `digitalSourceType`, no ingredient and no provenance chain; a manifest the provider's file already carries
(Google, Kling, BytePlus…) is replaced. This holds for effects the sheet marks 無簽章 too, and 「Remove AIGC
Watermark」 does not change it (the switch is UI only). On 2611193 Text to Image and AI Art saved On still kept Google's
manifest; 2611301 re-signs them too (KF-001). A save that keeps a provider's manifest is a finding. On iOS AI Music
songs keep Google's manifest by design (KF-023, KF-027). Supersedes the reading in KF-001 that the sheet decides whether a save is signed.

### KP-007 A failed generation refunds its credits (authority team)
A failed item costs nothing net; a partial failure costs only the items that succeeded. A missing or wrong refund is
a defect with its own eBug, even when the failure itself is already filed. A refund can arrive hours late (KP-174): read the ledger again before filing a missing one.

### KP-013 Launcher View more destinations (ios, authority observed, unverified)
What's Trending 「View more」 opens Template › For You; AI-Powered Creation 「View more」 opens the AI Magic tab (as the
Design says). Meme Dance Creator 「View more」 also opens the unfiltered Template › For You, which no spec settles
(ISS-LAU-04, a PM question). Recent Projects 「View more」 opens the Project tab, even when it is empty.

### KP-014 Hero banner changes per launch, not by timer (ios, authority observed, unverified)
The hero banner does not auto-rotate and has no page dots; Design 8/E F04 rotates it by app launch count (1st launch
1st banner, 2nd launch 2nd…). Seen static on warm resume; rotation over cold launches is not yet verified.

### KP-019 Repeated taps open one page (ios, authority observed, unverified)
A fast double tap on 「New Project」 opens one Add Media, and a rapid triple tap on a Mine row pushes exactly one page.
A doubled page or duplicated stack after fast taps is a defect.

### KP-025 Bell badge clears on entry (ios, authority observed, unverified)
The bell carries a red dot that clears as soon as the Notification page opens, even if no entry is expanded. The list
has no per-entry unread mark and no 「mark all read」 (ISS-LAU-09, ISS-MP-16). The 2026-09-04 note of "no badge" is
superseded by the 2026-09-16 recheck.

### KP-035 Sign In validation (ios, authority observed, unverified)
User Sign in › Sign In (Email/Password, Sign Up, Forgot Password, Google / Facebook / Apple): an empty submit shows
「Please enter your Email.」 and 「Please enter your password.」, a bad address 「Please enter a valid email address.」;
fields and errors are cleared on re-entry.

### KP-040 Pro content applies without a gate (ios, authority observed, unverified)
On Free, Pro-marked content (e.g. Effects › Mosaic & Blur › Add Mosaic) applies and stays editable; the only signals
are a dismissible corner badge 「Pro Only / Upgrade Now」 and the 「PowerDirector」 watermark on the preview. The
badge opens the paywall on the Pro+ tab, Yearly (MX-03-03, DRI261893-0036).

### KP-044 Purchase returns to the interrupted screen (ios, authority observed, unverified)
After 「You're all set / Your purchase was successful.」 the app returns to the exact screen it left, edits and
selection kept, with the Pro Only badge and the watermark gone, no restart. Backing out of the paywall (cancel or
failure) also keeps the edit state. Treat both as no-regression baselines.

### KP-045 An owned tier hides its tab (ios, authority observed, unverified)
With Pro owned, the paywall drops the 「Pro | Pro+」 tab bar, shows one 「PowerDirector Pro+」 title and the CTA
reads 「Upgrade」, from every entry. The trial is per Apple ID: once used, both tabs offer 「Continue」 and no trial.

### KP-051 Leaving the editor saves silently (ios, authority observed, unverified)
Leaving with ⌂ saves the project without a prompt; it reopens from the Project tab (ratio, duration, size shown) with
every edit, filters included. A demo project from Mine › Demo Videos is the exception (KP-033).

### KP-056 Task list states (ios, authority observed, unverified)
In a tool's task list a finished item still downloading shows a placeholder, 「Downloading.」 and a progress bar and
no 「View」; once downloaded it shows its thumbnail and 「View」 (CineStory F15/F16). The list settles by itself.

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

### KF-011 AI Music Generator gets no AIGC dialog and no spoken AI clip
The 「AIGC Watermark」 dialog at the music 「Generate for ◆ N」 and the spoken AI clip in songs will not be made:
「這個的討論結果是不做，需要請PM更新一下spec.」 Do not expect or file them while the spec still states them (PM to update
it). So whether music shares the export 「Don't show again」 (Q-8) cannot be observed.

### KF-026 iOS 16.8.6 should have no switch for the AIGC watermark (ios)
For 16.8.6 (roadmap 「Add AIGC (C2PA) for GenAI features」) there should be no UI to switch the AIGC watermark: the
「Remove AIGC Watermark」 row in Menu › Settings on 190051 (KF-016) is a bug (Remus: 「不應該有UI可以切換，那是bug」).
Whether the AI label on saves is also out of 16.8.6 was not said. iOS only.

### KF-027 iOS AI Music songs are not signed by the app, by design (ios)
DRI261900P0004 (R2 ISS-AWA-35: songs carry Google's manifest, not CyberLink's) is NAB: a song downloaded from AI Music
Generator is by design not signed by the app; it goes through the app's C2PA signing only when put on the timeline and
exported as a video (KF-022). A song keeping Google's manifest (KF-023) is expected on iOS, not a finding; TC-117,
TC-118, TC-310, TC-316 and TC-322, which expect a CyberLink manifest on the song, change at the next draft.

### KF-030 iOS ships C2PA metadata only; the AI label is gated off (ios)
16.8.6 ships C2PA metadata only and the AI label comes in a later version: the build gates it off
(`AIGCWatermarkSetting.isBadgeEnabled = false`), so 16.9.0 saves and exports carry no visible label and a missing label
is not a bug; the visible-watermark rows are Blocked (REQ-024, REQ-034). KF-026 (no switch UI) agrees. iOS only.

### KP-063 Credit packs priced in USD in the app, local currency on the store sheet (ios)
The app lists credit packs in USD while the App Store sheet shows NT$. Ruled Not A Bug: no row asserts matching
currencies and a run finding of it is not filed.

### KP-151 Right-to-left languages are not supported: the layout follows the normal format
PowerDirector does not support right-to-left layout. In Arabic, Persian and Hebrew every screen keeps the English
(left-to-right) order: tabs, lists, tiles, cards (thumbnail left, 「View」 right), the bottom tab bar, close X,
chevrons, switches and dialog buttons; only the text inside a label runs right to left and the system bars mirror.
That is the expected result: an unmirrored layout is never a fail, doubt, question or eBug. Translation, truncation
and overlap are still checked in these languages as in any other.

### KP-178 Filipino is not a supported PowerDirector language
PowerDirector does not support Filipino: the APK has no Filipino app strings (only 240 library strings under `tl`)
and `fil` is not in its localeConfig, and it is not in `product.json` › `mui`. The CMS may still serve Filipino
template names, descriptions and captions; a half-translated Filipino screen is never a finding or eBug, and Filipino
rows are dropped at the next draft (Cinematic Reel Recommendation TC-062 / TC-063).

### KP-282 Only Image to Video stopped writing results to Photos by itself (ios)
DRI261900P0005 (Image to Video results written to Photos with no Save tap) was fixed in 16.9.0.190146 for Image to Video
only (its in-app completion path skipped the setting). Text to Video, Character Motion Swap, Video Object Removal and
Cinematic Reel are not covered: stopping their automatic copy is a spec change for PM / QA per tool, in a separate
ticket (as on PDR-A). Gary Hsieh: results should reach Photos only on Save or Share. On 190163 they still do (KP-200).

## risk

### KP-016 Scrolling up does not collapse the Launcher as designed (ios, unverified)
ISS-LAU-01 (High): Design 8/E F04/F14/F23 collapse the banner and small shortcuts on scroll and show an expand CTA;
the build only pins the big shortcuts, the small-shortcut tiles slide under them cut in half and no expand CTA
exists. Vary scroll depth and scroll-back when testing anything on the Launcher.

### KP-017 Small-shortcut grid cannot be paged (ios, unverified)
ISS-LAU-12 (Medium): the page indicator shows two pages but no gesture reaches the second; the tiles themselves respond
and the What's Trending row scrolls. A tool only on page 2 can't be opened from Home: use AI Magic, and check the
page-2 tiles by hand.

### KP-026 Try Now back lands on Home (ios)
ISS-PDRI-N02 (Medium): 「Try Now」 into an in-app page, then ‹, lands on Home instead of the Notification list, losing
the open rows. Returning from Safari with 「◀ PowerDirector」 keeps them. The same back-stack gap shows on the AI result
page (KP-058); check back from every in-app deep link.

### KP-046 Cancel and failure look the same (ios, unverified)
ISS-IAP-01 (High): a deliberate cancel and a failed payment both show 「Subscription / Request Canceled」 with no
reason or retry, and OK closes the whole paywall. Waiting minutes at the payment prompt also ends there. Vary cancel,
failure and timeout; Restore Purchase's cancel shows the same dialog.

### KP-054 Project thumbnails and empty projects (ios)
The project list can show a broken-media placeholder (film icon and 「?」) for a valid project (ISS-PRJ-01). Unconfirmed:
a 0:00 project opened into an empty editor and then vanished from the list, as if 0-duration projects are cleaned up.
Check project lists after AI results and empty projects.

### KP-059 Banner View opens before the media is ready (ios, unverified)
ISS-ATC-01/02 (High): the banner's 「View」 is offered before the result has downloaded and opens a black result
(00:00/00:00, no loader); the same item from the task list after download plays fine. 「Add to Timeline」 there is a
silent no-op (ISS-ATC-03: the duration reading does not change). Vary: tap the banner's View at once.

## question

### KP-028 No Design for the notification centre
No Design sheet covers the notification centre. Open for PM/Design: what 「Try Now」 may open (external sites, a mark
or confirmation), per-entry unread state, multi-open accordions, refresh frequency and paging.

### KP-037 VIP or Pro+
The top tier is called 「VIP」 on the Mine card and in Design F13 but 「Pro+」 on the My Cloud storage badge, the
paywall and Design F14/F17 (which also draw the subscribed bottom tab as 「Pro+」; the build keeps 「Mine」). Whether
they are one tier is for PM (ISS-MP-25); don't file the mix as a defect meanwhile.

### KP-049 Trial credits and trial state (ios)
The paywall promises 「Receive 35 credits during free trial」 (Pro) and 150 (Pro+) but the ledger shows only the +50
monthly bonus (ISS-IAP-02); the sandbox Apple form shows no trial or renewal date. After subscribing Pro, Mine still
shows 「Try Pro+ 7 days for free」 and 「Claim offer」: the Design has no state for a Pro user in trial. PM rules,
on a production build with a fresh Apple ID.

### KP-061 Completion and error states the specs leave open
CineStory F17 says inform users 「when the task is done」 without saying server-done or downloaded. The banner button
is 「View」 in CineStory F02 and 「View Result」 in Video Object Removal F116 (the build says View). The F15 error
states 「Retry」 and 「View Details」 were never reached.
Android Reel Creator (17.0.0): the notice comes when the server finishes, before the download (KF-021).

## howto

### KP-004 Switching the tier on iOS (ios)
Launcher › Pink › ☰ › `[0] IAP` › 「status」: Follow account / Free / Pro / Pro+; it defaults to 「System (lock button
in debug mode)」 and returns to it on relaunch unless set again. Verify the tier in Mine and restore the
previous value after the tier group. No purchase or extra account is needed.
On the QA iPhone 17 Air (16.8.6) each tier change took 5–6 min and opening `[0] IAP` over 3 min; plan tier
groups to need few switches.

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

## quirk

### KP-027 Try Now may leave the app (ios, unverified)
Identical 「Try Now」 links open either an in-app page (a template) or Safari (a YouTube video) with no external-link
mark or warning (ISS-PDRI-N03). Only 2 of about 12 were sampled.

### KP-033 Demo Videos open a throw-away project (ios, unverified)
Tapping a Demo Videos card body opens that tool live on sample media (「Try Now」 is a separate target). Applying a
preset there costs 0 credits. Its ✕ lands in the full editor with the demo as a project; leaving with ⌂ returns to
Mine without a save prompt and the project is not kept in the Project tab (ISS-MP-12, ISS-MP-14).

### KP-034 My Cloud needs the corporate Wi-Fi (ios, unverified)
On 「17F_QA_Wifi_5G」 My Cloud shows 「Server is busy. Please try again later.」, may open and then eject back to Mine
after about 9 s, and shows the fallback 「0 KB of 1 GB used」. On 「CL-WiFi」 it loads every time (「Upload projects and
media to cloud.」, Project / Media tabs, 「0 KB of 100 GB used」). Recheck any cloud finding on CL-WiFi before writing it.

### KP-053 Editor edge cases seen (ios, unverified)
Split exactly on a clip boundary is a silent no-op (ISS-01). A text object near the end of the timeline extends the
project's duration (0:08 → 0:10) and deleting it reverts (ISS-06, intent unconfirmed). Undo reverts a transition to
the empty marker.

### KP-215 AI Music Generator's Vocal Gender ⓘ lies under 「Generate Song」 on iOS (ios)
With Vocal On and the form not scrolled, the fixed 「Generate Song」 button half covers the Vocal Gender ⓘ, so a tap on
the ⓘ starts a generation and takes credits: scroll the form up first. The description keyboard closes only when the
form is dragged downward (not by hidekb or a tap on the title).
That drag works only when the form can scroll: with Vocal Off the short form does not, so turn Vocal On, drag the
form down, then Vocal Off again (16.9.0).

### KP-278 iOS 16.9.0 refuses any text holding the word 「a」 (ios)
Text to Image shows the red 「Some of the text in the description may violate our terms…」 and greys out Generate for
any prompt with 「a」/「A」 (「A flower」 flagged; 「flower」, 「The flower」 not; its own placeholder starts with 「A」).
AI Storytelling (its default Video Topic too) and AI Text to Speech (after ~2 min, no cue) end in 「Try Different
Content / … use another photo or video …」, nothing charged. 16.8.6 took the same texts. Write run texts without 「a」.
Word list: `Library/Application Support/AISticker/unsafe_word_list_en-US.txt`.

## fact

### KF-016 The 「Remove AIGC Watermark」 row on iOS (ios)
Home › ☰ Menu › Settings has 「Remove AIGC Watermark」 on Free, Pro and Pro+ (`settingsAIGCWatermarkCell.UISwitch.settingSwitch`,
value 1 = On; ⓘ `…UIButton.infoButton` opens a sheet with 「Got it」 and no ✕). It turns On on Free with no paywall or
sign-in and stays as set across Menu re-entry, tier changes and a relaunch. Toggling it writes no log line.

### KF-017 The AI label on iOS saves (ios)
With the switch Off the label is a dark rounded square top-left whose side plus one margin on each side is 12% of the
short side (images: 64 px box, 16 px margin at 800 px; videos: 86 + 22 px at 1080, 102 + 26 at 1280, 115 + 29 at
1440). In videos it is on the frames at 0.0 and 1.9 s and gone at 2.1 s. On saves none.

### KF-018 The iOS editor preview never shows the AI label (ios)
AI content on the timeline (Text to Speech, AI Voice Changer, AI Anime Video, AI Style Transfer, an Image to Video
result via Full Editor) shows no label in the preview, switch Off or On; only the exported file carries it.

### KF-019 The export 「AIGC Watermark」 dialog on iOS and its 「Don't show again」 (ios)
With the switch Off, 「Export」 on a project holding AI content (a non-AI photo + an AI Music song too) shows the dialog
before the Produce sheet. Once 「Don't show again」 is ticked, Export opens the Produce sheet directly and the file
still has the label and the manifest. It was ticked on the QA iPhone on 2026-12-10 13:07; only an app-data reset clears
it (no reinstall there, and ⋯ › Reset user default is off-limits), so rows needing the dialog are Blocked on that phone.

### KF-020 Video Object Removal saves are labelled and signed on iOS (ios)
Video Object Removal's 「Save Result」 and its automatic Photos copy carry the AI label (switch Off) and one CyberLink
manifest, like the tools in scope. KF-012's list (outside the scope) comes from an Android ticket; whether iOS means
Video Object Removal to be in scope is not stated anywhere for iOS.

### KF-021 iOS saved results carry one CyberLink manifest (ios)
Every saved image and video result (Text to Image, AI Art, Image to Video, Text to Video, Video Edit by Chat, Character
Motion Swap, Cinematic Reel, AI Anime Video, Talking Avatar, Video Object Removal) has one valid manifest, claim
generator 「PowerDirector」 (16.8.6, 16.9.0), one `c2pa.created`, no ingredient (also from a CyberLink-signed input).
Save-button files say `trainedAlgorithmicMedia`; automatic Photos copies (KP-200) say `compositeWithTrainedAlgorithmicMedia`
on 16.9.0 (on 16.8.6 R2-d composite, later trained); Video Object Removal's 「Save Result」 (on 16.9.0 byte-identical to
its automatic copy) and the AI Storytelling export say composite.

### KF-022 iOS editor exports: a manifest only with AI content (ios)
An export holding AI content (Text to Speech, AI Voice Changer, AI Anime Video, AI Style Transfer, an AI song) carries
one CyberLink manifest, `compositeWithTrainedAlgorithmicMedia`, switch Off and On; a project with no AI content (video
+ text + sticker) exports with none (「No claim found」). Each signed file has a new signing-certificate serial number.

### KF-023 iOS AI Music songs keep Google's manifest (ios)
A song (MP3 in the app container, KP-214) carries one manifest signed by Google LLC (「Created by Google Generative AI.」
+ 「Applied imperceptible SynthID watermark.」, `trainedAlgorithmicMedia`) and no CyberLink manifest, switch Off and On;
no audible clip or other label. Unlike KF-007's replace rule; Android songs have no manifest at all (KF-008).
Ruled by design (NAB): KF-027.

### KF-029 iOS 16.9.0 from 190130: no switch row and no AI label on saves (ios)
Menu › Settings lists only Preferences and User Sign in (no `settingsAIGCWatermarkCell`; 190090 still had the row,
KF-016). A switch stored Off by 190090 no longer labels saves: the same Text to Image result saved on 190130 has no
label and still one CyberLink C2PA manifest. Storing it on an older build: KP-291.

### KP-010 Launcher layout (ios, unverified)
Top to bottom: a single hero banner with ☰ (left) and 🔔 (right) drawn over the image; big shortcuts New Project ·
Video Edit by Chat · Video Enhance (stay pinned when scrolling); 8 round small-shortcut tiles with HOT/NEW tags and a
two-part page indicator; rows What's Trending, Meme Dance Creator, AI-Powered Creation and Recent Projects, each with
「View more ›」. Bottom nav: Home · AI Magic · Template · Project · Mine.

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

### KP-020 Home ☰ menu (ios, unverified)
☰ pushes a full page: Tutorials & Tips · My Artwork · Produced Videos · Demo Videos · Notification; Settings:
Preferences · User Sign in; Information: Send Feedback · About · YouTube · Instagram. Preferences, About, Send
Feedback, Tutorials & Tips and Produced Videos are reachable only here, not from Mine (ISS-MP-18).

### KP-024 Notification page (ios, unverified)
The bell (Launcher top right, also on Mine) pushes 「Notification」: about a dozen dated marketing entries, newest
first. Each row is an accordion (date, title with emoji, chevron) opening to body text and a 「Try Now」 link; several
can be open at once, and all are collapsed again on re-entry.

### KP-029 Mine on a paid account (ios, unverified)
No page title (ISS-MP-20) and no scrolling: the bell, an entitlement card (「VIP」 on VIP, 「Pro」 after subscribing
Pro) with a 「Credits N >」 row, rows My Artwork · My Cloud · Demo Videos · User Sign in, then 「Your VIP Features」 and
「More VIP Benefits」, both empty on 16.8.0 although Design F12/F13 fill them (ISS-MP-01/02).

### KP-030 Mine on a Free account (ios, unverified)
A top chip 「Try Pro+ 7 days for free」; a Free card 「Free」 · 「20+ Benefits >」 (「15+ Benefits」 before 16.9.0) ·
「Claim offer」 with four padlocked benefits (AI Storytelling, Video Object Removal, Video Enhance, Advanced Cutout);
My Credits with the Credits row, 「Buy More」, 「Expiring within 7 days: N credit」, the daily-claim block (KP-041) and a
「Join the Pro+!」 card with 「Subscribe Now」.

### KP-039 Tiers and what is sold (ios, unverified)
Pro and Pro+, each Monthly or Yearly, auto-renewing through StoreKit. Nothing is sold as a one-off item; credits are a
separate currency topped up with 「Buy More」. Subscriptions are not bound to a CyberLink account: Mine shows the tier,
and still offers 「User Sign in」, on a device that never signed in.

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

### KP-042 Paywall plans and prices (ios, unverified)
Yearly is preselected on both tabs and badged 「Best Value」. Sandbox NT$ prices: Pro 220/month, 1,190/year; Pro+
590/month, 1,990/year (prices are store data: never assert them in a row). Choosing Monthly turns the CTA to
「Continue」 and drops the credits line and 「Auto-renewal for NT$…」 line (filed as an MX finding).

### KP-043 Monthly credits per tier (ios, unverified)
On 16.9.0 the paywall gives Pro 50 credits a month and Pro+ 500 (a 6000/year chip). The 2026-09-07 run and the Free
Mine card said Pro+ 300; the newer 500 is kept. Subscribing adds 「Monthly Credit Bonus (for Pro Subscribers) +50」 to
the ledger.

### KP-047 Restore Purchase lives only in the paywall footer (ios, unverified)
The only Restore Purchase entry is the paywall footer; Mine has no plan details, renewal date or Manage subscription
(ISS-MP-17). On 16.9.0 it shows a spinner, then Apple's password prompt (the agent never enters it, so the success
path is untested).

### KP-048 Compare plans sheet (ios, unverified)
17 rows, no price row, no Effects or Mosaic row, a header that does not stick and no purchase CTA; Free reads
「Credits Per Month 0」 although free users claim 5 a day (DRI261893-0038/0039/0040).

### KP-050 Editor controls (ios, unverified)
Header: ⌂ · undo · redo · ⋯ · Export, plus a trash icon while a clip is selected. Root toolbar: Audio · Text · Overlay
· Effects · Sticker · AI Magic · Aspect Ratio · more. Clip toolbar: Split · Video Edit by Chat · Volume · Audio Tool ·
Quick Actions · Object Removal · Speed · more. Aspect Ratio offers 16:9 / 9:16 / 1:1 / 21:9 / 4:5, set to the
project's ratio.

### KP-052 Export options; export costs no credits (ios, unverified)
Export offers Resolution 360p / 720p / 1080p / 4K, Bitrate Smaller / Standard / Better, Frame Rate 24 / 25 / 30 / 50 /
60 and a live size estimate, then a share screen (Shorts, YouTube, TikTok, IG Reels, Instagram, Upload to My Cloud).
Non-AI editing and export spend no credits.

### KP-055 Completion banner in the editor (ios)
When a background AI task ends, the editor shows 「Good news! Your <Task> task has been completed. Tap here to view your
results.」 with 「Close」 and 「View」, over the top of the preview. Banners queue: dealing with one shows the next
finished task. Close was not tested.
On 16.8.6 it does not show for every editor-started task (KP-211).
Which editor-started tasks bring it on 16.9.0: KP-211.

### KP-057 Result page (ios, unverified)
Before / After tabs where the tool has them (After selected), else one result; then a Share Video row, 「Add to
Timeline」 and 「You might also like」.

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

### KP-200 Finished results are written to Photos by themselves on iOS (ios)
2–7 s after a task's `cl_myedit … downloadFile` line the result appears in the camera roll with no Save tap: Video
Edit by Chat, Video Object Removal, Character Motion Swap, Talking Avatar, AI Anime Video and Text to Video every time
(16.8.6 and 16.9.0); Cinematic Reel Creator on 16.8.6 (once not), never on 16.9.0 (0 of 5). Image to Video only
sometimes on 16.8.6 and never on 16.9.0 (fixed from 190146, KP-282). Not AI Storytelling, songs, Text to Speech, Voice
Changer or AI Style Transfer. The copy follows the switch at that moment; on 16.9.0 it is marked composite (KF-021). No
iOS spec states it; count camera-roll files before and after each generation to keep them apart from Save taps.

### KP-202 Result pages and their save controls on iOS (ios)
Video results (Image / Text to Video, Video Edit by Chat…) show Share Video, 「Full Editor」, 「Save」
(`genVideoProduceAndShare.UIButton.save`, then 「Save Successful!」; another tap writes nothing until the page is
reopened) and Description. Text to Image / AI Art save with a download icon (toast 「Saved to Photos」); Text to Image
opened from My Artwork has 「Add to Timeline」 instead of 「Generate ◆3」 and no Full Editor. Video Object Removal:
「Save Result」 / 「Add to Timeline」; Cinematic Reel: Quick actions 「Save」 / 「Full Edit」; result ⌂ goes to Launcher Home.
On 16.9.0 (190163) the video result Save toast read 「Saved to Photos」 once and 「Save Successful!」 six times.

### KP-203 Share Video targets on an iOS result page (ios)
YouTube shows 「Before sharing to YouTube」 (OK), saves the result to Photos (labelled when Off; 「Save Successful!」),
then iOS asks to use google.com to sign in and 「Please Log In」. FB Reels shows 「Before sharing to Facebook」 and TikTok
goes straight on; either opens the App Store when its app is missing. IG Reels / Instagram ask to open Instagram (on the
QA iPhone Instagram is installed but not signed in). The play button opens a full-screen player; its back shows on a tap.

### KP-204 Image to Video on iOS (ios)
Fifteen models (`i2vModelSheet.UIView.row.Model_<id>`): Kling O3 (default, 25), Pixverse V6 (20), Wan 3.0, Gemini Omni
Flash 1.1 (25), Happy Horse 1.1, Seedance 2.5, Seedance 2.0 (40), Kling 3.0, Kling 2.6, Kling 2.5 Turbo, Kling O1 (20),
Veo 3.1 (32 at Standard 4 s), Vidu Q3, Vidu Q2 (15), Wan 2.7 (40); no Flux or Hailuo. Sizes vary by model (Veo /
Seedance 720×1280, Kling O1 / Vidu 716×1284, Pixverse 1072×1920). From the editor it kept the last-used model on 16.8.6
and opens on Kling O3 on 16.9.0; AI Art's result icon (`genImageBrowserVC.UIButton.imageToVideo`, no text) opens it on
Kling O3 with the image; the Launcher 「Create with Veo3.1」 card (CMS) opened Gemini Omni Flash 1.1 on 16.8.6, Veo 3.1 on
16.9.0. An inspiration card over a typed prompt asks 「Use Another Inspiration?」 Cancel / Continue (empty: fills at once).
Gemini Omni Flash may refuse a photo, and on 16.9.0 Veo 3.1 refused an AI Art child photo (errorCode=4000, 「Try
Different Content」), refunded; use a non-person image (KP-279).
The first entry after an update shows an intro sheet 「Make your photos come live!」 (Don't show again / Try it now)
before the Custom page (190146).

### KP-205 Text to Video on iOS (ios)
Eight models: Wan 3.0 (default), Seedance 2.5, Seedance 2.0, Gemini Omni Flash, Happy Horse 1.1, Wan 2.7, Veo 3.1, Kling
O3. Settings (Aspect Ratio, Duration, Mode or Resolution, Generate Sound by AI) open from
`ttvSettingsBar.UIControl.container`; Wan 3.0 greys out Sound Off. Prices: Wan 3.0 5 s 720p 25 / 1080p 50, 10 s 100,
15 s 150; Veo 3.1 4 s Fast 36; Kling O3 5 s 1080p 30; Seedance 2.0 5 s Fast 720p 40; Gemini Omni Flash 25; Happy Horse
1.1 40. Generate goes straight to the task list (Custom N, minutes left); 「Create another one」 resets to Wan 3.0.
16.9.0 (190163) offers the same eight models at the same prices (Wan 3.0 9:16 5 s 1080p 50).

### KP-206 Video Edit by Chat on iOS (ios)
Models Happy Horse (1080p only), Kling O3 (1080p, 7 credits/s) and PixVerse V6 (720p, 4/s). Happy Horse is billed 18/s;
on 16.8.6 its line read 「Charge 8 credits per second」 (a 0:06 clip: 「Generate Video ◆ 108」), on 16.9.0 (190163) it
reads 「Charge 18 credits per second」 (◆ 180 for 10 s), on the Launcher and editor entries alike. The clip's length is
rounded up to whole seconds (7.08 s → 0:08 → ◆ 144) and priced by that. Celebrity check on the source: KP-279.

### KP-207 Cinematic Reel Creator and Character Motion Swap vendors on iOS (ios)
Cinematic Reel Creator has no model picker; the template sets it: Handheld Camera, Micro Cinema (Style_003_Ethereal),
One-Take Shot, Time Lapse = Kling kling-v3-omni (48 credits), Fast Cut = Alibaba happyhorse-1.0-i2v (72); no BytePlus
template on the Developer Server (2026-12-09). Character Motion Swap: Wan 2.2 Animate (3/s, vendor CL) and Kling Motion
Control (6/s, kling-v3).
16.9.0 (190163): the same five templates (Micro Cinema Style_003, Time Lapse Style_004, One-Take Shot Style_001,
Handheld Camera Style_002 = Kling 48; Fast Cut Style_005 = Alibaba 72), 3–4 min each; the carousel loops. Character
Motion Swap's 「Try with example」 inputs: Wan 2.2 Animate 39 credits (~10 min), Kling Motion Control 60 (~8 min).

### KP-208 Text to Image and AI Art on iOS (ios)
Text to Image: GPT-Image-2.5 Sunburst (default), GPT-Image-2.5 Flare, GPT-Image-2; 1K 3 credits, 2K 6; 1K saves
800×1424 (9:16), 1424×800 (16:9), 1024×1024. Its result page has an 「Image to Video」 button, no 「You might also
like」. AI Art styles are Gemini (6 credits, some such as Figure and Heart Shadow 2), saves 768×1376; the first run asks
an 「AI Processing Notice」 (I Agree). A provider failure shows 「Refund Completed」 (ledger +6).
16.9.0 (190163) adds Nano Banana 2 (Gemini 3.1): 1K ◆ 3, 2K ◆ 5, 4K ◆ 7, a 2,500-character prompt, 14 reference
images (16 for the GPT models) and an Inspirations grid that fills the prompt; every model's ratio row also scrolls to
4:3 and 3:4. The same at the Launcher, Global › AI Magic and Photo / PIP Photo › Tools. Prompts with 「a」: KP-278.

### KP-209 AI Anime Video on iOS (ios)
「Generate for ◆ 40」 (10 s tier, Vivid) takes the credits before the trim page; a task takes about 13 min. Backing out
of the trim page (no dialog) charges 40 at `createSession` (session left `status=Init`) and leaves an 「Error / Retry」
task; in the recheck 「Retry」 opened the 「Generate for 40」 tier page again (a second charge if Generate is tapped).
An 「Unfinished Task」 dialog (Later / Continue; Continue only opens the task list) comes on every later entry, no refund
came within 7 min, and a refund 「Generation failed, credits returned +40」 about 3 h later with no notice. Its ‹ goes
back to the tips sheet before the editor; Terms of Use / Privacy Policy open Safari.
Unchanged on 16.9.0 (190163): charged at the tap, +40 about 3.5 h later; an 8 s Vivid task took ~20 min. From the
editor, after Terms / Privacy and history visits, 「Generate for」 charged and then asked for a video in 「Select Media」
(no way out without one) instead of taking the selected clip; a fresh entry took it. The 「You bought 10 seconds, but
are only using 6 … Continue?」 dialog's Continue is id `videoAnimeTrimmingConfirmationDialog.UIButton.confirm`.
From the video toolbar › Effects the start page is not stable on 190163: R4 went from 「Generate for ◆ 40」 straight
to the trim page on the selected clip (no tips sheet, no Select Media), R3 got the tips sheet and Select Media.

### KP-210 Where iOS AI results are kept (ios)
AI Storytelling results are not in My Artwork: they are in AI Storytelling › history, open its edit page and save by
「Export」 › Produce (it offered 「1 Free Trial」). Talking Avatar results are in My Artwork (talkingAvatar row). AI
Cartoon / AI Sketch results stay in the editor (export only), never My Artwork. Songs: KP-214.

### KP-211 AI tools started from the iOS editor (ios)
Generate opens the tool's task list over the editor (✕ back). Results never change the timeline, except that AI Anime
Video once replaced its source clip on 16.8.6 (R2-g, not R2-j); on 16.9.0 it leaves the clip, and the result goes on
only by the result page's 「Add to Timeline」 (after the clip). Completion banner (KP-055): on 16.8.6 not reliable; on
16.9.0 (190163) it shows for Cinematic Reel, Video Object Removal, Text to Video, AI Anime Video and Talking Avatar when
the editor comes back after the task ended (not when shown before), and never for Image to Video from Global › AI Magic.
Correction (R4): Image to Video from Global › AI Magic does bring it, for 2–4 s on coming back to the editor (KP-303).

### KP-212 Video Object Removal on iOS (ios)
The video / PIP video toolbars' 「Object Removal」 (the sheet's 「AI Remove」) opens a trim page (max 30 s) › Next › the
removal page (Brush / Erase / Reset / Size, 「Remove ◆ 2」 per second), whose ‹ returns straight to the editor. The
result page's 「Save Result」 / 「Add to Timeline」 are not in the accessibility tree: tap them by position.
On 16.9.0 the brush page preview of a .MOV stays black at 00:00 until Play; the source goes through the celebrity check (KP-279).

### KP-213 Talking Avatar on iOS (ios)
Not on the AI Magic tab: reached from the editor's AI Magic menu, the Audio toolbar and the audio clip toolbar's first
layer. It shows its intro (「Try it now」) on every editor entry; from an audio clip it opens on 「By Voice」 with that clip
as the voice (Trim, Voice Changer). The 「+」 avatar upload first asks an age / rights consent.
On 16.9.0 (190163) a typed script needs the new 「Generate Voice」 (free) under Select Voice before 「Generate for ◆ 10」
is enabled; 16.8.6 made the speech by itself when the keyboard closed.

### KP-214 AI Music Generator on iOS 16.8.6 (ios)
One Lyria 3 form (description, Vocal with Vocal Gender / Language, Genre / Mood / Theme, up to 10 images, length
default 01:30, min 00:30, songs 1–5 at ◆ 5 each; the length does not change the price and a song can run longer). No
AIGC dialog at 「Generate Song」. The editor opens it from Global › Audio, Global › AI Magic and Audio › Music's tab;
it resets on every opening and takes nothing from the project; its ‹ from the Music tab returns to Music, or to the
editor after a visit to My AI Music. Songs are MP3 in the container (`Library/Application Support/AIMusic/Audio/`), never
in Photos or Files by themselves; My AI Music has no Download (⋮ = Share / Rename / Delete). A failed song shows 「An
Error Has Occurred / The server may be busy, or your photo may not meet our terms…」 even with no photo; +5 refunded.

### KP-216 Text to Speech entries on iOS (ios)
Global › AI Magic, Text and Audio › Text to Speech first add a 「Tap to Edit」 text (its step has only ✓) and then
open Select Voice; cancelling there leaves that empty text on the timeline. The Text clip toolbar's 「Text to Speech」
opens Select Voice with the selected title as the script and leaves nothing on cancel. 2 credits per 1,000 characters.

### KP-217 AI Style Transfer and AI Voice Changer in the iOS editor (ios)
Photo / PIP photo › Portrait › AI Style Transfer opens on the AI Anime tab (Trending, AI Anime, AI Cartoon, AI Sketch,
Body Effects); the Launcher's AI Cartoon / AI Sketch open the same panel on a new project (AI Sketch after a tips
page). A style task whose `getSessionStatus` fails during 「Working our magic...」 (-1001 timeout, -1009 offline; 3 of 3
with Wi-Fi off 5–8 s) stops polling and closes with no message, the photo unchanged and no style selected; offline at
the tap instead shows 「Server error / No connection available」 (OK). On a stable network a style applies in 10–60 s. Global › Audio lists AI Voice
Changer (and the denoise tools) only while the playhead is on a clip and works on that main clip. Both are free.
On 16.9.0 (190163) each style first runs an image moderation session (~5 s, twice ~2.2 min; KP-279), then the ani
session with `consumeTaskId=nil`. An applied style shows a 「Report」 ⓘ (`rendererViewController.UIButton.report`) that
opens Send Feedback › AI Issues (「AI Style Transfer」 prefilled; ‹ asks 「Are you sure you want to leave?…」): never submit it.

### KP-218 iOS editor places that differ from the toolbar sheet (ios)
On 16.8.6: Cinematic Reel Creator is on the photo / PIP photo toolbars' first layer, not under Effects (sheet 7/E);
the video toolbars' 「AI Remove」 reads 「Object Removal」 (KP-212); the PIP photo Tools item reads 「Text to Image」 and
does not take the photo; Video Edit by Chat is the clip toolbar's second first-layer item (not under Effects) and asks
for a video instead of taking the clip; the audio clip toolbar has Talking Avatar. Global › AI Magic: Image to Video,
Text to Video, AI Art, Text to Image, Text to Speech, AI Music Generator, Talking Avatar, Cinematic Reel Creator, Video
Edit by Chat.

### KP-219 iOS Launcher on the 2026-12-09 CMS (ios)
Hero 「Create with Seedance 2.5」 › Image to Video intro. Tiles p1: Image to Video, Character Motion Swap, Cinematic
Reel Creator, AI Storytelling, Video Object Removal, Text To Video, Auto Captions, Auto Edit; p2: Video Quick Actions,
AI Video Upscaler, Fix Shake, Photo Enhance, Adjust Speed, Facial Mosaic, Replace BG, AI Anime Video. 「AI-Powered
Creation」 cards lead to Cinematic Reel Creator, Video Object Removal, Video Edit by Chat, Image to Video (twice), Text
to Video and AI Storytelling; its View more switches to AI Magic, which has Voice Changer and no Talking Avatar (KP-012).
On 2026-12-17 (16.9.0 190163) the hero read 「Create videos from text」 › Text to Video intro, 「Create with Veo3.1」
opened Image to Video on Veo 3.1, and AI Magic › AI Creation no longer listed AI Mini Drama (KP-012).

### KP-220 Menu › Settings by tier on iOS 16.8.6 (ios)
Settings shows 「Remove Watermark」 on Free only, above 「Remove AIGC Watermark」 (KF-016). The Menu's top banner
「PowerDirector Pro+ · Get free trial」 shows on Free and Pro, not on Pro+.

### KP-257 GA4 crash readings for PowerDirector iOS (ios, unverified)
GA4 `app_exception` shows a one-day spike on 2026-09-29: 966 users with a crash on PowerDirector iOS 16.7.5 against
50–60 on the days around it (PhotoDirector iOS 20.16.5: 673 the same day); it pulls 16.7.5's crash-free D+30 to
99.38%. PowerDirector iOS 16.8.0 / 16.8.5 (and PhotoDirector iOS 20.16.6 / 20.17.1) have past GM days on the Kanban but
under 300 users in GA4: no public crash rate to read for them.

### KP-279 The celebrity check on iOS 16.9.0 (ios)
Image to Video, Video Object Removal (at Remove), Video Edit by Chat (at Generate) and AI Style Transfer (each style)
refuse a well-known face with 「Celebrity face detected in the uploaded image and it may violate our terms. Please choose
another one.」 (also for a video), no charge; log `[GenAI][moderation] phase=result, verdict=celebrity`. A timed-out check
(`pdrios_CelebrityChecker` 「getSessionStatus failed … -1001」) shows the same on a flower: read the log first. QA iPhone
inputs refused: IMG_4410, IMG_2861, IMG_2862, IMG_0521; passing: IMG_4605 (tulip), IMG_0209.MOV, IMG_2863, IMG_0085.

### KP-297 iOS generations left during the wait finish and are found again (ios)
A generation left once its task shows in the list finished with one charge and was found again in the tool's list:
Image to Video (left with ⌂, in Image to Video › history with 「View」), Video Edit by Chat from the Launcher (left with
「Leave this page?」 › Leave; in My Artwork › Video Edit by Chat), four Cinematic Reel Creator tasks started back to back
(72 + 48 + 48 + 48). A result left this way is fetched only when its list is opened again (「Downloading...」 first).
Whether it goes to Photos by itself is KP-200.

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

Not shown: KP-082 (superseded by KP-117), KP-090 (superseded by KP-122), KP-115 (superseded by KP-287), KP-117 (superseded by KP-283), KP-289 (disputed: KP-187 (verified 2612101) switches templates with a long vertical swipe y=1900 → 400; on 2612161 horizontal and vertical swipes (fingerdrag, Appium drag) did not move pager_templates. A build change or a swipe too short is not settled), KP-293 (superseded by KP-303), KP-104 (superseded by KP-106), KP-135 (superseded by KP-284), KP-245 (superseded by KP-247), KP-110 (disputed: the sheet (KP-107) puts these tools under Effects / names 「AI Text to Image」; AIGC Watermark Q-22, drafted to PM as ISS-AWA-20), KP-226 (superseded by KP-294), KP-068 (disputed: annualsubscription_newyear_2611 bought 2026-11-25 13:02 (phone time) on acda.test9 was still Pro ~25 h later (Mine 「Pro」 after relaunch, `updateSubscribingStatus: true` every launch, build 2611251); the phone date had been moved forward meanwhile, so either this SKU keeps renewing or the date shift keeps it alive. Until settled, check the tier at each segment start rather than assume a lapse), KF-014 (superseded by KF-028), KF-025 (superseded by KF-030)

<!-- knowledge hash: ecce273d880c61cb -->
