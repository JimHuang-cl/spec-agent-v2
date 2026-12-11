# 1.7.2 Chrome 瀏覽器驗收（2026-10-29）

結果：本版去識別 Quick Guide、由最新工具實際產生的唯讀合成批次，以及 Before／After 圖文 HTML，在 Chrome 桌面 1440×900、手機視窗 390×844／360×800 通過本紀錄的檢查。這是響應式視窗模擬，非實體手機或 Safari。

## 修正

- 指南新增四卡片由 3＋1 改為桌面 2×2、手機單欄，補上「發單前四件事」導覽。Description 表格同步 qa-v3 的英文／中文摘要及附件索引，技術資料留 For AI MD；Spec 說明同步條文裁切。
- 整包圖文附件移至批次子資料夾時，原比較 metadata 路徑誤報不一致。檢查器現在同時按 MD 所在位置解析完整路徑關聯；沒有移除 metadata、實際內容或 SHA256 核對。測試保留 MD／HTML bytes 不變，且時間標示變動仍會被拒絕。

## 實際觀察

- 桌面四卡片寬 493px，兩欄 x=211.5／720.5，兩列 y=180.609／392.391；手機 390px 卡片寬 301px、360px 寬 271px，均單欄、無整頁橫向溢出。新導覽點擊可定位到區塊。
- 桌面與手機 390px 實際操作四種篩選：全部 3、有缺口 2（draft＋hold）、已知 1、本地無缺口草稿 0。手機 360px 亦確認唯讀、0 input／textarea、文字換行無 pre 橫向溢出；只有一個篩選下拉欄，沒有決策或修改操作。Creator 顯示 SIMULATED-NOT-A-USER，仍要求對話確認。
- 新檢查區直接顯示「尚未驗證簡化」理由、UX→PM 分派理由、合成相關單差異及待建立後讀回。正式全文展開後有 Result／Expected 英文與兩行中文摘要。合成草稿保留 19 項真實缺口，未取得發單資格；錯誤的 comparison metadata 缺口已消失。
- 圖文 Before／After 桌面同一 y=522.141 並排；手機 x 同為 31、y=472.5／865.031 直排。錄影位置、專案位置與預覽時間碼分別標示。
- 手機原尺寸放大視窗 x=10.797、右緣=349.188、寬=338.391，完整位於 360px 內；紅框編號 2 保留，切換後按鈕顯示「適合視窗」，原尺寸圖片在視窗內捲動。關閉後圖片 src 清除；桌面 Esc 關閉也正常。完整來源展開可讀到 1400×800 原圖。
- 導覽版 5 秒索引與原片 8 秒索引皆由實際按鈕觸發播放。桌面觀察導覽片 readyState=4、paused=false、currentTime=8.782；原片 readyState=4、paused=false、currentTime=19.501。手機導覽片索引後 currentTime=5.169、paused=false；原片 currentTime=14.074、paused=false。完整時長為 12.48／20 秒。
- 兩段影片皆觀察到「已從外置原檔完成大小及 SHA256 核對，時間索引已就緒」；原檔仍由 .assets 交付，Blob 只供播放備援，不是 HTML 內嵌或轉碼。影片為合成色卡，非 PDR 重現證據。

## 畫面與量測

![桌面 2×2 卡片](../assets/visual-acceptance-1.7.2/guide-desktop.jpg)

![手機單欄](../assets/visual-acceptance-1.7.2/guide-mobile-390.jpg)

![新版檢查區](../assets/visual-acceptance-1.7.2/review-desktop-checks.jpg)

![手機唯讀頁](../assets/visual-acceptance-1.7.2/review-mobile-header.jpg)

![手機原尺寸、紅框與編號](../assets/visual-acceptance-1.7.2/evidence-mobile-zoom.jpg)

![手機原片播放](../assets/visual-acceptance-1.7.2/video-mobile.jpg)

[原始 DOM／播放量測](../assets/visual-acceptance-1.7.2/browser-metrics.json)。瀏覽器測試結束已清除 viewport override。

## 範圍與邊界

私人 Sites 存取範圍維持原擁有者，未擴大分享。指南的歷史識別資訊替換為合成文字，ZIP 文件連結在站上改為去識別規則頁；指南 CSS 與四項新說明保持一致。審核頁由正式產生器產生，未手改核准或測試門檻。

此報告僅代表上述合成頁面與互動。未執行 PDR、錄影、收集真實 log、修改 eBug 或 Profile；未作真實查重、發布或實體手機／Safari 驗證。UI-04 個案的原片與完整操作仍未提供，歷史案例待確認註記不改判。本次也未重做各種故障注入測試，不沿用為新通過宣告；未變更的舊功能仍保留其原範圍驗收與離線測試。所有對話核准與既有證據門檻保留。
