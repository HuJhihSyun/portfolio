import type { Post } from './types'

/**
 * 前端 SEO 實戰系列（7/10）：渲染方式與 JavaScript SEO。
 * 讀者：寫過 Vue SPA 或 Nuxt、聽過 SSR 但說不清楚它和 SEO 的關係，或遇過「分享卡片抓不到」「Google 沒收錄」的前端工程師。
 * 重點：CSR / SSR / SSG / ISR 的差別、Googlebot 的爬取 → 轉譯 → 索引與轉譯佇列、社群平台與多數爬蟲不執行 JS、
 * SPA 常見問題（hash 路由、客戶端才設定 meta、軟 404）、Nuxt 的 SSR 與 routeRules、hydration 的效能取捨、檢查方法。
 * 事實以 Google Search Central 的 JavaScript SEO 文件為準：狀態碼 200 的頁面會排入轉譯佇列、
 * 原始 HTML 有 noindex 時可能跳過轉譯、不要用片段（#）載入不同內容、動態轉譯是權宜之計而非長期方案。
 * AI 爬蟲是否執行 JS 引用 Vercel 2024 年底的觀測，寫法保守。
 */

export const R_CSR_SOURCE = `<!-- 一般 Vue SPA（Vite 建置）的「檢視網頁原始碼」：內容全部要等 JS 執行後才產生 -->
<!doctype html>
<html lang="zh-Hant">
  <head>
    <meta charset="UTF-8" />
    <title>Syun Portfolio</title>
    <script type="module" crossorigin src="/assets/index-B4x9kQ2a.js"></script>
    <link rel="stylesheet" crossorigin href="/assets/index-Cq1mZ0sd.css" />
  </head>
  <body>
    <div id="app"></div>
  </body>
</html>`

export const R_SSR_SOURCE = `<!-- Nuxt（SSR）的「檢視網頁原始碼」：標題、meta、內文都已經在 HTML 裡 -->
<!doctype html>
<html lang="zh-Hant">
  <head>
    <meta charset="utf-8" />
    <title>結構化資料 JSON-LD：讓搜尋引擎看懂你的頁面｜Jhih-Syun Hu</title>
    <meta name="description" content="用 schema.org 詞彙與 JSON-LD 告訴搜尋引擎…" />
    <meta property="og:image" content="https://example.com/og-image.jpg" />
    <link rel="canonical" href="https://example.com/articles/seo-json-ld" />
    <script type="application/ld+json">{"@context":"https://schema.org","@type":"BlogPosting",…}</script>
  </head>
  <body>
    <div id="__nuxt">
      <main>
        <article>
          <h1>結構化資料 JSON-LD：讓搜尋引擎看懂你的頁面</h1>
          <p>前幾篇處理的 title、meta description…</p>
        </article>
      </main>
    </div>
    <script type="module" src="/_nuxt/entry.DkP3x1.js"></script>
  </body>
</html>`

export const R_SPA_META = `// Vue SPA：在瀏覽器端才設定標題與分享資訊
onMounted(async () => {
  const post = await fetch(\`/api/posts/\${route.params.slug}\`).then((res) => res.json())
  document.title = post.title
  document.querySelector('meta[property="og:title"]')?.setAttribute('content', post.title)
})
// Googlebot 轉譯後看得到新的 title；
// 但 Facebook、LINE、Slack 的爬蟲只讀伺服器回傳的 HTML，分享卡片永遠是 index.html 裡的預設標題`

export const R_SPA_404 = `// Vue Router：找不到的網址顯示 404 元件，但伺服器回的仍是 200（index.html）→ 軟 404
const routes = [
  // …其他路由
  { path: '/:pathMatch(.*)*', name: 'not-found', component: NotFound }
]

// 做法一：在 404 畫面用 JS 加上 noindex，告訴 Google 不要索引這一頁
// NotFound.vue
onMounted(() => {
  const meta = document.createElement('meta')
  meta.name = 'robots'
  meta.content = 'noindex'
  document.head.appendChild(meta)
})

// 做法二：導向一個伺服器真的會回 404 狀態碼的網址（需要伺服器或主機平台設定）
// router.beforeEach((to) => { if (to.name === 'not-found') window.location.href = '/not-found' })`

export const R_NUXT_404 = `<script setup lang="ts">
  // 本站文章頁（精簡自 app/pages/articles/[slug].vue）：找不到文章時丟出 404
  // 伺服器端渲染時，這個請求的 HTTP 狀態碼就是 404，並顯示 app/error.vue
  const route = useRoute()
  const post = getPost(String(route.params.slug))
  if (!post) {
    throw createError({ statusCode: 404, statusMessage: 'Article not found', fatal: true })
  }
</script>`

export const R_NUXT_FETCH = `<script setup lang="ts">
  const route = useRoute()

  // 錯誤：onMounted 只在瀏覽器執行，伺服器輸出的 HTML 裡沒有文章內容，也沒有正確的 title
  // const post = ref(null)
  // onMounted(async () => {
  //   post.value = await $fetch(\`/api/posts/\${route.params.slug}\`)
  // })

  // 正確：useFetch 在伺服器端就會執行並等待結果，資料一併寫進 HTML；
  // 取得的資料也會隨頁面送到瀏覽器（payload），hydration 時不必再請求一次
  const { data: post } = await useFetch(\`/api/posts/\${route.params.slug}\`)

  useSeoMeta({
    title: () => post.value?.title,
    description: () => post.value?.excerpt
  })
</script>

<template>
  <article v-if="post">
    <h1>{{ post.title }}</h1>
    <ArticleBody :blocks="post.blocks" />

    <!-- ClientOnly 裡的內容不會出現在伺服器輸出的 HTML：適合留言區、依瀏覽器狀態顯示的元件，不要放主要內容 -->
    <ClientOnly>
      <CommentList :slug="post.slug" />
    </ClientOnly>
  </article>
</template>`

export const R_ROUTE_RULES = `export default defineNuxtConfig({
  routeRules: {
    // 首頁與關於頁：內容很少變動，建置時就產生 HTML（SSG）
    '/': { prerender: true },
    '/resume': { prerender: true },

    // 文章頁：第一次被請求時渲染，之後放在 CDN 快取，直到下次部署（Vercel / Netlify 支援 isr）
    '/articles/**': { isr: true },

    // 文章列表：快取 10 分鐘，過期後先回舊的、背景重新產生（stale-while-revalidate）
    '/articles': { swr: 600 },

    // 後台：不需要被搜尋，關閉 SSR，只在瀏覽器渲染
    '/admin/**': { ssr: false },

    // 舊網址轉址（本站實際的設定）
    '/articles/text-scramble': { redirect: { to: '/articles/text-scramble-basic', statusCode: 301 } }
  }
})`

export const R_LAZY_HYDRATION = `<template>
  <!-- 文章內文：伺服器端渲染，正常 hydration -->
  <ArticleBody :blocks="post.blocks" />

  <!-- 在頁面下方的元件：HTML 照樣由伺服器輸出（爬蟲讀得到），
       但等捲動到可視範圍才下載 JS 並 hydration，減少首次載入要執行的程式 -->
  <LazyRelatedPosts :tags="post.tags" hydrate-on-visible />

  <!-- 純展示、不需要互動的元件：永遠不 hydration -->
  <LazySiteFooter hydrate-never />
</template>`

export const R_CURL = `# 看伺服器回傳的原始 HTML（和社群平台爬蟲看到的一樣）
curl -s https://example.com/articles/seo-json-ld | grep -o '<title>.*</title>'

# 確認關鍵內容是否在原始 HTML 裡
curl -s https://example.com/articles/seo-json-ld | grep -c 'application/ld+json'

# 確認 HTTP 狀態碼（不存在的網址應該是 404，不是 200）
curl -s -o /dev/null -w '%{http_code}\\n' https://example.com/articles/not-exist`

export const seoRenderingPost: Post = {
  id: 'post-0018',
  slug: 'seo-rendering',
  title: '渲染方式與 JavaScript SEO：CSR、SSR、SSG 與 Nuxt 的選擇',
  excerpt:
    '同樣的 Vue 頁面，用 CSR 或 SSR 渲染，爬蟲拿到的 HTML 可能天差地遠。說明 Googlebot 如何處理 JavaScript、分享卡片為何抓不到、SPA 常見的 SEO 問題，以及 Nuxt 的 SSR 與 routeRules。',
  category: 'frontend',
  tags: ['SEO', 'SSR', 'Nuxt', 'JavaScript', 'Vue'],
  author: { name: 'Jhih-Syun Hu' },
  publishedAt: '2026-12-04T10:00:00+08:00',
  status: 'draft',
  level: 3, // 中階：需要理解前後端渲染的流程與 Nuxt 的設定
  series: { key: 'seo', title: '前端 SEO 實戰', part: 7 },
  content: {
    time: 1796349600000,
    version: '2.30.0',
    blocks: [
      {
        id: 'intro-1',
        type: 'paragraph',
        data: {
          text: '用 Vue CLI 或 Vite 建立一個 SPA，上線後在瀏覽器按右鍵「檢視網頁原始碼」，常會看到這樣的畫面：整份 HTML 只有一個空的 <code>&lt;div id="app"&gt;</code> 和一支 JavaScript。畫面上的標題、文章、圖片、連結，全部都是 JavaScript 下載並執行之後才產生的。'
        }
      },
      {
        id: 'intro-code',
        type: 'code',
        data: { language: 'html', filename: 'Vue SPA 的原始碼', code: R_CSR_SOURCE }
      },
      {
        id: 'intro-2',
        type: 'paragraph',
        data: {
          text: '前一篇整理的語意化結構、標題、alt 與連結，在這份 HTML 裡一個都沒有。搜尋引擎要看到它們，就得自己執行 JavaScript；而 Facebook、LINE 這些產生分享卡片的爬蟲，根本不會執行。這一篇要談的就是「HTML 在哪裡產生」這件事：不同渲染方式的差別、Googlebot 實際上怎麼處理 JavaScript、SPA 常見的 SEO 問題，以及用 Nuxt 時該怎麼設定。'
        }
      },
      {
        id: 'h-modes',
        type: 'header',
        data: { text: '四種渲染方式：CSR、SSR、SSG、ISR', level: 2 }
      },
      {
        id: 'modes-1',
        type: 'paragraph',
        data: { text: '差別在於「完整的 HTML 是在什麼時候、在哪裡產生的」：' }
      },
      {
        id: 'modes-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b>CSR（Client-Side Rendering，客戶端渲染）</b>：伺服器只回傳空殼 HTML，瀏覽器下載 JavaScript 後才產生內容。一般的 Vue / React SPA 就是這種。',
            '<b>SSR（Server-Side Rendering，伺服器端渲染）</b>：每次請求時，伺服器執行 Vue 元件、產生完整的 HTML 回傳；瀏覽器先顯示這份 HTML，再下載 JavaScript 接手互動（hydration）。',
            '<b>SSG（Static Site Generation，靜態網站產生）</b>：建置時就把每一頁渲染成 HTML 檔案，部署後直接當靜態檔案提供，也稱為預先渲染（prerender）。',
            '<b>ISR（Incremental Static Regeneration，增量靜態再生）</b>：介於 SSR 與 SSG 之間。頁面第一次被請求時渲染並快取在 CDN，之後的請求直接拿快取，過期或重新部署後再重新產生。'
          ]
        }
      },
      {
        id: 'modes-source',
        type: 'paragraph',
        data: { text: '用 SSR、SSG 或 ISR 時，「檢視網頁原始碼」看到的就是完整內容：' }
      },
      {
        id: 'modes-ssr-code',
        type: 'code',
        data: { language: 'html', filename: 'Nuxt（SSR）的原始碼', code: R_SSR_SOURCE }
      },
      {
        id: 'modes-table',
        type: 'table',
        data: {
          withHeadings: true,
          content: [
            ['', 'CSR', 'SSR', 'SSG', 'ISR'],
            ['HTML 產生時機', '瀏覽器執行 JS 後', '每次請求', '建置時', '第一次請求時，之後快取'],
            ['原始 HTML 有內容', '沒有', '有', '有', '有'],
            ['需要伺服器執行', '不需要（靜態主機即可）', '需要', '不需要', '需要支援的平台'],
            ['內容即時性', '即時', '即時', '要重新建置', '依快取時間或部署'],
            ['TTFB', '快（檔案小）', '受伺服器渲染速度影響', '最快', '命中快取時很快'],
            [
              '適合',
              '登入後的後台、工具型應用',
              '個人化或頻繁變動的頁面',
              '文件、部落格、行銷頁',
              '頁面多、偶爾更新的內容'
            ]
          ]
        }
      },
      {
        id: 'modes-2',
        type: 'paragraph',
        data: {
          text: '從 SEO 的角度，關鍵只有一個：<b>伺服器回傳的 HTML 裡有沒有內容</b>。SSR、SSG、ISR 都有，差別在於效能、成本與內容更新的方式；CSR 則要依賴爬蟲自己執行 JavaScript。這幾種方式也不是只能選一種，Nuxt 可以依路由混用，後面會說明。'
        }
      },
      {
        id: 'h-googlebot',
        type: 'header',
        data: { text: 'Googlebot 如何處理 JavaScript', level: 2 }
      },
      {
        id: 'googlebot-1',
        type: 'paragraph',
        data: {
          text: '<a href="/articles/seo-basics">第一篇</a>提到搜尋引擎的流程是「爬取 → 轉譯 → 索引 → 排名」，其中「轉譯（rendering）」就是執行 JavaScript 的階段。Google 的 JavaScript SEO 文件把處理流程分成三個階段：'
        }
      },
      {
        id: 'googlebot-list',
        type: 'list',
        data: {
          style: 'ordered',
          items: [
            '<b>爬取</b>：Googlebot 請求網址，先檢查 robots.txt 是否允許，再取得伺服器回傳的 HTML。原始 HTML 裡的 <code>&lt;a href&gt;</code> 會被加入待爬取的清單。',
            '<b>轉譯</b>：頁面排入<b>轉譯佇列</b>，等到資源允許時，由無頭（headless）Chromium 執行 JavaScript，產生轉譯後的 HTML。Google 表示，排隊時間可能是幾秒，也可能更久。',
            '<b>索引</b>：Google 用轉譯後的 HTML 進行索引，並從中找出新的連結，再送回爬取的流程。'
          ]
        }
      },
      {
        id: 'googlebot-2',
        type: 'paragraph',
        data: {
          text: 'Googlebot 使用的是持續更新的 Chromium（evergreen），現代的 JavaScript 語法與 Web API 大多都能執行，「Google 看不懂 JavaScript」早就不是事實。但「看得懂」不代表「沒有代價」，有幾個細節直接影響前端的寫法：'
        }
      },
      {
        id: 'googlebot-details',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b>不是每一頁都會轉譯</b>：Google 表示，HTTP 狀態碼為 200 的頁面都會排入轉譯佇列；非 200 的頁面（例如 404）可能跳過轉譯。',
            '<b>原始 HTML 的 <code>noindex</code> 會讓轉譯被跳過</b>：如果原始 HTML 寫了 <code>noindex</code>，Google 可能不會執行 JavaScript，所以「先寫 noindex，再用 JS 移除」是行不通的。想被索引的頁面，原始碼裡就不要有 <code>noindex</code>。',
            '<b>被 robots.txt 擋住的資源不會載入</b>：如果 JavaScript、CSS 或資料 API 的路徑被 <code>Disallow</code>，轉譯時拿不到，頁面內容就會不完整。',
            '<b>不會點擊、不會輸入</b>：需要點「展開」、切換分頁或捲動到某處才載入的內容，可能看不到。延遲載入請用 <code>IntersectionObserver</code> 或原生的 <code>loading="lazy"</code>，不要依賴 <code>scroll</code> 事件。',
            '<b>每次都是全新的瀏覽器狀態</b>：Googlebot 在不同頁面之間不保留 Cookie、<code>localStorage</code> 與 <code>sessionStorage</code>，也會拒絕定位、相機等權限要求。內容不能依賴這些狀態才顯示。',
            '<b>可能不遵守快取標頭</b>：轉譯服務可能用到快取過的舊 JS / CSS，檔名加上內容雜湊（Vite 與 Nuxt 建置預設就會這樣做）可以避免新舊檔案混用。'
          ]
        }
      },
      {
        id: 'googlebot-note',
        type: 'warning',
        data: {
          tone: 'note',
          title: '「兩波索引」是比喻，不是精確的規格',
          message:
            '過去 Google 曾用「兩波索引」形容這個流程：先用原始 HTML 索引，等轉譯完再補上 JS 產生的內容。後來 Google 的人員說明這是過度簡化的說法，實際上轉譯與索引是交錯進行的。對前端來說，結論沒有改變：<b>原始 HTML 裡就有的內容最可靠</b>，依賴 JavaScript 的內容可能比較晚、或在出錯時完全沒有被看到。'
        }
      },
      {
        id: 'h-other-bots',
        type: 'header',
        data: { text: '不是每個爬蟲都會執行 JavaScript', level: 2 }
      },
      {
        id: 'bots-1',
        type: 'paragraph',
        data: {
          text: '就算 Google 能處理 CSR，網路上讀取你網頁的也不只有 Googlebot。其他爬蟲執行 JavaScript 的能力差異很大，最常讓前端吃虧的是這幾類：'
        }
      },
      {
        id: 'bots-table',
        type: 'table',
        data: {
          withHeadings: true,
          content: [
            ['爬蟲', '會執行 JS 嗎', '影響'],
            ['Googlebot', '會（排入轉譯佇列）', '最終看得到，但較晚且可能出錯'],
            ['其他搜尋引擎（Bing 等）', '能力與頻率不一', '依賴 JS 的內容不保證被完整索引'],
            [
              '社群平台與通訊軟體（Facebook、LINE、X、Slack、Discord、LinkedIn）',
              '不會',
              '只讀原始 HTML 的 <code>og:</code> 標籤，客戶端設定的分享資訊完全無效'
            ],
            ['AI 相關的爬蟲', '多數只抓 HTML', '依賴 JS 的內容可能讀不到']
          ]
        }
      },
      {
        id: 'bots-2',
        type: 'paragraph',
        data: {
          text: '社群平台是最明確的例子：分享連結時，平台的爬蟲只會讀伺服器回傳的 HTML，從 <code>&lt;head&gt;</code> 取出 <a href="/articles/seo-open-graph">Open Graph</a> 標籤產生卡片，不會等 JavaScript 執行。所以 CSR 的網站不論分享哪一頁，卡片都是 <code>index.html</code> 裡寫死的那組標題與圖片。'
        }
      },
      {
        id: 'bots-3',
        type: 'paragraph',
        data: {
          text: 'AI 相關爬蟲的部分，根據 Vercel 在 2024 年底發表的爬蟲流量分析，OpenAI、Anthropic、Perplexity 等主要 AI 爬蟲當時都只抓取 HTML、不執行 JavaScript（使用 Google 基礎設施的 Gemini 例外）。這類爬蟲的行為變化很快，但「原始 HTML 有內容，所有讀者都看得到」這個原則不會過時。'
        }
      },
      {
        id: 'bots-warning',
        type: 'warning',
        data: {
          tone: 'warning',
          title: '動態轉譯只是權宜之計',
          message:
            '有一種做法是偵測 User-Agent：一般使用者拿 CSR 版本，爬蟲則交給 Puppeteer 等工具預先渲染的版本，稱為動態轉譯（dynamic rendering）。Google 的文件明確表示這是權宜之計、不是長期解決方案，建議改用 SSR、SSG 或預先渲染。多維護一套渲染服務的成本也不低，新專案不建議採用。'
        }
      },
      {
        id: 'h-spa',
        type: 'header',
        data: { text: 'SPA 常見的 SEO 問題', level: 2 }
      },
      {
        id: 'spa-1',
        type: 'paragraph',
        data: {
          text: '如果專案因為各種原因必須維持 CSR，至少要避開以下幾個問題。即使用了 Nuxt，其中幾項（客戶端才設定 meta、軟 404）也一樣可能發生。'
        }
      },
      {
        id: 'h-spa-hash',
        type: 'header',
        data: { text: 'Hash 路由', level: 3 }
      },
      {
        id: 'spa-hash',
        type: 'paragraph',
        data: {
          text: 'Vue Router 的 <code>createWebHashHistory</code> 會產生 <code>example.com/#/articles/seo-json-ld</code> 這種網址。<code>#</code> 之後的片段（fragment）不會送到伺服器，搜尋引擎也把它視為同一頁裡的錨點，Google 的文件明確建議不要用片段載入不同的內容。請改用 <code>createWebHistory</code>（History API），讓每一頁都有自己的網址，並設定伺服器把所有路徑都回傳 <code>index.html</code>。'
        }
      },
      {
        id: 'h-spa-meta',
        type: 'header',
        data: { text: '客戶端才設定的 meta', level: 3 }
      },
      {
        id: 'spa-meta-code',
        type: 'code',
        data: { language: 'ts', filename: 'Vue SPA', code: R_SPA_META }
      },
      {
        id: 'spa-meta',
        type: 'paragraph',
        data: {
          text: '用 JavaScript 改 <code>document.title</code>，Googlebot 轉譯後通常看得到，但分享卡片一定拿不到。canonical 更要小心：Google 不建議用 JavaScript 設定 canonical；如果真的要用，必須確保它和原始 HTML 裡的值不衝突，否則 Google 可能收到兩個互相矛盾的訊號（見<a href="/articles/seo-canonical">網址與索引控制</a>）。'
        }
      },
      {
        id: 'h-spa-404',
        type: 'header',
        data: { text: '軟 404', level: 3 }
      },
      {
        id: 'spa-404',
        type: 'paragraph',
        data: {
          text: 'SPA 的伺服器對所有路徑都回傳同一份 <code>index.html</code>，狀態碼都是 200。使用者打錯網址時，畫面上雖然顯示「找不到頁面」，但對搜尋引擎來說這是一個正常的頁面，這就是<b>軟 404（soft 404）</b>。Google 的文件提供兩種補救方式：'
        }
      },
      {
        id: 'spa-404-code',
        type: 'code',
        data: { language: 'ts', filename: 'Vue Router', code: R_SPA_404 }
      },
      {
        id: 'spa-404-2',
        type: 'paragraph',
        data: {
          text: '這兩種都是 CSR 不得已的做法。使用 SSR 時，伺服器在渲染階段就知道資料存不存在，可以直接回傳真正的 404 狀態碼，這才是最正確的。本站的文章頁就是這樣處理的：'
        }
      },
      {
        id: 'spa-404-nuxt',
        type: 'code',
        data: { language: 'vue', filename: 'app/pages/articles/[slug].vue（精簡）', code: R_NUXT_404 }
      },
      {
        id: 'spa-other',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b>換頁不是 <code>&lt;a href&gt;</code></b>：用 <code>@click</code> 搭配 <code>router.push</code> 換頁，爬蟲找不到其他頁面（見<a href="/articles/seo-semantic-html">頁面內容結構</a>）。',
            '<b>主要內容藏在互動後面</b>：分頁標籤（tabs）只渲染目前那一頁、手風琴收合時不渲染內容。重要內容可以先渲染在 DOM 裡，再用 CSS 收合。',
            '<b>載入失敗沒有備案</b>：API 太慢或出錯時，轉譯結果可能只剩 loading 畫面，Google 也就只索引到 loading。'
          ]
        }
      },
      {
        id: 'h-nuxt',
        type: 'header',
        data: { text: 'Nuxt 的做法：SSR 與 routeRules', level: 2 }
      },
      {
        id: 'nuxt-1',
        type: 'paragraph',
        data: {
          text: 'Nuxt 預設就是 SSR（<code>ssr: true</code>），這也是許多團隊從 Vue SPA 換到 Nuxt 的主要原因。不過「用了 Nuxt」不等於「內容都在 HTML 裡」，資料怎麼取得、meta 在哪裡設定，決定了伺服器實際輸出了什麼：'
        }
      },
      {
        id: 'nuxt-fetch',
        type: 'code',
        data: { language: 'vue', filename: 'app/pages/articles/[slug].vue', code: R_NUXT_FETCH }
      },
      {
        id: 'nuxt-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b>資料用 <code>useFetch</code> / <code>useAsyncData</code> 並 <code>await</code></b>：伺服器會等資料回來再渲染。<code>onMounted</code> 只在瀏覽器執行，在裡面取得的資料不會出現在伺服器輸出的 HTML。',
            '<b><code>useSeoMeta</code> / <code>useHead</code> 在 <code>setup</code> 裡呼叫</b>：伺服器端就會寫進 <code>&lt;head&gt;</code>，分享卡片與 canonical 才有效。值依賴非同步資料時，傳入函式（<code>() =&gt; post.value?.title</code>）讓它保持響應式。',
            '<b><code>&lt;ClientOnly&gt;</code> 裡的內容不在 HTML 裡</b>：適合留言、依瀏覽器狀態顯示的元件，主要內容不要包在裡面。',
            '<b>找不到資料時丟出 <code>createError</code></b>：設定 <code>statusCode: 404</code>，伺服器就會回傳真正的 404。'
          ]
        }
      },
      {
        id: 'nuxt-2',
        type: 'paragraph',
        data: {
          text: '在這個基礎上，Nuxt 的 <code>routeRules</code> 可以依路由決定渲染方式，稱為<b>混合渲染（hybrid rendering）</b>：'
        }
      },
      {
        id: 'nuxt-rules',
        type: 'code',
        data: { language: 'ts', filename: 'nuxt.config.ts', code: R_ROUTE_RULES }
      },
      {
        id: 'nuxt-rules-table',
        type: 'table',
        data: {
          withHeadings: true,
          content: [
            ['規則', '效果', '注意'],
            [
              '<code>prerender: true</code>',
              '建置時產生 HTML，部署成靜態檔案',
              '內容更新要重新建置；整站都要預先渲染可用 <code>nuxt generate</code>'
            ],
            [
              '<code>swr: 秒數</code>',
              '快取回應，過期後先回舊版、背景重新產生',
              '<code>true</code> 代表沒有固定的過期時間'
            ],
            [
              '<code>isr: 秒數 / true</code>',
              '同 swr，並放進 CDN 快取；<code>true</code> 表示直到下次部署',
              '目前支援 Vercel 與 Netlify'
            ],
            ['<code>ssr: false</code>', '該路由改為 CSR', '只用在不需要被搜尋的頁面'],
            ['<code>redirect</code>', '伺服器端轉址，可指定 301 / 308 等狀態碼', '網址改版時保留舊網址的價值']
          ]
        }
      },
      {
        id: 'nuxt-3',
        type: 'paragraph',
        data: {
          text: '以本站為例，文章內容寫在 <code>shared/posts/</code> 的程式檔裡，建置時就已經確定，部署在 Vercel 上以 SSR 渲染；<code>routeRules</code> 目前只用來把拆篇前的舊網址 301 轉到新網址。像這樣內容只在部署時改變的頁面，也很適合加上 <code>prerender</code> 或 <code>isr: true</code>，省下每次請求的渲染成本、降低 TTFB。'
        }
      },
      {
        id: 'nuxt-cache-warning',
        type: 'warning',
        data: {
          tone: 'warning',
          title: '快取的頁面要注意內容是否過時',
          message:
            'SSG、ISR 與 swr 都是「先給快取」，內容更新後到快取失效之前，使用者與爬蟲看到的都是舊版本。價格、庫存這類需要即時正確的資料，不適合長時間快取，或是在頁面上另外用 API 更新。sitemap 的 <code>lastmod</code> 與結構化資料的 <code>dateModified</code> 也要和實際內容一致。'
        }
      },
      {
        id: 'h-hydration',
        type: 'header',
        data: { text: 'Hydration 與效能的取捨', level: 2 }
      },
      {
        id: 'hydration-1',
        type: 'paragraph',
        data: {
          text: 'SSR 解決了「爬蟲看不到內容」的問題，但它不是免費的。伺服器輸出的 HTML 只是靜態畫面，瀏覽器還要下載同一份 Vue 程式、重新執行元件、把事件綁上現有的 DOM，這個過程叫做 <b>hydration</b>。在 hydration 完成之前，畫面看得到卻點不動。'
        }
      },
      {
        id: 'hydration-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b>看得到不等於可以互動</b>：SSR 通常能讓內容更早出現（對 <a href="/articles/seo-lcp-fcp">LCP、FCP</a> 有利），但 JavaScript 一樣多，hydration 期間主執行緒很忙，使用者這時點擊，回應就會變慢，反映在 <a href="/articles/seo-cls-inp">INP</a> 上。',
            '<b>伺服器渲染需要時間</b>：每次請求都要執行元件、等待 API，TTFB 會比直接回傳靜態檔案慢。能快取的頁面用 prerender、isr 或 swr。',
            '<b>Hydration mismatch</b>：伺服器與瀏覽器渲染的結果不一致（例如顯示目前時間、隨機數、依 <code>window</code> 寬度決定渲染內容），Vue 會發出警告並修正 DOM，可能造成畫面閃動或版面位移。依瀏覽器狀態才能決定的內容，放在 <code>onMounted</code> 之後或 <code>&lt;ClientOnly&gt;</code> 裡。'
          ]
        }
      },
      {
        id: 'hydration-2',
        type: 'paragraph',
        data: {
          text: 'Nuxt 3.16 起支援<b>延遲 hydration</b>：在 <code>Lazy</code> 開頭的元件加上 <code>hydrate-on-visible</code>、<code>hydrate-on-idle</code>、<code>hydrate-on-interaction</code>、<code>hydrate-never</code> 等屬性，HTML 照樣由伺服器輸出（爬蟲讀得到），但元件的 JavaScript 晚一點才載入與執行：'
        }
      },
      {
        id: 'hydration-code',
        type: 'code',
        data: { language: 'vue', filename: 'Vue', code: R_LAZY_HYDRATION }
      },
      {
        id: 'hydration-3',
        type: 'paragraph',
        data: {
          text: '取捨的原則是：<b>內容由伺服器輸出，互動只在需要的地方載入</b>。SEO 需要的是 HTML，使用者需要的是快速顯示與即時回應，兩者並不衝突，但需要刻意安排。Core Web Vitals 的細節留到後面三篇說明。'
        }
      },
      {
        id: 'h-check',
        type: 'header',
        data: { text: '如何檢查爬蟲看到什麼', level: 2 }
      },
      {
        id: 'check-1',
        type: 'paragraph',
        data: {
          text: '最常見的誤會，是在 DevTools 的 Elements 面板看到完整的內容，就以為爬蟲也看得到。Elements 面板顯示的是<b>JavaScript 執行後</b>的 DOM，「檢視網頁原始碼」才是伺服器回傳的原始 HTML。兩者要分開檢查：'
        }
      },
      {
        id: 'check-table',
        type: 'table',
        data: {
          withHeadings: true,
          content: [
            ['方法', '看到的是', '用途'],
            [
              '檢視網頁原始碼（<code>view-source:</code>）',
              '伺服器回傳的原始 HTML',
              '社群平台、多數爬蟲看到的內容；確認 title、meta、JSON-LD、內文是否已輸出'
            ],
            ['DevTools 的 Elements 面板', 'JS 執行後的 DOM', '和 Googlebot 轉譯後的結果較接近，但瀏覽器環境不完全相同'],
            ['DevTools 停用 JavaScript 後重新整理', '沒有 JS 時的畫面', '快速確認哪些內容依賴 JS'],
            ['<code>curl</code>', '原始 HTML 與 HTTP 狀態碼', '確認狀態碼、轉址與標頭'],
            [
              'Search Console 網址審查 →「測試線上網址」',
              'Googlebot 實際轉譯後的 HTML、截圖、載入失敗的資源',
              '最接近 Google 實際看到的結果'
            ],
            ['Rich Results Test', 'Googlebot 轉譯後的 HTML', '不需要 Search Console 權限也能看轉譯結果'],
            ['Facebook 分享偵錯工具等', '社群平台抓到的 og 標籤', '確認分享卡片']
          ]
        }
      },
      {
        id: 'check-code',
        type: 'code',
        data: { language: 'bash', filename: 'Terminal', code: R_CURL }
      },
      {
        id: 'check-tip',
        type: 'warning',
        data: {
          tone: 'tip',
          title: '網址審查的「已檢索的網頁」與「測試線上網址」',
          message:
            'Search Console 網址審查預設顯示的是 Google 上次索引時的資料；點「測試線上網址」才會用 Googlebot 即時抓取並轉譯，接著在「查看測試的網頁」裡可以看到轉譯後的 HTML、畫面截圖，以及「更多資訊」中無法載入的資源與 JavaScript 主控台訊息。部署修正後用它驗證，比等 Google 自然重新爬取快得多。'
        }
      },
      {
        id: 'h-choose',
        type: 'header',
        data: { text: '怎麼選擇', level: 2 }
      },
      {
        id: 'choose-table',
        type: 'table',
        data: {
          withHeadings: true,
          content: [
            ['頁面類型', '建議', '原因'],
            ['首頁、關於、作品集、行銷頁', 'SSG（prerender）', '內容少變動，最快也最穩定'],
            ['部落格、文件、商品介紹', 'SSG 或 ISR', '頁面多、偶爾更新；ISR 免去全站重新建置'],
            ['新聞、即時價格、搜尋結果頁', 'SSR（可搭配短時間 swr）', '內容頻繁變動，需要即時正確'],
            [
              '會員中心、後台、編輯器',
              'CSR（<code>ssr: false</code>）',
              '需要登入、不需要被搜尋，並以 noindex 或登入保護'
            ],
            [
              '已經是 Vue SPA、短期無法改寫',
              '為重要頁面預先渲染，或逐步遷移到 Nuxt',
              '至少讓分享卡片與主要內容出現在 HTML'
            ]
          ]
        }
      },
      {
        id: 'choose-1',
        type: 'paragraph',
        data: {
          text: '總結成一句話：<b>需要被搜尋、被分享的頁面，內容就要出現在伺服器回傳的 HTML 裡</b>。Googlebot 能執行 JavaScript 是一層保險，但不該是唯一的依靠。'
        }
      },
      {
        id: 'next',
        type: 'paragraph',
        data: {
          text: '前七篇談的都是「讓搜尋引擎找得到、看得懂」。但 Google 也在意使用者實際的體驗：頁面多快出現、點了多快回應、版面會不會跳。下一篇<a href="/articles/seo-core-web-vitals">網站體驗與 Core Web Vitals</a>會說明 LCP、INP、CLS 的定義與門檻、實驗室數據與實地數據的差別，以及它們對排名的實際影響。'
        }
      }
    ]
  }
}
