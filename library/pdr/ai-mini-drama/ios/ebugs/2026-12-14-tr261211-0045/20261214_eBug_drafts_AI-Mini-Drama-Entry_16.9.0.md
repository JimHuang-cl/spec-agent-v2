# AI Mini Drama (iOS) — eBug drafts, entry on 16.9.0 build 190090

**Source:** QA Report verify of TR261211-0045, run `library/pdr/ai-mini-drama/ios/runs/2026-12-14-tr261211-0045-verify/` (`result.md`, observation O-1), 2026-12-14 09:05 → 09:30 on iPhone 17 Air / iOS 26.2.1 through Appium/WebDriverAgent, TestFlight build 16.9.0 (190090) installed over 16.8.6, Developer Server, not signed in, tier Pro+ (Pink). Confirmed by hand on the phone by the tester (user, 2026-12-14). 0 credits spent.

**Filed by:** ETHAN_HSU on 2026-12-14 via API on TR261211-0045 (16.9.0 build 190090) — ISS-AMD-76 DRI261900P0015. Decisions: `decisions.md`.

Rules: one action per Repro step, a Spec Link and an image on every entry, the log excerpt on a failure-related one (overlay rules 1–3).

**What is drafted:** the one finding of the verify, which left DRI261897P0024 on Hold (the feature cannot be opened, so the template's name and cover cannot be reached).

Legend — Class: Functional / UI / UX · Severity: S1 critical and blocking only, S2 important, S3 moderate, S4 minor · Owner: RD (build differs from a correct spec), PM (a ruling is needed), PC-Doc (translated copy).

---

## 1. ISS-AMD-76 — AI Mini Drama cannot be opened: the AI Magic tile does nothing and the Home shortcut is gone  ·  Class: Functional  ·  Severity: S1  ·  Owner: RD

**Report step:** O-1 (TR261211-0045 verify)  ·  **Reproduce:** 4/4  ·  **Verified on:** 16.9.0.190090

> **QA note — not pasted into eBug.** AI Magic › AI Mini Drama (`launcher.collectionViewCell.pdrm_launcher_AI_create_AI_Mini_Drama`) ignored a tap on the cell, on the thumbnail and on the fully visible tile, before and after a relaunch, and the tester's own tap by hand; Text to Video beside it opened its intro each time, so the phone and the tab respond. The app log has no line at any of the taps (excerpt attached). Home's shortcut pages no longer list AI Mini Drama (page 1: Image to Video, Character Motion Swap, Cinematic Reel Creator, AI Storytelling, Video Object Removal, Text To Video, Auto Captions, Auto Edit); on 16.8.6 and on the earlier 16.9.0 builds it was the 4th tile (R-001). The Template tab and the Home banners lead elsewhere. Possible cause: the feature switched off for this build or server (the shortcut list is CMS, KP-012), leaving the AI Magic tile visible but dead — RD to say. S1 because the whole feature cannot be opened; lower it if AI Mini Drama is meant to be off in 16.9.0 (then the tile should not be shown). Same OS dedupe: no open iOS eBug on it (search 「Mini Drama」, open only; no bug on build 190090). Not checked on Android.

**Short Description:**

```
PDR-I 16.9.0 - [AIAgent] AI Mini Drama: The AI Magic entry does nothing when tapped and the Home shortcut is missing
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Tap AI Magic
3. Tap AI Mini Drama
4. Check the result

Result:
Tapping AI Mini Drama in AI Magic does nothing and Home has no AI Mini Drama shortcut, so the feature cannot be opened.
摘要：AI Magic 的 AI Mini Drama 點了沒反應，首頁也沒有捷徑，無法進入。
{16.9.0_amd76_ai_magic_tile.jpg} {16.9.0_amd76_home_shortcuts.jpg} {16.9.0_amd76_log.txt}

Expect Result:
Tapping AI Mini Drama opens its landing page, and Home shows the AI Mini Drama shortcut.
摘要：點 AI Mini Drama 應開啟其首頁，且首頁應顯示 AI Mini Drama 捷徑。

Note:
Device: iPhone 17 Air / iOS 26.2.1
Spec Link: AI Mini Drama PM spec, Main flow board (the Launcher's AI Mini Drama shortcut opens AI Mini Drama) -
https://www.figma.com/design/44RyrcOcWi2MvhGci9bO5F/AI-Mini-Drama?node-id=2016-2
Related: DRI261897P0024 (cannot be verified on this build: the feature cannot be opened)
<Claude Reviewed>
```

**Images:** `20261214_eBug_drafts_AI-Mini-Drama-Entry_16.9.0_images/01_ISS-AMD-76/`

---

## Not raised (for the record)

| Item | What was seen | Why not raised |
|---|---|---|
| DRI261897P0024 | Template name vs cover title | Existing ticket, not a finding: on Hold for its QR (no comment, overlay rule 6). |

## Reconciliation against the report

The run is the report: one bug in scope (Hold), one observation (O-1).

| Step | Count | Running total |
|---|---|---|
| Failed cases | 0 | 0 |
| Observations (1) | 1 | 1 |
| O-1 → ISS-AMD-76 | 0 | **1 to file** |

### Row-by-row map

| Item | Result | Disposition | Became |
|---|---|---|---|
| O-1 | observation | defect | 1. ISS-AMD-76 |
| DRI261897P0024 | Hold | existing ticket | not raised |

### Owner split

| Owner | Entries |
|---|---|
| RD | 1 |

### Filing order

**1** (ISS-AMD-76). Nothing is filed until the review page's decisions come back.
