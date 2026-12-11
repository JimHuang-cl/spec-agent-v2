# 閘門盤查與自主續作 — 1.14.1 / 2026-11-05

本次以來源版 1.14.0 為基準，補強為 1.14.1。離線盤查與合成回歸不代表真實產品重播、瀏覽器視覺驗收或遠端發單成功。

## 使用順序與續作

新建／實質修訂 QA：batch 設定 `admissionPolicy: "current-v1"` 與 `executionPolicy: "receipts-v1"`，完成既有資料盤查與安全本地準備 → 共用 current-policy 閘門（可用 `check-new-work.ts batch.json` 預檢）→ review → 真實對話核准 → workflow approve → resume → 授權遠端操作 → record。check-new-work exit 0 表示目前 draft 無離線缺口、2 表示有缺口、1 表示輸入／執行錯誤。known/hold/withdrawn/non-bug 保留原處置，不強迫補成 draft。current-v1 的 inspect／review／approve／resume 自動套用同一組政策檢查，不需另設人工確認。歷史 batch 仍用原 inspect，不回改已發布紀錄。

- 在同一已授權範圍內，自動串接準備、可逆修復、離線檢查、審核頁產生、已核准發布、讀回與本地紀錄。進度回報或工具返回不是暫停指示。
- 先查可用來源、完成可安全完成的工作，再一次彙整真正缺少的事實。不要要求使用者製作 approval JSON、重說已給的核准，或逐票說「繼續」。
- 同一 exact review／Creator／method／欄位／附件的直接核准可涵蓋批次、上傳、讀回與紀錄；執行 dedupe/capacity 收據更新不改內容核准。內容、目標、帳號、方法或附件 bytes 實質變更才重審受影響範圍。
- 單案缺證據或個別能力不可用，記 hold、原因與解除條件，繼續其餘合格項。核准 digest 綁整份 batch：保存已核准 batch 不動，未變更的已核准案件繼續使用原快照；受影響案件另建修訂批次並完整保留來源映射，不為修改一個 held 案件而改掉整份已核准內容。未知 create/upload/save 結果先讀回對帳，不盲重送，也不因換工具或修復而重置預算。
- 真正需要介入：缺少直接發布授權、需新的存取權／登入、必要事實無法從來源取得、涉及來源不明的使用者資料、或全部剩餘工作均受共同阻礙。登入由使用者操作，不索取密碼／OTP。保留明確 pause/stop/offline-only/do-not-file 與工具政策。
- 新建前檢查收據在當下有效；已建案件收尾改核對收據是否涵蓋 observed createdAt，不因晚些完成紀錄而要求重查。新的遠端維護操作仍按其自身當下規則；這項調整不延長上傳／刪除權限。

## 完整檢查矩陣

下列檢查依案件模式適用；不適用必須有依據，不能為通關捏造觀察。工具只驗證輸入一致性及 bytes，實際語意與遠端觀察由執行者負責。

| 階段／閘門 | 實作／規則 | 自動處理與阻擋界線 |
|---|---|---|
| 新版政策不可漏套 | check-new-work.ts + inspect | 新／修訂 QA 必填 semantic、filing、origin、attachment、tag、presentation、English、qa-v3、精簡 Scope、人類可讀交付、dated recent-similar 關聯及必要 starting inputs Source ZIP；RD 原文例外，歷史不遷移 |
| 全來源對帳、處置與拆合關係 | batch.ts validate/inspect、profiles.md | 每個 finding 有歸屬；known 不重建；不確定保留 hold |
| 目標、build、TR、SubSR/MasterSR、Creator、Qt／origin | batch.ts、master-routing.ts、spec-agent-title.ts | 比對真實 live 值；錯目標不以改標籤掩蓋 |
| 去重、近年相似與正式關聯 | filing-checks.ts、publication.md | 本地／live pool、失敗為 unknown；建立前收據有效且無 exact duplicate；正式 Linked Bugs 需讀回 |
| 最小流程、起始狀態、步驟來源、重播與 Expected | reproduction.md、semantic-review.ts | 檢視原生證據與 Expected；hash 綁 exact Description/build/來源；不自動啟動補測 |
| Severity 與 owner | severity.ts、filing-checks.ts | criterion、證據充分性、live mapping 與建議原因；具名裁定保留原評估 |
| 診斷與 Agentic Iris | pdr-diagnostics.ts、attachment-policy.ts、iris-log.ts | 同一重播區間與完整 build；crash dump、log coverage／例外接受均具名綁定 |
| Source、相依媒體與 0-byte | source-bundle.ts | 必要輸入打包、相對路徑、原 bytes、來源與 ZIP 各小於 decimal 100 MB；不偷偷刪素材 |
| 圖像標記、Spec crop、HTML/MD、錄影 | human-delivery.ts、batch.ts、highlight.ts、video-guide.ts | 全檔 hash／容器成員驗證；標框／裁圖／影片須實際視覺檢查；不重複上傳 embedded/member |
| 審核頁與真實直接核准 | workflow.ts approve、batch.ts checkReview | canonical HTML／sidecar、整批 digest、exact decisions、帳號／method、真實訊息；JSON 不創造授權 |
| 執行收據與時間 | workflow.ts resume、preflight.ts | 序號、issue/kind、digest、來源、時效、完整容量清單；未知容量不假稱 server 通過 |
| live 表單與正確 Save | publication.md、save-target.ts | 清除繼承選項、完整 selected set；唯一 Actions Save；Profile 另需授權及真實備份 |
| durable intent／不確定結果 | workflow.ts、filing-ledger.jsonl | create 前落盤，未知結果先對帳；已有 BugCode 禁重建，衝突 BugCode hold |
| 精確讀回／附件 bytes | publication-receipt.ts、workflow.ts record | exact text、target/TR/Creator/owner/severity/problem type/Bug Source、正式 links、全附件下載 hash |
| 本地紀錄與完成數量 | record-published-ebug.ts、current-status.ts | 保留歷史與 verification attempts；pending/known/created/complete 分開，不把送出當完成 |
| 維護／刪除／Save 不明 | attachment-maintenance.ts、attachment-cleanup.ts | 精確授權、獨立下載核對、逐列觀察、保留 inventory、不明 Save 先讀回；不增加確認次數 |
| 讀取 API 與瀏覽器界線 | readonly-api.ts、browser-routing.md | 真實權限、來源及方法，秘密不入紀錄；policy denial 不換途徑繞過 |
| RD 原文轉單 | check-transfer.ts、record-rd-transfer.ts | 原文 bytes、PM routing、既有圖及 source/parent writeback；不強迫套 QA replay |

## 本次修補的可重現缺口

1. 新版政策欄位缺失仍可能走歷史相容檢查通過：新增 current-v1 共用 admission，接入 review／approve／resume，另提供獨立預檢，避免把 legacy 通過當新版合規。
2. conflicting BugCodes 原先仍返回 readback-existing：現在 hold，保留原始事件供對帳。
3. resume 缺少時間、核准 hash 互相綁定與未知 journal scope 檢查：新增拒絕。
4. record 未將核准的 bugSource 與 publication expected 綁定：補上比對，不能用一致但錯誤的 expected/observed 偷過。
5. 收尾強制收據現在有效造成重複前置檢查：改驗證實際建立時有效，略過建立後才新增的有效收據；缺少建立前收據、未來建立時間、錯序／未知來源與建立時過期仍拒絕。
6. 入口／publication 同時指定 apply-conversation 與 receipts-v1 workflow：明確分流，避免先走錯路再要求重做核准。

新工作必須宣告 admissionPolicy=current-v1；它會綁入 batch digest，移除／變更將使原核准失效。工具無法自動辨識未宣告案件是否被操作者錯稱為歷史；舊相容 API 仍保留。供應的 approval／receipt 必須回查真實訊息及觀察來源，程式不認證其真實性。

## 本次驗證結果

- 完整 Creator 離線測試：411 項，411 通過、0 失敗、0 skipped（使用本機 PDR Verifier 1.27.0 跑完 6 項 opt-in 合成交接測試）。
- 變更直接影響的 handoff 測試：33/33 通過（含完整 current-v1 QA 的渲染、核准、續作正向流程）。
- `npx tsc --noEmit --pretty false`：exit 0。
- skill-creator `quick_validate.py`（UTF-8 模式）：通過。
- check-new-work 對歷史 batch.sample.json 保留原可讀性，明確列出缺少的新版政策；未將舊範例改成偽造的新證據。
- 沒有執行遠端發單、附件維護、產品測試或瀏覽器視覺驗收。既有 Quick Guide 的歷史視覺驗收不自動代表本版。
