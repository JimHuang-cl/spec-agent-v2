# 1.12.0 獨立專案離線 skill 呼叫

2026-11-02：草稿與審核準備完成，發單保持 hold。此次由目前 Codex turn 明確讀取獨立測試專案的 SKILL.md 及所需參考文件，依 ebug-creator prepare/review 規則整理合成資料並執行包內工具；不是僅 skills/list、模組匯入或原範例產頁。未另啟需要登入憑證的模型 turn，亦不把本輪描述為獨立模型端到端測試。

實際載入路徑：`C:\Users\bill_kuo\AppData\Local\Temp\ebug-1120-invocation-d85wgjri\project\.agents\skills\ebug-creator\SKILL.md`。SKILL／package／lock 均為1.12.0。從當時交付ZIP安裝到主專案外的獨立 .agents/skills，既有安裝不變；runtime只使用該副本本地鎖定依賴。程式修正同步至獨立副本，最終交付另綁定程式hash並再次執行離線命令。

## 本次輸出與讀回

- [精簡 Description](../assets/offline-invocation-1.12.0/project/output/Description.txt)：中文實際／預期，英文操作及雙語結果，明列未量測/build未確認，沒有捏造N/M。
- [草稿JSON](../assets/offline-invocation-1.12.0/project/output/batch-r2.json)／[批次審核HTML](../assets/offline-invocation-1.12.0/project/output/review-r2.html)：receipts-v1、exclusive-v1、qa-v3、英文規則、附件用途標籤與Source ZIP；Spec來源僅[AIAgent]。
- Evidence HTML完整內含合成1px圖片及For AI MD；重新解碼MD與原檔bytes一致。此圖是教學模板，不是產品觀察或新視覺驗收。
- Source ZIP容器／成員核對空gaps；batch check-review核對實際審核頁與sidecar成功。輸出HTML與同名.assets已一起帶入包內。
- batch check預期exit2：缺真實Severity映射、build／重播、查重、Linked Bugs與適用診斷。這些是真實未執行的門檻，不能把合成placeholder當作已通過。

[執行收據與hash](../assets/offline-invocation-1.12.0/invocation-receipt.json) 保留實際路徑、命令、缺口、測試與失敗歷史。包內原始草稿的絕對originalPath只是當次來源provenance，供閱讀的自包含HTML不依賴它；若接收者要重新驗證草稿，須依目前位置重綁原始來源並重建，不可直接拿歷史receipt發單。

## 發現與修正

1. concise-zh-v1原本強制N/M與已知build，阻擋誠實的未測草稿。允許明確未量測及build未知的短條列；仍拒絕同項未測卻列N/M及不完整Scope，legacy concise-v1不變。
2. human-delivery原本要求Linked Bugs查詢完成才能生成。只在草稿產生時允許reason明確、空items的unknown狀態；完整驗收與發單門檻預設仍嚴格，metadata原樣保留。
3. Quick Guide安裝提示仍是八技能配套。同步成單包指令，歷史八技能文件保留；回歸驗證與安裝文件一致。

獨立副本完整381/381合成回歸及根專案tsc通過。新樣例 human-delivery-unmeasured.sample.json可重現未測草稿。測試新增覆蓋未測、矛盾次數、不完整Scope與unknown Linked Bugs仍被發單檢查阻擋。

## 界線

本次Quick Guide安裝提示已變更，**該新增文字的私人網站桌面／手機視覺驗收pending**。1.12.0早先6案／61條匿名路徑仍僅證明當時hash版本，不冒充本輪新版已驗收；未發布Site或操作瀏覽器。

保留歷史ZIP、前次辨識與單包驗證、原先視覺收據、失敗及revision1；不改AGENTS。未讀token、修改遠端eBug、重跑PDR、commit主專案或覆寫既有安裝。
