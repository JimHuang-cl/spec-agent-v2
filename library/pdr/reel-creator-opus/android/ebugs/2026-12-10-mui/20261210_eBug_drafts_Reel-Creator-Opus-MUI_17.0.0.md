# Reel Creator — Opus5.5 templates (Android) — eBug drafts, MUI run, PDR-A 17.0.0 build 2612041

**Source:** pdr-spec-agent-v2 run `library/pdr/reel-creator-opus/android/runs/2026-12-10-mui/` — MUI phase of draft `drafts/20261204-153133` (approved v1, TC-099 – TC-125; REQ-021), 2026-12-10: TC-099 from the APK of 17.0.0 (2612041), TC-100 – TC-125 walked on Samsung SM-A5560 (Galaxy A55) / Android 17 (adb R5CXA1FBTFJ), build 17.0.0 (2612041), TR261204-0027, Stage server, account PDRA (qaapp.pdra@gmail.com), Free. Tally: `runs/2026-12-10-mui/report.md`.

**Status:** reviewed 2026-12-11 (`decisions.md`, 「file all of them」); all 19 entries filed over the API on TR261204-0027 (build 2612041), source tag [AIAgent]: DRA262612P0167 – P0185 (`filed_bugcodes.md`).

**Filed by:** ETHAN_HSU on 2026-12-11 (Creator read back on every ticket).

**Renamed 2026-12-11 (user):** the feature in all 19 Short Descriptions is 「IAP page」, not 「Reel Creator: Pro page」, and OS Language is ticked 「24 Languages」 on each (web Edit form, read back).

Rules: spec-agent-v2 `ebugs.md` step 1, `references/mui.md` §4 and the spec agent v2 overlay (one action per Repro step, a Spec Link with its URL on its own line and an image on every entry, no video). None is failure-related (no generation was started; the sliced logs hold no failure line of this feature and no crash), so no log excerpt is attached. There is no translation sheet (`mui.json` sheet null): the translations were judged by the run (`mui.md` §3).

**Deduped against the sister feature first.** Reel Creator AI Transition and Reel Creator Opus share every Reel Creator screen and string, and the sister's MUI run (`library/pdr/reel-creator-ai-transition/android/ebugs/2026-12-10-mui/`, unfiled) already drafts them: the Home title clipping (ISS-RCAT-12), the PLK template name (ISS-RCAT-13), the 18 untranslated `reel_creator_*` strings and the stale What is Reel Creator? body (ISS-RCAT-14), the Send Feedback markup (ISS-RCAT-15) and white asterisks (ISS-RCAT-16), and the per-language translation bugs (ISS-RCAT-17 – ISS-RCAT-35). This run saw the same strings on the same screens, so none is drafted again (`dedupe.txt` names the sister draft for each); file those once, from the sister batch.

**What is drafted here: Opus's own.** Only this run reached the shared 「PowerDirector Pro」 page (on a Free account below the price, Generate opens it instead of the credit page, ISS-RCO-15 of R2): translation bugs on that page for PC-Doc, one per language (doubts with a plainly better wording that the walk showed, `mui.md` §4 *Better translations are filed*), and footer links that break inside a word, one per language, for RD (observation O-1).

Legend — Class: Functional / UI / UX · Severity: S1 critical and blocking only, S2 important, S3 moderate, S4 minor · Owner: RD, PM or PC-Doc.

---

## 1. ISS-RCO-18 — CHS: the Pro page's 「Popular」 badge is in traditional characters 「熱門」  ·  Class: UI  ·  Severity: S3  ·  Owner: PC-Doc

**Report step:** TC-101 (TD-18)  ·  **Reproduce:** 1/1  ·  **Verified on:** 17.0.0.2612041

> **QA note — not pasted into eBug.** TD-18 (`runs/2026-12-10-mui/mui-doubts.md`). Shared 「PowerDirector Pro」 page (IAP), reached here because Generate on a Free account below the price opens it (ISS-RCO-15, R2); the sister feature's MUI run never reached it (its balance opened the credit page), so this is Reel Creator Opus's own finding. Every other string on the page is simplified.

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent][CHS] IAP page: badge 「熱門」 is traditional Chinese
```

**Description:**

```
Repro Steps:
1. Launch the APP signed in on a Free account with fewer than 54 credits
2. Set PowerDirector's app language to Simplified Chinese (zh-Hans-CN) in Android's per-app language settings
3. Tap 「AI电影感运镜」 on the Launcher
4. Tap the 「步行移位」 card
5. Tap 「Use」
6. Tap six photos
7. Tap 「下一步」
8. Tap 「生成 ◆54」
9. Check the badge above the yearly plan on the 「PowerDirector Pro」 page

Result:
The badge reads 「熱門」 (traditional) on a simplified page (「威力导演 Pro」, 「继续」).
摘要：簡中 Pro 頁年方案標籤顯示繁體「熱門」。
{17.0.0_rco18_chs_pro_page.jpg}

Expect Result:
Shown as 「热门」.
摘要：應修正為建議譯文。

Note:
Device: Samsung SM-A5560 (Galaxy A55) / Android 17
MUI: translation — CHS
Spec Link: Reel Creator Design spec, Alt / Exception board (credits 不足: Generate checks credits, not enough → Credit page; on Free the app opens the 「PowerDirector Pro」 page instead, ISS-RCO-15) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1427-46261
<Claude Reviewed>
```

**Images:** `20261210_eBug_drafts_Reel-Creator-Opus-MUI_17.0.0_images/01_ISS-RCO-18/`

---

## 2. ISS-RCO-19 — DEU: the Pro page subtitle misspells 「Unbegrenzte」 as 「Unbegrenze」  ·  Class: UI  ·  Severity: S3  ·  Owner: PC-Doc

**Report step:** TC-105 (TD-20)  ·  **Reproduce:** 1/1  ·  **Verified on:** 17.0.0.2612041

> **QA note — not pasted into eBug.** TD-20 (`runs/2026-12-10-mui/mui-doubts.md`). Shared 「PowerDirector Pro」 page (IAP), reached here because Generate on a Free account below the price opens it (ISS-RCO-15, R2); the sister feature's MUI run never reached it (its balance opened the credit page), so this is Reel Creator Opus's own finding. Spelling only.

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent][DEU] IAP page: subtitle 「Unbegrenze Assets」
```

**Description:**

```
Repro Steps:
1. Launch the APP signed in on a Free account with fewer than 54 credits
2. Set PowerDirector's app language to German (de-DE) in Android's per-app language settings
3. Tap 「Reel-Creator」 on the Launcher
4. Tap the 「Bewegungsversatz」 card
5. Tap 「Use」
6. Tap six photos
7. Tap 「Weiter」
8. Tap 「Generieren ◆54」
9. Check the subtitle under 「PowerDirector Pro」 on the 「PowerDirector Pro」 page

Result:
The subtitle reads 「Unbegrenze Assets」 (the t is missing).
摘要：德文 Pro 頁副標題「Unbegrenze」拼字錯誤。
{17.0.0_rco19_deu_pro_page.jpg}

Expect Result:
Shown as 「Unbegrenzte Assets」.
摘要：應修正為建議譯文。

Note:
Device: Samsung SM-A5560 (Galaxy A55) / Android 17
MUI: translation — DEU
Spec Link: Reel Creator Design spec, Alt / Exception board (credits 不足: Generate checks credits, not enough → Credit page; on Free the app opens the 「PowerDirector Pro」 page instead, ISS-RCO-15) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1427-46261
<Claude Reviewed>
```

**Images:** `20261210_eBug_drafts_Reel-Creator-Opus-MUI_17.0.0_images/02_ISS-RCO-19/`

---

## 3. ISS-RCO-20 — ITA: the Pro page subtitle lacks an article and copies English title case  ·  Class: UI  ·  Severity: S3  ·  Owner: PC-Doc

**Report step:** TC-107 (TD-23)  ·  **Reproduce:** 1/1  ·  **Verified on:** 17.0.0.2612041

> **QA note — not pasted into eBug.** TD-23 (`runs/2026-12-10-mui/mui-doubts.md`). Shared 「PowerDirector Pro」 page (IAP), reached here because Generate on a Free account below the price opens it (ISS-RCO-15, R2); the sister feature's MUI run never reached it (its balance opened the credit page), so this is Reel Creator Opus's own finding. 「Filigrane」 is plural while the tile below says 「Senza Filigrana」.

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent][ITA] IAP page: subtitle article and capitals
```

**Description:**

```
Repro Steps:
1. Launch the APP signed in on a Free account with fewer than 54 credits
2. Set PowerDirector's app language to Italian (it-IT) in Android's per-app language settings
3. Tap 「Creatore di Reels」 on the Launcher
4. Tap the 「Cambiamento al Passo」 card
5. Tap 「Use」
6. Tap six photos
7. Tap 「Avanti」
8. Tap 「Genera ◆54」
9. Check the subtitle under 「PowerDirector Pro」 on the 「PowerDirector Pro」 page

Result:
The subtitle reads 「Senza Filigrane」, 「Risorse Illimitate」, 「Senza Spot」 and 「su tutti pacchetti crediti」.
摘要：義大利文 Pro 頁副標題缺冠詞且沿用英文大寫。
{17.0.0_rco20_ita_pro_page.jpg}

Expect Result:
Shown as 「Senza filigrana」, 「Risorse illimitate」, 「Senza pubblicità」, 「su tutti i pacchetti di crediti」.
摘要：應修正為建議譯文。

Note:
Device: Samsung SM-A5560 (Galaxy A55) / Android 17
MUI: translation — ITA
Spec Link: Reel Creator Design spec, Alt / Exception board (credits 不足: Generate checks credits, not enough → Credit page; on Free the app opens the 「PowerDirector Pro」 page instead, ISS-RCO-15) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1427-46261
<Claude Reviewed>
```

**Images:** `20261210_eBug_drafts_Reel-Creator-Opus-MUI_17.0.0_images/03_ISS-RCO-20/`

---

## 4. ISS-RCO-21 — NLD: the Pro page discount badge reads 「59% UIT」 (switched off)  ·  Class: UI  ·  Severity: S3  ·  Owner: PC-Doc

**Report step:** TC-110 (TD-26)  ·  **Reproduce:** 1/1  ·  **Verified on:** 17.0.0.2612041

> **QA note — not pasted into eBug.** TD-26 (`runs/2026-12-10-mui/mui-doubts.md`). Shared 「PowerDirector Pro」 page (IAP), reached here because Generate on a Free account below the price opens it (ISS-RCO-15, R2); the sister feature's MUI run never reached it (its balance opened the credit page), so this is Reel Creator Opus's own finding. The subtitle on the same page writes 「50% korting」.

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent][NLD] IAP page: badge 「59% UIT」
```

**Description:**

```
Repro Steps:
1. Launch the APP signed in on a Free account with fewer than 54 credits
2. Set PowerDirector's app language to Dutch (nl-NL) in Android's per-app language settings
3. Tap 「Cinematische reelmaker」 on the Launcher
4. Tap the 「Wandelverschuiving」 card
5. Tap 「Use」
6. Tap six photos
7. Tap 「Volgende」
8. Tap 「Genereren ◆54」
9. Check the discount badge on the yearly plan on the 「PowerDirector Pro」 page

Result:
The badge reads 「59% UIT」 ("off" as in switched off).
摘要：荷蘭文 Pro 頁折扣標籤「UIT」意為關閉，非折扣。
{17.0.0_rco21_nld_pro_page.jpg}

Expect Result:
Shown as 「59% korting」.
摘要：應修正為建議譯文。

Note:
Device: Samsung SM-A5560 (Galaxy A55) / Android 17
MUI: translation — NLD
Spec Link: Reel Creator Design spec, Alt / Exception board (credits 不足: Generate checks credits, not enough → Credit page; on Free the app opens the 「PowerDirector Pro」 page instead, ISS-RCO-15) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1427-46261
<Claude Reviewed>
```

**Images:** `20261210_eBug_drafts_Reel-Creator-Opus-MUI_17.0.0_images/04_ISS-RCO-21/`

---

## 5. ISS-RCO-22 — HIN: the Pro page subtitle calls assets 「गुण」 (qualities)  ·  Class: UI  ·  Severity: S3  ·  Owner: PC-Doc

**Report step:** TC-114 (TD-31)  ·  **Reproduce:** 1/1  ·  **Verified on:** 17.0.0.2612041

> **QA note — not pasted into eBug.** TD-31 (`runs/2026-12-10-mui/mui-doubts.md`). Shared 「PowerDirector Pro」 page (IAP), reached here because Generate on a Free account below the price opens it (ISS-RCO-15, R2); the sister feature's MUI run never reached it (its balance opened the credit page), so this is Reel Creator Opus's own finding.

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent][HIN] IAP page: subtitle 「असीमित गुण」
```

**Description:**

```
Repro Steps:
1. Launch the APP signed in on a Free account with fewer than 54 credits
2. Set PowerDirector's app language to Hindi (hi-IN) in Android's per-app language settings
3. Tap 「सिनेमैटिक रील क्रिएटर」 on the Launcher
4. Tap the 「चलते हुए बदलाव」 card
5. Tap 「Use」
6. Tap six photos
7. Tap 「अगला」
8. Tap 「जनरेट करें ◆54」
9. Check the subtitle under 「PowerDirector Pro」 on the 「PowerDirector Pro」 page

Result:
The subtitle reads 「असीमित गुण」 ("unlimited qualities").
摘要：印地文 Pro 頁副標題「गुण」意為品質，非素材。
{17.0.0_rco22_hin_pro_page.jpg}

Expect Result:
Shown as 「कोई वॉटरमार्क नहीं। असीमित एसेट्स। विज्ञापन नहीं। सभी क्रेडिट पैक पर 50% की छूट।」.
摘要：應修正為建議譯文。

Note:
Device: Samsung SM-A5560 (Galaxy A55) / Android 17
MUI: translation — HIN
Spec Link: Reel Creator Design spec, Alt / Exception board (credits 不足: Generate checks credits, not enough → Credit page; on Free the app opens the 「PowerDirector Pro」 page instead, ISS-RCO-15) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1427-46261
<Claude Reviewed>
```

**Images:** `20261210_eBug_drafts_Reel-Creator-Opus-MUI_17.0.0_images/05_ISS-RCO-22/`

---

## 6. ISS-RCO-23 — ESM: the Pro page badge reads 「59% DESACTIVADO」 and a tile 「Video Mejorar」  ·  Class: UI  ·  Severity: S3  ·  Owner: PC-Doc

**Report step:** TC-115 (TD-32)  ·  **Reproduce:** 1/1  ·  **Verified on:** 17.0.0.2612041

> **QA note — not pasted into eBug.** TD-32 (`runs/2026-12-10-mui/mui-doubts.md`). Shared 「PowerDirector Pro」 page (IAP), reached here because Generate on a Free account below the price opens it (ISS-RCO-15, R2); the sister feature's MUI run never reached it (its balance opened the credit page), so this is Reel Creator Opus's own finding. The subtitle writes 「50% de descuento」.

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent][ESM] IAP page: 「59% DESACTIVADO」 and 「Video Mejorar」
```

**Description:**

```
Repro Steps:
1. Launch the APP signed in on a Free account with fewer than 54 credits
2. Set PowerDirector's app language to Mexican Spanish (es-MX) in Android's per-app language settings
3. Tap 「Creador de reels」 on the Launcher
4. Tap the 「Movimiento al Caminar」 card
5. Tap 「Use」
6. Tap six photos
7. Tap 「Siguiente」
8. Tap 「Genera ◆54」
9. Check the discount badge on the yearly plan and the benefit tiles on the 「PowerDirector Pro」 page

Result:
The badge reads 「59% DESACTIVADO」 (switched off); a tile reads 「Video Mejorar」.
摘要：墨西哥西文 Pro 頁折扣標籤譯成「停用」，福利磚字序錯誤。
{17.0.0_rco23_esm_pro_page.jpg}

Expect Result:
Shown as 「59% DE DESCUENTO」 and 「Mejora de video」.
摘要：應修正為建議譯文。

Note:
Device: Samsung SM-A5560 (Galaxy A55) / Android 17
MUI: translation — ESM
Spec Link: Reel Creator Design spec, Alt / Exception board (credits 不足: Generate checks credits, not enough → Credit page; on Free the app opens the 「PowerDirector Pro」 page instead, ISS-RCO-15) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1427-46261
<Claude Reviewed>
```

**Images:** `20261210_eBug_drafts_Reel-Creator-Opus-MUI_17.0.0_images/06_ISS-RCO-23/`

---

## 7. ISS-RCO-24 — ARA: the Pro page discount badge reads 「59% إيقاف」 (stopped)  ·  Class: UI  ·  Severity: S3  ·  Owner: PC-Doc

**Report step:** TC-116 (TD-34)  ·  **Reproduce:** 1/1  ·  **Verified on:** 17.0.0.2612041

> **QA note — not pasted into eBug.** TD-34 (`runs/2026-12-10-mui/mui-doubts.md`). Shared 「PowerDirector Pro」 page (IAP), reached here because Generate on a Free account below the price opens it (ISS-RCO-15, R2); the sister feature's MUI run never reached it (its balance opened the credit page), so this is Reel Creator Opus's own finding. The subtitle writes 「بخصم 50%」.

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent][ARA] IAP page: badge 「59% إيقاف」
```

**Description:**

```
Repro Steps:
1. Launch the APP signed in on a Free account with fewer than 54 credits
2. Set PowerDirector's app language to Arabic (ar-SA) in Android's per-app language settings
3. Tap 「منشئ الريلز」 on the Launcher
4. Tap the 「تحول المشي」 card
5. Tap 「Use」
6. Tap six photos
7. Tap 「التالي」
8. Tap 「توليد ◆54」
9. Check the discount badge on the yearly plan on the 「PowerDirector Pro」 page

Result:
The badge reads 「59% إيقاف」 ("off" as in stopped).
摘要：阿拉伯文 Pro 頁折扣標籤譯成「停止」，非折扣。
{17.0.0_rco24_ara_pro_page.jpg}

Expect Result:
Shown as 「خصم 59%」.
摘要：應修正為建議譯文。

Note:
Device: Samsung SM-A5560 (Galaxy A55) / Android 17
MUI: translation — ARA
Spec Link: Reel Creator Design spec, Alt / Exception board (credits 不足: Generate checks credits, not enough → Credit page; on Free the app opens the 「PowerDirector Pro」 page instead, ISS-RCO-15) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1427-46261
<Claude Reviewed>
```

**Images:** `20261210_eBug_drafts_Reel-Creator-Opus-MUI_17.0.0_images/07_ISS-RCO-24/`

---

## 8. ISS-RCO-25 — VIT: the Pro page badge reads 「59% TẮT」; tiles 「Ko Dấu chìm」, 「Video Cải thiện」, 「4K Đầu Ra」  ·  Class: UI  ·  Severity: S3  ·  Owner: PC-Doc

**Report step:** TC-117 (TD-37)  ·  **Reproduce:** 1/1  ·  **Verified on:** 17.0.0.2612041

> **QA note — not pasted into eBug.** TD-37 (`runs/2026-12-10-mui/mui-doubts.md`). Shared 「PowerDirector Pro」 page (IAP), reached here because Generate on a Free account below the price opens it (ISS-RCO-15, R2); the sister feature's MUI run never reached it (its balance opened the credit page), so this is Reel Creator Opus's own finding. The subtitle spells 「Không Dấu Chìm」 and 「Giảm 50%」.

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent][VIT] IAP page: 「59% TẮT」 and three tiles
```

**Description:**

```
Repro Steps:
1. Launch the APP signed in on a Free account with fewer than 54 credits
2. Set PowerDirector's app language to Vietnamese (vi-VN) in Android's per-app language settings
3. Tap 「Trình tạo reel điện ảnh」 on the Launcher
4. Tap the 「Bước đi chuyển cảnh」 card
5. Tap 「Use」
6. Tap six photos
7. Tap 「Tiếp」
8. Tap 「Tạo ◆54」
9. Check the discount badge on the yearly plan and the benefit tiles on the 「PowerDirector Pro」 page

Result:
The badge reads 「59% TẮT」 (switched off); tiles read 「Ko Dấu chìm」, 「Video Cải thiện」, 「4K Đầu Ra」.
摘要：越南文 Pro 頁折扣標籤譯成「關」，福利磚用縮寫「Ko」且字序錯誤。
{17.0.0_rco25_vit_pro_page.jpg}

Expect Result:
Shown as 「Giảm 59%」, 「Không dấu chìm」, 「Cải thiện video」, 「Xuất 4K」.
摘要：應修正為建議譯文。

Note:
Device: Samsung SM-A5560 (Galaxy A55) / Android 17
MUI: translation — VIT
Spec Link: Reel Creator Design spec, Alt / Exception board (credits 不足: Generate checks credits, not enough → Credit page; on Free the app opens the 「PowerDirector Pro」 page instead, ISS-RCO-15) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1427-46261
<Claude Reviewed>
```

**Images:** `20261210_eBug_drafts_Reel-Creator-Opus-MUI_17.0.0_images/08_ISS-RCO-25/`

---

## 9. ISS-RCO-26 — PLK: the Pro page tiles read 「Brak Znak wodny」, 「Wideo Ulepszenie」, 「100 Miesięczne Kredyty」  ·  Class: UI  ·  Severity: S3  ·  Owner: PC-Doc

**Report step:** TC-118 (TD-39)  ·  **Reproduce:** 1/1  ·  **Verified on:** 17.0.0.2612041

> **QA note — not pasted into eBug.** TD-39 (`runs/2026-12-10-mui/mui-doubts.md`). Shared 「PowerDirector Pro」 page (IAP), reached here because Generate on a Free account below the price opens it (ISS-RCO-15, R2); the sister feature's MUI run never reached it (its balance opened the credit page), so this is Reel Creator Opus's own finding. The subtitle writes 「Brak Znaku Wodnego」 (genitive).

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent][PLK] IAP page: benefit tiles grammar
```

**Description:**

```
Repro Steps:
1. Launch the APP signed in on a Free account with fewer than 54 credits
2. Set PowerDirector's app language to Polish (pl-PL) in Android's per-app language settings
3. Tap 「Filmowe rolki」 on the Launcher
4. Tap the 「Przesunięcie podczas chodzenia」 card
5. Tap 「Use」
6. Tap six photos
7. Tap 「Dalej」
8. Tap 「Wygeneruj ◆54」
9. Check the benefit tiles under the subtitle on the 「PowerDirector Pro」 page

Result:
The tiles read 「Brak Znak wodny」, 「Wideo Ulepszenie」, 「100 Miesięczne Kredyty」.
摘要：波蘭文 Pro 頁福利磚格位與字序錯誤。
{17.0.0_rco26_plk_pro_page.jpg}

Expect Result:
Shown as 「Brak znaku wodnego」, 「Ulepszanie wideo」, 「100 kredytów miesięcznie」.
摘要：應修正為建議譯文。

Note:
Device: Samsung SM-A5560 (Galaxy A55) / Android 17
MUI: translation — PLK
Spec Link: Reel Creator Design spec, Alt / Exception board (credits 不足: Generate checks credits, not enough → Credit page; on Free the app opens the 「PowerDirector Pro」 page instead, ISS-RCO-15) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1427-46261
<Claude Reviewed>
```

**Images:** `20261210_eBug_drafts_Reel-Creator-Opus-MUI_17.0.0_images/09_ISS-RCO-26/`

---

## 10. ISS-RCO-27 — TRK: the Pro page badge reads 「59% KAPALI」 (closed) and a tile 「Video İyileştir」  ·  Class: UI  ·  Severity: S3  ·  Owner: PC-Doc

**Report step:** TC-119 (TD-41)  ·  **Reproduce:** 1/1  ·  **Verified on:** 17.0.0.2612041

> **QA note — not pasted into eBug.** TD-41 (`runs/2026-12-10-mui/mui-doubts.md`). Shared 「PowerDirector Pro」 page (IAP), reached here because Generate on a Free account below the price opens it (ISS-RCO-15, R2); the sister feature's MUI run never reached it (its balance opened the credit page), so this is Reel Creator Opus's own finding. The subtitle writes 「%50 indirimli」.

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent][TRK] IAP page: 「59% KAPALI」 and 「Video İyileştir」
```

**Description:**

```
Repro Steps:
1. Launch the APP signed in on a Free account with fewer than 54 credits
2. Set PowerDirector's app language to Turkish (tr-TR) in Android's per-app language settings
3. Tap 「Sinematik Reel Oluşturucu」 on the Launcher
4. Tap the 「Yürüyüş Kaydırma」 card
5. Tap 「Use」
6. Tap six photos
7. Tap 「İleri」
8. Tap 「Oluştur ◆54」
9. Check the discount badge on the yearly plan and the benefit tiles on the 「PowerDirector Pro」 page

Result:
The badge reads 「59% KAPALI」 (closed / off); a tile reads 「Video İyileştir」 (imperative).
摘要：土耳其文 Pro 頁折扣標籤譯成「關閉」，福利磚用命令式。
{17.0.0_rco27_trk_pro_page.jpg}

Expect Result:
Shown as 「%59 İNDİRİM」 and 「Video İyileştirme」.
摘要：應修正為建議譯文。

Note:
Device: Samsung SM-A5560 (Galaxy A55) / Android 17
MUI: translation — TRK
Spec Link: Reel Creator Design spec, Alt / Exception board (credits 不足: Generate checks credits, not enough → Credit page; on Free the app opens the 「PowerDirector Pro」 page instead, ISS-RCO-15) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1427-46261
<Claude Reviewed>
```

**Images:** `20261210_eBug_drafts_Reel-Creator-Opus-MUI_17.0.0_images/10_ISS-RCO-27/`

---

## 11. ISS-RCO-28 — SVE: the Pro page subtitle starts sentences in lower case; tiles copy title case and read 「Video förbättra」  ·  Class: UI  ·  Severity: S3  ·  Owner: PC-Doc

**Report step:** TC-122 (TD-42)  ·  **Reproduce:** 1/1  ·  **Verified on:** 17.0.0.2612041

> **QA note — not pasted into eBug.** TD-42 (`runs/2026-12-10-mui/mui-doubts.md`). Shared 「PowerDirector Pro」 page (IAP), reached here because Generate on a Free account below the price opens it (ISS-RCO-15, R2); the sister feature's MUI run never reached it (its balance opened the credit page), so this is Reel Creator Opus's own finding.

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent][SVE] IAP page: subtitle case and 「Video förbättra」
```

**Description:**

```
Repro Steps:
1. Launch the APP signed in on a Free account with fewer than 54 credits
2. Set PowerDirector's app language to Swedish (sv-SE) in Android's per-app language settings
3. Tap 「Filmiska reels」 on the Launcher
4. Tap the 「Gångförskjutning」 card
5. Tap 「Use」
6. Tap six photos
7. Tap 「Nästa」
8. Tap 「Generera ◆54」
9. Check the subtitle and the benefit tiles on the 「PowerDirector Pro」 page

Result:
Lower case after full stops in 「obegränsade resurser」, 「ingen reklam」; tiles 「Ingen Vattenstämpel」, 「Video förbättra」.
摘要：瑞典文 Pro 頁副標題句首小寫，福利磚大小寫與字序錯誤。
{17.0.0_rco28_sve_pro_page.jpg}

Expect Result:
Shown as 「Obegränsade resurser」, 「Ingen reklam」, 「Ingen vattenstämpel」, 「Videoförbättring」.
摘要：應修正為建議譯文。

Note:
Device: Samsung SM-A5560 (Galaxy A55) / Android 17
MUI: translation — SVE
Spec Link: Reel Creator Design spec, Alt / Exception board (credits 不足: Generate checks credits, not enough → Credit page; on Free the app opens the 「PowerDirector Pro」 page instead, ISS-RCO-15) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1427-46261
<Claude Reviewed>
```

**Images:** `20261210_eBug_drafts_Reel-Creator-Opus-MUI_17.0.0_images/11_ISS-RCO-28/`

---

## 12. ISS-RCO-29 — DAN: the Pro page tiles copy English title case and split 「Video forbedring」  ·  Class: UI  ·  Severity: S3  ·  Owner: PC-Doc

**Report step:** TC-123 (TD-44)  ·  **Reproduce:** 1/1  ·  **Verified on:** 17.0.0.2612041

> **QA note — not pasted into eBug.** TD-44 (`runs/2026-12-10-mui/mui-doubts.md`). Shared 「PowerDirector Pro」 page (IAP), reached here because Generate on a Free account below the price opens it (ISS-RCO-15, R2); the sister feature's MUI run never reached it (its balance opened the credit page), so this is Reel Creator Opus's own finding. The subtitle above writes 「Ingen vandmærke」.

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent][DAN] IAP page: tiles 「Ingen Vandmærke」, 「Video forbedring」
```

**Description:**

```
Repro Steps:
1. Launch the APP signed in on a Free account with fewer than 54 credits
2. Set PowerDirector's app language to Danish (da-DK) in Android's per-app language settings
3. Tap 「Filmiske reels」 on the Launcher
4. Tap the 「Gående Forskydning」 card
5. Tap 「Use」
6. Tap six photos
7. Tap 「Næste」
8. Tap 「Generer ◆54」
9. Check the benefit tiles under the subtitle on the 「PowerDirector Pro」 page

Result:
The tiles read 「Ingen Vandmærke」, 「100 Månedlige kreditter」, 「Video forbedring」.
摘要：丹麥文 Pro 頁福利磚沿用英文大寫，複合字被拆開。
{17.0.0_rco29_dan_pro_page.jpg}

Expect Result:
Shown as 「Ingen vandmærke」, 「100 kreditter om måneden」, 「Videoforbedring」.
摘要：應修正為建議譯文。

Note:
Device: Samsung SM-A5560 (Galaxy A55) / Android 17
MUI: translation — DAN
Spec Link: Reel Creator Design spec, Alt / Exception board (credits 不足: Generate checks credits, not enough → Credit page; on Free the app opens the 「PowerDirector Pro」 page instead, ISS-RCO-15) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1427-46261
<Claude Reviewed>
```

**Images:** `20261210_eBug_drafts_Reel-Creator-Opus-MUI_17.0.0_images/12_ISS-RCO-29/`

---

## 13. ISS-RCO-30 — NOR: the Pro page badge reads 「59% AV」 (switched off) and a tile 「Video forbedre」  ·  Class: UI  ·  Severity: S3  ·  Owner: PC-Doc

**Report step:** TC-124 (TD-46)  ·  **Reproduce:** 1/1  ·  **Verified on:** 17.0.0.2612041

> **QA note — not pasted into eBug.** TD-46 (`runs/2026-12-10-mui/mui-doubts.md`). Shared 「PowerDirector Pro」 page (IAP), reached here because Generate on a Free account below the price opens it (ISS-RCO-15, R2); the sister feature's MUI run never reached it (its balance opened the credit page), so this is Reel Creator Opus's own finding. The subtitle writes 「50 % rabatt」.

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent][NOR] IAP page: badge 「59% AV」 and 「Video forbedre」
```

**Description:**

```
Repro Steps:
1. Launch the APP signed in on a Free account with fewer than 54 credits
2. Set PowerDirector's app language to Norwegian Bokmål (nb-NO) in Android's per-app language settings
3. Tap 「Filmatiske reels」 on the Launcher
4. Tap the 「Gående Forskyvning」 card
5. Tap 「Use」
6. Tap six photos
7. Tap 「Neste」
8. Tap 「Generer ◆54」
9. Check the discount badge on the yearly plan and the benefit tiles on the 「PowerDirector Pro」 page

Result:
The badge reads 「59% AV」 ("off" as in switched off); tiles read 「100 Månedlige kreditter」, 「Video forbedre」.
摘要：挪威文 Pro 頁折扣標籤譯成「關」，福利磚大小寫與字形錯誤。
{17.0.0_rco30_nor_pro_page.jpg}

Expect Result:
Shown as 「59 % RABATT」, 「100 kreditter i måneden」, 「Videoforbedring」.
摘要：應修正為建議譯文。

Note:
Device: Samsung SM-A5560 (Galaxy A55) / Android 17
MUI: translation — NOR
Spec Link: Reel Creator Design spec, Alt / Exception board (credits 不足: Generate checks credits, not enough → Credit page; on Free the app opens the 「PowerDirector Pro」 page instead, ISS-RCO-15) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1427-46261
<Claude Reviewed>
```

**Images:** `20261210_eBug_drafts_Reel-Creator-Opus-MUI_17.0.0_images/13_ISS-RCO-30/`

---

## 14. ISS-RCO-31 — UKR: the Pro page tiles read 「100 Місячні кредити」 and 「Покращення Відео」  ·  Class: UI  ·  Severity: S3  ·  Owner: PC-Doc

**Report step:** TC-125 (TD-47)  ·  **Reproduce:** 1/1  ·  **Verified on:** 17.0.0.2612041

> **QA note — not pasted into eBug.** TD-47 (`runs/2026-12-10-mui/mui-doubts.md`). Shared 「PowerDirector Pro」 page (IAP), reached here because Generate on a Free account below the price opens it (ISS-RCO-15, R2); the sister feature's MUI run never reached it (its balance opened the credit page), so this is Reel Creator Opus's own finding.

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent][UKR] IAP page: tiles 「100 Місячні кредити」, 「Покращення Відео」
```

**Description:**

```
Repro Steps:
1. Launch the APP signed in on a Free account with fewer than 54 credits
2. Set PowerDirector's app language to Ukrainian (uk-UA) in Android's per-app language settings
3. Tap 「Кінематичні рилси」 on the Launcher
4. Tap the 「Зміна на ходу」 card
5. Tap 「Use」
6. Tap six photos
7. Tap 「Далі」
8. Tap 「Згенерувати ◆54」
9. Check the benefit tiles under the subtitle on the 「PowerDirector Pro」 page

Result:
The tiles read 「100 Місячні кредити」 (word for word) and 「Покращення Відео」 (English title case).
摘要：烏克蘭文 Pro 頁福利磚逐字直譯且沿用英文大寫。
{17.0.0_rco31_ukr_pro_page.jpg}

Expect Result:
Shown as 「100 кредитів щомісяця」 and 「Покращення відео」.
摘要：應修正為建議譯文。

Note:
Device: Samsung SM-A5560 (Galaxy A55) / Android 17
MUI: translation — UKR
Spec Link: Reel Creator Design spec, Alt / Exception board (credits 不足: Generate checks credits, not enough → Credit page; on Free the app opens the 「PowerDirector Pro」 page instead, ISS-RCO-15) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1427-46261
<Claude Reviewed>
```

**Images:** `20261210_eBug_drafts_Reel-Creator-Opus-MUI_17.0.0_images/14_ISS-RCO-31/`

---

## 15. ISS-RCO-32 — JPN: the Pro page footer link 「プライバシー ポリシー」 breaks inside the word  ·  Class: UI  ·  Severity: S3  ·  Owner: RD

**Report step:** TC-102 (O-1)  ·  **Reproduce:** 1/1  ·  **Verified on:** 17.0.0.2612041

> **QA note — not pasted into eBug.** Observation O-1 (`runs/2026-12-10-mui/observations.md`). The footer gives each link a third of the width and wraps by character, so a long link splits mid-word (「プライバシー ポリシ」 / 「ー」). Shared 「PowerDirector Pro」 page (IAP), reached from Reel Creator's Generate on Free (ISS-RCO-15); not seen in CHT, CHS, KOR or the languages with short link texts.

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent][JPN] IAP page: footer link 「プライバシー ポリシー」 breaks mid-word
```

**Description:**

```
Repro Steps:
1. Launch the APP signed in on a Free account with fewer than 54 credits
2. Set PowerDirector's app language to Japanese (ja-JP) in Android's per-app language settings
3. Tap 「AI シネマ動画」 on the Launcher
4. Tap the 「ウォーキングチェンジ」 card
5. Tap 「Use」
6. Tap six photos
7. Tap 「次へ」
8. Tap 「生成 ◆54」
9. Check the links at the bottom on the 「PowerDirector Pro」 page

Result:
The link reads 「プライバシー ポリシ」 / 「ー」 across two lines.
摘要：日文 Pro 頁頁尾連結「プライバシー ポリシー」在字中斷行。
{17.0.0_rco32_jpn_pro_footer.jpg}

Expect Result:
Each link shows whole: on one line, or wrapped between words.
摘要：連結應完整顯示，只在字與字之間換行。

Note:
Device: Samsung SM-A5560 (Galaxy A55) / Android 17
MUI: truncation — JPN
Spec Link: Reel Creator Design spec, Alt / Exception board (credits 不足: Generate checks credits, not enough → Credit page; on Free the app opens the 「PowerDirector Pro」 page instead, ISS-RCO-15) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1427-46261
<Claude Reviewed>
```

**Images:** `20261210_eBug_drafts_Reel-Creator-Opus-MUI_17.0.0_images/15_ISS-RCO-32/`

---

## 16. ISS-RCO-33 — DEU: the Pro page footer link 「Nutzungsbedingungen」 breaks inside the word  ·  Class: UI  ·  Severity: S3  ·  Owner: RD

**Report step:** TC-105 (O-1)  ·  **Reproduce:** 1/1  ·  **Verified on:** 17.0.0.2612041

> **QA note — not pasted into eBug.** Observation O-1 (`runs/2026-12-10-mui/observations.md`). The footer gives each link a third of the width and wraps by character, so a long link splits mid-word (「Nutzungsbedingung」 / 「en」). Shared 「PowerDirector Pro」 page (IAP), reached from Reel Creator's Generate on Free (ISS-RCO-15); not seen in CHT, CHS, KOR or the languages with short link texts.

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent][DEU] IAP page: footer link 「Nutzungsbedingungen」 breaks mid-word
```

**Description:**

```
Repro Steps:
1. Launch the APP signed in on a Free account with fewer than 54 credits
2. Set PowerDirector's app language to German (de-DE) in Android's per-app language settings
3. Tap 「Reel-Creator」 on the Launcher
4. Tap the 「Bewegungsversatz」 card
5. Tap 「Use」
6. Tap six photos
7. Tap 「Weiter」
8. Tap 「Generieren ◆54」
9. Check the links at the bottom on the 「PowerDirector Pro」 page

Result:
The link reads 「Nutzungsbedingung」 / 「en」 across two lines.
摘要：德文 Pro 頁頁尾連結「Nutzungsbedingungen」在字中斷行。
{17.0.0_rco33_deu_pro_footer.jpg}

Expect Result:
Each link shows whole: on one line, or wrapped between words.
摘要：連結應完整顯示，只在字與字之間換行。

Note:
Device: Samsung SM-A5560 (Galaxy A55) / Android 17
MUI: truncation — DEU
Spec Link: Reel Creator Design spec, Alt / Exception board (credits 不足: Generate checks credits, not enough → Credit page; on Free the app opens the 「PowerDirector Pro」 page instead, ISS-RCO-15) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1427-46261
<Claude Reviewed>
```

**Images:** `20261210_eBug_drafts_Reel-Creator-Opus-MUI_17.0.0_images/16_ISS-RCO-33/`

---

## 17. ISS-RCO-34 — RUS: the Pro page footer link 「Политика конфиденциальности」 breaks inside the word  ·  Class: UI  ·  Severity: S3  ·  Owner: RD

**Report step:** TC-108 (O-1)  ·  **Reproduce:** 1/1  ·  **Verified on:** 17.0.0.2612041

> **QA note — not pasted into eBug.** Observation O-1 (`runs/2026-12-10-mui/observations.md`). The footer gives each link a third of the width and wraps by character, so a long link splits mid-word (「Политика конфиде」 / 「нциальности」). Shared 「PowerDirector Pro」 page (IAP), reached from Reel Creator's Generate on Free (ISS-RCO-15); not seen in CHT, CHS, KOR or the languages with short link texts.

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent][RUS] IAP page: footer link 「Политика конфиденциальности」 breaks mid-word
```

**Description:**

```
Repro Steps:
1. Launch the APP signed in on a Free account with fewer than 54 credits
2. Set PowerDirector's app language to Russian (ru-RU) in Android's per-app language settings
3. Tap 「Создатель рилсов」 on the Launcher
4. Tap the 「Сдвиг При Ходьбе」 card
5. Tap 「Use」
6. Tap six photos
7. Tap 「Далее」
8. Tap 「Сгенерировать ◆54」
9. Check the links at the bottom on the 「PowerDirector Pro」 page

Result:
The link reads 「Политика конфиде」 / 「нциальности」 across two lines.
摘要：俄文 Pro 頁頁尾連結「Политика конфиденциальности」在字中斷行。
{17.0.0_rco34_rus_pro_footer.jpg}

Expect Result:
Each link shows whole: on one line, or wrapped between words.
摘要：連結應完整顯示，只在字與字之間換行。

Note:
Device: Samsung SM-A5560 (Galaxy A55) / Android 17
MUI: truncation — RUS
Spec Link: Reel Creator Design spec, Alt / Exception board (credits 不足: Generate checks credits, not enough → Credit page; on Free the app opens the 「PowerDirector Pro」 page instead, ISS-RCO-15) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1427-46261
<Claude Reviewed>
```

**Images:** `20261210_eBug_drafts_Reel-Creator-Opus-MUI_17.0.0_images/17_ISS-RCO-34/`

---

## 18. ISS-RCO-35 — THA: the Pro page footer links 「ข้อกำหนดในการใช้งาน」, 「นโยบายความเป็นส่วนตัว」 break inside the word  ·  Class: UI  ·  Severity: S3  ·  Owner: RD

**Report step:** TC-112 (O-1)  ·  **Reproduce:** 1/1  ·  **Verified on:** 17.0.0.2612041

> **QA note — not pasted into eBug.** Observation O-1 (`runs/2026-12-10-mui/observations.md`). The footer gives each link a third of the width and wraps by character, so a long link splits mid-word (「ข้อกำหนดในการใช้」 / 「งาน」 and 「นโยบายความเป็นส่วน」 / 「ตัว」). Shared 「PowerDirector Pro」 page (IAP), reached from Reel Creator's Generate on Free (ISS-RCO-15); not seen in CHT, CHS, KOR or the languages with short link texts.

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent][THA] IAP page: footer links break mid-word
```

**Description:**

```
Repro Steps:
1. Launch the APP signed in on a Free account with fewer than 54 credits
2. Set PowerDirector's app language to Thai (th-TH) in Android's per-app language settings
3. Tap 「เครื่องสร้างรีลสไตล์ภาพยนตร์」 on the Launcher
4. Tap the 「การเปลี่ยนขณะเดิน」 card
5. Tap 「Use」
6. Tap six photos
7. Tap 「ถัดไป」
8. Tap 「สร้าง ◆54」
9. Check the links at the bottom on the 「PowerDirector Pro」 page

Result:
The link reads 「ข้อกำหนดในการใช้」 / 「งาน」 and 「นโยบายความเป็นส่วน」 / 「ตัว」 across two lines.
摘要：泰文 Pro 頁頁尾兩個連結在字中斷行。
{17.0.0_rco35_tha_pro_footer.jpg}

Expect Result:
Each link shows whole: on one line, or wrapped between words.
摘要：連結應完整顯示，只在字與字之間換行。

Note:
Device: Samsung SM-A5560 (Galaxy A55) / Android 17
MUI: truncation — THA
Spec Link: Reel Creator Design spec, Alt / Exception board (credits 不足: Generate checks credits, not enough → Credit page; on Free the app opens the 「PowerDirector Pro」 page instead, ISS-RCO-15) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1427-46261
<Claude Reviewed>
```

**Images:** `20261210_eBug_drafts_Reel-Creator-Opus-MUI_17.0.0_images/18_ISS-RCO-35/`

---

## 19. ISS-RCO-36 — NOR: the Pro page footer link 「Personvernerklæring」 breaks inside the word  ·  Class: UI  ·  Severity: S3  ·  Owner: RD

**Report step:** TC-124 (O-1)  ·  **Reproduce:** 1/1  ·  **Verified on:** 17.0.0.2612041

> **QA note — not pasted into eBug.** Observation O-1 (`runs/2026-12-10-mui/observations.md`). The footer gives each link a third of the width and wraps by character, so a long link splits mid-word (「Personvernerklærin」 / 「g」). Shared 「PowerDirector Pro」 page (IAP), reached from Reel Creator's Generate on Free (ISS-RCO-15); not seen in CHT, CHS, KOR or the languages with short link texts.

**Short Description:**

```
PDR-A 17.0.0 - [AIAgent][NOR] IAP page: footer link 「Personvernerklæring」 breaks mid-word
```

**Description:**

```
Repro Steps:
1. Launch the APP signed in on a Free account with fewer than 54 credits
2. Set PowerDirector's app language to Norwegian Bokmål (nb-NO) in Android's per-app language settings
3. Tap 「Filmatiske reels」 on the Launcher
4. Tap the 「Gående Forskyvning」 card
5. Tap 「Use」
6. Tap six photos
7. Tap 「Neste」
8. Tap 「Generer ◆54」
9. Check the links at the bottom on the 「PowerDirector Pro」 page

Result:
The link reads 「Personvernerklærin」 / 「g」 across two lines.
摘要：挪威文 Pro 頁頁尾連結「Personvernerklæring」在字中斷行。
{17.0.0_rco36_nor_pro_footer.jpg}

Expect Result:
Each link shows whole: on one line, or wrapped between words.
摘要：連結應完整顯示，只在字與字之間換行。

Note:
Device: Samsung SM-A5560 (Galaxy A55) / Android 17
MUI: truncation — NOR
Spec Link: Reel Creator Design spec, Alt / Exception board (credits 不足: Generate checks credits, not enough → Credit page; on Free the app opens the 「PowerDirector Pro」 page instead, ISS-RCO-15) -
https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1427-46261
<Claude Reviewed>
```

**Images:** `20261210_eBug_drafts_Reel-Creator-Opus-MUI_17.0.0_images/19_ISS-RCO-36/`

---

## Already drafted in the sister batch (not drafted again)

| Item | What | Where |
|---|---|---|
| TC-100 – TC-125 | Reel Creator Home section titles cut at the bottom of the 62 px title box (every language; English too) | ISS-RCAT-12 (RD), sister batch |
| TC-118 | PLK template name 「Przesunięcie podczas chodze…」 truncated | ISS-RCAT-13 (RD), sister batch |
| TC-099, every walk | 18 `reel_creator_*` strings untranslated in all 26 languages (「Use」, 「Your media」, 「Select 6 photos」, counters, toasts); TD-1 stale What is Reel Creator? body | ISS-RCAT-14 `[MUI]` (PC-Doc), sister batch: the same strings, file once |
| TC-116, TC-119 | Send Feedback raw 「<font color=…>」 markup, ARA, TRK | ISS-RCAT-15, sister batch |
| TC-118, TC-120 – TC-125 | Send Feedback required 「*」 white, PLK, FAR, HEB, SVE, DAN, NOR, UKR | ISS-RCAT-16, sister batch |
| Per language | CHS 你/您, ESP tú/usted, KOR / DEU / ITA / UKR names, FRA, RUS, NLD, IND, THA, MAY, ESM, ARA, VIT, PLK, TRK, DAN, NOR wordings (this run's TD-3 – TD-5, TD-7, TD-15, TD-17, TD-19, TD-21, TD-22, TD-24, TD-25, TD-27 – TD-30, TD-33, TD-35, TD-36, TD-38, TD-40, TD-43, TD-45) | ISS-RCAT-17 – ISS-RCAT-35, sister batch (`dedupe.txt` maps each) |

## Not raised (cited or ruled)

| Item | What | Why |
|---|---|---|
| TC-103, TC-107 – TC-111, TC-113, TC-115, TC-118, TC-119, TC-125 | Template description over two lines cut with 「…」, no 「… More」 | TC-019's defect, open same-OS ticket DRA262612P0082 (`dedupe.txt`). |
| TC-118 – TC-125 | Add Media 「Premium」 source badge at the right edge | Source row ruled NAB on Android (DRA262612P0085). |
| TC-100 – TC-125 | Launcher tile / AI Magic card names from the CMS (e.g. SVE 「Cinematic Reel-skapare」) | CMS text (KP-184); the English card is DRA262612P0081. |
| TC-118, TC-122 | PLK 「Filmowe rolki」, SVE 「Filmiska reels」 on the Launcher, shorter than the page name | Ruled NAB 2026-12-01 (DRA262611P0402). |
| TC-116, TC-120 | ARA / FAR digits inside the English strings (「Select ٦ photos」, 「۶/۶」) | Part of the untranslated strings (ISS-RCAT-14). |
| TC-116, TC-120, TC-121 | Layout keeps the English order in ARA / FAR / HEB | Expected (KP-151): not a fail, doubt or eBug. |
| TC-117 (O-2) | VIT Launcher shortcut 「Hoán Đổi Chuyển Động Nhân Vật」 (AI Character Motion Swap) cut to 2 lines with no 「…」 | Another feature's shortcut, not Reel Creator's: parked for that feature's knowledge, not drafted in this batch. |
| Photos & Videos screens | 「Photos & Videos」 type row, 「n/N files · Video …」 counter, file / video limit toasts, 「Select photos & videos」, Language and Aspect Ratio menus | Not reached: no Photos & Videos template on Stage (REQ-017, ISS-RCO-16 of R2); the APK read (TC-099) covers their strings. |

## Translation doubts

None of this batch waits for your call. Opus's own doubts (the 「PowerDirector Pro」 page: TD-18, TD-20, TD-23, TD-26, TD-31, TD-32, TD-34, TD-37, TD-39, TD-41, TD-42, TD-44, TD-46, TD-47) were shown on screen and have a plainly better wording, so they are filed above (`mui.md` §4). The APK pre-reads TD-2, TD-8 – TD-14 and TD-16 are the same strings and wordings as the sister run's and wait in the sister batch's Translation doubts panel: decide them there once for both features.

## Reconciliation against the run

Every row of the MUI phase (27, all Fail `defect`) and every translation doubt (TD-1 – TD-47, `runs/2026-12-10-mui/mui-doubts.md`).

### Row-by-row map

| Row | Lang | Result | Where it went |
|---|---|---|---|
| TC-099 | all | Fail (defect) | ISS-RCAT-14 (sister; 18 strings × 26 languages; TD-1 – TD-16 from the APK) |
| TC-100 | CHT | Fail (defect) | ISS-RCAT-12, ISS-RCAT-14 |
| TC-101 | CHS | Fail (defect) | ISS-RCAT-12, ISS-RCAT-14, ISS-RCAT-17; ISS-RCO-18 (TD-18) |
| TC-102 | JPN | Fail (defect) | ISS-RCAT-12, ISS-RCAT-14; ISS-RCO-32 (O-1) |
| TC-103 | ESP | Fail (defect) | ISS-RCAT-12, ISS-RCAT-14, ISS-RCAT-18, DRA262612P0082 |
| TC-104 | KOR | Fail (defect) | ISS-RCAT-12, ISS-RCAT-14, ISS-RCAT-19 |
| TC-105 | DEU | Fail (defect) | ISS-RCAT-12, ISS-RCAT-14, ISS-RCAT-20; ISS-RCO-19 (TD-20), ISS-RCO-33 (O-1) |
| TC-106 | FRA | Fail (defect) | ISS-RCAT-12, ISS-RCAT-14, ISS-RCAT-21 |
| TC-107 | ITA | Fail (defect) | ISS-RCAT-12, ISS-RCAT-14, ISS-RCAT-22, DRA262612P0082; ISS-RCO-20 (TD-23) |
| TC-108 | RUS | Fail (defect) | ISS-RCAT-12, ISS-RCAT-14, ISS-RCAT-23, DRA262612P0082; ISS-RCO-34 (O-1) |
| TC-109 | PTB | Fail (defect) | ISS-RCAT-12, ISS-RCAT-14, DRA262612P0082 |
| TC-110 | NLD | Fail (defect) | ISS-RCAT-12, ISS-RCAT-14, ISS-RCAT-24, DRA262612P0082; ISS-RCO-21 (TD-26) |
| TC-111 | IND | Fail (defect) | ISS-RCAT-12 (emojis), ISS-RCAT-14, ISS-RCAT-25, DRA262612P0082 |
| TC-112 | THA | Fail (defect) | ISS-RCAT-12, ISS-RCAT-14, ISS-RCAT-26; ISS-RCO-35 (O-1) |
| TC-113 | MAY | Fail (defect) | ISS-RCAT-12 (emojis), ISS-RCAT-14, ISS-RCAT-27, DRA262612P0082 |
| TC-114 | HIN | Fail (defect) | ISS-RCAT-12, ISS-RCAT-14; ISS-RCO-22 (TD-31) |
| TC-115 | ESM | Fail (defect) | ISS-RCAT-12 (emojis), ISS-RCAT-14, ISS-RCAT-28, DRA262612P0082; ISS-RCO-23 (TD-32) |
| TC-116 | ARA | Fail (defect) | ISS-RCAT-12, ISS-RCAT-14, ISS-RCAT-15, ISS-RCAT-29; ISS-RCO-24 (TD-34) |
| TC-117 | VIT | Fail (defect) | ISS-RCAT-12, ISS-RCAT-14, ISS-RCAT-30; ISS-RCO-25 (TD-37) |
| TC-118 | PLK | Fail (defect) | ISS-RCAT-12, ISS-RCAT-13, ISS-RCAT-14, ISS-RCAT-16, ISS-RCAT-31, DRA262612P0082; ISS-RCO-26 (TD-39) |
| TC-119 | TRK | Fail (defect) | ISS-RCAT-12, ISS-RCAT-14, ISS-RCAT-15, ISS-RCAT-32, DRA262612P0082; ISS-RCO-27 (TD-41) |
| TC-120 | FAR | Fail (defect) | ISS-RCAT-12, ISS-RCAT-14, ISS-RCAT-16 |
| TC-121 | HEB | Fail (defect) | ISS-RCAT-12, ISS-RCAT-14, ISS-RCAT-16 |
| TC-122 | SVE | Fail (defect) | ISS-RCAT-12, ISS-RCAT-14, ISS-RCAT-16; ISS-RCO-28 (TD-42) |
| TC-123 | DAN | Fail (defect) | ISS-RCAT-12, ISS-RCAT-14, ISS-RCAT-16, ISS-RCAT-33; ISS-RCO-29 (TD-44) |
| TC-124 | NOR | Fail (defect) | ISS-RCAT-12, ISS-RCAT-14, ISS-RCAT-16, ISS-RCAT-34; ISS-RCO-30 (TD-46), ISS-RCO-36 (O-1) |
| TC-125 | UKR | Fail (defect) | ISS-RCAT-12, ISS-RCAT-14, ISS-RCAT-16, ISS-RCAT-35, DRA262612P0082; ISS-RCO-31 (TD-47) |

### Owner split

| Owner | Entries |
|---|---|
| PC-Doc | ISS-RCO-18 – ISS-RCO-31 (Pro page translations, one per language) |
| RD | ISS-RCO-32 – ISS-RCO-36 (Pro page footer links break inside a word, one per language) |
| PM | — |

### Open questions

The MUI rows assert R-112 / R-113 (REQ-002), which carry no Q-id; no MUI row cites one. Q-18 (Photos & Videos limits) stays `not-reached` from R3 for the same reason the MUI walks skipped those screens (REQ-017), and the MUI phase does not change it. This phase opens no new question. Nothing is left open.

### Filing order

On TR261204-0027 (17.0.0.2612041), after your decisions and after the sister batch: file ISS-RCAT-12 – ISS-RCAT-35 once from the sister batch (they cover this feature's screens too), then ISS-RCO-18 – ISS-RCO-31 (PC-Doc) and ISS-RCO-32 – ISS-RCO-36 (RD) from here.
