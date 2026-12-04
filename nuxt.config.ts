import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  css: ['./app/assets/css/main.css'],

  vite: {
    plugins: [tailwindcss()],
    optimizeDeps: {
      // 預先打包：否則開發時第一次載入用到的頁面才發現依賴，Vite 會整頁重新載入
      include: ['gsap', 'gsap/ScrollTrigger']
    }
  },

  app: {
    head: {
      title: 'Syun | Portfolio', // 備用標題；各頁以 useSiteSeo 設定實際標題（見 shared/site.ts）
      charset: 'utf-8',
      viewport: 'width=device-width, initial-scale=1',
      htmlAttrs: { lang: 'zh-Hant' },
      link: [
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@100..900&family=Quantico:ital,wght@0,400;0,700;1,400;1,700&display=swap'
        },
        // 網站圖示「錯位 S」：SVG 為主，ICO（16 / 32 / 48）給不支援 SVG favicon 的瀏覽器，apple-touch-icon 給 iOS 主畫面
        // （ICO 標 sizes="32x32"，Chrome 才不會優先選 ICO 而忽略 SVG）
        { rel: 'icon', href: '/favicon.ico', sizes: '32x32' },
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
        // 文章 RSS 訂閱的自動偵測：閱讀器（Feedly 等）輸入網站網址即可找到 /rss.xml（server/routes/rss.xml.ts）
        { rel: 'alternate', type: 'application/rss+xml', title: 'Jhih-Syun Hu｜Articles', href: '/rss.xml' }
      ]
    }
  },

  // 伺服器端私密設定（只在 server/ 內可讀取，不會送到瀏覽器）。
  // 實際值由環境變數覆寫：NUXT_MAIL_USER / NUXT_MAIL_PASS / NUXT_MAIL_TO（見 .env.example）
  runtimeConfig: {
    mail: {
      user: '', // 寄件的 Gmail 帳號
      pass: '', // Gmail 應用程式密碼（非登入密碼）
      to: '' // 收件信箱；未設定時寄給 user 自己
    },
    // Instagram 貼文（Gallery）：NUXT_INSTAGRAM_*（見 .env.example）。
    // 未設定或取不到時，/api/gallery/posts 改回傳備用內容（server/fallback/instagram-posts.json）
    instagram: {
      userId: '', // Instagram 專業帳號編號（1784… 開頭）
      accessToken: '', // 存取權杖（EAA… 開頭，透過 Facebook 登入的 Instagram API）
      // App 編號與密鑰：用來自動檢查權杖效期、換成不會過期的粉專權杖（未設定則不自動維護，直接使用 accessToken）
      appId: '',
      appSecret: '',
      apiVersion: 'v27.0',
      limit: 12 // 取最新幾則貼文（Gallery 輪盤的長度依此而定）
    },
    // Behance 作品（Gallery Works）：公開帳號，免金鑰；可由 NUXT_BEHANCE_USERNAME 覆寫，設為空字串則改用備用內容。
    // 較早作品、描述、類別等手動補充見 server/content/behance-works.ts
    behance: {
      username: 'cj654vmp2069' // behance.net/ 後面的帳號
    },
    public: {
      // 正式網域（canonical、分享卡片、sitemap 的完整網址）：由 NUXT_PUBLIC_SITE_URL 覆寫；未設定時以目前請求的網址推算
      siteUrl: ''
    }
  },

  // 舊網址轉址：第一篇教學拆成基礎 / 進階兩篇後，原本的網址轉到基礎篇
  routeRules: {
    '/articles/text-scramble': { redirect: { to: '/articles/text-scramble-basic', statusCode: 301 } }
  },

  // 伺服器端的 data 儲存區（Gallery 的 Instagram / Behance 快取、Instagram 權杖狀態）：
  // 預設寫入 .data/kv，但 Vercel 的 Serverless 函式檔案系統是唯讀的，寫入會失敗；
  // 在 Vercel 上建置時（環境變數 VERCEL=1）改用記憶體，快取在同一個函式執行個體存活期間有效
  nitro: {
    storage: process.env.VERCEL ? { data: { driver: 'memory' } } : {}
  },

  // Google Analytics 4（nuxt-gtag）：用戶端載入 gtag.js。換頁與外連點擊由 GA4「加強型評估」自動追蹤；
  // 自訂事件以 useGtag() 送出（聯絡表單 generate_lead、履歷 file_download，見 README）。
  // 只在 Vercel 正式環境啟用（VERCEL_ENV 於建置時決定），本機開發與 Preview 部署不送資料，避免自己的瀏覽混進報表。
  // 評估 ID 會出現在網頁原始碼，屬公開資訊；可由 NUXT_PUBLIC_GTAG_ID 覆寫
  gtag: {
    enabled: process.env.VERCEL_ENV === 'production',
    id: 'G-ZS6E9HCJXL'
  },

  hooks: {
    // 不預先下載圖片與影片：Nuxt 預設會把頁面引用到的所有圖片 / 影片加上 <link rel="prefetch">，
    // 首頁因此一進來就下載手機與桌機兩套主視覺、作品區全部縮圖（約 12 MB），Gallery 則是兩支影片（約 6 MB），
    // 在手機網路上與首屏需要的資源搶頻寬（拖慢 Speed Insights 的 LCP）。
    // 這裡只移除預先下載的提示，圖片與影片照常在 <img> / <video> 用到時載入；字型、CSS、JS 不受影響
    'build:manifest': (manifest) => {
      const media = /\.(png|jpe?g|webp|avif|gif|svg|webm|mp4)$/i
      for (const chunk of Object.values(manifest)) {
        if (chunk.assets) chunk.assets = chunk.assets.filter((asset) => !media.test(asset))
      }
    }
  },

  modules: ['nuxt-svgo-loader', '@nuxt/eslint', 'nuxt-gtag', '@vercel/analytics', '@vercel/speed-insights']
})
