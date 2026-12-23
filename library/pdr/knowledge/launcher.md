# Launcher (Home tab)

## KP-010 Launcher layout
- kind: fact · platform: ios · use: analysis, run · tags: launcher, layout
- source: exploration KB launcher-home.md (deep dive 2026-09-16, 16.7.5 build 188977, Developer Server, Pro+)

Top to bottom: a single hero banner with ☰ (left) and 🔔 (right) drawn over the image; big shortcuts New Project ·
Video Edit by Chat · Video Enhance (stay pinned when scrolling); 8 round small-shortcut tiles with HOT/NEW tags and a
two-part page indicator; rows What's Trending, Meme Dance Creator, AI-Powered Creation and Recent Projects, each with
「View more ›」. Bottom nav: Home · AI Magic · Template · Project · Mine.

## KP-011 Design 8/E is the leading Launcher sheet
- kind: fact · platform: both · use: analysis · tags: launcher, design
- source: exploration KB launcher-home.md (deep dive 2026-09-16, 16.7.5 build 188977, Developer Server, Pro+)

Of the Launcher Design sheets, 「Template Page - Launcher supports banner (TBD) (8_E)」 matches the build (three content
rows, five bottom tabs, 「View more」). Older sheets drawing 「See All」, four tabs or two rows are superseded: never
file against them. The big-shortcut list follows 8/E F14 (…Video Enhance), not F04 (…Cinematic Reel Creator).

## KP-012 Shortcut tiles come from the CMS
- kind: fact · platform: both · use: analysis, run · tags: launcher, cms
- source: exploration KB launcher-home.md (deep dive 2026-09-16, 16.7.5 build 188977, Developer Server, Pro+); Reel Creator Opus Android run 2026-12-04-r1-full TC-001, TC-086 (tile names, inbox I-062, KP-184); Reel Creator AI Transition Android run 2026-12-04-r1-full O-1 (KP-190); Reel Creator Opus Android run 2026-12-09-r2-full TC-001, TC-086; Reel Creator Opus Android run 2026-12-10-r3-full TC-001, TC-086; Reel Creator AI Transition Android run 2026-12-11-r2-full TC-001 (tile still 「Cinematic Reel Creator」), Reel Creator AI Transition Android run 2026-12-14-r4-full O-1, O-3 (I-239); Reel Creator AI Transition Android run 2026-12-15-r5-full O-1, TC-001, TC-082 (tile now 「Reel Creator」 with NEW, card unchanged; inbox I-253); Reel Creator AI Transition Android run 2026-12-16-r7-full TC-001, TC-082; Reel Creator Opus Android run 2026-12-16-r4-full TC-001, TC-086 (A53: tile 「Reel Creator」 with NEW, card still 「Cinematic Reel Creator」); Reel Creator Opus Android run 2026-12-16-r5-full O-11, TC-086; Reel Creator Opus Android run 2026-12-15-r4-full TC-001, TC-086, O-10 (inbox I-276, I-288) · verified: 17.0.0 build 2612151 (2026-12-16)

Which tools the Launcher's small shortcuts show (and in what order) is set on the CMS (Design: 「Shortcut on CMS」), up to
16 tiles over two pages. A tile list that differs from the Design is not a defect; reach a tool through AI Magic when
it is not on the first page.
The tile and AI Magic card names come from the CMS too: on 2612041 both read 「Cinematic Reel Creator」 while the APK
names the tool 「Reel Creator」 (KP-184); on 2612101 (Stage en-US, 2026-12-14/15) the tile reads 「Reel Creator」 with
「NEW」 while AI Magic › AI Creation still reads 「Cinematic Reel Creator」, so read each place on its own (KP-234). Without the CMS the app shows its own layout and tiles (KP-190).
DRA262612P0081's note of 2026-12-15 says the CMS data was updated, yet the card was unchanged after a fresh launch on 2026-12-16.
That evening the card read 「Reel Creator」 (2 of 2 launches, 2612151): the correction had arrived.

## KP-013 Launcher View more destinations
- kind: rule · platform: ios · use: analysis, run · tags: launcher, navigation · authority: observed
- source: exploration KB launcher-home.md (deep dive 2026-09-16, 16.7.5 build 188977, Developer Server, Pro+)

What's Trending 「View more」 opens Template › For You; AI-Powered Creation 「View more」 opens the AI Magic tab (as the
Design says). Meme Dance Creator 「View more」 also opens the unfiltered Template › For You, which no spec settles
(ISS-LAU-04, a PM question). Recent Projects 「View more」 opens the Project tab, even when it is empty.

## KP-014 Hero banner changes per launch, not by timer
- kind: rule · platform: ios · use: analysis, run · tags: launcher, banner · authority: observed
- source: exploration KB launcher-home.md (deep dive 2026-09-16, 16.7.5 build 188977, Developer Server, Pro+)

The hero banner does not auto-rotate and has no page dots; Design 8/E F04 rotates it by app launch count (1st launch
1st banner, 2nd launch 2nd…). Seen static on warm resume; rotation over cold launches is not yet verified.

## KP-015 Home keeps its scroll position
- kind: rule · platform: ios · use: run · tags: launcher, navigation · authority: observed
- source: exploration KB launcher-home.md (deep dive 2026-09-16, 16.7.5 build 188977, Developer Server, Pro+)

Switching tabs and coming back, or leaving the editor with ⌂, returns to Home at the same scroll position. Tapping the
selected Home tab again does not scroll to the top (ISS-LAU-08): swipe down to reach the top.

## KP-016 Scrolling up does not collapse the Launcher as designed
- kind: risk · platform: ios · use: analysis, run · tags: launcher, scroll
- source: exploration KB launcher-home.md (deep dive 2026-09-16, 16.7.5 build 188977, Developer Server, Pro+)

ISS-LAU-01 (High): Design 8/E F04/F14/F23 collapse the banner and small shortcuts on scroll and show an expand CTA;
the build only pins the big shortcuts, the small-shortcut tiles slide under them cut in half and no expand CTA
exists. Vary scroll depth and scroll-back when testing anything on the Launcher.

## KP-017 Small-shortcut grid cannot be paged
- kind: risk · platform: ios · use: analysis, run · tags: launcher, shortcuts
- source: exploration KB launcher-home.md (text-to-image dive 2026-09-18, 16.7.5 build 188977)

ISS-LAU-12 (Medium): the page indicator shows two pages but no gesture reaches the second; the tiles themselves respond
and the What's Trending row scrolls. A tool only on page 2 can't be opened from Home: use AI Magic, and check the
page-2 tiles by hand.

## KP-018 Backing out of Add Media leaves an empty editor
- kind: quirk · platform: ios · use: run · tags: launcher, editor, project
- source: exploration KB launcher-home.md (deep dive 2026-09-16, 16.7.5 build 188977, Developer Server, Pro+)

New Project › Add Media › back does not return to Home: it stays in an empty editor (「Tap to insert media on main
track.」, 0:00/0:00, Export grey; ISS-LAU-06). A project abandoned with no media is not saved to Recent Projects.

## KP-019 Repeated taps open one page
- kind: rule · platform: ios · use: analysis, run · tags: navigation, debounce · authority: observed
- source: exploration KB launcher-home.md (deep dive 2026-09-16, 16.7.5 build 188977, Developer Server, Pro+); exploration KB mine-page.md (16.8.0 build 188407, 2026-09-01)

A fast double tap on 「New Project」 opens one Add Media, and a rapid triple tap on a Mine row pushes exactly one page.
A doubled page or duplicated stack after fast taps is a defect.

## KP-020 Home ☰ menu
- kind: fact · platform: ios · use: analysis, run · tags: launcher, menu, mine
- source: exploration KB launcher-home.md (deep dive 2026-09-16, 16.7.5 build 188977, Developer Server, Pro+); exploration KB mine-page.md (16.8.0 build 188407, 2026-09-01)

☰ pushes a full page: Tutorials & Tips · My Artwork · Produced Videos · Demo Videos · Notification; Settings:
Preferences · User Sign in; Information: Send Feedback · About · YouTube · Instagram. Preferences, About, Send
Feedback, Tutorials & Tips and Produced Videos are reachable only here, not from Mine (ISS-MP-18).

## KP-021 Project card menu
- kind: quirk · platform: ios · use: run · tags: launcher, project
- source: exploration KB launcher-home.md (deep dive 2026-09-16, 16.7.5 build 188977, Developer Server, Pro+)

A project card (Recent Projects, Project tab) shows date and time, ratio, duration, size and ⋮. ⋮ offers Rename and
Delete with no Cancel and Delete not styled destructive (ISS-LAU-05): close it by tapping the scrim, never by guessing
a row.

## KP-022 Home shows no credit balance
- kind: fact · platform: ios · use: run · tags: launcher, credits
- source: exploration KB launcher-home.md (deep dive 2026-09-16, 16.7.5 build 188977, Developer Server, Pro+)

Home is the only top-level tab with no credit pill (ISS-LAU-07); AI Magic, Template, Mine and every tool page show
one. Read the balance there.

## KP-023 Meme Dance Creator
- kind: term · platform: both · use: analysis, ebug · tags: launcher, naming
- source: exploration KB launcher-home.md (deep dive 2026-09-16, 16.7.5 build 188977, Developer Server, Pro+)

The Launcher's second row is 「Meme Dance Creator」 in the build. Design 8/E and the more-content-promotion sheet also
say 「Meme Dance Generator」; use the build's name and don't file the difference (a spec self-contradiction for PM).

## KP-078 The Launcher ☰ opens only on the Home tab
- kind: quirk · platform: android · use: run · tags: launcher, menu, navigation
- source: AIGC Watermark Android run 2026-11-17-r1-full O-26; Video Enhance Android run 2026-11-24-r3-full setup · verified: 16.9.0 build 2611231 (2026-11-24)

After leaving an editor the Launcher can come back on the Project tab, where ☰ does nothing: tap Home (107,2335 on the
Sony) first. `lbl Project` and `lbl Pro` both match 「New Project」 (opening an empty project): tap the tab by bounds.

## KP-128 Android Home on 2611251
- kind: fact · platform: android · use: analysis, run · tags: launcher, cms, shortcuts, layout
- source: Recent Task Model Info Android run 2026-11-26-r1-full O-15 (inbox I-028) · verified: 16.9.0 build 2611251 (2026-11-27)

Shortcut tiles (CMS, KP-012) page 1: Image to Video, Character Motion Swap, Cinematic Reel Creator, AI Mini Drama, AI
Storytelling, AI Video Upscaler, Text To Video, Auto Captions; page 2: Auto Edit, Photo Enhance, Replace BG, Fix Shake,
AI Anime Video, Adjust Speed, Facial Mosaic, Voice Changer. AI-Powered Creation: Movie-Style Reels, Describe & Edit,
Create with Veo3.1, Text To Video, 60s Vlog Master, Animate your image (= Image to Video); What's Trending holds Image
to Video templates (Ghost Step 15, Breakthrough / Tiny Darling 25 credits). No Text to Image entry on Home.

## KP-129 Home drags and theme switches
- kind: quirk · platform: android · use: run · tags: launcher, gestures, dark-mode, navigation
- source: Recent Task Model Info Android run 2026-11-26-r1-full O-8 (inbox I-027, I-029) · verified: 16.9.0 build 2611251 (2026-11-27)

A drag on the AI-Powered Creation row can land as a tap on a Recent Projects card when the page sits lower: find
`tv_smart_tools` first and drag about 330 px below it. Switching the phone's dark / light mode recreates the Launcher:
Back from an open Recent page then lands on Home, not where it came from.

## KP-149 The Home 「Text To Video」 shortcut can hang on a spinner
- kind: quirk · platform: android · use: run · tags: launcher, shortcut, text-to-video, loading
- source: Recent Task Model Info Android run 2026-11-30-mui O-1 (setup, English, twice); AIGC Watermark Android run 2026-12-18-r6-full R6-j TC-226, TC-228 (inbox I-358) · verified: 17.0.0 build 2612161 (2026-12-18)

Home › shortcut 「Text To Video」 › 「Try It Now」 twice left the Text to Video page under a spinner that never cleared
(about 1 min each, also after a relaunch; system Back did nothing, the page source held only
`progress_hud_spinnerImageView`). From AI Magic › 「Text To Video」 the page loaded in about 15 s. Seen on one day only;
reach Text to Video from AI Magic when the Home entry is not the row's subject.
On 2612161 (A55) Text to Video opened from Editor › Global › AI Magic shows the same spinner about 40 s on its first open
and ~5 s on later opens, then loads: wait for `progress_hud_spinnerImageView` to go before pressing.

## KP-157 Intro pages before the Launcher after a reset
- kind: fact · platform: android · use: analysis, run · tags: launch, intro, reset
- source: Christmas & New Year Sales Android run 2026-11-23-r1-christmas O-8; Reel Creator Opus Android run 2026-12-09-r2-full R2-a TC-001, TC-008, TC-012 (inbox I-109); Reel Creator Opus Android run 2026-12-10-r3-full O-5 (inbox I-153); Reel Creator Opus Android run 2026-12-15-r4-full R4-a (inbox I-278) · verified: 17.0.0 build 2612101 (2026-12-15)

On the second launch after `pm clear` (en-US) the app shows 「Welcome to PowerDirector」 「Get Started」 (Open intro),
then an AI Mini Drama intro (「Turn your ideas and characters into captivating mini dramas.」 「Continue」, then 「Try It
Now」 with 「Don't show again」); its back arrow goes on to the next launch page (a campaign interstitial, else the
Launcher). Rows that start from a launch walk past these pages first.
On 2612041 with a Free account any launch can show the AI Mini Drama intro (`cancel_button`, ~135,135) and then the Pro
paywall (`[AID]IAP_Back`); the Reel Creator Opus recipe `launch-to-launcher.steps` closes both.
On the Sony (2612101) a fresh install's first launch showed a holiday Pro paywall (close `iv_close`), and later launches
can show a 「New AI Models for Image to Video」 intro (close `cancel_button`).

## KP-165 The sale countdown keeps Launcher captures unsettled
- kind: quirk · platform: android · use: run · tags: launcher, countdown, design-check, sale
- source: Cinematic Reel Recommendation Android design pass 2026-11-30, SM-A5360 (inbox I-039) · verified: 16.9.0 build 2611251 (2026-11-30)

During a seasonal sale the Launcher's top bar shows a per-second countdown (「2D 08:04:49」), so the screen never
settles and every design capture of the Launcher is saved 「unsettled」. Expect it while a sale runs; it is not a
capture failure.

## KP-184 Check a tool's name in the APK before calling a tile name an app bug
- kind: howto · platform: android · use: run, ebug · tags: naming, cms, apk, launcher, ai-magic, mui
- source: Reel Creator Opus Android run 2026-12-04-r1-full wrap-up, TC-001, TC-086 (inbox I-062); Reel Creator Opus Android run 2026-12-09-r2-full TC-001, TC-086 (names unchanged); Reel Creator Opus Android run 2026-12-10-r3-full TC-001, TC-086; Reel Creator AI Transition and Opus Android runs 2026-12-10-mui MUI-apk (inbox I-172); Reel Creator AI Transition Android run 2026-12-15-r5-full O-1, TC-082, TC-086, TC-089 (tile renamed, card not; inbox I-253); Reel Creator Opus Android run 2026-12-16-r5-full O-11, TC-086; Reel Creator Opus Android run 2026-12-15-r4-full · verified: 17.0.0 build 2612041 (2026-12-10); 17.0.0 build 2612151 (2026-12-16)

`aapt2 dump resources` on the build's APK lists the app's own strings. On 2612041 menu_cine_story and
main_title_page_4 read 「Reel Creator」 (ja 「AI シネマ動画」, zh-rTW 「AI 電影感運鏡」) and no string reads 「Cinematic Reel
Creator」, so the Launcher tile and the AI Magic AI Creation card that showed it on 2612041 (zh-Hant 「AI電影感運鏡」, no space)
take their name from the CMS (KP-012), not the app. On 2612101 en-US the tile reads 「Reel Creator」 (NEW) and the card
still 「Cinematic Reel Creator」; the editor's Global AI Magic sheet and Photo / PIP Photo button read 「Reel Creator」. `mui-strings.ts` only matches quoted strings of three or more
words, so a two-word name such as 「Reel Creator」 is read from the aapt2 dump by hand.
Since the evening of 2026-12-16 (Stage en-US, 2612151) the AI Magic card reads 「Reel Creator」 too, with no app change: the CMS name was corrected (DRA262612P0081).
The old name in en-US is a defect again.

## KP-190 Without the CMS the Launcher shows the app's built-in layout
- kind: fact · platform: android · use: analysis, run, ebug · tags: launcher, cms, offline, naming, reel-creator
- source: Reel Creator AI Transition Android run 2026-12-04-r1-full O-1 (TC-001, TC-004, relaunch during a GW `SocketTimeoutException`); Reel Creator AI Transition Android run 2026-12-15-r5-full TC-035 · verified: 17.0.0 build 2612041 (2026-12-04); 17.0.0 build 2612101 (2026-12-15)

When the CMS does not answer at launch, the Launcher comes up in another layout (banner 「Kling 4.0: Realistic Motion」,
Recent Projects) whose tiles are the app's fallback list: Video Edit by Chat (NEW), Image to Video (HOT), Character
Motion Swap (HOT), 「Reel Creator」 (NEW), AI Mini Drama (NEW), AI Storytelling, Text to Video (NEW), AI Video Enhance.
Tools opened from it wait on a spinner (credit 「--」) until the network returns. Judge tile names on the CMS layout (KP-012).

## KP-219 iOS Launcher on the 2026-12-09 CMS
- kind: fact · platform: ios · use: analysis · tags: launcher, cms
- source: AIGC Watermark iOS run 2026-12-09-r2-full O-18, R2-i (inbox I-101); AIGC Watermark iOS run 2026-12-17-r3-full TC-156, TC-182 (inbox I-338) · verified: 16.8.6 build 190051 (2026-12-09)

Hero 「Create with Seedance 2.5」 › Image to Video intro. Tiles p1: Image to Video, Character Motion Swap, Cinematic
Reel Creator, AI Storytelling, Video Object Removal, Text To Video, Auto Captions, Auto Edit; p2: Video Quick Actions,
AI Video Upscaler, Fix Shake, Photo Enhance, Adjust Speed, Facial Mosaic, Replace BG, AI Anime Video. 「AI-Powered
Creation」 cards lead to Cinematic Reel Creator, Video Object Removal, Video Edit by Chat, Image to Video (twice), Text
to Video and AI Storytelling; its View more switches to AI Magic, which has Voice Changer and no Talking Avatar (KP-012).
On 2026-12-17 (16.9.0 190163) the hero read 「Create videos from text」 › Text to Video intro, 「Create with Veo3.1」
opened Image to Video on Veo 3.1, and AI Magic › AI Creation no longer listed AI Mini Drama (KP-012).

## KP-220 Menu › Settings by tier on iOS 16.8.6
- kind: fact · platform: ios · use: analysis · tags: menu, settings, tier
- source: AIGC Watermark iOS run 2026-12-09-r2-full R2-a (inbox I-069) · verified: 16.8.6 build 190051 (2026-12-09)

Settings shows 「Remove Watermark」 on Free only, above 「Remove AIGC Watermark」 (KF-016). The Menu's top banner
「PowerDirector Pro+ · Get free trial」 shows on Free and Pro, not on Pro+.

## KP-234 The Launcher's CMS layout and shortcut labels change per language and per load
- kind: quirk · platform: android · use: run · tags: launcher, cms, mui, shortcut, automation, reel-creator
- source: Reel Creator AI Transition Android run 2026-12-10-mui MUI-CHT-KOR (KOR), MUI-DEU-PTB TC-101 / TC-102 (inbox I-175, I-177); Reel Creator Opus Android run 2026-12-10-mui MUI walks (per-segment labels in run-state.md), Reel Creator AI Transition Android run 2026-12-14-r4-full O-1, O-3 (I-239); Reel Creator AI Transition Android run 2026-12-15-r5-full O-1, TC-001, TC-003, TC-082, TC-122 (inbox I-253); Reel Creator AI Transition Android run 2026-12-16-r7-full TC-001, TC-082; Reel Creator Opus Android run 2026-12-16-r5-full O-11, TC-086 · verified: 17.0.0 build 2612101 (2026-12-16); 17.0.0 build 2612151 (2026-12-16)

The Launcher can switch between its grid and big-tile CMS layouts between two visits in one launch, and the Reel
Creator shortcut's place and label change with them and with the language (KOR 「시네마틱 릴 크리에이터」 4th, then
「시네마 릴 크리에이터」 3rd; DEU 「Reel Creator」 / 「Reel-Creator」). Enter a tool by its label read on that screen
(recipes/mui-walk-2.steps $4), never by position.
Check AI Magic separately. On Stage en-US (2612101), the Launcher changed from 「Cinematic Reel Creator」 to 「Reel Creator」
with 「NEW」 (also after three `pm clear` resets) while AI Magic › AI Creation still showed 「Cinematic Reel Creator」.
Since the evening of 2026-12-16 (Stage en-US, 2612151) the AI Magic card reads 「Reel Creator」 too, with no app change: the CMS name was corrected (14:30
that day it still read the old name). Other languages were not read again.

## KP-242 Vietnamese cuts the Character Motion Swap shortcut label
- kind: risk · platform: android · use: run, ebug · tags: mui, vit, launcher, shortcut, truncation
- source: Reel Creator Opus Android run 2026-12-10-mui O-2 (TC-117, off-feature; crop TC-117-launcher-shortcut-crop.png) · verified: 17.0.0 build 2612041 (2026-12-10)

On the small-tile Launcher grid the AI Character Motion Swap shortcut 「Hoán Đổi Chuyển Động Nhân Vật」 is cut to two lines
「Hoán Đổi / Chuyển Động」 with no 「…」 (the AI Magic card shows it whole). For that feature's MUI rows.

## KP-261 The AIGC Watermark info sheet on Android
- kind: howto · platform: android · use: run · tags: aigc-watermark, settings, sheet, mui
- source: TR261211-0046 verify S5, A53 (inbox I-221) · verified: 17.0.0 build 2612111 (2026-12-14)

Launcher ☰ (`iv_menu`) › Settings › ⓘ (`[AID]remove_aigc_watermark_info`) opens the sheet; its button
`button_aigc_watermark_info_got_it` shows the Got it string (ko 확인, it Ho capito, ms Faham, ja OK).
`device-android.ts locale <TAG>` recreates the activity and closes the sheet: reopen it after each language.
