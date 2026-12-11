# v1.14.1 反向驗證與 v1.14.2 修補

日期：2026-11-05。基準是實際交付的 ebug-creator-v1.14.1.zip，SHA256 `59fc4c344deb0c04543df2ff286cb1672ff9fd28e8160c4c18c9ababce1179f2`，不是依記憶重建來源。解壓到新的隔離目錄，僅覆蓋合成測試檔，不變動基準 production scripts。以下 8 個反例在基準上全部失敗，表示確實重現預期缺口；修補保留在獨立版本 1.14.2，不覆寫 1.14.1 ZIP。

## 反例與修補

| # | 基準的實際行為 | 1.14.2 修補與驗證 |
|---|---|---|
| 1 | 新 QA 刪掉／未填 admissionPolicy，可經 workflow approve 走歷史相容而漏掉現行政策 | fresh receipt-workflow review 先顯示完整現行政策缺口，避免使用者核准後才發現；approve 對每個 selected QA 一律執行 currentPolicyGaps，不依標記決定是否檢查；已存在真實 approval 仍可用原快照 resume，升版不要求重審 |
| 2 | legacy apply-conversation 可產生缺少新版閘門的新 QA 對話核准 | legacy 對話核准拒絕新的 QA file 決策，導向 workflow；純 legacy approve/apply 決策輸出明示 historicalOnly=true、publicationAuthorized=false；RD 原文路徑保留 |
| 3 | 同批另一已知 issue 的收據區間／來源出錯，造成整個 resume throw | 保留全域序號順序、批次 issue 身分檢查；已知 issue 的收據內容／事件錯誤只影響該 issue。未選取案件的壞收據／事件不拖停已核准案件；未知 issue 仍是整體 journal 身分衝突 |
| 4 | 已建立案件讀回或未知 create 對帳仍帶有過期／缺少的新建收據 gaps，容易再查／再確認 | action 的 gaps 與 creationGaps 分開。readback-existing／reconcile-before-create 不需先取得新的 dedupe/capacity；Create 仍需要當下 creationGaps 為空，record 仍驗證實際 createdAt。返回 readback 不授權重新 Create 或其他維護寫入 |
| 5 | 相同容量附件清單只改列順序或 JSON 欄位插入順序即判不一致 | 以完整 name/bytes/sha256 身分集合比較；仍拒絕重複、缺少、額外、改 bytes/hash 或超容量，不改核准附件順序 |
| 6 | complete 事件也返回 readback-existing，可能重複下載和確認 | 讀取 complete.receiptRef 指向的真實本地 workflow record JSON，比對 issue/contentDigest/reviewVersion/BugCode/status/textFields/attachments。匹配才返回 complete；未匹配先找回舊本地紀錄，必要時讀回。completionGaps 為修復提示，不強迫重新核准；新的完整 PublicationReceipt 可重新產生本地完成紀錄 |
| 7 | 大於 2 MB 的 HTML 內嵌圖片，writer 產生 sidecar，但 approve 僅列 direct attachments，誤判 canonical review 不一致 | writer 與 approver 共用 reviewAssets；小圖／大圖皆走完整產生、canonical/sidecar 核准與 resume。仍逐 byte 核對每個 sidecar，不重寫審核頁、不降低完整性 |
| 8 | 無 direct upload 的合法案件仍要求 server capacity，導致無謂停下 | 只有實際 direct uploads 才要求容量收據；新增 RD 原文、零附件、新對話核准與 resume 的正向案例。必要的查重與 RD 原文 bytes 檢查保留；缺 QA 實際證據仍不能藉零附件通關 |

## 反向與正向範圍

- 合成反例 command：`node --import tsx --test --test-name-pattern 'reverse:|admission large' <baseline>/tests/handoff-1.9.test.ts`。基準結果 8 tests / 8 fail / 0 skip，包含實際 Missing expected exception、receipt 全批拋錯、canonical 錯誤與多餘 gaps。
- 保留相同核准 digest 的 legacy resume、缺少建立時收據仍不能 record、過期後的本地收尾、建立後更新的收據、新建缺 gate、未知 create 不重送、衝突 BugCode、改動內容／附件仍使核准失效。
- completion 缺本地檔／錯 digest 不可冒稱 complete；有新的完整讀回則可修復本地完成紀錄，不因歷史缺檔永久卡住。
- 容量逆序通過；重複／變更清單仍失敗。零上傳不產生虛構容量證據。大圖正向使用合成 PNG bytes，僅驗證 canonical/sidecar/byte 流程，不是實際圖片視覺審查。

## 執行與確認界線

本版不增加人工確認點。相同已核准內容的收據更新、對帳、讀回、本地紀錄沿用授權；fresh QA 核准只走正式 workflow。新標記仍有利於 review 階段提前顯示缺口，但不再是核准閘門的唯一開關。已核准 batch 保持 immutable；單案修訂另保留其修訂範圍，不改掉其他已核准案件的快照。

current-policy 及字節檢查驗證的是提供資料的一致性，不會認證對話真實性、遠端觀察或原生重播。不得把合成測試 approval／semanticReview 當真實授權，也不得因本版規則更新自動執行產品測試、發單、上傳或刪除。未知全域 journal 身分／順序、安全政策與使用者 pause/stop 仍會阻擋受影響範圍；這些不是例行確認。

## 驗證結果

- 基準 v1.14.1 ZIP：8 個反例全部重現缺口（8 fail / 0 skip）。
- v1.14.2 完整來源回歸：420/420 通過，0 fail / 0 skip；包含本機 Verifier 1.27.0 的 6 個合成交接案例。
- handoff 影響範圍：42/42 通過；batch legacy 對話入口亦有拒絕 fresh QA 與 canonical/sidecar 反例。
- TypeScript `npx tsc --noEmit --pretty false` exit 0；skill-creator UTF-8 quick_validate 通過。
- 包內 SHARE-MANIFEST.json 綁定所有交付原始碼、測試、文件及素材；ZIP 外 .sha256 綁定整包。解壓後安裝／執行結果另存本輪 release-validation 紀錄。
- 本輪未執行真實產品測試、遠端發單、附件上傳／刪除或瀏覽器視覺驗收；Quick Guide 無變更，歷史視覺收據保留原範圍。
