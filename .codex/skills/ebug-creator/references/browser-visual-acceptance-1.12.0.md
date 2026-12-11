# eBug Creator 1.12.0 私人網站視覺驗收

2026-11-02：**passed**。重用既有 owner-private Sites，以 internal browser 完成 Quick Guide 與 Sites 新流程說明，2 頁 × 1440×900、390×844、360×800，共 6 案。

私人站：https://ebug-creator-1111-private-visual-20261102.qa-lead905841.chatgpt.site。Site version 5；部署 appgdep_6ae809f4d7288191875f526ea68ec53f succeeded；網站來源 commit 5aced293b918fbec43e16f41a11d424164a7a326。網站服務名稱保留歷史 1.11.1，頁面實際為 1.12.0。

- 桌面與手機頁面無整頁水平溢位；clientWidth/scrollWidth 均為 1425/1425、375/375、345/345。Sites 流程九個步驟與 code 區塊可讀，手機正常換行。
- 新版導覽錨點、完整流程連結及返回 Quick Guide 均實際點擊成功；Guide 兩張圖片載入成功。窄版 reload 後第一次立即觀察尚未載入，後續正常渲染已確認，原始觀察保留。
- 權限 owner/custom、允許使用者 1、群組 0；本次全新匿名請求 61/61 回401，涵蓋58靜態檔、根路徑及兩條 canonical 別名；登入後內容、版本與來源 Markdown SHA256 符合。
- 修正 Quick Guide 與流程說明將開發時 pending 寫成固定現況的文字，改以當次收據判定；重新產生 HTML、發布並重新收集6案。未發現需修改的排版問題。
- 本次受影響測試42/42及根專案 TypeScript 檢查通過；380/380是本版先前開發紀錄，不冒充本次重跑。

本次可攜收據：[acceptance-receipt.json](../assets/visual-acceptance-1.12.0/receipts/acceptance-receipt.json)；[部署與權限](../assets/visual-acceptance-1.12.0/receipts/native-final-receipt.json)、[來源與封裝 hash](../assets/visual-acceptance-1.12.0/receipts/final-source-manifest.json)、[匿名核對](../assets/visual-acceptance-1.12.0/receipts/anonymous-access.json)、[DOM 尺寸](../assets/visual-acceptance-1.12.0/receipts/browser/final-r2/metrics.json)、[互動核對](../assets/visual-acceptance-1.12.0/receipts/browser/final-r2/interaction-checks.json)及截圖均隨包保存。收據為原始結果的 byte-preserved 副本，內含絕對來源路徑僅作歷史 provenance；不需該電腦即可由包內相對路徑查閱畫面。開發階段與1.11.1歷史紀錄保持原樣。

舊 browser handle 的能力錯誤，以同 internal browser 新 tab 正常恢復；未發生當次 policy 拒絕，也未將歷史 file: 拒絕擴大成 HTTPS 永久封鎖。標準 helper 一次未輸入資料即解析失敗，發生於Git操作之前；後續明確指定獨立網站倉庫完成。僅網站倉庫 commit/push；短期憑證只留記憶體/hidden stdin並清除，未輸出或落盤；未讀eBug token、commit主專案、修改遠端eBug或重跑PDR。

已重設 viewport 並保留結果 tab。此為 viewport 尺寸驗收，不是實體手機或觸控認證；匿名防護為當次觀察，不是永久安全保證。

![桌面 Sites 流程](../assets/visual-acceptance-1.12.0/sites-flow-desktop.jpg)

![手機新版 Guide](../assets/visual-acceptance-1.12.0/guide-narrow-section.jpg)


## 交付補核對（2026-11-02）

補入原始安全收據、相對連結與 [AGENTS 相關原文快照](repository-rules-1.12.0.md)。此輪僅離線核對與封包，沒有重新部署或瀏覽器驗收；上述6案與61條路徑仍是原次實測。Quick Guide、流程 MD/HTML 與原截圖 bytes 保持不變。網站 commit 綁定當次發布內容，新增交付文件不冒稱已重新發布。
