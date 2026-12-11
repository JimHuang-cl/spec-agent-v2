# 分享與首次使用

目前版本 **v1.18.2**。本包包含獨立 `ebug-creator/`、`spec-agent-recording-guard/` 與根目錄 `SHARE-MANIFEST.json`；ZIP 外附整包 `.sha256`。不附憑證、token、真實測試媒體、log 或內部 corpus。Examples 是合成教學資料，不能作為本次證據或核准。

## 最小安裝流程

1. 完整解壓，保留兩個 skill 同層。新專案可安裝在 `.agents/skills/`；已辨識的 `.codex/skills/` 保留原位。不要覆蓋既有安裝／工作檔，也不要建立同名雙份。只有辨識或相容入口出問題才讀 [AI 安裝相容](ai-installation.md)。
2. 在解壓後的 `ebug-creator` 目錄，使用既有 Node.js **22.14 以上**及 npm 執行：

```text
npm ci --ignore-scripts
npm run check
npm run review -- examples/batch.sample.json NEW-review-demo.html
```

`npm ci` 需網路，安裝 package-lock 鎖定依賴；不連 eBug、不讀 token、不啟動產品。每台機器分別安裝，不搬運 node_modules 作跨平台 runtime。環境 blocked 先依 gaps 修正。安裝後離線命令不需 registry；正常使用不重複安裝，環境異動才重查。

3. 用瀏覽器開啟合成 review，確認頁面與缺口可讀；有同名 `.assets` 時一起保留。範例刻意有 hold，不是正式發單資料。Quick-Guide.html 是人類指南，按需開啟，不需將 HTML 原始碼全文交給 AI。所有輸出用新檔名，保留既有審核。
4. 回到 SKILL.md，依 prepare／RD／resume／maintenance 階段載入所需程序。安裝成功與離線驗收都不是測試、發單或附件上傳授權。

## 任務與環境邊界

草稿與 review 只需 Creator。另行授權 Windows／PDR 產品測試才讀同層 guard 的 SKILL.md 與 recording-and-incidents.md，並使用接收端既有 collector／FFmpeg；不自動啟動測試。影片導覽另需 FFmpeg／libx264／drawtext，缺少時仍可準備草稿與原片。

瀏覽器由接收端工具提供，不綁作者帳號；使用者自行完成 ECL 登入，token 不放進 ZIP、HTML 或 log。唯讀 API 只在明確選用時依 readonly-api.md 執行。一般 Creator 不依賴三個舊 skill，也不自動啟動 downstream verifier。八技能共用 runtime 包與獨立 Creator 不同，只有使用該包才讀其 RUNTIME-SETUP.md。

## 進階驗證與重建（按需）

- 完整離線回歸：`npm test`；guard：`node --import tsx --test ../spec-agent-recording-guard/tests/*.test.ts`。整合測試的 skip 如實列出，不是通過。
- Source／Sites 合成 smoke、歷史視覺收據與詳細限制見 [分享歷史](sharing-history-1.17.59.md)。歷史驗收只證明原版／原 hash，不代表本版、所有機器或產品結果。
- 重建：`python scripts/package-share.py <新的 ZIP 絕對路徑>`，需要 Python 3.9+、Node 22.14+、Creator 已安裝鎖定依賴與同層 guard。不輸出在 skill 內或覆蓋既有 ZIP／checksum。
- 打包器核對靜態 runtime import、逐檔 bytes/hash、快照穩定性，排除 node_modules／corpus。動態計算路徑由功能測試覆蓋。成功須同時有 ZIP、`.sha256` 與 manifest 全檔驗證；強制終止可能留下半成品，不能僅以檔案存在判定成功。

新準備與批准相容性見 SKILL.md 階段路由。歷史收據、Quick Guide 互動驗收與原文保留；本次優化不授權回改 remote、重新測試或擴大存取。
