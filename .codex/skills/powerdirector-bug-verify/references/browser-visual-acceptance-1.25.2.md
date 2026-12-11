# PDR Verifier v1.25.2 瀏覽器驗收

日期：2026-11-02。以 v1.25.1 產生器建立合成報告，發現手機展開詳細紀錄後，未斷行的長來源字串使頁面寬度由 375px 增至 2850px。v1.25.2 僅在報告全域增加 overflow-wrap:anywhere；圖片、標註座標、結果閘門、Creator 交接及發布流程不變。

修正後於 ChatGPT 內建瀏覽器驗收桌面 1440×900、手機 viewport 390×844 與 360×800；不是實體手機測試。桌面雙欄、手機單欄、繁中文字與限制、詳細來源資訊、合成前後圖與直式圖均可閱讀。展開細節後 clientWidth/scrollWidth 分別為 1425/1425、375/375、345/345，整頁無水平溢出；寬表格保留自己的捲動區。

圖片按鈕可開啟檢視器，放大／縮小、100% 與適合視窗正常（桌面測得 101%、81%、100%、81%）。注意區域切換同步縮圖，關閉再開保留狀態；關閉返回原按鈕焦點，Esc 可關閉。手機長標註區能獨立捲動，直式圖片維持比例，無標註圖的切換控制停用。主報告與無圖片報告的 HTTPS 測試連結均到達「合成連結已開啟」頁。無圖片報告維持未完成與證據缺口，沒有產生通過結論。

所有圖片與連結目的頁均為 SYNTHETIC；只驗收 HTML 呈現與互動，未執行 PowerDirector／eBug／QR。沒有實測觸控手勢或實際影片播放。外部合成連結是 owner-private 示範網址，其他接收者沒有存取權不代表包失效；可替換為自己的附件 URL。

重現：於 skill 根目錄執行 `python -X utf8 -B scripts/build_evidence_html.py examples/browser-visual-1.25.2/visual-main.json NEW-main.html`；無圖片範例改用 visual-gap.json。圖片輸入使用相對路徑，輸出 HTML 內嵌圖片、CSS 與 JavaScript，可離線閱讀與縮放，不需要作者的 repo。瀏覽器視覺驗收使用 owner-private Sites；原始截圖、尺寸紀錄、部署 commit 與頁面雜湊位於 assets/visual-acceptance-1.25.2。

回歸：原有 80 項 Python／Node 檢查全部通過，無跳過；另以獨立解壓包重跑測試、格式檢查與兩份 HTML 產生。解壓時發現接收端上層 package.json 的 type:module 會讓 CommonJS 測試失敗，已將測試副檔名改為 .cjs 並更新 Python 呼叫；正式檢視器不變。逐檔 SHA256 見 SHARE-MANIFEST.json；最終外部驗收回執見分享 ZIP 同目錄 acceptance-result.json。
