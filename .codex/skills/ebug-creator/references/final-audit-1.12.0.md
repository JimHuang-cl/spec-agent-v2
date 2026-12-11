# 1.12.0 分享包再檢查與修正

2026-11-02。三輪檢查後，本輪安裝／離線使用／資料完整性檢查的已知缺陷均已修正；第三輪完整387/387測試與根專案tsc通過，沒有再發現未修正的分享包缺陷。這不是所有環境與外部服務的無缺陷保證；下列未執行範圍仍明列。

## 修正及相容

- 原圖、Spec裁切、Focus裁切與Source／Log originalPath原先有部分讀取依賴目前工作目錄。統一相對於明確的batch／delivery base；歷史絕對路徑原樣相容。搬移資料後仍能核對原bytes與crop pixels，變更原檔仍被偵測。
- Source ZIP／直接Source例外與Tagged staging原先漏了1.10新增的direct role。生成時補source／diagnostic用途；內嵌與archived成員仍不重複交付，不需手工補role才通過檢查。
- Source現在先stat完整明列清單與總量，再讀取任何成員；來源及ZIP仍嚴格低於100,000,000 bytes。以稀疏超標fixture及read spy證實拒絕時讀取0件來源，沒有部分輸出。
- npm test在含空白路徑的獨立專案抓到測試工具使用未解碼file URL pathname，改用fileURLToPath。實際runtime保留支援與blocked兩種能力回報，不因修測試虛構依賴可用。

## 證據與交付

[本次稽核收據](../assets/final-audit-1.12.0/audit-receipt.json) 綁定程式hash與各輪結果；[完整387測試輸出](../assets/final-audit-1.12.0/npm-test-round3.log)、[搬移驗證](../assets/final-audit-1.12.0/portable-scenario-verification.json) 及前輪失敗紀錄均保留。

全新獨立測試專案使用空npm設定、全新cache及skill本地依賴。實際執行文件的npm ci --ignore-scripts、npm test與離線準備／審核指令。合成scenario整組搬到另一個含空白路徑，程序guard禁止網路、主專案與舊位置讀取後，review sidecar／Source容器成員仍通過，batch digest及預期hold gaps與搬移前完全一致。

[可攜合成審核頁](../assets/final-audit-1.12.0/scenario/review.html) 與同名.assets、[草稿](../assets/final-audit-1.12.0/scenario/batch.json)、input及human/source輸出隨包保存。這是教學資料，不是真實bug或發單授權。新包會另解壓驗證CRC、逐成員hash、全部本地文件連結、原生Codex辨識與離線命令；最終ZIP receipt在分享包旁，避免自我hash循環。

全部49個runtime腳本的227個靜態imports均在包內或明列依賴／Node builtins，沒有缺檔或跨主專案匯入。AGENTS.md未變，包內相關原文快照hash仍符合當次主檔。版本維持1.12.0，既有安裝及所有舊ZIP／收據不覆寫；本次最新版指標會明確分開新的檢查與歷史觀察。

## 不冒充完成的範圍

Quick Guide單包安裝提示是前輪變更；其新的私人網站桌面／手機視覺驗收仍pending，本輪未發布或開瀏覽器。早先6案／61路徑僅證明原次hash，不延伸到新版文字。本輪是在既有不讀token／不做遠端eBug／不重跑PDR／不commit主專案的限制內，完成分享包再檢查，不宣稱外部服務、實體手機或其他OS已驗證。原始來源／工具回應與個別placeholder均不構成正式核准。
