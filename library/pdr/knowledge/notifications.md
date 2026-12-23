# Notification centre

## KP-024 Notification page
- kind: fact · platform: ios · use: analysis, run · tags: notification
- source: exploration KB home-notification.md (short blind run 2026-09-04, Developer Server, VIP; rechecked 2026-09-16, 16.7.5 build 188977)

The bell (Launcher top right, also on Mine) pushes 「Notification」: about a dozen dated marketing entries, newest
first. Each row is an accordion (date, title with emoji, chevron) opening to body text and a 「Try Now」 link; several
can be open at once, and all are collapsed again on re-entry.

## KP-025 Bell badge clears on entry
- kind: rule · platform: ios · use: analysis, run · tags: notification, badge · authority: observed
- source: exploration KB launcher-home.md (2026-09-16, 16.7.5 build 188977); exploration KB home-notification.md; exploration KB mine-page.md (2026-09-01)

The bell carries a red dot that clears as soon as the Notification page opens, even if no entry is expanded. The list
has no per-entry unread mark and no 「mark all read」 (ISS-LAU-09, ISS-MP-16). The 2026-09-04 note of "no badge" is
superseded by the 2026-09-16 recheck.

## KP-026 Try Now back lands on Home
- kind: risk · platform: ios · use: analysis, run · tags: notification, navigation, deeplink
- source: exploration KB home-notification.md (2026-09-04, 2/2); AIGC Watermark iOS run 2026-12-09-r2-full O-18, TC-156 (a 「You might also like」 card's intro ‹ lands on Launcher Home) · verified: 16.8.6 build 190051 (2026-12-09)

ISS-PDRI-N02 (Medium): 「Try Now」 into an in-app page, then ‹, lands on Home instead of the Notification list, losing
the open rows. Returning from Safari with 「◀ PowerDirector」 keeps them. The same back-stack gap shows on the AI result
page (KP-058); check back from every in-app deep link.

## KP-027 Try Now may leave the app
- kind: quirk · platform: ios · use: analysis, run · tags: notification, deeplink
- source: exploration KB home-notification.md (2026-09-04)

Identical 「Try Now」 links open either an in-app page (a template) or Safari (a YouTube video) with no external-link
mark or warning (ISS-PDRI-N03). Only 2 of about 12 were sampled.

## KP-028 No Design for the notification centre
- kind: question · platform: both · use: analysis · tags: notification, design
- source: exploration KB home-notification.md (2026-09-04, Figma index searched)

No Design sheet covers the notification centre. Open for PM/Design: what 「Try Now」 may open (external sites, a mark
or confirmation), per-entry unread state, multi-open accordions, refresh frequency and paging.

## KP-229 Grouped PowerDirector pushes open only on their own row
- kind: quirk · platform: android · use: run · tags: notification, push, shade, automation
- source: Reel Creator Opus Android run 2026-12-10-r3-full R3-d TC-074, TC-076, TC-081, TC-083 (SM-A5560; inbox I-164); Reel Creator AI Transition Android run 2026-12-11-r2-full TC-074; Reel Creator AI Transition Android run 2026-12-15-r5-full TC-071; Reel Creator Opus Android run 2026-12-15-r4-full · verified: 17.0.0 build 2612101 (2026-12-15)

With several PowerDirector completion pushes in the shade they are grouped (a count shows); a tap on the group's text
only expands the group. Tap the wanted notification's own row (find it by its time) to open its result.

## KP-252 The app asks for notification permission at launch
- kind: howto · platform: android · use: run · tags: notification, permission, launch, adb
- source: TR261211-0046 verify S1, A53, Android 15 (inbox I-199; parked for AI Mini Drama) · verified: 17.0.0 build 2612111 (2026-12-14)

When POST_NOTIFICATIONS is neither granted nor asked, the app shows the system 「Allow PowerDirector to send you
notifications?」 at launch; system Back does not dismiss it. To reach a feature's own notification pre-prompt, answer
「Don't allow」 at launch, then `adb shell pm clear-permission-flags <pkg> android.permission.POST_NOTIFICATIONS user-set
user-fixed` (no relaunch): the next request shows the system dialog again.

## KP-264 Stage marketing pushes can catch a tap on the top bar
- kind: quirk · platform: android · use: run · tags: notification, push, banner, deep-link, vip, automation
- source: Reel Creator AI Transition Android run 2026-12-14-r3-full O-8, settled from the R3-c logcat (inbox I-225); Reel Creator AI Transition Android run 2026-12-16-r8-full O-9; AIGC Watermark Android run 2026-12-18-r7-full O-23; AIGC Watermark Android run 2026-12-21-r8-full O-5 (a push caught the editor's Export tap, TC-086) · verified: 17.0.0 build 2612161 (2026-12-21)

Stage sends marketing pushes during runs (2026-12-14 12:20: 「Check out new VIP exclusive content just for you!👉」,
`pdr://click_vip_room`). A tap on the top bar (‹ at top-left) while the heads-up banner shows opens the deep link: VIP
Benefits and a Launcher stacked over the current page, where system Back does nothing. Not an app defect: check for a
banner before tapping the top bar (logcat FCM line, KP-114).
