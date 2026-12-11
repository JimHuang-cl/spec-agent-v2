# 1.32.0 保留附件與跨 TR 發布接續

這是既有授權工作的離線接續機制；本文件、欄位與合成測試不是授權。先回查原附件已保存、唯一遠端身分與實際取回 SHA-256。保留未知結果與原 journal，不重傳或重建 journal。

## 原 HTML 綁定

跨 TR 或版本沿用需要明確 reuse_results／alternate_build 授權，publication 記錄 source_tr、target_tr、observed_build、target_build、historical_reuse 與 authorization_refs。對外文字明示沿用及目標版未實測。

html_report.historical_result_binding 使用原結果檔絕對 path 與 sha256。驗證原結果同 run／來源 TR／實測版及唯一 bug、原始 HTML/input/review 契約；除 TR／publication 以外所有測試事實、原生證據與 execution 必須相同。禁止巢狀沿用。不重產原報告，不冒充目標版本實測。原檔缺失或重建補驗的限制不因此解除。

## 尚未發表的 journal

retarget_unpublished 事件需 revision、context、result_binding（result_file/outgoing_file）、observation。只允許同 run／實測版、縮小或相同選擇範圍，且既有操作全為已確認的保留附件；任何未知附件或已嘗試 comment／QR 均拒絕。保存 context_history、operation、attempt 與 history，核對新結果與授權後才切換目標。

## QR 自動留言

先由實際網站確認 Reason 是否自動發 eBug 留言。qr_auto 時不得另外貼留言或為取得 ID 先保存草稿。root qr_reason_mode: full_comment 只支援 publication.comment_route: qr_auto；project 將同一份完整 comment（含證據連結／版本限制）投影到 Reason。

先 prepare 四種操作中適用的 comment 與 qr_submit，再回讀所有實際欄位及結果列；未選範圍維持 NotYetVerified。獨立 bug-comment 控制不存在時如實記 absent、values={}，不可把 Reason 當另一個留言欄。

只有未保存且全數 qr_auto、無 qr_save 的新表單可用 form_ref 代替未知 QR ID。begin 必須落盤再按一次 Create。建立後 reconcile 必須提供實際生成 ID、完整 fields、saved/submitted、created_from_form、tr、creation_source_ref，與原表單及 TR 對應。已知 QR 一律維持同 ID。未確定結果先回查，不重送。

建立完成後逐筆核對唯一全文留言、原附件、實際取回檔與 TR 結果，執行 audit／completion。網站未暴露數字留言 ID 時可使用觀察到的唯一 bug／時間／使用者／活動組合作身分，明示不是後端 ID。

## 相容與驗證

所有新增欄位為 opt-in；既有原檔留存、v2/v3、known-QR 與離線重建流程保留。test_historical_publication_resume.py 使用合成資料驗證來源修改／hash／授權拒絕、完整 Reason、保留 journal 與新 QR 建立 lineage。完整測試 186 項通過；不包含新產品執行。
