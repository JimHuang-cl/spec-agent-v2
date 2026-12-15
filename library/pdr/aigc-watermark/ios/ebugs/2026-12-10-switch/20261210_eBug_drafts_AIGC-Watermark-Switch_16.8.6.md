# AIGC Watermark (iOS) — eBug drafts, 「Remove AIGC Watermark」 switch shown on 16.8.6, PDR-I 16.8.6 build 190051

**Source:** pdr-spec-agent-v2 run `library/pdr/aigc-watermark/ios/runs/2026-12-09-r2-full/` — round R2 (approved v9 table), 2026-12-09 09:16 → 2026-12-10 13:21 (UTC+8) on QADM_iPhone_17_Air (iPhone 17 Air, iOS 26.2.1), build 16.8.6 (190051) from TestFlight, TR261208-0048, Developer Server, no CyberLink account signed in. Raised on a ruling received 2026-12-10 15:24 in chat (REQ-031): Sam Chang asked whether 「iOS Add AIGC (C2PA) for GenAI features」 includes the watermark because the UI has the toggle; Remus answered 「不應該有UI可以切換，那是bug」 and Sam asked for a bug to be filed.

**Status:** filed 2026-12-10 on the user's decision (`decisions.md`).

**Filed by:** ETHAN_HSU on 2026-12-10 (Creator read back): ISS-AWA-39 → DRI261900P0008 on TR261208-0048 (`filed_bugcodes.json`).

Rules: spec-agent-v2 `ebugs.md` step 1 and the spec agent v2 overlay (one action per Repro step, a Spec Link with its URL on its own line, an image on every entry, no video). Dedupe on the iOS pool only (「PowerDirector Mobile for iOS」).

**What is drafted:** 1 entry, new on iOS (no AIGC or watermark-switch ticket in the iOS pool; the only C2PA ticket is DRI261900P0004, songs signed by Google). The switch was seen on Free, Pro and Pro+ in R2-a (TC-001 – TC-003) and works (TC-006, TC-007).

Legend — Class: Functional / UI / UX · Severity: S1 critical and blocking only, S2 important, S3 moderate, S4 minor · Owner: RD or PM.

---

## 1. ISS-AWA-39 — Menu › Settings shows the 「Remove AIGC Watermark」 switch on 16.8.6, which adds C2PA metadata only  ·  Class: Functional  ·  Severity: S2  ·  Owner: RD

**Report step:** TC-001, TC-002, TC-003, TC-006, TC-007  ·  **Reproduce:** 3/3 (Free, Pro, Pro+)  ·  **Verified on:** 16.8.6.190051

> **QA note — not pasted into eBug.** The roadmap's 16.8.6 item for iOS is 「Add AIGC (C2PA) for GenAI features」 (metadata); the visible watermark 「Result video, image with AIGC Watermark (visible) + 掛上 meta data」 is listed under iOS 17.0.0 (REQ-024, REQ-028). Build 190051 nevertheless shows the row 「Remove AIGC Watermark」 (icon, ⓘ, switch) in Home › ☰ Menu › Settings on every tier, and the TR's RD note says the build ships the AI badge with the switch. Ruling in chat, 2026-12-10 15:24: Remus 「不應該有UI可以切換，那是bug」. The switch is not decoration: with it Off, saved results carry the AI label top-left (first 2 s of a video; KF-017), with it On none; the ⓘ sheet opens too. The ruling names only the switch; whether the label on saved results should also be absent on 16.8.6 was not said, so the entry is about the switch and the Result only states what it does. The R2 rows of the switch (TC-001 – TC-007) passed against the 17.0.0 spec; they stay as they are until the table is told otherwise. No log: nothing fails in the app.

**Short Description:**

```
PDR-I 16.8.6 - [AIAgent] Settings: "Remove AIGC Watermark" switch is shown in Menu though 16.8.6 adds C2PA metadata only
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Tap the Menu button on Home
3. Scroll to 「Settings」
4. Check the rows under 「Settings」

Result:
Settings shows the row 「Remove AIGC Watermark」 with a working switch (Off adds the AI label to saved results).
摘要：設定中出現「Remove AIGC Watermark」開關且可切換（關閉時存檔會加上 AI 標籤）。
{16.8.6_awa39_settings_switch.jpg}

Expect Result:
16.8.6 has no UI to switch the AIGC watermark: the row 「Remove AIGC Watermark」 is not shown.
摘要：16.8.6 不應有可切換 AIGC 浮水印的 UI，不顯示此列。

Note:
Device: iPhone 17 Air / iOS 26.2.1
Spec Link: Jira PDRIOS-722, AIGC watermark and C2PA scope (16.8.6 ships the C2PA metadata only; Remus, 2026-12-10: 「不應該有UI可以切換，那是bug」) -
https://cyberlinkcorp.atlassian.net/browse/PDRIOS-722
<Claude Reviewed>
```

**Images:** `20261210_eBug_drafts_AIGC-Watermark-Switch_16.8.6_images/01_ISS-AWA-39/`

---

## Reconciliation against the report

| Item | Result | Became |
|---|---|---|
| TC-001, TC-002, TC-003, TC-006, TC-007 | Pass (against the 17.0.0 spec) | ISS-AWA-39 (ruling 2026-12-10: the switch should not be in 16.8.6) |

## Owner split

| Owner | Entries |
|---|---|
| RD | 1 |
