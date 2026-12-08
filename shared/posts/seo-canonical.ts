import type { Post } from './types'

/**
 * 前端 SEO 實戰系列（3/10）：網址與索引控制。
 * 讀者：會寫 Vue / Nuxt，知道 title 與分享卡片（第一、二篇），但對「同一頁有很多網址」、轉址狀態碼、noindex 沒有概念的前端工程師。
 * 重點：重複內容不是懲罰而是訊號分散、canonical 是提示不是指令、統一 HTTPS / www / 結尾斜線、
 * 301/308 與 302/307 的差別（Nitro routeRules 預設 307）、noindex 與 robots.txt 的關係、hreflang、好的網址結構。
 * 內容以 Google Search Central 的〈整合重複網址〉〈重新導向〉〈本地化版本〉等文件為準。
 */

export const CANONICAL_HTML = `<!-- 放在 <head>，一頁只放一個，用含 https:// 的絕對網址 -->
<link rel="canonical" href="https://example.com/articles/seo-canonical" />`

export const CANONICAL_NUXT = `// app/composables/useCanonical.ts
// route.path 不含查詢參數與 #，正好去掉 ?utm_source=... 這類追蹤參數
export const useCanonical = () => {
  const route = useRoute()
  const base = useSiteUrl() // 正式網域，來自 NUXT_PUBLIC_SITE_URL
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
  title: '網址與索引控制：canonical、轉址與 noindex 的正確用法',
  excerpt:
    '網站中，同一篇內容能用數個網址開啟，搜尋引擎如何判斷該收錄何者？本篇將討論重複內容時的處理方式，整理 canonical 寫法、HTTPS 與結尾斜線統一、301 與 302 的差別、noindex，以及 hreflang 與良好的網址結構。',
  category: 'frontend',
  tags: ['SEO', 'Canonical', 'HTTP', 'Nuxt'],
  author: { name: 'Jhih-Syun Hu' },
  publishedAt: '2026-12-08T15:00:00+08:00',
  status: 'published',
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
          text: '對使用者而言，<code>/about</code> 和 <code>/about/</code> 是同一頁，網址後面多了 <code>?utm_source=line</code> 參數也依然是同一頁。但對於搜尋引擎眼中，這些皆為<b>不同的網址</b>：每一個都可能被<b>各自爬取</b>、<b>各自累積</b>外部連結，最後由搜尋引擎自行判斷要在搜尋結果中顯示哪一項。'
        }
      },
      {
        id: 'intro-2',
        type: 'paragraph',
        data: {
          text: '<a href="/articles/seo-open-graph">上一篇</a>設定分享卡片時便提及，<code>og:url</code> 需和 canonical 一致。於是，這篇試著討論<b>網址</b>這回事：重複內容怎麼來的？如何用 canonical 與轉址告知搜尋引擎何者是正版、找不到的頁面該回什麼狀態碼、哪些頁面不該出現在搜尋結果，以及多語系網站與網址結構的基本原則。'
        }
      },
      {
        id: 'h-duplicate',
        type: 'header',
        data: { text: '同一頁多個網址：重複內容怎麼來的', level: 2 }
      },
      {
        id: 'dup-1',
        type: 'paragraph',
        data: { text: '幾乎每個網站都有重複內容，而且多半並非刻意。常見的來源包含：' }
      },
      {
        id: 'dup-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b>通訊協定與主機名稱</b>：<code>http://</code> 與 <code>https://</code>、<code>www.example.com</code> 與 <code>example.com</code>。',
            '<b>結尾斜線與大小寫</b>：<code>/about</code> 與 <code>/about/</code>；網址路徑區分大小寫，<code>/About</code> 算是另個網址。',
            '<b>查詢參數</b>：<code>utm_source</code>、<code>fbclid</code>、<code>gclid</code> 這類追蹤參數，排序、篩選參數。',
            '<b>相同內容多個路徑</b>：商品同時掛在 <code>/shoes/a</code> 與 <code>/sale/a</code>，或文章同時多種分類路徑。',
            '<b>其他網域</b>：測試環境、部署平台預設網域 (<code>vercel.app</code>) 被收錄，或文章轉貼到 Medium。'
          ]
        }
      },
      {
        id: 'dup-2',
        type: 'paragraph',
        data: {
          text: 'Google 遇到內容相同或高度相似的網址，會把它們歸成一組，從中挑選其一視作<b>標準網址（canonical URL）</b>，搜尋結果通常只顯示這個，其他網址則視為重複版本。問題在於，假如作者並未明確表態，Google 挑中的可能不是自己想要的選項：例如帶著 <code>?fbclid=</code> 參數的網址，或是部署 <code>vercel.app</code> 的預設網域。'
        }
      },
      {
        id: 'dup-myth',
        type: 'warning',
        data: {
          tone: 'note',
          title: '重複內容會被扣分嗎？',
          message:
            '站內因為技術原因產生的重複網址，不會被當成作弊處罰；但真正的問題是<b>訊號分散</b>：外部連結、分享分散在數個網址上，爬蟲也把時間耗在重複的頁面。只有大量抄襲、刻意複製內容以操縱排名，才屬於違反 Google 垃圾內容政策的範圍。'
        }
      },
      {
        id: 'dup-3',
        type: 'paragraph',
        data: {
          text: 'Google 參考的標準有很多種，比重由高到低大致是：<b>永久轉址</b>、<b><code>rel="canonical"</code></b>、<b>出現在 sitemap</b>。此外，站內連結指向哪個網址、是否為 HTTPS，也會影響判斷。當這些訊號彼此一致時，Google 最容易採用自己指定的網址，以下逐一說明。'
        }
      },
      {
        id: 'h-canonical',
        type: 'header',
        data: { text: 'canonical：告訴搜尋引擎哪個是正版', level: 2 }
      },
      {
        id: 'canonical-1',
        type: 'paragraph',
        data: {
          text: '<code>&lt;link rel="canonical"&gt;</code> 的用意為告知「本頁的正版是這個網址」。寫法只有一行：'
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
          text: '很重要的：<b>canonical 只是提示，並非指令</b>。Google 會把它當作強烈的參考，但假如兩個網址的內容差異很多、或其他訊號互相矛盾（例如 canonical 指向 A，站內連結和 sitemap 卻都用 B），Google 可能另選一個。在 Search Console 的網址審查工具裡，可以同時看到「使用者宣告的標準網址」與「Google 選擇的標準網址」，當兩者不同時，即是訊號不一致的警訊。'
        }
      },
      {
        id: 'canonical-rules',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b>用絕對網址</b>：相對路徑雖然可以運作，但不建議使用；寫完整的 <code>https://</code> 網址較不易出錯。',
            '<b>每個可索引的頁面都寫自我參照</b>：正版頁面的 canonical 指向自己。如此，當有人使用 <code>?utm_source=</code> 導連過來時，這個帶參數的版本也會指回乾淨的網址。',
            '<b>一頁只能放一個，位於 <code>&lt;head&gt;</code></b>：出現多個相異的 canonical，搜尋引擎可能選擇全部忽略。',
            '<b>指向可以被索引的頁面</b>：不要指向轉址、404 或已設定 noindex 的頁面。',
            '<b>所有訊號保持一致</b>：canonical、<code>og:url</code>、sitemap 網址、站內連結，全部使用相同版本。',
            '<b>別全指向首頁</b>：canonical 僅適用內容相同或相似的頁面，內容不同的頁面互指，會被忽略。'
          ]
        }
      },
      {
        id: 'canonical-pagination',
        type: 'warning',
        data: {
          tone: 'warning',
          title: '分頁的第二頁不可 canonical 至第一頁',
          message:
            '文章列表的 <code>?page=2</code> 和第 1 頁內容不同，並不算重複頁面。Google 的建議是每頁各自寫自我參照的 canonical，並用一般的 <code>&lt;a href&gt;</code> 連結到下一頁，讓爬蟲找得到後面的文章。'
        }
      },
      {
        id: 'canonical-nuxt-1',
        type: 'paragraph',
        data: {
          text: '在 Nuxt 裡，canonical 用 <code>useHead</code> 輸出，在 SSR 時就會出現在 HTML 裡。本站的 <code>useSiteSeo</code> 用正式網域串連頁面路徑組合；若想讓每頁自動帶上，可以寫成依目前路由產生的 composable。<code>route.path</code> 不含查詢參數，剛好可把追蹤參數移除：'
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
          title: 'canonical 必須寫在原始 HTML 裡',
          message:
            'Google 建議 canonical 直接寫在伺服器回傳的 HTML 中。純前端渲染的 SPA 用 JavaScript 事後加上的 canonical，有被忽略或判讀錯誤的風險；更糟的是，原始 HTML 裡寫了一版、JavaScript 又改成另一版，訊號互相矛盾。用 SSR 或 SSG 輸出相較穩定。'
        }
      },
      {
        id: 'canonical-header-1',
        type: 'paragraph',
        data: {
          text: 'PDF 這類非 HTML 的檔案沒有 <code>&lt;head&gt;</code>，可以改用 HTTP 回應標頭宣告：'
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
          title: '文章轉貼到 Medium、DEV.to 時 canonical 也可跨網域',
          message:
            'Medium 的匯入功能與 DEV.to 的 <code>canonical_url</code> 都支援轉貼的文章把 canonical 指回自己網站的原文。不過 Google 文件提醒，轉貼版本與原文如有差異，跨網域 canonical 不一定被採用；想確保轉貼版本不搶走原文的排名，最可靠的做法是轉貼平台對該頁設定 noindex。'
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
          text: 'canonical 解決的是「已經有重複網址時，提示誰為正版」；更好的做法是，讓重複的網址根本無法開啟，用永久轉址將所有變體導向同一個版本。最常見的三種做法：'
        }
      },
      {
        id: 'unify-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b>HTTP → HTTPS</b>：所有 <code>http://</code> 請求永久轉址到 <code>https://</code>。Google 在挑選標準網址時偏好選擇 HTTPS 版本，Vercel、Netlify 等平台預設會處理好這一步。',
            '<b>www 與非 www</b>：兩者在 SEO 上無優劣之分，重點是<b>只選一個</b>，另一個永久轉址過去。在 Vercel 的 Domains 設定裡，兩個網域都加入後，把其中一個設為轉址到另一個即可。',
            '<b>結尾斜線</b>：根網址 <code>https://example.com</code> 與 <code>https://example.com/</code> 會被視為同一個；但其他路徑是否帶斜線，就會區分為兩個不同的網址。同樣選定一種而另一種轉址。'
          ]
        }
      },
      {
        id: 'unify-slash-1',
        type: 'paragraph',
        data: {
          text: '結尾斜線特別容易被忽略：Vue Router 預設不區分結尾斜線，因此 Nuxt 專案裡，<code>/articles</code> 與 <code>/articles/</code> 皆回傳 200 並顯示同一頁。只要每頁都有正確的 canonical，Google 通常能自行整併；想要更乾淨，可用 Nitro 的伺服中介層，把結尾有斜線的網址永久轉址到沒有斜線的版本：'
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
            '<code>nuxt generate</code> 產生純靜態網站，不會經過 Nitro，中介層不執行，轉址要交由主機平台設定。此外，上線後才調整斜線規則時，需同步更新站內連結與 sitemap，否則連結會反覆經過轉址。'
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
          text: '查詢參數是造成重複網址的最大來源，但並非所有參數都該一視同仁。判斷的關鍵標準為：<b>該參數是否改變頁面的主要內容</b>？'
        }
      },
      {
        id: 'params-table',
        type: 'table',
        data: {
          withHeadings: true,
          content: [
            ['參數類型', '例子', '建議'],
            ['追蹤參數', '<code>utm_source</code>、<code>fbclid</code>', '內容完全相同：canonical 指向不帶參數的網址'],
            ['排序', '<code>?sort=price</code>', '單純順序不同：canonical 指向預設排序的網址'],
            ['篩選', '<code>?color=red</code>', '若紅色商品本身有人搜尋、內容夠多，可當作獨立頁面'],
            ['分頁', '<code>?page=2</code>', '內容不同：每頁自我參照，用 <code>&lt;a href&gt;</code> 連結'],
            ['站內搜尋', '<code>/search?q=vue</code>', '結果頁幾乎無限多種：設定 noindex']
          ]
        }
      },
      {
        id: 'params-2',
        type: 'paragraph',
        data: {
          text: '實務上的原則：<b>站內連結一律用乾淨的網址</b>，參數的順序保持固定；篩選組合多到幾乎無限的大型電商，才需要進一步用 robots.txt 限制爬取範圍，待<a href="/articles/seo-robots-sitemap">下一篇</a>說明。'
        }
      },
      {
        id: 'params-hash',
        type: 'warning',
        data: {
          tone: 'warning',
          title: '# 後續的內容不算網址',
          message:
            'Google 建立索引時通常會忽略網址中 <code>#</code> 後續的片段，canonical 也不應指向帶 <code>#</code> 的網址。所以用 Vue Router 的 <code>createWebHashHistory</code>（如 <code>/#/about</code>）做的網站，所有頁面在搜尋引擎眼中視為同個首頁。需要被搜尋的網站，請用 <code>createWebHistory</code>，Nuxt 預設此模式。'
        }
      },
      {
        id: 'h-redirect',
        type: 'header',
        data: { text: '轉址：301、308、302、307', level: 2 }
      },
      {
        id: 'redirect-1',
        type: 'paragraph',
        data: {
          text: '網址更動、文章合併或拆分、網域更換，都需要轉址。轉址的狀態碼分成<b>永久</b>與<b>暫時</b>兩類，選錯的後果是，搜尋引擎可能繼續收錄舊網址。'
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
          text: '對 SEO 而言，301 與 308 沒有差別，302 與 307 也沒有差別，差別只在永久或暫時。<b>網址永久改變，就使用永久轉址</b>：舊網址累積的排名訊號將會轉移到新網址，搜尋結果也會逐步換成新網址。暫時轉址只適合真正暫時的情況，例如維護期間把使用者導到公告頁。'
        }
      },
      {
        id: 'redirect-nuxt-1',
        type: 'paragraph',
        data: {
          text: '在 Nuxt 裡，固定的轉址規則寫在 <code>nuxt.config.ts</code> 的 <code>routeRules</code>。起初撰寫解碼特效文章時，因內容多，改成把該篇教學拆成基礎、進階兩篇，當時就用到把舊網址轉到基礎篇的設置：'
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
            "只寫 <code>redirect: '/new'</code> 時，Nitro 預設回傳的是暫時轉址 307。網址永久搬家時，要用物件寫法明確指定 <code>statusCode: 301</code>。此外，頁面裡用 <code>navigateTo</code> 轉址時，伺服端預設是 302，需要時加上 <code>redirectCode: 301</code>："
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
            '<b>避免反覆轉址</b>：A → B → C 頁面的轉址鏈會拖慢使用者，Googlebot 也只會跟隨有限的次數。改網址時，把舊規則直接指向最終網址。',
            '<b>轉址保留一年</b>：建議網站搬家時轉址至少維持一年，讓搜尋引擎與外部連結有時間更新。',
            '<b>更新站內連結</b>：轉址是給外部連結的，自己的導覽列、文章內連結、sitemap 需改成新網址。',
            '<b>轉到內容相符的頁面</b>：刪掉的文章全部轉到首頁，Google 會把它視為 soft 404（見下方提示），沒有相對應的新頁面時，回傳 404 反而比較正確。',
            '<b>伺服器端轉址優先</b>：meta refresh 與 JavaScript 轉址 Google 也看能理解，但不如 HTTP 狀態碼明確，甚至其他爬蟲說不定不支援。'
          ]
        }
      },
      {
        id: 'redirect-404-note',
        type: 'warning',
        data: {
          tone: 'note',
          title: '刪除的頁面：回傳 404，不要轉到首頁',
          message:
            '找不到的頁面應回傳 <b>404</b> 狀態碼。404 本身並不會影響網站其他頁面的排名；要避免的是 <b>soft 404</b>：伺服器回傳 200，畫面卻顯示「找不到」，或把不相關的網址都轉到首頁，Google 會在 Search Console 標示為問題。SPA 為什麼容易出現 soft 404？將於<a href="/articles/seo-rendering">第七篇</a>說明。'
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
          text: '沒有寫 robots meta 時，預設即「可以收錄、可以追蹤連結」，故 <code>index, follow</code> 不必特地寫。PDF、圖片這類沒有 <code>&lt;head&gt;</code> 的檔案，可以改用 HTTP 標頭 <code>X-Robots-Tag</code>。'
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
            '搜尋引擎必須爬取頁面，才看得到 noindex。如果同時在 robots.txt 用 <code>Disallow</code> 擋住這個網址，爬蟲根本不會讀取頁面，也就永遠看不到 noindex，網址反而可能因為外部連結而被收錄。'
        }
      },
      {
        id: 'noindex-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b>別用 noindex 挑選正本</b>：重複頁面之間要用 canonical；noindex 會讓那個網址完全不出現，不會把訊號轉給正本。',
            '<b>別同時寫 noindex 與指向別頁的 canonical</b>：其一指不收錄、又說正本於別處，訊號矛盾。',
            '<b>移除需要時間</b>：補充 noindex 後，需等待 Google 重新爬取才會生效。若急需讓頁面消失，可以先使用 Search Console 的「移除」工具暫時隱藏。',
            '<b>測試環境不要單靠 noindex</b>：最可靠的是加上密碼或登入保護，順便防止內容外流。'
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
          text: '網站有中文、英文、日文版本時，三個版本內容相同、語言不同，這<b>不算重複內容</b>，但需要用 <b><code>hreflang</code></b> 告訴 Google 它們互為翻譯版本，讓搜尋結果依使用者的語言與地區顯示對應的網址。寫法是在每個語言版本放上一整組 <code>&lt;link rel="alternate"&gt;</code>：'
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
            '<b>每個版本都列出所有版本</b>：三個語言版本的 <code>&lt;head&gt;</code> 裡放的是同一組連結。',
            '<b>必須互相指向</b>：A 指向 B，B 卻沒有指回 A，這組標註會被忽略，此乃常見的錯誤。',
            '<b>使用含 <code>https://</code> 的絕對網址</b>，相對路徑無效。',
            '<b><code>x-default</code></b>：使用者語言不符任何版本時顯示的頁面，通常是語言選擇頁或主要語系的版本。',
            '<b>各版本的 canonical 指向自己</b>：別把英文版的 canonical 指向中文版，否則即表示英文版是中文版的重複頁面。'
          ]
        }
      },
      {
        id: 'hreflang-codes',
        type: 'paragraph',
        data: {
          text: '語言代碼使用 ISO 639-1（<code>zh</code>、<code>en</code>、<code>ja</code>），併加上 ISO 3166-1 的地區代碼，例如 <code>en-GB</code>、<code>zh-TW</code>。中文也可以用文字系統區分：<code>zh-Hant</code> 繁體、<code>zh-Hans</code> 簡體，而 <code>zh-TW</code> 本身就涵蓋繁體中文。常見錯誤如把日文寫成 <code>jp</code>（正確是 <code>ja</code>）、把英國寫成 <code>en-UK</code>（正確是 <code>en-GB</code>）。'
        }
      },
      {
        id: 'hreflang-nuxt',
        type: 'paragraph',
        data: {
          text: '用 Nuxt 做多語系時，<code>@nuxtjs/i18n</code> 模組的 <code>useLocaleHead</code> 可以自動產生 hreflang 與 canonical，記得設定好網站的完整網址。'
        }
      },
      {
        id: 'hreflang-url-note',
        type: 'warning',
        data: {
          tone: 'note',
          title: '每個語言版本要有自己的網址',
          message:
            '<code>/en/</code> 子目錄、子網域或不同網域皆可，以子目錄最容易維護。不要用 cookie 在同一個網址切換語言，否則搜尋引擎只看得到其中一種。'
        }
      },
      {
        id: 'hreflang-lang-note',
        type: 'warning',
        data: {
          tone: 'note',
          title: 'Google 不靠 hreflang 或 lang 判斷頁面語言',
          message:
            'Google 是分析內容本身來判斷頁面是什麼語言，不會參考 <code>hreflang</code> 或 <code>&lt;html lang&gt;</code>。不過 <code>lang</code> 對螢幕閱讀器與瀏覽器翻譯仍然重要，<a href="/articles/seo-basics">第一篇</a>提過的設定不要省略。'
        }
      },
      {
        id: 'h-url',
        type: 'header',
        data: { text: '較好的網址結構', level: 2 }
      },
      {
        id: 'url-1',
        type: 'paragraph',
        data: {
          text: '最後討論網址本身。網址裡的關鍵字對排名的影響不大，好的網址其價值主要在於：使用者在搜尋結果、分享訊息裡一眼立即能理解此頁面表達的內容，而且<b>長期不需要更改</b>。'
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
          text: '<b>中文網址可否使用？</b>可以，Google 能正確處理 UTF-8 的網址。但複製分享時，中文會被編碼成一長串 <code>%E7%B6%B2%E5%9D%80…</code>，既不美觀也容易被截斷。部落格文章建議使用英文 slug 命名。'
        }
      },
      {
        id: 'url-change',
        type: 'paragraph',
        data: {
          text: '<b>網址盡量不更動：</b>如需改動，如文章拆分、slug 命名不理想，照前面所述舊網址 301 到新網址、更新站內連結與 sitemap、新頁面 canonical 指向自己。若完整執行，搜尋排名通常能順利轉移。'
        }
      },
      {
        id: 'next',
        type: 'paragraph',
        data: {
          text: '統整：重複網址用轉址與 canonical 收斂成一個正本；找不到的頁面回傳真正的 404；不該出現在搜尋結果的頁面用 noindex。不過上述規則都是<b>頁面被爬取之後</b>才會讀取的訊號，在爬取之前，還有一份可決定爬蟲能去哪裡的檔案。下一篇<a href="/articles/seo-robots-sitemap">robots.txt、sitemap.xml 與 Google Search Console</a>會說明如何引導爬蟲、提交網址清單，並在 Search Console 確認每頁的收錄狀態。'
        }
      }
    ]
  }
}
