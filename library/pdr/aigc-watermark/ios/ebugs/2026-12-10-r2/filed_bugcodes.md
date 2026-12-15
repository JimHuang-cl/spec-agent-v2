# AIGC Watermark iOS — R2 eBugs filed 2026-12-10

Creator ETHAN_HSU (read back) · method API (create + attachment upload) · source tag [AIAgent] · TR [TR261208-0048](https://ecl.cyberlink.com/IF3/tr/BPM/FormView/TR261208-0048) · 16.8.6 build 190051 (TR header 「16.8.6.190051 (Deluxe)」, PowerDirector Mobile for iOS, re-read before filing) · template PowerDirector iOS 16.8 (23156), the TR's own · due 2026-12-17 · decisions: `decisions.md` (user, 2026-12-10)

Round R2 (`runs/2026-12-09-r2-full/report.md`).

**Reviewer changes against the drafts:** none; Short Descriptions, severities, owners and types as drafted. F-3 is `[UX]`, BugBelong PM (PM decision on the review page).

**Read back:** Creator, severity, belong, type tag in the Short Description, TR, version 16.8.6, build 190051 and template match what was sent; every attachment is on its page (`ecl_if3.py files`). Status 「BugNeedReview」. Format check before filing: 0 errors, 0 warnings (filtered copy `upload/bodies.F1-3.json`). No existing ticket was commented on.

**F-4 and F-5, filed later the same day (14:20, 14:21) after their recheck** (`runs/2026-12-10-recheck/`, 16.8.6.190051): bodies rewritten from the recheck repro, recheck frames red-boxed, filtered copies `upload/bodies.F4.json` / `bodies.F5.json` (format check 0 errors; F-5 one warning, Short Description 122 chars as approved). Logs: `create-dryrun.F4.log`, `create.F4.log`, `upload.F4.log`, `readback.F4.log`, `create-dryrun.F5.log`, `create.F5.log`, `upload.F5.log`, `readback.F4-5.log`. F-5's Short Description is the user's corrected wording (2026-12-10).

**Still to do on the web form:** OS Language on all five tickets (the API cannot set it).

| BugCode | Card | Sev | Belong | Type | Files | Short Description |
|---|---|---|---|---|---|---|
| [DRI261900P0003](https://ecl.cyberlink.com/IF3/ebug/BPM/FormView/DRI261900P0003) | F-1 ISS-AWA-34 | 2 | RD | Functional | 3 | PDR-I 16.8.6 - [AIAgent] Video Edit by Chat: Happy Horse charges 108 for a 6 s clip under "Charge 8 credits per second" |
| [DRI261900P0004](https://ecl.cyberlink.com/IF3/ebug/BPM/FormView/DRI261900P0004) | F-2 ISS-AWA-35 | 3 | RD | Functional | 2 | PDR-I 16.8.6 - [AIAgent] AI Music Generator: Generated songs carry Google's C2PA manifest instead of CyberLink's |
| [DRI261900P0005](https://ecl.cyberlink.com/IF3/ebug/BPM/FormView/DRI261900P0005) | F-3 ISS-AWA-36 | 3 | PM | UX | 3 | PDR-I 16.8.6 - [AIAgent][UX] Image to Video: Finished results are written to Photos without tapping Save |
| [DRI261900P0006](https://ecl.cyberlink.com/IF3/ebug/BPM/FormView/DRI261900P0006) | F-4 ISS-AWA-37 | 3 | RD | Functional | 5 | PDR-I 16.8.6 - [AIAgent] AI Cartoon: A style that times out leaves the photo unchanged with no error message |
| [DRI261900P0007](https://ecl.cyberlink.com/IF3/ebug/BPM/FormView/DRI261900P0007) | F-5 ISS-AWA-38 | 3 | RD | Functional | 6 | PDR-I 16.8.6 - [AIAgent] AI Anime Video: Leaving trim after Generate takes 40 credits with no warning; Retry charges again |

| Feature | Platform | AI Found # | Created # | Known # |
|---|---|---|---|---|
| AIGC Watermark | iOS | 5 | 5 | 0 |
