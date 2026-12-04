import type { Post } from './types'

/**
 * 前端 SEO 實戰系列（5/10）：結構化資料 JSON-LD。
 * 讀者：會寫 HTML / Vue / Nuxt、已經處理過 title / description / canonical，想讓搜尋引擎「看懂」頁面內容的前端工程師。
 * 重點：schema.org 與 JSON-LD 的基本語法、常用類型（WebSite / Person / Organization / BlogPosting / BreadcrumbList）、
 * 用 @graph 與 @id 串連、在 Nuxt 以 useHead 輸出、複合式搜尋結果的現況（FAQ 與 HowTo 已不再顯示）、驗證工具與規範。
 * 事實以 Google Search Central 截至 2026 年的文件為準：FAQ 複合式搜尋結果自 2026-05-07 起停止顯示、
 * HowTo 於 2023 年移除、網站連結搜尋框於 2024 年 11 月移除、麵包屑複合式結果文件標示僅於電腦版提供。
 */

export const LD_BASIC = `<!-- 放在 <head> 或 <body> 都可以，一頁可以有多段 -->
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  "headline": "結構化資料 JSON-LD：讓搜尋引擎看懂你的頁面",
  "datePublished": "2026-12-04T10:00:00+08:00",
  "dateModified": "2026-12-04T10:00:00+08:00",
  "author": {
    "@type": "Person",
    "name": "Jhih-Syun Hu",
    "url": "https://example.com/"
  },
  "image": "https://example.com/images/posts/json-ld/cover.jpg"
}
</script>`

export const LD_MICRODATA = `<!-- Microdata：屬性直接寫在 HTML 元素上 -->
<article itemscope itemtype="https://schema.org/BlogPosting">
  <h1 itemprop="headline">結構化資料 JSON-LD</h1>
  <p>
    作者：
    <span itemprop="author" itemscope itemtype="https://schema.org/Person">
      <span itemprop="name">Jhih-Syun Hu</span>
    </span>
  </p>
  <time itemprop="datePublished" datetime="2026-12-04">2026.12.04</time>
</article>`

export const LD_WEBSITE = `{
  "@context": "https://schema.org",
  "@type": "WebSite",
  "name": "Syun Portfolio",
  "alternateName": ["Syun", "Jhih-Syun Hu Portfolio"],
  "url": "https://example.com/"
}`

export const LD_PERSON = `{
  "@context": "https://schema.org",
  "@type": "Person",
  "name": "Jhih-Syun Hu",
  "alternateName": "Syun",
  "jobTitle": "Senior Front-End Engineer & Designer",
  "url": "https://example.com/",
  "image": "https://example.com/og-image.jpg",
  "knowsAbout": ["Vue.js", "Nuxt", "TypeScript", "GSAP"],
  "sameAs": [
    "https://github.com/your-account",
    "https://www.linkedin.com/in/your-account/"
  ]
}`

export const LD_ORGANIZATION = `{
  "@context": "https://schema.org",
  "@type": "Organization",
  "name": "範例設計工作室",
  "url": "https://studio.example.com/",
  "logo": "https://studio.example.com/images/logo-512.png",
  "sameAs": ["https://www.facebook.com/your-page", "https://www.instagram.com/your-account/"],
  "contactPoint": {
    "@type": "ContactPoint",
    "contactType": "customer service",
    "email": "hello@studio.example.com"
  }
}`

export const LD_ARTICLE = `{
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  "headline": "結構化資料 JSON-LD：讓搜尋引擎看懂你的頁面",
  "description": "文章摘要，和 meta description 相同即可。",
  "image": [
    "https://example.com/images/posts/json-ld/cover-16x9.jpg",
    "https://example.com/images/posts/json-ld/cover-4x3.jpg",
    "https://example.com/images/posts/json-ld/cover-1x1.jpg"
  ],
  "datePublished": "2026-12-04T10:00:00+08:00",
  "dateModified": "2026-12-10T09:30:00+08:00",
  "author": [
    {
      "@type": "Person",
      "name": "Jhih-Syun Hu",
      "url": "https://example.com/"
    }
  ],
  "mainEntityOfPage": "https://example.com/articles/seo-json-ld",
  "inLanguage": "zh-TW"
}`

export const LD_BREADCRUMB = `{
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "itemListElement": [
    {
      "@type": "ListItem",
      "position": 1,
      "name": "Articles",
      "item": "https://example.com/articles"
    },
    {
      "@type": "ListItem",
      "position": 2,
      "name": "Front-End",
      "item": "https://example.com/articles?category=frontend"
    },
    {
      "@type": "ListItem",
      "position": 3,
      "name": "結構化資料 JSON-LD"
    }
  ]
}`

export const LD_GRAPH = `{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": "https://example.com/#website",
      "url": "https://example.com/",
      "name": "Syun Portfolio",
      "publisher": { "@id": "https://example.com/#person" }
    },
    {
      "@type": "Person",
      "@id": "https://example.com/#person",
      "name": "Jhih-Syun Hu",
      "url": "https://example.com/"
    },
    {
      "@type": "BlogPosting",
      "@id": "https://example.com/articles/seo-json-ld#article",
      "headline": "結構化資料 JSON-LD：讓搜尋引擎看懂你的頁面",
      "datePublished": "2026-12-04T10:00:00+08:00",
      "isPartOf": { "@id": "https://example.com/#website" },
      "author": { "@id": "https://example.com/#person", "name": "Jhih-Syun Hu" }
    }
  ]
}`

export const LD_COMPOSABLE = `// 把物件轉成可以安全放進 <script> 的字串：
// JSON.stringify 不會跳脫「<」，標題裡若出現 </script> 會提早結束標籤，甚至被拿來注入程式
const toJsonLd = (data: object) => JSON.stringify(data).replace(/</g, '\\\\u003c')

export const useJsonLd = (data: object) => {
  useHead({
    script: [{ type: 'application/ld+json', innerHTML: toJsonLd(data) }]
  })
}`

export const LD_NUXT_PAGE = `<script setup lang="ts">
  const route = useRoute()
  const { data: post } = await useFetch(\`/api/posts/\${route.params.slug}\`)
  if (!post.value) throw createError({ statusCode: 404, fatal: true })

  const base = useSiteUrl() // 正式網域，例如 https://example.com
  const url = \`\${base}/articles/\${post.value.slug}\`

  useJsonLd({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BlogPosting',
        '@id': \`\${url}#article\`,
        headline: post.value.title,
        description: post.value.excerpt,
        datePublished: post.value.publishedAt,
        dateModified: post.value.updatedAt ?? post.value.publishedAt,
        image: \`\${base}\${post.value.cover}\`,
        mainEntityOfPage: url,
        isPartOf: { '@id': \`\${base}/#website\` },
        author: { '@type': 'Person', '@id': \`\${base}/#person\`, name: 'Jhih-Syun Hu', url: \`\${base}/\` }
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Articles', item: \`\${base}/articles\` },
          { '@type': 'ListItem', position: 2, name: post.value.title }
        ]
      }
    ]
  })
</script>`

export const LD_SITE_EXAMPLE = `// 本站首頁：WebSite + Person（精簡自 app/composables/useSiteSeo.ts）
export const usePersonSchema = () => {
  const base = useSiteUrl()
  const graph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': \`\${base}/#website\`,
        url: \`\${base}/\`,
        name: SITE.siteName,
        inLanguage: 'zh-Hant',
        publisher: { '@id': \`\${base}/#person\` }
      },
      {
        '@type': 'Person',
        '@id': \`\${base}/#person\`,
        name: SITE.name,
        alternateName: [SITE.nickname, SITE.nameZh].filter(Boolean),
        jobTitle: SITE.jobTitle,
        url: \`\${base}/\`,
        knowsAbout: SITE.skills, // 專長關鍵字
        sameAs // GitHub、LinkedIn、Instagram 等個人檔案連結
      }
    ]
  }
  useHead({ script: [{ type: 'application/ld+json', innerHTML: JSON.stringify(graph) }] })
}`

export const seoJsonLdPost: Post = {
  id: 'post-0016',
  slug: 'seo-json-ld',
  title: '結構化資料 JSON-LD：讓搜尋引擎看懂你的頁面',
  excerpt:
    '用 schema.org 詞彙與 JSON-LD 告訴搜尋引擎「這頁是一篇文章、作者是誰、屬於哪個網站」。從語法、常用類型、@graph 串連到 Nuxt 的輸出寫法，並整理複合式搜尋結果的現況與驗證工具。',
  category: 'frontend',
  tags: ['SEO', 'JSON-LD', 'Schema.org', 'Nuxt'],
  author: { name: 'Jhih-Syun Hu' },
  publishedAt: '2026-12-04T10:00:00+08:00',
  status: 'draft',
  level: 3, // 中階：已經熟悉 head 標籤與 Nuxt 的 useHead
  series: { key: 'seo', title: '前端 SEO 實戰', part: 5 },
  content: {
    time: 1796349600000,
    version: '2.30.0',
    blocks: [
      {
        id: 'intro-1',
        type: 'paragraph',
        data: {
          text: '前幾篇處理的 title、meta description、Open Graph 和 canonical，都是在告訴搜尋引擎「這一頁叫什麼、該用哪個網址」。但頁面裡的內容本身，搜尋引擎仍得自己猜：這段文字是文章標題還是廣告標語？「2026.12.04」是發佈日期還是活動日期？頁尾那個名字是作者、編輯，還是公司名稱？'
        }
      },
      {
        id: 'intro-2',
        type: 'paragraph',
        data: {
          text: '<b>結構化資料（Structured Data）</b>就是用來回答這些問題的：用一套大家約定好的詞彙，把頁面的重點整理成機器讀得懂的資料，直接告訴搜尋引擎「這是一篇 BlogPosting，標題是 X，作者是 Y，發佈於 Z」。這一篇會說明 schema.org 與 JSON-LD 的寫法、前端最常用到的幾種類型、怎麼在 Nuxt 輸出，以及近幾年 Google 複合式搜尋結果大幅縮減之後，結構化資料還值不值得做。'
        }
      },
      {
        id: 'h-what',
        type: 'header',
        data: { text: '結構化資料是什麼、能做什麼', level: 2 }
      },
      {
        id: 'what-1',
        type: 'paragraph',
        data: {
          text: '結構化資料使用的詞彙來自 <b>schema.org</b>，由 Google、Microsoft（Bing）與 Yahoo 在 2011 年共同發起、Yandex 隨後加入，定義了數百種類型（<code>Person</code>、<code>Organization</code>、<code>Article</code>、<code>Product</code>、<code>Event</code>…）以及每種類型可以有的屬性（<code>name</code>、<code>author</code>、<code>datePublished</code>…）。各家搜尋引擎都讀同一套詞彙，所以寫一次就能通用。'
        }
      },
      {
        id: 'what-2',
        type: 'paragraph',
        data: { text: '在 Google 搜尋裡，結構化資料主要有兩個作用：' }
      },
      {
        id: 'what-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b>幫助理解頁面</b>：明確標示作者、日期、所屬網站、麵包屑路徑等資訊，Google 判斷「這頁在講什麼、是誰寫的」時有更可靠的依據，例如搜尋結果顯示的網站名稱與文章日期。',
            '<b>取得複合式搜尋結果（Rich Results）的資格</b>：食譜的評分與烹調時間、商品的價格與庫存、活動的日期與地點、職缺資訊等特殊樣式，都需要對應的結構化資料。'
          ]
        }
      },
      {
        id: 'what-note',
        type: 'warning',
        data: {
          tone: 'note',
          title: '結構化資料不會直接提升排名',
          message:
            '加上結構化資料不代表排名會變好，也不保證一定會出現複合式搜尋結果：Google 會依搜尋內容、裝置與頁面品質決定要不要顯示。它的價值在於「讓搜尋引擎少猜一點」，以及在符合條件時有機會得到更醒目的呈現，間接影響點閱率。'
        }
      },
      {
        id: 'h-format',
        type: 'header',
        data: { text: '三種格式：為什麼選 JSON-LD', level: 2 }
      },
      {
        id: 'format-1',
        type: 'paragraph',
        data: {
          text: 'schema.org 的詞彙可以用三種格式寫進頁面：<b>JSON-LD</b>、<b>Microdata</b> 與 <b>RDFa</b>。Google 三種都支援，但官方文件明確建議使用 JSON-LD。先看同樣的資訊用 Microdata 怎麼寫：'
        }
      },
      {
        id: 'format-microdata',
        type: 'code',
        data: { language: 'html', filename: 'Microdata', code: LD_MICRODATA }
      },
      {
        id: 'format-2',
        type: 'paragraph',
        data: {
          text: 'Microdata 與 RDFa 都是把屬性直接寫在 HTML 元素上，資料和畫面綁在一起：設計改版、元件重構時，<code>itemprop</code> 很容易被刪掉或搬錯位置，而且資料的巢狀結構必須跟著 DOM 的巢狀結構走。JSON-LD 則是一段獨立的 <code>&lt;script type="application/ld+json"&gt;</code>，內容是一般的 JSON：'
        }
      },
      {
        id: 'format-jsonld',
        type: 'code',
        data: { language: 'html', filename: 'JSON-LD', code: LD_BASIC }
      },
      {
        id: 'format-table',
        type: 'table',
        data: {
          withHeadings: true,
          content: [
            ['', 'JSON-LD', 'Microdata / RDFa'],
            ['寫在哪裡', '獨立的 <code>&lt;script&gt;</code>，不影響 HTML 結構', '分散在各個 HTML 元素的屬性上'],
            ['維護', '集中在一處，和版面無關', '改版面時容易一起被改壞'],
            ['產生方式', '用程式組成物件再序列化，適合框架與 CMS', '要在模板裡逐一加屬性'],
            ['Google 的建議', '建議使用', '支援，但非首選']
          ]
        }
      },
      {
        id: 'format-3',
        type: 'paragraph',
        data: {
          text: '對前端工程師來說 JSON-LD 還有一個好處：資料通常已經在 JavaScript 裡（API 回應、CMS 內容、設定檔），直接組成物件、<code>JSON.stringify</code> 就完成了，不必在模板裡到處加屬性。<code>&lt;script&gt;</code> 放在 <code>&lt;head&gt;</code> 或 <code>&lt;body&gt;</code> 都可以，一頁也可以有好幾段。'
        }
      },
      {
        id: 'h-syntax',
        type: 'header',
        data: { text: '基本語法：@context、@type 與屬性', level: 2 }
      },
      {
        id: 'syntax-1',
        type: 'paragraph',
        data: { text: '回頭看上面那段 JSON-LD，裡面只有三種東西：' }
      },
      {
        id: 'syntax-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b><code>@context</code></b>：宣告使用哪一套詞彙，固定寫 <code>"https://schema.org"</code>。巢狀的物件會沿用外層的設定，不必重複寫。',
            '<b><code>@type</code></b>：這個物件是什麼類型，大小寫要和 schema.org 一致（<code>BlogPosting</code>，不是 <code>blogPosting</code>）。',
            '<b>屬性</b>：該類型可用的欄位。值可以是文字、數字、網址，也可以是另一個物件，例如 <code>author</code> 是一個 <code>Person</code>；同一個屬性有多個值時用陣列。'
          ]
        }
      },
      {
        id: 'syntax-2',
        type: 'paragraph',
        data: {
          text: 'schema.org 的類型有繼承關係：<code>BlogPosting</code> 繼承自 <code>SocialMediaPosting</code>，再往上是 <code>Article</code>、<code>CreativeWork</code>、<code>Thing</code>，所以上層的屬性（例如 <code>Thing</code> 的 <code>name</code>、<code>url</code>、<code>sameAs</code>）都能用。查詢某個類型有哪些屬性，直接看 schema.org 上該類型的頁面即可。'
        }
      },
      {
        id: 'syntax-tip',
        type: 'warning',
        data: {
          tone: 'tip',
          title: 'schema.org 能用的屬性，不等於 Google 會讀的屬性',
          message:
            'schema.org 是一份很大的詞彙表，Google 只使用其中一部分。每種複合式搜尋結果在 Google Search Central 都有自己的文件，列出「必要屬性」與「建議屬性」。想取得特定的搜尋樣式，以 Google 的文件為準；其餘屬性寫了無害，但不要期待一定有效果。'
        }
      },
      {
        id: 'syntax-format',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b>網址用絕對網址</b>：<code>https://example.com/images/a.jpg</code>，不要寫 <code>/images/a.jpg</code>，和 <a href="/articles/seo-open-graph">og:image</a>、<a href="/articles/seo-canonical">canonical</a> 的道理相同。',
            '<b>日期用 ISO 8601 並帶時區</b>：<code>2026-12-04T10:00:00+08:00</code>。只寫日期或省略時區，Google 會以自己的方式推測，可能差一天。',
            '<b>必須是合法的 JSON</b>：屬性名稱用雙引號、最後一個項目後面不能有逗號、不能寫註解。手寫最容易出錯的就是這裡，用程式產生可以避免。'
          ]
        }
      },
      {
        id: 'h-types',
        type: 'header',
        data: { text: '前端最常用的五種類型', level: 2 }
      },
      {
        id: 'types-1',
        type: 'paragraph',
        data: {
          text: '個人網站、部落格、公司官網這類常見的網站，用到的類型其實不多。以下五種涵蓋了大部分情境，各自的範例都可以直接放進 <code>&lt;script type="application/ld+json"&gt;</code>。'
        }
      },
      {
        id: 'h-website',
        type: 'header',
        data: { text: 'WebSite：網站名稱', level: 3 }
      },
      {
        id: 'website-1',
        type: 'paragraph',
        data: {
          text: 'Google 搜尋結果會在每筆結果上方顯示<b>網站名稱</b>，判斷來源之一就是首頁的 <code>WebSite</code> 結構化資料。<code>name</code> 填你希望顯示的名稱，<code>alternateName</code> 可以列出縮寫或其他常用名稱，<code>url</code> 填首頁網址。只需要放在首頁。'
        }
      },
      {
        id: 'website-code',
        type: 'code',
        data: { language: 'json', filename: 'WebSite（首頁）', code: LD_WEBSITE }
      },
      {
        id: 'website-note',
        type: 'warning',
        data: {
          tone: 'note',
          title: '網站連結搜尋框已經移除',
          message:
            '過去常見的寫法會在 <code>WebSite</code> 裡加上 <code>potentialAction</code>（<code>SearchAction</code>），讓搜尋結果出現站內搜尋框。Google 已於 2024 年 11 月移除這個功能，現在不需要再加；舊網站留著也不會出錯，只是不再有作用。'
        }
      },
      {
        id: 'h-person',
        type: 'header',
        data: { text: 'Person 與 Organization：網站背後是誰', level: 3 }
      },
      {
        id: 'person-1',
        type: 'paragraph',
        data: {
          text: '個人網站用 <code>Person</code>，公司或品牌用 <code>Organization</code>（或更細的子類型，例如 <code>LocalBusiness</code>）。這兩種類型最重要的屬性是 <code>sameAs</code>：列出同一個人或組織在其他平台的官方頁面（GitHub、LinkedIn、Facebook 粉專、維基百科等），幫助搜尋引擎把分散在各處的資料認成同一個實體。'
        }
      },
      {
        id: 'person-code',
        type: 'code',
        data: { language: 'json', filename: 'Person', code: LD_PERSON }
      },
      {
        id: 'org-code',
        type: 'code',
        data: { language: 'json', filename: 'Organization', code: LD_ORGANIZATION }
      },
      {
        id: 'person-2',
        type: 'paragraph',
        data: {
          text: '<code>Organization</code> 的 <code>logo</code> 是 Google 選擇搜尋結果與知識面板中標誌的參考來源之一，建議提供方形、在白底上清楚可辨識的圖片。要注意的是，知識面板是否出現由 Google 依知名度與資料可信度決定，寫了 <code>Person</code> 或 <code>Organization</code> 並不保證會出現，但它能讓「這個網站屬於誰」更明確。'
        }
      },
      {
        id: 'h-article',
        type: 'header',
        data: { text: 'BlogPosting：文章頁', level: 3 }
      },
      {
        id: 'article-1',
        type: 'paragraph',
        data: {
          text: 'Google 支援 <code>Article</code>、<code>NewsArticle</code>、<code>BlogPosting</code> 三種文章類型，個人部落格與技術文章用 <code>BlogPosting</code> 最貼切。Google 的文章結構化資料<b>沒有必要屬性</b>，但建議提供以下這些：'
        }
      },
      {
        id: 'article-code',
        type: 'code',
        data: { language: 'json', filename: 'BlogPosting', code: LD_ARTICLE }
      },
      {
        id: 'article-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b><code>headline</code></b>：文章標題。建議和頁面上的 <code>&lt;h1&gt;</code> 一致，不要另外塞關鍵字。',
            '<b><code>image</code></b>：文章的代表圖片，可以提供多種比例（16:9、4:3、1:1）讓 Google 依版面挑選；圖片要能被爬取與索引，並且與文章內容相關。',
            '<b><code>datePublished</code> / <code>dateModified</code></b>：發佈與最後修改時間。<code>dateModified</code> 只在內容有實質更新時才改，不要每次部署都換成今天，這種做法很容易被識破，也會讓日期失去意義。',
            '<b><code>author</code></b>：作者用 <code>Person</code>（或 <code>Organization</code>）物件，<code>name</code> 只放姓名（不要加職稱或「作者：」），<code>url</code> 指向能代表作者的頁面，例如個人網站或作者介紹頁。多位作者時用陣列分開列出。'
          ]
        }
      },
      {
        id: 'h-breadcrumb',
        type: 'header',
        data: { text: 'BreadcrumbList：麵包屑', level: 3 }
      },
      {
        id: 'breadcrumb-1',
        type: 'paragraph',
        data: {
          text: '<code>BreadcrumbList</code> 描述這一頁在網站裡的位置。Google 可能用它取代搜尋結果裡的網址，顯示成「example.com › Articles › Front-End」這樣的路徑（Google 文件目前標示這個樣式於電腦版提供）。每一層是一個 <code>ListItem</code>，必須有 <code>position</code>（從 1 開始）與 <code>name</code>，<code>item</code> 填該層的網址；最後一層（目前頁面）可以省略 <code>item</code>，Google 會使用目前頁面的網址。'
        }
      },
      {
        id: 'breadcrumb-code',
        type: 'code',
        data: { language: 'json', filename: 'BreadcrumbList', code: LD_BREADCRUMB }
      },
      {
        id: 'breadcrumb-2',
        type: 'paragraph',
        data: {
          text: '麵包屑應該反映使用者實際瀏覽的路徑，不一定要和網址結構一模一樣。一頁至少要有兩層才有意義；如果頁面本身就有顯示麵包屑（像本站文章頁左上角的「Articles / Front-End」），結構化資料的內容要和畫面一致。'
        }
      },
      {
        id: 'h-graph',
        type: 'header',
        data: { text: '用 @graph 與 @id 串成一張圖', level: 2 }
      },
      {
        id: 'graph-1',
        type: 'paragraph',
        data: {
          text: '一個文章頁通常會同時有 <code>WebSite</code>、<code>Person</code>、<code>BlogPosting</code>、<code>BreadcrumbList</code>。可以寫成好幾段 <code>&lt;script&gt;</code>，但它們彼此之間其實有關係：文章屬於這個網站、作者是這個人、網站的發佈者也是這個人。<code>@graph</code> 把多個物件放在同一個陣列裡，再用 <code>@id</code> 互相引用：'
        }
      },
      {
        id: 'graph-code',
        type: 'code',
        data: { language: 'json', filename: '@graph', code: LD_GRAPH }
      },
      {
        id: 'graph-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b><code>@id</code> 是識別碼，不是連結</b>：慣例是用「頁面網址＋<code>#</code>＋名稱」，例如 <code>https://example.com/#person</code>，保證全站唯一且穩定即可，搜尋引擎不會去開啟這個網址。',
            '<b>引用只寫 <code>@id</code></b>：<code>{ "@id": "https://example.com/#person" }</code> 代表「同一份資料裡 <code>@id</code> 為這個值的那個物件」，Person 的完整資料只需寫一次。',
            '<b>跨頁引用要保守</b>：同一頁內的引用可以正確解析；但搜尋引擎不保證會把 A 頁的 <code>@id</code> 對應到 B 頁定義的物件。所以範例中文章的 <code>author</code> 除了 <code>@id</code>，仍保留 <code>name</code>，即使單獨解析這一頁也有完整的作者資訊。'
          ]
        }
      },
      {
        id: 'graph-site',
        type: 'paragraph',
        data: {
          text: '以本站為例，首頁用 <code>@graph</code> 輸出 <code>WebSite</code> 與 <code>Person</code>，網站的 <code>publisher</code> 指向 Person 的 <code>@id</code>；Person 的 <code>sameAs</code> 由個人檔案的連結清單自動產生，新增平台帳號時結構化資料會跟著更新：'
        }
      },
      {
        id: 'graph-site-code',
        type: 'code',
        data: { language: 'ts', filename: 'app/composables/useSiteSeo.ts（精簡）', code: LD_SITE_EXAMPLE }
      },
      {
        id: 'h-nuxt',
        type: 'header',
        data: { text: '在 Nuxt 輸出 JSON-LD', level: 2 }
      },
      {
        id: 'nuxt-1',
        type: 'paragraph',
        data: {
          text: 'Nuxt 的 <code>useHead</code> 可以輸出任意 <code>&lt;script&gt;</code>，<code>type</code> 設成 <code>application/ld+json</code>、內容放在 <code>innerHTML</code> 即可。在伺服器端渲染時，這段 JSON-LD 會直接出現在 HTML 原始碼裡，爬蟲不必執行 JavaScript 就讀得到。建議包成一個 composable，順便處理字元跳脫：'
        }
      },
      {
        id: 'nuxt-composable',
        type: 'code',
        data: { language: 'ts', filename: 'app/composables/useJsonLd.ts', code: LD_COMPOSABLE }
      },
      {
        id: 'nuxt-escape',
        type: 'warning',
        data: {
          tone: 'warning',
          title: '內容來自 CMS 或使用者時，一定要跳脫 &lt;',
          message:
            '<code>JSON.stringify</code> 產生的是合法 JSON，但不會跳脫 <code>&lt;</code>。如果文章標題或留言裡出現 <code>&lt;/script&gt;</code>，瀏覽器會在那裡提早結束 <code>&lt;script&gt;</code>，後面的文字就被當成 HTML 解析，形成 XSS 漏洞。把 <code>&lt;</code> 換成 <code>\\u003c</code> 之後，JSON 解析出來的值完全相同，卻不會被 HTML 解析器誤判。內容全部由自己掌控時風險很低，但養成習慣比較安全。'
        }
      },
      {
        id: 'nuxt-2',
        type: 'paragraph',
        data: {
          text: '在文章頁使用：資料用 <code>useFetch</code> 取得，確保伺服器端渲染時就有內容，再組成 <code>@graph</code>：'
        }
      },
      {
        id: 'nuxt-page',
        type: 'code',
        data: { language: 'vue', filename: 'app/pages/articles/[slug].vue', code: LD_NUXT_PAGE }
      },
      {
        id: 'nuxt-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b>在 <code>setup</code> 裡同步呼叫</b>：<code>useHead</code> 要在元件的 <code>setup</code> 階段呼叫，伺服器端才會把它寫進 HTML。如果放在 <code>onMounted</code> 或點擊事件裡，只會在瀏覽器端加上，原始碼裡看不到。',
            '<b>資料要在伺服器端就取得</b>：用 <code>useFetch</code> / <code>useAsyncData</code> 並 <code>await</code>，不要在 <code>onMounted</code> 裡 fetch，否則伺服器輸出的 JSON-LD 會是空的。原因在<a href="/articles/seo-rendering">渲染方式那一篇</a>詳細說明。',
            '<b>元件卸載時會自動移除</b>：<code>useHead</code> 加上的標籤會跟著元件的生命週期，換頁後舊頁面的 JSON-LD 會被移除，不會重複累積。',
            '<b>和 <code>useSeoMeta</code> 共用資料</b>：標題、摘要、圖片網址，和 meta 標籤用同一份變數，避免 JSON-LD 與 meta 不一致。'
          ]
        }
      },
      {
        id: 'nuxt-module',
        type: 'warning',
        data: {
          tone: 'tip',
          title: '類型多、頁面多時可以考慮模組',
          message:
            '社群的 <code>nuxt-schema-org</code> 模組（Nuxt SEO 系列之一）提供 <code>useSchemaOrg</code> 與 <code>defineArticle</code>、<code>definePerson</code> 等函式，會自動補上 <code>@id</code>、串連 <code>@graph</code>，並帶有型別提示。頁面類型不多時，自己寫一個 composable 已經很夠用，也比較容易看懂輸出的內容。'
        }
      },
      {
        id: 'h-rich',
        type: 'header',
        data: { text: '複合式搜尋結果的現況', level: 2 }
      },
      {
        id: 'rich-1',
        type: 'paragraph',
        data: {
          text: '網路上很多 SEO 教學還在推薦「加上 FAQ 結構化資料，搜尋結果就會多出可展開的問答」，這已經過時了。Google 近幾年持續精簡搜尋結果頁，陸續淘汰使用率低或容易被濫用的樣式。截至 2026 年的狀況：'
        }
      },
      {
        id: 'rich-table',
        type: 'table',
        data: {
          withHeadings: true,
          content: [
            ['類型', '現況'],
            [
              'FAQ（<code>FAQPage</code>）',
              '2023 年 8 月起只對知名的政府與醫療網站顯示；2026 年 5 月 7 日起完全不再顯示'
            ],
            ['HowTo', '2023 年先限縮到電腦版，隨後完全移除'],
            ['網站連結搜尋框（<code>SearchAction</code>）', '2024 年 11 月移除'],
            ['其他較少用的類型', '2025 年起分批淘汰（例如 Course Info、Claim Review、Estimated Salary 等）'],
            ['文章（Article / BlogPosting）', '仍支援，用於理解標題、日期、圖片與作者'],
            ['麵包屑（BreadcrumbList）', '仍支援，文件標示於電腦版顯示'],
            ['商品、食譜、活動、職缺、影片、評論摘要等', '仍支援，各有必要屬性與內容規範']
          ]
        }
      },
      {
        id: 'rich-2',
        type: 'paragraph',
        data: {
          text: '已淘汰的標記不需要急著刪掉：Google 表示這些資料不會造成問題，只是不再產生特殊樣式。但也不必再為新頁面加上去。目前支援哪些樣式、各自需要哪些屬性，以 Google Search Central 的「結構化資料搜尋庫（Search Gallery）」為準，它會隨 Google 的調整更新，比任何文章（包括這篇）都可靠。'
        }
      },
      {
        id: 'rich-3',
        type: 'paragraph',
        data: {
          text: '那麼，複合式搜尋結果變少了，結構化資料還值得做嗎？對一般網站來說，答案仍然是值得，只是期待要調整：<code>WebSite</code>、<code>Person</code> / <code>Organization</code>、<code>BlogPosting</code>、<code>BreadcrumbList</code> 這幾種成本很低，能讓搜尋引擎正確理解網站名稱、作者與頁面關係；其他搜尋引擎與各種讀取網頁的工具也會參考 schema.org 資料。至於商品、活動、食譜這類有明確樣式的網站，結構化資料仍然直接影響搜尋結果的呈現，更是必做。'
        }
      },
      {
        id: 'h-rules',
        type: 'header',
        data: { text: '最重要的規則：只標記看得到的內容', level: 2 }
      },
      {
        id: 'rules-1',
        type: 'paragraph',
        data: {
          text: '結構化資料是寫給機器看的，使用者看不到，因此很容易被拿來「多報一點」：在 JSON-LD 裡放頁面上沒有的五星評分、塞進一長串關鍵字、把廣告頁標成新聞。Google 的結構化資料規範對此有明確要求，違反時可能被判定為垃圾內容，頁面失去複合式搜尋結果的資格，嚴重時會收到 Search Console 的人工處罰通知。'
        }
      },
      {
        id: 'rules-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b>標記的內容必須出現在頁面上</b>：JSON-LD 裡的標題、作者、價格、評分，使用者在畫面上要看得到。不能標記隱藏的內容，也不能標記其他頁面的內容。',
            '<b>內容必須一致且正確</b>：價格、日期、庫存要和畫面相同；JSON-LD 寫「有庫存」但頁面顯示「售完」，就是不一致。',
            '<b>不能誤導</b>：自己寫的評價標成第三方評論、虛構作者、把過期的活動標成即將舉行，都屬於違規。',
            '<b>選最貼切的類型</b>：一般文章不要因為想要某種樣式而硬標成 <code>Recipe</code> 或 <code>Event</code>。',
            '<b>每一頁標記自己的內容</b>：全站共用同一段 <code>BlogPosting</code>，或在列表頁標記每篇文章的完整內容，都不正確。列表頁的每篇文章應該在它自己的頁面上標記。'
          ]
        }
      },
      {
        id: 'rules-note',
        type: 'warning',
        data: {
          tone: 'note',
          title: '寫了沒錯誤，也不代表會顯示',
          message:
            '通過驗證只代表「格式正確、符合資格」。Google 仍會依頁面品質、搜尋內容與使用者裝置決定是否顯示複合式搜尋結果，也可能只顯示其中一部分。新加的標記通常要等頁面被重新爬取與索引後才會生效。'
        }
      },
      {
        id: 'h-test',
        type: 'header',
        data: { text: '驗證與監控工具', level: 2 }
      },
      {
        id: 'test-1',
        type: 'paragraph',
        data: { text: '結構化資料寫錯不會有任何畫面上的錯誤，一定要用工具檢查。常用的有三個，用途各不相同：' }
      },
      {
        id: 'test-table',
        type: 'table',
        data: {
          withHeadings: true,
          content: [
            ['工具', '檢查什麼', '適合的時機'],
            [
              'Google 複合式搜尋結果測試（Rich Results Test）',
              '只檢查 Google 支援的複合式搜尋結果類型：是否符合資格、缺少哪些必要或建議屬性；可以輸入網址或貼上程式碼，並查看轉譯後的 HTML',
              '上線前確認 Google 讀得到、有沒有錯誤'
            ],
            [
              'Schema Markup Validator（validator.schema.org）',
              '依 schema.org 詞彙檢查所有類型與屬性，不論 Google 是否支援',
              '檢查 <code>Person</code>、<code>WebSite</code> 等 Google 沒有對應樣式的類型、檢查拼字與巢狀結構'
            ],
            [
              'Google Search Console',
              '「強化項目」與複合式搜尋結果報表：全站已索引頁面的有效項目、警告與錯誤數量；網址審查可看單頁的偵測結果',
              '上線後長期監控，改版後發現大量錯誤'
            ]
          ]
        }
      },
      {
        id: 'test-2',
        type: 'paragraph',
        data: {
          text: '用 Rich Results Test 測試 <code>Person</code> 或 <code>WebSite</code> 時，常會看到「未偵測到任何複合式搜尋結果項目」，這不代表寫錯，只是這些類型沒有對應的 Google 樣式，改用 Schema Markup Validator 檢查即可。另外，測試工具輸入網址時抓的是正式網站，本機開發中的頁面可以用「程式碼」分頁貼上 HTML 原始碼測試。'
        }
      },
      {
        id: 'test-tip',
        type: 'warning',
        data: {
          tone: 'tip',
          title: '先用「檢視原始碼」確認有沒有輸出',
          message:
            '在瀏覽器按右鍵「檢視網頁原始碼」（不是 DevTools 的 Elements 面板），搜尋 <code>ld+json</code>。原始碼裡找得到，代表伺服器端已經輸出，所有爬蟲都讀得到；只在 Elements 面板裡看得到，代表是 JavaScript 執行後才加上的。Google 能讀取以 JavaScript 產生的結構化資料，但其他爬蟲不一定，也更容易因轉譯問題而遺漏。'
        }
      },
      {
        id: 'h-summary',
        type: 'header',
        data: { text: '檢查清單', level: 2 }
      },
      {
        id: 'summary-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '首頁：<code>WebSite</code>（<code>name</code>、<code>url</code>）＋ <code>Person</code> 或 <code>Organization</code>（<code>sameAs</code>、<code>logo</code>）。',
            '文章頁：<code>BlogPosting</code>（<code>headline</code>、<code>image</code>、<code>datePublished</code>、<code>dateModified</code>、<code>author</code>）＋ <code>BreadcrumbList</code>。',
            '網址都是絕對網址、日期帶時區、JSON 合法、<code>&lt;</code> 已跳脫。',
            '所有標記的內容都在畫面上看得到，且數值一致。',
            '「檢視網頁原始碼」看得到 JSON-LD；Rich Results Test 與 Schema Markup Validator 沒有錯誤。',
            '不再為新頁面加 FAQ、HowTo、SearchAction；支援的類型以 Google 的 Search Gallery 為準。'
          ]
        }
      },
      {
        id: 'next',
        type: 'paragraph',
        data: {
          text: '結構化資料是「另外附上的說明書」，但搜尋引擎理解頁面的主要依據，仍然是頁面本身的 HTML。下一篇<a href="/articles/seo-semantic-html">頁面內容結構</a>會回到 HTML：語意化標籤、標題層級、圖片 alt、連結寫法，以及無障礙與 SEO 重疊的地方。'
        }
      }
    ]
  }
}
