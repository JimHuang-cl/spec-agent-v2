# ebug-creator 1.11.0 本地驗證

日期：2026-11-02，Asia/Taipei。

## 完成內容

- 新增 private-site-first-v1：經授權的私人發布、實際部署與 manifest digest、限定受眾、匿名拒絕、授權讀取、支援資產保護、每個 exact page 與有效時間核對後，才交 internal-first-v1 選擇瀏覽器。
- Chrome 只有原有明確能力／登入不支援 fallback；current/prior policy 拒絕一律 pending，不以發布私人網站重新啟動被擋操作。
- 新 private-visual.ts 及 preflight private-visual 入口是離線 supplied-input 檢查器，不會發布、測網站權限、開瀏覽器、讀取憑證或授權操作。真實觀察與授權仍由操作者核對。
- AGENTS.md、SKILL、Quick Guide、路由／發布／capabilities 文件、合成範例、版本及 lock 已同步。
- 相對 AGENTS.before.md，只有追加本次 Visual acceptance 區段，沒有刪改任何原有規則；來源標籤擇一及其他既有修改保留。pre-existing-1.10.1.zip 保存開工版本，歷史收據及release封包不覆寫。

## 實際驗證

- npx tsc --noEmit --pretty false：通過。
- 完整 ebug-creator 回歸：358/358 通過（full-tests.log）。
- 新增13項測試：私人站 admission、發布授權／部署、unlisted/public/unknown 拒絕、匿名／授權／資產保護、時間、digest、exact pages、file/http/localhost/credential URL 拒絕、current/prior policy、Chrome fallback、人類登入／未知狀態、輸入不可變與CLI pending／不可覆寫。
- documented private-visual 與 preflight private-visual 範例皆執行成功，輸出一致：browser=internal、execute=false。範例是合成資料，沒有真實站台或授權。
- 新版真實私人發布、存取控制、桌面／手機瀏覽器視覺驗收：pending／未執行。1.10.1 file: policy 拒絕保持原狀，沒有改發布繞過。
- 獨立接收端依 sharing.md 安裝鎖定依賴；本次使用repo既有runtime，不自動安裝套件，不宣稱任意環境開箱即用。
- 沒有發布網站、修改遠端 eBug、重跑 PDR、讀取 token、修改安全權限或 commit。
