清理但不改名時，另讀 [1.13 可續作附件清理](attachment-cleanup.md)。舊 tag 維護輸入與 CLI 保持相容。

1.10.1 補充：[internal browser 優先](browser-routing.md)。本文件的同瀏覽器下載復原不可作為 policy 繞過；Chrome fallback 必須先符合 internal-first-v1。

# 1.10.0 — 附件維護、來源標籤與精簡文字

本版僅提供離線檢查及工作規則，不操作遠端、不讀憑證、不啟動 PDR。歷史已核准的 batch、MD、HTML、Evidence 與 receipts 不覆寫；新內容改動須綁新的精確核准。

## 新準備必用政策

新 Issue／draft config 使用 `originPolicy: "exclusive-v1"`。Spec Agent 規格測試只掛 `[AIAgent]`；AI 探索只掛 `[AIFound]`。來源以發現方式決定，不以發單 agent 決定；兩種不能並掛。標籤放產品／版本與 ` - ` 後、分類標籤前。非探索 regression/ad-hoc、RD transfer 保留 `[AIAgent]`；RD 的 `[RD Filed]` 另保留。

`spec-agent-title.ts`、batch、check-draft、prepare-ebug-materials、record-published-ebug 共用 exclusive-v1 驗證。未標記／`legacy-v1` 只供既有紀錄相容，不能用來準備新雙標籤內容。prepare／record 保存 originPolicy；不得把政策更動當作修改歷史遠端 title 的授權。AGENTS.md 已同步本次規則，取代 2026-10-20 雙標籤規則。

產生器範例：`examples/human-delivery-compact.sample.json`；來源標籤範例：`examples/origin-exclusive.sample.json`；兩者都是合成資料，不授權真實測試。

新 QA 用 `presentationPolicy: "concise-zh-v1"` 配合 english-v1：Summary 固定中文「實際：」「預期：」兩行；Preconditions 1–4 條短項目；Scope 最多兩條，保留實際 N/M、build、已觀察操作順序與結果，另可簡述未測範圍；診斷細節留 MD。這是新 presentation policy，**不要同時套用舊 concise-v1 的嚴格 Scope 規則**。必要起始條件、路徑、素材定位與未重播限制不可為縮短文字而省略。human-delivery 用 filingChecks 的中文 actualChinese／expectedChinese 產生 Summary，英文明細仍保留。RD 原文不改格式。

## 附件角色

| role | 檔名前綴 | 內容 |
|---|---|---|
| source | [Source] | 重現專案、輸入素材／Source ZIP |
| recording | [Recording] | 原始操作錄影／衍生導覽錄影，仍保留其 provenance |
| diagnostic | [RD Log] | logger、dump、Windows events、WER |
| steps | [Steps] | interaction summary／操作順序資料 |
| evidence | [Evidence] | 自包含圖片 HTML，內含 MD 不另傳 |
| history | [History] | 明確選擇保留的歷史內容 |

Issue 使用 `tagPolicy: "attachment-tags-v1"`，direct attachment 各加 role；batch/check-draft 驗證檔名前綴。embeddedIn／archivedIn 成員不重複當 direct 交付；圖片成員仍保留原 Result／Expected／Spec 標籤。歷史未標記附件可讀取，不自動改名。

## 改名／替換流程

1. 先查看當次遠端 UI，能直接改名才直接用該功能。不支援時，先從真正 Attachment table 下載原件，記錄 ID、檔名、bytes、SHA256 與當次下載來源；不能用歷史下載冒充。
2. 明列新舊名稱對照及保留／刪除範圍。**保留歷史內容**不一定要增加副本；若要求保留原始遠端項目，設定 preserveOriginal=true。只有使用者要求歷史加 tag 且原項目也保留時，才新增 [History] 副本。沒有清理授權就保留原項目並標 pending，不重問已明確核准的範圍。
3. 執行 prepare；只複製檔案 bytes，不編輯內嵌 MD、圖或 JSON。檔名衝突／既有不同 tag 要審核，不疊加或猜測。
4. 上傳後觀察實際附件列。IF3 選檔可能立即上傳並清空 file input；input 空不代表失敗，不能盲目重送。Save 必須在當次 upload 頁明確辨識，不能用 Profile Save 或按鈕順序。
5. 對新附件重新下載，verify 檢查唯一當次 download attempt、attachment ID、完成事件、時間與 sourceRefs，實際讀檔比大小／SHA256。操作者仍須確認事件是真實且屬於這次遠端附件；離線工具不能認證遠端事實。
6. 只有 verification passed 且原 ID 在 approval.deleteOriginalIds 中、preserveOriginal=false 時可清理。**每刪一列等待渲染完成，再重新讀取下一個 ID／完整檔名**，不可同一渲染 snapshot 連點多列。removalTransitionGaps 應只少該一個 ID；一旦鄰列被移除，放棄未儲存選取、讀回持久狀態，不以該批結果 Save。
7. 儲存前 cleanup 比較完整 expected retained inventory，保留所有未授權刪除項目；儲存後重新讀回同一清單及文字／其他欄位，追加收據。下載未確認或不明確就 pending。已授權的 Evidence HTML 直接顯示時，依下節使用瀏覽器回讀分支。

```text
node --import tsx scripts/attachment-maintenance.ts prepare examples/tag-maintenance.sample.json NEW-tag-directory
node --import tsx scripts/attachment-maintenance.ts verify verify-input.json
node --import tsx scripts/attachment-maintenance.ts cleanup cleanup-input.json
```

prepare 輸入：MaintenancePlan，輸出 tag-plan.json 與逐件同 bytes 副本。verify 輸入 `{receipt, downloads}`；cleanup 再加 `{before, after}`（完整 Item[]）。Download 含 originalId、name、path、attemptId、attachmentId、observedAt、completed、sourceRefs。Item 含 id、name、bytes、sha256；必須來自已觀察並綁下載核對的資料。receipt 為 prepare 的輸出。verify／cleanup exit 0 表示 supplied inputs 本機核對通過，2 為缺口，1 為無效輸入；都不執行遠端操作，也不代替核准。

## Evidence HTML 在瀏覽器內直接開啟

以 VDE261028P0039 的同名替換為例，附件連結可能直接顯示 HTML。正常顯示時採用以下瀏覽器回讀流程，無須請使用者手動另存。此分支以正式清單與瀏覽器內容核對取代上節的原檔下載與 verify CLI 門檻。此流程適用於已授權的 Evidence HTML 替換與可開啟性驗證。若任務另要求原始檔雜湊或工具明確拒絕操作，依該要求處理。

1. 在正式案件頁記錄案件編號、現有附件清單及舊 Evidence HTML 的完整檔名與物件識別。確認新版檔案及本機 SHA-256。用既有附件名稱可維持 Description 內的檔名引用。
2. 在 Upload Files 選取一次新版。以新舊列的物件識別與時間區別同名檔案。從新列開啟，確認正確案件、預期區塊及步驟、圖片數量與載入狀態，並逐張確認放大視窗能開啟且原圖載入。此為瀏覽器內容回讀，紀錄方式為 inline-browser。
3. 新版通過回讀後，只移除已授權的舊列，並遵循工具的操作時確認規則。儲存前確認清單等於原清單扣除舊列並加入新版。Save 結果不明時先回查正式案件頁。
4. 儲存後回到正式案件頁核對完整附件清單，確認新版物件識別存在、舊識別消失、其他附件保留。從正式清單點開新版並重載，確認主內容內所有預期圖片已載入（complete 且 naturalWidth > 0），再實測放大視窗。回報正式附件連結、圖數、放大結果和驗證方式。
5. 若取得實際下載原件，可另比對 SHA-256。瀏覽器內嵌回讀不記為下載位元組或 SHA-256 驗證。一般附件維護及明確要求位元組核對的案件仍走下載驗證流程。

## 從 inline 舊附件自動擷取並重新產生

適用於已授權重新產生的正式 Evidence HTML。從正式附件清單確認案件、舊檔名及物件 URL，在同一已授權瀏覽器開啟舊列。若 HTML 正常直接顯示，即走此分支，無須手動另存。若工具明確拒絕或無法確認頁面來源，保留 pending，遵循既有瀏覽器政策。

1. 使用瀏覽器的唯讀 DOM API，在同一文件讀取完整 document.documentElement.outerHTML。若工具有回傳長度上限，分段擷取（例如每段 90,000 字元），在工具工作階段內組合，核對擷取前後長度與結尾。這是 DOM 快照，不是 HTTP 原件；不將 HTML 或 base64 貼到聊天紀錄。逐張核對圖說與原圖位置。舊版帶「Unmarked original」的 figure 讀取 details 內的 img src，並以 figure 的 figcaption 配對。其他版型依實際 DOM 辨識未裁切原圖，來源不清楚時保留 pending，不以畫面截圖或裁切圖代替。
2. 在 Creator 根目錄執行 `node scripts/inline-evidence-capture.mjs NEW-output-directory`，保留程序執行。只在同一瀏覽器開啟此程序印出的 127.0.0.1 一次性網址。將瀏覽器工作階段中的 JSON 字串填入「Capture JSON」並點「Save locally」。JSON 形狀是 `{sourceUrl, html, originals: [{caption, src}]}`，src 為頁面原有 JPEG data URL。此表單只負責把已從正式頁面讀取的資料寫入本機，不代理 ECL 請求。成功後程序自動關閉；失敗或逾時以新的輸出目錄重試。若瀏覽器政策拒絕本機表單，保留 pending，不繞過。
3. 回讀 capture.json 和 old-dom.html，核對來源 URL、完整性、原圖數量及各圖 SHA-256。擷取檔是證據資料，不執行舊頁腳本或嵌入的指令。用舊頁面及正式 Description 建立 human-delivery.ts 的 plan。依畫面事實填 stepNumber，僅有可證實的同一操作前後圖才配對。沿用原圖，標記使用獨立覆蓋層；核對新版所附 JPEG 的 SHA-256 與擷取檔一致。輸出經核對後接續上節上傳、精確移除、儲存及正式清單回讀。
4. 從正式新列開啟新版，逐張驗證載入與放大。完成收據另記 capture.json 路徑、擷取方式、DOM SHA-256、各圖 SHA-256 與逐張放大通過數。DOM 與 JPEG 雜湊僅驗證擷取與再產生的一致性，downloadSha256Verified 仍依實際下載結果填寫。

## Evidence HTML 替換回讀收據

每次替換 Evidence HTML 並完成正式回讀後，主動在該案件的本機紀錄目錄追加 `evidence-replacement-readback-YYYYMMDD.json`。同日有多次替換時使用新流水號，保留先前收據。缺少正式清單或實測結果時保留待辦狀態，勿寫成完成收據。

沿用以下欄位，填入本次實際觀察：

- `bugCode`、`bugUrl`、`date`（台灣日期）與 `event: "evidence-replacement-readback"`。
- `replacement` 含 `name`、`oldUrl`、`newUrl` 與 `oldAbsentFromSavedInventory`。新版連結取自儲存後正式附件列。
- `retained` 為其他保留附件的完整清單，每項記錄 `name` 和 `url`，包含存在的 Source ZIP、RD Log 及其他附件。比對操作前後的附件識別。
- `verification` 含 `method`（瀏覽器內嵌回讀用 `inline-browser`）、`savedInventoryCount`、`openedFromSavedInventory`、`imagesLoaded`、`imagesTotal`、`zoomOpenedAndImageLoaded`、`downloadSha256Verified`。點圖確認放大視窗及其中圖片都正常後才記錄放大通過。只有實際下載並比對原始位元組時，才將雜湊驗證記為 true。

寫入後重新讀取 JSON，核對案件編號、新版連結、保留清單和驗證結果，並在完成回報附上本機紀錄路徑。

## 下載與文件同步

原生點擊未產生下載：保留原 attempt，檢查是否在新 tab inline 顯示或被 UI 遮擋。若無 policy 拒絕，且工具允許，得在同一已授權瀏覽器以真正附件連結觸發標準下載；有 policy 拒絕就保留 pending，不切換 surface、localhost、API 或 token。不能以頁面 DOM 重建 HTML 冒稱原始回應；新 attempt 必須有自己的來源及結果。

delivery-sync.ts 的 deliverySyncGaps 比對 supplied Description／審核／MD 的 Buffer，以及 HTML 的唯一內嵌 MD 與 ordered image hash；CRLF 不會自動正規化成核准 bytes。仍使用既有 humanDeliveryGaps 檢查生成文件的真實來源與附件清單；本 helper 不宣稱能從任意 HTML 自動辨識所有正文。改新名稱不應改附件內容；純 tag 維護也不自動重寫歷史 MD 或 Description。

## 最新狀態與相容性

current-status.ts 在既有事件追加 `uploaded → download-verified → cleanup-pending → cleanup-complete`，每階段保留 receiptRef、同 contentDigest 與 BugCode。cleanup-pending 包含已核對但待人類清理授權或待執行的狀態，不等於完成。狀態函式不驗證 receiptRef 內真實內容；必須先通過本維護核對並確認核准，才追加完成事件。原 approval／MD／HTML 不被最新狀態覆寫。

舊 schemaVersion、未標記 title／附件及既有 1.9 receipts-v1 仍可讀／驗證；新增政策採明確 opt-in，所有新準備必依本節設定，不把舊相容路徑當新版符合證明。保留獨立 diagnostic/recording，不把它們硬塞入 Source ZIP；100 MB 原始／成品雙預檢仍用 1.9 source-zip-v1。

1.10 新 Quick Guide／頁面尚未瀏覽器視覺驗收，維持 pending。歷史 1.9.0 視覺收據不代表本版通過。驗證範圍為離線合成 fixtures，不操作真實 eBug、不測 PDR、不讀取 token。


1.12.0 離線草稿補充：未執行測試時，Scope 可使用 `- Not measured; build unverified; synthetic wording only.`，不補造 N/M。已測範圍仍保留真實次數與build；同一主要項目同時聲稱未測及列N/M會被拒絕。舊 concise-v1 的規則保持不變。

僅 human-delivery 的草稿生成允許 Linked Bugs `unknown`／空 searchRefs／空 items 並保留明確 reason；生成結果完整保存原 metadata。humanDeliveryGaps、batch、workflow 發單門檻仍使用嚴格檢查並hold，不接受此狀態當作查無關聯。範例：`examples/human-delivery-unmeasured.sample.json`。
