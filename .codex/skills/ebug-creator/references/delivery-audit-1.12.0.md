# 1.12.0 交付一致性核對 — 2026-11-02

原視覺驗收版 ZIP 的401個成員與核對前 skill 完全一致；CRC通過。發現收據只在作者本機、報告使用絕對連結及分享文件仍僅描述Chrome歷史經驗，已補齊。

- 加入原次部署／權限、匿名61路徑、來源manifest、六案驗收及DOM／互動／截圖、安全工具觀察與測試結果的byte-preserved副本；改用包內相對連結。
- 加入最新AGENTS.md的私人網站與互斥來源標籤兩節原文快照及完整來源檔hash；不覆寫接收端AGENTS或授予新權限。
- 開發階段pending描述保留並加階段說明；sharing、SKILL、CHANGELOG同步目前已完成驗收狀態。
- Quick Guide、Sites流程MD/HTML及原截圖hash未變；不將新交付文件冒稱已部署。原次六案／61路徑結果不是本輪重跑。
- 本輪45/45相關測試及root TypeScript檢查通過；包內報告相對連結、6案截圖與來源引用皆可解析。新ZIP另以CRC與每個成員SHA256對照本機來源驗證，外部package-verification.json保存結果，避免自我雜湊循環。

私人HTTPS先發布、internal browser優先、只在觀察到登入／必要功能不支援時用已授權Chrome、當次policy拒絕維持pending、歷史file拒絕不擴大成HTTPS永久阻擋，以及Site短期憑證僅記憶體／hidden stdin、獨立網站倉庫commit/push等規則，與最新AGENTS一致。規格測試只[AIAgent]、AI探索只[AIFound]，不並掛。

保留原ZIP、歷史紀錄及既有格式；本輪未讀任何token、無遠端eBug／PDR／瀏覽器／部署操作，未commit主專案。僅離線交付補齊，維持1.12.0版本。
