# v1.14.2 反向驗證：續作、單案隔離與完成不重跑

日期：2026-11-05。基準是實際交付的 v1.14.2 ZIP，SHA256 `48d7892019ed697ef33b487cf6e879109dccd1360afa5c364e04ced9d978cbad`。新目錄解壓後只加入合成測試與 fixture，production scripts 保持原包 bytes。六項測試得到 5 fail、1 pass：五個缺口重現，原有核准正常續作的對照通過。修補獨立版為 1.14.3，不覆寫 1.14.2 ZIP。

## 五個已重現問題

| 缺口 | 原包行為 | 修補與保留的限制 |
|---|---|---|
| 舊收據永久污染續作 | 任一歷史收據來源／區間有錯，即使後來已有同 kind 有效收據，仍 hold／拒絕 record | 依序號取 checkpoint 下最新 kind 收據；保留全部歷史，較新的有效來源可解除缺口。最新錯誤／過期／錯 digest 仍 hold，不能回挑舊成功；不改 approval 或額度 |
| malformed 單案未真正隔離 | 已知 issue 的 capacity.scope 為數字會 `.trim` throw，使其他 selected issue 也拿不到結果 | capacity 格式檢查回傳 gaps；事件 receiptRef/BugCode 也先檢查型別。有效案件繼續，錯誤案件保留 gaps，不把錯誤吞成成功 |
| 完成後重複讀回 | 完成後又追加同 BugCode 的 created／唯讀觀察，最後事件非 complete，就退回 readback-existing | 尋找仍有效的匹配完成證明，同票的重複唯讀觀察不推翻完成。連續 resume 三次均 complete，本地完成檔 bytes 不變；不同 BugCode 衝突仍 hold |
| 舊 BugCode 蓋過新未知結果 | 完成後另有 create intent／timeout，因舊 BugCode 已存在，仍只要求讀舊單，可能漏查新未知建立 | 未解除的 intent／uncertain 優先返回 reconcile-before-create，保留已知舊 BugCode 作查詢線索。舊完成檔、後加 complete marker 或 malformed created 不能解除未知狀態。有效 created 觀察才可解除，實際觀察來源仍由操作者核對 |
| 完成後重記仍索取舊收據 | 本地完成證明匹配，record 仍因缺少已過期／不再攜帶的建立收據而失敗 | 有匹配完成證明且無後續未知副作用時，可重記本地完成；仍逐項核對提供的 PublicationReceipt、核准文字、目標／分類、Linked Bugs 與附件 bytes。所供新讀回若矛盾仍拒絕；沒有完成證明時仍須建立當時有效收據 |

## 對上一輪八個修補的保留檢查

1. Fresh QA 核准仍無條件套 current-policy；漏 current-v1 標記不能繞過。
2. legacy apply-conversation 仍拒絕 fresh QA；純 legacy decision 是 historicalOnly，非新發布授權。
3. 已知單案收據／事件的內容錯誤保持單案；未知 issue 或全域序號混亂仍是 journal 身分／順序問題，不能當成可忽略單案。
4. 已有單的只讀讀回／未知結果對帳不要求新的建立收據；record 的第一次完成仍驗證實際建立時收據。
5. 容量清單按 name/bytes/sha256 集合比較，換序不誤擋，重複／更動仍拒絕。
6. 匹配完成證明才 complete；缺檔／錯 digest 不冒稱完成，新的未知操作優先對帳。
7. writer／approver 持續共用 sidecar 規劃，小圖與大於 2 MB 內嵌圖均跑正向完整流程。
8. 零 direct upload 不索取容量收據，RD 原文新核准／續作正向案例保留，缺 QA 證據仍不能通關。

## 既有核准與副作用界線

不新增人類確認點，不更改 ContentApproval schema、原 digest、Creator／method 或既有核准措辭。既有核准正向案例比較前後 JSON，確認未被改寫。核准內容／附件 bytes 漂移仍拒絕續作；整批 immutable snapshot 的身分衝突不能以單案隔離繞過。單案修訂仍依既有分批與範圍規則處理。

完成狀態的重複 resume 不產生遠端動作；新的 intent／未知結果會重新進入對帳，不能把「不重複執行」解讀成忽略新的副作用。record 只做離線核對及本地輸出，重記不代表重新建立／上傳。範例、receipt 與對話資料本身不創造真實權限；原生觀察與真實人類授權仍需來源核對。

## 重現方式

`node --import tsx --test <baseline>/tests/resume-1.14.3.test.ts`；baseline 只加入同名測試及 workflow-fixture.ts，不修改原 production scripts。基準 6 項中 5 個反例失敗、1 個正向對照通過。修補後同一組全部通過；handoff 連同新測試 48 項通過。測試均為合成離線資料，未啟動產品、瀏覽器發單、附件寫入或刪除。

## 最終來源驗證

- 新增 6 項：基準 5 fail / 1 pass，修補後 6/6 pass；原 handoff 加新案例的直接影響測試 48/48 pass。
- 完整來源回歸 426/426 pass，0 fail / 0 skip，包含上一輪八個修補與本機 Verifier 1.27.0 的六個合成交接測試。
- `npx tsc --noEmit --pretty false` exit 0；skill-creator UTF-8 quick_validate 通過。
- capacity 的數字 scope、無法轉型的錯誤 size/hash、事件數字 receiptRef 皆為本案 gaps；其他 selected issue 正常續作。
- 未解除的未知建立結果禁止 record；完成後的新未知結果即使重用舊完成檔也保持 reconcile。有效對帳觀察後，需讀回而不直接沿用副作用之前的完成證明；新的完整讀回可正常完成。
- 分享包附逐檔 SHARE-MANIFEST.json 與整包 .sha256。解壓後 runtime／獨立測試另存 release-validation 紀錄；未執行遠端發單或產品測試。
