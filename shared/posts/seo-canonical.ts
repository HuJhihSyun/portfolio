import type { Post } from './types'

/**
 * 前端 SEO 實戰系列（3/10）：網址與索引控制。
 * 讀者：會寫 Vue / Nuxt，知道 title 與分享卡片（第一、二篇），但對「同一頁有很多網址」、轉址狀態碼、noindex 沒有概念的前端工程師。
 * 重點：重複內容不是懲罰而是訊號分散、canonical 是提示不是指令、統一 HTTPS / www / 結尾斜線、
 * 301/308 與 302/307 的差別（Nitro routeRules 預設 307）、404 與 soft 404、noindex 與 robots.txt 的關係、hreflang、好的網址結構。
 * 內容以 Google Search Central 的〈整合重複網址〉〈重新導向〉〈本地化版本〉等文件為準。
 */

export const CANONICAL_HTML = `<!-- 放在 <head>，一頁只放一個，用含 https:// 的絕對網址 -->
<link rel="canonical" href="https://example.com/articles/seo-canonical" />`

export const CANONICAL_NUXT = `// app/composables/useCanonical.ts
// route.path 不含查詢參數與 #，正好去掉 ?utm_source=... 這類追蹤參數
export const useCanonical = () => {
  const route = useRoute()
  const base = useSiteUrl() // 正式網域，來自 NUXT_PUBLIC_SITE_URL（見上一篇）
  const url = computed(() => base + route.path)

  useHead({ link: [{ rel: 'canonical', href: url }] })
  useSeoMeta({ ogUrl: url }) // og:url 與 canonical 保持一致
}`

export const CANONICAL_HEADER = `HTTP/1.1 200 OK
Content-Type: application/pdf
Link: <https://example.com/files/resume.pdf>; rel="canonical"`

export const TRAILING_SLASH_TS = `// server/middleware/trailing-slash.ts
// 把 /articles/ 這類結尾有斜線的網址，永久轉址到沒有斜線的版本（首頁 / 除外）
export default defineEventHandler((event) => {
  const url = getRequestURL(event)
  if (url.pathname !== '/' && url.pathname.endsWith('/')) {
    const path = url.pathname.replace(/\\/+$/, '')
    return sendRedirect(event, path + url.search, 301)
  }
})`

export const VERCEL_JSON = `{
  "trailingSlash": false
}`

export const REDIRECT_NUXT = `// nuxt.config.ts
export default defineNuxtConfig({
  routeRules: {
    // 本站實例：教學拆成兩篇後，舊網址永久轉到基礎篇
    '/articles/text-scramble': {
      redirect: { to: '/articles/text-scramble-basic', statusCode: 301 }
    },
    // 整個目錄搬家：** 會帶上後面的路徑
    '/blog/**': { redirect: { to: '/articles/**', statusCode: 301 } }
  }
})`

export const REDIRECT_PAGE = `// 頁面或路由中介層裡依資料決定轉址（例如文章改了 slug）
if (post.slug !== route.params.slug) {
  await navigateTo('/articles/' + post.slug, { redirectCode: 301 }) // 預設是 302
}`

export const NOT_FOUND_VUE = `<!-- app/pages/articles/[slug].vue（節錄） -->
<script setup lang="ts">
  const route = useRoute()
  const post = getPost(String(route.params.slug))

  if (!post) {
    // 在伺服器端丟出 404：回應的狀態碼是真的 404，並顯示 app/error.vue
    throw createError({ statusCode: 404, statusMessage: 'Article not found', fatal: true })
  }
</script>`

export const CURL_STATUS = `# -I 只看回應標頭；第一行就是狀態碼
curl -I https://example.com/articles/not-exist
# HTTP/2 404

# -L 跟著轉址走，可以看到整條轉址鏈
curl -sIL http://example.com/articles/text-scramble | grep -iE '^(HTTP|location)'`

export const NOINDEX_HTML = `<!-- 不要出現在搜尋結果，但頁面上的連結照常追蹤 -->
<meta name="robots" content="noindex" />

<!-- 只針對 Google -->
<meta name="googlebot" content="noindex" />`

export const NOINDEX_NUXT = `// 單一頁面：例如感謝頁、站內搜尋結果頁
useSeoMeta({ robots: 'noindex' })

// nuxt.config.ts：整個路徑用 HTTP 標頭處理（PDF、圖片等非 HTML 檔案也適用）
export default defineNuxtConfig({
  routeRules: {
    '/admin/**': { headers: { 'X-Robots-Tag': 'noindex' } }
  }
})`

export const HREFLANG_HTML = `<!-- 每個語言版本的 <head> 都放這一整組（包含自己） -->
<link rel="alternate" hreflang="zh-Hant" href="https://example.com/articles/seo-canonical" />
<link rel="alternate" hreflang="en" href="https://example.com/en/articles/seo-canonical" />
<link rel="alternate" hreflang="ja" href="https://example.com/ja/articles/seo-canonical" />
<link rel="alternate" hreflang="x-default" href="https://example.com/articles/seo-canonical" />

<!-- canonical 指向自己，不要全部指向中文版 -->
<link rel="canonical" href="https://example.com/en/articles/seo-canonical" />`

export const seoCanonicalPost: Post = {
  id: 'post-0014',
  slug: 'seo-canonical',
  title: '網址與索引控制：canonical、轉址、404 與 noindex 的正確用法',
  excerpt:
    '同一篇內容能用好幾個網址打開，搜尋引擎該收錄哪一個？本篇從重複內容談起，整理 canonical 寫法、HTTPS 與結尾斜線的統一、301 與 302 的差別、soft 404、noindex，以及 hreflang 與好的網址結構。',
  category: 'frontend',
  tags: ['SEO', 'Canonical', 'HTTP', 'Nuxt'],
  author: { name: 'Jhih-Syun Hu' },
  publishedAt: '2026-12-04T10:00:00+08:00',
  status: 'draft',
  level: 2, // 初階：會寫 Vue / Nuxt，知道 HTTP 狀態碼的基本概念
  series: { key: 'seo', title: '前端 SEO 實戰', part: 3 },
  content: {
    time: 1796349600000,
    version: '2.30.0',
    blocks: [
      {
        id: 'intro-1',
        type: 'paragraph',
        data: {
          text: '對使用者來說，<code>/about</code> 和 <code>/about/</code> 是同一頁，網址後面多了 <code>?utm_source=line</code> 也還是同一頁。但在搜尋引擎眼中，這些都是<b>不同的網址</b>：每一個都可能被各自爬取、各自累積外部連結，最後由搜尋引擎自己判斷要在結果中顯示哪一個。'
        }
      },
      {
        id: 'intro-2',
        type: 'paragraph',
        data: {
          text: '<a href="/articles/seo-open-graph">上一篇</a>設定分享卡片時提到，<code>og:url</code> 要和 canonical 一致。這篇就來把「網址」這件事講清楚：重複內容怎麼來的、怎麼用 canonical 與轉址告訴搜尋引擎哪個是正本、找不到的頁面該回什麼狀態碼、哪些頁面不該出現在搜尋結果，以及多語系網站與網址結構的基本原則。'
        }
      },
      {
        id: 'h-duplicate',
        type: 'header',
        data: { text: '同一頁、很多網址：重複內容是怎麼來的', level: 2 }
      },
      {
        id: 'dup-1',
        type: 'paragraph',
        data: { text: '幾乎每個網站都有重複內容，而且大多不是刻意的。常見的來源有：' }
      },
      {
        id: 'dup-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b>通訊協定與主機名稱</b>：<code>http://</code> 與 <code>https://</code>、<code>www.example.com</code> 與 <code>example.com</code>。',
            '<b>結尾斜線與大小寫</b>：<code>/about</code> 與 <code>/about/</code>；網址路徑區分大小寫，<code>/About</code> 也是另一個網址。',
            '<b>查詢參數</b>：<code>utm_source</code>、<code>fbclid</code>、<code>gclid</code> 這類追蹤參數，排序、篩選參數，或舊系統的工作階段 ID。',
            '<b>同一內容多個路徑</b>：商品同時掛在 <code>/shoes/a</code> 與 <code>/sale/a</code>，或文章同時有 <code>/articles/a</code> 與 <code>/2026/12/a</code>。',
            '<b>其他網域</b>：測試環境、部署平台的預設網域（例如 <code>xxx.vercel.app</code>）被收錄，或文章轉貼到 Medium、DEV.to。'
          ]
        }
      },
      {
        id: 'dup-2',
        type: 'paragraph',
        data: {
          text: 'Google 遇到內容相同或高度相似的網址，會把它們歸成一組，從中挑一個當作<b>標準網址（canonical URL）</b>，搜尋結果通常只顯示這一個，其他網址則視為重複版本。問題在於，如果你沒有明確表態，Google 挑中的可能不是你想要的那個：例如帶著 <code>?fbclid=</code> 的網址，或是 <code>vercel.app</code> 的預設網域。'
        }
      },
      {
        id: 'dup-myth',
        type: 'warning',
        data: {
          tone: 'note',
          title: '重複內容會被懲罰嗎？',
          message:
            '這是流傳很廣的迷思。站內因為技術原因產生的重複網址，不會被當成作弊處罰；真正的問題是<b>訊號分散</b>：外部連結、分享分散在好幾個網址上，爬蟲也把時間花在重複的頁面。只有大量抄襲、刻意複製內容來操縱排名，才屬於違反 Google 垃圾內容政策的範圍。'
        }
      },
      {
        id: 'dup-3',
        type: 'paragraph',
        data: {
          text: 'Google 參考的訊號有好幾種，強度由高到低大致是：<b>永久轉址</b>、<b><code>rel="canonical"</code></b>、<b>出現在 sitemap</b>。此外，站內連結指向哪個網址、是否為 HTTPS，也會影響判斷。這些訊號彼此一致時，Google 最容易採用你指定的網址，以下逐一說明。'
        }
      },
      {
        id: 'h-canonical',
        type: 'header',
        data: { text: 'canonical：告訴搜尋引擎哪個是正本', level: 2 }
      },
      {
        id: 'canonical-1',
        type: 'paragraph',
        data: {
          text: '<code>&lt;link rel="canonical"&gt;</code> 的意思是：「這一頁的正本在這個網址」。寫法只有一行：'
        }
      },
      {
        id: 'canonical-code',
        type: 'code',
        data: { language: 'html', filename: 'HTML', code: CANONICAL_HTML }
      },
      {
        id: 'canonical-hint',
        type: 'paragraph',
        data: {
          text: '最重要的觀念：<b>canonical 是提示，不是指令</b>。Google 會把它當作強烈的參考，但如果兩個網址的內容差很多、其他訊號互相矛盾（例如 canonical 指向 A，站內連結和 sitemap 卻都用 B），Google 可能另選一個。在 Search Console 的網址審查工具裡，可以同時看到「使用者宣告的標準網址」與「Google 選擇的標準網址」，兩者不同時，就是訊號不一致的警訊。'
        }
      },
      {
        id: 'canonical-rules',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b>用絕對網址</b>：相對路徑雖然可以運作，Google 不建議使用；寫完整的 <code>https://</code> 網址最不會出錯。',
            '<b>每個可索引的頁面都寫自我參照</b>：正本頁面的 canonical 指向自己。這樣當有人用 <code>?utm_source=</code> 連過來時，這個帶參數的版本也會指回乾淨的網址。',
            '<b>一頁只放一個，放在 <code>&lt;head&gt;</code></b>：出現多個不同的 canonical，搜尋引擎可能全部忽略。',
            '<b>指向可以被索引的 200 頁面</b>：不要指向轉址、404 或設了 noindex 的頁面。',
            '<b>所有訊號保持一致</b>：canonical、<code>og:url</code>、sitemap 裡的網址、站內連結，全部使用同一個版本。',
            '<b>不要全部指向首頁</b>：canonical 只適用於內容相同或高度相似的頁面，內容不同的頁面指來指去，只會被忽略。'
          ]
        }
      },
      {
        id: 'canonical-pagination',
        type: 'warning',
        data: {
          tone: 'warning',
          title: '分頁的第 2 頁不要 canonical 到第 1 頁',
          message:
            '文章列表的 <code>?page=2</code> 和第 1 頁內容不同，不是重複頁面。Google 的建議是每一頁各自寫自我參照的 canonical，並用一般的 <code>&lt;a href&gt;</code> 連結到下一頁，讓爬蟲找得到後面的文章。以前常見的 <code>rel="prev"</code> / <code>rel="next"</code>，Google 已經不再使用。'
        }
      },
      {
        id: 'canonical-nuxt-1',
        type: 'paragraph',
        data: {
          text: '在 Nuxt 裡，canonical 用 <code>useHead</code> 輸出，在 SSR 時就會出現在 HTML 裡。本站的 <code>useSiteSeo</code> 用正式網域加上頁面路徑組合；若想讓每一頁自動帶上，可以寫成依目前路由產生的 composable。<code>route.path</code> 不含查詢參數，剛好把追蹤參數去掉：'
        }
      },
      {
        id: 'canonical-nuxt-code',
        type: 'code',
        data: { language: 'ts', filename: 'app/composables/useCanonical.ts', code: CANONICAL_NUXT }
      },
      {
        id: 'canonical-js',
        type: 'warning',
        data: {
          tone: 'note',
          title: 'canonical 要寫在原始 HTML 裡',
          message:
            'Google 建議 canonical 直接寫在伺服器回傳的 HTML 中。純前端渲染的 SPA 用 JavaScript 事後加上的 canonical，有被忽略或判讀錯誤的風險；更糟的是原始 HTML 裡寫了一個、JavaScript 又改成另一個，訊號互相矛盾。用 SSR 或 SSG 輸出最穩定。'
        }
      },
      {
        id: 'canonical-header-1',
        type: 'paragraph',
        data: {
          text: 'PDF 這類非 HTML 的檔案沒有 <code>&lt;head&gt;</code>，可以改用 HTTP 回應標頭宣告；同一個頁面則只用一種方式，不要 HTML 與標頭同時寫：'
        }
      },
      {
        id: 'canonical-header-code',
        type: 'code',
        data: { language: 'text', filename: 'HTTP 回應標頭', code: CANONICAL_HEADER }
      },
      {
        id: 'canonical-syndication',
        type: 'warning',
        data: {
          tone: 'tip',
          title: '文章轉貼到 Medium、DEV.to',
          message:
            'canonical 也可以跨網域：轉貼的文章把 canonical 指回自己網站的原文，Medium 的匯入功能與 DEV.to 的 <code>canonical_url</code> 欄位都支援。不過 Google 的文件也提醒，轉貼版本與原文常有差異，跨網域 canonical 不一定被採用；要確保轉貼版本不搶走原文的排名，最可靠的做法是請轉貼平台對該頁設定 noindex。'
        }
      },
      {
        id: 'h-unify',
        type: 'header',
        data: { text: '統一網址：HTTPS、www 與結尾斜線', level: 2 }
      },
      {
        id: 'unify-1',
        type: 'paragraph',
        data: {
          text: 'canonical 解決的是「已經有重複網址時，誰是正本」；更好的做法是讓重複的網址根本打不開，用永久轉址把所有變體導向同一個版本。最常見的三種變體：'
        }
      },
      {
        id: 'unify-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b>HTTP → HTTPS</b>：所有 <code>http://</code> 請求永久轉址到 <code>https://</code>，並啟用 HSTS。Google 在挑選標準網址時本來就偏好 HTTPS 版本，Vercel、Netlify 等平台也預設會處理這一步。',
            '<b>www 與非 www</b>：兩者在 SEO 上沒有優劣，重點是<b>只選一個</b>，另一個永久轉址過去。在 Vercel 的 Domains 設定裡，兩個網域都加入後，把其中一個設為轉址到另一個即可。',
            '<b>結尾斜線</b>：根網址 <code>https://example.com</code> 與 <code>https://example.com/</code> 視為同一個；但其他路徑有沒有斜線，就是兩個不同的網址。同樣選定一種，另一種轉址。'
          ]
        }
      },
      {
        id: 'unify-slash-1',
        type: 'paragraph',
        data: {
          text: '結尾斜線特別容易被忽略：Vue Router 預設不區分結尾斜線，所以在 Nuxt 專案裡，<code>/articles</code> 與 <code>/articles/</code> 都會回傳 200 並顯示同一頁。只要每頁都有正確的 canonical，Google 通常能自行整併；想要更乾淨，可以在部署平台設定，例如 Vercel 的 <code>vercel.json</code>：'
        }
      },
      {
        id: 'unify-vercel-code',
        type: 'code',
        data: { language: 'json', filename: 'vercel.json', code: VERCEL_JSON }
      },
      {
        id: 'unify-slash-2',
        type: 'paragraph',
        data: {
          text: '設為 <code>false</code> 後，結尾有斜線的網址會以 308 轉址到沒有斜線的版本。不使用 Vercel 時，也可以用 Nitro 的伺服器中介層自己處理：'
        }
      },
      {
        id: 'unify-middleware-code',
        type: 'code',
        data: { language: 'ts', filename: 'server/middleware/trailing-slash.ts', code: TRAILING_SLASH_TS }
      },
      {
        id: 'unify-middleware-note',
        type: 'warning',
        data: {
          tone: 'note',
          title: '伺服器中介層只在有伺服器時執行',
          message:
            '用 <code>nuxt generate</code> 產生純靜態網站時，請求不會經過 Nitro，中介層不會執行，轉址要交給主機平台的設定處理。另外，上線後才調整斜線規則時，記得同步更新站內連結與 sitemap，不要讓自己的連結一直經過轉址。'
        }
      },
      {
        id: 'h-params',
        type: 'header',
        data: { text: '查詢參數與篩選頁', level: 2 }
      },
      {
        id: 'params-1',
        type: 'paragraph',
        data: {
          text: '查詢參數是重複網址的最大來源，但不是所有參數都該一視同仁。判斷的關鍵是：<b>這個參數有沒有改變頁面的主要內容？</b>'
        }
      },
      {
        id: 'params-table',
        type: 'table',
        data: {
          withHeadings: true,
          content: [
            ['參數類型', '例子', '建議'],
            [
              '追蹤參數',
              '<code>utm_source</code>、<code>fbclid</code>、<code>gclid</code>',
              '內容完全相同：canonical 指向不帶參數的網址'
            ],
            ['排序', '<code>?sort=price</code>', '只是順序不同：canonical 指向預設排序的網址'],
            [
              '篩選',
              '<code>?color=red</code>',
              '若「紅色鞋子」本身有人搜尋、內容也夠多，可以當作獨立頁面（最好改成 <code>/shoes/red</code>）；否則 canonical 指回未篩選的列表'
            ],
            ['分頁', '<code>?page=2</code>', '內容不同：每頁自我參照，用 <code>&lt;a href&gt;</code> 連結'],
            ['站內搜尋', '<code>/search?q=vue</code>', '結果頁幾乎無限多種：設 noindex（見下文）']
          ]
        }
      },
      {
        id: 'params-2',
        type: 'paragraph',
        data: {
          text: 'Search Console 以前有一個「網址參數」工具，可以告訴 Google 每個參數的作用，已在 2022 年停用，現在只能靠 canonical、站內連結與 robots.txt 自行處理。實務上的原則：<b>站內連結一律用乾淨的網址</b>，參數的順序保持固定（不要一下 <code>?a=1&amp;b=2</code>、一下 <code>?b=2&amp;a=1</code>）；篩選組合多到幾乎無限的大型電商，才需要進一步用 robots.txt 限制爬取範圍，這部分在<a href="/articles/seo-robots-sitemap">下一篇</a>說明。'
        }
      },
      {
        id: 'params-hash',
        type: 'warning',
        data: {
          tone: 'warning',
          title: '# 後面的內容不算網址',
          message:
            'Google 建立索引時通常會忽略網址中 <code>#</code> 之後的片段，canonical 也不應該指向帶 <code>#</code> 的網址。所以用 Vue Router 的 <code>createWebHashHistory</code>（網址像 <code>/#/about</code>）做的網站，所有頁面在搜尋引擎眼中都是同一個首頁。需要被搜尋到的網站，請用 <code>createWebHistory</code>，Nuxt 預設就是這種模式。'
        }
      },
      {
        id: 'h-redirect',
        type: 'header',
        data: { text: '轉址：301、308、302、307 怎麼選', level: 2 }
      },
      {
        id: 'redirect-1',
        type: 'paragraph',
        data: {
          text: '網址改了、文章合併了、網域換了，都需要轉址。轉址的狀態碼分成「永久」與「暫時」兩類，選錯的後果是：搜尋引擎可能繼續收錄舊網址。'
        }
      },
      {
        id: 'redirect-table',
        type: 'table',
        data: {
          withHeadings: true,
          content: [
            ['狀態碼', '性質', '請求方法', 'Google 的解讀'],
            ['<b>301</b> Moved Permanently', '永久', '可能把 POST 改成 GET', '強烈訊號：新網址是標準網址'],
            ['<b>308</b> Permanent Redirect', '永久', '保留原本的方法', '與 301 相同'],
            ['<b>302</b> Found', '暫時', '可能把 POST 改成 GET', '微弱訊號：傾向保留原網址'],
            ['<b>307</b> Temporary Redirect', '暫時', '保留原本的方法', '與 302 相同']
          ]
        }
      },
      {
        id: 'redirect-2',
        type: 'paragraph',
        data: {
          text: '對 SEO 而言，301 與 308 沒有差別，302 與 307 也沒有差別，差別只在「永久」或「暫時」。<b>網址永久改變，就用永久轉址</b>：舊網址累積的排名訊號會轉移到新網址，搜尋結果也會逐步換成新網址。暫時轉址只適合真正暫時的情況，例如維護期間把使用者導到公告頁。'
        }
      },
      {
        id: 'redirect-nuxt-1',
        type: 'paragraph',
        data: {
          text: '在 Nuxt 裡，固定的轉址規則寫在 <code>nuxt.config.ts</code> 的 <code>routeRules</code>。本站把第一篇教學拆成基礎、進階兩篇後，就是用它把舊網址轉到基礎篇：'
        }
      },
      {
        id: 'redirect-nuxt-code',
        type: 'code',
        data: { language: 'ts', filename: 'nuxt.config.ts', code: REDIRECT_NUXT }
      },
      {
        id: 'redirect-nuxt-warning',
        type: 'warning',
        data: {
          tone: 'warning',
          title: 'routeRules 的 redirect 預設是 307',
          message:
            "只寫 <code>redirect: '/new'</code> 時，Nitro 預設回傳的是暫時轉址 307。網址永久搬家時，要像上面一樣用物件寫法明確指定 <code>statusCode: 301</code>。同樣地，頁面裡用 <code>navigateTo</code> 轉址時，伺服器端預設是 302，需要時加上 <code>redirectCode: 301</code>："
        }
      },
      {
        id: 'redirect-page-code',
        type: 'code',
        data: { language: 'ts', filename: 'app/pages/articles/[slug].vue', code: REDIRECT_PAGE }
      },
      {
        id: 'redirect-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b>避免轉址鏈</b>：A → B → C 會拖慢使用者，Googlebot 也只會跟隨有限的次數（文件寫最多 10 次）。改網址時，把舊規則直接指向最終網址。',
            '<b>轉址至少保留一年</b>：Google 建議網站搬家時，轉址至少維持一年，讓搜尋引擎與外部連結都有時間更新。',
            '<b>更新站內連結</b>：轉址是給外部連結與舊書籤的保險，自己的導覽列、文章內連結、sitemap 要直接改成新網址。',
            '<b>轉到內容相符的頁面</b>：刪掉的文章全部轉到首頁，Google 會把它視為 soft 404（下一段說明），沒有相對應的新頁面時，回傳 404 反而比較正確。',
            '<b>伺服器端轉址優先</b>：meta refresh 與 JavaScript 轉址 Google 也看得懂，但不如 HTTP 狀態碼明確，其他爬蟲更不一定支援。'
          ]
        }
      },
      {
        id: 'h-404',
        type: 'header',
        data: { text: '404、410 與 soft 404', level: 2 }
      },
      {
        id: 'notfound-1',
        type: 'paragraph',
        data: {
          text: '找不到的頁面就該回傳 <b>404 Not Found</b>，這聽起來理所當然，卻是前端框架最常出錯的地方。404 本身不是壞事：每個網站都有刪掉或打錯的網址，Google 也明確表示 404 不會影響網站其他頁面的排名。真正有問題的是「該 404 卻沒有 404」。'
        }
      },
      {
        id: 'notfound-table',
        type: 'table',
        data: {
          withHeadings: true,
          content: [
            ['回應', '意思', '搜尋引擎的處理'],
            ['404 Not Found', '找不到', '不收錄；已收錄的網址會在重新爬取後移除'],
            ['410 Gone', '已永久移除', '與 404 的效果幾乎相同，移除速度的差異很小'],
            ['soft 404', '回傳 200，內容卻是「找不到」', 'Search Console 會標示為錯誤，Google 會把它當作 404 處理'],
            ['503 Service Unavailable', '暫時無法服務', '稍後再來；維護時使用，可搭配 Retry-After 標頭']
          ]
        }
      },
      {
        id: 'notfound-soft',
        type: 'paragraph',
        data: {
          text: '<b>soft 404</b> 指的是伺服器回傳 200 OK，但頁面內容是「找不到這個頁面」，或幾乎沒有內容。在 SPA 裡特別常見：靜態主機把所有路徑都回傳同一份 <code>index.html</code>，前端路由再顯示「找不到」元件，HTTP 狀態碼卻一律是 200。搜尋引擎看到 200，就可能把一堆錯誤網址當成正常頁面處理。'
        }
      },
      {
        id: 'notfound-nuxt-1',
        type: 'paragraph',
        data: {
          text: 'Nuxt 用 SSR 時，只要在伺服器端執行階段丟出 <code>createError</code>，回應的狀態碼就是真的 404，並顯示 <code>app/error.vue</code>。本站的文章頁就是這樣處理不存在的 slug：'
        }
      },
      {
        id: 'notfound-nuxt-code',
        type: 'code',
        data: { language: 'vue', filename: 'app/pages/articles/[slug].vue', code: NOT_FOUND_VUE }
      },
      {
        id: 'notfound-nuxt-2',
        type: 'paragraph',
        data: {
          text: '本站的 <code>error.vue</code> 另外加上了 <code>noindex</code>，多一層保險。動態路由（<code>[slug].vue</code>、<code>[...slug].vue</code>）一定要自己判斷資料是否存在，否則任何網址都能打開一個空殼頁面，就是典型的 soft 404。寫完用 <code>curl</code> 或 DevTools 的 Network 面板確認狀態碼：'
        }
      },
      {
        id: 'notfound-curl',
        type: 'code',
        data: { language: 'bash', filename: 'Terminal', code: CURL_STATUS }
      },
      {
        id: 'notfound-5xx',
        type: 'warning',
        data: {
          tone: 'note',
          title: '5xx 錯誤要盡快修',
          message:
            '偶發的 500、503 不會立刻影響收錄，但持續出現時，Google 會降低爬取頻率，長期下去已收錄的網址也可能被移除。計畫性的維護用 503 並加上 <code>Retry-After</code>，比回傳 200 的維護頁面正確。'
        }
      },
      {
        id: 'h-noindex',
        type: 'header',
        data: { text: 'noindex：不要出現在搜尋結果', level: 2 }
      },
      {
        id: 'noindex-1',
        type: 'paragraph',
        data: {
          text: '有些頁面使用者需要看得到，卻不該出現在搜尋結果裡：表單送出後的感謝頁、站內搜尋結果、登入頁、會員專區、錯誤頁。這時用 <code>noindex</code>（<a href="/articles/seo-basics">第一篇</a>介紹 meta robots 時提過），這裡補充它和 canonical、robots.txt 之間的關係：'
        }
      },
      {
        id: 'noindex-code',
        type: 'code',
        data: { language: 'html', filename: 'HTML', code: NOINDEX_HTML }
      },
      {
        id: 'noindex-2',
        type: 'paragraph',
        data: {
          text: '沒有寫 robots meta 時，預設就是「可以收錄、可以追蹤連結」，所以 <code>index, follow</code> 不必特地寫。PDF、圖片這類沒有 <code>&lt;head&gt;</code> 的檔案，或想對整個路徑一次設定，可以改用 HTTP 標頭 <code>X-Robots-Tag</code>。在 Nuxt 裡兩種都很容易：'
        }
      },
      {
        id: 'noindex-nuxt-code',
        type: 'code',
        data: { language: 'ts', filename: 'Nuxt', code: NOINDEX_NUXT }
      },
      {
        id: 'noindex-table',
        type: 'table',
        data: {
          withHeadings: true,
          content: [
            ['指令', '作用'],
            ['<code>noindex</code>', '不要收錄這一頁'],
            ['<code>nofollow</code>', '不要追蹤這一頁上的連結'],
            ['<code>none</code>', '等於 <code>noindex, nofollow</code>'],
            ['<code>nosnippet</code>', '搜尋結果不顯示文字摘要'],
            ['<code>max-snippet:[數字]</code>', '摘要最多幾個字元'],
            ['<code>max-image-preview:large</code>', '允許顯示大圖預覽（想出現在 Google 探索的大圖卡片時需要）']
          ]
        }
      },
      {
        id: 'noindex-robots',
        type: 'warning',
        data: {
          tone: 'warning',
          title: 'noindex 的頁面不能被 robots.txt 擋住',
          message:
            '搜尋引擎必須爬取頁面，才看得到 noindex。如果同時在 robots.txt 用 <code>Disallow</code> 擋住這個網址，爬蟲根本不會讀取頁面，也就永遠看不到 noindex，網址反而可能因為外部連結而被收錄。「擋爬取」與「擋索引」的差別，<a href="/articles/seo-robots-sitemap">下一篇</a>會詳細說明。'
        }
      },
      {
        id: 'noindex-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b>不要用 noindex 挑選正本</b>：重複頁面之間要用 canonical；noindex 會讓那個網址完全不出現，不會把訊號轉給正本。',
            '<b>不要同時寫 noindex 與指向別頁的 canonical</b>：一個說「不要收錄」、一個說「正本在別處」，訊號矛盾。',
            '<b>移除需要時間</b>：加上 noindex 後，要等 Google 重新爬取才會生效。急著讓頁面消失，可以先用 Search Console 的「移除」工具暫時隱藏。',
            '<b>測試環境不要只靠 noindex</b>：最可靠的是加上密碼或登入保護，順便防止內容外流。'
          ]
        }
      },
      {
        id: 'h-hreflang',
        type: 'header',
        data: { text: '多語系網站與 hreflang', level: 2 }
      },
      {
        id: 'hreflang-1',
        type: 'paragraph',
        data: {
          text: '網站有中文、英文、日文版本時，三個版本內容相同、語言不同，不算重複內容，但需要用 <b><code>hreflang</code></b> 告訴 Google 它們互為翻譯版本，讓搜尋結果依使用者的語言與地區顯示對應的網址。寫法是在每個語言版本放上一整組 <code>&lt;link rel="alternate"&gt;</code>：'
        }
      },
      {
        id: 'hreflang-code',
        type: 'code',
        data: { language: 'html', filename: 'HTML（英文版頁面）', code: HREFLANG_HTML }
      },
      {
        id: 'hreflang-rules',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b>每個版本都列出所有版本，包含自己</b>：三個語言版本的 <code>&lt;head&gt;</code> 裡放的是同一組連結。',
            '<b>必須互相指向</b>：A 指向 B，B 卻沒有指回 A，這組標註會被忽略。這是最常見的錯誤。',
            '<b>用含 <code>https://</code> 的絕對網址</b>，相對路徑無效。',
            '<b><code>x-default</code></b>：使用者的語言不符合任何版本時顯示的頁面，通常是語言選擇頁或主要語系的版本。',
            '<b>每個版本的 canonical 指向自己</b>：不要把英文版的 canonical 指向中文版，那等於說英文版是中文版的重複頁面。'
          ]
        }
      },
      {
        id: 'hreflang-codes',
        type: 'paragraph',
        data: {
          text: '語言代碼使用 ISO 639-1（<code>zh</code>、<code>en</code>、<code>ja</code>），可以再加上 ISO 3166-1 的地區代碼，例如 <code>en-GB</code>、<code>zh-TW</code>。中文也可以用文字系統區分：<code>zh-Hant</code>（繁體）、<code>zh-Hans</code>（簡體），而 <code>zh-TW</code> 本身就隱含繁體中文。常見錯誤是只寫地區不寫語言（<code>tw</code>）、把日文寫成 <code>jp</code>（正確是 <code>ja</code>）、把英國寫成 <code>en-UK</code>（正確是 <code>en-GB</code>）。'
        }
      },
      {
        id: 'hreflang-redirect',
        type: 'warning',
        data: {
          tone: 'warning',
          title: '不要依 IP 或瀏覽器語言自動轉址',
          message:
            '依使用者所在地或 <code>Accept-Language</code> 自動跳轉到對應語言版本，看似貼心，但 Googlebot 主要從美國的 IP 爬取，很可能永遠只看到英文版，其他語言版本就找不到了。比較好的做法是顯示「是否切換到中文版？」的提示，並在頁面上放一般的語言切換連結。'
        }
      },
      {
        id: 'hreflang-2',
        type: 'paragraph',
        data: {
          text: '另外兩個要知道的事：每個語言版本要有<b>自己的網址</b>（<code>/en/</code> 子目錄、子網域或不同網域皆可，以子目錄最容易維護），不要用 cookie 在同一個網址切換語言，否則搜尋引擎只看得到其中一種。其次，Google 不會用 <code>hreflang</code> 或 <code>&lt;html lang&gt;</code> 判斷頁面是什麼語言，而是分析內容本身；不過 <code>lang</code> 對螢幕閱讀器與瀏覽器翻譯仍然重要，<a href="/articles/seo-basics">第一篇</a>提過的設定不要省略。用 Nuxt 做多語系時，<code>@nuxtjs/i18n</code> 模組的 <code>useLocaleHead</code> 可以自動產生 hreflang 與 canonical，記得設定好網站的完整網址。'
        }
      },
      {
        id: 'h-url',
        type: 'header',
        data: { text: '好的網址結構', level: 2 }
      },
      {
        id: 'url-1',
        type: 'paragraph',
        data: {
          text: '最後談網址本身。網址裡的關鍵字對排名的影響很小，好網址的價值主要在於：使用者在搜尋結果、分享訊息裡一眼看得懂這是什麼頁面，而且<b>長期不需要更改</b>。'
        }
      },
      {
        id: 'url-table',
        type: 'table',
        data: {
          withHeadings: true,
          content: [
            ['建議', '較差的寫法', '較好的寫法'],
            ['用有意義的單字', '<code>/p?id=1832</code>', '<code>/articles/seo-canonical</code>'],
            [
              '單字之間用連字號',
              '<code>/seo_canonical</code>、<code>/seoCanonical</code>',
              '<code>/seo-canonical</code>'
            ],
            ['全部小寫', '<code>/Articles/SEO-Canonical</code>', '<code>/articles/seo-canonical</code>'],
            [
              '簡短、層級不要太深',
              '<code>/blog/2026/12/04/frontend/seo/canonical</code>',
              '<code>/articles/seo-canonical</code>'
            ],
            ['不放工作階段 ID', '<code>/cart?sessionid=8f3a…</code>', '工作階段放在 cookie']
          ]
        }
      },
      {
        id: 'url-zh',
        type: 'paragraph',
        data: {
          text: '<b>中文網址可以用嗎？</b>可以，Google 能正確處理 UTF-8 的網址。但複製到其他地方時，中文會被編碼成一長串 <code>%E7%B6%B2%E5%9D%80…</code>，貼到通訊軟體或文件裡既不美觀，也容易被截斷。技術部落格建議使用英文 slug，本站的文章網址就是這樣命名的。'
        }
      },
      {
        id: 'url-change',
        type: 'paragraph',
        data: {
          text: '<b>網址決定了就盡量不要改。</b>真的要改（例如文章拆成兩篇、slug 命名不理想），照前面的步驟走：舊網址 301 到新網址、更新站內連結與 sitemap、新頁面的 canonical 指向自己。做得完整，搜尋排名通常能順利轉移。'
        }
      },
      {
        id: 'next',
        type: 'paragraph',
        data: {
          text: '整理一下：重複網址用轉址與 canonical 收斂成一個正本；找不到的頁面回傳真正的 404；不該出現在搜尋結果的頁面用 noindex。不過這些都是「頁面被爬到之後」才會讀取的訊號，在那之前，還有一份決定爬蟲能去哪裡的檔案。下一篇<a href="/articles/seo-robots-sitemap">robots.txt、sitemap.xml 與 Google Search Console</a>會說明如何引導爬蟲、提交網址清單，並在 Search Console 確認每一頁的收錄狀態。'
        }
      }
    ]
  }
}
