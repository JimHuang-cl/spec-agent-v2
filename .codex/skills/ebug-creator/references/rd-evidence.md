# 新 QA 的 RD 附件規則（1.5.0）

本規則用於新準備的 QA 草稿／重新產生的 QA 交付。RD → PM 原文轉送維持原文，不增加強制重播／改名；歷史頁面可以驗收，但不能據此宣稱符合新版。三個舊 skill 不需安裝或修改。

## 每項附件怎麼交付

| 類型 | 名稱與呈現 | 核對 |
|---|---|---|
| 來源專案 | `[Source] sample.pds`；其他格式由 source-project role 明確指定 | 新副本 bytes／SHA256 與原檔一致；更新所有交付引用，不改原專案與媒體路徑 |
| HTML 主要實際結果 | 第一張 `[Result]` 必須有已檢視的紅框 | 原圖尺寸、整數座標、sourceRefs、visuallyChecked；縮圖與放大視窗同框 |
| user log／crash dump | `[RD Log] ...`；保持獨立 diagnostic 附件 | 原檔與副本雜湊、重現時間、執行檔與檔內 build；非 crash 顯示不適用原因 |
| Agentic Editor／Iris 問題 | `[RD Log] Iris-ID.zip` 與本地 iris-receipt.json | 選定啟動、重現區間、build、對話 turns、LLM dump、ZIP 成員雜湊 |

HTML 紅框是定位在原圖上的 CSS 疊圖，原始圖 bytes 不變，放大時重建同一組百分比座標。這項規則不把紅框畫進原圖，不生成假畫面。第一張 Result 即主圖，必須放在主要證據位置；若純 crash 沒有可信 Result，列缺件，不編造截圖。其他 Result 可選擇加框。Spec 保留條文裁切規則，不改成全頁紅框。

新 HumanPlan 預設 `deliveryPolicy: "rd-evidence-v1"`，主圖需提供：

```json
{"annotation":{"width":1920,"height":1080,"boxes":[{"x":110,"y":220,"width":320,"height":90}],"visuallyChecked":true,"sourceRefs":["reviewed screenshot region"]}}
```

數字僅示意；須實際看圖後填正確區域，不准沿用此框冒充人工檢視。支援 PNG／JPEG／WebP 尺寸辨識，Spec 裁切仍限原有 PNG 格式。`legacy-v1` 僅供原本舊頁／歷史 fixture，不用來繞過新草稿規則。

## 建立帶標籤副本

```text
node --import tsx scripts/attachment-policy.ts examples/rd-tagging.sample.json NEW-tagged-output
```

計畫使用 `files: [{path, role, sourceRefs}]`，role 為 source-project / user-log / crash-dump / iris-log。只有已存在、用途已核對的檔案可加入；範例路徑是占位，不能直接當成真實附件。輸出必須是新目錄，工具不覆寫原檔、不覆寫重複檔名。tagged-files.json 提供 attachments 與 originalToStaged 對照。

把新列**合併**原附件清單、調整相對路徑，保留 taggedSource 原始路徑／雜湊；同步替換 Description、詳細 MD、requiredFixturePaths、reproduction.requiredFiles／startingState.projectFile、pdrDiagnostics 與來源對照中的交付檔名。更名不應破壞專案內媒體參照，必要時保留目錄結構並另行驗證。單一專案可直接用 `[Source] sample.pds` 交付；需保留專案／媒體目錄時，也可把原 Repro ZIP 以 source-project role 建立 `[Source] Repro.zip` 副本，專案成員沿用 archivedIn 指向新的 ZIP 路徑，成員名稱與媒體參照不改。檢查器要求 archive 的 Source 標籤／原始 ZIP 雜湊與每個 .pds 成員 bytes 匹配，不重複上傳專案成員。媒體原名保持不動。

user log／dump／Iris Log 是獨立 diagnostic 交付，不標 embeddedIn／archivedIn 省略。Iris ZIP 本身就是整包 log；將其 stage 為 iris-log 副本，保留原收集 ZIP、receipt，receiptPath 仍指向原本地收據，archivePath 指交付副本。兩者 SHA256 相同。圖片／AI MD 完整內含 HTML 時仍不重複上傳。

草稿設定 `attachmentPolicy: "rd-evidence-v1"`。human-delivery 的新政策也會自動啟用相同檢查，不能只漏寫 flag 迴避。檢查器核對標籤、角色與原檔雜湊；所有既有精確重播、build、severity、TR／MasterSR、查重、對話核准、遠端讀回及本地回寫門檻維持。

## Product-specific diagnostic collection

Collector selection, installation/log directories, incident windows and any feature-specific diagnostic receipts come from the selected product profile's diagnostics branch. Read that branch only when applicable. The original bounded collector procedure remains there, including no-close/no-delete rules, snapshot limits, missing-evidence holds and authorization boundaries. Preparing attachments does not authorize collection. Shared delivery roles and all replay, hash, review and publication gates above remain in force.

## 最後核對

重建 qa-v3 草稿、重播附件清單與精確文字憑據、唯讀批次頁；變更使舊核准失效。取得對話核准後才按既有發布流程處理。遠端下載核對所有直接附件，HTML 同時核對內含圖片／MD、log ZIP 核對成員；本地保留原始來源、快照 receipt 與歷史。不刪既有遠端附件，不因標籤改名自動上傳第二份。


## 1.5.1 離線驗收修正

- 新版 Result 與 Expected 必須與保留的非裁切原圖 bytes 一致；不能只更新交付雜湊掩蓋差異。紅框主圖的框架、定位、固定樣式與放大視窗一起驗證，額外隱藏樣式／屬性不通過。
- 新版主要 Result 的已檢視紅框可滿足 Spec 的 highlight 證據用途，不需再附一張相同畫面；Spec／actual、原圖、座標與人工檢視仍必須完整，重播與使用者核准門檻不變。舊格式仍要求原本 highlight。
- Iris 不只比收據與 ZIP 雜湊：重新讀 ZIP 內 logger 的 build／內文時間、計算對話 turns／LLM 件數、核對 session／下載器時間及選定啟動，並比對診斷區 observedBuild。缺內部 build 保持 uncertain，即使有對應宣告也不代填。
- 新收據加 timezoneOffsetMinutes；既有 1.5.0 收據可由 logger 檔名與既存啟動時間推回時差，再核對完整內文，不必重新收集；矛盾資料保持 hold。
- .pds 不得標成 user-log 等其他角色；Source 必須為 fixture。Agentic 適用性來源不得是空白字串。


## 1.9.0 新準備流程

新準備／修訂以 [owner handoff 整合規則](owner-handoff-1.9.md) 為準：Source 預設 ZIP／100 MB 雙預檢，receipts-v1 內容核准與執行分離，具名診斷限制、人類 Severity 裁定／依發單 project 決定的 Qt 標籤及 current index。舊格式維持相容；不得以歷史相容冒稱新政策合規，也不得回改歷史核准／Evidence。
