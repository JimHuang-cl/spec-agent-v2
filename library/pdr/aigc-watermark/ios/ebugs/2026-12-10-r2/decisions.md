# Review decisions — AIGC Watermark iOS R2, 2026-12-10 (pasted by the user from the review page)

Account: ETHAN_HSU
Method: API
Source tag: [AIAgent]
TRCode: TR261208-0048

| # | ISS | Sev | Belong | Type | Action | Short Description | Note |
|---|---|---|---|---|---|---|---|
| F-1 | ISS-AWA-34 | 2 | RD | Functional | file | PDR-I 16.8.6 - [AIAgent] Video Edit by Chat: Happy Horse charges 108 for a 6 s clip under "Charge 8 credits per second" |  |
| F-2 | ISS-AWA-35 | 3 | RD | Functional | file | PDR-I 16.8.6 - [AIAgent] AI Music Generator: Generated songs carry Google's C2PA manifest instead of CyberLink's |  |
| F-3 | ISS-AWA-36 | 3 | PM | UX | file | PDR-I 16.8.6 - [AIAgent][UX] Image to Video: Finished results are written to Photos without tapping Save |  |

F-3 carries `[UX]`, BugBelong PM: PM decision recorded on the review page (overlay rule 5).

F-4 (ISS-AWA-37) and F-5 (ISS-AWA-38) are not part of this filing: being rechecked on the phone (未結案). Their
entries in `upload/bodies.json` and the drafts are left as they were; this filing used the filtered copies
`upload/bodies.F1.json` (first ticket) and `upload/bodies.F1-3.json` (the three).

## Filed 2026-12-10 (API, Creator ETHAN_HSU read back, template PowerDirector iOS 16.8 / 23156, due 2026-12-17)

- F-1 → DRI261900P0003 (3 files) · F-2 → DRI261900P0004 (2 files) · F-3 → DRI261900P0005 (3 files)
- Logs: `create-dryrun.log`, `create.log`, `upload.log`, `readback.log`; record: `filed_bugcodes.json` / `.md`.
- OS Language still to be ticked on each ticket's web edit form (the API cannot set it).

## F-4 and F-5 after the recheck — decided by the user 2026-12-10

| # | ISS | Sev | Belong | Type | Action | Short Description | Note |
|---|---|---|---|---|---|---|---|
| F-4 | ISS-AWA-37 | 3 | RD | Functional | file | PDR-I 16.8.6 - [AIAgent] AI Cartoon: A style that times out leaves the photo unchanged with no error message | Recheck CONFIRMED 3/3 (Wi-Fi off during 「Working our magic...」, getSessionStatus −1009); Result broadened to a failed status request (timeout or connection lost) |
| F-5 | ISS-AWA-38 | 3 | RD | Functional | file | PDR-I 16.8.6 - [AIAgent] AI Anime Video: Leaving trim after Generate takes 40 credits with no warning; Retry charges again | **Short Description changed from the draft, approved by the user 2026-12-10 (「Yes, file corrected」)**; "Retry does nothing" and the ~3 h refund dropped from the body; DRI261882-0009 named as related |

- F-4 → DRI261900P0006 (5 files) · F-5 → DRI261900P0007 (6 files); Creator ETHAN_HSU read back, template PowerDirector iOS 16.8 (23156), due 2026-12-17.
- F-4's Result sentence: "The panel closes, photo unchanged, with no error or retry when its status request fails (timeout or connection lost)."
- F-5's Result sentence was shortened from the approved wording to fit the 120-character check: "40 credits are taken at Generate; leaving trim shows no warning and leaves an Error task whose Retry asks for 40 again."
- OS Language still to be ticked on both (the API cannot set it). No existing ticket was commented on.
