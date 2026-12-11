目前雙技能分享包包含同層 ebug-creator/ 與 spec-agent-recording-guard/。逐一安裝至同一技能父目錄，保留各自名稱。以下單一 skill 的安裝方法分別適用於兩者。guard 沒有獨立 npm 依賴，合成測試可在已安裝依賴的 ebug-creator 目錄執行 node --import tsx --test ../spec-agent-recording-guard/tests/*.test.ts。

# 請 AI 安裝與 Codex 辨識相容說明

先辨識交付格式。目前雙技能 ZIP 使用下方「雙技能分享包」流程；歷史獨立 `ebug-creator/` ZIP 亦可依此安裝 Creator；只有實際包含 START-HERE.html、bundle-manifest.json 及共用 runtime 的八個 skill 錄影配套，才使用後面的歷史配套流程。安裝授權只涵蓋本地安裝與合成驗證，不是錄影、產品測試或發單授權。

## 雙技能分享包

完整解壓後，在 `ebug-creator/` 執行 [sharing.md](sharing.md) 的 `npm ci --ignore-scripts`、`npm run check` 及合成 review 指令。此包有自己的 package.json／package-lock.json、scripts、examples 與 tests；不需主專案、父層共用 runtime、其他七個 skill 或 START-HERE.html。首次安裝需連 npm registry；安裝後的離線範例不需登入、token、瀏覽器或遠端 eBug。

可交給 AI 的單包指令：

```text
請將附件中的 ebug-creator 與 spec-agent-recording-guard 安裝到指定位置的同一技能父目錄，各自保留獨立目錄。先讀 Creator 的 SKILL.md 與 references/sharing.md。
保留整個資料夾，既有同名內容先備份並列出衝突，不覆寫接收專案 package.json 或 AGENTS.md。
在實際解壓的 ebug-creator 根目錄安裝鎖定依賴，執行 runtime check、合成 review 與 Sites 離線 planner，讀回實際輸出。
依目前 Codex 實際辨識的位置安裝；如需連結，分別建立所需 skill 的入口並核對 realpath，不建立整個 skills 父目錄鏡像。
檔案與命令測試不代表 Codex 已辨識；另在接收端技能清單確認名稱與路徑，尚未觀察到則保留 pending。
不讀取或建立 token、不發布網站、不修改遠端 eBug、不啟動 PDR 或錄影。
```

安裝後可執行 `npm test` 驗證包內合成回歸；不需從主專案複製 node_modules。FFmpeg、Sites、internal browser 與接收端 Codex 技能辨識仍是各自的外部能力，單包離線檢查不會認證它們。

### 已驗證的單包辨識入口

1.12.0 在全新獨立專案直接安裝至 `.agents/skills/ebug-creator`，以本機 Codex app-server 的 `initialize` → `initialized` → `skills/list`（指定該專案 cwd、forceReload=true）取得實際名稱、displayName、enabled、scope 與 SKILL.md path，沒有建立 thread 或執行模型 turn。此路徑不需要建立 `.codex` 鏡像或修改使用者既有安裝。

`skills/list` 不提供 skill 版本欄位；須讀取其實際回傳路徑，核對 SKILL.md 版本、同資料夾 package.json／package-lock.json 及交付 ZIP hash。具體收據及限制見 [實際辨識紀錄](codex-recognition-1.12.0.md)。這是本機 Codex registry 的真實觀察；不冒稱已測桌面 selector UI 或模型已執行 skill 指令。

接收端若沒有此 app-server 能力，可使用其實際技能清單觀察；無法觀察則僅該辨識階段 pending。不要為辨識測試讀取／複製憑證、呼叫 account/login、啟動推理或更動全域設定。以下八個 skill 的 canonical `.codex` 規則只屬歷史配套，不是單包的必要條件。

## 歷史八個 skill 錄影配套

以下保留完整配套的相容流程；不可套用到只含 `ebug-creator/` 的 ZIP，也不要求單包使用者補找其他七個 skill。

## 可直接貼給 Codex

```text
請將附件 ebug-creator 錄影配套安裝到目前專案。

先閱讀 START-HERE.html、.codex/skills/RUNTIME-SETUP.md 與 .codex/skills/ebug-creator/references/ai-installation.md，確認本機 Codex 實際辨識的 skill 位置。
完整保留 8 個 skill、共用 runtime 及 .codex/skills 的工具相依結構，不要直接改名或只搬 8 個子資料夾。
若需要 .agents/skills，先確認沒有同名衝突，再逐一建立指向 .codex/skills 對應 skill 的目錄連結；不要把整個 skills 父目錄做鏡像。
既有同名檔案先備份並列出衝突，不強制覆蓋；不覆蓋專案根目錄 package.json，create-ebug、ebug-writing、create-to-pm 三個舊 skill 保持不動。
依指引安裝鎖定的 Node 依賴；工具先取 realpath，使用 canonical .codex/skills 路徑及共用 loader 執行。
執行完整套件檢查、共用 runtime 檢查及合成範例審核頁驗證；讀回 JSON 與實際 HTML 檔，不能只用退出碼判定成功。
核對 8 個入口及連結的實際目標；再從 Codex 的技能清單確認載入名稱與路徑。未確認前，不宣稱已完成技能辨識。
完成後列出版本、安裝位置、辨識／連結方式、備份與還原紀錄、檢查結果及缺少的外部工具。
Computer Use 外掛與 FFmpeg／ffprobe 只檢查並列出缺件，不要未經授權自動安裝。
先不要啟動錄影、執行產品測試、讀取或建立 token，亦不要修改遠端 eBug。
```

## 先辨識，再決定入口

官方文件截至 2026-10-28 列出專案／使用者 `.agents/skills`，並支援 symlink skill 資料夾：[OpenAI Build skills](https://learn.chatgpt.com/docs/build-skills)。本包為維持已驗收的相對工具路徑、跨 skill 匯入及共用 Node 依賴，保留 `.codex/skills` 作為 canonical 儲存位置；此位置存在不等於目前 Codex 已自動載入。

| 接收端觀察 | 處理方式 |
| --- | --- |
| 目前 Codex 已辨識這份 `.codex/skills` 的八個 skill | 保留現況，不再新增重複入口；核對版本及實際檔案路徑 |
| Codex 只從 `.agents/skills` 辨識本地 skill | 保留 canonical 內容；在 `.agents/skills/<skill-name>` 逐一建立指向 `.codex/skills/<skill-name>` 的 symlink／Windows directory junction |
| 目的地有同名、不同實際目標或既有使用者內容 | 備份、列差異與衝突，保留原內容，不強制覆蓋或刪除 |
| 無法建立連結，或技能清單尚未顯示正確入口 | 明列未完成的辨識項目；不要擅改全域設定、要求管理員提權、複製成兩份獨立版本或宣稱安裝成功 |

不要連結整個 `.agents/skills` 到 `.codex/skills`：該父目錄另有 package／Node runtime，且可能已有其他 skill。只處理 bundle-manifest.json 指定的八個名稱。不要將既有 Computer Use 外掛覆蓋成參考快照；本包文件不是原生外掛執行器。

## 建立連結前的檢查

先解析目標與目的地的絕對路徑，確認在使用者指定專案；檢查既有資料夾、symlink 或 junction 的實際目標。已指向同一 canonical 內容就略過；其他衝突先保留並報告。安裝記錄須保存新建入口與備份對應，還原時只移除本次新建的連結本身，不能遞迴刪除 target 或使用者其他 skill。

Windows 可在已確認目的地不存在且父目錄存在後，以 directory junction 建立單一入口，例如在專案根目錄：

```powershell
New-Item -ItemType Junction -Path .agents/skills/ebug-creator -Target (Resolve-Path .codex/skills/ebug-creator).Path
```

這只是單一入口例子，不是應無條件執行的安裝腳本。macOS／Linux 可使用同樣逐 skill 的 symbolic link。不要把連結預先壓入 ZIP 當作已安裝；須由接收端建立，並實際核對 realpath 與 Codex 辨識結果。

## 安裝與驗證

1. 在完整 bundle 根目錄依 START-HERE.html 安裝依賴並執行 npm run check；完整交付的雜湊驗證與錄影 admission 分開。
2. 安裝到既有專案時，完整保留 `.codex/skills` 的共用 package.json、lock、runtime-check.mjs、runtime-smoke.ts 及八個 skill；依同層 RUNTIME-SETUP.md 在該位置安裝。不要覆蓋專案根目錄 package.json。
3. 工具指令繼續使用 canonical `.codex/skills` 及該處共用 loader；`.agents/skills` 入口用於辨識，不需改寫腳本路徑。AI 應先取 realpath 再執行工具；部分 CLI 直接以連結路徑呼叫，可能只載入模組而沒有執行 main，即使退出碼為 0 也不代表工作完成，必須讀回預期 JSON／HTML。
4. 核對每個入口的 realpath／SKILL.md 與 canonical 相同、runtime smoke 通過，並產生合成審核頁；範例本來就有缺口，不能正式送出。
5. 在接收端 Codex 技能清單核對名稱與載入路徑，不只檢查同名檔案存在。如果沒有刷新，可依官方指引重新啟動 Codex後再確認；不要宣稱檔案系統測試等同於 Codex UI 辨識。相同名字出現多份時不會自動合併，須避免選到舊路徑。

Computer Use、FFmpeg／ffprobe 仍需接收端自己的可用環境與現場 admission；登入／token 不隨 ZIP 分享。離線通過、技能可見或使用者同意安裝，均不能變成錄影／產品操作／發單核准。
