# 1.33.0 原單驗收範圍與既有 QR 更正

本文件是判定及已授權更正的增量流程，不授權產品執行、eBug 編輯或 QR 保存。使用既有可信使用者授權；明確暫緩／不重測／不發布持續有效。所有腳本只讀本機輸入並輸出資料，不操作網站。

## 判定先核對有效原單範圍

讀原始步驟、當次修正及後續有效澄清。保存引用位置、原文意義、說明者／日期、適用版本、素材與專案條件。不能只看到舊基準失敗就 NG，也不能只看到新建正常就 OK。

將必要分支逐一列為範圍內或明確排除，附原單依據。範圍內任何失敗為 FAIL；未知／未完成為 INCOMPLETE；全部已觀察通過才 PASS。排除不是刪證據：仍保留失敗步驟、素材身分、版本、截圖及限制。來源衝突或排除條件未定時保留待裁決，不由觀察猜出規格。

新建對照只有在原單確定以新建流程作驗收時才能支持該範圍 PASS。不能用它豁免仍在驗收範圍的保存／重開／相容性分支，也不能將沒執行的步驟補成完成。這次 H28 的排除是案件來源事實，不是全產品「舊專案一律不驗」規則。

### 正式離線欄位

新批次加 acceptance_policy: source-scope-v1，所有選中 bug 均記 acceptance_scope。歷史檔不原地改寫：建立新離線決策視圖，保留原 status/checkpoints/steps/extension/native review/execution/HTML；不增加次數。

acceptance_scope 包含 reviewer、reviewed_at、rationale、status、basis 和 branches。basis 每筆有 id、source_ref、rule、owner、source_date；branches 每筆有 observation_ref、membership（included/excluded）、basis_ids、reason、observation_sha256。

observation_ref 使用 checkpoint:<id> 或 extension，SHA-256 由 acceptance_scope.fingerprint(acceptance_scope.observation(bug, ref)) 計算，綁定既有觀察；雜湊只確認未漂移，不證明來源內容或實測真實性。所有原 checkpoints 必須覆蓋且唯一，不允許全數排除。採認 extension 必須有既有狀態與證據；原生證據及執行檢查照常執行。

當驗收 status 與原 status 不同，correction 需 from_status、authority_ref、reason、changed_at、previous_record_ref，核對真實使用者授權而不是信任欄位字串。未發表的新案件也應先釐清來源；此更正入口不繞過原始觀察閘門。

verification_result.py project/check 現已驗證並投影此欄位。摘要、每筆狀態、Reason、Details、OK/NG 數均使用驗收判定；同時顯示原實測紀錄、原單依據、排除觀察、更正歷史。原始 HTML 仍屬當時觀察，對外文字明示其歷史判定，以目前範圍說明為準；不可冒充已更新附件或靜默覆寫原結果。資料格式為新增 opt-in；不要求舊批次遷移或重新採集。

## 既有 QR 的 Edit Save 與 Create 分開

先定位同一 QR ID／TR／run／作者，回查所有結果列及本輪留言、附件。保留編修前完整內容及身分。不新建 QR，不再次按 Create／重新提交驗證，不為探測行為先保存。

分開記錄 Create 與 edit_save 的效果：append_all、replace、none 或 unknown，附真實適用的 UI 行為觀察。已知本站本次 Edit Save 對 QR 所有 bug 重新新增 Reason 留言，包含沒有改判定的列；不應假定只影響變更列。具體案件收據留在工作目錄，不把這項已知行為當永久後端保證。工具或頁型有矛盾時重新回查；unknown 暫停會發留言的 Save，但完成其餘離線準備，不盲存以試探。

對 append_all，保存前就準備所有受影響案的完整目前結論及獨立歷史說明。一次保存同一 QR 後先觀察新增列，再用原列 Modify 更新需要更正的完整結論；將自動新增列用其 Modify 改為明示「QR 更正同步歷史／非另一輪驗證」及變更原因。原本未改判定的案件，原完整留言保持不變。歷史說明不重複全文，保留 H28 等觀察及原判定／更正原因、沿用版本與未實測限制。不按新增 Comment、不刪除留言、不刪改 RD／他人或別輪紀錄。

「避免重複」指一則目前完整結論；平台必要的系統活動與明示歷史列仍保留。若使用者要求連系統新增列也不允許，而唯一保存方式已知會新增，先保留可審閱編修，不擅自保存。既有更正授權已涵蓋系統同步歷史整理時，不重問例行確認。

Modify 可能更新時間／ID，但 Activity 仍顯示當年的 Fail。記錄舊→新身分、舊列已退役及唯一性；不可把歷史 Activity 當目前結果。以目前完整內容、eBug 狀態及 TR/QR 結果分別核對。沒有明確結果先 reconcile，不能重送、重建 journal 或刪歷史補救。

### 離線編修閘門

使用 scripts/qr_edit_guard.py plan INPUT.json；INPUT 含 before（qr_id/tr/run_id/source_ref/observed_at/fields/comments）、desired_fields、observed_build、target_build、authority_ref、behavior。fields 是完整標準 QR 邏輯欄位；before.comments 按 bug 列出本輪所有 id/content/kind（current/history）。所有 bug 的 independent bug_comments 仍為空白；Reason 不是獨立 comment 控制。工具要求每筆既有唯一全文、同範圍、正確統計與實測版號。

plan 產生 prepared 或 blocked、期望完整欄位與每筆 history_texts。結果寫入新檔並連結既有 publication-state history；外部保存前記錄 begin/unknown 與明確既有 QR 身分，操作完成／逾時都先 readback。該 helper 不自己提交，也不取代既有 journal 或原生證據／適用授權核對。

使用 check INPUT.json，INPUT 為 {plan, actual}。actual 需同 QR/TR/run、saved、source_ref、observed_at、完整 fields、每案全部 comments、tr_results；Modify 身分變更時附 modify_lineage[bug] 的 from_id/to_id/old_retired/source_ref。append_all 須每案恰一則完整 current 與一則精確 history_texts，加上原有歷史逐字保留；任何缺列、重複全文、錯內容、意外新 QR、TR 差異均拒絕完成。none/replace 也不能忽略意外新增列。

## 合成示例與驗證

examples/scope-and-qr-edit.sample.json 的 result 與 edit 是兩個明示合成子物件，先各自另存新 JSON，才能交給對應 CLI：

```text
python -X utf8 -B scripts/verification_result.py project result.json NEW-outgoing.json
python -X utf8 -B scripts/verification_result.py check result.json NEW-outgoing.json
python -X utf8 -B scripts/qr_edit_guard.py plan edit.json
python -X utf8 -B scripts/qr_edit_guard.py check readback.json
python -X utf8 -B -m unittest discover -s scripts -p "test_*.py"
```

test_scope_and_qr_edit.py 覆蓋排除失敗／範圍內失敗／未知、缺來源與授權、觀察漂移、不改原檔、摘要一致、舊格式、Create 不可冒充 Edit、unknown 不試送、未改案件也會自動新增、唯一全文與歷史、同 QR/TR/版號／身分 lineage／欄位與統計、既有歷史保留及 CLI。合成通過不代表產品重測或遠端發布。


## 1.33.7 QR 摘要格式

編修 before 快照保留原始摘要。desired_fields.test_result 由 qr_summary() 依目前完整結果產生，省略零計數。plan 保存 observed_build，check 重驗摘要與全部實際欄位。舊編修計畫缺 observed_build 時，先用既有快照與適用授權重新執行 plan，再核對保存結果。existing 唯讀歷史回查繼續接受含零計數的舊格式。

1.33.8 在發布紀錄接續時也重新核對計畫摘要、實際保存摘要及最終稽核。即使舊計畫雜湊與遠端一致，含零計數仍保留為待更正，不證明本次發布完成；依現有授權及同 QR 更正流程處理。歷史 existing 唯讀回查繼續接受原格式。v2 原有快照欄位維持相容，實際欄位若有提供仍核對格式；v3 保存回查要求完整欄位。
