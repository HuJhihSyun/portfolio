import type { Post } from './types'

/**
 * 前端 SEO 實戰系列（2/10）：社群分享卡片。
 * 讀者：會寫 HTML / Vue，知道 title 與 meta description（第一篇），但分享網址到 LINE、Facebook 時卡片常常出錯的前端工程師。
 * 重點：分享卡片是社群平台的爬蟲讀取 Open Graph 標籤產生的（不執行 JavaScript）、og:image 的尺寸與絕對網址、
 * X Card 的回退規則、Nuxt 的 useSeoMeta 寫法、各平台的快取與除錯工具，以及 favicon / apple-touch-icon。
 * 平台規格以 Facebook 開發者文件、Google Search Central 的 favicon 文件為準；X 與 LINE 的細節較少官方文件，寫得保守。
 */

export const OG_BASIC_HTML = `<head>
  <meta charset="utf-8" />
  <title>CSS Filter 入門｜Jhih-Syun Hu</title>
  <meta name="description" content="從 blur、grayscale 到 drop-shadow，一次看懂 CSS filter 的每個函式。" />
  <link rel="canonical" href="https://example.com/articles/css-filter-basic" />

  <!-- Open Graph：用 property 屬性 -->
  <meta property="og:type" content="article" />
  <meta property="og:site_name" content="Syun Portfolio" />
  <meta property="og:locale" content="zh_TW" />
  <meta property="og:url" content="https://example.com/articles/css-filter-basic" />
  <meta property="og:title" content="CSS Filter 入門" />
  <meta property="og:description" content="從 blur、grayscale 到 drop-shadow，一次看懂 CSS filter 的每個函式。" />
  <meta property="og:image" content="https://example.com/og-image.jpg" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:image:alt" content="CSS Filter 入門的封面圖" />
</head>`

export const OG_ARTICLE_HTML = `<meta property="og:type" content="article" />
<meta property="article:published_time" content="2026-12-04T10:00:00+08:00" />
<meta property="article:modified_time" content="2026-12-10T09:30:00+08:00" />
<meta property="article:author" content="https://example.com/" />
<!-- 有多個值就重複同一個標籤 -->
<meta property="article:tag" content="SEO" />
<meta property="article:tag" content="Open Graph" />`

export const TWITTER_HTML = `<!-- X（Twitter）Card：用 name 屬性 -->
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:site" content="@your_account" />

<!-- 以下可省略：沒有寫時，X 會改讀 og:title、og:description、og:image -->
<meta name="twitter:title" content="CSS Filter 入門" />
<meta name="twitter:description" content="從 blur、grayscale 到 drop-shadow，一次看懂 CSS filter 的每個函式。" />
<meta name="twitter:image" content="https://example.com/og-image.jpg" />
<meta name="twitter:image:alt" content="CSS Filter 入門的封面圖" />`

export const NUXT_SEO_META = `// app/composables/useSiteSeo.ts（本站寫法，精簡版）
import { SITE, PAGES } from '#shared/site'

/** 網站網址（不含結尾斜線）：優先使用環境變數 NUXT_PUBLIC_SITE_URL */
export const useSiteUrl = () => {
  const configured = String(useRuntimeConfig().public.siteUrl || '')
  return (configured || useRequestURL().origin).replace(/\\/$/, '')
}

export const useSiteSeo = (key: keyof typeof PAGES) => {
  const page = PAGES[key]
  const base = useSiteUrl()
  const url = base + page.path
  const image = base + SITE.ogImage // 分享圖一定要是絕對網址
  const title = page.title()
  const description = page.description()

  useSeoMeta({
    title,
    description,
    ogType: 'website',
    ogSiteName: SITE.siteName,
    ogLocale: SITE.locale, // 'zh_TW'
    ogUrl: url,
    ogTitle: title,
    ogDescription: description,
    ogImage: image,
    ogImageWidth: 1200,
    ogImageHeight: 630,
    ogImageAlt: SITE.name + ' — ' + SITE.jobTitle,
    twitterCard: 'summary_large_image',
    twitterTitle: title,
    twitterDescription: description,
    twitterImage: image
  })
  useHead({ link: [{ rel: 'canonical', href: url }] })
}`

export const NUXT_ARTICLE_META = `// app/pages/articles/[slug].vue（節錄）
const base = useSiteUrl()
const url = base + '/articles/' + post.slug
// 文章有封面就用封面，沒有就用網站預設的分享圖
const image = base + (post.cover?.src ?? SITE.ogImage)

useSeoMeta({
  title: post.title + '｜' + displayName(), // 分頁標題帶姓名
  description: post.excerpt,
  ogType: 'article',
  ogUrl: url,
  ogTitle: post.title, // 卡片標題不帶姓名，網站名稱由 og:site_name 顯示
  ogDescription: post.excerpt,
  ogImage: image,
  articlePublishedTime: post.publishedAt,
  articleModifiedTime: post.updatedAt ?? post.publishedAt,
  articleTag: post.tags, // 陣列會輸出成多個 article:tag
  twitterCard: 'summary_large_image'
})`

export const CURL_CHECK = `# 模擬爬蟲：只看伺服器回傳的 HTML，不執行 JavaScript
curl -s https://example.com/articles/css-filter-basic | grep -E 'og:|twitter:'

# 確認分享圖可以公開存取、Content-Type 正確（應為 image/jpeg 或 image/png）
curl -sI https://example.com/og-image.jpg`

export const ICON_HTML = `<!-- 一般瀏覽器與 Google 搜尋結果：ICO 當備援，SVG 為主 -->
<link rel="icon" href="/favicon.ico" sizes="32x32" />
<link rel="icon" type="image/svg+xml" href="/favicon.svg" />

<!-- iOS「加入主畫面」：180×180 的 PNG，不要透明背景 -->
<link rel="apple-touch-icon" href="/apple-touch-icon.png" />

<!-- Android 加入主畫面 / PWA（選用）：圖示寫在 manifest 裡 -->
<link rel="manifest" href="/site.webmanifest" />`

export const MANIFEST_JSON = `{
  "name": "Syun Portfolio",
  "short_name": "Syun",
  "icons": [
    { "src": "/icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "/icon-512.png", "sizes": "512x512", "type": "image/png" }
  ],
  "theme_color": "#0b0b0b",
  "background_color": "#0b0b0b",
  "display": "standalone"
}`

export const seoOpenGraphPost: Post = {
  id: 'post-0013',
  slug: 'seo-open-graph',
  title: 'SEO 基礎：社群分享 Open Graph、X Card 與網站圖示設定',
  excerpt:
    '網址貼到 LINE、Facebook 或 X 時的預覽，來自 Open Graph 標籤。本篇整理必要的 og 標籤與 X Card 寫法、分享圖尺寸與絕對網址、卡片不更新時如何清快取以及 favicon 設定。',
  category: 'frontend',
  tags: ['SEO', 'Open Graph', 'HTML', 'Nuxt'],
  author: { name: 'Jhih-Syun Hu' },
  publishedAt: '2026-12-04T14:00:00+08:00',
  status: 'published',
  level: 2, // 初階：會寫 HTML head，用過 Vue / Nuxt
  series: { key: 'seo', title: '前端 SEO 實戰', part: 2 },
  content: {
    time: 1796349600000,
    version: '2.30.0',
    blocks: [
      {
        id: 'intro-1',
        type: 'paragraph',
        data: {
          text: '網站上線後，必定會想把網址貼到 LINE 群或 Facebook 給朋友瞧瞧，亦或是讓業主立馬來檢查成果。但有時疏忽，分享後僅呈現一行網址；或是抓錯頁面其他圖示當作縮圖，極其尷尬。明明畫面做得用心，分享出去卻有種立馬落漆的感覺。'
        }
      },
      {
        id: 'intro-2',
        type: 'paragraph',
        data: {
          text: '<a href="/articles/seo-basics">前一篇</a>談的 <code>&lt;title&gt;</code> 與 meta description 是寫給搜尋引擎看；本篇要處理的是寫給<b>社群平台</b>看的標籤：Open Graph 與 X(Twitter) Card。不至於影響搜尋排名，卻決定了網址被分享時呈現樣式，而分享卡片的點擊率，往往即為新網站起初的流量來源。'
        }
      },
      {
        id: 'h-why',
        type: 'header',
        data: { text: '社群分享卡片在哪裡出現', level: 2 }
      },
      {
        id: 'why-1',
        type: 'paragraph',
        data: {
          text: '當把網址貼進對話框，平台的伺服器會派出自家爬蟲（如 FB 的 <code>facebookexternalhit</code>、X 的 <code>Twitterbot</code>）去請求此網址，讀取回傳 HTML 裡 <code>&lt;head&gt;</code> 的 meta 標籤，整理成標題、描述、圖片，併把結果快取。之後其他人分享同一網址，多半直接使用快取，不會每次重新抓取。'
        }
      },
      {
        id: 'why-2',
        type: 'paragraph',
        data: {
          text: '假如頁面沒有提供 Open Graph 標籤，平台只能自己猜：拿 <code>&lt;title&gt;</code> 當標題、隨便挑選圖片作縮圖，各平台猜的規則不同，結果難以預期。明確寫出標籤，等於告訴每個平台固定的顯示方式。'
        }
      },
      {
        id: 'why-js',
        type: 'warning',
        data: {
          tone: 'warning',
          title: '社群平台的爬蟲通常不執行 JavaScript',
          message:
            'Google 的爬蟲會轉譯 JavaScript，但社群平台的爬蟲普遍只讀伺服器回傳的原始 HTML。純前端渲染(CSR) 的 SPA，例如沒有 SSR 的 Vite + Vue 專案，在 <code>mounted</code> 之後才用 JavaScript 設定 meta，爬蟲拿到的是份幾乎空白的 HTML，卡片無法抓取內容。分享卡片要正確的話，標籤必須出現在伺服器回傳的 HTML 裡：用 SSR、預先產生靜態頁(SSG)，或至少在 <code>index.html</code> 寫好全站共用的預設值。渲染方式的差異之後再來探討詳談。'
        }
      },
      {
        id: 'why-3',
        type: 'paragraph',
        data: {
          text: '檢查方法因此較單純：在瀏覽器按右鍵「檢視網頁原始碼」(不是 DevTools 的 Elements 面板，那是 JavaScript 執行後的 DOM)，或用 <code>curl</code> 直接請求網址，看得到標籤才算數：'
        }
      },
      {
        id: 'why-curl',
        type: 'code',
        data: { language: 'bash', filename: 'Terminal', code: CURL_CHECK }
      },
      {
        id: 'why-google',
        type: 'warning',
        data: {
          tone: 'note',
          title: 'Open Graph 是否影響 Google 排名？',
          message:
            '不會直接影響。Open Graph 提供予社群平台，不是排名因素。不過 Google 在決定搜尋結果的標題連結與網站名稱時，<code>og:title</code>、<code>og:site_name</code> 也是參考來源之一，因此內容要和頁面一致，不要寫給社群和搜尋引擎是不同一套文案。'
        }
      },
      {
        id: 'h-og',
        type: 'header',
        data: { text: 'Open Graph 的基本標籤', level: 2 }
      },
      {
        id: 'og-1',
        type: 'paragraph',
        data: {
          text: 'Open Graph 是 Facebook 在 2010 年提出的協定，後來 LINE、LinkedIn、Threads 等多家平台皆採用，成為分享卡片的共通語言。它和 meta 較大的差異是用 <b><code>property</code></b> 屬性，而非 <code>name</code>：'
        }
      },
      {
        id: 'og-code',
        type: 'code',
        data: { language: 'html', filename: 'HTML', code: OG_BASIC_HTML }
      },
      {
        id: 'og-table',
        type: 'table',
        data: {
          withHeadings: true,
          content: [
            ['標籤', '用途', '寫法建議'],
            [
              '<code>og:title</code>',
              '卡片標題',
              '可以和 <code>&lt;title&gt;</code> 不同：分頁標題常帶的「｜網站名稱」在卡片標題可以拿掉，網站名稱交給 <code>og:site_name</code>'
            ],
            [
              '<code>og:description</code>',
              '卡片描述',
              '多數平台只顯示一到兩行，重點放前面；通常沿用 meta description 即可'
            ],
            ['<code>og:image</code>', '卡片圖片', '必須是含 <code>https://</code> 的絕對網址'],
            ['<code>og:url</code>', '頁面標準網址', '和 canonical 一致，不需帶追蹤參數；平台的分享統計與快取以它為準'],
            ['<code>og:type</code>', '內容類型', '首頁與一般頁面用 <code>website</code>，文章用 <code>article</code>'],
            ['<code>og:site_name</code>', '網站名稱', '整站固定同一個值'],
            [
              '<code>og:locale</code>',
              '內容語系',
              '注意格式是<b>底線</b>：<code>zh_TW</code>，和 <code>&lt;html lang="zh-Hant"&gt;</code> 的連字號不同'
            ]
          ]
        }
      },
      {
        id: 'og-2',
        type: 'paragraph',
        data: {
          text: '規格上 <code>og:title</code>、<code>og:type</code>、<code>og:image</code>、<code>og:url</code> 4 個是必要，其餘為選用；實務上建議都寫齊。標籤內容和一般 HTML 屬性一樣，遇到雙引號、<code>&amp;</code> 要跳脫，框架輸出通常能自動處理。'
        }
      },
      {
        id: 'h-image',
        type: 'header',
        data: { text: 'og:image：尺寸、格式與絕對網址', level: 2 }
      },
      {
        id: 'image-1',
        type: 'paragraph',
        data: {
          text: '分享卡片裡最搶眼的是圖片，也是最常出問題的地方。常見的狀況有三：圖片沒出現、重要的部分被裁切、更換圖片卻仍顯示舊的。逐一來看。'
        }
      },
      {
        id: 'image-size',
        type: 'paragraph',
        data: {
          text: '<b>尺寸：</b>Facebook 建議至少<b> 1200 × 630 (約 1.91:1)</b>，低於 600 × 315 會改用小卡顯示，低於 200 × 200 則不會顯示；X 的大圖卡片是 2:1，各平台比例不同，與其替每個平台各做一種比例，不如做一張 1200 × 630，把文字與主體放在<b>中央的安全範圍</b>內，被裁掉也不至影響閱讀。'
        }
      },
      {
        id: 'image-table',
        type: 'table',
        data: {
          withHeadings: true,
          content: [
            ['平台', '建議比例與尺寸', '備註'],
            ['Facebook', '1200 × 630 (1.91:1)', '檔案上限 8 MB；小於 600 × 315 顯示為小圖'],
            ['X (大圖卡片)', '2:1，至少 300 × 157', '最大 4096 × 4096、5 MB 以內；上下會被裁掉一些'],
            ['LINE', '依版面裁切', '官方規格文件較少，重點內容置中最保險'],
            ['LinkedIn、Slack、Discord', '1.91:1 左右', '同樣讀 Open Graph，1200 × 630 能正常顯示']
          ]
        }
      },
      {
        id: 'image-url',
        type: 'paragraph',
        data: {
          text: '<b>網址：</b>一定要是<b>絕對網址。</b><code>content="/og-image.jpg"</code> 這種相對路徑，在瀏覽器裡會依目前網址解析，但 Open Graph 規格要求完整網址，否則平台的爬蟲可能直接放棄。正確寫法是 <code>https://example.com/og-image.jpg</code>。在框架裡通常把網域放在環境變數，組合出完整網址；本站使用 <code>NUXT_PUBLIC_SITE_URL</code> 加上圖片路徑，之後 Nuxt 範例會看到。'
        }
      },
      {
        id: 'image-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b>格式用 JPG 或 PNG</b>：照片、漸層用 JPG，純色與文字為主的設計用 PNG。WebP、AVIF 並非每個平台都支援，SVG 基本上都不支援。',
            '<b>檔案不要太大</b>：平台抓圖有逾時與大小限制，控制在幾百 KB 內較保險。',
            '<b>可以公開存取</b>：圖片不能放在需要登入的路徑，也不要被 robots.txt 擋住，伺服器要回傳正確的 <code>Content-Type</code>（<code>image/jpeg</code>、<code>image/png</code>）。',
            '<b>補充 <code>og:image:width</code>、<code>og:image:height</code></b>：Facebook 的文件說明，提供尺寸後，首次分享時即可直接顯示圖片，不必等爬蟲先下載、處理完圖片。',
            '<b>補充 <code>og:image:alt</code></b>：給看不到圖片的讀者的替代文字，寫法和 <code>alt</code> 同樣，描述圖片內容。'
          ]
        }
      },
      {
        id: 'image-cache',
        type: 'warning',
        data: {
          tone: 'warning',
          title: '換圖沒效？請更換檔名',
          message:
            '平台是以圖片網址快取圖片。直接覆蓋同名檔案當然快，如 <code>og-image.jpg</code>，但平台可能繼續顯示舊圖。更新分享圖時，應改用新檔名（例如 <code>og-image-v2.jpg</code>），或在網址後綴加上版本參數（<code>og-image.jpg?v=2</code>），再到下文的除錯工具重新抓取。'
        }
      },
      {
        id: 'image-per-page',
        type: 'paragraph',
        data: {
          text: '<b>每頁一張還是全站一張？</b>最低限度是全站共用一張預設分享圖，確保任何頁面被分享都有圖。文章、作品、商品這類會被單獨分享的頁面，用各自的封面效果更好。應設計為<b>有封面用封面，沒有就用網站預設圖</b>。文章很多、不想逐一做圖時，可使用 Vercel 的 <code>@vercel/og</code> 或 Nuxt 的 <code>nuxt-og-image</code> 模組，以 HTML / CSS 模板在伺服器端動態產生分享圖，把文章標題排進圖片裡。'
        }
      },
      {
        id: 'h-type',
        type: 'header',
        data: { text: 'og:type 與文章的補充標籤', level: 2 }
      },
      {
        id: 'type-1',
        type: 'paragraph',
        data: {
          text: '<code>og:type</code> 常用 <code>website</code> 與 <code>article</code>。首頁、一般頁面用 <code>website</code>；部落格文章、新聞用 <code>article</code>，並且可以加上 <code>article:</code> 開頭的補充標籤，標示發佈時間、更新時間與分類標籤：'
        }
      },
      {
        id: 'type-code',
        type: 'code',
        data: { language: 'html', filename: 'HTML', code: OG_ARTICLE_HTML }
      },
      {
        id: 'type-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b>時間用 ISO 8601 格式</b>，並帶上時區 (台灣是 <code>+08:00</code>)。',
            '<b>同個屬性有多個值就重複標籤</b>：<code>article:tag</code> 有幾個標籤就寫幾行，不是用逗號串連。',
            '<b><code>article:author</code></b> 在規格上應該是作者個人頁的網址；實際會讀取它的平台不多。'
          ]
        }
      },
      {
        id: 'type-note',
        type: 'paragraph',
        data: {
          text: '補充標籤對卡片外觀影響不大，主要是讓平台更理解內容。真正讓 Google 理解「這是篇文章、作者是誰、何時發佈」的，是結構化資料 JSON-LD，日後會在<a href="/articles/seo-json-ld">結構化資料 JSON-LD</a> 篇章說明。'
        }
      },
      {
        id: 'h-x',
        type: 'header',
        data: { text: 'X（Twitter）Card', level: 2 }
      },
      {
        id: 'x-1',
        type: 'paragraph',
        data: {
          text: 'X 有自己的一套標籤，以 <code>twitter:</code> 開頭、用 <b><code>name</code></b> 屬性。好處是它能回退讀取 Open Graph：沒寫 <code>twitter:title</code>、<code>twitter:description</code>、<code>twitter:image</code> 時，就改用對應的 <code>og:</code> 標籤。故已經寫好 Open Graph 的前提下，最重要的只有一行 <code>twitter:card</code> 用來指定卡片樣式：'
        }
      },
      {
        id: 'x-code',
        type: 'code',
        data: { language: 'html', filename: 'HTML', code: TWITTER_HTML }
      },
      {
        id: 'x-table',
        type: 'table',
        data: {
          withHeadings: true,
          content: [
            ['twitter:card', '外觀', '圖片規格'],
            ['<code>summary</code>', '左側小方圖＋標題描述', '1:1，至少 144 × 144'],
            ['<code>summary_large_image</code>', '上方大圖＋標題', '2:1，至少 300 × 157，最大 4096 × 4096、5 MB 以內']
          ]
        }
      },
      {
        id: 'x-2',
        type: 'paragraph',
        data: {
          text: '一般網站與部落格選 <code>summary_large_image</code>，大圖較醒目。另外還有 <code>app</code>、<code>player</code> 兩種，分別用於 App 下載與影音播放。<code>twitter:site</code> 填網站的 X 帳號、<code>twitter:creator</code> 填作者帳號。圖片格式支援 JPG、PNG、WebP 與 GIF（動圖只取第一格），不支援 SVG。'
        }
      },
      {
        id: 'x-note',
        type: 'warning',
        data: {
          tone: 'note',
          title: '為什麼一個用 property、一個用 name？',
          message:
            'Open Graph 規格依循 RDFa 的寫法，用 <code>property</code>；Twitter Card 推出時選擇了標準 meta 的 <code>name</code>。部分平台兩種都能讀，但照各自規格寫最不會出錯。用 Nuxt 的 <code>useSeoMeta</code> 時不必煩惱，框架會自動選對屬性。'
        }
      },
      {
        id: 'h-nuxt',
        type: 'header',
        data: { text: '在 Nuxt 用 useSeoMeta 設定', level: 2 }
      },
      {
        id: 'nuxt-1',
        type: 'paragraph',
        data: {
          text: '手寫十幾行 meta 容易拼錯，例如把 <code>og:image</code> 寫成 <code>name</code> 屬性，或漏了冒號等。Nuxt 內建 <b><code>useSeoMeta</code></b> 把這些標籤整理成扁平物件，有 TypeScript 型別提示，輸入錯誤直接報錯，並自動決定該用 <code>property</code> 還是 <code>name</code>。在 SSR 模式下，標籤會直接顯示於伺服器回傳的 HTML 裡。'
        }
      },
      {
        id: 'nuxt-2',
        type: 'paragraph',
        data: {
          text: "本站將各頁標題與描述集中在 <code>shared/site.ts</code>，再用一個 composable 統一輸出 title、description、Open Graph、X Card 與 canonical，每頁僅需呼叫一行 <code>useSiteSeo('home')</code>："
        }
      },
      {
        id: 'nuxt-code',
        type: 'code',
        data: { language: 'ts', filename: 'app/composables/useSiteSeo.ts', code: NUXT_SEO_META }
      },
      {
        id: 'nuxt-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b>網域來自環境變數</b>：正式網域寫在 <code>NUXT_PUBLIC_SITE_URL</code>，canonical、<code>og:url</code>、<code>og:image</code> 都由它組合成絕對網址。未設定時才退回以目前請求的網址推算。',
            '<b>標題與描述集中管理</b>：同一份資料同時給 <code>title</code>、<code>og:title</code>、<code>twitter:title</code>，修改時只改一處，不會出現分頁標題改了、分享卡片卻還是舊標題的狀況。',
            '<b>寫在 <code>&lt;script setup&gt;</code> 的頂層</b>：不要放在 <code>onMounted</code> 裡，那只會在瀏覽器執行，伺服器回傳的 HTML 裡就沒有這些標籤。'
          ]
        }
      },
      {
        id: 'nuxt-3',
        type: 'paragraph',
        data: { text: '文章頁則依每篇文章的資料輸出 <code>article</code> 類型與補充標籤：' }
      },
      {
        id: 'nuxt-article-code',
        type: 'code',
        data: { language: 'ts', filename: 'app/pages/articles/[slug].vue', code: NUXT_ARTICLE_META }
      },
      {
        id: 'h-cache',
        type: 'header',
        data: { text: '卡片沒更新？各平台的快取與除錯工具', level: 2 }
      },
      {
        id: 'cache-1',
        type: 'paragraph',
        data: {
          text: '已修改標籤、部署上線，再分享一次卻仍是舊卡片，以前客戶就會反覆詢問。原因是平台快取了首次抓取的結果，即使網站更新了它並不曉得。這時要用各平台工具要求重新抓取：'
        }
      },
      {
        id: 'cache-table',
        type: 'table',
        data: {
          withHeadings: true,
          content: [
            ['平台', '工具', '做法'],
            [
              'Facebook',
              'Sharing Debugger（developers.facebook.com/tools/debug）',
              '需登入 Facebook。輸入網址可看到抓到的標籤與警告，按「再次抓取」更新快取'
            ],
            ['LINE', 'Page Poker（poker.line.naver.jp）', '輸入網址並勾選清除快取'],
            ['LinkedIn', 'Post Inspector（linkedin.com/post-inspector）', '輸入網址即會重新抓取並顯示預覽'],
            ['X', '目前沒有公開的預覽工具', '在發文框貼上網址看預覽 (不需要發送)']
          ]
        }
      },
      {
        id: 'cache-2',
        type: 'paragraph',
        data: {
          text: '這些工具除了清快取，也是良好的除錯工具：Facebook 的 Sharing Debugger 會列出實際抓到的每個標籤、回應的 HTTP 狀態碼、被轉址到哪裡，圖片太小或網址錯誤也會說明。卡片有問題時不妨先丟進去看一次，通常就知道是哪裡出錯。'
        }
      },
      {
        id: 'cache-query',
        type: 'warning',
        data: {
          tone: 'note',
          title: '加查詢參數重新分享可行嗎？',
          message:
            '在分享網址後加上 <code>?v=2</code>，平台會把它當成新網址重新抓取，是常見的臨時解法。但不保證每個平台都有效（例如 Facebook 會依 <code>og:url</code> 回到原本的網址），而且已經分享出去的舊卡片也不會跟著更新。能用官方工具清快取時就優先使用工具。'
        }
      },
      {
        id: 'h-icon',
        type: 'header',
        data: { text: '網站圖示：favicon 與 apple-touch-icon', level: 2 }
      },
      {
        id: 'icon-1',
        type: 'paragraph',
        data: {
          text: '網站圖示出現的位置其實不少：瀏覽器分頁、書籤、歷史紀錄、手機「加入主畫面」的圖示，以及 <b>Google 搜尋結果中網站名稱旁的小圖示</b>。搜尋結果裡，辨識度高能讓使用者更快認出網站。'
        }
      },
      {
        id: 'icon-code',
        type: 'code',
        data: { language: 'html', filename: 'HTML', code: ICON_HTML }
      },
      {
        id: 'icon-google',
        type: 'paragraph',
        data: { text: '要讓圖示出現在 Google 搜尋結果，依 Google Search Central 的文件，需要符合這些條件：' }
      },
      {
        id: 'icon-google-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '在<b>首頁</b>的 <code>&lt;head&gt;</code> 用 <code>&lt;link rel="icon"&gt;</code> 宣告 (也支援 <code>apple-touch-icon</code>)；首頁必須在網域或子網域的根目錄，子目錄的首頁不支援。',
            '圖示是<b>正方形</b>，最小 8 × 8，建議大於 48 × 48，在各種螢幕密度下才清楚。',
            '圖示網址要固定，切勿頻繁更換；Google 也要能抓得到，不要被 robots.txt 擋住。',
            '一個主機名稱一個圖示：<code>example.com</code> 與 <code>blog.example.com</code> 可以各自設定。',
            '格式以 ICO、PNG 等點陣格式為主。即使用 SVG 當主要圖示，也建議同時提供 ICO 或 PNG。'
          ]
        }
      },
      {
        id: 'icon-2',
        type: 'paragraph',
        data: {
          text: '建議 <b>SVG 為主、ICO 備援</b>：SVG 於任何解析度皆清晰，檔案小；ICO 內含 16、32、48 三種尺寸，給不支援 SVG 圖示的瀏覽器與工具使用。ICO 的 <code>&lt;link&gt;</code> 加上 <code>sizes="32x32"</code>，可避免 Chrome 優先選用 ICO 而忽略 SVG。順帶一提，SVG 圖示裡可以寫 <code>@media (prefers-color-scheme: dark)</code>，讓圖示在深色模式的分頁上換成淺色。'
        }
      },
      {
        id: 'icon-apple',
        type: 'paragraph',
        data: {
          text: '<b>apple-touch-icon</b> 是 iOS「加入主畫面」使用的圖示，做成 <b>180 × 180 的 PNG</b>。iOS 會自行加上圓角，所以圖片本身保持直角；背景不要透明，透明的部分會被填成黑色。即使沒有寫 <code>&lt;link&gt;</code>，iOS 也會嘗試請求網站根目錄的 <code>/apple-touch-icon.png</code>，放在這個位置最保險。'
        }
      },
      {
        id: 'icon-manifest',
        type: 'paragraph',
        data: {
          text: 'Android 加入主畫面與 PWA 則讀取 Web App Manifest 裡的圖示，一般準備 192 × 192 與 512 × 512 兩種。純展示型的網站可以不做，有需要再補：'
        }
      },
      {
        id: 'icon-manifest-code',
        type: 'code',
        data: { language: 'json', filename: 'public/site.webmanifest', code: MANIFEST_JSON }
      },
      {
        id: 'icon-nuxt',
        type: 'warning',
        data: {
          tone: 'tip',
          title: 'Nuxt 的全站圖示寫在 nuxt.config.ts',
          message:
            '圖示檔放在 <code>public/</code>，再於 <code>nuxt.config.ts</code> 的 <code>app.head.link</code> 宣告，每一頁都會輸出。全站共用的預設 <code>og:image</code>、<code>og:site_name</code> 也可以寫在此處，個別頁面再用 <code>useSeoMeta</code> 覆寫。'
        }
      },
      {
        id: 'h-check',
        type: 'header',
        data: { text: '上線前檢查清單', level: 2 }
      },
      {
        id: 'check-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '用「檢視網頁原始碼」或 <code>curl</code> 確認 <code>og:</code>、<code>twitter:</code> 標籤出現在伺服器回傳的 HTML 裡。',
            '<code>og:image</code> 是絕對網址，在無痕視窗可以直接開啟，尺寸 1200 × 630，重點內容置中。',
            '<code>og:url</code> 與 canonical 一致，不帶追蹤參數。',
            '<code>twitter:card</code> 設為 <code>summary_large_image</code>。',
            '每個會被單獨分享的頁面，都有自己的 <code>og:title</code> 與 <code>og:description</code>，不是全站相同。',
            '丟進 Facebook Sharing Debugger 確認沒有錯誤，LINE 用 Page Poker 預覽。',
            'favicon(SVG/ICO)與 180 × 180 的 apple-touch-icon 都準備，首頁的 <code>&lt;head&gt;</code> 有宣告。'
          ]
        }
      },
      {
        id: 'next',
        type: 'paragraph',
        data: {
          text: '分享處理好，網站被分享時終於有像樣的門面。下一篇<a href="/articles/seo-canonical">網址與索引控制</a>預計會從重複內容談起，整理 canonical、轉址、404 與 noindex 的正確用法。'
        }
      }
    ]
  }
}
