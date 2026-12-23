# Reel Creator (Android) — eBug draft, CMS template names, PDR-A 17.0.0 build 2612161

**Source:** Spec Agent v2 run `library/pdr/reel-creator-ai-transition/android/runs/2026-12-17-tr261216-0056-verify/` on 2026-12-17, Stage, 17.0.0.2612161, TR261216-0056. Samsung SM-A5360, Android 15.

Split from DRA262612P0164 (DAN), DRA262612P0165 (NOR) and DRA262612P0154 (RUS): RD's note on each says the template names are CMS text, not in the app's string files, and asks for a new ticket to PM.

## 1. ISS-RCMS-01 — DAN, NOR, RUS: two template names keep the English title case  ·  Class: UI  ·  Severity: S3  ·  Owner: PM

**Report step:** TR261216-0056 verify  ·  **Reproduce:** 3/3 languages  ·  **Verified on:** 17.0.0.2612161

> **QA note — not pasted into eBug.** Owner PM, not PC-Doc: RD asked for it on all three bugs, and the team files the other CMS template names to PM (e.g. DRA262612P0203). One ticket for the three languages, since the same two templates are fixed in the same CMS list. 「Selfie Shake」 in Russian was not in DRA262612P0154; it was seen in the same row on this build. Other DAN / NOR names in the CMS list look the same (e.g. DAN 「Hurtigt Klip」, NOR 「Rask Klipp」); they were not opened on screen and are left out. The closed PM tickets on CMS names (DRA262612P0195 – P0203) cover other templates.

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent][RUS][DAN][NOR] Reel Creator: Selfie Shake and Walking Shift names keep English title case
```

**Description:**

```
Repro Steps:
1. Launch the APP
2. Set PowerDirector's app language to Danish (da-DK) in Android's per-app language settings
3. Tap 「Reelskaber」 on the Launcher
4. Tap the first template of the 「Overgange」 row
5. Check the template name
6. Swipe up to the fifth template
7. Check the template name
8. Repeat in Norwegian (nb-NO) and Russian (ru-RU)

Result:
Each word starts with a capital: DAN 「Gående Forskydning」, NOR 「Gående Forskyvning」, RUS 「Сдвиг При Ходьбе」.
摘要：丹麥文、挪威文、俄文的兩個模板名稱沿用英文的標題大小寫。
{17.0.0_rcms01_dan_selfie_rystelse.jpg} {17.0.0_rcms01_dan_gaaende_forskydning.jpg} {17.0.0_rcms01_nor_selfie_rystelse.jpg} {17.0.0_rcms01_nor_gaaende_forskyvning.jpg} {17.0.0_rcms01_rus_selfie.jpg} {17.0.0_rcms01_rus_walking.jpg}

Expect Result:
DAN/NOR 「Selfie-rystelse」, 「Gående forskydning」/「Gående forskyvning」; RUS 「Встряхивание селфи」, 「Сдвиг при ходьбе」
摘要：應改為句首大寫，請於 CMS 更新這六個模板名稱。

Note:
Device: Samsung SM-A5360 (Galaxy A53 5G) / Android 15
MUI: translation — RUS, DAN, NOR
Related: DRA262612P0164, DRA262612P0165, DRA262612P0154 (RD: the names are CMS text, please file to PM)
Spec Link: Reel Creator Design spec, Main Flow board (theme names and templates are set in the CMS) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1423-38244
<Claude Reviewed>
```

**Images:** `20261217_eBug_drafts_Reel-Creator-CMS-Names_17.0.0_images/01_ISS-RCMS-01/`
