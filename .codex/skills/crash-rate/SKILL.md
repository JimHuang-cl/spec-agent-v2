---
name: crash-rate
description: Fill and refresh the Dashboard's 「Crashes & known bugs」 tab (right of Regression (AT)) for a product on one platform - read the product's crash rate per app version from iDelphiva, the company's analytics connector (Athena and GA4 behind eCL sign-in), and save the reading for the pages server to show; and read the product's eBug report (its open eBugs, counted and shown weekly as the team's eBug report does) with the repo's script. Use when the user asks for the crash rate, crash numbers or crash trend of a product or version, to update or refresh the crash rates or the known bugs, to check a build's crashes after a release, or when `node scripts/crash.ts due` lists a reading as missing or over a week old. Needs the iDelphiva connector in the session for the crash part. Not for filing or commenting on an eBug, and not for the Dashboard's layout.
---

# Crash rates and known bugs

**Before starting (2026-12-10).** Team preferences: `preferences/pages.md` (repo root; read it first). The product's
own rules for this skill, when it has any: `node scripts/profile.ts <product> crash-rate --platform <platform>`.

The Dashboard's last tab shows two things per product and platform: the **crash rate** (the figure that matters most
from iDelphiva) and the **eBug report** (the open eBugs as the team's weekly eBug report counts them). The pages server reads eCL itself,
but it cannot reach iDelphiva: that is an MCP connector of an agent's session, signed in as one person. So, like the
「To do」 summaries, the crash figures are read by an agent and saved with a script; the page shows what was saved,
when, by whom and from which source. Each platform is its own: its own reading, its own eCL product.

## When

- The user asks for a product's crash rate, or to update the tab.
- `node scripts/crash.ts due` lists a product and platform with no reading, or one whose period ended over a week ago.
- After a version's GM or a new public build, when the user asks how it is doing.

Saving a reading changes no table, run or eBug. It needs no go-ahead. Sending anything (see *Never* below) does.

## Crash rate

1. **The connector.** The session needs the iDelphiva connector (in the tool list as the organization's analytics
   connector, or a custom connector named iDelphiva). When it is not there, say so and stop: the user connects it in
   Claude Desktop › Customize › Connectors (the team's 「iDelphiva 使用指南」 has the steps) and starts a new
   conversation. Never ask for, type or store its client secret.
2. **What is known already.** Read the product's rules for this skill (the command above) and
   `node scripts/crash.ts <product> <platform> show`: the last reading names the source and the definition used, so
   the next one is read the same way and the two can be compared. A reading from another source or by another
   definition is not comparable: keep to the earlier one unless the user says to change, and say so in `note`.
3. **First reading of a product and platform** (no profile rule, no earlier reading): ask the connector which
   databases the signed-in account may read, find where this product's crashes and sessions are (*Sources* below),
   read one small day first, and tell the user the source and the definition of a session and of a crash before
   saving. Then write them into `library/<product>/profile/crash-rate.<platform>.md` (source, product name as the
   source spells it, definitions, any filter such as internal IPs or a build whitelist), so the next reading needs no
   questions.
4. **Read.** One period of seven full days ending yesterday, or the day before where the profile says yesterday is
   still filling in (the source's own time zone; say which in `definition`). Name the product, platform and dates in
   every query: a query without them scans a year of logs. Keep each query's `query_execution_id` and megabytes
   scanned, where the source gives them. Four things, each with sessions, crashes, users and the users a crash
   reached (`affected_users`) where the source has them:
   - **per app version** (and per build where the source has builds): the versions with the most sessions;
   - **the whole app** in the period (`app`): every version, not the sum of the rows;
   - **the whole app per day** for the last 30 days (`daily`): the Week and Month views of the trend;
   - **the whole app per full ISO week** (`weekly`, 「2026W49」, the source's own weekly users, never a sum of
     days): the Year and All views. The first reading takes two years; later ones only the weeks since the last
     reading (the page merges the days and weeks of every saved reading);
   - **the current release, the one before it and the other released versions of the roadmap, per day** from each
     one's launch for 31 days (`releases`, the current one first, then the one before, at most eight; the first two
     are the chart, all of them give the Released versions tab its first 7 and 30 days): the current release is the newest version with a real share of sessions, the one before is
     the version it replaced; a release's `launched` is the first day it reached the profile's user count (read
     further back when the earlier release began before the days read).
5. **Save.** `node scripts/crash.ts <product> <platform> template` prints the draft's shape. Write the draft as a JSON
   file outside the repo (the session's scratch folder), then
   `node scripts/crash.ts <product> <platform> save <draft.json> --by "Claude"` (or `"Codex"`, or the person's
   name). A row needs `rate` (percent, as the source gives it) or both `sessions` and `crashes`; `definition` and
   `note` are written in both languages. The script refuses a draft with every problem named: fix them and save again.
   Never save a figure that was not read from the connector in this session: no estimates, no carried-over rows.
   Build the draft from the connector's answers with a script, never by retyping figures (a reading is hundreds of
   numbers).
6. **Look.** Open the Dashboard's last tab for that product and platform (`?prod=<product>&plat=<platform>&tab=live`
   on the pages server) and read it once in both languages. Tell the user, in two or three sentences: the whole
   app's crash-free users and how it moved since the reading before, the version most users are on, and whether the
   current release runs above or below the one before it at the same days since launch.

**What the page leads with (2026-12-10).** Crash-free users (users with no crash ÷ users), the figure Firebase, Play
Console and App Store use, for the whole app and for the version most users are on; crashes ÷ sessions stays beside
it. Each version shows its share of the app's sessions and a version under 1% is folded away, so a handful of
crashes on an old version does not read as the worst problem. A reading with no users or `affected_users` still
shows, by its crash rate alone. There is no target line: the threshold is the team's to give (then it goes in the
product's profile and on the page).

The readings stay on the computer that serves the pages (`~/.spec-agent-v2/crash/`, never committed): what the
connector returns is what the signed-in person may read. Nothing of them goes into a table, an eBug or the repo.

### Sources

From the team's guide (2026-12-08). The connector's own answer is the authority: tables and permissions change.

| Source | Holds | Use it for |
|---|---|---|
| UNO, the desktop products' usage log (`ceipdb.unolog_<year>`) | opens, users, crashes, version, build, SR, country | desktop crash rate: crashes ÷ opens |
| Crash report (`crash_report`) | each product's crash summary tables | a product's crash figures where UNO does not cover it |
| Countly (`countly`) | app events | mobile apps, where the crash summary has no session count |
| GA4 (a shared read-only account) | traffic and funnels of sites and mobile apps | sessions and users of a mobile app; sampled on large properties (say so in `note`) |

The guide's worked example for a desktop product: an open is `event_value = 'CEIPU_Open'`, a crash is
`event_name = 'BOOMERANG_SESSION_SUCCESS'` with `event_value = '0'`, the crash rate is crashes ÷ opens, and the day's
users are its distinct `uuid`. The guide gives no definition for a mobile app: find it with the connector and
confirm it with the user (step 3).

### Never

- Never send a notification, create a schedule or an alert rule with the connector unless the user asks for exactly
  that in this conversation: each one messages people and runs a paid query on every check.
- Never query without a product and a date range, and never widen a query to get past a refusal: a refused table is
  outside the account's permission. Say which table was refused and stop.
- Never write a figure from memory, from the guide's examples or from an earlier conversation.

## Known bugs

The pages server takes the snapshot every Monday at 08:00 Taipei, as the team's report runs, with this computer's eCL
token; one that was off on Monday takes it when it next runs, and each point sits on the day its data was read. The
page has no refresh button. `node scripts/known-bugs.ts all snapshot` takes a due snapshot by hand.
The tab keeps the team's weekly eBug report's format: one point per ISO week (「2026W50」) with the report's five
figures (S1+S2 RD only, S1+S2, open over 3 months, S1+S2+S3+S4, S3+S4), drawn as a line per figure, the two S1+S2
lines against the report's forecast (`product.json` › `<platform>` › `ecl_report`: start and final S1+S2, the number
of weeks and the start day, copied from the team's configuration). Each read writes this week's point and the list
as it stood then (the snapshot); a second read in the same week replaces both, earlier weeks stay.

From a session: `node scripts/known-bugs.ts <product> <platform>` reads eCL now (this week's point and snapshot)
and prints the report's figures and the list by severity, by where the bugs stand and by version (`--json` for the
list, `--cached` for the last reading without asking eCL). Past weeks cannot be read back from eCL (it keeps no
status history a count could be rebuilt from): the line starts at the first read and never carries an estimate.

The section is the team's weekly eBug report, counted and laid out as that report is (user, 2026-12-11, with a page of
it: "dashboard's ebug report should be similar to this"). The current version is the next GM on the roadmap and its
project the eCL project whose name carries it (「Generic v17.0」, the report's 「current: 17.0」). Counted are the valid
S1 to S4 bugs that wait for RD, are with RD or are proposed to postpone, in the report's projects: the team's list
where the product has it (`product.json` › `<platform>` › `ecl_projects`), else, inferred from the report page, the
projects named like the current one of this major version and the one before, with the current version counted from
the day after the last GM before it (an inferred list is said on the page). A bug new in the current version is in
no figure, by the report's Moved-From and found-in-version checks; those are listed apart.
The page shows the report's five sections with their charts and, for each, Current, Others and each one's postponed
with their eBug lists.

The team's list and the version's start come from the team's configuration, never guessed into `product.json`: where
a product has none, the reading says its list is inferred, and its figures can differ from the team's report by
that. The team's own weekly history is taken in with
`node scripts/known-bugs.ts <product> <platform> import <weekly.json>` (the report's JSON: 「2026W44」 → total, s1_s2,
s1_s2_rd, s3_s4, long_open): figures only, for the weeks no read here made a point.

Reading only: nothing is written to a ticket, and no ticket is commented on, reopened or closed from here.

## Released versions

The tab right of this one (`lib/quality.ts`, `node scripts/quality.ts <product> <platform>`) reads every bug of the
product from eCL with the Monday snapshot and shows, per version of the roadmap: found before GM, what escaped it
(by where it came from: customer service, the forum, QA after the GM), the critical (S1+S2) ones from
customers and whether a hotfix or a later version fixed them, hotfixes, DRE, the shares of S1+S2 and of agent-found bugs, crash-free users over the first
7 and 30 days (from this skill's `releases`) and a light from the KPI thresholds (`product.json` › `<platform>` ›
`kpi`; a team's thresholds are the team's to give, never guessed in).

Why an escaped bug was missed is a judgement, kept in git: `node scripts/quality.ts <product> <platform> escapes`
lists them, and `… tag <BugCode> <case|agent|scope> [--table <product>/<feature>] [--note "…"] --by "<who>"` records
one (case: no case covered it; agent: a case covered it and the run missed it; scope: outside what the table tests).
Before tagging, read the table's cases and the run that should have reached the bug; tag only what that reading
settles, and leave the rest untagged.

Where a bug came from and where its fix went are read from eCL (its project and title tags; its 「Close to build」).
What eCL does not show is a person's to say, on the tab or with `… mark <BugCode> [--source <cs|forum|qa|none>]
[--fix <hotfix|later|open>] [--version <x.y.z>] --by "<who>"` (`--version` adds a bug the list lacks to the version
it escaped; `auto` / `none` take a word back). Mark only what a person told you or a ticket states; never infer a
forum report or a fix version.

What customers reported after a release (the support team's weekly report: the tab's 「CS issues after release」 and
「Top customer concerns」) is the `cs-report` skill's, not read here.

**Hotfix versions.** A version that is not on the Kanban roadmap is a hotfix of the Kanban version before it; both
tabs mark it (`hotfixBase` in `lib/quality.ts`). Nothing in a reading says so: save the versions as they are.
