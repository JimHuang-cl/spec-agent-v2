# 1.11.1 Sites 當次 auth_mode 核對

日期：2026-11-02，Asia/Taipei。

## 當次工具結果

- 建立1個新Site：appgprj_6ae7e992ac108191adf68eb814c2a77b。project_id 已原樣寫入網站專用 `.openai/hosting.json`，未重複建立。
- 只從 structured response 選取 id、auth_mode、狀態／URL 等非敏感欄位。實際 auth_mode=**http_extra_header**，不是 work_proxy。沒有存取、印出或保存 token 欄位；沒有呼叫 create_source_repository_write_credential 或嘗試反覆換模式。
- get_site 安全欄位讀回：current_user_role=owner、access_mode=custom、allowlist帳號1個、allowed_users 1個、groups／workspace groups／tenant groups均0。未讀取credential或bypass token欄位。
- current_live_url=null，latest_version_number=0：僅建立未發布的私人站殼，沒有來源push或網站版本／部署。expected_url只是預計origin，不當成已上線URL或browser授權。

## 具體缺口

本次帳號／工具回應未提供tokenless work_proxy。依現有auth_mode完成Git push需使用token型驗證，而使用者禁止讀取token，因此在此停止；沒有讀取token、修改header或設定credentials作為替代。網站專用倉庫commit/push雖已授權，因驗證方式缺口尚未執行。主專案沒有commit。

這是當次Sites source-auth缺口，**不是宣稱file:拒絕是內容永久封鎖，也不是聲稱Sites建立被policy拒絕**。本次Sites建立／metadata讀取均成功；但尚無live private HTTPS可供browser檢查，故未作任何瀏覽器操作，也不宣稱HTTPS驗收已允許或成功。

桌面1440×900、手機390×844與360×800，Quick Guide／新增規則均pending；未套用viewport、無截圖、無溢出觀察，不猜測CSS問題。

後續應重用此project_id，不能重新建立同一網站以猜測mode；只有在實際環境提供合規tokenless source access、確認私有部署與允許的browser途徑後再續行。未發現工具參數可強制work_proxy。本次未弱化存取控制、未繞過policy、未修改遠端eBug、未重跑PDR。

收據：網站資料夾內 registration-safe-receipt.json、access-safe-receipt.json；完整安全結論 sites-live-auth-verification.json。
