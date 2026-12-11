# 1.17.60 效率與相容性驗證（2026-11-16）

本版縮小階段載入與工具回傳文字，沒有移除 gate、改寫歷史批准或變更錄影政策。按需查閱本紀錄，不作為一般發單前提。

| 靜態文字情境 | 1.17.59 | 1.17.60 | 減少 |
|---|---:|---:|---:|
| SKILL 入口 | 4,298 | 1,322 | 69.24% |
| 入口＋安裝主線 | 7,656 | 2,355 | 69.24% |
| 新 QA 核心參考組合 | 33,317 | 32,532 | 2.36% |
| 續作參考組合 | 11,249 | 9,234 | 17.91% |
| RD 轉單參考組合 | 10,974 | 8,535 | 22.23% |
| 100 筆合成案件 check stdout | 21,454 | 235（summary） | 98.90% |

使用本地 tiktoken o200k_base 對 UTF-8 原文計數；不是實際聊天、帳單、推理或圖片 Token。參考組合是可比較的靜態讀取情境，並非模型實際載入 trace。QA 比較保留先前核心文件，再加本版 draft procedure；PDR／Figma 等條件證據另計。新安裝主線不再要求載入 Quick Guide 原始 HTML，指南仍可用瀏覽器讀取。

Node v22.14.0，以完全相同的絕對輸入路徑與鎖定依賴交替跑新舊版本八輪，排除前兩輪，各取六輪暖快取中位數：

| CLI | 舊版 ms | 新版 ms |
|---|---:|---:|
| 小範例 check | 636.26 | 653.86 |
| 小範例 review | 604.67 | 638.16 |
| 100 筆 full check | 632.15 | 597.59 |
| 100 筆 summary check | — | 675.95 |

耗時包含程序啟動，不含模型、瀏覽器、產品或網路。各輪範圍重疊且噪音明顯，未證明 CLI 顯著提速；summary 多做完整報告存檔與讀回。這次效益主要是減少不相關載入與大批次工具回傳文字，不宣稱整體任務提速百分比。

相同輸入的 review HTML、legacy check stdout、100 筆 full report（包含 summary 保存版）逐 byte 相同。所有原入口操作規則保留於 procedure／runtime reference，current admission 在新 QA review 前必讀；RD HTML review 仍可選，舊批准／uncertain create／已存在 BugCode／completion 相容路徑維持。

原始來源回歸：Creator 523 項覆蓋（517 主回歸通過，6 項 Verifier 配對另行補跑通過），guard 12 通過；0 失敗。repo TypeScript 編譯與 skill validator 通過。發行 ZIP 仍須用 package-share.py 執行 import／manifest／逐檔 bytes/hash 驗證；安裝 smoke 與實際交付包驗收另記錄，不能由來源通過推論所有環境皆通過。

未改變 schema、replay、Severity、diagnostics、source byte／hash、提交前重新檢查、核准範圍、遠端 readback 或 guard。未採用跨執行持久 hash cache、未替換 tsx、未移除歷史資產。大型附件 streaming／peak RSS 改造沒有本次實測支持，留待實際瓶頸出現再評估。
