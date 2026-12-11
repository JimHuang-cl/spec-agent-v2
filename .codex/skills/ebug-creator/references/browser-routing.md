1.12.0：[成功流程與安全界線](sites-visual-workflow.md)。依當次HTTPS入口、正常登入與工具回應執行，不把歷史file:拒絕自動視為永久阻擋；實際policy denial保持pending。

1.11.0 視覺驗收額外前置：[私人網站先行](private-visual.md)。新視覺作業先通過 private-site-first-v1，不能只使用通用 browser-route。policy denial 仍優先，不以重新發布繞過既有拒絕。

# 瀏覽器路由：internal-first-v1（1.10.1）

所有新 ebug-creator 瀏覽器作業，包括讀回、查重、審核視覺檢查、附件上傳／下載及已核准的維護，**優先 internal browser**（Codex in-app browser / iab）。這是選擇順序，不授權任何登入、檔案權限、遠端寫入或產品測試。既有 human approval、Save identity、下載與清理 gates 都保留。

## 判定順序

1. 當次操作若遇 **policy 拒絕**，記錄拒絕原文／操作範圍／來源，保留 pending。不得改用 Chrome、其他 surface、API、localhost 或原生輸入完成同一被擋操作。policy 拒絕優先於 capability fallback；不能重標成「不支援」。
2. 當次操作結果不明時，先對照 intent／ledger／原工作階段讀回，不能因換瀏覽器就重送 Save、Create、上傳或刪除。路由切換不重設任何額度或重試次數。
3. 以可用的文件化 internal browser 工具及當次觀察確認登入與該操作必要能力。已登入且功能支援就選 internal browser，即使 Chrome 已開啟且已登入也一樣。
4. **登入流程明確不支援**，或 **本次操作所需功能明確不支援**時，才可選既有已授權、已登入且功能可用的 Chrome。例如工具明確缺少必要的檔案選取／原始下載能力；記錄所需能力、實際限制及來源，不將一般逾時、視覺渲染錯誤或未知狀態當作不支援。
5. 未登入／session 到期而工具支援登入，是 needs-human：交給使用者在 internal browser 完成登入，不要求密碼／OTP／token，也不因此直接切換 Chrome。能力或登入狀態 unknown 就先確認；無法確認則 pending。
6. Chrome 尚未授權、未登入或缺必要能力時維持 pending。既有授權可以重用，不需同範圍重問；沒有授權則先完成其餘獨立本機準備，再說明最小缺口。不要自動啟動新 profile、複製 cookies、讀取 token 或更改瀏覽器安全設定。

internal browser 工具本身不可用，只有在工具清單／能力觀察已明確證實必要能力不支援且無 policy 拒絕時，才記作 functionality=unsupported；未嘗試不等於 unsupported。一次路由只針對 operation 所列必要作業，不把某個附件下載限制推廣成整個任務都只能 Chrome。每個新的必要作業重新判定；保留歷史 Chrome 收據，不回改成 internal 執行。

## 離線檢查器

```text
node --import tsx scripts/browser-routing.ts examples/browser-routing.sample.json NEW-browser-route.json
node --import tsx scripts/preflight.ts browser-route examples/browser-routing.sample.json NEW-preflight-route.json
```

輸入 BrowserRouting：policy=`internal-first-v1`、operation、policyDenied（實際 boolean）、outcome（not-started／confirmed／uncertain）；internal 包含 login（ready／unsupported／needs-human／unknown）、functionality（supported／unsupported／unknown）、sourceRefs；chrome 包含 authorized、loginReady、functionalitySupported（實際 boolean）。sourceRefs 連到當次觀察，不能放登入憑證或敏感 headers。

輸出 browser=internal／chrome 或 null，status=selected／pending、具體 reason，execute=false。browser-routing CLI selected exit 0、pending exit 2、輸入檔錯誤／既有輸出 exit 1；preflight 保留原 CLI 相容行為，以輸出 status 判斷。工具只根據 supplied observations 做一致性判定，**不會開啟瀏覽器、測登入、下載、遠端修改或自動授權**，sourceRefs 仍須由操作者確認真實性。

保存新路由收據與實際觀察到本次 ledger。不能用 selected 結果替代人類內容核准、遠端操作授權或下載來源核對。API 仍是另外明確選擇的 transport，不能因瀏覽器被 policy 拒絕而轉用；本次「internal 優先」授權不包含 API 或 token 存取。

## 相容與驗證範圍

既有 schemaVersion、未包含路由政策的歷史 batch、Chrome／API 收據、1.10.0 原文件與封包仍保留，不做 migration。當前操作依本規則判定，不因歷史使用 Chrome 就預設 Chrome。1.10.1 測試只使用離線合成能力資料，未開啟／測試真實 internal browser 或 Chrome，沒有新瀏覽器視覺驗收；維持 pending。實際登入／能力／policy 以執行當時工具與權限為準。
