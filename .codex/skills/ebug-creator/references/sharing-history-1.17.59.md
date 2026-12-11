# 分享與首次使用

目前版本 **v1.17.59**；本輪 [格式標記與換行矩陣驗證](summary-audit-1.16.4.md)；本輪 [空白字形與換行邊界驗證](summary-audit-1.16.3.md)；本輪 [不可見環境與 CRLF 讀回驗證](summary-audit-1.16.2.md)；本輪 [Summary 反向驗證](summary-audit-1.16.1.md)；本輪 [Summary 優先與歷史相容](summary-first-1.16.0.md)；本輪 [網址與檔案身分反向驗證](figma-audit-1.15.3.md)；本輪 [來源與交付反向驗證](figma-audit-1.15.2.md)；本輪 [Figma 反向驗證](figma-audit-1.15.1.md)；新增 [Figma 對照圖](figma-comparison.md)；本輪反向驗證見 [收據與操作狀態](admission-audit-1.14.4.md)，前輪見 [續作／隔離／完成狀態](resume-audit-1.14.3.md)，前輪見 [反向驗證與修補](reverse-audit-1.14.2.md)；先前閘門與續作盤查見 [盤查與檢查矩陣](gate-audit-1.14.1.md)。本版 ZIP 檔案清單與 SHA256 見包內根目錄 SHARE-MANIFEST.json；ZIP 外另附整包 .sha256。歷史驗收只代表當次版本與 hash；Quick Guide 已同步 Description 順序與雙技能安裝指令，版型與互動未改，既有視覺收據保留原範圍，不代表本版全部功能。可選 PDR Verifier 交接不成為 Creator 依賴。


本包供有權使用 CyberLink eBug／ECL 的使用者安裝；不附登入憑證、token、真實測試媒體、log 或歷史內部 corpus。所有 examples 都是格式／合成教學資料或明確標示的歷史經驗，不能作為本次核准。核心功能不依賴另外三個舊 skill。

## 收到 ZIP

1. 完整解壓，保留同層的 `ebug-creator/` 與 `spec-agent-recording-guard/` 兩個技能目錄及根目錄 SHARE-MANIFEST.json。開啟 `ebug-creator/Quick-Guide.html` 可先讀指南，不需安裝 Node。
2. 新的獨立測試專案可將 `ebug-creator/` 放在 `.agents/skills/ebug-creator`；1.12.0 已由本機 Codex 的實際 skill 清單確認此入口。既有已辨識的 `.codex/skills/ebug-creator` 保留原位置；只有實際需要相容入口時，依 [安裝相容說明](ai-installation.md) 建立單一連結，避免同名兩份。不要覆蓋既有安裝或正在使用的工作檔案。
將 guard 也安裝到相同技能父目錄，例如 `.agents/skills/spec-agent-recording-guard`，或既有 `.codex/skills/spec-agent-recording-guard`。草稿準備與審閱可只載入 ebug-creator。已授權的 Windows／PDR 產品測試須另外讀取同層 guard/SKILL.md 與 references/recording-and-incidents.md，並使用接收端既有 collector 與 FFmpeg。載入 guard 不啟動產品測試。

3. 命令列工具需要既有 Node.js 22.14 以上及 npm。在剛解壓的 `ebug-creator` 資料夾執行：

```text
npm ci --ignore-scripts
npm run check
```

第一步從 npm registry 安裝 package-lock.json 鎖定的套件，需網路；不讀 token、不連 eBug、不啟動產品。安裝後的離線工具不需 registry。不要將 node_modules 當作跨平台可攜檔案分享；每台機器各自安裝。環境檢查若顯示 blocked，先依 gaps 修正，不得當成核准或發單條件已完成。

可使用合成範例驗證產生唯讀頁：

```text
npm run review -- examples/batch.sample.json review-demo.html
```

再以包內合成資料核對 Sites 離線階段規劃及 Source ZIP（仍在解壓後的 skill 根目錄）：

```text
node --import tsx scripts/sites-visual-workflow.ts examples/sites-visual-workflow.sample.json NEW-sites-plan.json
node --import tsx scripts/preflight.ts sites-visual examples/sites-visual-workflow.sample.json NEW-preflight-sites-plan.json
node --import tsx scripts/source-bundle.ts examples/source-bundle.sample.json NEW-source
node --import tsx scripts/source-bundle.ts verify NEW-source/source-bundle.json "NEW-source/[Source] SYNTHETIC-SOURCE-Repro.zip"
```

讀回 review-demo.html、兩份 planner JSON 及 Source 收據。Planner 的 `execute=false`、`ready`／`needs-human` 是合成計畫，不會發布網站或要求這次離線安裝登入。Source 範例是教學素材，不是真實可開啟的 PDR 專案；verify 應回傳空 gaps。需要完整離線合成回歸可執行 `npm test`。本包不需主專案或其他 skill 的 node_modules；安裝位置有空白亦須依 shell 規則引用路徑。

輸出檔若已存在，換新檔名，不覆蓋舊審核。範例刻意顯示缺口／暫緩，不是可正式發單資料。分享一份產生的審核頁時，HTML 與同名 `.assets` 資料夾必須一起帶走。

## 對 AI 呼叫

「使用 $ebug-creator，將我指定的問題與證據整理為草稿及唯讀批次審核頁。缺資料列出原因，先不要送出 eBug。」

之後在對話指定審核版本、問題 ID、Creator、送出方式與核准範圍。離線驗收、環境 ready、查看頁面及合成故障頁均不構成發單授權。新機器需要使用者自己的既有 ECL 登入；唯讀 API 是選用且要明確指定安全 token 載入位置，請勿把 token 放進 ZIP 或 HTML。

## 能力與限制

原片、標示圖、附件 ZIP、user log／crash dump、MasterSR 路由、severity、RD 原文轉 PM 與本地回寫規則均在同包文件／工具中。媒體導覽產生另需既有 FFmpeg／libx264／drawtext；無此環境仍可使用草稿、審核與原片。瀏覽器控制工具由接收端 AI 環境提供，不綁定作者電腦或帳號。

隨包保留歷史合成測試與 Chrome viewport 經驗；1.12.0 另有實際 owner-private Sites＋internal browser 的 [兩頁三尺寸驗收與可攜收據](browser-visual-acceptance-1.12.0.md)。兩者皆不宣稱所有機器／實體手機均已驗收。原生解碼器錯誤與瀏覽器政策拒絕的真實重現，須與明確標示的事件注入區分。正式審核一律由目前版本重新產生，重新核對並取得該次對話核准。

使用「八個 skill 錄影配套」安裝到既有專案時，應完整保留 skills 父目錄的共用 package.json／lock 與 runtime-check.mjs，並依同層 RUNTIME-SETUP.md 安裝；只搬八個資料夾不會自動取得 Node 依賴。共用 loader 指令由接收專案根目錄執行，保留其路徑語意。獨立 ebug-creator 單包仍沿用本文件前述安裝方式。

需要直接請 AI 安裝及銜接 .agents/skills／.codex/skills 時，閱讀 [AI 安裝相容說明](ai-installation.md)。保留原有工具路徑，依實際辨識結果處理逐 skill 連結；不能由安裝成功推定錄影或發單授權。

New QA delivery in 1.2.0: see [human-delivery.md](human-delivery.md) for concise Description, detailed `[For AI]` MD and tagged image HTML. Use the new helper only for local preparation; original media, logs, severity, replay and conversation approval still apply.


## 1.9.0 新準備流程

新準備／修訂以 [owner handoff 整合規則](owner-handoff-1.9.md) 為準：Source 預設 ZIP／100 MB 雙預檢，receipts-v1 內容核准與執行分離，具名診斷限制、人類 Severity 裁定／依發單 project 決定的 Qt 標籤及 current index。舊格式維持相容；不得以歷史相容冒稱新政策合規，也不得回改歷史核准／Evidence。


## 1.12.0 私人網站驗收與規則核對

解壓後可直接查閱 [本版視覺驗收](browser-visual-acceptance-1.12.0.md) 的包內相對連結；安全收據、來源 manifest、匿名核對、DOM、互動紀錄及截圖均隨包保存。原始收據中的作者電腦路徑只保留來源 provenance，不是使用前提。

[AGENTS.md 相關原文快照](repository-rules-1.12.0.md) 記錄此包核對時的私人網站規則與互斥來源標籤：規格測試只用 [AIAgent]，AI 探索只用 [AIFound]；不並掛。快照不應覆寫接收專案 AGENTS.md，也不授予新權限。依當次工具／授權先發布私人網站，再優先 internal browser；policy 拒絕保留 pending，歷史 file: 拒絕不擴大成 HTTPS 永久阻擋。


本版已完成 [獨立解壓、首次安裝與離線命令驗證](standalone-acceptance-1.12.0.md)；接收端仍需自己的Node/npm及當次可用工具。

另已完成 [Codex 實際 skill 辨識核對](codex-recognition-1.12.0.md)：名稱、啟用狀態與載入路徑取自本機 `skills/list`；版本由該實際路徑的 SKILL／package／lock 及 ZIP hash 綁定，不冒稱清單原生提供版本欄位。


最新 [三輪分享包稽核](final-audit-1.12.0.md) 與可攜合成scenario隨包提供。重新整合草稿時，相對originalPath與其他路徑均對齊該batch／delivery所在位置；Source及Tagged staging會附目前用途role。直接搬移整組可核對，但正式內容／附件改動仍需新review與核准，不能靠改hash補出重播。


### Figma comparison — 1.15.0

Fresh Figma Agent visual findings follow [Actual/Figma comparison](figma-comparison.md). Deliver reviewed evidence once directly or as a verified HTML image. Existing exact approvals remain resumable; local generation does not grant remote authorization.

分享包重建指令為 python scripts/package-share.py <新的 ZIP 絕對路徑>，需要同層 guard 原始目錄。腳本驗證 ZIP 每個成員與 SHARE-MANIFEST.json 的大小及 SHA-256，並輸出整包 .sha256。guard 合成測試可從 ebug-creator 目錄執行 node --import tsx --test ../spec-agent-recording-guard/tests/*.test.ts。若接收端已有經雜湊鎖定的 FFmpeg／ffprobe runtime.json，可用 SPEC_AGENT_FFMPEG_RUNTIME 指定其絕對路徑。未指定且找不到原專案 runtime 時使用 PATH 的 ffmpeg。純草稿審閱不載入錄影工具。

分享包的 import 驗證使用 tsx 鎖定依賴中的 esbuild。重建 ZIP 前先在 ebug-creator 執行 npm ci --ignore-scripts，並具備 Python 3.9 以上與 Node.js 22.14 以上。驗證只解析及解析路徑，不執行腳本。只移除型別的 TypeScript import 不構成執行期模組依賴；由執行期變數組成的動態路徑仍須各功能測試驗證。

重建需要 Python 3.9 以上，以及 Creator 已安裝的鎖定 npm 依賴。打包器以待封裝檔案的快照驗證必要檔案、guard 模組型態及解析靜態 runtime import；拒絕絕對路徑與 file: import、跨技能或被排除的相對依賴，來源在檢查中改變則不建立 ZIP。動態計算的路徑不由靜態解析證明，須由對應功能回歸覆蓋。

打包失敗會依檔案身分清理本次獨佔建立的 ZIP／雜湊半成品，保留既有或競爭程序建立的檔案。成功須同時取得 ZIP、其 .sha256 並通過 SHARE-MANIFEST.json 逐檔驗證；程序被強制終止或作業系統中斷仍可能留下半成品，不得僅依 ZIP 存在判定成功。

新版 Localization 標籤判定與 metadata 見 [L10N 規則](localization-tags.md)；支援 `[L10N][UI]`，保留 `[8 Langs]`，不回改既有核准或已發布內容。
