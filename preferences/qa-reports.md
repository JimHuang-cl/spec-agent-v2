# Team preferences: QA Reports and bug verifies

Read before verifying bugs on a TR or writing a QA Report. Part of the team's standing rules (`AGENTS.md` › *Team preferences* is the index and holds
the rules for every session). Each rule is one line: what to do, and where the full rule is; **read the file a line
names before doing the work it covers.** Who asked and why: `AGENTS-HISTORY.md` (same title). Used by: `qa-report`.
Add a new rule here dated, in one line, and put the full rule in the skill or reference file that applies it.

Pointers: *overlay* = `ebug-tr-filer/references/spec-agent-v2-overlay.md`; `conformance*.md` and `source.md` are under
`figma/references/`, `verify.md` and `evidence.md` under `qa-report/references/`, `owner.md` and `entry.md` under
`ebug-draft-generator/references/`; other files are under `spec-agent-v2/`.

- **QA Reports (2026-11-03, REQ-072 / REQ-073).** A TR's QR is written with the `qa-report` skill
  (`scripts/qa-report.ts`): only OK and Fail rows; a bug not fully verified is left off the QR and left alone, never
  filed as NotVerified; a scenario that can no longer be triggered counts as fixed (OK, with a Note); `qr-review.html`
  is approved by the tester before the IF3 Standard Report is filled and saved once.
- **QR review page images (2026-11-30).** Images inline, shown from `http://127.0.0.1:<port>/`, never `file://`;
  every image is checked loaded before hand-over (`qa-report/SKILL.md` step 3).
- **RD's notes before a verify (2026-12-01).** First read RD's newest resolve note and RD's / PM's comments
  (`ecl_query.py rd <codes>`); test the mechanism they name, and try RD's way before holding a bug (`verify.md`).
- **Verify in one journey (2026-11-05, REQ-093).** `/qa-report <TR>` verifies the tester's bugs first when they have
  no verdicts, ordered along the flow in `verify-plan.md`; never a fresh start per bug (`verify.md`).
- **Bug verify against today's spec (2026-11-05, REQ-091 / REQ-098).** Check the bug's Expect Result against the
  current spec in the repo first; a build that does what the bug expected is OK even with a question open
  (`verify.md` › *Expected = today's spec*).
- **Not as expected = Fail (2026-12-17).** A result that does not follow the bug's Expect Result, or what any comment in
  the bug says it should do, is not fixed: Fail, never Hold or a question, also when only part is left. Exception: RD's
  note asks to file that part separately and the rest is fixed → OK with a Note, and the separate ticket is drafted in
  the same job (`verify.md` › *Not as expected = Fail*).
- **Side effects of a fix (2026-11-06, REQ-102).** A bug judged fixed is also checked as it looks, everywhere the fix
  shows, from the screenshot; findings go under Other observations (`verify.md` › *Side effects of the fix*).
- **Evidence on each eBug (2026-11-05, REQ-099 / REQ-101).** A QR's screenshots and logs are uploaded to each bug
  (`qa-report.ts upload … --send`, before Create, only after the tester approves: uploads cannot be removed) and
  named in its Reason; no ZIP. The one exception to *No comments on existing eBugs*: files only, never a comment
  (`evidence.md`).
- **QR account line (2026-11-05, REQ-100).** Details name the phone's signed-in account as the app's menu shows it,
  with its tier (`Account: … (Premium)`); not signed in is `Not signed in (Free)`, with no sign-in just for the QR
  (`qa-report/SKILL.md` › *Wording*).
