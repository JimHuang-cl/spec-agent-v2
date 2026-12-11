# Review Spec Source Readiness 分享包

請先以瀏覽器開啟 Quick-Guide.html。
Skill：v1.3.0（原 skill 標示日期 2026-10-13）；分享包：v1.0.0（2026-10-20）。

內容：
- review-spec-source-readiness 完整 skill、references、scripts 與測試
- review-spec-completeness-trial 相容入口及原有轉接檔
- 繁中 Quick Guide、package.json、lockfile、SHA256SUMS.txt

解壓後在根目錄執行 npm ci，再執行 npm test。
若合併至既有專案，將 .codex/skills 內容合併到同一路徑；同名檔案請先比對。
不要覆蓋既有 package.json；請將 yaml@2.9.1 與 tsx@4.20.0 合併至依賴。

圖片裁切需要環境既有 Sharp（可用 --sharp-module 指定），不包含於基本依賴。
npm run test:crop 須先具備 Sharp，或設定 TRIAL_SHARP_MODULE 為其模組絕對路徑。
依 skill 指示，不為裁切單獨安裝新依賴；沒有裁切能力時可用具來源錨點的原文摘錄。

本包不含規格資料、帳號、node_modules、文件轉檔工具或外部服務連線。
正式審查需要支援獨立 subagent 的 Agent 環境；無此能力時僅能交付標示限制的初步報告。
安裝與測試通過不代表任何實際功能規格已完成審查。

原 skill 與轉接檔未修改；分享說明與依賴設定為新增。
