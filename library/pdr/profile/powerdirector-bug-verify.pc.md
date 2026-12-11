# PowerDirector PC: bug verification

Product-specific settings relocated 2026-12-11. Shared version/evidence/publication gates still apply; this profile grants no additional testing or remote-write permission.

## Version identity and installation discovery

Use the running PowerDirector About view for the exact complete build. Confirm and report the target TR requirement and actual new build before new-version verification; version type (365/Essential) and SR differences are recorded rather than additional blockers. Keep old-version reproduction identities separate.

- 預設在 `C:\Program Files\CyberLink\PowerDirector` 及其子資料夾找原 bug 回報時的 build／SR；一併比對版本別。資料夾名稱或檔案版本只能當候選，啟動後需核對實際執行中的版本資訊，不得把已開啟的其他版本當成候選。

Use the actual PowerDirector product/project and the issue's feature/symptom when searching eBug, including historical or other-author matches. Never reuse a different running build merely because it is already open.

## QR environment examples

The following are examples retained from the imported instructions, not defaults. Fill only the current observed product/build/interface/OS values.

| Field | Guidance |
| --- | --- |
| Product Version | 寫產品、版本別、實測完整版號，例如「PowerDirector 365 25.0.1014.0」，作為整份 QR 的主要版本依據。 |
| Software Environment | 集中記錄已確認的 OS、PDR 介面語言及相關服務環境，例如「Windows 11 Pro 64-bit；PDR 英文介面；Stage」。有獨立欄位就使用它，只有缺少對應欄位時才補到 Details。 |
| OS Language | 填實際 OS 語言；不以 PDR 介面語言或 system locale 推定。沒有正確 OS 選項時不亂選，在環境文字或 Details 註明實際 OS 與選項缺漏。 |
