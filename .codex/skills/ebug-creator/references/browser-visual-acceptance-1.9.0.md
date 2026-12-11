# 1.9.0 Chrome 瀏覽器視覺驗收（2026-10-30）

結果：**Quick Guide、正式 renderer 生成的合成 Source ZIP 審核頁、事件生成的最新狀態頁，在本紀錄限定範圍通過**。桌面 1440×900，手機尺寸 390×844／360×800；deviceScaleFactor=1、mobile=false，僅響應式 viewport，不是實體手機、touch 或 Safari。

## 修正及保留的失敗紀錄

- Source 內容審核原本正規化 beforeFile 為空後，仍跑執行階段查重 gate，將有效的 receipts-v1 草稿錯列內容受阻。改為 receipts-v1 檢查內容，舊 legacy before-file gate 不變；執行前仍需 workflow resume 的查重／容量收據。
- Source 頁新增來源總量、成品大小、100,000,000 bytes 本地門檻、空檔數及預期容器／成員 hash 清單，明示遠端容量仍待執行收據，不把 833 bytes 測試說成驗證 100 MB 上傳能力。
- 摘要不再把 Description 的控制標記 `<Codex Reviewed>` 當成結果文字；正式全文與原 Description 保留原樣。
- 最新狀態頁展開長收據歷史時，原 scrollWidth 達 2662px（原 pre 的 scrollWidth=2621）。修正 pre-wrap／長路徑換行及內容寬度，沒有用隱藏溢出裁掉文字。加入事件中原有的 held reason、中文狀態及可展開的最新收據；原事件與歷史不改寫。
- 首輪 ZIP 已落盤，但本機 Chrome 忽略顯示檔名、採用 `.assets/<hash>.zip` 的原生檔名；收集器等待顯示檔名而報 ENOENT。`initial-download-reconciliation.json` 保存原失敗並以該次空目錄中的唯一新檔、唯一實際連結操作及容器／成員核對續接，沒有拿歷史 ZIP 替代。
- 兩次 Page.captureScreenshot timeout 保留 partial metrics。頁面 DOM 仍可讀，未收到 policy 拒絕；在同一 Chrome／CDP、同一操作介面 bringToFront 後恢復截圖，未用其他 surface、localhost 或安全設定繞過。
- 第一輪 final 的手機下載點在換行連結 bounding rectangle 的行間空白，未產生下載。修正收集器依實際可見 client rect 點擊；final-r2 使用全新下載目錄重做。保留 final 失敗收據，不當產品／policy 故障，也不把未下載標成功。

## 實際驗收

### Quick Guide

三種尺寸導航與段落均可讀，沒有整頁橫向溢出；scrollWidth=1425／375／345px。點擊 1.9.0 導航定位 #handoff-190，Source ZIP、100 MB 與核准／執行分離說明完整。沒有 input／textarea 或送單控制。

### Source ZIP 審核

- 桌面與手機的帳號／目標、統計、Source 預檢、hash JSON、ZIP 成員可讀，長 hash 自然換行，頁面 scrollWidth=1425／375／345px。
- 三種尺寸實際操作四種篩選：全部 3、缺口 1（held）、內容無缺口 1（draft）、已知 1。只有一個篩選 select；沒有 input／textarea、決策編輯或遠端送單按鈕。生成器的圖片關閉控制屬本地檢視，不是遠端操作。
- 來源 77 bytes、ZIP 833 bytes；兩個來源成員含必要 0-byte PDS。另附 README-REPRO.txt／SHA256SUMS，實際 ZIP 共 4 members。member 區有原檔、相對路徑、0 bytes 與「不用另外上傳」；沒有 member 個別下載／重複交付連結。
- 三種尺寸均從審核頁唯一 Source 連結實際下載新 ZIP，833 bytes；SHA256 `b57e140ae9f355f94f062457a32c125c1960f7c64e4755cc7a834fe39d49df11`，與獨立預期容器一致。verifySourceBundle 全成員、README／SHA256SUMS 檢查 gaps=[]。必要空 PDS 解出仍 0 bytes／SHA256 e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855。
- 本機下載檔名仍為 hash.zip；顯示連結保留 [Source] 原名，receipt 同時記錄 actualDownloadedName。這是本次觀察到的 file URL 下載命名限制，未改寫或內嵌 ZIP 來掩飾。

### 最新狀態

- 明示合成 r4 verified、r5 held、既有 BugCode 的 maintenance-pending；既有 BugCode 不退回 Create。held 原因可見，狀態同時有中文與原代碼。
- 點 summary 展開最新收據／歷史，三種尺寸皆能收合再展開。長歷史 pre 的 scrollWidth 修正為桌面 1006、390px 317、360px 287，皆等於容器寬；整頁展開後 scrollWidth=1425／375／345px。
- 頁面無 input、select、button 或直接發單操作；語系為 zh-Hant。測試的 BugCode／收據／native evidence 聲明皆為 SYNTHETIC，不能當真實核准或發布結果。

## 證據

![手機指南](../assets/visual-acceptance-1.9.0/final-r2/guide-390-source-policy.png)

![Source 預檢與 hash](../assets/visual-acceptance-1.9.0/final-r2/source-1440-package.png)

![手機 Source 成員](../assets/visual-acceptance-1.9.0/final-r2/source-390-members.png)

![桌面最新狀態](../assets/visual-acceptance-1.9.0/final-r2/status-1440-top.png)

![手機長歷史已換行](../assets/visual-acceptance-1.9.0/final-r2/status-360-history.png)

[最終 39 項量測／三次下載核對](../assets/visual-acceptance-1.9.0/final-r2/browser-metrics.json)；最終 source／evidence SHA256 見 final-r2/acceptance-receipt.json。首輪與 partial outputs 置於同一 visual-acceptance-1.9.0 下的 initial、initial-r2、initial-status、initial-status-visible、final，全部保留。

## 範圍與限制

僅本機 HTML／833 bytes 合成 ZIP，不驗證真實案件、遠端上傳容量、PDR 專案可開啟性、產品重播或整個發單流程。沒有遠端 eBug 讀寫、token 讀取／輸出、依賴安裝或 commit。未遇明確 policy 拒絕，沒有修改安全權限。結束已清除 viewport override、還原 download behavior；保留本次結果分頁，未關閉其他使用者分頁。

回歸 322/322 通過，含新修正的 3 項測試；skill 範圍 TypeScript 檢查通過。全 repo `npx tsc --noEmit --pretty false` 本次受未修改的 test-specs/features/background-fill/scripts/r43-artifact-audit.test.ts 第 26 行 TS2345 阻擋，保存於 .scratch/ebug-creator-upgrade-1.9.0/visual-tsc.txt，未代改其他人的檔案。
