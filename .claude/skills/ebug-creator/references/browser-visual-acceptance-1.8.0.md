# 1.8.0 Chrome 瀏覽器視覺驗收（2026-10-30）

結果：**本機 Quick Guide 與正式產生器輸出的新版英文合成範例，在本紀錄範圍通過**。桌面 1440×900、手機尺寸 390×844／360×800；deviceScaleFactor=1，mobile=false，僅響應式視窗，不是實體手機、touch、Safari 或 PDR 重播。

## 操作與修正

- 首次 cua_repl 介面工具逾時，沒有收到 policy 拒絕；既有 CDP 未開啟，依 cdp-browser-use 安全 launcher 啟動已存在的專用 profile。未建立／複製 profile、擴大 file-URL 權限或修改安全設定。
- bundled CDP helper 缺少 ws 套件；採同一 Chrome CDP endpoint 的 Node 內建 WebSocket 執行本機頁面檢查，未安裝依賴、切換附件 transport 或操作遠端服務。
- Quick Guide 的 Scope 舊說法、正式 Linked Bug 舊說明與舊範例連結尚未同步 1.8.0；已改為 N/M／build／實測範圍、前一年且條件結果非常相似／保留移除，以及新版英文 fixture 連結。Description 表格改用英文操作例句；頁尾日期同步 2026-10-30。
- 新增本版驗收紀錄連結。歷史 1.7.2 紀錄、案例 pending、診斷／影片／API 的既有未驗證限制保持原範圍；本次通過不覆蓋那些狀態。

## 實際觀察

- 兩頁各三種尺寸都沒有整頁橫向溢出（document scrollWidth：1425／375／345px，皆小於各自 viewport）。Quick Guide 原尺寸圖區及流程圖保留可捲動容器，未以裁掉內容避免溢出。
- 指南桌面四件事為 2×2；390／360px 為單欄，導航換行、英文混排、長文字均在卡片內。點擊 1.8.0 導航後 hash 為 #integrity-180，標題距 viewport 頂約 20px。
- 英文範例四卡片可讀，步驟為 `Open "Generator".` 與 `Inspect "Apply".`；Scope 不再混入中文技術限制，限制保留在 HTML 與 MD。摘要／中文導覽文字不屬於需全英文的 Description 其他段落。
- 三種尺寸均實際點擊圖片、切換原尺寸（按鈕變為「適合視窗」）、以 Escape 關閉，再重新開啟以關閉按鈕關閉；關閉後 img src 清除。360px 放大視窗 left=10.797、right=349.188、width=338.391，390px left=11.703、right=378.297、width=366.594，均位於 viewport。
- 三種尺寸均實際點擊下載 MD，落盤各 2679 bytes，與產生器原檔完整 bytes／SHA256 相同；英文步驟、英文附件說明與中文技術限制均保留。不是重建 DOM 或遠端 eBug 原始附件下載核對。
- fixture 原圖刻意是 1×1 合成圖，頁面圖說明示非產品證據；本次可驗證載入、放大控制、紅框與邊界，不能宣稱驗證了真實截圖細節、Before/After 比例或 PDR geometry。
- 最終檢查等待 dialog close 事件後再讀 src；r2 曾在同一事件回合過早讀到尚未清除的 src，保留原始量測，不冒稱該次通過。r3 另外使用新下載目錄，避免把上輪檔案當本輪下載。
- 結束清除 viewport override 並還原測試頁 download behavior；未關閉使用者其他分頁或 Chrome。

## 證據

![桌面指南](../assets/visual-acceptance-1.8.0/final-r3/guide-1440-cards.png)

![手機指南](../assets/visual-acceptance-1.8.0/final-r3/guide-360-top.png)

![英文範例手機](../assets/visual-acceptance-1.8.0/final-r3/english-390-top.png)

![手機原尺寸放大](../assets/visual-acceptance-1.8.0/final-r3/english-360-original.png)

[最終 DOM／互動／下載量測](../assets/visual-acceptance-1.8.0/final-r3/browser-metrics.json)；[首輪量測](../assets/visual-acceptance-1.8.0/browser-metrics.json)保留修正前狀態。最終 source identities 與測試結果另存 final-r3/acceptance-receipt.json。

## 邊界與未涵蓋

本版驗收只適用 Quick Guide 及 human-delivery-english.sample.json 的合成輸出，沒有驗收完整批次 review、影片、真實 Before/After 大圖、下載遠端附件、eBug／Profile 或 PDR 行為；其他 pending 不改判。未遇 policy 拒絕、未繞過 policy，沒有遠端操作、PDR 測試、憑證讀取／輸出或 commit。
