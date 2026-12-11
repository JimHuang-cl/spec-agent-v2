# 1.31.0：原檔留存與事後重建離線檢查

輸入專案的原測試副本遺失時，可在已授權的離線整理範圍使用 `check-offline`。它是明示的新入口，不取代原 `check`，不自動啟用於報告產生、發布、audit 或 completion。既有 result、execution、語意審核、HTML contract、草稿與失敗收據原樣保留。只新增帶限制的離線收據。

## 適用條件

- 原結果已是 publication-v3／semantic-v1；不遷移 legacy/v2。
- 只補輸入專案 old/new 的內容留存。來源檔必須仍存在；不重建截圖、影片、UIA、動作記錄、輸出檔或測試結果。
- 遺失前的材料紀錄已綁在本次 bug 的 `execution.materials_review_refs` 與原生資產中，具有當時 source/old/new 的路徑、hash、各自不同的整數 inode、nlink=1 與實際審閱時間。不能事後生成一份歷史紀錄代替缺少的觀察。不同磁碟的 inode 單獨不足以證明身分；仍須實際審核角色、路徑、原始建立紀錄及來源。
- 留存來源與歷史各副本 SHA-256 相同，只支持相同位元內容；不證明環境、開啟狀態或產品行為。
- 缺失原路徑仍不存在；若原檔出現，先核對其來源，不能繼續宣稱遺失而混用兩條流程。
- 在獨立保存目錄以新檔建立，檔名含 `POSTHOC-RECONSTRUCTED`。不回填原路徑、不硬連結、不偽造舊時間戳。記新身分、實際重建時間與遺失事實。保留原材料紀錄與前次失敗結果。

## 指令與收據

建立 `pdr-offline-check-v1` 設定（以下是結構範本，不是真實證據；實際使用絕對路徑與當前檔案hash）：

```json
{
  "schema": "pdr-offline-check-v1",
  "result": {"path": "C:/run/驗證結果.json", "sha256": "RESULT_SHA256"},
  "outgoing": {"path": "C:/run/對外內容-r1.json", "sha256": "OUTGOING_SHA256"},
  "reconstructions": [
    {"path": "C:/run/posthoc/manifest.json", "sha256": "MANIFEST_SHA256"}
  ]
}
```

```text
python -X utf8 -B scripts/verification_result.py check-offline offline-config.json NEW-offline-receipt.json
```

省略輸出路徑則只印 stdout；輸出採排他建立，不覆蓋歷史收據。`reconstructions: []` 可正式檢查全部原檔留存。失敗退出非零，不將部分通過當作完整收據。

`pdr-offline-check-receipt-v1` 分別回報：

| 欄位／值 | 意義 |
|---|---|
| `status=passed_original_retained` | 此次離線檢查使用留存原檔 |
| `status=passed_with_reconstruction` | 全部離線檢查通過，其中有明示事後重建的輸入副本 |
| `material_rows[].original_retention=retained/missing` | 原測試檔目前是否留存，遺失不因重建改為留存 |
| `offline_material_status=original_retained/posthoc_reconstructed/not_applicable` | 該角色的實際檢查方式 |
| `canonical_original_retention_check` | 對未變更正式結果執行原 `check` 的真實結果；仍可 blocked |
| `offline_check.status=consistent` | 相同正式結果的結構、原生審核、執行前提、HTML及草稿投影檢查一致；另檢查 display receipt |
| `publication_lifecycle_certified=false` | 不認證遠端發布生命週期，也不授予任何發布／重測權限 |

每個 reconstructed row 帶原路徑、歷史身分、新路徑、新身分及 manifest hash。正式結果與報告事實hash不被替換；只有 execution 的檔案解析在這個離線呼叫中採明示對照，不能繞過其他證據或結果檢查。

## Reconstruction manifest v1

`schema=pdr-posthoc-material-reconstruction-v1`，必要欄位如下：

| 欄位 | 要求 |
|---|---|
| `mode` | `posthoc-reconstruction` |
| `run_id, bug, build` | 與原結果一致 |
| `originals_recovered, product_retested, remote_publication_authorized` | 均為 `false` |
| `result_binding` | 原正式結果的絕對 path／sha256，不是改寫後的結果 |
| `historical_materials` | 遺失前已審資產的 path／sha256／reviewed_at |
| `source` | 留存來源的 path／sha256／bytes |
| `first_missing_observation, created_at` | 含時區；歷史審閱早於缺失觀察、缺失早於重建 |
| `copies` | 非空陣列，每筆 role 只能是實際缺失的 old/new，不得重複 |
| copy 的欄位 | `role, original_path, original_status=missing-not-recovered, path, sha256, bytes, current_ino, current_nlink=1, created_at` |
| `limitations` | 非空文字陣列，明列原副本仍遺失、內容相同不代表重新實測及無發布授權 |

historical materials 格式沿用既有 `{bug, reviewed_at, identities:[{role,path,sha256,ino,nlink}]}`，只接受適用的完整 source/old/new 角色。工具會檢查歷史與正式 execution 的路徑/hash一致、既有資產綁定、時序、現在的內容/身分/連結數及獨立性，並在結束前重查輸入。JSON宣告與hash不能證明觀察或授權是真的；執行者仍須核對來源與使用者原話，不將 manifest 當授權票據。

## 相容與測試

這是新增入口與收據格式，舊 result/HTML 不需遷移、重生或重採集。原 `check/project`、發布預備／begin／audit／completion 不讀離線設定，仍執行原檔留存規則。正式發布若仍缺原檔，保持原有 blocker；不能把離線收據包成發布授權。產品 PASS/FAIL/INCOMPLETE、次數、配額及未測分支不變。

`test_offline_reconstruction.py` 使用可攜合成資料，涵蓋原檔留存、明示重建、CLI排他輸出、投影篡改、錯誤run/build/bug、歷史/來源/manifest/result hash變更、時序、遺失與獨立性、硬連結、重複角色及其他原生證據缺失。執行完整既有套件，不能只跑新測試：

```text
python -X utf8 -B -m unittest discover -s scripts -p "test_*.py"
```
