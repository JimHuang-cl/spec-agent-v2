# 1.11.1 policy scope correction — 2026-11-02

原拒絕明確針對 file: URL 協定，發生於頁面載入前；沒有內容被封鎖的證據。原訊息的同一被擋操作反繞過限制仍適用，不能只憑 HTTPS 是允許協定就宣稱重新託管已允許。

已把永久式 prior boolean 判定改成逐次、來源綁定的 priorDenialReview（protocol/content/operation/unknown 與 applicability）；無關且工具政策明確允許的當次操作不自動繼承歷史拒絕。當次拒絕仍直接 pending，same-operation／unclear／缺證據維持 scope-review-pending。歷史紀錄／封包原樣保留，更正追加。

已同步 AGENTS.md、SKILL、Quick Guide、private-visual 與新增 scope correction 文件。360/360完整回歸及 npx tsc --noEmit --pretty false 通過，新增2項scope測試。corrected-admission-result.json為本次實際輸出：scope-review-pending，不是內容封鎖，也不是新 browser policy rejection。

僅查閱 Sites SKILL.md及工具說明。確認 owner-private 功能存在，但其標準source helper owns Git preparation, ordered commands, commit/push, and packaging；與本次 no-commit 邊界不相容。沒有呼叫create_site、憑證或部署工具，沒有取得／讀取token；沒有啟動瀏覽器、PDR或修改遠端eBug。

Quick Guide與新增規則的桌面／手機視覺驗收仍pending。實際許可範圍與符合no-token/no-commit的部署途徑尚未確認；未發布、未截圖、未捏造viewport結果。未宣稱所有私人託管都不支援。
