import type { Post } from './types'

/**
 * 前端 SEO 實戰系列（9/10）：優化 LCP、FCP 與 TTFB。
 * 讀者：讀過上一篇（seo-core-web-vitals），知道 LCP 的門檻與量測工具，想實際把載入速度改善的前端工程師。
 * 重點：先找出 LCP 元素，再依 web.dev 的四個子階段（TTFB、資源載入延遲、資源載入時間、元素轉譯延遲）逐段處理：
 * 伺服器與快取、讓 LCP 圖片盡早被發現（fetchpriority、不要 lazy-load、preload）、縮小圖片（格式、srcset / sizes）、
 * 轉譯阻塞資源（CSS、同步 JS、defer / async），以及網頁字型（font-display、preconnect、子集化與中文字型）。
 * 最後以本站首頁主視覺（picture 切換直式 / 橫式、去背 PNG、開場 loading）為例討論取捨，不宣稱實測數字。
 */

export const LCP_OBSERVER = `// 貼到 DevTools 主控台執行：buffered: true 會把載入至今的候選也一起列出
new PerformanceObserver((list) => {
  for (const entry of list.getEntries()) {
    // startTime 是該候選繪製完成的時間；最後一筆就是目前的 LCP
    console.log(Math.round(entry.startTime) + ' ms', entry.element, entry.url || '(文字)')
  }
}).observe({ type: 'largest-contentful-paint', buffered: true })`

export const ROUTE_RULES = `export default defineNuxtConfig({
  routeRules: {
    // 內容不常變的頁面：建置時就產生 HTML，從 CDN 直接回應
    '/': { prerender: true },
    '/resume': { prerender: true },
    // 文章頁：回應快取的 HTML，過期後在背景重新產生（stale-while-revalidate），最多每小時重算一次
    '/articles/**': { swr: 3600 }
  }
})`

export const CACHED_HANDLER = `// 外部 API 的結果在伺服器快取 10 分鐘：SSR 不必每次都等第三方回應
export default defineCachedEventHandler(
  async () => {
    return await $fetch('https://api.example.com/works')
  },
  { maxAge: 60 * 10 }
)`

export const LCP_IMAGE_HTML = `<!-- 首屏主視覺：不要 lazy、提高下載優先順序、寫上原始尺寸 -->
<img
  src="/images/hero-1200.webp"
  srcset="/images/hero-800.webp 800w, /images/hero-1200.webp 1200w, /images/hero-1920.webp 1920w"
  sizes="100vw"
  width="1920"
  height="1080"
  alt="站在城市夜景前的人物主視覺"
  fetchpriority="high"
/>

<!-- 首屏以下的圖片才使用 lazy-load -->
<img src="/images/work-1.webp" width="800" height="600" alt="作品截圖：活動網站首頁" loading="lazy" />`

export const PRELOAD_HTML = `<head>
  <!-- 情境一：LCP 圖片是 CSS 背景圖，preload scanner 掃 HTML 時看不到，用 preload 提前告知 -->
  <link rel="preload" as="image" href="/images/hero-bg.webp" fetchpriority="high" />

  <!-- 情境二：響應式圖片，用 imagesrcset / imagesizes，內容要和 img 的 srcset / sizes 完全一致 -->
  <link
    rel="preload"
    as="image"
    imagesrcset="/images/hero-800.webp 800w, /images/hero-1200.webp 1200w, /images/hero-1920.webp 1920w"
    imagesizes="100vw"
    fetchpriority="high"
  />
</head>`

export const NUXT_HERO = `<script setup lang="ts">
  import heroPc from '@/assets/images/hero-pc.webp'
  import heroM from '@/assets/images/hero-m.webp'

  // 打包後檔名含雜湊，直接用 import 進來的網址，preload 與 img 才會指向同一個檔案。
  // media 條件要和 <source> 一致，否則可能兩張都下載
  useHead({
    link: [
      { rel: 'preload', as: 'image', href: heroM, media: '(max-width: 767px)', fetchpriority: 'high' },
      { rel: 'preload', as: 'image', href: heroPc, media: '(min-width: 768px)', fetchpriority: 'high' }
    ]
  })
</script>

<template>
  <!-- 依斷點切換直式 / 橫式構圖（art direction），瀏覽器只會下載符合的那一張 -->
  <picture>
    <source media="(max-width: 767px)" :srcset="heroM" width="941" height="1672" />
    <img :src="heroPc" width="1672" height="941" alt="主視覺" fetchpriority="high" />
  </picture>
</template>`

export const FONT_GOOGLE = `<!-- 先和兩個網域建立連線；字型檔在 fonts.gstatic.com，字型屬於 CORS 請求，要加 crossorigin -->
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<!-- display=swap：字型載入前先用系統字顯示文字 -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400;700&display=swap" />`

export const FONT_SELF_HOST = `/* 自行託管的子集化字型：只用在標題 */
@font-face {
  font-family: 'Title Sans';
  src: url('/fonts/title-subset.woff2') format('woff2');
  font-weight: 700;
  font-display: swap;
}

h1,
h2 {
  /* 子集裡沒有的字，會自動改用後面的字型 */
  font-family: 'Title Sans', 'PingFang TC', 'Microsoft JhengHei', sans-serif;
}`

export const FONT_PRELOAD = `<!-- 首屏標題一定會用到的字型才 preload；字型的 preload 一律要加 crossorigin，否則會下載兩次 -->
<link rel="preload" as="font" type="font/woff2" href="/fonts/title-subset.woff2" crossorigin />`

export const FONT_SUBSET = `# 安裝 fonttools（內含 pyftsubset）與輸出 woff2 需要的 brotli
pip install fonttools brotli

# 只保留 chars.txt 裡出現的字（例如網站標題、導覽列、Logo 用到的字），輸出 woff2
pyftsubset NotoSansTC-Bold.ttf \\
  --text-file=chars.txt \\
  --layout-features='*' \\
  --flavor=woff2 \\
  --output-file=public/fonts/title-subset.woff2`

export const seoLcpFcpPost: Post = {
  id: 'post-0020',
  slug: 'seo-lcp-fcp',
  title: '優化 LCP、FCP 與 TTFB：從伺服器回應到首屏圖片與中文字型',
  excerpt:
    'LCP 慢不一定是圖片太大。把 LCP 拆成 TTFB、資源載入延遲、資源載入時間、元素轉譯延遲四段，逐一說明快取與 CDN、fetchpriority 與 preload、圖片格式與 srcset、轉譯阻塞資源，以及中文網頁字型的處理方式。',
  category: 'frontend',
  tags: ['SEO', 'Core Web Vitals', 'LCP', 'Performance', 'Nuxt'],
  author: { name: 'Jhih-Syun Hu' },
  publishedAt: '2026-12-04T10:00:00+08:00',
  status: 'draft',
  level: 3, // 中階：要懂瀏覽器載入流程、會看 DevTools 的 Network 與 Performance 面板
  series: { key: 'seo', title: '前端 SEO 實戰', part: 9 },
  content: {
    time: 1796349600000,
    version: '2.30.0',
    blocks: [
      {
        id: 'intro-1',
        type: 'paragraph',
        data: {
          text: '<a href="/articles/seo-core-web-vitals">上一篇</a>介紹了 Core Web Vitals 的定義與量測方式。三項指標中，LCP 通常是最多網站不及格的一項，也是最容易「憑感覺亂修」的一項：看到 LCP 慢，第一反應是把圖片壓小，壓完卻發現沒什麼改善。原因是 LCP 的時間由好幾段組成，圖片檔案大小只影響其中一段。'
        }
      },
      {
        id: 'intro-2',
        type: 'paragraph',
        data: {
          text: '本篇的做法是先找出 LCP 元素，再把它的時間拆成四個子階段，看哪一段占最多，就優先處理哪一段。FCP 與 TTFB 剛好是這條時間軸上的前兩個點，會一併說明。最後談網頁字型，這是中文網站特別容易吃虧的地方。'
        }
      },
      {
        id: 'h-find',
        type: 'header',
        data: { text: '先找出 LCP 元素', level: 2 }
      },
      {
        id: 'find-1',
        type: 'paragraph',
        data: {
          text: '優化之前，要先知道「LCP 是哪一個元素」。不要用猜的：設計師眼中最大的圖，不一定是瀏覽器認定的 LCP。可以當作 LCP 候選的元素有：'
        }
      },
      {
        id: 'find-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<code>&lt;img&gt;</code> 元素（動態 GIF 等以第一個影格計算）。',
            '<code>&lt;svg&gt;</code> 裡的 <code>&lt;image&gt;</code>（<code>&lt;svg&gt;</code> 本身與向量圖形不算）。',
            '<code>&lt;video&gt;</code> 的封面圖或第一個影格，取較早出現者。',
            '以 <code>url()</code> 設定背景圖的元素（漸層不算）。',
            '包含文字的區塊元素，例如標題、段落。'
          ]
        }
      },
      {
        id: 'find-2',
        type: 'paragraph',
        data: {
          text: '面積只計算在視窗內、實際看得到的部分；圖片若被縮小顯示，取顯示尺寸與原始尺寸較小者。另外，Chromium 系瀏覽器會排除幾種「看起來不像主要內容」的元素：<b><code>opacity: 0</code> 的元素</b>、<b>覆蓋整個視窗、被視為背景的元素</b>、以及<b>低資訊量的佔位圖</b>。使用者一旦點擊、捲動或按鍵，瀏覽器就停止產生新的 LCP 候選。'
        }
      },
      {
        id: 'find-3',
        type: 'paragraph',
        data: {
          text: '最直接的方法是用上一篇提到的 DevTools Performance 面板，即時指標上的 LCP 可以點擊定位到元素。也可以在主控台用 <code>PerformanceObserver</code> 列出所有候選：'
        }
      },
      {
        id: 'find-code',
        type: 'code',
        data: { language: 'js', filename: 'DevTools 主控台', code: LCP_OBSERVER }
      },
      {
        id: 'find-tip',
        type: 'warning',
        data: {
          tone: 'tip',
          title: '手機與桌機的 LCP 元素可能不同',
          message:
            '同一頁在桌機上 LCP 可能是主視覺圖，在手機上因為版面改成直排，變成標題文字或另一張圖。檢查時記得用裝置模擬切換到手機尺寸再看一次，因為 Google 主要參考的是行動版的數據。'
        }
      },
      {
        id: 'h-subparts',
        type: 'header',
        data: { text: 'LCP 的四個子階段', level: 2 }
      },
      {
        id: 'sub-1',
        type: 'paragraph',
        data: {
          text: 'web.dev 把 LCP 拆成四段連續的時間，四段加起來就是 LCP。每一段的成因與解法完全不同，所以這是整篇最重要的觀念：'
        }
      },
      {
        id: 'sub-table',
        type: 'table',
        data: {
          withHeadings: true,
          content: [
            ['子階段', '從哪裡到哪裡', '建議占比', '主要手段'],
            ['<b>TTFB</b>', '開始導覽 → 收到 HTML 第一個位元組', '約 40%', 'CDN、快取、預先產生、減少轉址'],
            [
              '<b>資源載入延遲</b>',
              'TTFB → 開始下載 LCP 資源',
              '&lt; 10%',
              '讓資源寫在 HTML 裡、fetchpriority、preload'
            ],
            ['<b>資源載入時間</b>', '開始下載 → 下載完成', '約 40%', '現代格式、正確尺寸、壓縮、CDN'],
            ['<b>元素轉譯延遲</b>', '下載完成 → 真正畫到畫面上', '&lt; 10%', '減少轉譯阻塞資源、避免 JS 才顯示內容']
          ]
        }
      },
      {
        id: 'sub-2',
        type: 'paragraph',
        data: {
          text: '理想狀況下，時間應該集中在「一定要花的」兩段：伺服器回應 HTML，以及下載圖片本身。中間兩段「等待」的時間越接近 0 越好。如果 LCP 是使用系統字型的文字，就不需要下載資源，中間兩段都是 0。實務上，很多網站的瓶頸其實落在資源載入延遲：瀏覽器很晚才發現要下載那張圖。'
        }
      },
      {
        id: 'sub-3',
        type: 'paragraph',
        data: {
          text: 'DevTools Performance 面板錄製後，Insights 會直接顯示 LCP 各階段的時間。要看真實使用者的分布，可以用<a href="/articles/seo-core-web-vitals">上一篇</a>提到的 <code>web-vitals/attribution</code>：<code>onLCP</code> 回報的 <code>attribution</code> 裡有 LCP 元素（<code>target</code>）與四段時間（<code>timeToFirstByte</code>、<code>resourceLoadDelay</code>、<code>resourceLoadDuration</code>、<code>elementRenderDelay</code>）。這四段的建議占比是參考值，用來判斷哪一段明顯不合理，不必硬壓到剛好符合比例。'
        }
      },
      {
        id: 'h-ttfb',
        type: 'header',
        data: { text: '第一段：縮短 TTFB', level: 2 }
      },
      {
        id: 'ttfb-1',
        type: 'paragraph',
        data: {
          text: 'TTFB 包含轉址、DNS 查詢、建立連線、TLS 交握，以及伺服器產生 HTML 的時間，門檻是 P75 ≤ 0.8 秒。TTFB 慢，後面所有指標都會跟著慢，而且前端程式再怎麼優化都救不回來。常見原因與對策：'
        }
      },
      {
        id: 'ttfb-table',
        type: 'table',
        data: {
          withHeadings: true,
          content: [
            ['原因', '對策'],
            [
              '每次請求都在伺服器即時渲染（SSR），且要等資料庫或外部 API',
              '能預先產生的頁面改成 prerender；會變動的用 swr / isr 快取；外部資料在伺服器端快取'
            ],
            ['伺服器離使用者太遠', '使用 CDN 從邊緣節點回應；Serverless 函式的區域設在靠近主要訪客的地方'],
            [
              '多次轉址（http → https → www → 結尾斜線）',
              '站內連結、canonical、sitemap 都直接寫最終網址，轉址只留一次'
            ],
            ['資料請求一個等一個', '彼此不相依的請求用 <code>Promise.all</code> 同時發出'],
            [
              '網址帶有獨特的查詢參數（例如廣告追蹤碼）導致 CDN 快取不命中',
              '設定 CDN 在計算快取鍵時忽略不影響內容的參數'
            ]
          ]
        }
      },
      {
        id: 'ttfb-2',
        type: 'paragraph',
        data: {
          text: '在 Nuxt 裡，<a href="/articles/seo-rendering">渲染方式</a>那篇介紹過的 <code>routeRules</code> 就是調整 TTFB 最有效的工具。內容不常變的頁面直接預先產生，HTML 從 CDN 回應，幾乎不需要伺服器運算；更新頻率較高的頁面用 <code>swr</code>，使用者拿到的是快取，重新產生在背景進行：'
        }
      },
      {
        id: 'ttfb-code',
        type: 'code',
        data: { language: 'ts', filename: 'nuxt.config.ts（示意）', code: ROUTE_RULES }
      },
      {
        id: 'ttfb-3',
        type: 'paragraph',
        data: {
          text: '頁面必須即時渲染時，就盡量讓渲染過程不必等待。最常見的拖累是 SSR 時呼叫外部 API：對方慢一秒，你的 TTFB 就多一秒。把結果在伺服器快取起來，大部分請求就能直接回應。本站 Gallery 頁的 Instagram 與 Behance 資料也是同樣的思路，先存在伺服器端的快取，不讓每次請求都等第三方回應：'
        }
      },
      {
        id: 'ttfb-cache',
        type: 'code',
        data: { language: 'ts', filename: 'server/api/works.get.ts', code: CACHED_HANDLER }
      },
      {
        id: 'ttfb-tip',
        type: 'warning',
        data: {
          tone: 'tip',
          title: '靜態資源的快取',
          message:
            'Nuxt 打包後的 JS、CSS 與 <code>assets/</code> 裡的圖片放在 <code>/_nuxt/</code>，檔名含雜湊值，內容一變檔名就變，所以預設就設定了長期快取。放在 <code>public/</code> 的檔案沒有雜湊，修改後檔名不變，快取時間不宜過長。這也是首屏重要圖片建議放在 <code>assets/</code> 並用 <code>import</code> 引入的原因之一。'
        }
      },
      {
        id: 'h-discover',
        type: 'header',
        data: { text: '第二段：讓 LCP 圖片盡早被發現', level: 2 }
      },
      {
        id: 'disc-1',
        type: 'paragraph',
        data: {
          text: '瀏覽器收到 HTML 時，會有一個 <b>preload scanner</b> 先快速掃過整份原始碼，把看到的 <code>&lt;img&gt;</code>、<code>&lt;link&gt;</code>、<code>&lt;script&gt;</code> 提早排入下載，不必等 HTML 完整解析。所以 LCP 圖片只要直接寫在 HTML 的 <code>&lt;img&gt;</code> 裡，通常很早就會開始下載。資源載入延遲會變長，多半是以下情況：'
        }
      },
      {
        id: 'disc-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b>圖片寫在 CSS 的 <code>background-image</code></b>：要等 CSS 下載、解析並計算樣式後，瀏覽器才知道需要這張圖。',
            '<b>圖片由 JavaScript 產生</b>：例如純用戶端渲染的元件、輪播套件初始化後才插入 <code>&lt;img&gt;</code>，或用 <code>data-src</code> 自己實作的延遲載入。',
            '<b>對首屏圖片使用 <code>loading="lazy"</code></b>：瀏覽器會等到版面計算完、確認圖片在視窗內才下載，這一定會增加延遲。',
            '<b>優先順序太低</b>：瀏覽器一開始無法確定哪張圖在首屏，圖片預設多以較低的優先順序排隊，可能被其他資源搶走頻寬。'
          ]
        }
      },
      {
        id: 'disc-2',
        type: 'paragraph',
        data: {
          text: '對應的做法很單純：LCP 圖片用 <code>&lt;img&gt;</code> 寫在 HTML 裡、不要 lazy、加上 <code>fetchpriority="high"</code> 告訴瀏覽器這張最重要。首屏以下的圖片再使用 <code>loading="lazy"</code>：'
        }
      },
      {
        id: 'disc-code',
        type: 'code',
        data: { language: 'html', filename: 'HTML', code: LCP_IMAGE_HTML }
      },
      {
        id: 'disc-3',
        type: 'paragraph',
        data: {
          text: '<code>fetchpriority</code> 目前 Chrome、Safari、Firefox 都已支援。它的效果來自「相對」：只標一兩張真正的首屏重點才有意義，如果每張圖都標 high，等於沒有標。反過來，輪播裡一開始看不到的第二、三張圖，可以標 <code>fetchpriority="low"</code>，把頻寬讓給第一張。'
        }
      },
      {
        id: 'disc-4',
        type: 'paragraph',
        data: {
          text: '如果 LCP 圖片無法寫在 HTML 裡（例如設計上就是 CSS 背景圖），用 <code>&lt;link rel="preload"&gt;</code> 在 <code>&lt;head&gt;</code> 提前告訴瀏覽器。響應式圖片則要用 <code>imagesrcset</code> 與 <code>imagesizes</code>，規則和 <code>&lt;img&gt;</code> 不一致的話，瀏覽器會下載兩張不同尺寸的圖：'
        }
      },
      {
        id: 'disc-preload',
        type: 'code',
        data: { language: 'html', filename: 'HTML', code: PRELOAD_HTML }
      },
      {
        id: 'disc-nuxt-1',
        type: 'paragraph',
        data: {
          text: '在 Nuxt 裡，放在 <code>assets/</code> 的圖片經過打包後檔名會加上雜湊，preload 不能手寫路徑，要用 <code>import</code> 進來的變數。用 <code>&lt;picture&gt;</code> 依斷點切換不同構圖時，preload 的 <code>media</code> 要和 <code>&lt;source&gt;</code> 的條件互斥且一致：'
        }
      },
      {
        id: 'disc-nuxt',
        type: 'code',
        data: { language: 'vue', filename: 'app/pages/index.vue（示意）', code: NUXT_HERO }
      },
      {
        id: 'disc-preload-warning',
        type: 'warning',
        data: {
          tone: 'warning',
          title: 'preload 不是越多越好',
          message:
            'preload 的資源會以高優先順序搶在其他資源前下載。preload 太多，反而會拖慢 CSS 等真正阻塞轉譯的資源，讓 FCP 變差；preload 了卻沒用到，瀏覽器主控台也會出現警告。圖片已經寫在 HTML 的 <code>&lt;img&gt;</code> 裡時，通常加 <code>fetchpriority="high"</code> 就夠了，不必再 preload。'
        }
      },
      {
        id: 'h-size',
        type: 'header',
        data: { text: '第三段：縮短圖片下載時間', level: 2 }
      },
      {
        id: 'size-1',
        type: 'paragraph',
        data: {
          text: '圖片開始下載後，花多久取決於檔案大小與網路速度。網路速度無法控制，能做的就是讓檔案變小，並且只下載裝置需要的尺寸：'
        }
      },
      {
        id: 'size-table',
        type: 'table',
        data: {
          withHeadings: true,
          content: [
            ['做法', '說明'],
            [
              '<b>現代格式</b>',
              'WebP 與 AVIF 在相近畫質下通常比 JPEG、PNG 小很多，兩者都支援透明背景，所有主流瀏覽器都已支援'
            ],
            [
              '<b>尺寸符合顯示大小</b>',
              '顯示寬度 400px 的地方放 3000px 的原圖，是最常見的浪費；考慮高解析度螢幕，準備 1～2 倍即可'
            ],
            [
              '<b>srcset 與 sizes</b>',
              'srcset 列出不同寬度的檔案，sizes 告訴瀏覽器圖片在版面上會占多寬，瀏覽器據此挑出最適合的檔案'
            ],
            [
              '<b>picture 切換構圖</b>',
              '手機與桌機需要不同裁切時，用 <code>&lt;source media&gt;</code> 指定，瀏覽器只下載符合條件的那一張'
            ],
            ['<b>適當的壓縮品質</b>', '照片類圖片的品質設在 70～80 左右，肉眼通常看不出差別；實際數值依圖片內容調整'],
            ['<b>CDN 與同網域</b>', '圖片放在另一個網域需要額外建立連線；用圖片 CDN 可以依裝置自動輸出合適的格式與尺寸']
          ]
        }
      },
      {
        id: 'size-2',
        type: 'paragraph',
        data: {
          text: '<code>sizes</code> 是最常被寫錯的屬性。省略時預設為 <code>100vw</code>，如果圖片實際上只占版面一半寬，瀏覽器就會下載比需要大一倍的檔案。寫法是「媒體條件＋寬度」由上往下比對，例如 <code>sizes="(min-width: 1024px) 50vw, 100vw"</code> 代表桌機占一半寬、其他情況占滿版。'
        }
      },
      {
        id: 'size-nuxt',
        type: 'paragraph',
        data: {
          text: '手動產生每種尺寸與格式很耗工。Nuxt 官方的 <code>@nuxt/image</code> 模組可以代勞：<code>&lt;NuxtImg&gt;</code> 依 <code>sizes</code> 自動產生 srcset，設定 <code>format</code> 轉成 WebP 或 AVIF，加上 <code>preload</code> 會在 head 輸出對應的 preload 標籤。部署在 Vercel、Netlify 或 Cloudflare 時，還能直接使用平台的圖片最佳化服務。'
        }
      },
      {
        id: 'h-render',
        type: 'header',
        data: { text: '第四段：消除元素轉譯延遲', level: 2 }
      },
      {
        id: 'render-1',
        type: 'paragraph',
        data: {
          text: '圖片下載完了，卻還沒出現在畫面上，這段等待就是元素轉譯延遲。原因通常是瀏覽器「還不能畫」或「被要求先不要畫」：'
        }
      },
      {
        id: 'render-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b>CSS 還沒下載完</b>：外部樣式表會阻塞轉譯，瀏覽器在 CSS 準備好之前不會繪製任何東西。CSS 檔案過大或放在較慢的第三方網域，圖片再快也得等。',
            '<b><code>&lt;head&gt;</code> 裡的同步 JavaScript</b>：會暫停 HTML 解析，後面的內容都要等它下載、執行完。',
            '<b>內容要等 JavaScript 才顯示</b>：純用戶端渲染的頁面，要等框架載入、取得資料、渲染完才有內容。這也是<a href="/articles/seo-rendering">渲染方式</a>那篇建議使用 SSR 或預先產生的原因之一。',
            '<b>進場動畫先把元素隱藏</b>：主視覺先設成 <code>opacity: 0</code> 再淡入，透明期間不算 LCP 候選，LCP 會被推遲到淡入開始之後。A/B 測試工具為了避免閃爍而先隱藏整頁的做法，也有同樣的問題。',
            '<b>主執行緒被長任務占住</b>：大量 JavaScript 正在執行時，瀏覽器沒有空檔繪製畫面。'
          ]
        }
      },
      {
        id: 'render-2',
        type: 'paragraph',
        data: {
          text: 'JavaScript 的部分，原則是首屏用不到的腳本都不要阻塞解析。<code>defer</code> 與 <code>async</code> 的差別如下：'
        }
      },
      {
        id: 'render-table',
        type: 'table',
        data: {
          withHeadings: true,
          content: [
            ['寫法', '下載時阻塞解析', '執行時機', '執行順序', '適合'],
            ['一般 <code>&lt;script&gt;</code>', '會', '下載完立刻', '依出現順序', '幾乎不需要，必要時放在 body 最後'],
            ['<code>defer</code>', '不會', 'HTML 解析完成後', '依出現順序', '自己的主程式、有相依關係的腳本'],
            ['<code>async</code>', '不會', '下載完立刻（可能中斷解析）', '不保證', '獨立的第三方腳本，例如分析工具'],
            ['<code>type="module"</code>', '不會', '同 defer', '依出現順序', '現代打包工具的輸出（Nuxt、Vite 預設）']
          ]
        }
      },
      {
        id: 'render-3',
        type: 'paragraph',
        data: {
          text: 'CSS 的部分，目標是讓「首屏需要的樣式」盡快就緒：移除沒用到的 CSS、壓縮檔案；首屏版面需要的少量樣式可以直接內嵌在 <code>&lt;head&gt;</code> 的 <code>&lt;style&gt;</code>，其餘延後載入。內嵌的樣式無法被瀏覽器快取，只適合少量的關鍵樣式。'
        }
      },
      {
        id: 'render-nuxt',
        type: 'warning',
        data: {
          tone: 'note',
          title: 'Nuxt 已經幫你處理了大部分',
          message:
            'Nuxt 的 SSR 會把頁面內容直接輸出在 HTML 裡，用戶端的 JavaScript 以 <code>type="module"</code> 載入，不會阻塞解析；元件的樣式也會依頁面拆分。所以在 Nuxt 專案裡，元素轉譯延遲常見的來源反而是自己加的東西：在 <code>app.head</code> 裡同步載入的第三方腳本、過大的全域 CSS，或是「等 <code>onMounted</code> 才把主視覺顯示出來」的進場動畫。'
        }
      },
      {
        id: 'h-fcp',
        type: 'header',
        data: { text: 'FCP：讓使用者盡快看到「有東西」', level: 2 }
      },
      {
        id: 'fcp-1',
        type: 'paragraph',
        data: {
          text: 'FCP 是畫面第一次出現任何內容的時間，門檻是 P75 ≤ 1.8 秒。它不是 Core Web Vitals，但代表使用者第一次得到「頁面有在載入」的回饋，FCP 遲遲不出現，使用者面對的就是一片白畫面。'
        }
      },
      {
        id: 'fcp-2',
        type: 'paragraph',
        data: {
          text: 'FCP 與 LCP 的優化大部分重疊：TTFB 決定了 FCP 的下限，轉譯阻塞的 CSS 與同步 JavaScript 決定了瀏覽器什麼時候能開始畫。兩者的差距則可以用來判斷問題位置：'
        }
      },
      {
        id: 'fcp-table',
        type: 'table',
        data: {
          withHeadings: true,
          content: [
            ['狀況', '可能的原因'],
            ['TTFB 正常，FCP 很慢', '轉譯阻塞資源太多或太大：外部 CSS、head 裡的同步腳本、阻塞的網頁字型'],
            ['FCP 很快，LCP 慢很多', 'LCP 資源被發現得太晚、檔案太大，或元素被 JavaScript、動畫延後顯示'],
            ['FCP 與 LCP 幾乎同時', '通常是好事，代表首屏內容一次到位；但若兩者都慢，先看 TTFB']
          ]
        }
      },
      {
        id: 'h-fonts',
        type: 'header',
        data: { text: '網頁字型：font-display、preconnect 與中文字型', level: 2 }
      },
      {
        id: 'font-1',
        type: 'paragraph',
        data: {
          text: '網頁字型會影響文字的顯示時機。如果 LCP 元素是標題文字，而標題用了網頁字型，字型的下載就成了 LCP 路徑的一部分。<code>font-display</code> 決定字型還沒載好時，瀏覽器要怎麼處理文字：'
        }
      },
      {
        id: 'font-table',
        type: 'table',
        data: {
          withHeadings: true,
          content: [
            ['值', '字型未載入時', '載入後', '適合'],
            [
              '<code>block</code>',
              '文字隱形，最長約 3 秒',
              '換成網頁字型',
              '圖示字型等「顯示錯字型比不顯示更糟」的情況'
            ],
            ['<code>swap</code>', '立刻用備用字型顯示', '隨時換成網頁字型', '品牌字型很重要、且能接受替換瞬間的變化'],
            [
              '<code>fallback</code>',
              '極短暫隱形（約 100 毫秒）後用備用字型',
              '約 3 秒內載入才替換，太晚就不換',
              '內文：兼顧顯示速度與一致性'
            ],
            [
              '<code>optional</code>',
              '極短暫隱形後用備用字型',
              '只有很快載入才使用，否則本次造訪不換',
              '最在意速度與版面穩定的情況'
            ],
            ['<code>auto</code>', '由瀏覽器決定，多數行為接近 block', '—', '不建議依賴']
          ]
        }
      },
      {
        id: 'font-2',
        type: 'paragraph',
        data: {
          text: '一般建議避免 <code>block</code> 與 <code>auto</code>，讓文字在字型載入前就能以備用字型顯示。使用 Google Fonts 時，網址加上 <code>display=swap</code> 即可；另外用 <code>preconnect</code> 提前和字型網域建立連線，省下 DNS 與 TLS 交握的時間。本站在 <code>nuxt.config.ts</code> 的 <code>app.head</code> 也是這樣載入 Noto Sans TC 與 Quantico：'
        }
      },
      {
        id: 'font-google',
        type: 'code',
        data: { language: 'html', filename: 'HTML', code: FONT_GOOGLE }
      },
      {
        id: 'h-fonts-cjk',
        type: 'header',
        data: { text: '中文字型為什麼特別麻煩', level: 3 }
      },
      {
        id: 'cjk-1',
        type: 'paragraph',
        data: {
          text: '英文字型只需要幾百個字符，檔案通常只有幾十 KB；繁體中文字型動輒上萬個字，單一字重就可能好幾 MB。整個檔案下載完才能顯示，在手機網路上是無法接受的。處理方式有幾種：'
        }
      },
      {
        id: 'cjk-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b>使用 Google Fonts</b>：Google Fonts 會把中日韓字型切成許多小檔，每個檔以 <code>unicode-range</code> 標示涵蓋哪些字，瀏覽器只下載頁面上實際用到的字所在的分片。這是最省事的做法，缺點是字型放在第三方網域，需要額外建立連線。',
            '<b>只請求用到的字重</b>：網址寫 <code>wght@400;700</code>，而不是 100 到 900 全部要；可變字型（variable font）則是一個檔涵蓋整個字重範圍，兩種方式各有取捨，量一下實際下載量再決定。',
            '<b>只在標題使用網頁字型</b>：內文改用系統字型（蘋方、微軟正黑體、Noto Sans CJK），閱讀體驗幾乎不受影響，又能省下大部分字型流量。',
            '<b>子集化後自行託管</b>：Logo、標題等字數固定的地方，可以用工具只保留用到的字，檔案常常能從數 MB 降到幾十 KB。'
          ]
        }
      },
      {
        id: 'cjk-subset',
        type: 'code',
        data: { language: 'bash', filename: '終端機', code: FONT_SUBSET }
      },
      {
        id: 'cjk-2',
        type: 'paragraph',
        data: {
          text: '子集化後的字型自行託管，在 <code>@font-face</code> 宣告，<code>font-family</code> 後面接上系統字型作為備援。子集裡沒有的字，瀏覽器會自動改用下一個字型顯示。如果這個字型確定用在首屏的 LCP 標題上，可以再加上 preload：'
        }
      },
      {
        id: 'cjk-css',
        type: 'code',
        data: { language: 'css', filename: 'CSS', code: FONT_SELF_HOST }
      },
      {
        id: 'cjk-preload',
        type: 'code',
        data: { language: 'html', filename: 'HTML', code: FONT_PRELOAD }
      },
      {
        id: 'cjk-warning',
        type: 'warning',
        data: {
          tone: 'warning',
          title: '子集化要留意內容會變的地方',
          message:
            '子集化只適合字數固定的文字。文章標題、使用者輸入的內容都會改變，新出現的字不在子集裡，就會變成「同一行字混用兩種字型」的狀況。另外，字型授權也要確認：Noto Sans TC 等開源字型（SIL Open Font License）允許修改與子集化，商業字型則依授權條款而定。'
        }
      },
      {
        id: 'cjk-cls',
        type: 'paragraph',
        data: {
          text: '使用 <code>swap</code> 時，備用字型與網頁字型的字寬、行高不同，替換的瞬間文字會重新排版，可能造成版面位移。這屬於 CLS 的範疇，下一篇會介紹如何用 <code>size-adjust</code> 讓兩者的尺寸接近。'
        }
      },
      {
        id: 'h-case',
        type: 'header',
        data: { text: '以本站首頁主視覺為例', level: 2 }
      },
      {
        id: 'case-1',
        type: 'paragraph',
        data: {
          text: '最後拿本站首頁的第一幕當例子，說明這些觀念怎麼套用到實際的設計上。這個主視覺有幾個特點：滿版大圖、桌機與手機使用不同構圖的兩張圖、上方疊了一張同尺寸的人物去背圖（用來做文字穿過人物的前後景效果），而且每次完整載入頁面時，都會先播放約 3 秒的開場 loading 動畫。'
        }
      },
      {
        id: 'case-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b>做得好的地方</b>：主視覺直接寫在 Vue 模板裡、隨 SSR 輸出在 HTML 中，preload scanner 一開始就看得到；用 <code>&lt;picture&gt;</code> 與 <code>&lt;source media&gt;</code> 切換直式與橫式構圖，瀏覽器只下載符合的那一張；底圖使用 WebP；圖片放在 <code>assets/</code>，打包後檔名含雜湊、可以長期快取。',
            '<b>可以再改善的地方</b>：人物去背圖目前是 PNG，桌機與手機版各約 600 KB 與 900 KB，換成同樣支援透明背景的 WebP 或 AVIF，檔案通常能小很多；首屏的圖片可以加上 <code>fetchpriority="high"</code>；<code>&lt;img&gt;</code> 與 <code>&lt;source&gt;</code> 也可以補上 <code>width</code>、<code>height</code>。',
            '<b>LCP 元素不一定是主視覺</b>：主視覺是覆蓋整個視窗的圖片，Chromium 可能把它視為背景而不列入 LCP 候選；開場遮罩上的 loading 文字也可能成為候選。被遮罩蓋住的元素何時算繪製，牽涉瀏覽器的實作細節，與其推測，不如用 Performance 面板實際看一次。'
          ]
        }
      },
      {
        id: 'case-2',
        type: 'paragraph',
        data: {
          text: '開場動畫是刻意的設計：它建立品牌印象，也替後面的大圖與 GSAP 動畫爭取載入時間。但 Core Web Vitals 量的是使用者實際看到內容的時間，如果實測發現 LCP 被綁在動畫結束的時間點，就要評估取捨。常見的折衷是只在首次造訪時播放完整動畫，同一次瀏覽的後續進站縮短或略過；或是讓動畫期間主內容已經可見、只用遮罩做部分覆蓋。作品集網站重視第一印象，保留動畫完全合理，重點是「知道代價是什麼」再做決定。'
        }
      },
      {
        id: 'next',
        type: 'paragraph',
        data: {
          text: '載入速度處理完，接下來是另外兩項指標。系列最後一篇<a href="/articles/seo-cls-inp">優化 CLS 與 INP</a>會說明版面位移的計算方式與常見原因、字型替換時的 <code>size-adjust</code>，以及互動延遲的三個階段、如何拆分長任務，還有使用 GSAP 這類動畫函式庫時要注意的地方。'
        }
      }
    ]
  }
}
