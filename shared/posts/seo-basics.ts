import type { Post } from './types'

/**
 * 前端 SEO 實戰系列（1/10）：入門篇。
 * 讀者：會寫 HTML / Vue，聽過 SEO 但不確定前端能做什麼的工程師。
 * 重點：搜尋引擎「爬取 → 轉譯 → 索引 → 排名」的流程與前端的關係；head 裡的基本標籤（title、meta description、
 * meta robots、viewport、charset、lang）該怎麼寫、為什麼這樣寫；哪些舊寫法已經沒有作用；Nuxt 的設定方式與檢查方法。
 * 程式碼用樣板字串撰寫；內容刻意不用 JS 的樣板字串（反引號），避免跳脫。
 */

export const SEO_MIN_HEAD = `<!doctype html>
<html lang="zh-Hant">
  <head>
    <!-- 1. 字元編碼：放在 head 的最前面 -->
    <meta charset="utf-8" />

    <!-- 2. 行動裝置的可視區設定 -->
    <meta name="viewport" content="width=device-width, initial-scale=1" />

    <!-- 3. 頁面標題：搜尋結果的藍色大字、瀏覽器分頁名稱 -->
    <title>CSS filter 濾鏡入門｜Syun 的前端筆記</title>

    <!-- 4. 頁面描述：搜尋結果標題下方的摘要（有機會被採用） -->
    <meta
      name="description"
      content="從 blur、brightness 到 drop-shadow，整理 CSS filter 每個函式的效果與使用情境，附可互動的範例。"
    />

    <!-- 5. 標準網址：同一份內容有多個網址時，指定哪一個才算數（第 3 篇說明） -->
    <link rel="canonical" href="https://example.com/articles/css-filter-basic" />
  </head>
  <body>
    …
  </body>
</html>`

export const SEO_ROBOTS_META = `<!-- 不要收錄這一頁（例如站內搜尋結果、感謝頁） -->
<meta name="robots" content="noindex" />

<!-- 收錄，但不要顯示文字摘要 -->
<meta name="robots" content="nosnippet" />

<!-- 允許顯示大尺寸的圖片預覽（Google 探索、搜尋結果的縮圖） -->
<meta name="robots" content="max-image-preview:large" />

<!-- 只針對 Google 的爬蟲 -->
<meta name="googlebot" content="noindex" />`

export const SEO_X_ROBOTS = `# PDF、圖片等非 HTML 檔案沒有 head，改用 HTTP 回應標頭
HTTP/1.1 200 OK
Content-Type: application/pdf
X-Robots-Tag: noindex`

export const SEO_NUXT_CONFIG = `export default defineNuxtConfig({
  app: {
    head: {
      // 全站共用：每一頁都一樣的標籤放這裡
      charset: 'utf-8',
      viewport: 'width=device-width, initial-scale=1',
      htmlAttrs: { lang: 'zh-Hant' },
      title: 'Syun Portfolio' // 備用標題：頁面沒有設定時才會用到
    }
  },

  // 不想被收錄的路徑：以回應標頭 X-Robots-Tag 告訴搜尋引擎
  routeRules: {
    '/preview/**': { headers: { 'X-Robots-Tag': 'noindex' } }
  }
})`

export const SEO_USE_SEO_META = `<script setup lang="ts">
const route = useRoute()
const { data: post } = await useFetch(\`/api/posts/\${route.params.slug}\`)

// 每一頁各自設定：title 與 description 依內容產生
useSeoMeta({
  title: () => \`\${post.value?.title}｜Syun 的前端筆記\`,
  description: () => post.value?.excerpt
})
</script>`

export const SEO_TITLE_TEMPLATE = `<script setup lang="ts">
// app.vue：統一加上品牌名稱，各頁只要設定自己的標題
useHead({
  titleTemplate: (title) => (title ? \`\${title}｜Syun 的前端筆記\` : 'Syun 的前端筆記')
})
</script>`

export const SEO_SITE_PAGES = `// shared/site.ts：各頁的標題與描述集中管理
export const PAGES = {
  articles: {
    path: '/articles',
    title: () => \`Articles｜\${displayName()} 的前端開發與互動設計筆記\`,
    description: () =>
      \`\${displayName()} 的 Articles：前端開發（Vue / Nuxt）、GSAP 互動動畫與網頁設計的筆記與心得。\`
  }
  // …其他頁面
}

// app/composables/useSiteSeo.ts：各頁呼叫 useSiteSeo('articles') 即可
export const useSiteSeo = (key: keyof typeof PAGES) => {
  const page = PAGES[key]
  useSeoMeta({
    title: page.title(),
    description: page.description()
    // …分享卡片（第 2 篇）
  })
  useHead({ link: [{ rel: 'canonical', href: \`\${useSiteUrl()}\${page.path}\` }] })
}`

export const seoBasicsPost: Post = {
  id: 'post-0012',
  slug: 'seo-basics',
  title: 'SEO 基礎：用 head 基本標籤讓搜尋引擎讀懂網頁',
  excerpt:
    'SEO 諸多關鍵因素其實掌握在前端手上。從搜尋引擎「爬取、轉譯、索引、排名」的流程說起，整理最基本的 head 標籤：title、meta description、robots、viewport 與 lang。',
  category: 'frontend',
  tags: ['SEO', 'HTML', 'Nuxt', 'Meta Tags'],
  author: { name: 'Jhih-Syun Hu' },
  publishedAt: '2026-12-04T10:00:00+08:00',
  status: 'published',
  level: 1, // 入門：會寫 HTML 即可
  series: { key: 'seo', title: '前端 SEO 實戰', part: 1 },
  content: {
    time: 1796349600000,
    version: '2.30.0',
    blocks: [
      {
        id: 'intro-1',
        type: 'paragraph',
        data: {
          text: 'SEO，即 Search Engine Optimization 搜尋引擎優化，行銷人員研究的關鍵字、文章內容固然重要。但實際上，搜尋引擎能否順利找到網頁、讀懂內容與否、搜尋結果上顯示的標題與摘要、分享社群之預覽圖、甚至網頁速度，更多取決於前端的做法。內容寫得好但前端沒做好，也是扣分。'
        }
      },
      {
        id: 'intro-2',
        type: 'paragraph',
        data: {
          text: '本系列從前端工程師角度出發，整理 SEO 的技術面，搭配原生 HTML 與 Nuxt 的寫法建立整體概念：搜尋引擎如何處理一個網頁，以及 <code>&lt;head&gt;</code> 裡最基本、也最常寫錯的幾個標籤。'
        }
      },
      {
        id: 'intro-series',
        type: 'table',
        data: {
          withHeadings: true,
          content: [
            ['篇章', '主題'],
            ['1. 基礎：基本標籤', '搜尋引擎運作、title、meta description、robots、viewport、lang'],
            ['2. <a href="/articles/seo-open-graph">社群分享卡片</a>', 'Open Graph、X Card、分享預覽圖'],
            ['3. <a href="/articles/seo-canonical">網址與索引控制</a>', 'canonical、轉址、404、noindex、hreflang'],
            [
              '4. <a href="/articles/seo-robots-sitemap">讓搜尋引擎找到每一頁</a>',
              'robots.txt、sitemap、Search Console'
            ],
            ['5. <a href="/articles/seo-json-ld">結構化資料</a>', 'JSON-LD、schema.org、複合式搜尋結果'],
            ['6. <a href="/articles/seo-semantic-html">頁面內容結構</a>', '語意化 HTML、標題層級、圖片 alt、內部連結'],
            ['7. <a href="/articles/seo-rendering">渲染方式</a>', 'CSR、SSR、SSG 與 JavaScript SEO'],
            ['8. <a href="/articles/seo-core-web-vitals">網站體驗</a>', 'Core Web Vitals：LCP、INP、CLS 與量測工具'],
            ['9. <a href="/articles/seo-lcp-fcp">載入速度優化</a>', 'LCP、FCP、TTFB'],
            ['10. <a href="/articles/seo-cls-inp">穩定與回應優化</a>', 'CLS、INP']
          ]
        }
      },
      {
        id: 'h-how',
        type: 'header',
        data: { text: '搜尋引擎如何處理一個網頁', level: 2 }
      },
      {
        id: 'how-1',
        type: 'paragraph',
        data: {
          text: '以最廣為人知的 Google 為例，一個網頁從被發現到出現在搜尋結果，大致經過四個階段。每個階段都有前端可以著力或忽視的地方：'
        }
      },
      {
        id: 'how-table',
        type: 'table',
        data: {
          withHeadings: true,
          content: [
            ['階段', '搜尋引擎在做什麼', '前端相關的事'],
            [
              '爬取 Crawling',
              '爬蟲 (Googlebot) 沿著連結與 sitemap 發現網址，下載網頁內容',
              '連結需使用 <code>&lt;a href&gt;</code>、robots.txt 不要誤擋、sitemap 列出所有頁面'
            ],
            [
              '轉譯 Rendering',
              '執行 JavaScript，取得使用者實際看到的畫面內容',
              '重要內容不能單靠 JS 產生；SSR / SSG 讓內容直接出現在 HTML 裡'
            ],
            [
              '索引 Indexing',
              '分析內容、判斷主題，存進索引資料庫；重複的網址只會留其一作為代表',
              'title、標題層級、語意化 HTML、canonical、noindex'
            ],
            [
              '排名與呈現 Serving',
              '使用者搜尋時，從索引中挑出最相關、品質較高的結果排序',
              '搜尋結果的標題與摘要、結構化資料、網頁速度與體驗'
            ]
          ]
        }
      },
      {
        id: 'how-2',
        type: 'paragraph',
        data: {
          text: '四個階段依序發生：<b>爬到才會被索引，索引後給予排名</b>。所以 SEO 需要加強時，可以依此順序排查。當新網站搜尋不到，先確認頁面是否被爬取、是否被索引，而非急著修改標題裡的關鍵字。'
        }
      },
      {
        id: 'how-note',
        type: 'warning',
        data: {
          tone: 'warning',
          title: '我踩過的坑：用 div 加 click 做換頁',
          message:
            '我曾經在公司專案裡，把某頁的導覽選單、商品類型這類可點擊的項目設成 <code>&lt;div&gt;</code>，併用 JS 的 click 事件執行換頁（如 <code>@click="router.push(...)"</code>）。畫面上點得到、也可換頁，覺得能操作就沒問題，經主管提醒才發覺忽略了網站應有的 <code>&lt;a&gt;</code> 連結架構，導致 SEO 表現不理想。<br>' +
            '原因就在第一個階段「爬取」：爬蟲是靠 <code>&lt;a href&gt;</code> 裡的網址追蹤其他頁面，並不會點擊元素、觸發 click 事件。當換頁全寫在 JavaScript 裡，等於網站內部沒有任何可以追蹤的連結，內頁很難被尋找，頁面間的關聯更無從判斷。此外，使用者也無法用滑鼠中鍵或 <code>Cmd / Ctrl</code> + 點擊開新分頁、無法右鍵複製連結，螢幕閱讀器也不會把它當成連結。<br>' +
            '後來調整為：<b>需換頁的就用 <code>&lt;a href&gt;</code></b>（或 Vue 使用 <code>&lt;RouterLink&gt;</code>，渲染出來同樣是帶 href 的 a 標籤，且保留路由不重新載入的換頁體驗）；<code>&lt;button&gt;</code> 則留給開啟選單、送出表單這類不換頁的操作。連結部分之後會再整理更完整的說明。'
        }
      },
      {
        id: 'h-head',
        type: 'header',
        data: { text: '最基本的 head', level: 2 }
      },
      {
        id: 'head-1',
        type: 'paragraph',
        data: {
          text: '先看完整的樣子。以下是每個網頁都應該具備的基本標籤，接下來逐一說明：'
        }
      },
      {
        id: 'head-code',
        type: 'code',
        data: { language: 'html', filename: 'HTML', code: SEO_MIN_HEAD }
      },
      {
        id: 'head-2',
        type: 'paragraph',
        data: {
          text: '其中 canonical 牽涉到重複網址的處理、分享社群的預覽卡片 (OG) 兩項後續再補充說明。'
        }
      },
      {
        id: 'h-title',
        type: 'header',
        data: { text: 'title：最重要的一行', level: 2 }
      },
      {
        id: 'title-1',
        type: 'paragraph',
        data: {
          text: '<code>&lt;title&gt;</code> 是對 SEO 影響最直接的標籤。它是搜尋結果中那行可以點擊的藍色大字，也是瀏覽器分頁顯示的名稱。搜尋引擎會以此判斷本頁在講述什麼，讀者則靠這段字決定是否點擊進來。'
        }
      },
      {
        id: 'title-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b>每頁都要不同</b>：常見的錯誤是全網站共用相同標題，可能認為都是在這網站裡，每頁都直接用公司名稱。於是搜尋結果出現了一模一樣的標題，使用者和搜尋引擎都無從分辨每頁的差異。',
            '<b>描述本頁的內容，而非整個網站</b>：文章頁就使用文章標題，商品頁則使用商品名稱。最重要的資訊排序在最前面，確保使用者一眼就能抓到重點。',
            '<b>品牌名稱放在後面</b>：例如「CSS filter 濾鏡入門｜Syun 的前端筆記」。首頁除外，首頁可以讓品牌名稱在前。分隔符號用「｜」、「-」或「—」皆可，但要確保全站格式一致。',
            '<b>長度適中</b>：Google 沒有規定字數上限，但搜尋結果會依顯示長度截斷，過長的部分會變成「…」。中文約 25～30 字以內較能完整顯示；真的放不下則至少確保前半段說明清楚。',
            '<b>不要堆砌關鍵字</b>：另個常見錯誤，普遍認知關鍵字越多越好，於是堆滿「前端工程師 前端開發 Vue 工程師 Nuxt 工程師 台北前端」這類寫法，對使用者沒有幫助，甚至可能被 Google 視為垃圾內容。自然地寫一句人看得懂的標題即可。'
          ]
        }
      },
      {
        id: 'title-table',
        type: 'table',
        data: {
          withHeadings: true,
          content: [
            ['頁面', '不理想', '較好'],
            ['文章頁', '文章｜Syun Portfolio', 'CSS filter 濾鏡入門：blur 等實用範例｜Syun 的前端筆記'],
            ['列表頁', '首頁 - 文章 - 第 2 頁', 'Articles 第 2 頁｜Syun 的前端筆記'],
            ['首頁', 'Home', 'Jhih-Syun Hu｜資深前端工程師暨網頁設計師']
          ]
        }
      },
      {
        id: 'title-rewrite',
        type: 'warning',
        data: {
          tone: 'note',
          title: 'Google 不一定會照用你的 title',
          message:
            '搜尋結果的標題，Google 稱之「標題連結」，大多數時候直接採用 <code>&lt;title&gt;</code>，但若標題過長、堆砌關鍵字、或與內容不符，或整站都相同，Google 可能改用頁面上的 <code>&lt;h1&gt;</code>、其他標題或連結文字自行組合。發現搜尋結果的標題跟自己設定不同，通常代表原本的 title 有可以改進的地方。'
        }
      },
      {
        id: 'h-description',
        type: 'header',
        data: { text: 'meta description：提高點擊率', level: 2 }
      },
      {
        id: 'desc-1',
        type: 'paragraph',
        data: {
          text: '<code>&lt;meta name="description"&gt;</code> 是本頁摘要，有機會顯示在搜尋結果的標題下方。常見誤解：<b>Google 已明確表示 meta description 不是排名因素</b>，寫得好並不會幫助排名上升。其價值在於讓使用者在搜尋結果上可一目了然這頁有沒有他要的答案，進而提高點擊率。'
        }
      },
      {
        id: 'desc-2',
        type: 'paragraph',
        data: {
          text: '另外，搜尋結果的摘要不見得採用 meta description。Google 會依每次搜尋的關鍵字，從頁面內容中挑出最相關的段落當摘要；只有當 description 相較切題時才會被採納。即使如此，認真撰寫依然值得，因其為社群分享卡片描述的預設來源，如未設定 <code>og:description</code> 時則改用它。'
        }
      },
      {
        id: 'desc-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b>每頁需不同</b>並確實摘要該頁內容。與其全站共用同一段倒不如不寫，讓爬蟲自行從內容擷取。',
            '<b>1-2 句話，重點放前面</b>：行動裝置大約只會顯示前幾十個字，被截斷的段落使用者無法看到。',
            '<b>回答這頁的實質助益</b>：例如文章學習內容、重點整理、商品的關鍵規格與價格或使用方式，而非「歡迎來到本網站」這類空泛的文句。',
            '<b>大量頁面可以用程式產生</b>：商品頁、文章頁可以由資料組合，例如取文章的摘要欄位、或「品名＋規格＋價格」。本站文章頁的 description 就是文章的 excerpt 欄位。'
          ]
        }
      },
      {
        id: 'h-robots',
        type: 'header',
        data: { text: 'meta robots：控制收錄與摘要', level: 2 }
      },
      {
        id: 'robots-1',
        type: 'paragraph',
        data: {
          text: '<code>&lt;meta name="robots"&gt;</code> 目的是告訴搜尋引擎「本頁該如何處理」。若不設定，預設就是允許收錄、允許追蹤連結，所以一般頁面<b>不需要</b>寫 <code>index, follow</code>，只有想限制的頁面才需要：'
        }
      },
      {
        id: 'robots-code',
        type: 'code',
        data: { language: 'html', filename: 'HTML', code: SEO_ROBOTS_META }
      },
      {
        id: 'robots-table',
        type: 'table',
        data: {
          withHeadings: true,
          content: [
            ['指令', '作用', '常見用途'],
            ['<code>noindex</code>', '不要把這此頁收錄搜尋結果', '站內搜尋、感謝頁、會員頁、測試頁'],
            ['<code>nofollow</code>', '不要追蹤此頁面的連結', '較少整頁使用；單一連結改用 <code>rel="nofollow"</code>'],
            ['<code>nosnippet</code>', '搜尋結果不顯示文字摘要與影片預覽', '內容不希望被節錄的頁面'],
            ['<code>max-snippet:[數字]</code>', '限制摘要的最多字數', '想保留摘要但控制長度'],
            [
              '<code>max-image-preview:large</code>',
              '允許顯示大尺寸圖片預覽',
              '文章、內容型網站 (有機會出現 Google 探索)'
            ]
          ]
        }
      },
      {
        id: 'robots-header',
        type: 'paragraph',
        data: {
          text: 'PDF、圖片無 <code>&lt;head&gt;</code> 的檔案，可改用 HTTP 回應標頭 <code>X-Robots-Tag</code>，效果與 meta robots 同'
        }
      },
      {
        id: 'robots-header-code',
        type: 'code',
        data: { language: 'text', filename: 'HTTP 回應標頭', code: SEO_X_ROBOTS }
      },
      {
        id: 'robots-warning',
        type: 'warning',
        data: {
          tone: 'warning',
          title: 'noindex 的頁面，不能同時在 robots.txt 擋掉',
          message:
            '搜尋引擎必須先爬取這頁，才讀得到裡面的 noindex。如果 robots.txt 已經禁止爬取，爬蟲就不會進來讀標籤，網址反而可能因為其他網站的連結，以<b>沒有摘要</b>的形式繼續出現在搜尋結果裡。若想把頁面移出搜尋結果，要用 noindex 並允許爬取；robots.txt 是用來控制爬取，而不是控制收錄。兩者的差異後續再完整的說明。'
        }
      },
      {
        id: 'robots-staging',
        type: 'warning',
        data: {
          tone: 'tip',
          title: '測試環境記得阻擋收錄，正式環境也要記得移除',
          message:
            '測試站或預覽部署若被搜尋引擎收錄，就會和正式站的內容重複。常見做法是在非正式環境加上 noindex 或用密碼保護，以環境變數來控制。凡之，另種常見事故則是上線時忘記把測試用的 noindex 移除，導致整個網站從搜尋結果消失。上線檢查清單需注意。'
        }
      },
      {
        id: 'h-others',
        type: 'header',
        data: { text: 'viewport、charset 與 lang', level: 2 }
      },
      {
        id: 'others-1',
        type: 'paragraph',
        data: {
          text: '這三個標籤看起來跟 SEO 沒什麼關係，卻是網頁能被正確讀取與使用的基礎：'
        }
      },
      {
        id: 'others-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b><code>&lt;meta name="viewport"&gt;</code></b>：若無此行，手機瀏覽器會把網頁視為桌機頁面縮小顯示，文字需要放大才看得清楚。Google 現在以<b>行動版網頁</b>為主要的索引與排名依據（行動版優先索引），若手機體驗不佳，會影響整個網站。內容寫 <code>width=device-width, initial-scale=1</code> 即可，不要加 <code>user-scalable=no</code> 禁止縮放，否則會讓需要放大閱讀的讀者無法使用。',
            '<b><code>&lt;meta charset="utf-8"&gt;</code></b>：指定文字編碼，避免中文變成亂碼。瀏覽器只會在文件開頭尋找它，所以需放在 <code>&lt;head&gt;</code> 的最前面，排在 title 之前。',
            '<b><code>&lt;html lang="zh-Hant"&gt;</code></b>：宣告頁面的主要語言。繁體中文可寫 <code>zh-Hant</code> 繁體中文或 <code>zh-TW</code> 台灣使用的中文。'
          ]
        }
      },
      {
        id: 'others-lang',
        type: 'warning',
        data: {
          tone: 'note',
          title: 'Google 不靠 lang 判斷語言，但它仍然重要',
          message:
            'Google 表示會直接分析頁面內容來判斷語言，並不依賴 <code>lang</code> 屬性；多語系網站要讓搜尋引擎找到其他語言的版本，則使用 hreflang。但 <code>lang</code> 會影響螢幕閱讀器使用什麼語言念出內容、瀏覽器是否提示翻譯、中文字型與斷行的選擇，其他搜尋引擎也可能參考它，所以也別省略。'
        }
      },
      {
        id: 'h-obsolete',
        type: 'header',
        data: { text: '已經沒有作用的寫法', level: 2 }
      },
      {
        id: 'obsolete-1',
        type: 'paragraph',
        data: {
          text: 'SEO 有些做法已過時，舊專案較常見。基本上無害，沒有助益，少數則會帶來反效果：'
        }
      },
      {
        id: 'obsolete-table',
        type: 'table',
        data: {
          withHeadings: true,
          content: [
            ['寫法', '現況'],
            ['<code>&lt;meta name="keywords"&gt;</code>', 'Google 於 2009 年已表示不使用它來排名。'],
            ['<code>&lt;meta name="revisit-after"&gt;</code>', '搜尋引擎不支援，爬取頻率應由搜尋引擎自行決定'],
            [
              '<code>&lt;meta http-equiv="refresh"&gt;</code> 轉址',
              '搜尋引擎多半看得懂，但對使用者與無障礙不友善；搬移網址應使用伺服器端的 301 轉址'
            ],
            ['在 title、alt、隱藏文字裡堆砌關鍵字', '違反 Google 的垃圾內容政策，可能導致排名下降'],
            [
              '<code>&lt;meta name="author"&gt;</code>、<code>&lt;meta name="copyright"&gt;</code>',
              '無害，但對排名沒有影響；作者資訊應改為使用結構化資料'
            ]
          ]
        }
      },
      {
        id: 'h-nuxt',
        type: 'header',
        data: { text: '在 Nuxt 裡設定', level: 2 }
      },
      {
        id: 'nuxt-1',
        type: 'paragraph',
        data: {
          text: '在 Nuxt 裡，標籤分成兩類處理：<b>全站都相同的</b>就放在 <code>nuxt.config.ts</code> 的 <code>app.head</code>，至於<b>每頁不同的</b>在相對應頁面裡使用 <code>useSeoMeta</code> 設定。'
        }
      },
      {
        id: 'nuxt-config',
        type: 'code',
        data: { language: 'ts', filename: 'nuxt.config.ts', code: SEO_NUXT_CONFIG }
      },
      {
        id: 'nuxt-2',
        type: 'paragraph',
        data: {
          text: '<code>useSeoMeta</code> 為 Nuxt 內建的組合式函式，參數有完整的型別提示，因此打錯屬性名稱會報錯提示，比人工 <code>meta</code> 陣列安全。值還可以使用函式，資料載入或改變後標籤會跟著更新：'
        }
      },
      {
        id: 'nuxt-seo-meta',
        type: 'code',
        data: { language: 'vue', filename: 'pages/articles/[slug].vue', code: SEO_USE_SEO_META }
      },
      {
        id: 'nuxt-3',
        type: 'paragraph',
        data: {
          text: '若每頁的標題都想加上同樣的品牌名稱，可以在 <code>app.vue</code> 設定 <code>titleTemplate</code>，各頁再微調：'
        }
      },
      {
        id: 'nuxt-template',
        type: 'code',
        data: { language: 'vue', filename: 'app.vue', code: SEO_TITLE_TEMPLATE }
      },
      {
        id: 'nuxt-4',
        type: 'paragraph',
        data: {
          text: '本站做法是把各頁的標題與描述集中寫在同份檔案，再包成一個 <code>useSiteSeo</code> 組合式函式，連同輸出分享卡片與 canonical。好處是要調整文案時統一管理，不用擔心哪頁漏設：'
        }
      },
      {
        id: 'nuxt-site',
        type: 'code',
        data: { language: 'ts', filename: 'shared/site.ts、useSiteSeo.ts（節錄）', code: SEO_SITE_PAGES }
      },
      {
        id: 'nuxt-ssr',
        type: 'warning',
        data: {
          tone: 'tip',
          title: '為什麼 Nuxt 適合做 SEO',
          message:
            'Nuxt 預設使用伺服器端渲染 (SSR)，<code>useSeoMeta</code> 設定的標籤會直接進伺服器回傳的 HTML 裡。如果是純前端渲染的 SPA，標籤要等 JavaScript 執行後才會出現，不執行 JavaScript 的爬蟲（包括多數社群平台的分享預覽）就讀不到。渲染方式對 SEO 的影響後續再補充說明。'
        }
      },
      {
        id: 'h-check',
        type: 'header',
        data: { text: '怎麼確認設定有沒有生效', level: 2 }
      },
      {
        id: 'check-list',
        type: 'list',
        data: {
          style: 'ordered',
          items: [
            '<b>檢視網頁原始碼</b>（Windows：<code>Ctrl+U</code>，macOS：<code>Cmd+Option+U</code>）：此處顯示的是伺服器回傳的原始 HTML，即爬蟲第一眼看到的內容。請注意別用開發者工具的 Elements 面板確認，那裡顯示的是 JavaScript 執行後的結果，即使原始 HTML 裡沒有標籤也可能在那裡出現。',
            '<b>Lighthouse 的 SEO 檢測</b>：Chrome 開發者工具的 Lighthouse 面板勾選 SEO，會檢查 title、description、viewport、可爬取的連結、圖片 alt 等基本項目。可確認 SEO 狀況。',
            '<b>Google Search Console 的網址審查</b>：輸入網址，可以看到 Google 實際抓到、轉譯後的 HTML，以及該頁是否被索引、為何沒有。是最準確的方法，設定方式後續說明。',
            '<b>用 <code>site:</code> 搜尋</b>：在 Google 搜尋 <code>site:你的網域</code>，可以大致看到哪些頁面已被收錄、標題與摘要呈現模樣。結果數量只是估計值，不夠精確，僅適合快速確認。'
          ]
        }
      },
      {
        id: 'h-summary',
        type: 'header',
        data: { text: '本篇重點整理', level: 2 }
      },
      {
        id: 'summary-table',
        type: 'table',
        data: {
          withHeadings: true,
          content: [
            ['標籤', '要不要寫', '重點'],
            ['<code>&lt;title&gt;</code>', '每頁必寫', '每頁不同、內容在前品牌在後、不堆砌關鍵字'],
            ['<code>meta description</code>', '建議每頁寫', '不影響排名但影響點擊；每頁不同，重點放前面'],
            ['<code>meta robots</code>', '需限制時再寫', '預設就是允許收錄；noindex 的頁面不能被 robots.txt 擋掉'],
            ['<code>meta viewport</code>', '必寫', '<code>width=device-width, initial-scale=1</code>，不要禁止縮放'],
            ['<code>meta charset</code>', '必寫', '放在 head 的最前面'],
            ['<code>html lang</code>', '必寫', '<code>zh-Hant</code> 或 <code>zh-TW</code>，影響無障礙與翻譯'],
            ['<code>meta keywords</code>', '不用寫', '主流搜尋引擎已不再使用']
          ]
        }
      },
      {
        id: 'next',
        type: 'paragraph',
        data: {
          text: '把這些基本標籤顧好，搜尋結果上每頁就會有清楚的標題與摘要。不過網頁被看見的管道不單搜尋引擎，分享到 LINE、Facebook、X 時顯示的預覽卡片需用到另一套標籤。下一篇<a href="/articles/seo-open-graph">社群分享卡片</a>會說明 Open Graph 與 X Card 的設定，以及預覽圖不出現、更新後仍顯示舊圖的處理方式。'
        }
      }
    ]
  }
}
