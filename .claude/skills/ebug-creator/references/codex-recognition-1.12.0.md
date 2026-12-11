# 1.12.0 Codex 實際 skill 辨識

2026-11-02：passed。本機已安裝的 Codex CLI 0.165.0-alpha.1.2，以 app-server stdio 的真實 skills/list 回應驗證；不是僅檢查檔案存在。

| 核對項目 | 結果／依據 |
| --- | --- |
| skill 名稱 | ebug-creator；skills/list 回傳 |
| 顯示名稱 | eBug 發單；interface.displayName |
| enabled／scope | true／repo |
| 同名匹配／錯誤 | 1／0 |
| 版本 | 1.12.0；實際回傳路徑的 SKILL.md、package.json、package-lock.json 一致，與輸入 ZIP bytes 相符 |
| 入口 | 獨立專案 .agents/skills/ebug-creator/SKILL.md |

實際完整載入路徑：`C:\Users\bill_kuo\AppData\Local\Temp\ebug-1120-codex-project-7juzmh9x\project\.agents\skills\ebug-creator\SKILL.md`。此為本次暫存安裝位置，不是接收端固定路徑。

## 方法與證據

新建主專案外的獨立測試專案，安裝 standalone-verified ZIP 至 .agents/skills；使用另一個全新 CODEX_HOME／HOME／USERPROFILE，不複製使用者設定、skills或任何憑證。僅繼承必要OS執行環境。啟動已安裝的官方 Codex app-server，依序 initialize、initialized、skills/list(cwds=[獨立專案], forceReload=true)，讀回實際metadata及path；結束本輪自行啟動的程序。沒有 thread/start、turn/start、account/login 或模型推理。

[原始辨識收據](../assets/codex-recognition-1.12.0/recognition-receipt.json) 保存該次skill回應、輸入ZIP SHA256、實際載入檔案hash、版本依據與限制；[初始化回應](../assets/codex-recognition-1.12.0/initialize-response.json)保留本機版本／平台觀察。完整RPC回應只留本次工作紀錄，不需把其他system skill內容放入交付包。

版本不是 skills/list 的原生欄位；必須由其回傳位置綁定內容。這驗證真實Codex registry辨識及metadata載入，不代表桌面selector畫面或模型已實際套用skill指令。官方依據：[app-server skills/list](https://learn.chatgpt.com/docs/app-server)、[local skill discovery](https://learn.chatgpt.com/docs/build-skills)。

## 文件修正與相容

分享／安裝指引新增已驗證的單包 .agents/skills 直接入口，以及真實清單回應與版本檔案綁定方法；保留已辨識 .codex 安裝及八個skill歷史配套流程。沒有強制重定位既有安裝、增加全域連結、覆寫使用者skills、改AGENTS或設定。主專案 skill 僅更新交付文件及附帶證據；格式、程式與既有紀錄保留。

[前次單包離線驗證](standalone-acceptance-1.12.0.md) 的380項回歸與首次安裝仍是其原次觀察，本輪不冒充重跑。新版ZIP另完成全部成員hash／CRC／包內連結核對，並從新版實際安裝位置再做forceReload辨識，最終收據保存在交付包旁的 final-recognition-verification.json，以免自我引用hash循環。

未讀token、修改遠端eBug、重跑PDR或commit主專案。保留原ZIP與所有歷史紀錄。既有桌面聊天不切換專案或刷新其skill目錄；本次確認的是同機Codex app-server的獨立專案辨識。
