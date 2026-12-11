<!-- Product-specific source relocated 2026-12-11; command paths remain relative to the ebug-creator skill root. -->

# 同一隻 bug 的五個版本

> Historical wording/corpus reference. For newly prepared QA Description order, two-line summary and double-quoted objects/files, follow [writing.md](../../../../.claude/skills/ebug-creator/references/writing.md). RD source text remains verbatim.

素材：探索性測試發現「Veo 3.1 選 9:16 時，產出影片內嵌上下黑邊」。
以下是從錯誤版改到定版的完整過程，每一版都標出被退回的原因。

各段長度對照基準（語料中位 / p90）：
Short Description 112/148、Repro Steps 119/200、Result 79/120、Expect Result 60/101、Note 92/203

---

## v1 — 被退回：Result 700 字元

```
MyEdit Biz - 1.8.0 [Agent Filed] AI Video Generator : Output embeds top and bottom black bars so the effective frame is not 9:16

Repro Steps:
1. Open demo server.
2. Sign in > Open AI Video Generator (/en/solutions/ai-video-generator/edit).
3. Select model Veo 3.1 > Set aspect ratio 9:16 > Set duration 4 seconds > Set resolution 720p.
4. Enter a prompt > Click Generate > Download the result as a native mp4 after generation completes.
5. Inspect the downloaded file with ffprobe and ffmpeg cropdetect.

Result: The container resolution is 720x1280 (ratio 0.5625, which looks correct), but the actual picture content is only 720x1084, with 98px black bars embedded at the top and the bottom (cropdetect=720:1084:0:98). The bars take 15.3% of the frame height, so the effective ratio is about 2:3. Both the Audio On and the Audio Off outputs reproduce this. Veo 3.1 Lite from the same Google family, and the other 12 models including Seedance, Kling, Vidu, PixVerse and Wan, all output a full frame without black bars. (ref to attachment)
```

問題：Result 700 字元（語料最長 619）。版號位置錯（應為 `MyEdit Biz 1.8.0 -`）。
Repro 5 步過細。內容黏在冒號後。

---

## v2 — 被退回：規則訂太死

改短了，但同時訂出「Result 必須逐字鏡射 short description」的規則。
使用者：不必逐字相同，但意思不能相差太多。

---

## v3 — 被退回：行話 + 內部編號

```
Result:
Veo 3.1 outputs baked-in letterbox bars when 9:16 is selected. (ref to attachment)

Note:
Control data from the same test run, same settings:
r07 Veo 3.1, Audio Off -> container 720,1280 / detected crop=720:1084:0:98
r08 Veo 3.1, Audio On -> container 720,1280 / detected crop=720:1084:0:98
r13 Veo 3.1 Lite, Audio Off -> container 720,1280 / detected crop=720:1280:0:0
Impact: ...
Not yet verified: ...
```

問題：`baked-in letterbox` 看不懂。`r07/r08/r13` 是內部編號。

---

## v4 — 被退回：Note 是分析報告

行話和編號都拿掉了，但 Note 仍有 `Impact:` 與 `Not yet verified:`，共 467 字元。
語料裡沒有任何一筆這樣寫。

---

## v5 — 定版

```
MyEdit Biz 1.8.0 - [AIFound][UI]AI Video Generator: Veo 3.1 adds black bars to the top and bottom of 9:16 videos

Repro Steps:
1. Open demo server.
2. Enter AI Video Generator > insert prompt > choose 9:16.
3. Choose Veo 3.1 > generate > download the result.
4. Observe result.

Result:
Veo 3.1 adds black bars to the top and bottom of the video when 9:16 is selected. (ref to attachment)

Expect Result:
Veo 3.1 should fill the whole 9:16 frame without adding black bars.

Note:
Not a side effect. Veo 3.1 only, the other 13 models are not affected.
<Codex Reviewed>
```

長度：Short 116、Repro 150、Result 101、Expect 67、Note 85 —— 全部落在中位數附近。

---

## 自我檢查清單

送出前逐條檢查：

1. 探索性測試的 Short Description 是 `MyEdit Biz {版號} - [AIFound][Tag]{功能}({子功能}): {問題}` 嗎？版號在破折號前，且探索只放 [AIFound] 恰好一次、位於產品／版本後及其他標籤前？
2. Result 有沒有超過 120 字元？超過就是在塞細節。
3. Result 與 Short Description 講的是同一個缺陷嗎？
4. Expect Result 比 Result 短嗎？
5. 新 QA 的重現率與已知／未驗證範圍是否放在 Reproducibility / Scope，技術細節放在 Technical Notes？不要刪除必要限制。
6. 有沒有 `r07`、`I-02`、`BR-05` 這類內部編號？
7. 有沒有行話？能不能用更白的字講？
8. 新 QA 是否依 writing.md 的八個段落順序，包含兩行有標籤摘要？步驟內操作物件／檔案是否以 ASCII 雙引號標示？區段間空一行，內容放標題下一行？RD 原文不套用此檢查。
9. Result／Expect Result 是否引用相應附件，新 QA Technical Notes 是否以 `<Codex Reviewed>` 結尾？RD 原文不加任何標記。
10. 探索性測試才使用 `[AIFound]`，其他來源沒有誤加嗎？
11. 本地 metadata 是否依正式 functional／ui-ux rubric 記錄 severityAssessment、判級理由、證據充分度及當前 template 的 value／label 映射？證據不足是否另列缺口並暫緩，沒有自動降成 S3？不要把這段評估塞進遠端 Note。
