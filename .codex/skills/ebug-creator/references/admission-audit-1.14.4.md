# v1.14.3 反向驗證：收據與操作狀態

日期：2026-11-05。基準為實際交付的 v1.14.3 ZIP，SHA256 `d58829d03f6e5b73bce15d474e1735ed9ac6003c1f5eb2a9e086f39edf783d72`。新目錄解壓後只加入 admission-1.14.4.test.ts，production scripts 完全保留原包。六個測試中 5 fail、1 pass：四個具體反例及事件矩陣失敗，既有核准正向對照通過；代表四類缺口，不能將矩陣再重算成第五類缺口。

## 四類已重現缺口

| 類別 | 原包實際行為 | v1.14.4 修補 |
|---|---|---|
| 核准範圍混用 | 同 issue 追加另一 contentDigest 的歷史收據，會蓋過當前核准的有效收據，誤 hold | 先按 issue＋approval contentDigest 分流，再依 kind／sequence。合法外部範圍的歷史收據保留而不干擾；只有別的範圍仍不能通關。無法識別的 malformed digest 仍保留本案缺口；全域 sequence／issue 身分規則不變 |
| 觀察時間倒退 | 高序號、較舊 checkedAt 的成功收據可蓋掉較新失敗／低容量觀察，放行 Create | 同範圍同 kind 最新資料須不回退可信、已發生的觀察時間。容量的內層 capacity.checkedAt 也比較，不能只更新包裝層時間。最新壞資料不能回挑舊成功；被後續更正的未來錯誤 timestamp 不當成已發生觀察而永久污染 |
| 重播舊 created 消除未知結果 | 新 intent／timeout 之後重用先前同一個 created receiptRef，仍被當成有效對帳 | 跟蹤已用觀察身分；重播舊觀察不能消除 pending。真正新的觀察以新的不可變 receiptRef 保存，當次對帳仍須操作者核對來源，不以新字串或 JSON 假造。資料保存與內部修復不要求使用者再核准 |
| 舊完成檔重掛 | 新副作用已對帳之後，把舊 completion 檔（或副本）再掛到 complete 事件，即可冒稱本階段完成 | 新 record 加 lifecycleDigest，綁定操作／有效對帳投影。complete 消費端比對對應事件前綴；舊階段檔不符新操作上下文。純重複唯讀觀察，以及完全相同不可變事件的重送，不改投影，不會因此退回讀回 |

## 125 組事件矩陣

在已完成起點上，枚舉 intent、uncertain、舊 created 觀察、新 created 觀察、舊 completion 五種事件，各取三個，共 125 組。獨立預期模型：新未知狀態優先對帳；舊觀察不能解除；新觀察只解除未知，不可直接沿用副作用之前的完成；從未有新副作用的純重複觀察保持 complete。所有組合均禁止返回 create-authorized-content-only。此矩陣是六個註冊測試之一，不另加到完整測試數。

## 新舊資料與副作用界線

- ContentApproval schema、原 contentDigest、Creator／method 與使用者核准措辭不改。既有核准 JSON 前後 byte-equivalent，正常續作不重審。
- completion 的 lifecycleDigest 是可選的新增本地收據欄位，舊正常完成紀錄仍支援；不遷移或覆寫歷史。若舊無上下文收據跨既有完成後的新副作用階段，需能排除與舊收據同 bytes，且舊證明來源可核對；否則先找回本地證明或以既有真實讀回資料重新離線 record，不自動再建單或重上傳。
- 操作投影不含 batch base 的絕對位置，使用相對路徑搬移後仍能辨識相同完成狀態。完成後的同票純重複觀察不改操作投影。
- 同一不可變事件（event／BugCode／正規化 receiptRef 相同）的重播是同一個事件，不是額外執行；整段已完成 journal 重送三次仍 complete。新的實際操作必須保存新的不可變 action/observation receiptRef；觀察身分的路徑正規化只是防意外重播，不會認證來源真實性。直接改寫 JSON 或重算 hash 不創造人類授權或真實對帳。
- matching scope 的收據只能由實際資料更新；不得為過閘門填造時間、改 scope、刪除未知結果或重置重試／信用額度。
- 原 1.14.3 五個修補，以及先前核准、單案 malformed 容量／事件隔離、未知 create 禁盲重送、zero upload、large embedded sidecar、immutable approval 與完成不重跑案例，均留在完整回歸。

## 範圍

本輪是合成離線工具驗證，不是原生產品重播或遠端發單驗收。沒有啟動產品、寫入 eBug、上傳／刪除附件或改帳號權限。Quick Guide 與歷史視覺收據維持原範圍。新測試為 admission-1.14.4.test.ts；上一輪五個修補測試仍由 resume-1.14.3.test.ts 執行。

## 最終來源驗證

- v1.14.3 基準六項：5 fail / 1 pass，包含四個反例與失敗矩陣、正常續作對照。
- 修補後六項皆通過；連同前輪 handoff／續作測試直接影響範圍 54 項通過。矩陣 125 組全部符合獨立預期模型。
- 完整來源回歸 432/432 pass，0 fail / 0 skip，含本機 Verifier 1.27.0 六項合成交接。
- TypeScript `npx tsc --noEmit --pretty false` exit 0；skill-creator UTF-8 quick_validate 通過。
- 舊核准 JSON 不改寫；同票完成重複呼叫三次、整段不可變日誌重送三次皆 complete；相對路徑搬移維持可辨識。
- malformed scope 仍 hold；真正較新失敗／未知容量不被舊成功蓋掉；無效內層 metadata 與已被更正的未來時間不被錯當可信歷史高水位。
- ZIP 附逐檔 SHARE-MANIFEST.json、整包 .sha256；解壓後安裝及獨立測試結果另存本輪 release-validation 紀錄。未進行真實 eBug 或產品操作。
