# ebug-creator 1.10.1 本地驗證（2026-10-30，Asia/Taipei）

- 完整回歸 345/345 通過；npx tsc --noEmit --pretty false 通過。
- 新增10項離線測試：internal 優先、登入／功能不支援 fallback、policy 拒絕優先、人類登入處理、未知能力／缺觀察、Chrome 授權／登入／功能門檻、結果不明先 reconcile、實際 boolean、純函式無操作權、CLI pending／禁止覆寫舊收據。
- browser-routing.ts 與 preflight.ts browser-route 兩個 documented CLI 範例已實際執行，結果一致：internal selected，execute=false。
- 版本、package-lock、SKILL、publication、API／maintenance 參照、capabilities、Quick Guide 與 CHANGELOG 已同步。
- 保留1.10.0開工快照；舊schema、收據與授權不遷移。沒有改AGENTS.md或其他skill；先前使用者修改保留。
- 未操作遠端 eBug、未開啟／測試真實瀏覽器、未重跑 PDR、未讀取 token、未安裝依賴、未 commit。
- 新版瀏覽器視覺／真實能力驗收 pending；舊截圖不代表本版。獨立分享包仍需依 sharing.md 安裝既有鎖定依賴；本次用repo現有依賴測試，沒有自動安裝。
