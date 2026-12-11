<!-- Product-specific source relocated 2026-12-11; command paths remain relative to the ebug-creator skill root. -->

# eBug 內容格式模板（依真實語料）

> Historical wording/corpus reference. For newly prepared QA Description order, two-line summary and double-quoted objects/files, follow [writing.md](../../../../.claude/skills/ebug-creator/references/writing.md). RD source text remains verbatim.

依據：原工作區的歷史 corpus 統計；分享包不包含內部 corpus。此參考非執行前提，缺少 corpus 時使用同包 writing.md 與範例。
語料包含 1,831 筆 MyEdit Biz eBug（bugCode / short_description / information），於 2026-08-20 統計歸納。

## Short Description

```
MyEdit Biz {version} - [AIFound]{[Tag]...}{Feature}({Sub-feature}): {問題陳述}
```

歷史真實語料範例（原文保留，不是新 Spec Agent 單的完整標題模板；新標題必須在產品／版本後加入一次 [AIAgent]）：

```
MyEdit Biz 1.8.0 - [UX]AI Try On(Multiple Garments): Able to click Delete All button when Garment photo is empty
MyEdit Biz 1.8.0 - [8 Langs]Image generator: Seedream 5.0 pro description is not localized
MyEdit Biz 1.8.0 - [UI][CT]Photo Editor(Text Effect): Text Effect selection border & Box corner rounding does not sync with figma
MyEdit Biz 1.8.0 - AI Try On: Two tool room title are not synced with spec
```

規則：

1. 版號在產品名之後、破折號之前：`MyEdit Biz 1.8.0 - `。**不是** `MyEdit Biz - 1.8.0`。
2. 歷史語料的內容 Tag 常見 0 到 2 個（新單按來源擇一：規格測試 [AIAgent]，AI 探索 [AIFound]），放在選定的來源標籤後、功能名前，通常不加空格。1,831 筆中 1,423 筆有 tag。
3. Sub-feature 用小括號接在功能名後，沒有子區域就省略。
4. 功能名與問題陳述之間用 `: `。
5. 問題陳述為一句話、句首大寫、句尾不加句號。
6. **只有一個 short description。語料中 0 筆有 Alternative，不要產替代版本。**
7. **Spec Agent 規格測試只放 `[AIAgent]`；AI 探索只放 `[AIFound]`，不並掛**，再接內容 tag，例如
   `MyEdit Biz 1.8.0 - [AIFound][UX]AI Video Generator: ...`。
   規格符合性或回歸測試不可使用 `[AIFound]`。不要使用語料中不存在的 `[Agent Filed]`。

### Tag 詞彙表（依出現次數）

分類標籤：`[UI]` 680、`[Strapi]` 67、`[UX]` 62、`[Side Effect]` 60、`[8 Langs]` 28、
`[Quality]` 20、`[AIFound]` 20、`[Performance]` 15、`[Preview]` 7、`[Spec Update]` 7、
`[SEO]` 5、`[GIF]`、`[JPN]`

人員縮寫：`[JT]` 290、`[MX]` 24、`[CT]`

沿用既有詞彙，不要自創新 tag。

## Information（Description 欄位內文）

區段固定順序，出現率：Repro Steps 1830/1831、Expect Result 1810、Result 1714、Note 1415。

```
Repro Steps:
1. Open demo server.
2. {步驟}
3. {步驟}

Result:
{實際觀察} (ref to attachment)

Expect Result:
{應有行為}

Note:
{選填}
<Codex Reviewed>
```

規則：

1. **四個區段之間各空一行**：Repro Steps、Result、Expect Result、Note 彼此以空行分隔。
   （compiled.json 匯出時把換行去掉了，所以語料看起來全部黏在一起，實際填單時要空行。）
2. Repro Steps 第 1 步固定 `Open demo server.`（以 demo server 為基準）。
3. 同一步驟內的連續動作用 ` > ` 串接，例如
   `2. Enter AI Try On > One Model, Multiple Garments.`
4. **`Result:`、`Expect Result:`、`Note:` 的內容一律從下一行開始寫**，不要接在冒號後面。
   （compiled.json 匯出時把換行都去掉了，所以語料看起來像接在冒號後，那是匯出假象。）
5. Result 結尾加 ` (ref to attachment)`，**不加句號**。語料 1,476 筆用此寫法，
   93 筆用 `(See the attachment)`，以前者為準。
6. Result / Expect Result 若有多點，用 `1.` `2.` 編號接續寫。
7. Note 只放簡短的行政／參照資訊（是否 side effect、環境檢查結果、來源、參照連結）。
   詳見下方「長度校準」第 5 條。沒有內容時仍保留 `Note:`。
   **Note 最後獨立一行放 `<Codex Reviewed>`**，不加句號。
   語料 62 筆採此寫法（58 筆屬 1.8.0，為現行慣例）。注意 compiled.json 匯出時把換行
   去掉了，所以語料看起來是 `Note:<Codex Reviewed>` 與 `Note:Production: [NG]<Codex Reviewed>`；
   還原後即為各自獨立一行。
8. 有 Figma 連結時寫成 `Figma: {link}`（語料 163 筆）。
9. Severity 不寫在遠端內文，它是表單欄位；但本地 metadata 必須另記正式功能性／UI-UX 判級、理由、證據充分度與遠端映射（見 severity.md）。語料僅 3 筆把 Severity 寫進內文，這不代表可以省略本地評估；歷史語料不回填或改寫。

## 長度校準（1,831 筆實測，務必遵守）

**這是最容易寫壞的地方。語料的風格是極度精簡，細節放附件與 Note，不要把報告內文整段搬進來。**

| 區段 | 中位數 | 平均 | p90 | p95 | 最長 |
|---|---|---|---|---|---|
| Short Description | 112 | 115 | 148 | 160 | 225 |
| Repro Steps | 119 | 130 | 200 | 233 | 718 |
| Result | 79 | 87 | 120 | 145 | 619 |
| Expect Result | 60 | 66 | 101 | 119 | 286 |
| Note | 92 | 109 | 203 | 277 | 1185 |

（單位為字元，不含區段標籤本身。）

實務準則：

1. **Result 一句話**講觀察到的缺陷，然後 `(ref to attachment)`。
   文法簡潔扼要，直述句，不要子句堆疊、不要並列比較、不要加推論。
   全語料只有 0.1% 超過 400 字元。超過 150 字元就該懷疑自己在塞細節。
2. **Result 不必與 Short Description 逐字相同，但兩者的意思不能相差太多。**
   Short Description 指的是哪個缺陷，Result 就描述同一個缺陷；
   不可以各講各的，也不可以在 Result 換成另一個問題或擴大範圍。
3. **Repro Steps 通常 3 步**，第 1 步固定 `Open demo server.`，
   其餘用 ` > ` 把動作串在同一步，不要一個動作一行。
4. **Expect Result 一句話**，比 Result 更短，通常是把 Result 改寫成應然（should / should not）。
5. **Note 只放簡短的行政／參照資訊，不要放分析。**
   語料 1,374 筆有 Note，中位數僅 92 字元，且有 **25% 是空的**。
   **不要寫 Impact 分析、不要寫「尚未驗證的範圍」、不要放量測數據** ——
   語料中沒有任何一筆這樣寫。量測結果靠附件呈現，這就是 `(ref to attachment)` 的用意。

   語料實際會出現的 Note 類型：

   - **是否為 side effect**
   - **跨環境／跨產品檢查結果**：`Production: [NG]`、`MyEdit: [ok]`、`Others dialog: [OK]`
   - **特定 build 的驗證**：`Test on v1.8.0-08112034: [OK]`
   - **來源**：`Raised in 8/17 MyEdit Business UI Review.`、`Raised by Rock.`
   - **範圍釐清**：`This issue is not related to DPI.`
   - **需要誰決定**：`Need PM/Designer to check if the current displaying is expected.`
   - **參照連結**：`Figma = <link>`、`PM spec: <link>`、`Source: <link>`、`Bug Report slide: <link>`

   使用者若在當次交代要放其他資訊，才額外加。沒有東西可寫就讓 Note 空著。
6. **用字要簡單好懂，不要用行話。**
   讀 eBug 的是 RD 與 PM，不是做這次測試的人。能用白話講的就用白話：
   `baked-in letterbox bars` → `black bars`、`embedded` → `adds`、
   `effective frame` → `actual picture`。專業術語只在確實需要精確時才用。
7. **不要寫內部測試編號。**
   `r07`、`r08`、`I-02`、`BR-05` 這類編號只有本次測試的人看得懂，
   對讀單的人是雜訊。要交代對照組就直接描述設定，例如
   `reproduced with audio on and audio off`、`the other 12 models do not have this`。

真實 Result 範例（皆為 1.8.0）：

```
Nano Banana 2 Lite have new tag. (ref to attachment)
Doesn't show AI Video Ad Studio. (ref to attachment)
Doesn't pop up warning dialog after uploading over 150 clothing images. (ref to attachment)
Bottom gradient is not displayed when additional options are available below the visible area. (ref to attachment)
```

For a reviewed complete example, use `worked-example.md`; its final version supersedes older drafts.
