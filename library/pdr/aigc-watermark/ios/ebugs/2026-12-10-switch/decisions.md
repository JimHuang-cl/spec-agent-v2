# Review decisions — AIGC Watermark iOS, 「Remove AIGC Watermark」 switch on 16.8.6, 2026-12-10

The user answered the question 「File it on TR261208-0048 as ETHAN_HSU, Sev 2, RD, Functional?」 with 「Yes, file it」.

Account: ETHAN_HSU
Method: API
Source tag: [AIAgent]
TRCode: TR261208-0048

| # | ISS | Sev | Belong | Type | Action | Short Description | Note |
|---|---|---|---|---|---|---|---|
| F-1 | ISS-AWA-39 | 2 | RD | Functional | file | PDR-I 16.8.6 - [AIAgent] Settings: "Remove AIGC Watermark" switch is shown in Menu though 16.8.6 adds C2PA metadata only |  |

## Filed 2026-12-10 (API, Creator ETHAN_HSU read back, template PowerDirector iOS 16.8 / 23156, due 2026-12-17)

- F-1 → DRI261900P0008 (1 file), Sev 2, RD, BugNeedReview, build 190051.
- Logs: `create-dryrun.log`, `create.log`, `upload.log`, `readback.log`; record: `filed_bugcodes.json`.
- OS Language still to be ticked on the ticket's web edit form (the API cannot set it). No existing ticket was commented on.
