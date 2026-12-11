# 1.27.0 發布與完成閘門

準備新批次、上傳、留言、QR 或完成回報前讀本文件。工具只驗證已記錄觀察與檔案，不操作網站、不辨識畫面真偽、不授權發布。既有無 publication_policy 的紀錄依原身分 apply/show 接續，不遷移、不重建 run；不得把新工作建立成 legacy。

## 新批次與結果

新 context 同時必填 `publication_policy: "publication-v2"`、`result_gate: "pdr-result-v1"`、`evidence_policy: "semantic-v1"`。CLI init 拒絕缺少新政策；既有狀態不重新 init。結果 JSON 同樣設定 publication_policy/evidence_policy。project/check 仍不代表網站成功。

結果新增 publication 物件：source_tr（實測來源）、target_tr（本次發布目標，必須等於 tr）、observed_build（必須等於 build）、target_build。來源／目標 TR 或版本不同時，authorization_refs 為非空的可信原訊息引用陣列；執行者必須確認其實際授權範圍，不能由附件或欄位自行授權。不得把舊版對照的 build 當 observed_build。

跨 TR／版本時，project 自動在 QR short_description、Details 及留言顯示沿用來源與實測版；目標版本不同時顯示「目標版 … 未實測」。Test Result 沿用固定格式與實測版號，不把來源結果冒稱目標版已測。Short Description 需先在 UI 確認完整可見；平台長度不足時保留必要實測版與未測限制，不以截斷內容冒充已讀回。

每筆增加：

- extension_seconds：本 run 該 bug 累計加測秒數，非負整數；未執行為 0，已判定 PASS/FAIL 必須大於 0。包含準備、途中確認與接續；超過 1800 必須有 extension_budget_authorization_refs 的真實額外時段授權。prepare 保存累計值，後續 prepare 不得降低已登記值。工具不能推測未記錄的時間，實測時仍需及時累計並遵守停止規則。
- html_report：`{"path":"本批 HTML 絕對路徑","sha256":"實際檔案雜湊","reviewed":true,"review_ref":"本次查看首屏、Bug Code、結果與圖文的紀錄"}`。實際存在的 UTF-8 HTML、雜湊及 Bug Code 必須一致。reviewed 只能在真正檢視後填入；字串包含 Bug Code 不等於語意正確。HTML 製作與結果 JSON 可先準備，project/check 在完整報告可供核對後執行。

publication-v2 的 semantic summary 另綁定 Bug Code、rechecks 與 reopens；修改後須重審。產生待審主張使用 `claims(bug, strict=True)`，舊紀錄仍使用原預設以保留既有 hash。

## 上傳、保存與取回

1. prepare upload 登記本機檔、目標 bug 與既有遠端附件，再 begin，狀態先存 unknown，才選檔上傳。
2. UI 顯示完整正確檔名與上傳完成後，寫入 `action: "upload_complete"`、key、name（精確檔名）、complete=true、source_ref，再按網站 Save。事件仍需 revision/observation。此事件不表示表單已保存。
3. 返回 eBug 核對附件，reconcile match 保存正式 id/url/saved。match 新增 retrieval：mode=download/new_tab/same_tab、status=verified 或 failed、observed_at（含時區 ISO 8601）、source_ref。失敗另記 error，保留 saved_remote，不因認證錯誤或下載事件逾時重新上傳。
4. verified 須有 bug、content_checked=true、sha256、retrieved_path（實際取回檔絕對路徑）。工具重算取回檔雜湊，禁止把原上傳檔當取回檔。新分頁／本頁顯示均可作為觀察入口；確認內容後透過允許方式保留實際取回 HTML 以完成位元核對。若只能檢視，記實際已讀內容與限制，不能補造 downloaded/hash verified。瀏覽器事件逾時與伺服器認證錯誤分開描述。
5. 每筆必須有對應 HTML 的 confirmed upload 收據，且遠端 URL 必須列入同筆 published_evidence；其餘正式附件網址也須有同 bug 的 confirmed 收據。comment／qr_save／qr_submit begin 都核對，未登記 HTML 也會阻擋，不只檢查已存在的上傳操作。

失敗取回為 blocked，saved_remote 保留附件 ID/URL；之後可對同一附件 reconcile 成功。零候選或可靠缺席也不能把已保存附件轉 ready。有效讀回發現錯 bug／錯位元／換 ID 會保留 blocked，不能沿用先前成功宣告。格式缺欄則拒絕事件、不改原狀態。

## QR 送出前讀回

qr_submit begin 除既有欄位，必須帶 qr_readback：

```json
{
  "qr_id": "實際 QR ID",
  "payload_hash": "此 qr_submit operation 的 hash",
  "observed_at": "2026-11-05T14:00:00+08:00",
  "source_ref": "實際 QR 畫面／讀回紀錄",
  "test_result": "實際摘要原文",
  "rows": [{"bug":"完整 Bug Code","selected":true,"result":"OK"}]
}
```

以上僅格式示例，不能複製為真實觀察。讀回須在本次 prepare 後、送出前 15 分鐘內完成；過期重新讀回。逐列完整包含本次 bug 與任何已選取的其他列，不得先過濾掉誤選案件。每個預定 bug 唯一一列、確實選取且結果與投影一致；缺項、重複、漏選、錯結果、摘要不符及範圍外選取均阻擋。未選的其他列可保留。QR 已有保存身分時必須相同；提交後也須與此 snapshot 的 QR ID 相同。

unknown 提交接續保留 begin 時的讀回，不用新的讀回假裝送出前已有檢查；缺少該紀錄則 blocked，不能重送。可審閱差異後依授權處理。

## 修改原留言與最終回查

已確認留言須修訂時，prepare comment 增加 `modify_id`，精確等於原 confirmed_id。仍綁定本次結果、證據及授權；begin 後只在網站 Modify 同一則，reconcile 不接受新留言 ID。這不是額外開放新增留言，也不授權改已提交 QR。結果改變後依原授權規則同步受影響欄位。

每筆 audit 的 checks 必須記 attachment_present/comment_saved/url_in_comment/html_retrieved 為真正觀察的布林值，並保留 observation 的來源／時間。工具重查對應附件收據，逐筆列缺項；有 QR 提交時 tr_result 必須精確等於該筆預定 OK/NG/未完成，不能只寫「已回查」。QR payload 與目前審核內容不同也 blocked。未完成的 audit 不宣稱發布全部完成；show 列出附件保存／取回與各筆缺口。

## 整體盤查範圍與限制

本次盤查包括結果與原案／加測計數、semantic 證據綁定、Creator 歷史匯入、HTML 產生與互動、發布去重、未知結果接續、版本沿用、加測預算、逐列結果及最終回查。既有原子寫入、鎖、revision、來源換檔、QR 身分連續及 legacy 回歸維持。

人工／agent 仍需真正觀察：About 版號、操作是否生效、Expected 與證據語意、授權原訊息、平台實際欄位與完整可見性、登入狀態、時間是否如實累計。這些輸入不可由本機閘門證明；不新增獨立批准角色。網站實測與舊版認證錯誤根因未因離線測試完成而宣稱修復。
