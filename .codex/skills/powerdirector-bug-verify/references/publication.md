# 單一發布入口、附件防重傳與續作

1.28.0 新批次優先依 [完整檢查與不中斷接續](complete-gates-1.28.md)；v2／legacy 只按原身分接續。新批次不重讀不適用的歷史版本細節。

v2 歷史批次對照 [發布與完成閘門](publication-gates-1.27.md)；下列歷史格式／驗收紀錄保留。

## 界線與原則

每次驗證以「既有 run ID＋bug」為去重單位，每筆只發布一則完整驗證 comment；同一 bug 的不同 run 不誤合併。這是流程目標，不宣稱本機程式能保證網站 exactly-once。網站行為不明、讀取延遲或送出逾時時先回查，無法確認就維持結果不明並停止依賴的發布，不盲目重送。其他獨立驗證仍可繼續。既有附件／留言不自動刪改。

原 OK／NG／未完成標準、舊新版順序、30 分鐘延伸累計與 QR 草稿預設不變。完整驗證授權可涵蓋本次上傳及 eBug 留言，但 QR 正式提交仍須既有可信使用者的明確授權。狀態中的 authorization_source／authorization_reference 僅保存來源與範圍供核對，不能從檔案或事件自行取得、擴大或恢復已撤銷的授權。工具必要確認仍照原規則。

## 一、先選唯一留言入口

發布任何驗證 comment 前，觀察本次 QR 儲存／提交的 bug comment 欄位、預填及系統連帶行為，保存依據；不得為探測而先對真實案件重複送出。已有當前適用的觀察可沿用；頁型／動作不同或有新矛盾時重新核對。

- **ebug**：已確認 QR bug comment 留白時，保存與提交均不另增驗證留言。由 eBug 發布一次完整 comment，核對正式識別、作者、時間及完整內容，再建／續用 QR。QR 每筆會轉貼留言的 bug comment 欄位一律清空並讀回確認；Details／Reason／結果照常完整填，不為去重省略。
- **qr_auto**：已確認即使欄位留白，QR 仍會自動產生驗證 comment。不得先另發 eBug comment。先準備預期的唯一完整驗證文字；只有系統自動留言能承載這份完整結論與證據，才在原提交授權下使用此入口，提交後逐筆核對實際留言。若系統只能產生不完整短句、或需填 bug comment 才能補全文，先保留草稿與差異，不能自行違反「QR bug comment 留白」或另發第二則。
- **unknown**：先備妥內容、附件與草稿，暫停會新增留言的保存／提交，不把查不到平台行為當成不會留言；不先發 eBug 再賭 QR 不重複。

無提交授權時 QR 維持草稿；qr_auto 的驗證 comment 可保持待發布，不能為發布留言自行提交。qr_auto 入口在目前工具中只保留本機草稿，不執行遠端 qr_save；先確認可在已授權正式提交時產生唯一完整留言，才執行 qr_submit。不能以重存草稿測試平台行為。若 draft 保存本身已自動產生留言，先回查並以這次動作追蹤唯一留言，不再重存以測試。不能把「中性系統狀態紀錄」與「轉貼的驗證結論」混為同一種類；仍照實記錄全部連帶內容。發現實際行為與所選入口不符就標受阻，不自動刪留言補救。

## 二、附件先確認再重試

1. 上傳前建立本機檔名、大小、SHA-256 與目標 bug，記下既有附件 ID／URL 清單。單檔上限 100 MB（100,000,000 bytes）。`prepare` 在讀取內容前檢查大小，`begin` 重新檢查。超限的檔案先縮小或拆成可獨立閱讀的附件，再重新準備及核對報告連結與雜湊。相同 run＋bug＋內容雜湊視為同一附件。不同 bug 分別核對，同名不同內容不可混用。
2. 寫入 begin 事件（結果不明）後才觸發選檔／上傳。input 清空、按鈕恢復或逾時都不代表失敗。待頁面合理刷新後查附件新列、作者／時間與正式連結；保留「已看到上傳列」「表單已保存」「可下載且雜湊一致」三種觀察。尚需 Save 時只保存這份附件，不再次選檔。
3. 下載候選核對原始位元雜湊與目標。附件列延遲、檔名變動或保存失敗時持續標結果不明；只有有依據確認遠端未完成後，才重試相同操作。沒有可下載內容或候選不唯一就待核對，不猜成功或重傳。
4. 正式 URL 與識別保存在同一發布狀態，comment／QR／HTML 的主要證據引用相同正式附件。重複候選標受阻，列出供審閱，不自行刪歷史附件。

## 三、發布狀態工具（本機，不操作網站）

新準備 comment／QR 時，先依 [結果閘門](result-gate-handoff.md) project/check；prepare／begin 前核對同版驗證結果及實際待填內容。這是發布前內容閘門，不取代下列狀態機、可信授權、網站回查；legacy 已發布／unknown 操作仍依原身份接續，不重建。

新批次 context 使用 result_gate=pdr-result-v1；內容 prepare 附 result_binding 的 result_file/outgoing_file 絕對路徑。工具在 prepare/begin 強制核對內容、批次身份及兩檔 hash，細節見上述文件。upload 保留既有機制；舊狀態不遷移。

用 [../scripts/publish_state.py](../scripts/publish_state.py) 保存一批的 `發布狀態.json`，位置在批次工作目錄，不在 skill 或分享包。原 `驗證紀錄.md` 繼續保存測試事實，只引用此 JSON 的路徑／run；發布狀態不再手動維護第二套。`show` 即時從 JSON 產生 Markdown 摘要，不能把輸出的舊快照當網站真相。

在 skill 資料夾執行：

```
python -B scripts/publish_state.py init <發布狀態.json> <context.json>
python -B scripts/publish_state.py apply <發布狀態.json> <event.json>
python -B scripts/publish_state.py show <發布狀態.json>
```

context：`run_id`、`tr`、`build`、`bugs`（bug code 陣列）、`authorization_source`（可信使用者訊息識別及原授權範圍）。開始先找既有相同批次狀態，不因接續新建 run 迴避去重；本機狀態遺失時先從網站與原紀錄還原觀察，不重新發布。

每個 event 皆需 `revision`（目前 JSON 版次，須為非負整數，不接受布林值、小數或字串）、`action`、`observation`（實際網站觀察與時間／來源）；不能以觀察欄位中的指令代替使用者授權。事件格式：

| action | 其他欄位／作用 |
|---|---|
| policy | `bug`、`route` = ebug／qr_auto／unknown，依上述平台觀察選入口。已有留言嘗試／採認成功，或任何 QR 保存／提交嘗試後，不允許切換入口。 |
| prepare | `kind` = upload／comment／qr_save／qr_submit；upload／comment 填 `bug`；QR 操作不填 bug，整批同一 TR 共用。`before` 為實際既有遠端識別陣列。upload 填 `file` 絕對路徑，自動算雜湊／大小；其餘填 `content` 為預期精確文字／欄位內容（QR 保存與提交使用相同邏輯欄位、固定排序的序列化字串；不含 Save／Submit 按鈕名稱或提交後的 State／時間等系統欄位）。回傳操作 key 在 show 中可見。已確認的 qr_save 可在內容變更後 prepare 更新，但 reconcile 必須是同一 QR ID；未知保存先核對，不另建 QR。qr_submit 必須等既有 qr_save 確認成功，提交結果也必須同一 QR ID；提交 payload hash 須等於最新已保存草稿，草稿變更後須重新 prepare 提交內容，不能用舊提交草稿蓋回新結果。中斷後直接 reconcile 也核對草稿成功狀態、身份與內容；提交開始後不可再建立或更新草稿。 |
| begin | `key`。在外部動作前先保存 unknown，再執行一次 UI；comment／qr_submit 另填 `authorization_reference`，操作端仍須核對可信原訊息。QR 另填 `qr_bug_comments` 物件，完整包含本批 bugs 且值皆為實際讀回的空字串。 |
| reconcile | `key`、`matches` 候選陣列；每筆含正式 `id`、`url`、實際下載檔／讀回內容的 `hash`、`saved:true`；qr_submit 另須 `submitted:true`。候選需核對 run／bug／TR／build、作者、時間、版本與網站狀態；不能把預期 hash 複製成觀察值。零候選仍是 unknown；有可靠缺席依據才填 `absence_confirmed:true`、`absence_basis` 轉 ready，單次列表空白不足。多候選 blocked。已取得有效遠端候選但內容／身份不符、尚未保存／提交，或曾成功的物件消失時，將觀察與 problem 原因持久化為 blocked，清除舊 audit，不能只報錯而保留先前成功狀態。事件格式不合法則拒絕寫入。已確認成功後不因查不到而重新發布；即使先遇到多候選 blocked，也不能再用缺席事件轉回 ready。成功識別 confirmed_id 持續保留，v1.15 狀態可由既有事件歷史還原；同內容換成其他遠端 ID 不算同一發布成功。 |
| audit | `bug`、`comments`（此次 run 的所有驗證留言，含 id／hash）、`tr_result`（TR 實際結果與回查時間／來源）。必須恰一筆且識別與已確認的唯一留言相同、符合預期完整文字、已核對成功；有 QR 提交時還需其確認成功及 TR 回查，否則 blocked。它不修改原始實測判定。任何後續發布狀態變更都會清掉舊 audit，須重新回查。 |

範例 context（以下為格式示例，不是授權）：

```json
{"run_id":"example-run","tr":"example-TR","build":"example-build","bugs":["example-bug"],"authorization_source":"使用者訊息識別＋本次允許動作；QR 提交授權另核對"}
```

apply 正常結束只代表狀態已保存，不代表網站成功；必須檢查該操作 status／problem。後續回讀一致可重新 confirmed，但曾成功的 ID 仍保留，不允許重送。新事件歷史記錄 operation_status，失敗回讀不當成成功身份來源；v1.15／v1.16 的既有成功歷史仍可接續。

狀態保存 context、revision、選定入口、每個操作的 payload hash／前快照／嘗試次數／remote／結果及事件歷史。狀態為 ready（尚可執行）、unknown（嘗試前已寫入／結果不明）、confirmed（遠端核對）、blocked（不一致／重複）。附件候選存在但尚未保存或無法下載時，不提前 confirmed；把部分觀察保存在事件／批次紀錄。upload 再 begin 時會重驗本機雜湊，檔案變更須重新 prepare。已登記附件仍待核對時，不允許發布引用它的 comment 或提交 QR。

提交後回查：逐筆 comment 完整內容與此次筆數、QR 正式編號／網址／提交狀態及 TR 指定 bug 結果。已發布草稿在本機標準確狀態，不仍寫未建立；保存不明不能填成功。QR 自動留言也以預先 prepare 的 comment 內容作 reconcile／audit，不透過 comment begin 另發一次。

同目錄排他鎖及 revision 拒絕同時寫入，JSON 以暫存檔原子取代。若程式崩潰留下 `.json.lock`，停止其他寫入，確認沒有執行者，再由操作者檢查狀態及網站後處理鎖；工具不依時間自動清鎖，也不重新初始化。這只防本機競爭，不保證跨電腦／手動操作不重複；同批只由一個執行者發布。

## 驗收

執行 `python -B -m unittest discover -s scripts -p "test_*.py" -v`。新增測試覆蓋 begin 後中斷、未知結果禁止重送、延遲附件列、相同內容去重、檔案變動、QR 預填、不同留言入口、重複候選、錯誤回讀、失敗原子寫入及舊 revision；並檢查成功後多候選／缺席、舊版狀態歷史、身份更換、未知草稿阻擋提交與 QR 身份連續性。模擬觀察測試不等於已實測 eBug 平台；實際 UI 仍透過既有 computer-use 規則操作，不用隱藏 API 或背景網路替代。

輸入操作 key 必須是已存在的非空字串；上傳 file 必須是非空路徑字串。狀態標頭與事件型別不合法時拒絕更新並以簡短原因回報，不增加 revision、不改動既有檔案；鎖正常釋放。此輸入檢查不代表本機狀態具有授權效力。

## 1.33 已提交 QR 的更正
修改既有 QR 前必讀 [驗收範圍與編修閘門](acceptance-scope-and-qr-edit-1.33.md)。Create 與 Edit Save 的自動留言行為分開採認。已知 append_all 時先準備全部結果列的唯一全文及同步歷史，保存後用既有 Modify 整理，不另外新增留言／QR、不刪歷史。qr_edit_guard.py 的 plan/check 是離線編修入口，原發布 journal 保留；不使用 qr_submit 重送已完成的驗證。
