# 2026-11-02 policy 範圍更正

## 原始訊息證實與未證實的事項

2026-10-30 internal browser 回覆「The requested URL protocol is not allowed. Allowed protocols: http:, https:」。拒絕發生於 Quick Guide file: URL 載入前。**可確認：file: 協定被拒；不能確認：文件內容被封鎖。**

原始訊息另明確禁止為完成同一被擋操作而採 workaround／indirect execution／alternate surface。這項限制也保留，不能只引用允許 HTTPS 而略過它。先前直接將每個 priorBlockedOperation=true 視為無限期內容／所有後續版本封鎖，屬於範圍過廣；現在改為 prior-denial-scope-review-pending，可依明確工具政策證據判斷當次是否是無關且允許的操作。

歷史 browser-attempt.json、1.10.1／1.11.0 acceptance pending 紀錄及 release ZIP 不刪改。本文件是更正，不把先前未執行篡改成已驗收。

## 判定修正

private-visual 的當次 policyDenied 仍直接 pending；歷史拒絕則讀 priorDenialReview 的 scope、applicability、tool-policy authority、operation 與 sourceRefs。確認為無關且工具明確允許的操作，才可放行該歷史 gate；same-operation／unclear／缺資料保持 pending。協定名稱、人類重申任務、改版本或 agent 自填欄位，都不是工具允許的證據。離線工具不能認證來源真實性。

## 本次私人網站可行性調查

僅查閱 Sites skill 與工具能力說明，沒有建立網站／呼叫來源憑證工具／讀取 token。Sites 有 owner-private 發布途徑；但標準來源 helper 明定 owns Git preparation, ordered commands, commit/push, and packaging，而本次使用者禁止 commit。新站 create_site 還會回傳來源 credential，本次未取得。未發現能在目前限制內、且明確不構成原被擋操作 workaround 的已確認完整部署與驗收途徑，因此沒有進行私人發布或 browser load。

此處區分兩個缺口：原 browser policy 的同一操作適用性仍需明確允許證據；已知 Sites 標準來源流程與本次 no-commit 邊界不相容。這不是內容永久封鎖，也不是宣稱所有私人託管服務都不支援。user-approved private publication 的意圖已確認，不要求重複授權同一範圍。

Quick Guide／新增規則的桌面及手機驗收仍 pending；沒有新 screenshot、viewport 或存取控制觀察，也不推測修正 CSS。後續只有取得允許且符合 no-token/no-commit 的實際途徑，才繼續。


## 後續授權更新：Sites 專用倉庫 commit/push

使用者已明確允許 Sites 專用網站來源倉庫必要的 commit/push，仍禁止 commit 主專案與讀取 token。故前段「no-commit 與 Sites 標準流程衝突」只屬當時歷史狀態，**不再是目前阻擋原因**，不要求重複核准。

本次另核對工具 schema：Sites 有後端 owner-private 發布；work_proxy 模式不回傳 token，但 create_site／credential 回應也可能是 token 模式，實際模式未取得。沒有呼叫建立／憑證／部署工具，未讀取 token，也未做任何倉庫 commit/push。

尚未能確認：在原工具明確禁止為完成同一被擋操作而採 workaround 的條件下，將本次 Quick Guide 驗收重新託管為私人 HTTPS 是否允許。原拒絕的直接原因仍正確標為 file: 協定；未當作內容永久封鎖。私人 HTTPS provider 支援與 browser 操作權限是兩個不同觀察，不能用前者替代後者。沒有因此切換工具、部署或再次載入頁面；目前 pending-browser-route-authority。


## Sites 當次回應核對

本次已在不存取token欄位下建立未發布站並讀回metadata。實際auth_mode=http_extra_header，非work_proxy；先前「尚未取得實際mode」的狀態現已解決為具體source-auth缺口。站為owner/custom、帳號1、groups0，live URL為null、版本0。沒有push、部署或browser動作。詳見 [安全核對紀錄](sites-live-auth-1.11.1.md)；原歷史結論保留。


## 記憶體內 Sites 憑證與倉庫授權已更新

使用者已允許 Sites 標準工具在記憶體中使用網站專用短期憑證，僅限網站來源倉庫 commit/push，禁止輸出或落盤 token、讀取 eBug token、commit 主專案。故前段 http_extra_header 與 no-token 的衝突屬歷史狀態，**不再是目前授權缺口**。沒有要求重複核准，也沒有取得多餘憑證。

讀回既有 site appgprj_6ae7e992ac108191adf68eb814c2a77b：owner、custom、使用者1、群組0、live URL null、版本0；沒有重建站。當次離線 admission 仍 scope-review-pending，原因只剩原工具的同一被擋操作反繞過限制尚未有明確後續工具政策放行，並非內容永久封鎖或私人HTTPS一概不可用。不能以 source push／private deployment 先完成被禁止的重新託管，再嘗試browser來迴避它。

本次未呼叫credential工具、未讀取／輸出／落盤token、未commit/push任何倉庫、未部署或操作browser，視覺驗收pending。安全收據：sites-memory-credential-authority-update.json；admission：after-sites-credential-grant-admission.json。
