---
name: qa-report
description: Write and file the QA Report (QR) for a CyberLink Testing Request after verifying its eBugs — OK / Fail per bug (anything not fully verified is left off), readable Test Result Details naming the phone's signed-in account, each bug's screenshots and logs uploaded to that eBug and named in its Reason (no ZIP), a review page the tester approves, then the IF3 「Create QA Report」 form (Standard Report) filled, saved once and read back. Use when the user asks to create, write, draft or file a QR / QA Report for a TR, or to report verification results on a TR. Includes verifying the tester's bugs on the TR's build first when no verdicts exist yet: one ordered journey that checks every bug where the flow reaches it, not a fresh start per bug.
---

# QA Report for a Testing Request

**Before starting (2026-12-08).** Team preferences: `preferences/qa-reports.md`, and `preferences/runs.md` when
bugs are verified on a phone (repo root; read first). Knowledge: read
`node scripts/knowledge.ts <product>/<feature> <platform> --for verify` once before the verify journey (how-tos,
debug switches, quirks and decisions; `<product>` alone when the TR spans features); park any fact the work shows that no spec states (how the app behaves, a debug switch, a quirk, an element id, a ruling) the same turn with `node scripts/knowledge.ts <product>/<feature> inbox add "<text>" --from "<who, where>"`; never process it mid-task (the `domain-knowledge` skill does, at the wrap-up or when asked).

A QR is the tester's answer on a TR: one Standard Report per tester per round, one State (OK / Fail) and Reason per
eBug, plus a free-text summary. Saving it changes the TR's verify list (Pass / Fail / Not yet verified) and can move
each eBug's workflow, so it is filed only after the tester approves the exact text.

**No comments on existing tickets still holds** (`ebug-tr-filer/references/spec-agent-v2-overlay.md` rule 6): a QR is the
one sanctioned way to report results on existing eBugs, and only when the user asks for it in chat. Never add eBug
comments, reopen tickets or edit a QR to "fix" something after saving on your own; a correction is made only when the
user asks for it (`references/form.md` › *Correcting a filed QR*).

**After a verification on a device (2026-12-10).** Once the TR's bugs were verified on a phone (and again once the
QA Report is filed), the last step is the `whats-next` refresh of that product and platform's 「To do」 summary (one
fresh subagent briefed "Refresh the To do summary of <product> <platform> per the whats-next skill"), as after every
test on a device.
## Read first

**The product's own rules:** `node scripts/profile.ts <product> qa-report`. A product's team may have its own QR
template, scope (whose bugs are verified), wording and form details; where its profile differs from this skill, the
profile wins. `product.json` › `<platform>` holds the Test Result prefix (`qr_prefix`, else `short_prefix`), the
Standard Report template (`qr_template_id`) and a team template style the script knows (`qr_style`).

## Inputs

- The TR (`ecl_query.py tr <TR>`): product, build, the verify list and its creators. "My bugs" = rows whose Creator
  is the tester, unless the user or the product profile names another scope.
- A verification run with a verdict, screenshots and logs per bug
  (`library/<product>/<feature>/<platform>/runs/<date>-<tr>-verify/`, `result*.md`). Every verdict must have been seen
  on the TR's build; a bug never checked is not on the report. **When no verdicts exist yet, verify first:**
  `references/verify.md`.
- RD's notes on every bug in scope, read before the plan (`ecl_query.py rd <BugCode…> --json`): the newest resolve
  note's root cause and Solution, and RD's and PM's comments. The root cause says what to test
  (`references/verify.md` › *RD's notes: root cause first*).
- The QRs other testers already filed on the TR (links in the TR's 「QA Report」 list): read one or two for the team's
  current wording before drafting.

## Verdicts

| Result | When | Reason on the form |
| --- | --- | --- |
| OK | Every path the original eBug names is fixed on this build (it does what the bug's Expect Result says), **or the scenario can no longer be completed or triggered by any means** (flow or control removed, input capped so the state cannot be reached) | `Verified OK with build (v<version.build>) on <device> / <OS>`, plus one `Note:` line when it needs one: why the scenario cannot happen any more, or a fix that is the spec's fallback |
| Fail | Any original symptom still happens, **or the build does not do what the bug's Expect Result or a comment in the bug says** (*Not as expected = Fail*, below) | first line `Verify Fail with build (…) on …`, then `Result:` and `Expected Result:` (one or two plain sentences each), then the evidence |
| Hold | Anything not fully verified: a path not checked, a fixture missing, a run stopped | **not on the QR at all** (not in the bug rows, not in Details); the bug is left alone and stays "Not yet verified" on the TR |

**Not as expected = Fail (user, 2026-12-17).** A checked bug whose result does not follow its Expect Result, or what a
comment in the bug says it should do, is not fixed: Fail, without asking, also when only part of it is left. **One
exception (user, 2026-12-17):** RD's note in the bug asks for the part that is left to be filed separately, and everything
else is fixed: OK with a `Note:`, and the separate ticket is drafted in the same job (`references/verify.md` › *Not as
expected = Fail*).

Never file NotVerified on a QR. Before calling something unreachable, try every way into it (the way RD's notes name, other entry
points, real input by hand, other tiers); "the automation can't do it" is not unreachable. A row is never held to save
in-app credits: check every path the bug names (`preferences/runs.md` › *Credits*).

A new problem seen while verifying never fails the original bug; it goes under *Other observations* (and is filed
through `ebug-tr-filer` only if the user asks).

## Steps

1. **Draft.** Write `qr-draft.json` in the run folder (shape: `scripts/qa-report.ts` › `Draft`; the product profile
   names a filled example). One row per bug in scope, including Hold rows. When the bugs were verified on several
   phones, each row's `device` names its own phone (its Reason's first line); `env.device` lists all of them. `summary` is the one-line Details entry;
   Fail rows take `observed` and `expected` from the eBug's own Result / Expect Result, rewritten for what this
   build does. Use the decisive screenshots only (2–4 per bug), with the log excerpt for timing or charge claims.
   Never put tokens or local paths in any text, and no e-mail except the tested account on the Account line
   (*Wording*). Every file of a row is named `<version.build>_<BugCode>_…` (a frame two bugs share gets a copy under
   each bug's name) and stays under 5 MB (`references/evidence.md`).
2. **Check and render.** `node scripts/qa-report.ts check <draft>` (must pass), then `render` (`qr-review.html`) and
   `text` (every field exactly as it will be typed). Then `upload <draft>` (dry run): it lists, per bug, the files
   that will be added and those already on the page.
3. **Review.** Serve the run folder on this computer (`python3 -m http.server 8765 --bind 127.0.0.1`, background,
   from the run folder) and open `http://127.0.0.1:8765/qr-review.html` in the browser pane, never a `file://` page
   (the pane shows a local file as a static snapshot and refuses a large one). `render` puts every image into the
   page as a 900 px JPEG copy and prints `✗ images not found` for a missing file: fix the draft and render again.
   Before showing it, check in the page that every image loaded (`[...document.querySelectorAll('.imgs img')]` all
   `complete` with `naturalWidth > 0`, after setting `loading = 'eager'`), look at every image yourself, and look at
   the page at about 1100 px and 375 px (spec-agent-v2 `references/page-checks.md`). The user changes verdicts or
   Reasons there and pastes **Copy decisions** back, or approves in chat. Apply the changes to the draft, re-run
   step 2 and get the changed rows approved again. Nothing goes to ECL before a clear "file it" on this exact
   revision. Stop the server once the QR is filed.
4. **File (IF3).** First `node scripts/qa-report.ts upload <draft> --send`: each row's files go on its own eBug and
   `uploaded` records what each page lists; `text` warns while any row is missing. No ZIP goes on the QR. Then open
   the Create form and fill it from `text` (`references/form.md`): the form fields, and in the bug list State and
   Reason only for the approved rows; every other row stays on 「Not Yet Verified」. Read the whole form back against
   `text`, then press the submit button (**Create**) once; never twice. If unsure whether it saved, reload the TR
   and look for a new QR in its list.
5. **Read back.** Open the new `https://ecl.cyberlink.com/IF3/qr/BPM/FormView/<QR>` and compare every field, State
   and Reason with `text`; check each bug's page lists the files its Reason names (`ecl_if3.py files <BugCode…>`).
   Reload the TR: its Pass / Fail / Not yet verified counts must move by the filed rows. Save `qr-receipt.json` in
   the run folder (QR code, URL, time, counts, the files on each bug, any mismatch) and add the QR to the run's
   `result.md` and the request's REQ line.

The first time the form is filled on a new template, record the field names and template id you found in the
product's profile (`library/<product>/profile/qa-report.md`) and `product.json`, so the next filing does not have to
rediscover them.

## Wording

Unless the product profile gives a team template:

- Short Description: `<version.build> - Bug verify report (<TESTER>)`. Test Result:
  `<prefix> - Bug verification [OK=n, Fail=n]` (the script takes the prefix from `product.json`).
- Details are a lettered list like the team's QRs: device, build and how it was installed, server, account, who
  tested (name the AI model when an agent drove the phone), scope, then OK and FAIL lists with one line per bug,
  other observations, and where the evidence is. Held bugs are not mentioned.
- Account: the account the phone is signed in to, as the app's own menu shows it, with its tier:
  `Account: <e-mail> (Premium)`. Read it from the menu at the start of the verify run (it changes when someone signs
  in another account) and write it in the run's `result.md`; never copy it from an earlier run. When the app is not
  signed in and the bugs need no account, write `Account: Not signed in (Free)`; no sign-in just for the QR.
- Reasons in English, short, no test IDs, tool names, timestamps or retry history; the detail lives in the run
  folder. Never write a `.zip` file name in a Reason (ECL links it as a web address). The last line is
  `Evidence: {file.png} {file_log.txt}`, the names of the files on that eBug, like a description (OK rows too).
  Details end with `Evidence: screenshots and logs are attached to each eBug and named in its Reason.`

## References

| File | Read it for |
|---|---|
| `references/verify.md` | Verifying the bugs first: one journey, RD's notes (root cause first), side effects of a fix, judging against today's spec |
| `references/evidence.md` | Uploading each bug's screenshots and logs to that eBug; text-only QRs |
| `references/form.md` | The IF3 Create form: URL, fields, bug rows, what saving does |
| `HISTORY.md` | Why a rule exists: the requests and incidents behind them (not needed to file) |

Paths are relative to this skill's folder (`.claude/skills/qa-report/`, Codex: `.codex/skills/qa-report/`).
