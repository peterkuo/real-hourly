# real-hourly 接手紀錄

## 專案定位與目前版本

- **產品名稱**：`real-hourly`（真實時薪試算表 — 實得時薪與目標薪資反推／Real Hourly — True Effective Wage & Target Pay Solver）
- **產品分類**：全球通用類試算表工具池（`GLOBAL-CALC-POOL.md` P0 首波試點，18 語系完整支援、幣別中立顯示、零假在地化稅法硬編）
- **預覽／出廠版號**：`v001`（`Beta`）
- **獨立評審團 2.1 與 Codex 對抗式審查紀錄**：
  - **評審團 2.1 體質分**：**`92 / 100`**（`R105` / `R110` / `R099` / `R053` 全綠）。
  - **Codex 對抗式複審修繕閉環**：已修妥 `P1-01`（修正 `fmtMoney` 取整後有號判定並在非整元時保留 2 位小數，確保 `annualTrueNet = -0.50` 正確顯示 `−$0.50` 而非正號 `$1`，並加入 `tools/verify.mjs` 永久反例）、`P2-01`（零名目時薪時分享摘要百分比顯示 `—`）與 `P2-02`（負時薪比較條按實際虧損幅度動態縮放）。
- **發布狀態**：已完成評審團 2.1（`92/100`）與 Codex 獨立稽核（`0 P0 / 0 P1`）及本機 `git commit`，統一交常駐「**GH 發布員**」單線建倉、啟用 GitHub Pages 與投遞 `directory-queue`（依 `R162`／`R181` 開發端不執行 `gh repo create`）。
- **公開清單 1 行介紹草稿**：扣除稅負、往返通勤、無薪加班與工作相關開支後的真實有效時薪試算表，內建目標真實時薪精確反推最低稅前薪資（月／年／週薪）。

## 施工前查核與適用條件

- [測試範圍與裝置矩陣](../tools/test-profile.json) 為唯一設定（`status: "confirmed"`，`checkedVersion: "v001"`）。主要支援手機直向 `390×844`、橫向 `844×390` 與桌機雙欄一屏 `1280×800`，另支援單欄乾淨 A4 列印（`794×1123` `@media print`）與單檔離線 `offline.html`（`file://`）。
- **R254／`calculator-kit` 單一真源架構**：100% 數學公式、捨入規則與 168.0 小時物理週上限防護由 `tools/calculator-kit/descriptor.json` 編譯產出 `calc-kit.js`＋`calc-descriptor.js` 驅動，`calc.js` 與 `app.js` 僅作薄層轉接與 `mountCalculatorWorkbench` 宣告式掛載。
- **8 組獨立手算 Oracles 與 7 項 R230 自動回歸探針**：涵蓋預設混合辦公（`$28.13` 名目 → `$16.83` 真實時薪、反推 `$25/hr` 需 `$6,459/mo`）、零摩擦遠距基準恆等、高通勤高開支自由業／零工、工作開支大於稅後薪資之負淨值邊界、精確 `.005` 半分錢 `HALF_UP` 捨入邊界、反推目標薪資回代零誤差（`6458 → $24.99` vs `6459 → $25.00`）、週／月／年薪換算與無中間截斷工時一致性、一週 168.0 小時物理上限與 168.1 小時同步撤回。

## 硬防線與多視窗實測紀錄（`v001`）

- `regional-calc.mjs --upgrade real-hourly`：通過（JSON Schema、DAG 拓撲深度 19 ≤ 32、能力覆蓋零缺口）
- `verify-calc-app.mjs real-hourly --smoke`：
  - `node --test tools/verify.mjs`：全綠（含 18 語系、離線單檔白名單、SW 快取、孤兒控件與領域數學／反推最優性／逗號小數點／168h 撤回／`#s=` 雜湊防竄改單元測試）
  - `batch-regression.mjs real-hourly`：`passed: true`（`amount`、`fields`×3、`boundaries`×2、`inverses`×1 共 7 組 R230 探針全過）
  - `check-browser-policy.mjs`：通過
  - `stability-lint.mjs real-hourly --strict --print-report`：`0 error(s), 0 warn(s)`
  - `stability-smoke.mjs real-hourly`：`8/8` 混沌煙霧全過（零 console error、零水平溢位、零遮擋、下載隔離 `R115`）
- **雙端＋列印＋離線 Chrome CDP 實拍檢視**：
  - 桌機 `1280×800`：左參數控制、右即時戰報與反推器雙欄一屏收盡
  - 手機 `390×844`：單行頂列 ≤ 56px（`#language` 收進「？」頂端），首屏即見真實有效時薪、三段對比條與反推結果
  - A4 列印 `794×1123` `@media print`：自動隱藏頂部動作鈕、分享／匯出列與步進 `±` 鈕，`.stepper` 展開直出乾淨報表
  - 離線單檔 `file://.../offline.html`：零外部請求、完整互動可用

## GitHub 公開目錄與隱私保護

- `tools/directory-names.json` 已填妥完整 18 語系當地名稱並通過 `validateDirectoryNames` 字元集核驗。
- 分享採 **Default-Deny 預設零外洩**（`#shareIncludeScenarioBtn` 預設 `aria-pressed="false"` 僅分享工具簡介與乾淨網址；使用者主動勾選同意後才附帶試算摘要與 `#s=` 情境參數）。
- 正式站瀏覽統計沿用 `site.js` 內建 GoatCounter 單次匿名路徑計數（限定 `https://peterkuo.github.io/real-hourly/`，私人參數、`#s=` hash、本機預覽與 `offline.html` 均完全隔離不計數）。
