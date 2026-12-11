# Summary 優先 Description — 1.16.0

新建或實質重新整理的 QA Description 採以下順序，讓 RD 先看到問題，再閱讀完整環境：

1. `Summary:` — 保留兩行 `實際：`／`預期：`，描述問題與預期；已知影響可簡短納入，不補造影響或新主張。
2. `Preconditions:` — 必要起始狀態、fixture 與重現關鍵條件。
3. `Repro Steps:` — 最短而完整的編號操作；不省略必要觸發條件。
4. `Result:`、`Expect Result:` — 保留既有英文結果、中文摘要及證據綁定。
5. `Environment:` — 原有產品、完整 build、OS、硬體、語言、DPI 與相關設定；只移動位置，不刪減已提供的資料。
6. `Reproducibility / Scope:` — 已觀察的重現比例、版本與驗證範圍。
7. `Attachments:` — 詳細重現／技術資料與圖片 HTML。

例如僅在 150% DPI 發生，應在 Summary 或 Preconditions 先點明，完整環境仍放在後置 Environment。產生器保留輸入的摘要、前提、步驟與環境內容，不自行推測哪些設定是原因。技術診斷仍留在 For AI MD；圖片與 MD 的 HTML 內嵌規則不變，不新增重複上傳。

## 新準備與歷史資料的界線

`human-delivery.ts` 新輸出一律使用 Summary 優先的 qa-v3。產生前完成原有語言、bilingual、Scope、附件與 filing 檢查，依新文字計算 MD spans、Description hash 及 HTML 內嵌 MD hash。HTML 卡片版型、樣式及圖片規則未改；其驗證器可從新舊 Description 順序讀取相同環境資料。

receipt-workflow 的新 review、`approveContent` 與 `check-new-work` 都檢查新順序，不依賴可省略的 layout／admission 標記。錯序、漏段、重複段落及 Summary 前的文字會列為本案準備缺口，先完成可獨立處理的其他案件，再整理本案；不另增一輪使用者確認。

一般 `check-draft`、`inspect`、`resume` 與發布讀回繼續接受原本支援的歷史文字。明確檢查新建／整理文字時使用：

```powershell
npm run check-draft -- input.json --new-work
node --import tsx scripts/check-new-work.ts batch.json
```

`--new-work` 是單份文字的額外新順序檢查；完整新案件仍須通過 batch 的 new-work、內容審核、原有核准及執行收據閘門。未加旗標的一般相容檢查不是新版新建合規證明；省略旗標也不能繞過新內容核准的必檢。

- **RD 原文**：保持 Description 原始 bytes、CRLF、段落與引號；不加 Summary、不重排。QA 產生器仍拒絕 RD 模式，轉單保持原有原文雜湊檢查。
- **既有核准**：保持原 snapshot／digest、文字、附件及真實核准範圍。升版不改字、不更新 hash、不要求重審；舊版 Environment 優先的 qa-v3 及支援的 qa-v2 保持可讀與可續作。
- **已發布內容**：不回寫遠端文字或改附件。不因本次排版規則重建已完成案件，仍沿用完成收據與未知操作先對帳規則。
- **明確要求整理的未核准草稿**：在新輸出目錄重新產生，檢查摘要、步驟來源、實際證據與原生 replay 是否仍支持全部主張，再更新本地 Description／semantic／MD 綁定。單純重排不自動啟動產品重跑，不可冒造新觀察或授權。若內容原已核准，本版本不自動改寫；任何另行授權的實質修改仍遵守原有核准範圍規則。

本版不變更 batch、ContentApproval、execution receipt 或 completion schema；不把新順序閘門放入既有核准的 runtime inspection。缺少 dedupe／容量、來源或附件 byte 讀回，仍不能因排版通過而省略。

## 合成範例與驗證範圍

[`summary-first-description.synthetic.txt`](../examples/summary-first-description.synthetic.txt) 由新版產生器輸出，僅為排版示範，不是產品證據或發單授權。歷史 writing.sample.json／qa-v2 範例保留原文作為相容性 fixture。

離線測試包含新產生器與 MD／HTML 綁定、28 組任兩段交換、8 組缺段、8 組重複段、Summary 前文、CRLF、新核准不可藉省略標記繞過、錯誤案件 hold 不影響可核准案件、單次核准串接嚴格發布與完成、缺少附件讀回仍拒絕、文字修改使舊綁定失效，以及 RD／歷史 draft 唯讀相容。

跨版本控制使用已發布 v1.15.3（ZIP SHA256 `c6a700e85640c8bd5b4fd6e2e1058603d1a5bea7b4efe7f60431fe8b769a3aac`）實際產生原順序 review、核准與完成收據，交給新版續作與記錄，另確認同一份舊格式若走「新核准」仍被順序閘門攔下。測試使用合成資料，不代表真實使用者核准。

本次只有離線產生與檢查，沒有產品操作、遠端 eBug 修改、網站部署或新的瀏覽器視覺驗收。完整測試數、型別／Skill 檢查、分享包雜湊與獨立解壓驗證結果記於外部 release acceptance 收據。


本次原始目錄驗證：完整套件 469／469 通過，0 失敗、0 跳過；新增順序測試 6 項、關聯 admission 測試 48 項、跨版本控制 4 項通過，TypeScript 與 Skill Creator 格式檢查通過。一般素材打包工具仍逐字保留輸入 Description，不能把低階素材準備或一般相容檢查視為新 QA 合規；新建／整理案件須走上述 fresh review／approval／new-work 閘門。獨立分享包測試結果與雜湊另存 release acceptance 收據，不改寫壓縮包本身。

Quick Guide 的新 QA 順序列已同步為 Summary 優先；僅文字調整，沒有更動其版型或互動，亦未宣稱新的瀏覽器視覺驗收。


## 1.16.1 反向驗證修補

見 [本輪驗證](summary-audit-1.16.1.md)。只有行首的精確標題被視為段落；摘要或步驟中的 Environment: 字樣保留為內容，不造成缺圖／環境不符誤報。新建 Environment 不可空白；保留原輸入環境，缺資料時明列已知限制或無法取得的原因，不為排版啟動新產品操作。此限制不回套既有核准、歷史讀回或 RD 原文。

check-draft 的 --new-work 可放檔名前或後；未知旗標、--new-work=false／true 這類非支援寫法會明確報錯，不會悄悄退回歷史檢查。一般未加旗標的相容檢查仍保留，完整新 QA 核准仍必經獨立強制的 fresh review／approval／new-work 閘門。


## 1.16.2 不可見字元與 CRLF

新建環境若只有零寬、預設不可見或控制字元，不能算已提供環境資訊；僅以去除這些字元的檢查視圖判斷空白，不改寫仍有可見資訊的原文。多行 CRLF 環境保留原來行尾與全部內容，HTML 可讀性檢查的雙方視圖一致正規化 CRLF；原始 Description／MD／HTML、雜湊與下載 bytes 不因此改動或放寬。

此新空白限制僅用於新建／實質整理的 QA；既有精確核准即使原先環境只有不可見字元，仍依原 snapshot／內容／收據續作，不自動重寫或要求重審。RD 原文維持原位與原始 bytes。旗標解析規則未變，-- 分隔符、重複的裸 --new-work，以及含空白／類似旗標的合法檔名均有控制測試。見 [本輪驗證](summary-audit-1.16.2.md)。


## 1.16.3 空白字形與環境末尾換行

新建環境只有 U+2800 點字空格也不能算提供了環境資訊；判斷僅作用於空白檢查視圖，不刪改仍有實際文字的原始內容。原先已核准的點字空格／不可見環境仍依精確原核准續作，不自動重審或回寫。

環境來源值末尾的 CR 可能與模板 LF 合成 CRLF；可讀性比較僅忽略環境值末尾 CR／LF，不忽略內部資訊或任意空白，原始 Description、MD、HTML 及其雜湊仍保留。即使重算 HTML 雜湊，環境事實被改動仍不能通過一致性檢查。CLI、RD 與發布／完成流程未改；見 [本輪驗證](summary-audit-1.16.3.md)。


## 1.16.4 格式標記本身不算環境資訊

部分 Unicode Cf 格式標記並非 Default_Ignorable。新建環境僅含格式標記時仍屬沒有環境描述；檢查視圖一併略去 Cf，不刪改仍有資訊的原始文字。有實際版本／環境文字並包含這些標記時，字元與雜湊保持原樣；既有核准也不回套新限制。

124 組環境前綴／末尾 CR、LF 組合，以及旗標、RD、發布讀回、完成與未知操作規則均保留控制。見 [本輪驗證](summary-audit-1.16.4.md)。
