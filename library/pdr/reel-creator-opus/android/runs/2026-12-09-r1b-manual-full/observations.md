# Observations — R1-b by hand with every run function, 2026-12-09 (17.0.0 2612041, SM-A5560)

- **O-1 (TC-042, as in REQ-007's O-1).** Add Media opened on the 「rc-opus」 album picked in TC-038: the album choice is
  kept when Add Media is opened again, the picks are not (KF-003). Set back to 「All」 in TC-042.
- **O-2 (TC-040).** A toast showed at app start right after `pm revoke` killed the app (log 15:17:12.003, Launcher);
  it came while the run waited for the launch and was not captured on screen, so its words are unknown.
- **O-3 (run).** The credit balance went 51 → 0 at 14:32:57 (`getMemberCreditRemain … totalRemain=0`) with nothing
  generated or bought on this phone: the shared PDRA account (KP-173).
- **O-4 (setup, KP-194).** `uiautomator dump` printed nothing while the scripted run's UiAutomator2 server was still
  running on the phone; `am force-stop io.appium.uiautomator2.server` fixed it (Appium server untouched).
- **O-5 (tooling, not the app).** The pages server's Progress page counted another session's subagent (an AIGC
  Watermark iOS run, e07d85fd…/agent-ad4138a5…) toward this run's tokens, because a `git status` in that transcript
  listed this run folder (`scripts/lib/run-ledger.ts` treats any mention as "names the folder"). It wrote 297 messages
  into `tokens.jsonl` where this run's own session has 68; the file was set back to this session's messages.
