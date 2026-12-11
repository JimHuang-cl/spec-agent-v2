# 1.10.1 視覺驗收 — pending（policy 阻擋）

2026-10-30，Asia/Taipei。本次依 internal-first-v1 優先嘗試 internal browser，沒有修改遠端 eBug、重跑 PDR、讀取 token 或 commit。

## 當次實際觀察

使用 mcp__cua_repl.js / cua.createBrowserTab("iab", "file:///D:/codex-project/qadm-pdr-pc-spec-contract-runner-agent/.codex/skills/ebug-creator/Quick-Guide.html", {visible:true})。工具在載入頁面前明確回覆：

> Browser Use rejected this action due to browser security policy.

原因為 URL policy 不允許 file: 協定，只允許 http:、https:。工具同時明確禁止以 workaround、raw CDP、alternate browser surface 或間接執行完成相同被擋操作。這是 **policy denial**，不是登入或必要功能不支援；沒有重新標記成 unsupported。沒有改用 Chrome、localhost、其他 renderer 或修改安全設定。

## 驗收矩陣

| 內容 | 桌面 1440×900 | 手機 390×844 | 窄手機 360×800 |
|---|---|---|---|
| Quick Guide（含 internal-first-1101 段落） | pending | pending | pending |
| 新增 browser-routing 規則說明 | pending | pending | pending |

上述尺寸是預定驗收範圍，**沒有實際套用 viewport、載入頁面或取得截圖**。不能宣稱文字可讀、無溢出、連結可操作或排版通過；沒有使用歷史 1.9.0 截圖冒充本次結果。

## 獨立離線檢查

Quick Guide 結構／連結／可攜性與 browser-routing 回歸共 **17/17 通過**；這不等於瀏覽器視覺驗收。實際拒絕輸入亦經離線路由 CLI 核對，結果為 status=pending、browser=null、execute=false。未觀察到可據以修正的視覺問題，因此未臆測調整 CSS。

當次完整拒絕、來源 hash、未執行矩陣：`.scratch/ebug-creator-upgrade-1.10.1/visual-acceptance/browser-attempt.json`。路由輸入／輸出與 offline-checks.log 同目錄保留。先前 1.10.1 release ZIP／manifest 及歷史驗證紀錄不覆寫，本文件為追加收據。

## 解除條件

只有既定環境提供允許的檢視途徑，且不屬於繞過本次 policy 拒絕時，才重新安排本機頁面的視覺驗收；本次不啟動替代服務、不要求擴張權限。pending 不是通過，也不是頁面產品故障。
