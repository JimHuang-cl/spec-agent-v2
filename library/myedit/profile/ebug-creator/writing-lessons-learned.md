<!-- Product-specific source relocated 2026-12-11; command paths remain relative to the ebug-creator skill root. -->

# 六個實際犯過的錯

> Historical writing lessons. New QA Description layout and quoted objects/files follow writing.md; do not reformat RD originals. Old Note/four-section examples do not override that layout.

以下每一條都是真的寫錯、被退回、再修正的過程。訓練 agent 時這比規則本身更有用。

---

## 錯誤 1：把測試報告的深度搬進 eBug

**寫成這樣**（Result 欄位，約 700 字元）：

> The container resolution is 720x1280 (ratio 0.5625, which looks correct), but the
> actual picture content is only 720x1084 with 98px black bars embedded at the top and
> bottom (cropdetect=720:1084:0:98). The bars take up 15.3% of the frame height, so the
> effective ratio is about 2:3. Both the Audio On and Audio Off outputs reproduce this.
> Veo 3.1 Lite from the same Google family, and the other 12 models including Seedance,
> Kling, Vidu, PixVerse and Wan, all output full frame without black bars.

**為什麼錯**：語料 Result 的中位數是 **79 字元**，p95 是 145，最長 619。
上面這段比語料中**每一筆**都長。

**正確**：

> Veo 3.1 adds black bars to the top and bottom of the video when 9:16 is selected. (ref to attachment)

**通則**：eBug 是工單不是報告。細節靠附件，這就是 `(ref to attachment)` 存在的理由。

---

## 錯誤 2：從統計推論過頭，訂出過度僵化的規則

發現「Result 與 short description 尾句的詞彙重疊度中位數 = 1.00、85.7% 幾乎一模一樣」後，
就訂了一條「**Result 必須逐字鏡射 short description**」寫進規範。

**為什麼錯**：統計上的高相關不等於強制規則。使用者要的是
「不必逐字相同，但意思不能相差太多」。

**通則**：資料能告訴你慣例長什麼樣，不能替你決定規則該多嚴。
把觀察到的分布當成參考範圍，不要當成鐵律。

---

## 錯誤 3：用了行話

寫了 `baked-in letterbox bars`、`embedded`、`container`、`effective frame`、`cropdetect`。
其中 `baked-in letterbox bars` 甚至是從既有的一張 eBug 抄來的。

**為什麼錯**：讀 eBug 的是 RD 與 PM，不是做這次測試的人。
既有單子裡出現過，不代表那是好寫法。

**正確**：

| 行話 | 白話 |
|---|---|
| `baked-in letterbox bars` | `black bars` |
| `embedded` | `adds` |
| `container` | `the video file` |
| `effective frame` | `the actual picture` |
| `detected crop=720:1084:0:98` | 直接說「實際畫面只有 720x1084」 |

---

## 錯誤 4：寫了內部測試編號

Note 裡放了：

> r07 Veo 3.1, Audio Off -> container 720,1280 / detected crop=720:1084:0:98
> r08 Veo 3.1, Audio On -> container 720,1280 / detected crop=720:1084:0:98
> r13 Veo 3.1 Lite, Audio Off -> container 720,1280 / detected crop=720:1280:0:0

**為什麼錯**：`r07`、`r08`、`I-02`、`BR-05` 這種編號只有做這次測試的人看得懂。

**正確**：直接描述設定 ——
`Reproduced with audio on and audio off.`、`The other 12 models do not have this.`

---

## 錯誤 5：把 Note 寫成分析報告

Note 裡放了 `Impact:`（使用者為什麼在意）與 `Not yet verified:`（哪些情境還沒測），
共 563 字元。看起來很專業，但語料裡**沒有任何一筆這樣寫**。

**語料實況**：1,374 筆有 Note，中位數 **92 字元**，**25% 是空的**。
實際會出現的內容只有這幾類：

- 是否為 side effect
- 跨環境／跨產品檢查結果：`Production: [NG]`、`MyEdit: [ok]`
- 特定 build 的驗證：`Test on v1.8.0-08112034: [OK]`
- 來源：`Raised in 8/17 MyEdit Business UI Review.`、`Raised by Rock.`
- 範圍釐清：`This issue is not related to DPI.`
- 需要誰決定：`Need PM/Designer to check if the current displaying is expected.`
- 參照連結：`Figma = <link>`、`PM spec: <link>`、`Source: <link>`

**正確**：

> Not a side effect. Veo 3.1 only, the other 13 models are not affected.

---

## 錯誤 6：從被破壞過的資料推論格式

用來統計的 `compiled.json` 在匯出時把**所有換行都拿掉了**（1,831 筆中 0 筆含換行）。
於是語料看起來長這樣：

> `Repro Steps:1. Open demo server.2. ...Result: ...Expect Result: ...Note:...`

就據此推論「內容直接接在冒號後、區段之間不空行」，兩件事都錯。

**實際格式**：區段之間空一行，且 `Result:`、`Expect Result:`、`Note:`
的內容都從**下一行**開始。

**通則**：從資料歸納前，先確認資料本身沒有在匯出、轉檔、清洗過程中失真。
統計看起來很有說服力，但如果來源被破壞過，結論會非常有自信地錯。
