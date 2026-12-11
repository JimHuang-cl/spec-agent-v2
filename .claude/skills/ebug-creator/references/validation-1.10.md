# ebug-creator 1.10.0 本地完成紀錄

- 完整回歸 335/335 通過；npx tsc --noEmit --pretty false 通過。
- 新增 13 項維護測試：exclusive/legacy 標籤矩陣、batch/check-draft、角色 tag、同 bytes 複製、下載事件缺件／重複／竄改、原始項目保留、錯刪相鄰列、上傳後 input 清空、policy fail-closed、中文 Summary、CRLF/MD/image、狀態重建及新 HTML 產生器整合。
- 文件範例：origin-exclusive CLI、tag-maintenance prepare CLI 已執行通過；compact human generator 由整合測試實際產生並核對。
- 初次完整回歸 332/334；已修正新 Quick Guide 段落落於 footer 後，以及 standalone 測試以 cwd 推定 node_modules 的問題。r2 334/334，最終 335/335；原 log 保留。
- 嚴格 standalone runtime check：blocked，skill 自身沒有已安裝的 tsx/yaml；本次使用 repo 現有依賴完成測試，沒有自動安裝。分享 ZIP 保留 package-lock，接收端依 sharing.md 安裝依賴後再執行；不宣稱任意環境開箱即用。
- 1.10 瀏覽器視覺驗收 pending，沒有沿用 1.9 截圖當本版驗收；本次未操作瀏覽器或遠端。
- AGENTS.md 相對本次開工快照只有來源標籤規則一行替換；既有其他修改保留。1.9.0 skill snapshot 另存，舊 fixture、核准、Evidence 與歷史版紀錄未遷移。
- 不修改遠端 eBug、不重跑 PDR、不讀取 token、不 commit。

功能說明：.codex/skills/ebug-creator/references/maintenance-1.10.md。
