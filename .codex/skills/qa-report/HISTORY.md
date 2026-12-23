# Why the rules exist

Provenance for the rules in this skill: who asked and what went wrong. Not needed to write a QR; read it when a rule
looks arbitrary. Add a line here, not in the instructions, when a rule changes. `scripts/skill-lint.ts` does not
check this file, so it may name products, features and tickets.

| Date | Rule | What showed it |
|---|---|---|
| 2026-11-03 | Only OK and Fail on a QR; Hold is left off; an untriggerable scenario is OK (REQ-072 / REQ-073) | User; first filing QR261103-0039 on a PDR-A TR (template 14564) |
| 2026-11-03 | Evidence ZIP on the QR (REQ-074), retired 2026-11-05 (REQ-101) | Kept only for the old drafts QR261103-0042 and QR261105-0035. The agent filled the upload input by serving the ZIP on 127.0.0.1 with CORS for ecl.cyberlink.com and `Access-Control-Allow-Private-Network: true`, fetching it in the form page (`targetAddressSpace: 'local'`), setting the `File` through a `DataTransfer` and comparing the listed link's SHA-256 |
| 2026-11-05 | Expected = today's spec (REQ-091) | No run between 10/29 and 11/05 did the Figma change check, and PM had redrawn 18 boards and added 5 |
| 2026-11-05 | Verify in one journey (REQ-093) | User: never a fresh start per bug |
| 2026-11-05 | Does what the bug expected = pass (REQ-098) | User |
| 2026-11-05 | Evidence on each eBug, no ZIP (REQ-099 / REQ-101) | Tested on DRA262610P0388 in Fail status: six files added, credited to the tester, no Activity Log line, status and handler unchanged; the same on the seven Close bugs of QR261105-0035 |
| 2026-11-05 | Account line (REQ-100) | User: `Account: cltqauiap2@gmail.com (Premium)`, read from the Launcher ☰ menu |
| 2026-11-06 | Side effects of the fix (REQ-102) | DRA262610P0354 passed because the new 「You'll have N left」 line was in the page source, but its screenshot showed it grey on the blue Create storyboard card (1.6:1), filed by another tester as DRA262611P0038 |
| 2026-11-13 | PhotoDirector Android team template; not signed in is written as such | User; QR261113-0020 (template 14830). The text-only rule was not adopted outside PHD-A (user, 2026-11-26) |
| 2026-11-25 | RD's resolve note drives the check on PhotoDirector Android | User; P0074 (no 20 cap after "ux modify") |
| 2026-11-30 | Review page served from 127.0.0.1, images inline | TR261128-0002's 4 MB page would not open as `file://` |
| 2026-12-01 | RD's notes on every product: resolve note and RD / PM comments (`ecl_query.py rd`), root cause tested | User: the PDR verify of TR261130-0104 held P0417 because no scene failed, while RD's comment said X → Leave anyway during any regenerate reaches it; the resolve-note step had been on for PHD-A only |
| 2026-12-01 | Skill split into references; product templates moved to `library/<product>/profile/qa-report.md` | Skill review |
| 2026-12-17 | Not as expected = Fail (REQ-042, reel-creator-ai-transition) | User: "if the results doesn't follow the expected result or any comments in the bug, it's not fixed and should be a fail". The verify of TR261216-0056 held DRA262612P0164 / P0165 for a decision: the dialog title was fixed, the two template names were not, and RD's note asked for a separate PM ticket. It replaces 「an open question means Hold」 for a build that differs |
| 2026-12-17 | Exception to *Not as expected = Fail*: RD asks to split the part left (REQ-043); correcting a filed QR | QR261217-0016 failed DRA262612P0164 / P0165 although RD's note asked for a separate PM ticket; RD objected the same hour (「這是另外的問題，我這邊修不到，請另開給PM，不是直接failed」), and DRA262612P0154 with the same note had been closed the day before. User: "do both, and modify the QR" |
