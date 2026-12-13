# PROJECT_NOTES.md — 專案筆記

## 已完成事項
- 完整複製「1151212-聰賢-AI精準修圖實戰指南」與「20261212_Nano Banana 3」共 120 份檔案至 `materials/`（約 487.75 MB）。
- 解析 Excel 風格表（114 筆）、Word 筆記與提示詞、NotebookLM 逐字稿，生成 `data/course_data.json`。
- 建置教學網站 `index.html`、`styles.css`、`app.js`，實作 SHA-256 門禁驗證、6 大模組分頁、63 頁投影片瀏覽器、風格篩選、燈箱與影音下載中心。
- 修正 Windows 反斜線路徑編碼問題，經瀏覽器實機驗證 0 Console 錯誤且所有圖表、投影片、畫廊與影片皆可正常載入。
- 建立公開儲存庫 `yaoshuchin/1151212-nano-banana-3` 並啟用 GitHub Pages（建置狀態：`built`）。

## 踩坑與注意事項
- 跨平台路徑在 `data/course_data.json` 與 `encodePath` 必須統一為正斜線 `/` 再進行 `encodeURIComponent` 分段編碼，否則含中文、空白與 emoji 的靜態資源在瀏覽器與 GitHub Pages 會無法對應。
- GitHub 帳號已啟用信箱隱私保護，本專案已於本機 `.git/config` 設定 `noreply` 信箱進行提交。
- 單檔 `Nano Banana 3 詳細教學-簡報.pptx` 為 52.06 MB（超過 GitHub 50 MB 建議上限，仍在 100 MB 硬上限內），後續若持續新增大型檔案可評估導入 Git LFS。

## 下一步
- 可直接分享 GitHub Pages 網址給課程學員，並依內部資源門禁規範另行提供存取金鑰。

