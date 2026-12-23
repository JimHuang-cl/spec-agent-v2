# Crash data

## KP-257 GA4 crash readings for PowerDirector iOS
- kind: fact · platform: ios · use: analysis · tags: crash, ga4, dashboard, release
- source: Claude, GA4 reading of 2026-12-14 for the Dashboard crash tab (inbox I-214)

GA4 `app_exception` shows a one-day spike on 2026-09-29: 966 users with a crash on PowerDirector iOS 16.7.5 against
50–60 on the days around it (PhotoDirector iOS 20.16.5: 673 the same day); it pulls 16.7.5's crash-free D+30 to
99.38%. PowerDirector iOS 16.8.0 / 16.8.5 (and PhotoDirector iOS 20.16.6 / 20.17.1) have past GM days on the Kanban but
under 300 users in GA4: no public crash rate to read for them.
