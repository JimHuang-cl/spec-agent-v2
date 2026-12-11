# 1.11.1 私人驗收當次核對（最新 AGENTS）

2026-11-02，Asia/Taipei。

重新讀取 AGENTS.md Visual acceptance 區段（81–90行）。它明確要求拒絕依 protocol/content/operation 區分，不把 file: 載入前拒絕當內容封鎖或永久HTTPS禁用；也保留工具原訊息的同一操作反繞過限制。這次沒有觀察到新的browser／Sites policy拒絕，不能把自訂離線pending收據冒稱新工具拒絕。原歷史同一範圍尚無明確後續工具政策放行，故不進行重新託管以完成被擋操作。

Sites 當次只做 get_site 讀回：appgprj_6ae7e992ac108191adf68eb814c2a77b，owner、custom、使用者1、群組0、live URL=null、版本0。工具可用、metadata讀取成功，並非工具不可用。沒有重新建立Site。

安全本機準備：網站專用dist已產生44件檔案，Quick Guide bytes與skill原檔相同；新增3個可讀規則HTML及入口。離線核對全部HTML共54件本地參照存在且限於dist。source-preparation-receipt.json保存每件bytes/SHA256、整體digest、AGENTS hash及規則來源hash。這是本機來源準備，不是部署、權限實測或視覺驗收；沒有viewport、截圖、溢出數值。

使用者已允許網站專用倉庫commit/push及標準工具記憶體短期憑證，不重問、不再列為缺口。尚未呼叫憑證／source helper、未push或部署，未讀取eBug token、未輸出／落盤任何token、未commit主專案、未修改遠端eBug或重跑PDR。

桌面1440×900、手機390×844／360×800均pending。具體缺口是原same-operation反繞過範圍的適用性未有新工具政策確認；不是內容永久封鎖，不是所有私人HTTPS被禁止，也不是網站／憑證授權不足。保留歷史紀錄；本次沒有修改AGENTS或放寬政策來自我放行。
