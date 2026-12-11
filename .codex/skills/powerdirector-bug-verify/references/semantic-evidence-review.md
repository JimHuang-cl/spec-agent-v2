# P0 證據審核與防誤判（1.26.0）

1.28.0 新批次優先依 [完整檢查與不中斷接續](complete-gates-1.28.md)；v2／legacy 只按原身分接續。新批次不重讀不適用的歷史版本細節。

新驗證批次在結果 JSON 與 publish_state context 同時設定 `evidence_policy: "semantic-v1"`，context 仍保留 `result_gate: "pdr-result-v1"`。既有未標記歷史狀態可按原流程 reconcile／續作；不可將新工作偽裝成 legacy，不批次改寫歷史。授權、發布去重、QR 預設草稿與延伸 30 分鐘不變。

執行者先打開原始圖片／影片／操作紀錄及 Expected 原始來源，確認每個必要操作真正生效，再填審核。這不是新增人類批准或獨立角色要求；目前 agent 可完成。不能由 fixture、檔名或檔案存在推斷畫面。

1. 每個 completed step 增加 `effective: true`，須有實際生效觀察；未生效則 completed=false，依賴它的 checkpoint 保持 unknown。每個 passed/failed checkpoint 的 `step_ids` 須指向已完成且生效的必要操作。FAIL 仍須是原案失敗，不能用加測異常代替。
2. 各 bug 增加 `evidence_review`：run_id、build、assets、judgments。assets 以原 evidence／expected_refs 字串為 key；值含本機絕對 path、原檔 sha256、本次 run_id、scope（original/old/extension/expected）；實測證據另含實際 build。Expected 網頁須保存有來源及適用版本的本機快照。
3. judgments keys 為 `step:<id>`、`checkpoint:<id>`、完成判定的 `summary`、已測的 `old`、已判定的 `extension`。scripts/evidence_review.py 的 `claims(bug)` 可取得待審主張；每項需 claim_sha256（`claim_hash(claim)`）、verdict、實際 reviewer、reviewed_at、observation、locators。locators 以引用字串為 key，值寫實際頁／行／畫面位置／影片時間；checkpoint 包括 Expected 來源定位。
4. supported 表示主張及結果描述有證據支持。contradicted/unknown 先保留於工作紀錄並修訂結果，不以 supported 掩蓋缺口。project/check、發布 prepare/begin 均重新核對。summary 包括結果、限制、範圍、確認次數及版本；改動後重審相應主張。

工具驗證**已記錄語意判斷的完整性與綁定**，不是視覺辨識器；無法識破重新雜湊後仍填入的不實判斷。原生證據實際檢視不可省略。通過不是授權、遠端成功或產品正確保證。來源換檔不清除 unknown/confirmed，不授予重試。

Creator 1.13.x／1.14.0 沿用既有交接格式；其 semanticReview 是歷史重播資料，不是本次驗證。配對回歸由 Creator tests/verifier-bridge.test.ts 呼叫 Source ZIP 產生器與 Verifier handoff CLI，涵蓋原樣、Unicode 空白路徑搬移、遠端差異、素材換檔、維護旁錄、錯誤 BugCode與不可覆寫。設定 PDR_VERIFIER_ROOT 後執行，未設定為明示 skip。交接成功仍為 NOT RUN/0，不增加 Creator 一般發單的 Python／Verifier 依賴。

1.27.0 新 publication-v2 批次使用 `claims(bug, strict=True)`，summary 額外綁定 Bug Code、rechecks/reopens。詳見 [發布與完成閘門](publication-gates-1.27.md)。舊批次預設 claims 格式及原 hash 不變。

v3 改用 `claims(bug, strict=True, execution_strict=True)`；增加原始問題文字與 execution 主張。本次來源、環境、素材、時序、風險及異常需有實際審核，必要動態結論另綁影片／音訊及發布收據。
