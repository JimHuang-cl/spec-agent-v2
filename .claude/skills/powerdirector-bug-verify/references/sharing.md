# v1.33.0 分享與獨立使用

1.33.9 包含版號核對規則及 `qr261112-0010-readonly-acceptance-1.33.9.md`／`.json` 歷史唯讀驗收紀錄。實例中的 1.33.8 是當次被測閘門版本；不將紀錄視為接收端的產品實測、環境證據或發布授權。完整分享包逐檔 SHA-256 清單見根目錄 SHARE-MANIFEST.json（清單本身不列入自身雜湊）。

1.28.0 新批次優先依 [完整檢查與不中斷接續](complete-gates-1.28.md)；v2／legacy 只按原身分接續。新批次不重讀不適用的歷史版本細節。

v2 歷史批次對照 [發布與完成閘門](publication-gates-1.27.md)；下列歷史格式／驗收紀錄保留。

完整解壓 `powerdirector-bug-verify/`，保留 scripts、references、assets、examples 及 agents。可將整個資料夾安裝到接收端 Codex 的 skills 目錄；不要覆蓋既有安裝或執行中的工作紀錄。先讀 SKILL.md，再按階段載入 references。

## 本機工具

使用 Python 3.10 以上。正式工具僅使用 Python 標準函式庫，不需要作者的專案、其他 repo verifier 或 Node 套件。於解壓後的 skill 根目錄執行：

1.31.0 新增 `offline_reconstruction.py`、其合成回歸測試及 [原檔留存／事後重建離線入口](offline-reconstruction-1.31.md)。完整分享時必須保留；不需遷移舊結果或重採集。此入口明示原副本仍遺失，不取代原發布檢查，不包含任何本機真實run、重建素材或使用者授權。

```
python -X utf8 -B -m unittest discover -s scripts -p "test_*.py"
python -X utf8 -B scripts/verification_result.py project examples/result-gate.sample.json NEW-outgoing.json
python -X utf8 -B scripts/verification_result.py check examples/result-gate.sample.json NEW-outgoing.json
```

範例為合成資料，不是真實測試結果、證據或授權；輸出使用新檔名。結果檢查、Creator 交接及發布狀態接續依 [result-gate-handoff.md](result-gate-handoff.md) 與 [publication.md](publication.md)。HTML 產生器需要同包 assets 的 CSS／JavaScript，不可只分享 Python 腳本。

完整測試套件另在 Node.js 可用時驗證檢視器 JavaScript；沒有 Node 會明示跳過該項，不代表互動已通過。PyYAML 只供外部 skill-creator 格式驗收使用，不是本包執行依賴。

## 實際驗證前提

獨立使用指不依賴作者的本機檔案或另一個 repo verifier。實際驗證仍需要接收端的 PowerDirector、可用舊／新版、指定素材、ECL 登入及可用的 Windows／瀏覽器操作工具；操作 PDR 時按 SKILL.md 載入接收端 computer-use skill。這些產品、登入與工具不包含在 ZIP。

沒有 ebug-creator 也能依原流程處理外部 eBug；只有要匯入 Creator 已發布資料時，才需要使用者自己的 manifest／batch／原始素材與遠端快照。範例不提供真實資料。解壓、安裝、格式／離線測試通過均不授權測試、開單、留言或 QR 正式提交。工作紀錄與發布狀態保存在使用者工作目錄，不寫回安裝包。

HTML 視覺驗收與可重現合成範例見 [v1.25.2 驗收紀錄](browser-visual-acceptance-1.25.2.md)。

1.27.0 分享包增加 publication_gate.py，必須保留在 scripts；僅複製 publish_state.py 或 verification_result.py 將缺少相依模組。舊 result-gate.sample.json 保留為 legacy 離線投影示例，不可用來初始化新版真實批次。新欄位與事件依 publication-gates-1.27.md；test_publication_gate.py 內含明示合成的完整兩階段上傳、QR 與接續範例。

1.28.0 必須保留 scripts 的 execution_gate.py、report_contract.py、existing_readback.py、verification_preflight.py 與既有模組。仍只有 Python 標準函式庫執行依賴；Node 僅檢視器開發回歸使用。`test_complete_gates.py` 提供明示合成資料的完整 draft/submitted CLI 相容生命週期、故障及復原範例；fixture 不是真實產品證據或授權。plan/retrieval/budget/completion/existing 指令只讀檔並輸出 stdout，不操作網站。


1.29.0 完整分享包包含同測項比較預設、examples/verification-layout-v1.json 合成版型示例，以及 assets/verification-layout-acceptance-20261105 的四份歷史原樣 HTML、35 張內嵌原圖、驗收摘要及檔案 hash。真實歷史 bug 證據與合成示例分開；分享對象應具備查看這些資料的權限。本包不含登入憑證、私人站存取 token、發布 journal 或來源儲存庫。驗收範圍見 browser-visual-acceptance-1.29.md；不能將歷史排版驗收當作下一批產品證據或顯示收據。


1.30.0 增加 references/ux-old-and-new-only.md、ux-old 預檢指令與三份可攜合成範例。不得把標籤、範例授權字串或歷史詢問當成本次批准。new_only/reference 的合成版型與瀏覽器驗收收據另封存在 assets/verification-layout-130-acceptance-20261105；未來產品報告仍需各次實際 display_review；歷史四份 HTML 與瀏覽器收據原樣保留。


1.30.1 包含 reference-alignment-1.30.1.md、可攜長來源合成範例，以及 assets/reference-alignment-acceptance-20261105 的三份原樣被測 HTML、實際驗收摘要與 hash。CSS subgrid 不支援時退為單欄；真實新報告仍需自身顯示審閱，不將合成範例收據當作產品或發布證明。

1.32.0 包含 historical-publication-resume-1.32.md 與 test_historical_publication_resume.py；保留舊原始報告及 journal，新增機制不需要遷移歷史資料或重新測試。

1.33.0 增加 acceptance_scope.py、qr_edit_guard.py、test_scope_and_qr_edit.py、scope-and-qr-edit.sample.json 及驗收範圍／既有 QR 編修文件。均為標準 Python 離線工具，不含真實授權或遠端操作。既有資料維持相容；新範圍視圖不覆寫舊 status，分享需保留這些相依模組。
