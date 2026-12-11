# ebug-creator v1.12.3 Quick Guide 瀏覽器視覺驗收

2026-11-02：通過。既有 owner-private Site、internal browser，實際 viewport 1440×900、390×844、360×800；手機尺寸不代表實體手機觸控認證。

修正手機表格第三欄需橫向捲動的問題，改為窄版固定欄寬及自動換行；修正固定 pending 說法。三尺寸均無整頁水平溢位，表格完整可讀；圖片載入、原尺寸展開及鍵盤水平捲動正常。

16 個導覽錨點在三尺寸共 48 次實際點擊通過；25 份 Markdown 下載與 10 份 JSON 瀏覽器顯示內容符合來源 hash；5 個 HTML 目的頁實際開啟。PNG 原始資產 hash 相符，inline SVG 隨 Guide 保存。132 條 scoped 匿名路徑均被拒；權限仍只有 owner，未改共享設定。

[本次完整收據](../assets/visual-acceptance-1.12.3/acceptance-receipt.json) 包含部署、來源 commit、頁面 hash、實際 DOM 尺寸、互動與截圖連結。本紀錄補足 CHANGELOG 中先前開發階段的 pending；不改寫既有歷史收據。分享包新增驗收文件是驗收後的本機交付整理，網站只部署被驗收的 Guide 及支援資源，不宣稱新增報告頁已另外視覺驗收。

![桌面首屏](../assets/visual-acceptance-1.12.3/final-1440-top.jpg)

![手機表格](../assets/visual-acceptance-1.12.3/final-360-evidence.jpg)
