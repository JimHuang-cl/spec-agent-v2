# Reel Creator — AI Transition — Android — R2 eBugs filed 2026-12-11

Creator ETHAN_HSU (read back) · method API (create + attachment upload) · source tag [AIAgent] · TR [TR261210-0057](https://ecl.cyberlink.com/IF3/tr/BPM/FormView/TR261210-0057) · 17.0.0 build 2612101 (TR header 「17.0.0.2612101 (Deluxe) for CyberLink 6 Languages (R3)」, PowerDirector Mobile for Android, re-read before filing) · Stage server · template Generic v17.0 (23178), the TR's own · due 2026-12-16 (the TR's due date) · decisions: `decisions.md` (pasted by the user, 2026-12-11)

Round R2 (`runs/2026-12-11-r2-full/report.md`).

**Reviewer changes against the drafts:** Severity S3 → S2 on ISS-RCAT2-02 and ISS-RCAT2-04; everything else as drafted.

**Read back:** Creator, severity, belong, type tag, TR, version 17.0.0, build 2612101 and template match what was sent; every cited attachment is on its page (`ecl_if3.py files`). Status 「BugNeedReview」. Format check before filing: 0 errors, 0 warnings. Dedupe re-run just before filing: no new candidate since the wrap-up (`dedupe-query-prefile.txt`; `dedupe.txt` keeps the matches left unfiled). No existing ticket was commented on.

**Still to do on the web form:** OS Language (the API cannot set it).

| BugCode | Card | Sev | Belong | Files | Short Description |
|---|---|---|---|---|---|
| [DRA262612P0188](https://ecl.cyberlink.com/IF3/ebug/BPM/FormView/DRA262612P0188) | F-1 ISS-RCAT2-01 | 3 | RD | 2 | PDR-A 17.0.0 - [AIAgent] Reel Creator: Template preview volume icon and sound disagree after swiping templates |
| [DRA262612P0189](https://ecl.cyberlink.com/IF3/ebug/BPM/FormView/DRA262612P0189) | F-2 ISS-RCAT2-02 | 2 | RD | 3 | PDR-A 17.0.0 - [AIAgent] Reel Creator: 「Photos & Videos」 task card shows no time left and an empty bar for 12 min |
| [DRA262612P0190](https://ecl.cyberlink.com/IF3/ebug/BPM/FormView/DRA262612P0190) | F-3 ISS-RCAT2-03 | 3 | RD | 2 | PDR-A 17.0.0 - [AIAgent] Reel Creator: 「Photos & Videos」 reel takes 12 min 51 s on average, over the 5 min limit |
| [DRA262612P0191](https://ecl.cyberlink.com/IF3/ebug/BPM/FormView/DRA262612P0191) | F-4 ISS-RCAT2-04 | 2 | RD | 2 | PDR-A 17.0.0 - [AIAgent][UI] Editor: Time reads past the project end (00:07/00:05) after a Reel Creator reel |
