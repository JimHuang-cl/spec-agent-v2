# 結果一致性閘門與 Creator 交接

1.28.0 新批次優先依 [完整檢查與不中斷接續](complete-gates-1.28.md)；v2／legacy 只按原身分接續。新批次不重讀不適用的歷史版本細節。

v2 歷史批次對照 [發布與完成閘門](publication-gates-1.27.md)；下列歷史格式／驗收紀錄保留。

現行 1.26.0：新批次同時採用 [semantic-v1 證據審核](semantic-evidence-review.md)，包含原檔／run／build／主張綁定、操作生效與判定相依檢查。Creator 1.13.x／1.14.0 的既有 schema 已納入配對離線回歸；以下版本紀錄及歷史收據不改寫。

沿用 v1.24 的判定、批次紀錄及 publish_state.py；這是本機增量工具，不授權測試或發布。歷史已發布資料不批次遷移。新驗證／本次修訂結果採以下格式；不回填不存在的觀察。

本增量版本為 **v1.25.1**；支援 Creator **v1.12.0–v1.12.3** 的既有交接格式。v1.12.2 的 Qt project 標題修正不改 Description／重播／素材身分，v1.12.3 更新交接文件。

## 1. 統一結果與發布前檢查

將原「驗證紀錄.md」的每筆統一結果改由同批 `驗證結果.json` 保存結構化判定；Markdown 保留工作過程、計時、異常及下一步，引用 JSON，不另外手寫第二套結果。已存在歷史 Markdown 不改寫；只把本次有證據的內容轉錄，缺口保留未知。

最小完整合成格式見 [result-gate.sample.json](../examples/result-gate.sample.json)。schema 為 pdr-result-v1：批次 run_id、tr、date（YYYY/MM/DD）、build（實際執行完整版號），bugs 每筆包括 bug、build、status、attempts、result、limitations、old、steps、checkpoints、extension_status、extension_result。限制確實無額外項時明寫「無額外限制」，不可捏造。steps 是原案必要操作，id 從 1 連續、action、completed、evidence；checkpoints 包含唯一 id、expected、expected_refs、status（passed/failed/unknown）、observation、evidence。證據引用必須指向實際保留原檔／紀錄／必要影片，工具不檢視其語意或代替原始證據核對。

old.status 為 reproduced/not_reproduced/skipped/not_run；實測須 build/evidence/note。非 reproduced 卻要完成新版判定時，須 exception_authorization_refs，操作者回看可信使用者原訊息確認適用範圍，填入引用不等於獲得授權。舊版 not_reproduced 仍先依原規則暫停／彙整；不因工具接受例外引用就自行續測。

FAIL 可在部分原始案例仍缺確認時成立，但失敗 checkpoint 必須以 step_ids 引用已完成且有證據的原操作；不得以未生效的前置條件或其他新異常判原案 NG。其他未確認點會保留在 QR Details。PASS 仍須全部必要操作／判定點完成。skipped 無論新版結果為何都須保留真實例外授權來源，不能由工具補造。

rechecks/reopens 可分別記獨立重查／重開次數，不併入 attempts。加測 PASS/FAIL 須 extension_evidence 引用；工具核對欄位完整，實際覆蓋與判定仍按 side-effects.md 審閱。尚未執行的加測不在首行加結果標籤，正文保留其原因。

重要適用範圍填 scope（例如已證實「限原附件專案」），會同列於 comment 首行與 QR 每筆標題；不得從檔名推測範圍。extension_time_note 填實際分段耗時或計時限制；未提供時明示缺分段資料，不補估計秒數。QR Details 保留舊版→新版→加測→限制→時間→主要證據順序。必要條件、版別／SR／語言等影響判讀的差異仍必須保留於 result/limitations/old.note，不因工具輸出而省略。

```
python -B scripts/verification_result.py project <驗證結果.json> <對外內容-r1.json>
python -B scripts/verification_result.py check <驗證結果.json> <對外內容-r1.json>
```

project 僅產生新檔，不覆寫舊審核／輸入。輸出 comments、qr.test_result/details/reasons/bug_results/bug_comments；所有 QR bug_comments 為空，原案 PASS/FAIL 才計 OK/NG。所有必要操作及判定點支持 PASS 才可產出；FAIL 須有原始失敗證據。加測結果獨立，不改原案計數。未完成可產生明示缺口的內容，不視為通過。

新準備的發布內容必須由 project 產生；有用語修訂時更新 result/observation 等來源後產生新版本，保留事實與限制並依既有核准規則處理。check 比對完整輸出，不以字串含 PASS 或版號判通過。引用證據是否真實充分、原步驟是否完整及 Expected 是否正確，仍須實際審閱。

在 publish_state.py 的 comment／QR prepare 與 begin 前，對本次實際要填的欄位執行 check；以輸出中各對應欄位逐字填寫，QR payload 仍沿用 publication.md 的排序序列化及空 comment 規則。填後／保存後依既有機制讀回。內容或實測資料改變須重做 project/check；既有 unknown/confirmed 不因重產內容重置。檢查退出 0 僅表示本機結構及投影一致，非授權、網站成功或產品正確證明。

新批次初始化 context 必填 `"result_gate":"pdr-result-v1"`。comment／qr_save／qr_submit 的 prepare event 增加 `result_binding:{"result_file":"<絕對路徑>","outgoing_file":"<絕對路徑>"}`；工具讀取並核對 run_id/TR/build/完整 BugCode 集合與精確 payload，保存兩檔 hash。begin 自動重驗，不需再傳 binding。來源或輸出即使只變空白也須重審／prepare，不修改 unknown 或 confirmed 來繞過。

comment.content 為對應 comments[BugCode]；QR.content 為 `json.dumps(outgoing['qr'], ensure_ascii=False, sort_keys=True, separators=(',', ':'))`。這是本機邏輯欄位契約，非網站欄位名稱：test_result/details/reasons/bug_results/bug_comments 依既有 UI 對應，short_description 仍遵守原範本與人工讀回，不能把整份 JSON 貼進單一欄。實際平台結果選項不足時保留未完成說明，不偽造選項。

QR 發布必須在結果填 qr_short_description，輸出 qr.short_description 一起綁定；使用既有範本及實際 TR 資料，不自動推測標題。各 bug 的 published_evidence 是 `{label,url,scope,readback_refs}` 陣列：scope=original/old/extension/combined，url 為無帳密的正式 HTTPS 附件網址，readback_refs 為真正下載／內容核對來源。project 可在網址尚缺時產生標明「僅本機草稿」的內容；發布 prepare/begin 對已判定原案、已測舊版及已判定加測要求對應正式連結。combined 僅在同一已核對報告確實涵蓋各範圍時使用。每個完整網址獨立一行，內部 checkpoint 檔名不直接貼到對外留言。

QR begin 還核對同批已準備／已發布 comment 的內容 hash，不允許 QR 換成另一個結果、留言仍保留舊結論；需依既有 Modify／授權及人工回查流程處理，不另發第二則。結果資料引用的正式連結與 readback_refs 仍是操作者觀察，不能以本機檢查宣稱網站已驗證。

既有未宣告 result_gate 的歷史狀態可原樣 reconcile／接續，不重新初始化、不添加重試或清除既有身份。工具不能防止操作者刻意建立 legacy context；新工作必須依本規則啟用 gate，亦不能宣稱本機防呆可限制直接手動網站操作。

## 2. Creator → product verifier

Creator v1.12.x 沿用相同 schema／發布收據；直接讀既有 manifest，必要時指定原 batch.json＋issue_id 補精確 reproduction/expectedSourceRefs。不解析 Markdown 推測步驟、不要求 repo verifier 的 Test Case 路徑可執行。

先依既有讀取流程保存目前遠端快照 JSON：bug_code、description（實際完整原字串）、source_refs（本次觀察來源）。可附 TR、Closed Build、實際讀取時間等；工具保留全部，不憑此選定待驗證版或授權。

交接 config：

```json
{"manifest":"案件/manifest.json","batch":"原始/batch.json","issue_id":"原始issue-id","remote_snapshot":"目前遠端.json"}
```

batch/issue_id 可省略。config 路徑相對 config；requiredFiles 相對提供 reproduction 的 manifest/batch 所在目錄，絕對路徑仍支援。若原始資料使用其他 base，先依真實來源確認正確絕對路徑，不能改檔案內容或猜路徑。

若 batch 未含 reproduction 而沿用 manifest，必須維持 manifest 的路徑 base。交接也核對 reproduction.descriptionSha256 與原始 UTF-8 Description、reproduction.build 與 historical fullBuild、連續 stepSources、saved-project 的 projectFile 與 requiredFiles 身分。0-byte 必要素材原樣支援。缺口使規劃待補，不變造歷史資料；所選 batch Description 不可覆蓋另一份已發布 manifest。讀取前後來源或素材變動則拒絕交付，避免新舊資料混用。

```
python -B scripts/verification_result.py handoff <config.json> <交接-r1.json>
```

輸出保存來源檔 hash、歷史原文字串／重播／Expected refs／verificationContract、必要檔案實際 hash及目前遠端快照。Description 不同、來源缺欄或素材缺失／換檔為 needs_resolution；識別不同拒絕。ready_for_planning 只代表可以開始規劃，current_verification 固定 NOT RUN/0。它不把 creator 的歷史成功轉成本次舊／新版結果。批次 issue 對應與遠端快照真實性仍須人工／AI 核對，hash 不證明兩者語意正確。

接續時確認來源未變、遠端當前內容及實際版本；由 historical 原文與 stepSources 整理測前三行、原始必要操作與判定點，缺 Expected／條件不得猜。再依 original-verification.md 執行。未準備可用交接的外部 eBug 仍沿用原流程讀取及整理；這不是新的發單門檻。

## 回歸

`python -B -m unittest discover -s scripts -p "test_*.py" -v`

合成測試覆蓋原案／加測分離、缺步驟／證據／版號錯誤、對外內容漂移、未完成排除、重複 BugCode、歷史與本次分離、遠端差異、素材換檔、legacy 缺口及 CLI 不覆寫。測試不接觸 產品／eBug，也不代表網站實測。

Windows 格式驗收：先在目前 Python 安裝 PyYAML，再用 `python -X utf8 -B <skill-creator>/scripts/quick_validate.py <skill-folder>`；UTF-8 旗標避免系統 cp950 誤讀繁中。PyYAML 僅格式驗收使用，產品 產生器與發布狀態工具仍只需 Python 標準函式庫。


## 1.25.1 可攜路徑修正

搬移後可在 config 加 path_map，例如 `{"C:/original-author/fixture.pds":"inputs/fixture.pds"}`。key 必須逐字對應原 reproduction.requiredFiles.path；value 相對 config 或是接收端明確絕對路徑。projectFile 使用相同對應；工具仍以原 SHA256 核對，不改原始 manifest／batch／receipt，也不靠檔名猜配對。未宣告 key 拒絕；缺檔／換檔維持 needs_resolution。先安全解壓原 Source ZIP、保留 member 相對路徑，再明列所需對應；匯入器不自行解壓或掃描檔案。

SHARE-MANIFEST 的相對路徑是包內資源；歷史驗收文件中的作者絕對路徑只作 provenance。原始工作輸入若確實引用作者路徑則必須明確映射，不能宣稱自動可攜。
