# Syun Portfolio

**English** | [繁體中文](./README.zh-TW.md)

The personal portfolio of **Jhih-Syun Hu (Syun)**, a front-end engineer and designer. It is built with Nuxt 4, and every page is a scroll-driven story animated with GSAP.

> 🔗 Live site: _coming soon_

![Home — scroll-driven hero](./docs/screenshots/home.jpg)

## Features

- **Scroll-driven storytelling**: each page sits inside a fixed panel frame. All of a page's sections run on one GSAP timeline, which a single ScrollTrigger plays forward or back as you scroll.
- **Motion details**:
  - multi-layer parallax hero and HUD intro
  - 3D rotating text ring
  - text scramble and decode effects
  - loading screen and block-cover page transitions
- **Custom cursor**: it changes state on hover and progress. It hands control back to the native cursor inside embedded iframes such as CodePen demos.
- **Articles**:
  - **Content**: posts are written as Editor.js-style block data in TypeScript, with headers, code, tables, callouts, live demos and CodePen embeds.
  - **Article page**: a table of contents, series navigation and a difficulty level.
  - **Drafts**: draft posts stay hidden, including any links that point to them.
  - **RSS**: an RSS 2.0 feed at `/rss.xml` (cover, excerpt and link per post) with `<head>` auto-discovery, so readers like Feedly find it from the site URL.
- **Gallery**: Instagram posts come from the Instagram API with automatic token upkeep, and works come from Behance. Both are cached on the server, which falls back to the last good data and then to bundled JSON.
- **Contact form**: a server route validates and rate-limits submissions, then sends them via Gmail SMTP with Nodemailer.
- **SEO**: per-page meta and Open Graph cards, canonical URLs, JSON-LD, and generated `sitemap.xml` and `robots.txt`.
- **Analytics**: Google Analytics 4 via [nuxt-gtag](https://github.com/johannschopplich/nuxt-gtag), loaded only on the Vercel production deployment, with custom events for contact-form leads and resume downloads.
- **Accessibility**: decorative motion respects `prefers-reduced-motion`, and animated text has screen-reader-friendly alternatives.

## Tech Stack

| Area | Tools |
| --- | --- |
| Framework | [Nuxt 4](https://nuxt.com/), [Vue 3](https://vuejs.org/), TypeScript |
| Animation | [GSAP](https://gsap.com/) (ScrollTrigger) |
| Styling | [Tailwind CSS v4](https://tailwindcss.com/), SCSS |
| Server | Nitro server routes, [Nodemailer](https://nodemailer.com/) |
| Analytics | Google Analytics 4 ([nuxt-gtag](https://github.com/johannschopplich/nuxt-gtag)), Google Search Console |
| Assets | [nuxt-svgo-loader](https://www.npmjs.com/package/nuxt-svgo-loader), [Lucide](https://lucide.dev/) icons |
| Tooling | pnpm, ESLint ([@nuxt/eslint](https://eslint.nuxt.com/)), Prettier, vue-tsc |

## Project Structure

```text
app/
├── pages/          # Routes: home, articles (list + [slug]), gallery
├── components/     # Panel shell, page sections, cursor, loading, transitions
│   ├── article/    # Article blocks, TOC, series navigation, CodePen embed
│   └── atoms/      # Small reusable pieces (text ring, decode text, brand mark …)
├── composables/    # Panel scroll, text scramble, page transition, SEO helpers
├── plugins/        # Page transition and scroll restoration (client only)
├── assets/         # Global CSS, images, videos
└── error.vue       # 404 / error page
server/
├── api/            # /api/contact, /api/gallery/{posts,works}
├── routes/         # sitemap.xml, robots.txt, rss.xml
├── utils/          # Instagram token upkeep, Behance fetch, cache with fallback
├── content/        # Manual extras for Behance works
└── fallback/       # Bundled JSON used when external APIs are unavailable
shared/             # Code shared by app and server: site info, profile, article data
└── posts/          # Article content (one file per post)
public/             # Static files: favicon, OG image, article images
```

## Getting Started

**Requirements**: Node.js 22+ and pnpm 10 (use `corepack enable` to pick up the version pinned in `package.json`).

```bash
pnpm install
cp .env.example .env   # then fill in the values you need
pnpm dev               # http://localhost:3000
```

### Environment variables

All variables are optional for local development. Anything left empty falls back gracefully. See [`.env.example`](./.env.example) for detailed notes.

| Variable | Purpose |
| --- | --- |
| `NUXT_MAIL_USER` / `NUXT_MAIL_PASS` / `NUXT_MAIL_TO` | Contact form: Gmail account, app password and recipient |
| `NUXT_PUBLIC_SITE_URL` | Production URL for canonical links, share cards and sitemap |
| `NUXT_INSTAGRAM_USER_ID` / `NUXT_INSTAGRAM_ACCESS_TOKEN` | Gallery posts from Instagram. Without them, the bundled fallback is used |
| `NUXT_INSTAGRAM_APP_ID` / `NUXT_INSTAGRAM_APP_SECRET` | Optional: lets the server check the token's expiry and keep it valid automatically |
| `NUXT_BEHANCE_USERNAME` | Optional: override the Behance account shown in Gallery › Works |
| `NUXT_PUBLIC_GTAG_ID` | Optional: override the GA4 measurement ID set in `nuxt.config.ts` |

> Never commit `.env`. It is already listed in `.gitignore`.

### Scripts

| Command | Description |
| --- | --- |
| `pnpm dev` | Start the dev server |
| `pnpm build` | Build for production (`.output/`) |
| `pnpm preview` | Preview the production build locally |
| `pnpm generate` | Pre-render a static version |
| `pnpm lint` / `pnpm lint:fix` | Run ESLint, or fix what it can |
| `pnpm typecheck` | Type-check with vue-tsc |

## Inspiration

The design references these sites:

- [KPR Verse](https://www.kprverse.com/)

## Archive

Retired experiments are kept in git tags instead of the main branch:

| Tag | Contents |
| --- | --- |
| `archive/practice-threejs` | The `/practice` Three.js playground (GLTF model, HDR environment map, bloom post-processing) |

Restore the files into your working tree:

```bash
git checkout archive/practice-threejs -- app/pages/practice.vue public/models public/venice_sunset_1k.hdr
pnpm add three && pnpm add -D @types/three
```

---

<details>
<summary>📝 Dev notes (temporary · 個人開發筆記，整理中，部分內容與目前實作不同)</summary>

# Setup

* Look at the [Nuxt documentation](https://nuxt.com/docs/getting-started/introduction) to learn more.
* Make sure to install dependencies: `pnpm install`
* Development Server: Start the development server on `http://localhost:3000` with `pnpm dev`
* Build the application for production with `pnpm build`
* Locally preview production build with `pnpm preview`
* Check out the [deployment documentation](https://nuxt.com/docs/getting-started/deployment) for more information.

---

# Technical 套件或技術

### Nuxt Svgo Loader
* [Nuxt Svgo Loader](https://www.npmjs.com/package/nuxt-svgo-loader)
* SVG ICON Resource [Lucide](https://lucide.dev/)

### TailwindCss v3
[TailwindCss](https://v3.tailwindcss.com/docs/installation) 設定 extend(screens、colors、backgroundImage)、darkMode
assets/css/main.css 設定全域顏色 (對有暗色切換網站專案較適合)

### vue3 + TypeScript With ESLint + Prettier
[ESLint + Prettier](https://juejin.cn/post/7220606022787022906)

1. Install eslint `pnpm i -D eslint eslint-plugin-vue @typescript-eslint/parser @typescript-eslint/eslint-plugin`
2. Install prettier `pnpm i -D prettier eslint-config-prettier eslint-plugin-prettier`
3. Add file .eslintrc.cjs
4. Add file .prettierrc.cjs
5. Add file .vscode/settings.json
6. Add file .editorconfig

### VueUse
[VueUse](https://vueuse.org/guide/)
* useWindowSize: 監聽視窗尺寸變化
* useResizeObserver: 監聽元素尺寸變化
* useVModel: 組件的雙向綁定通常透過 v-model 來完成，更清楚地控制父子組件之間的資料流，並能根據需求對資料進行轉換或處理。
* useState: 輕量級全域狀態管理工具，底層是透過 Nuxt 提供的 useState API 封裝。用途類似小型應用中管理全域變數，不需額外像 Vuex、Pinia 完整的狀態管理框架
* [useScroll](https://vueuse.org/core/useScroll/): x 值 / y 值 / isScrolling 滑動中 / directions 方向 (left/right/top/bottom)
* [useLocalStorage](https://vueuse.org/core/useLocalStorage/): ex.username = useLocalStorage('username', '預設名稱')
* onClickOutside: 點擊 target 以外區域觸發 callback 函式

### .env 環境變數
nuxt.config.ts runtimeConfig => page: useRuntimeConfig()

---

# 發佈文章

1. 在 `shared/posts/` 新增文章檔（格式見 `shared/posts/types.ts`），並加進 `shared/posts/index.ts` 的 `POSTS`
2. 寫好前先設 `status: 'draft'`：列表、sitemap、RSS 都不會出現，其他文章連到它的連結也會暫時變成純文字
3. 發佈時改成 `status: 'published'`，**並把 `publishedAt` 更新成實際發佈日**
   （RSS 閱讀器依 `pubDate` 排序，沿用寫草稿時的舊日期，新文章會被排進舊文章之間，訂閱者容易漏看）
4. 部署後 `/rss.xml`、`/sitemap.xml` 自動更新，不需另外維護

---

# Google Analytics 4 & Search Console 設定流程

### Google Analytics 4（GA4）

**套件：** [`nuxt-gtag`](https://github.com/johannschopplich/nuxt-gtag)（v5，透過 Google 官方的 gtag.js 載入）

> 使用 GA4 的評估 ID（`G-` 開頭）直接載入 gtag.js，**不使用 GTM 容器**（`GTM-` 開頭）。
> 若之後改用 GTM，要移除 nuxt-gtag，且不可兩邊都設定 GA4 代碼，否則每次瀏覽會被重複計算。

1. GA4 後台：管理 → 建立資源（時區台灣、幣別新台幣）→ 資料串流選「網站」，網址填 `https://www.syunhu.dev`，取得評估 ID
2. 資料串流 → 加強型評估 → 網頁瀏覽 → 進階設定，勾選**依瀏覽器記錄事件變更網頁**
   （Nuxt 是單頁應用，站內換頁不會整頁重新載入，沒勾的話只會記到第一頁）
3. 安裝套件：
   ```bash
   pnpm add nuxt-gtag
   ```
4. `nuxt.config.ts`：
   ```ts
   gtag: {
     enabled: process.env.VERCEL_ENV === 'production', // 只在 Vercel 正式環境載入，本機與 Preview 部署不送資料
     id: 'G-ZS6E9HCJXL' // 評估 ID 會出現在網頁原始碼，屬公開資訊；可由 NUXT_PUBLIC_GTAG_ID 覆寫
   },
   modules: [..., 'nuxt-gtag']
   ```
   `enabled` 在建置時決定，無法用環境變數於執行時覆寫
5. 部署後到 GA4「報表 → 即時」確認有自己的造訪，或在瀏覽器 Network 面板看到 `collect?...` 請求
6. 建議調整：
   - 管理 → 資料收集和修改 → 資料保留：由預設 2 個月改為 **14 個月**
   - 管理 → 資料串流 → 設定代碼設定 → 定義內部流量：加入自己的 IP，再到「資料篩選器」啟用，排除自己的瀏覽

**自訂事件：** 在元件 setup 中取得 `useGtag()`（非同步流程中 `await` 之後已沒有 Nuxt context，不能在那裡才呼叫）：
```ts
const { gtag } = useGtag()
gtag('event', 'event_name', { param_key: 'value' })
```

| 事件名稱 | 觸發時機 | 參數 | 位置 |
|---|---|---|---|
| `generate_lead` | 聯絡表單送出成功 | `form_topic` | `app/components/ContactBoard.vue` |
| `file_download` | 履歷頁按下 Download PDF | `file_name`、`file_extension` | `app/pages/resume.vue` |

- 換頁（`page_view`）、外連點擊（`click`，如 Gallery 點到 Instagram / Behance）、捲動深度由加強型評估自動記錄，不需另外實作
- `generate_lead` 可在 GA4 管理 → 事件 → 標示為**關鍵事件**
- 自訂參數（如 `form_topic`）要到 管理 → 自訂定義 建立「事件範圍」的自訂維度，報表中才看得到

---

### Google Search Console

1. 前往 [Google Search Console](https://search.google.com/search-console) 新增資源，選**網域**，輸入 `syunhu.dev`（不加 www、https）
   （網域資源一次涵蓋 www / 非 www、http / https，且不需改程式碼；若只能用「網址前置字元」，再改用 HTML meta 標記驗證）
2. 將 Google 提供的 TXT 記錄加到網域的 DNS 設定（網域註冊商或 Vercel → Domains）
3. 回 Search Console 點擊「驗證」（DNS 生效約數分鐘到一天）
4. Sitemap → 提交 `https://www.syunhu.dev/sitemap.xml`（由 `server/routes/sitemap.xml.ts` 產生，`robots.txt` 也已指向它）

**GA4 與 Search Console 連結：**
GA4 管理 → 產品連結 → Search Console 連結，選擇上述資源與網站資料串流；之後在 GA4 報表可看到搜尋查詢與點閱率。

</details>
