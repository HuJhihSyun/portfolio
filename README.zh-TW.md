# Syun Portfolio

[English](./README.md) | **繁體中文**

前端工程師暨網頁設計師 **Jhih-Syun Hu（Syun）** 的個人作品集網站。以 Nuxt 4 打造，每一頁都是由 GSAP 驅動的捲動敘事。

> 🔗 網站：_即將上線_

![首頁：捲動驅動的主視覺](./docs/screenshots/home.jpg)

## 功能特色

- **捲動敘事**：每一頁都包在固定的 Panel 外框裡。同一頁的所有段落排在一條 GSAP timeline 上，由單一 ScrollTrigger 依捲動進度播放。
- **動態細節**：
  - 多層視差的主視覺與 HUD 進場
  - 立體環狀旋轉文字
  - 文字解碼效果
  - 開場 Loading 與方塊覆蓋的換頁轉場
- **自訂滑鼠游標**：依 hover 對象切換狀態，也有進度模式。進入 CodePen 等嵌入的 iframe 時，自動交還原生游標。
- **文章系統**：
  - **內容**：以 TypeScript 撰寫 Editor.js 格式的區塊資料，支援標題、程式碼、表格、提示框、即時 Demo 與 CodePen 嵌入。
  - **文章內頁**：有目錄、系列導覽與難度標示。
  - **草稿**：未發佈的文章與指向它們的連結會自動隱藏。
  - **RSS 訂閱**：`/rss.xml` 提供 RSS 2.0 訂閱（每篇含封面、摘要與連結），`<head>` 也有自動偵測連結，在 Feedly 等閱讀器輸入網站網址即可訂閱。
- **Gallery**：
  - **資料來源**：Instagram 貼文透過 Instagram API 取得，存取權杖會自動維護；作品來自 Behance。
  - **快取與備援**：伺服器端會快取資料，取不到時改用最近一次成功的資料，再不行就用內建的備用 JSON。
- **聯絡表單**：伺服器端驗證欄位並限制送出頻率，再透過 Nodemailer 以 Gmail SMTP 寄出。
- **SEO**：各頁有獨立的 meta 與 Open Graph 分享卡片，也有 canonical 網址與 JSON-LD 結構化資料，並自動產生 `sitemap.xml`、`robots.txt`。
- **流量分析**：以 [nuxt-gtag](https://github.com/johannschopplich/nuxt-gtag) 串接 Google Analytics 4，只在 Vercel 正式環境載入；另以自訂事件記錄聯絡表單送出與履歷下載。
- **無障礙**：裝飾性動畫會配合 `prefers-reduced-motion` 停用，動態文字另有提供給螢幕閱讀器的版本。

## 技術棧

| 類別 | 使用技術 |
| --- | --- |
| 框架 | [Nuxt 4](https://nuxt.com/)、[Vue 3](https://vuejs.org/)、TypeScript |
| 動畫 | [GSAP](https://gsap.com/)（ScrollTrigger） |
| 樣式 | [Tailwind CSS v4](https://tailwindcss.com/)、SCSS |
| 伺服器 | Nitro server routes、[Nodemailer](https://nodemailer.com/) |
| 流量分析 | Google Analytics 4（[nuxt-gtag](https://github.com/johannschopplich/nuxt-gtag)）、Google Search Console |
| 素材 | [nuxt-svgo-loader](https://www.npmjs.com/package/nuxt-svgo-loader)、[Lucide](https://lucide.dev/) 圖示 |
| 開發工具 | pnpm、ESLint（[@nuxt/eslint](https://eslint.nuxt.com/)）、Prettier、vue-tsc |

## 專案結構

```text
app/
├── pages/          # 路由：首頁、文章（列表 + [slug]）、Gallery
├── components/     # Panel 外框、各頁段落、游標、Loading、換頁轉場
│   ├── article/    # 文章區塊、目錄、系列導覽、CodePen 嵌入
│   └── atoms/      # 共用小元件（環狀文字、解碼文字、品牌標誌…）
├── composables/    # Panel 捲動、文字解碼、換頁轉場、SEO 等
├── plugins/        # 換頁轉場、捲動位置還原（僅用戶端）
├── assets/         # 全域 CSS、圖片、影片
└── error.vue       # 404／錯誤頁
server/
├── api/            # /api/contact、/api/gallery/{posts,works}
├── routes/         # sitemap.xml、robots.txt、rss.xml
├── utils/          # Instagram 權杖維護、Behance 抓取、快取與備援
├── content/        # Behance 作品的手動補充資料
└── fallback/       # 外部 API 無法使用時的備用 JSON
shared/             # app 與 server 共用：網站資訊、個人資料、文章資料
└── posts/          # 文章內容（一篇一個檔案）
public/             # 靜態檔案：favicon、分享卡片圖、文章圖片
```

## 本機開發

**環境需求**：Node.js 22 以上、pnpm 10（可執行 `corepack enable`，自動使用 `package.json` 指定的版本）。

```bash
pnpm install
cp .env.example .env   # 依需要填入設定值
pnpm dev               # http://localhost:3000
```

### 環境變數

本機開發時，所有變數都可以先不填，未設定的功能會自動改用備用內容。各變數的詳細說明見 [`.env.example`](./.env.example)。

| 變數 | 用途 |
| --- | --- |
| `NUXT_MAIL_USER` / `NUXT_MAIL_PASS` / `NUXT_MAIL_TO` | 聯絡表單：寄件 Gmail 帳號、應用程式密碼、收件信箱 |
| `NUXT_PUBLIC_SITE_URL` | 正式網址，用於 canonical、分享卡片與 sitemap |
| `NUXT_INSTAGRAM_USER_ID` / `NUXT_INSTAGRAM_ACCESS_TOKEN` | Gallery 的 Instagram 貼文；未設定時使用內建的備用內容 |
| `NUXT_INSTAGRAM_APP_ID` / `NUXT_INSTAGRAM_APP_SECRET` | 選填：讓伺服器自動檢查權杖效期並維持有效 |
| `NUXT_BEHANCE_USERNAME` | 選填：更換 Gallery › Works 顯示的 Behance 帳號 |
| `NUXT_PUBLIC_GTAG_ID` | 選填：覆寫 `nuxt.config.ts` 裡的 GA4 評估 ID |

> `.env` 含有機密資料，請勿 commit（已列在 `.gitignore`）。

### 指令

| 指令 | 說明 |
| --- | --- |
| `pnpm dev` | 啟動開發伺服器 |
| `pnpm build` | 建置正式版（輸出到 `.output/`） |
| `pnpm preview` | 在本機預覽正式版 |
| `pnpm generate` | 預先產生靜態網站 |
| `pnpm lint` / `pnpm lint:fix` | 執行 ESLint 檢查，或自動修正可修的部分 |
| `pnpm typecheck` | 以 vue-tsc 檢查型別 |

## 設計靈感

設計參考了以下網站：

- [KPR Verse](https://www.kprverse.com/)

## 封存

不再使用的實驗以 git tag 保存，不留在主分支：

| Tag | 內容 |
| --- | --- |
| `archive/practice-threejs` | `/practice` Three.js 練習頁（GLTF 模型、HDR 環境貼圖、bloom 後製） |

需要時把檔案取回工作目錄：

```bash
git checkout archive/practice-threejs -- app/pages/practice.vue public/models public/venice_sunset_1k.hdr
pnpm add three && pnpm add -D @types/three
```
