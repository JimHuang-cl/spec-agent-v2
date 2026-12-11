# 1.8.0 發單完整性與相容邊界

本文件適用新準備或修訂 QA 草稿；不回改已發布單、不改歷史 Evidence、不授權測試或發布。歷史無政策標記仍可讀，不能因此宣稱符合新版。

## 流程與既有證據

開始整理前寫清楚「起始狀態 → 觸發操作 → 異常結果」，並將每段對到既有觀察。例：Dual Monitor Preview 最大化 → 返回 Launcher → New Project → 預覽尺寸變小；這與自訂大小在同一編輯器中保留是不同分支。僅有自訂尺寸的證據不能支持最大化／Launcher 分支。截圖像素尺寸不能證明實體視窗 geometry、DPI 或 maximized flag。

先審查既有執行證據是否支持修訂文字；這不是新一次重播。純文案修訂可保留原執行身分，另記新文字 hash、支持審查來源及差異。原生操作、起始狀態、build、觸發或結果改變，必須有真正相符的既有證據，否則保留缺口／hold。不得只補 hash、步驟索引或 reviewed=true 就改成 verified。現有 exact receipt validator 仍採保守門檻；不能符合時記錄 gap，不虛構重播以通過。

## Description 語言

新／修訂 QA 的 Issue、check-draft 輸入與 HumanPlan 設 `languagePolicy: {"policy":"english-v1"}`。Summary 允許中文；Result 與 Expect Result 的主文使用英文，另可加 `中文摘要：...`。其餘 Environment、Preconditions、Repro Steps、Reproducibility / Scope、Attachments 全部英文。Scope 僅寫 N/M、build 和實測範圍，例如 `2/2 on 25.0.11.2423; maximized preview, Launcher > New Project only.`，技術限制放 MD，不以未知次數填 N/M。

工具會攔截不允許段落中的漢字；完整英文語意、中文摘要等價及 Scope 是否符合觀察仍需內容審查。檔名、UI 原文或引用的既有非英文文字可用精確 literal 例外：

```json
{"policy":"english-v1","exceptions":[{"literal":"原圖.png","reason":"Retain original attachment filename","sourceRef":"attachment inventory"}]}
```

不得把整段中文敘述當 literal 逃避政策。RD `rd-pm` 原文轉送不改字；技術 MD／本地審查繁中不受限。歷史未標記 qa-v2／qa-v3 走原相容路徑，新修訂須主動加政策，不能靠不填標記宣稱新版通過。

## 正式 Linked Bug

只提案建立於 asOf 往前一個日曆年內、且重現條件與結果皆非常相似的問題。feature 名稱或推測同根因不足；其他命中只列查重參考。保留使用者移除，沒有新的明確恢復授權就不得加回。

新 linked 計畫設 `policy: "recent-similar-v1"`、`asOf`；每個 item 的 `eligibility` 供應 createdAt、asOf、conditionsVerySimilar、resultsVerySimilar、removedByUser、sourceRefs，必要時 restorationAuthorized。日期依建立日期，不依更新日期；相似性須讀原單條件／結果，不能由工具猜。空清單仍保留搜尋依據與原因。

專用 Edit Linked Bug 表單只含 BugCode，不要求 Description 或 Profile。以 `save-target.ts` 的 `linked-bug-save` 驗證唯一可見可用的 Save、專用上下文及 `linked: {bugCode, formFields:["BugCode"]}`。IF3 一次新增一筆，逐筆 Save、逐筆回讀；不能貼逗號清單。checker 有 gap 就不能宣稱驗證通過。Save 訊息不取代正式列表讀回，不操作舊單或 Profile。

## 附件與 transport

發單前確定附件原始回讀方法，browser 預設，readonly API 必須已明確授權。政策阻擋時保留 pending，不默默切換 transport，不反覆確認不變的已核准 scope。禁止搜尋憑證目錄；僅可用既有指定環境變數或使用者明確指定的檔案，不建立 token，也不輸出秘密。

預設一個自包含 HTML：摘要、英文操作步驟、比較圖、原圖與可下載技術 MD；只上傳容器，不重複上傳內嵌 images／MD。影片、log、project 仍依既有個別政策。使用 human-delivery 與 offline audit 核對容器及每個 member 的原始 bytes/hash；完整容器 hash 相符本身不能替代缺失的原始成員核對。

Before/After 應共用畫布及相同縮放比例；使用原圖在共同畫布補底，清楚標示補底／衍生圖與來源，保留原圖。不得各自拉滿不同尺寸容器後聲稱大小相同；不以補底圖當 geometry 證明。此項仍需視覺檢查，現有 renderer 不推定實體視窗狀態。

readonly-api 已支援合法 text/html：必須是目前附件清單中的 .html／.htm，有獨立預期 size/SHA256，實際下載 bytes 完全符合才落盤。JSON、未匹配 HTML、登入／錯誤頁仍拒絕。重建 DOM、重產 HTML 或既有上傳副本不是原始下載。API 完整性通過不等於 browser 視覺驗收通過。

## 收據與現況

分開記錄 create 成功、文字／欄位核對、附件核對、完成。已有 BugCode 只能續做；timeout／uncertain 先 reconcile，不重建。`filing-state.ts` 提供保守 current state 與 append-only 收據。`record-published-ebug.ts` 在完整 publication receipt 檢查通過後自動追加 publication-history.jsonl，記 skillVersion、draftVersion（未提供時以 Description hash 識別）、附件 size/hash 與觀察來源，更新 currentPublication；未讀回 links 用 null，不能假設空清單或完成。

原核准、建立收據、歷史失敗／pending 與 audit 都不可變；currentPublication 是最新觀察快照，與歷史分開。修正已移除 links／錯誤流程／舊 pending 時，要保存原值與修訂依據，不回改核准文字或把舊計畫當目前遠端狀態。後續 remote writeback 必須先取得實際讀回，純離線改版不建立任何真實案件收據。

## 離線驗證範圍

合成 fixtures、schema／hash 檢查與測試都不代表產品重播、遠端發布或 UI 驗收。1.8.0 沒有操作遠端 eBug 或 PDR；2026-10-30 已完成 Quick Guide 與英文合成範例的本機 Chrome 桌面／手機尺寸視覺驗收，見 [本版紀錄](browser-visual-acceptance-1.8.0.md)。其他未涵蓋範圍仍保留原狀態，歷史 1.7.2 驗收只適用原版本範圍。
