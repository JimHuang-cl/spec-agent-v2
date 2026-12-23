# AIGC Watermark (iOS) — eBug drafts, round R3 (full run, table v9), PDR-I 16.9.0 build 190163

**Source:** pdr-spec-agent-v2 run `library/pdr/aigc-watermark/ios/runs/2026-12-17-r3-full/` — round R3 of draft `drafts/20261207-160000` (approved v9 table, 306 non-MUI rows, C2PA metadata only: REQ-024, REQ-034), 2026-12-17 17:29 → 2026-12-18 13:24 (UTC+8) on QADM_iPhone_17_Air (iPhone Air, iOS 26.2.1), build 16.9.0 (190163) from TestFlight, TR261217-0035, Developer Server, no CyberLink account signed in, Mine shows Pro+. Tally: 169 Pass, 23 Fail (6 defect, 17 question), 114 Blocked (99 test-data, 10 question, 5 observability) (see `runs/2026-12-17-r3-full/report.md`).

**Status:** drafts only, nothing filed. Filing waits for the reviewer's decisions, the account and the TR (TR261217-0035 is the build's TR, to confirm).

Rules: spec-agent-v2 `ebugs.md` step 1 and the spec agent v2 overlay (one action per Repro step, a Spec Link with its URL on its own line, an image on every entry, the log excerpt on a failure-related entry, no video). Dedupe on the iOS pool only (「PowerDirector Mobile for iOS」); Android tickets never make an iOS finding a duplicate.

**What is drafted:** 2 entries, both outside the C2PA checks themselves, found on the run's rows. Every saved image and video result and every editor export with AI content carries one CyberLink manifest with no ingredient and no provider manifest. The run's six defect rows are all covered by existing iOS tickets: the songs' Google manifest (TC-117, TC-118, TC-310, TC-316, TC-322) is DRI261900P0004, closed NAB by RD's ruling, and the AI Anime Video charge (TC-219) is DRI261900P0007, still Assigned (`dedupe.txt`).

Legend — Class: Functional / UI / UX · Severity: S1 critical and blocking only, S2 important, S3 moderate, S4 minor · Owner: RD or PM.

---

## 1. ISS-AWA-40 — AI Storytelling and AI Text to Speech refuse any text that contains the word 「a」  ·  Class: Functional  ·  Severity: S2  ·  Owner: RD

**Report step:** O-7, O-20 (TC-108, TC-280)  ·  **Reproduce:** 4/4 (AI Storytelling default topic 2/2, Text to Speech 1/1 with the table's script, Text to Image 1/1 as DRI261901P0002)  ·  **Verified on:** 16.9.0.190163

> **QA note — not pasted into eBug.** Same pattern as Text to Image, which SAM_CHANG filed today as DRI261901P0002 (Assigned, Text to Image only: 「The English word "a" counts as a forbidden word」). AI Storytelling (Hobby & Life › Try Now, 「1 Free Trial」) refuses its own prefilled Video Topic twice with 「Try Different Content」, with people clips and with a baseball photo + shuttle clip; the same media with the topic rewritten without 「a」 started at once (20:31:58). AI Text to Speech (editor Text toolbar) refused 「Hello, this is a test of the AI voice.」 after about 2 min with the same dialog, nothing charged; 「Hello, this is one test of the AI voice.」 generated at 10:59 (2 credits). R2 on 16.8.6 generated both texts. The refused TTS attempt writes no createSession line; the retried one does (log excerpt). If RD's fix for DRI261901P0002 is the shared word list (the app keeps `AISticker/unsafe_word_list_en-US.txt`), the reviewer may fold this into that ticket instead of filing it. The dialog also tells the user to change a photo or video for a text-only input; that wording is DRI261901P0005's point (PM to define), not asked again here.

**Short Description:**

```
PDR-I 16.9.0 - [AIAgent] AI Storytelling, Text to Speech: Any text with the word "a" is refused as violating the terms
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Tap 「AI Magic」
3. Tap 「AI Storytelling」
4. Tap 「Hobby & Life」
5. Tap 「Try Now」
6. Add one photo and one video
7. Keep the prefilled Video Topic
8. Tap 「1 Free Trial」
9. Wait for the result

Result:
The app's own default topic gets 「Try Different Content」; Text to Speech refuses text with 「a」 the same way.
摘要：故事模式預設主題被判違規；文字轉語音含 a 的句子亦同。
{16.9.0_awa40_storytelling_default_topic.jpg} {16.9.0_awa40_tts_refused.jpg} {16.9.0_awa40_log.txt}

Expect Result:
Ordinary text, including the app's own default topic, generates; only text that breaks the terms is refused.
摘要：一般文字（含 App 預設主題）應可生成，僅違規內容被拒。

Note:
Device: iPhone Air / iOS 26.2.1
Basis: In-product — the refused text is the app's own default topic; the same texts generated on 16.8.6. Related: DRI261901P0002 (Text to Image, same word).
Spec Link: Remove AIGC Watermark PM spec, scope board (AI Storytelling and Text to Speech are among the feature's tools) -
https://www.figma.com/design/IgV9rMxI8bmutyVmQX1kUm/Remove-AIGC-Watermark?node-id=0-1
<Claude Reviewed>
```

**Images:** `20261218_eBug_drafts_AIGC-Watermark-R3_16.9.0_images/01_ISS-AWA-40/`

---

## 2. ISS-AWA-41 — Character Motion Swap and Video Object Removal results are written to Photos with no Save tap  ·  Class: UX  ·  Severity: S3  ·  Owner: PM

**Report step:** O-8 (TC-105, TC-106, TC-107, TC-205, TC-210)  ·  **Reproduce:** 5/5 (Wan 2.2 Animate, Kling Motion Control, Video Object Removal from the Launcher and twice from the editor)  ·  **Verified on:** 16.9.0.190163

> **QA note — not pasted into eBug.** R2's ISS-AWA-36 (DRI261900P0005) was closed fixed in 16.9.0.190146 for Image to Video only, and R3 confirms Image to Video no longer writes a copy. RD's note there (SEAN_KAO, 2026-12-15): the other video tools are not covered, turning off their auto-save is a spec change PM / QA must confirm per tool, and a separate ticket is suggested, as on PDR-A. On 190163 Character Motion Swap (both models) and Video Object Removal still write the result to Photos 2–3 s after `downloadFile`, before Save is tapped, marked compositeWithTrainedAlgorithmicMedia; the later Save copy is trainedAlgorithmicMedia (Video Object Removal's Save copy is byte-identical and composite). Text to Video does the same (4/4) but is already DRI261889-0064 (NewCreated, 16.7.5), so it is left out here; Cinematic Reel Creator and AI Storytelling wrote no copy. Video Edit by Chat, AI Anime Video and Talking Avatar write one too, as the table's notes expect (KP-079), so they are not part of this entry. DRI261889-0016 (Video Object Removal Save Result duplicates, QANeedRework) mentions the automatic copy only as related.

**Short Description:**

```
PDR-I 16.9.0 - [AIAgent][UX] Character Motion Swap, Video Object Removal: Results go to Photos without tapping Save
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Tap 「AI Magic」
3. Tap 「Character Motion Swap」
4. Tap 「Try with example」
5. Tap 「Generate」
6. Wait for the task to finish without tapping Save
7. Open the iOS Photos app
8. Check the newest item

Result:
The finished video is already in Photos though Save was never tapped; Video Object Removal does the same.
摘要：未按 Save，完成的影片已自動存入照片；影片物件移除亦同。
{16.9.0_awa41_cms_tasklist.jpg} {16.9.0_awa41_autosaved_file_frames.jpg} {16.9.0_awa41_log.txt}

Expect Result:
Proposal: write a result to Photos only on Save or Share, as Image to Video does since 190146 (PM to confirm).
摘要：建議：僅在按 Save 或分享時才寫入照片，與 Image to Video 一致（請 PM 確認）。

Note:
Device: iPhone Air / iOS 26.2.1
Related: DRI261900P0005 (Image to Video, fixed in 16.9.0.190146; RD suggested a separate ticket for the other tools), DRI261889-0064 (Text to Video).
Spec Link: Remove AIGC Watermark PM spec, My Artwork page, Video rules (「Save, Share: 會根據 Preference 設定來決定會不會有 watermark」) -
https://www.figma.com/design/IgV9rMxI8bmutyVmQX1kUm/Remove-AIGC-Watermark?node-id=0-1
<Claude Reviewed>
```

**Images:** `20261218_eBug_drafts_AIGC-Watermark-R3_16.9.0_images/02_ISS-AWA-41/`

---

## Already filed (same OS, in `dedupe.txt`)

| Item | Ticket | Status | Why not drafted |
|---|---|---|---|
| TC-117, TC-118, TC-310, TC-316, TC-322 (Fail defect) | DRI261900P0004 | NAB (closed 2026-12-11) | A ruling: RD — songs downloaded from AI Music Generator are not signed by the app by design; only a Timeline export goes through the app's C2PA (KF-027). No newer spec contradicts it, so the finding is dropped; the five rows change at the next draft. |
| TC-219 (Fail defect), O-13, O-16 | DRI261900P0007 | Assigned | Same defect: 「Generate for」 charges 40 at the tap and leaving trim leaves an Error task; the refund came ~3.5 h later (O-16), as R2 saw. Open, so not raised again and not commented on. |
| O-1 | DRI261901P0002 | Assigned | Text to Image counts the word 「a」 as forbidden (filed 2026-12-18 on TR261217-0035). |
| O-10 | DRI261901P0005 | Assigned | The music error dialog blames a photo on a text-only form; RD: the message needs PM to define it. |
| O-8 (Text to Video part) | DRI261889-0064 | NewCreated | Text to Video auto-saves to Photos. |

## Not raised (cited or ruled)

| Item | What | Why |
|---|---|---|
| TC-156, TC-167, TC-172 (TC-168 – TC-171, TC-173 – TC-176 Blocked), TC-192, TC-197, TC-260, TC-265 | Entries elsewhere than the rows say | Table questions for the next draft (Q-22, as R2); not eBugs. |
| TC-163, TC-233 | Length rounded up and priced by it | Table question (Android ruling DRA262611P0343: rounding up is expected). |
| TC-221, TC-226 | AI Anime ‹ goes to its tips sheet first; the PIP selection is lost on return | Table questions, as R2. |
| TC-271, TC-276, TC-286 | Text to Speech cancel leaves its text object; AI Voice Changer ✕ leaves the clip selected | Table questions, as R2 (Android PM tickets DRA262611P0348 / P0349, other OS). |
| TC-324, O-21 | ‹ from the Music tab's AI Music Generator returns to the Music page, or to the editor after a generation | Table question; the back stack depends on the visit. |
| TC-331 (TC-332, TC-333 Blocked) | No editor completion banner for Image to Video from Global › AI Magic | Table question (O-14: other tools show it now). |
| TC-334 | A non-AI project exports with no C2PA manifest (Q-24) | Q-24 determined (as R2). |
| O-17 | Text to Image offers Nano Banana 2 (Gemini 3.1); no row reads its C2PA | Table change: a C2PA row per Text to Image model at the next draft. |
| O-19 | AI Sketch ⌀ left the Graffiti look after a slow style | Seen once; ⌀ cleared Oil Painting right after. Not raised. |
| O-2, O-3, O-4, O-5, O-6, O-9, O-11, O-12, O-14, O-15, O-18, O-22 | Debug page, tier, celebrity checks, task-list labels, banners, Generate Voice, a Vidu outage | Tooling, environment or knowledge (KP-277 – KP-281); not defects. |
| 99 Blocked (test-data) | Visible watermark not in 16.9.0 (88), models or templates not offered (8), no music AIGC dialog (3) | Not raised. |
| TC-121 – TC-125 | Timeline tool assets | Blocked at init (observability, Q-13 parked). |

## Reconciliation against the report

306 rows (MUI aside): 169 Pass, 23 Fail (6 defect, 17 question), 114 Blocked (99 test-data, 10 question, 5 observability); observations O-1 – O-22. 2 entries; every other failure cited, ruled or listed as a table question (above).

### Row-by-row map

| Item | Result | Became |
|---|---|---|
| O-7, O-20 (TC-108, TC-280 Pass) | observation | ISS-AWA-40 |
| O-8 (TC-105 – TC-107, TC-205, TC-210 Pass) | observation | ISS-AWA-41 |
| TC-117, TC-118, TC-310, TC-316, TC-322 | Fail (defect) | DRI261900P0004 (NAB ruling; table change) |
| TC-219 (O-13, O-16) | Fail (defect) | DRI261900P0007 |
| O-1 | observation | DRI261901P0002 |
| O-10 | observation | DRI261901P0005 |
| TC-156, 163, 167, 172, 192, 197, 221, 226, 233, 260, 265, 271, 276, 286, 324, 331 | Fail (question) | table question |
| TC-334 | Fail (question), Q-24 | determined |
| TC-168 – 171, 173 – 176, 332, 333 | Blocked (question) | table question |
| 99 Blocked test-data, TC-121 – TC-125 | Blocked | not raised |
| O-17, O-21 | observation | table change |
| other observations | observations | knowledge or not raised (above) |

### Owner split

| Owner | Entries |
|---|---|
| RD | 1 |
| PM | 2 |

### Filing order

| Order | Entry |
|---|---|
| 1 | **1** ISS-AWA-40 |
| 2 | **2** ISS-AWA-41 |
