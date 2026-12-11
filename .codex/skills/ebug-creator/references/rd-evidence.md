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

## Agentic Editor：依 Bug Logger v1.6 選取相同時段

參考使用者提供的 `Bug Logger v1.6.zip` 中 20260611_bug_logger.ps1 的 **Iris collect Flow4**，僅移植本地唯讀複製方法，不執行附檔、不移植 Registry、HTTP 上傳或關閉程式流程：

1. 先核對本次執行檔與版本資料夾，明確指定 `%ProgramFiles%/CyberLink/PowerDirector/<版本>`、`%APPDATA%/CyberLink/PowerDirector/<主版本>`，不掃描其他版本、不自動選最新 logger。
2. 指定一個 `dmp/logger-yyMMdd-HHmmss.txt`。檔名為啟動時間，內文時間為最後活動；結束範圍為最後內文活動後 2 分鐘。開啟中的檔案 mtime 可能不更新，不能拿來代替 logger 內文時間。plan 指定時區及含時區的實際重現區間，必須完全落在該啟動範圍內。
3. 複製這組 logger、同時間 logger_MO／logger_CES、時段內 CLFileDLer；Iris/data/sessions 以每個 session 子檔的最新修改時間判斷，匹配時保留整個對話，即使它是重新開啟的舊對話。Iris/data/llm_dump 選範圍內檔案。
4. 加入必要 UserConfigure 的 ini/json/cfg/xml（排除 AIAnchorCustomImageProfile／CacheDBFiles）及 InplaceEditMenu_MDinput；設定檔是目前快照，不聲稱是歷史快照。每檔最多 32 MiB、總計最多 256 MiB，超限明列缺口，不刪減原檔或靜默丟棄。
5. logger 首行 ver 與執行檔 build 比對；不同時保留原值、對應理由與使用者接受憑據。來源複製前後檢查，寫入中的不一致快照標 uncertain。檢查對話 turns、LLM dump、Iris／Agentic log 記錄；缺件或狀態不明不算 matched。PDR 正在執行是正常狀態，不要求關閉或產生 End 行。
6. ZIP 包含 collect_info.json/txt 與每個來源快照的雜湊／時間。receipt 綁 issue ID、精確區間、build、ZIP SHA256 與每個成員 bytes；工具不刪來源、不關閉 PDR、不改 Registry、不上傳。

```text
node --import tsx scripts/iris-log.ts examples/iris-log-plan.sample.json NEW-iris-output
```

以上**只檢查計畫**，不收集。只有使用者在目前對話授權實際收集後，才可在同一指令加 `--collect`；JSON、CLI flag、skill 安裝或離線驗收都不是授權。本次開發未實際收集任何 PDR log。

新 PDR 診斷 metadata 加 `agentic: {applicable, reason, sourceRefs, irisLog?}`。Agentic Editor／聊天／Iris 行為要 applicable=true，不因標題沒寫 Agentic 就跳過。非相關問題填 false 並說明依據。irisLog 沿用 DiagnosticItem（status/path/sha256/build/observedBuild/startedAt/endedAt/sourceRefs/buildAssociation），另加 receiptPath；時間與 build 須與 replay 匹配。Iris receipt 的 buildAssociation 不能取代 DiagnosticItem 的來源與接受欄位。

缺檔填 status=missing、reason、sourceRefs；診斷區直接顯示缺件原因。適用 Agentic 卻沒有 matched receipt，或區間／build／雜湊不一致，保持 hold，不自動收集、不拿別次資料替代。離線報告的 diagnosticGaps 保留這些缺口；HTML 結構通過不等於可發單。RD 原文轉送不受這項 QA 強制收集規則影響。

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
