# 會考防線

本專案是本機單人版 React/Vite 網頁遊戲，用塔防闖關方式追蹤 2017-2026 國中教育會考題本進度。

## 本機開發

```bash
npm install
npm run dev
```

本機網址通常是：

```text
http://127.0.0.1:5173/
```

這種網址只適合這台電腦自己開。

## 給另一台電腦一個固定網址

如果希望「直接傳一個網址，另一台電腦就能開」，不要用 `127.0.0.1` 或 `192.168.x.x`。那些都需要這台電腦開機並跑伺服器。

正確方式是部署到雲端靜態主機。這個專案已支援：

- Netlify
- Vercel
- GitHub Pages

部署後取得的公開網址才不依賴這台電腦是否開機。

### 最快方式：Netlify Drop

1. 執行：
   ```bash
   npm run build
   ```
2. 到 Netlify Drop 上傳 `dist` 資料夾。
3. Netlify 會產生一個公開網址，把那個網址傳給另一台電腦即可。

### Vercel

把專案匯入 Vercel 後使用預設 Vite 設定即可。專案內的 `vercel.json` 已指定：

- build command: `npm run build`
- output directory: `dist`

### GitHub Pages

把專案推到 GitHub `main` branch 後，在 repository 的 Pages 設定中選擇 GitHub Actions。`.github/workflows/pages.yml` 會自動建置並部署 `dist`。

## 進度儲存注意

目前進度儲存在瀏覽器的 `localStorage`。

- 同一台電腦、同一個瀏覽器會保留進度。
- 不同電腦會各自有一份進度。
- 若要共用同一份進度，需要再加匯出/匯入或雲端資料庫。
