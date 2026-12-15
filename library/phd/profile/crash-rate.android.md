# Crash rate: android

First reading 2026-12-10 (agent's choice of definition; the team has not confirmed it yet).

- **Source.** iDelphiva › GA4 property 152978087 (「PhotoDirector-Android」), read with the connector's GA4 report (a shared read-only account;
  unsampled on 2026-12-10). The connector's `crash_report` and UNO tables hold the desktop products only.
- **Session.** GA4 `sessions` per `appVersion`; users are `totalUsers`.
- **Crash.** One GA4 `app_exception` event (Firebase logs it when the app crashes or throws an exception): `eventCount`
  per `appVersion` with the filter `eventName==app_exception`. Its users equal GA4's own `crashAffectedUsers`.
- **Crash-free users.** 1 − (users of `app_exception` ÷ `totalUsers`); the page leads with it.
- **Crash rate.** Crashes ÷ sessions.
- **Period.** Seven full days ending two days before today: the property's day is not Taipei's, and yesterday's
  figures were still filling in when read. Days are the property's own time zone.
- **Whole app, trend and releases.** The same two reports with no dimension (the period), by `date` (28 days), and
  by `appVersion, date` with the filter `appVersion=~^(<current>|<previous>)$` (90 days, further back when the
  previous release began earlier). A release's first day is the first day it had 1,000 users.
- **Weekly history.** The same two reports by `isoYearIsoWeek`, full weeks only (end on a Sunday); two years on
  the first reading (2025-01-06 on), then the weeks since.
- **Rows.** The 10 versions with the most sessions in the period; read sessions and crashes in two reports (asking
  for the crash metrics together with sessions folds versions into 「(other)」).
