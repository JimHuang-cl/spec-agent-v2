# 1.12.0 獨立解壓與首次使用驗證

2026-11-02，Windows／Node 22.14.0。將 delivery-verified ZIP 解壓到主專案外的全新系統暫存目錄；不複製主專案 node_modules、不用父層 runtime、不安裝其他 skills。

## 實測結果

- 安裝前 runtime check 正確回報 blocked，指出缺少當前 skill 的 tsx/yaml。
- 以空 npm user/global config、全新 npm cache、限制環境變數及 npm ci --ignore-scripts 完成首次安裝；只從 npm registry 取得鎖定依賴，未讀取使用者 npm 設定或 token。首次安裝需要網路，不宣稱未安裝依賴即可離線使用。
- 安裝後 npm run check 為 ready；tsx 4.23.0／yaml 2.9.0 的實際解析路徑都在獨立目錄的 node_modules。
- 合成 review 實際產生 HTML 並讀回；Sites planner／preflight JSON 完全一致，execute=false、ready／needs-human 只屬合成計畫；未啟動發布或登入。
- Source 範例打包77 bytes為833 bytes ZIP；離線 verify 回空 gaps，容器及成員hash通過。教學檔不是真實PDR專案。
- 以上離線 smoke 另以程序內 guard 禁止網路 connect/fetch 與讀取主專案，6項命令均成功；完整獨立合成回歸380/380通過。guard只適用指定smoke，不把它誇稱為所有測試的OS網路隔離。
- SKILL、首次安裝／分享、1.12.0驗收／交付及AGENTS快照的本機Markdown連結均存在；原視覺驗收六案的截圖及來源引用可在解壓包內解析。未透過瀏覽器開啟file URL。

## 修正

ai-installation.md原入口僅適用八個skill配套，會要求單包不存在的START-HERE.html及共用runtime。新增單包流程與AI安裝提示；八個skill歷史流程保留。sharing.md補上本次實際使用的離線planner及Source打包／驗證指令，使用正確source-bundle.json收據名稱。

結果與原始命令輸出見 [standalone-results.json](../assets/standalone-acceptance-1.12.0/standalone-results.json) 及同資料夾logs。絕對暫存路徑僅記錄實測環境，不是接收者依賴。原[視覺驗收](browser-visual-acceptance-1.12.0.md)及[交付核對](delivery-audit-1.12.0.md)保持其當時範圍；本輪沒有重做視覺驗收或發布。

## 限制與保留

這證明此Windows／Node環境可獨立安裝並執行包內離線功能；不代表所有OS、實體手機、FFmpeg、Sites或接收端Codex技能清單已驗證。實際skill辨識需接收端觀察，尚未觀察不宣稱完成。未修改使用者skills安裝、全域設定或AGENTS.md。原ZIP、規則格式、視覺截圖與歷史證據保留。未讀token、修改遠端eBug、重跑PDR或commit主專案。
