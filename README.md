# 楊梅高中新聞典藏室

在 3D 編輯室裡點選年份抽屜，展開剪報紙張，再點選標題閱讀 Google Drive 原文。首頁是 [index.html](./index.html)。本專案包含可直接發佈的靜態網站、可編輯的原始碼，以及選擇性啟用的自動同步工作流程。

![楊梅高中新聞典藏室桌面全景](./典藏室預覽.jpg)

## 第一次上傳 GitHub

1. 解壓縮 GitHub 版 ZIP。上傳解壓縮後的**檔案與資料夾**，讓 `index.html`、`README.md`、`assets/` 和 `icons/` 位於儲存庫最外層。請保留檔名大小寫和資料夾層級。
2. 若使用 GitHub 網頁，進入儲存庫，選擇 **Add file → Upload files**，把解壓縮後的內容拖入，提交至 `main` 分支。隱藏的 `.github/` 可能要用 Git 一併提交，或在網頁手動建立工作流程檔案。單純發佈靜態版可略過工作流程。
3. 在 **Settings → Pages → Build and deployment**，選取 **Deploy from a branch**，指定 `main` 和 `/(root)`，按 **Save**。
4. 等待 Pages 發佈完成，從 **Settings → Pages** 開啟產生的 HTTPS 網址。一般專案網址形如 `https://帳號.github.io/儲存庫名稱/`。首頁和 PWA 使用相對路徑，可放在專案子目錄。

這個方式直接提供根目錄的 `archive.json`。如果只更新館藏，在本機重新同步後，將新的索引上傳至根目錄，同時更新 `source/public/archive.json` 供下次打包使用。若希望每天自動更新，可改用下方的 GitHub Actions 方式。參考 [GitHub Pages 發佈來源設定](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)。

> 公開發佈後，訪客可以讀取索引中的年份、檔名、檔案 ID 與校徽。請先確認適合公開的範圍。Google Drive 原始文件的存取權仍由雲端硬碟管理。

## 如何使用

| 功能 | 操作 |
| --- | --- |
| 按年份閱讀 | 按抽屜、選一張剪報，按左箭頭返回紙張清單 |
| 搜尋 | 右上角輸入標題關鍵字、年份或日期，例如 `柔道`、`2026.12`，再選年份 |
| 桌面視角 | 拖曳旋轉，滾輪或加減按鈕縮放，按「回到全景」還原 |
| 手機和平板 | 單指旋轉、雙指縮放。直向改成三欄抽屜，橫向可看到兩側編輯桌 |
| 探索場景 | 點典藏員找新聞、點螢幕看年度統計、點打字機搜尋。檯燈與收音機可切換，音效預設關閉 |
| 鍵盤及相容模式 | 用 Tab 選擇搜尋與年份，Esc 返回。無法建立 WebGL 2 畫面時改用年份清單 |

## 安裝與離線使用

- 使用 HTTPS 或本機 localhost、127.0.0.1，首次連網開啟並等候資源快取完成。直接雙擊 HTML 檔無法提供完整功能。
- 在支援安裝的 Chrome 或 Edge，按右上角「？」後選「安裝典藏室」，也可從瀏覽器選單安裝。iPhone 或 iPad 可用 Safari 的分享選單選擇「加入主畫面」。可用選項依裝置而異。
- 離線可開啟場景、查閱年份、搜尋索引和查看標題。PDF 和圖片原文採用 Google Drive 預覽，須連網。重新連線後可按「重新載入原文」。
- Service Worker 僅處理本專案的靜態資源。館藏索引優先讀取網路，失敗時讀取快取。網站改版後，關閉所有典藏室分頁和已安裝的視窗再重開，讓新版接手。清除網站儲存空間後，需連網重新快取。

## 新增年份與剪輯

[Google Drive 來源資料夾](https://drive.google.com/drive/folders/13BCUSDr706Oahv922mA8EaUQfSoAPxsb) 每年建立一個子資料夾，例如 `2027年`，將 `2027.01.08_校園活動.pdf` 放入對應年份。以所在資料夾歸年，從檔名讀取日期和主題。也支援月份或日期未補零、無底線、八位數日期、PNG 和 JPEG。

初版索引涵蓋 2009 至 2026 年，共 340 份 PDF 和 1 張 PNG，2015 年暫無剪輯。空年份仍保留抽屜。每面上限 18 年，超過會分櫃。在當年與最新資料夾年份中取較晚者，往後預留十年。

### 手動同步

在解壓縮的儲存庫根目錄執行下列命令，需安裝 Node.js 22.12 以上版本。

```sh
node source/sync.mjs
```

同步程式唯讀存取公開目錄，依檔案 ID 新增或更新 `source/public/archive.json`。為避免清單不完整時丟失舊資料，不自動刪除失聯記錄。移除剪輯後若需取消索引，請一併移除上述 JSON 與靜態根目錄 `archive.json` 的對應記錄。

預設讀取公開 Google Drive 資料夾網頁。Google 改動頁面、資料夾權限不足或檔案過多而分頁時，可能無法取得全部新檔。單一目錄接近 50 項或需要穩定分頁同步時，建議在執行環境提供已啟用 Google Drive API 的 `DRIVE_API_KEY`。請勿將金鑰放入網頁或提交到儲存庫。

### 選用 GitHub Actions 每日同步

1. 確認儲存庫含 `.github/workflows/pages.yml` 和完整 `source/`。在 **Settings → Pages** 將發佈來源切換為 **GitHub Actions**。
2. 在 **Settings → Secrets and variables → Actions → Variables** 新增儲存庫變數 `YMHS_AUTO_DEPLOY`，值設為 `true`。要使用 Drive API，可在 **Secrets** 新增 `DRIVE_API_KEY`。
3. 在 **Actions → 楊梅高中新聞典藏室 → Run workflow** 執行第一次發佈。也可單次手動執行，無須開啟自動變數。
4. 開啟自動變數後，每次推送至 `main` 或排程觸發都會讀取雲端、跑測試、建置並部署 `source/dist/`。排程為每日 UTC 20 時 23 分，約臺灣時間次日凌晨 4 時 23 分，實際時間依 GitHub 執行佇列而定。

工作流程不回寫儲存庫，根目錄靜態檔仍為上次手動上傳的版本。自動模式下應在 `source/` 修改程式。若同步失敗，請在 Actions 檢查執行紀錄，既有網站仍可使用。參考 [GitHub Pages 自訂工作流程](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)。

## 完整目錄

```text
.
├── index.html                    首頁
├── archive.json                  發佈版館藏索引
├── manifest.webmanifest          PWA 名稱、圖示及啟動設定
├── sw.js                         建置時產生的離線快取程式
├── assets/                       已打包的 JS、CSS、字型和校徽
├── icons/                        180、192、512 px 校徽及遮罩安全圖示
├── README.md
├── 典藏室預覽.jpg
├── 第三方授權.txt
├── .nojekyll
├── .gitignore
├── .github/workflows/pages.yml    選用的自動同步與部署
└── source/
    ├── index.html                開發版入口
    ├── style.css                 RWD、手機安全區與對話框
    ├── main.js                   剪報、搜尋與預覽
    ├── world.js                  鏡頭、手勢與 3D 點選
    ├── studio.js                 造型、材質和燈光
    ├── cabinet.js                抽屜與年份
    ├── room.js                   室內與示意校舍
    ├── props.js                  典藏員及設備
    ├── audio.js                  Web Audio 音效
    ├── pwa.js                    安裝與連線狀態
    ├── sw.template.js            Service Worker 範本
    ├── build-pwa.mjs             產生快取清單與版本
    ├── catalog.mjs               日期解析與年份分組
    ├── sync.mjs                  Drive 索引同步
    ├── server.mjs                本機 HTTP 服務
    ├── vite.config.js
    ├── package.json
    ├── package-lock.json
    ├── 校徽.jpg
    ├── public/
    │   ├── archive.json
    │   ├── manifest.webmanifest
    │   └── icons/
    └── tests/
        ├── catalog.test.mjs
        └── pwa.test.mjs
```

## 本機開發與重新打包

在 GitHub 版本的 `source` 資料夾內執行下列命令。使用 Three.js、GSAP、Web Audio、Lucide、Noto Serif TC 及 Vite。

```sh
cd source
npm ci
npm test
npm run build
node server.mjs
```

瀏覽 [本機典藏室](http://127.0.0.1:4186/)。本機服務在開啟網頁後約每 15 分鐘檢查一次雲端更新。開發時使用 `npm run dev`，該模式不註冊離線快取。需要驗證 PWA 時，請先建置再使用 `node server.mjs`。

若採分支靜態發佈，程式改版後請將新產生的 `source/dist/` **內容**複製至儲存庫根目錄，保留 README、授權、原始碼與設定。請一起更新 `index.html`、`sw.js` 和其引用的資源，避免新舊版本混用。
