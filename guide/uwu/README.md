# 塔塔露也能過的絕神兵攻略

純靜態網頁。GitHub Pages 直接讀取 `index.html`，不需安裝套件或執行 build。此目錄不依賴儲存庫根目錄的 CSS／JS，也沒有外部 CDN。只有使用者點選載入影片時才建立 YouTube iframe。

## 檔案

- `index.html`：入口、階段導覽及完整靜態備援內容。
- `style.css`：獨立深色版面、手機與桌機樣式。
- `data/garuda.js`：**隊長編輯的主要檔案**。包含草稿 Markdown、18 段動畫標題／字幕、每條說明適用的職能、圖上文字。
- `data/scenes.js`：場景座標、時間、八人軌跡；沿用來源，不要為了改文字更動這個檔案。
- `js/content.js`：把簡單 Markdown 呈現成頁面。
- `js/renderer.js`：移植原繪圖引擎；職能提示、手機圓點及自動避讓。
- `js/player.js`：各機制播放器、關鍵時間點、單一可視播放器控制。
- `js/app.js`：職能選擇與記憶、說明排序、目錄、複製巨集、延遲影片。
- `js/sync-fallback.mjs`：可選的靜態備援同步工具。
- `assets/`：原提供的狀態圖示。
- `garuda/`：原有 18 個 GIF 與場標圖，保留未改。

## 隊長怎麼改字

1. 在 GitHub 開啟 `guide/uwu/data/garuda.js`，按編輯。
2. 找到最上方 `guideMarkdown`：裡面是原本的 Markdown 筆記。直接改句子；`**粗體**`、`- 條列`、表格與連結語法都可用。保留 `##` 主章節的順序與 18 個 `###` 機制順序。
3. 動畫下方短字幕在 `CLIPS` 每一列最後的文字陣列。每列依序是 `[識別碼, 場景, 起秒, 迄秒, 標題, 字幕陣列]`。只改標題／字幕，不改場景、起迄秒數或順序。
4. 如增刪或重排某機制的條列，請同步調整 `bulletRoles` 同一列的職能標記。一個字串對應一條說明，`"*"` 是所有人，`"H1 H2"` 是兩位治療，`"MT D1 D2"` 是這三人。這個對應表只影響提示，不會隱藏原文。
5. 圖上文字在最下方 `sceneText`，不必碰座標檔。

`guideMarkdown` 被反引號包住：內文的反引號請寫成 `\``，`${` 請寫成 `\${`。現有巨集區塊已處理好，保留原樣即可。

一般使用者啟用 JavaScript 時會直接讀取資料檔的新文字。停用 JavaScript 或整個模組載入失敗時，會顯示 `index.html` 的靜態備援快照。修改攻略文字後，應同步這份備援快照，避免無 JavaScript 的讀者看到舊攻略。在 repo 根目錄執行：

```sh
node guide/uwu/js/sync-fallback.mjs
```

此工具只重寫 `guide/uwu/index.html` 的內容與目錄區域，不是部署必經的 build。若只在 GitHub 網頁改資料，互動版立即使用新文字；未同步前，完全無 JavaScript 的備援仍為上次快照。

## 播放與職能

- 預設「全部顯示」，可選八種職能；儲存在瀏覽器 `uwu-role`。
- 黃圈及「你」標出自己；其他人仍保留可讀的職能文字。白點／引線維持原始站位，只有顯示圓點會避讓。
- 自己的條列排最前、全隊提醒其次，其他說明仍顯示。選回全部顯示會還原草稿順序。
- 每次只允許一段互動動畫播放；進入視野自動播放，離開即停。手動暫停／拖曳／步進後不會被捲動自動復播。段落播到結尾即停，按重播可從頭開始。
- 上一步／下一步移動至原資料的軌跡、命中、層數變化等關鍵時間點。
- 遵循減少動態效果偏好：不自動播放，仍可手動操作。
- 設定禁止儲存時仍可選職能，只是不記住。複製遭拒時會選取巨集供手動複製。
- 若模組或 Canvas 失敗，顯示現有 GIF 及完整原文；GIF 本身無互動播放控制。

## 本地預覽與驗收

在 repo 根目錄執行：

```sh
python3 -m http.server 8765 --bind 127.0.0.1
```

開啟 `http://127.0.0.1:8765/guide/uwu/`。結束後以 Ctrl-C 關閉伺服器。

完整驗收使用 Node 原生 WebSocket／Chrome DevTools Protocol，不需 npm 安裝。測試會自行啟動與關閉 8765 伺服器、9357 無頭 Chrome；執行前請先關閉手動預覽伺服器。

```sh
node guide/uwu/tests/source-fidelity.mjs
node guide/uwu/tests/acceptance.mjs
```

忠實度測試會讀取本機桌面的原始素材。Chrome 預設位置為 macOS 的 `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`。驗收截圖寫入任務指定的桌面 `絕神兵攻略素材/pages-preview/`；暫存瀏覽器 profile 位於本目錄 tests 內，結束後移除。

## 後續階段

階段列已有風神／火神／泰坦／神兵，未完成階段為停用按鈕。新階段可各自加入 `data/ifrit.js` 等內容資料與場景，再沿用 `createRenderer`、`MechanismPlayer` 與 `PlaybackCoordinator`。現有風神內容產生器只處理風神，新增階段時需新增對應內容產生器並接上階段入口，不能只把尚未完成的按鈕啟用。
