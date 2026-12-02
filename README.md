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
- **Gallery**: Instagram posts come from the Instagram API with automatic token upkeep, and works come from Behance. Both are cached on the server, which falls back to the last good data and then to bundled JSON.
- **Contact form**: a server route validates and rate-limits submissions, then sends them via Gmail SMTP with Nodemailer.
- **SEO**: per-page meta and Open Graph cards, canonical URLs, JSON-LD, and generated `sitemap.xml` and `robots.txt`.
- **Accessibility**: decorative motion respects `prefers-reduced-motion`, and animated text has screen-reader-friendly alternatives.

## Tech Stack

| Area | Tools |
| --- | --- |
| Framework | [Nuxt 4](https://nuxt.com/), [Vue 3](https://vuejs.org/), TypeScript |
| Animation | [GSAP](https://gsap.com/) (ScrollTrigger) |
| Styling | [Tailwind CSS v4](https://tailwindcss.com/), SCSS |
| Server | Nitro server routes, [Nodemailer](https://nodemailer.com/) |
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
├── routes/         # sitemap.xml, robots.txt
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

# Google Search Console & Analytics 安裝與設定流程

### Google Analytics 4（GA4）

**套件：** [`nuxt-gtag`](https://www.npmjs.com/package/nuxt-gtag)

1. 安裝套件
   ```bash
   pnpm add nuxt-gtag
   ```

2. 在 `nuxt.config.ts` 的 `modules` 加入設定
   ```ts
   modules: [
     ['nuxt-gtag', { id: 'G-XXXXXXXXXX' }]
   ]
   ```
   `G-XXXXXXXXXX` 替換為 GA4 資源的「評估 ID」（在 GA4 後台 → 管理 → 資料串流 → 串流詳情中取得）

3. 套件會自動注入 gtag.js 並追蹤頁面瀏覽。自訂事件使用 `useGtag()` composable：
   ```ts
   const { gtag } = useGtag()
   gtag('event', 'event_name', { param_key: 'value' })
   ```

**已實作的自訂事件：**

| 事件名稱 | 觸發時機 | 參數 |
|---|---|---|
| `comment_submit` | 留言送出成功 | `article_slug`, `article_title` |
| `share` | 點擊社群分享或複製連結 | `method`（facebook / x / line / copy_link）、`content_type`、`item_id` |

---

### Google Search Console

1. 前往 [Google Search Console](https://search.google.com/search-console) 新增資源
2. 選擇「網址前置字元」，輸入網站完整 URL
3. 驗證方式選擇「HTML 標記」，取得 `<meta>` 驗證碼
4. 在 `nuxt.config.ts` 的 `app.head` 加入：
   ```ts
   app: {
     head: {
       meta: [
         { name: 'google-site-verification', content: 'XXXXXXXXXXXXXXX' }
       ]
     }
   }
   ```
5. 部署後回到 Search Console 點擊「驗證」

**GA4 與 Search Console 連結：**
Search Console → 設定 → 關聯 → Google Analytics，選擇對應的 GA4 資源即可在 Search Console 中看到搜尋成效資料。

</details>
