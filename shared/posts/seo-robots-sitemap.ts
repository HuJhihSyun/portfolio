import type { Post } from './types'

/**
 * 前端 SEO 實戰系列（4/10）：robots.txt、sitemap.xml 與 Google Search Console。
 * 讀者：網站已經上線、head 與網址都整理過（第一～三篇），想知道怎麼讓搜尋引擎找到網站、怎麼確認有沒有被收錄的前端工程師。
 * 重點：robots.txt 的語法與群組規則、擋爬取 ≠ 擋索引、AI 爬蟲的 user-agent 與取捨、sitemap 的格式與限制（Google 忽略 priority / changefreq）、
 * Nuxt server route 動態產生（本站實作）、Search Console 的網域資源驗證與網頁索引報表、RSS 可當 sitemap、Bing Webmaster Tools 與 IndexNow。
 * robots.txt 規則以 Google Search Central 文件（RFC 9309 的 Google 解讀）為準；AI 爬蟲以各家官方文件為準，變動快，寫得保守。
 */

export const ROBOTS_BASIC = `# 允許所有爬蟲爬取整個網站（Disallow 留空 = 不限制）
User-agent: *
Disallow:

Sitemap: https://example.com/sitemap.xml`

export const ROBOTS_RULES = `User-agent: *
Disallow: /admin/          # 擋住 /admin/ 底下所有網址
Allow: /admin/help/        # 但 /admin/help/ 例外（比較長的規則優先）
Disallow: /search$         # 只擋 /search 本身
Disallow: /search?         # 以及 /search?q=...，但不擋 /search-tips
Disallow: /*?sort=         # 任何路徑後面接 ?sort= 的網址
Disallow: /*.pdf$          # 所有 .pdf 結尾的網址

Sitemap: https://example.com/sitemap.xml`

export const ROBOTS_GROUP = `User-agent: *
Disallow: /private/

User-agent: Googlebot
Disallow: /tmp/

# 陷阱：Googlebot 只遵守自己那一組，/private/ 對 Googlebot 是開放的！
# 想要 Googlebot 也擋 /private/，必須在它的群組裡再寫一次`

export const ROBOTS_AI = `# 不提供內容給 AI 模型訓練
User-agent: GPTBot
User-agent: ClaudeBot
User-agent: Google-Extended
User-agent: Applebot-Extended
User-agent: CCBot
Disallow: /

# 其他爬蟲（包含 Googlebot、Bingbot、AI 搜尋用的爬蟲）照常爬取
User-agent: *
Disallow:

Sitemap: https://example.com/sitemap.xml`

export const SITEMAP_XML = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://example.com/</loc>
  </url>
  <url>
    <loc>https://example.com/articles/seo-canonical</loc>
    <lastmod>2026-12-04</lastmod>
  </url>
  <url>
    <loc>https://example.com/articles/seo-robots-sitemap</loc>
    <lastmod>2026-12-10T09:30:00+08:00</lastmod>
  </url>
</urlset>`

export const SITEMAP_INDEX_XML = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap>
    <loc>https://example.com/sitemaps/pages.xml</loc>
  </sitemap>
  <sitemap>
    <loc>https://example.com/sitemaps/articles.xml</loc>
    <lastmod>2026-12-10</lastmod>
  </sitemap>
</sitemapindex>`

export const NUXT_ROBOTS_TS = `// server/routes/robots.txt.ts → GET /robots.txt
// Sitemap 需要完整網址，所以改由伺服器產生（取代 public/robots.txt）
export default defineEventHandler((event) => {
  const base = siteBase(event) // 正式網域：NUXT_PUBLIC_SITE_URL，未設定時以請求網址推算
  setHeader(event, 'content-type', 'text/plain; charset=utf-8')
  return ['User-agent: *', 'Disallow:', '', 'Sitemap: ' + base + '/sitemap.xml', ''].join('\\n')
})`

export const NUXT_SITEMAP_TS = `// server/routes/sitemap.xml.ts → GET /sitemap.xml（本站寫法，精簡版）
import { PAGES } from '#shared/site'
import { POSTS } from '#shared/posts'

type SitemapUrl = { loc: string; lastmod?: string }

export default defineEventHandler((event) => {
  const base = siteBase(event)

  // 固定頁面：首頁、Articles、Gallery、Resume
  const pages: SitemapUrl[] = Object.values(PAGES).map((page) => ({ loc: base + page.path }))

  // 文章：只列已發佈的，lastmod 用更新日期（沒有就用發佈日期）
  const posts: SitemapUrl[] = POSTS.filter((post) => post.status === 'published').map((post) => ({
    loc: base + '/articles/' + post.slug,
    lastmod: (post.updatedAt ?? post.publishedAt).slice(0, 10)
  }))

  const urls = [...pages, ...posts].map(({ loc, lastmod }) =>
    [
      '  <url>',
      '    <loc>' + loc + '</loc>',
      lastmod ? '    <lastmod>' + lastmod + '</lastmod>' : '',
      '  </url>'
    ]
      .filter(Boolean)
      .join('\\n')
  )

  setHeader(event, 'content-type', 'application/xml; charset=utf-8')
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    '</urlset>',
    ''
  ].join('\\n')
})`

export const SITE_BASE_TS = `// server/utils/siteBase.ts（server/utils 裡的函式會自動匯入）
import type { H3Event } from 'h3'

export const siteBase = (event: H3Event) =>
  (String(useRuntimeConfig(event).public.siteUrl || '') || getRequestURL(event).origin).replace(/\\/$/, '')`

export const VERIFY_META_HTML = `<!-- 網址前置字元資源的 HTML 標記驗證：放在首頁的 <head>，驗證後也不要移除 -->
<meta name="google-site-verification" content="Search Console 提供的驗證碼" />`

export const INDEXNOW_BASH = `# 1. 產生一組金鑰，存成網站根目錄的文字檔：https://example.com/<金鑰>.txt（內容就是金鑰本身）
# 2. 內容新增或更新時，把網址送給 IndexNow
curl -X POST https://api.indexnow.org/indexnow \\
  -H 'Content-Type: application/json; charset=utf-8' \\
  -d '{
    "host": "example.com",
    "key": "<金鑰>",
    "keyLocation": "https://example.com/<金鑰>.txt",
    "urlList": [
      "https://example.com/articles/seo-robots-sitemap"
    ]
  }'
# 回應 200 或 202 代表已收到`

export const seoRobotsSitemapPost: Post = {
  id: 'post-0015',
  slug: 'seo-robots-sitemap',
  title: 'robots.txt、sitemap.xml 與 Google Search Console：讓搜尋引擎找到你的網站',
  excerpt:
    'robots.txt 擋得住爬取卻擋不住收錄，sitemap 的 priority 也早被 Google 忽略。本篇說明 robots.txt 的規則與誤用、AI 爬蟲設定、sitemap 的格式與動態產生，以及用 Search Console 驗證網域並檢查收錄狀態。',
  category: 'frontend',
  tags: ['SEO', 'robots.txt', 'Sitemap', 'Google Search Console', 'Nuxt'],
  author: { name: 'Jhih-Syun Hu' },
  publishedAt: '2026-12-04T10:00:00+08:00',
  status: 'draft',
  level: 2, // 初階：網站已上線，能設定 DNS、寫簡單的 server route
  series: { key: 'seo', title: '前端 SEO 實戰', part: 4 },
  content: {
    time: 1796349600000,
    version: '2.30.0',
    blocks: [
      {
        id: 'intro-1',
        type: 'paragraph',
        data: {
          text: '新網站上線一週，在 Google 搜尋自己的名字卻什麼都找不到，這是很多人第一次架站都遇過的焦慮。搜尋引擎要先「發現」網址才能爬取，而新網站幾乎沒有外部連結，爬蟲不知道你的存在；就算發現了，也不保證每一頁都會收錄。'
        }
      },
      {
        id: 'intro-2',
        type: 'paragraph',
        data: {
          text: '<a href="/articles/seo-basics">第一篇</a>介紹過爬取、轉譯、索引、排名的流程，<a href="/articles/seo-canonical">上一篇</a>處理了頁面被爬到之後的收錄訊號。這篇往前一步，談三個和搜尋引擎「溝通」的工具：告訴爬蟲哪裡能去的 <b>robots.txt</b>、列出所有網址的 <b>sitemap.xml</b>，以及查看 Google 實際收錄狀況的 <b>Google Search Console</b>。最後簡介 RSS、Bing Webmaster Tools 與 IndexNow。'
        }
      },
      {
        id: 'h-robots',
        type: 'header',
        data: { text: 'robots.txt 是什麼', level: 2 }
      },
      {
        id: 'robots-1',
        type: 'paragraph',
        data: {
          text: 'robots.txt 是放在網站根目錄的純文字檔（<code>https://example.com/robots.txt</code>），內容是給爬蟲的規則：哪些路徑可以爬、哪些不要爬。這套「漫遊器排除協定」使用了將近三十年，在 2022 年正式成為 IETF 標準（RFC 9309）。最基本、也是大多數小型網站唯一需要的寫法：'
        }
      },
      {
        id: 'robots-basic-code',
        type: 'code',
        data: { language: 'text', filename: 'robots.txt', code: ROBOTS_BASIC }
      },
      {
        id: 'robots-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b>位置固定在根目錄</b>：規則只適用於同一個通訊協定、主機名稱與連接埠。<code>blog.example.com</code> 要有自己的 robots.txt，放在子目錄（<code>/blog/robots.txt</code>）則無效。',
            '<b>沒有 robots.txt 也沒關係</b>：回傳 404 時，Google 視為沒有任何限制，整站都可以爬。',
            '<b>是君子協定，不是安全機制</b>：守規矩的搜尋引擎會遵守，惡意爬蟲完全可以無視。而且任何人都能讀取這個檔案，把 <code>Disallow: /secret-admin/</code> 寫進去，等於公告了後台的位置。真正要保護的內容，請用登入驗證。',
            '<b>不要擋 CSS 與 JavaScript</b>：Google 會轉譯頁面，擋住樣式或腳本，它看到的可能是一個壞掉的版面。'
          ]
        }
      },
      {
        id: 'robots-error',
        type: 'warning',
        data: {
          tone: 'warning',
          title: 'robots.txt 回傳 5xx，比沒有更糟',
          message:
            'Google 一般會快取 robots.txt 最多 24 小時。這個檔案回傳 404 時，Google 視為沒有限制；但回傳 500、503 等伺服器錯誤時，Google 會先<b>暫停爬取整個網站</b>約 12 小時，之後的一段時間內改用最後一次成功取得的版本。用伺服器動態產生 robots.txt 時（本篇後面的做法），要確保這支路由穩定。'
        }
      },
      {
        id: 'h-syntax',
        type: 'header',
        data: { text: 'robots.txt 的語法與規則', level: 2 }
      },
      {
        id: 'syntax-1',
        type: 'paragraph',
        data: {
          text: 'robots.txt 由一個或多個<b>群組</b>組成：每個群組以 <code>User-agent</code> 開頭，指定適用的爬蟲（<code>*</code> 代表所有），底下接 <code>Disallow</code>（不要爬）與 <code>Allow</code>（可以爬）規則。<code>Sitemap</code> 則獨立於群組之外，可以寫在任何位置。'
        }
      },
      {
        id: 'syntax-code',
        type: 'code',
        data: { language: 'text', filename: 'robots.txt', code: ROBOTS_RULES }
      },
      {
        id: 'syntax-rules',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b>規則是「開頭比對」</b>：<code>Disallow: /search</code> 會擋住 <code>/search</code>、<code>/search?q=vue</code>，也會擋住 <code>/search-tips</code>。只想擋特定網址時，用 <code>$</code> 標示結尾。',
            '<b>萬用字元</b>：<code>*</code> 代表任意字元，<code>$</code> 代表網址結尾。',
            '<b>最長的規則優先</b>：同一個網址符合多條規則時，路徑最長（最具體）的那條勝出；長度相同時，<code>Allow</code> 優先。',
            '<b>路徑區分大小寫</b>：<code>Disallow: /Admin/</code> 擋不住 <code>/admin/</code>；但欄位名稱與 user-agent 名稱不分大小寫。',
            '<b>Google 只支援四個欄位</b>：<code>User-agent</code>、<code>Allow</code>、<code>Disallow</code>、<code>Sitemap</code>。<code>Crawl-delay</code> 會被 Google 忽略（Bing 等部分搜尋引擎支援）；寫在 robots.txt 裡的 <code>noindex</code> 自 2019 年起也不再支援。',
            '<b>檔案上限 500 KiB</b>：超過的部分 Google 會忽略。正常網站離這個上限很遠。'
          ]
        }
      },
      {
        id: 'syntax-table',
        type: 'table',
        data: {
          withHeadings: true,
          content: [
            ['網址', '依上方規則', '原因'],
            ['<code>/admin/users</code>', '不爬', '符合 <code>Disallow: /admin/</code>'],
            ['<code>/admin/help/faq</code>', '可以爬', '<code>Allow: /admin/help/</code> 比較長，優先'],
            ['<code>/search?q=vue</code>', '不爬', '符合 <code>Disallow: /search?</code>'],
            ['<code>/search-tips</code>', '可以爬', '<code>/search$</code> 要求在 search 結尾，不符合'],
            ['<code>/articles?sort=new</code>', '不爬', '符合 <code>/*?sort=</code>'],
            ['<code>/files/resume.pdf</code>', '不爬', '符合 <code>/*.pdf$</code>']
          ]
        }
      },
      {
        id: 'syntax-group-1',
        type: 'paragraph',
        data: {
          text: '還有一個很容易踩到的陷阱：爬蟲只會遵守<b>最符合自己名稱的那一個群組</b>，不會把 <code>*</code> 群組的規則合併進來。'
        }
      },
      {
        id: 'syntax-group-code',
        type: 'code',
        data: { language: 'text', filename: 'robots.txt', code: ROBOTS_GROUP }
      },
      {
        id: 'syntax-test',
        type: 'warning',
        data: {
          tone: 'tip',
          title: '修改前先驗證',
          message:
            'Search Console 的「設定 → robots.txt」報表會顯示 Google 最近抓到的版本與解析錯誤。修改規則時，先在測試環境確認，再部署上線；一行 <code>Disallow: /</code> 就足以讓整個網站從爬蟲的視野中消失。'
        }
      },
      {
        id: 'h-not-noindex',
        type: 'header',
        data: { text: '擋爬取不等於擋索引', level: 2 }
      },
      {
        id: 'notnoindex-1',
        type: 'paragraph',
        data: {
          text: '這是 robots.txt 最常見的誤解。<code>Disallow</code> 的意思是「不要爬取這個網址的內容」，不是「不要讓這個網址出現在搜尋結果」。如果其他網站連到這個網址，Google 仍然可能把它收錄進索引，只是因為沒有讀到內容，搜尋結果只會顯示網址，沒有描述。Search Console 會把這種狀況標示為「Indexed, though blocked by robots.txt」（已建立索引，但遭到 robots.txt 封鎖）。'
        }
      },
      {
        id: 'notnoindex-2',
        type: 'paragraph',
        data: {
          text: '反過來說，想讓頁面不被收錄，要用<a href="/articles/seo-canonical">上一篇</a>介紹的 <code>noindex</code>，而且頁面必須<b>可以被爬取</b>，爬蟲才讀得到 noindex。兩者同時使用是最典型的錯誤：robots.txt 擋住了，爬蟲讀不到頁面上的 noindex，網址反而留在索引裡。'
        }
      },
      {
        id: 'notnoindex-table',
        type: 'table',
        data: {
          withHeadings: true,
          content: [
            ['目的', '做法'],
            [
              '頁面不要出現在搜尋結果',
              '<code>noindex</code>（meta 或 <code>X-Robots-Tag</code>），不要在 robots.txt 擋住'
            ],
            [
              '已收錄的頁面要移除',
              '加上 noindex 或回傳 404 / 410，等 Google 重新爬取；急件先用 Search Console 的「移除」工具暫時隱藏（約六個月）'
            ],
            ['節省爬取資源（無限的篩選組合、站內搜尋）', 'robots.txt <code>Disallow</code>'],
            ['內容不能被任何人看到', '登入驗證或密碼保護，robots.txt 與 noindex 都不夠']
          ]
        }
      },
      {
        id: 'notnoindex-3',
        type: 'paragraph',
        data: {
          text: '換句話說，robots.txt 是用來管理<b>爬取流量</b>的工具。對於只有幾十、幾百頁的個人網站或形象網站，爬取資源根本不是問題，robots.txt 保持全開、寫上 Sitemap 就好；需要認真規劃的，是有大量篩選頁、站內搜尋頁的大型網站。'
        }
      },
      {
        id: 'h-ai',
        type: 'header',
        data: { text: 'AI 爬蟲要不要擋', level: 2 }
      },
      {
        id: 'ai-1',
        type: 'paragraph',
        data: {
          text: '生成式 AI 興起後，robots.txt 多了一個新用途：決定內容要不要提供給 AI。各家 AI 業者都公布了自己的 user-agent，而且通常把「抓資料訓練模型」與「AI 搜尋即時引用」分成不同的爬蟲，讓網站可以分開選擇：'
        }
      },
      {
        id: 'ai-table',
        type: 'table',
        data: {
          withHeadings: true,
          content: [
            ['業者', 'User-agent', '用途'],
            ['OpenAI', '<code>GPTBot</code>', '蒐集可能用於訓練模型的內容'],
            ['OpenAI', '<code>OAI-SearchBot</code>', 'ChatGPT 搜尋功能的索引；擋住後不會出現在 ChatGPT 的搜尋答案中'],
            [
              'OpenAI',
              '<code>ChatGPT-User</code>',
              '使用者在 ChatGPT 中要求讀取網頁時的抓取；官方表示 robots.txt 不一定適用'
            ],
            ['Anthropic', '<code>ClaudeBot</code>', '蒐集可能用於訓練模型的內容'],
            [
              'Anthropic',
              '<code>Claude-SearchBot</code>、<code>Claude-User</code>',
              '搜尋品質改善、使用者要求讀取網頁'
            ],
            [
              'Google',
              '<code>Google-Extended</code>',
              '控制內容是否用於 Gemini 的訓練與 Google 搜尋以外的 grounding；不影響 Google 搜尋'
            ],
            ['Apple', '<code>Applebot-Extended</code>', '控制內容是否用於 Apple 的 AI 模型訓練'],
            ['Perplexity', '<code>PerplexityBot</code>', 'Perplexity 搜尋答案的索引'],
            ['Common Crawl', '<code>CCBot</code>', '公開網頁資料集，被許多 AI 模型拿來訓練']
          ]
        }
      },
      {
        id: 'ai-2',
        type: 'paragraph',
        data: {
          text: '<code>Google-Extended</code> 與 <code>Applebot-Extended</code> 比較特別：它們不是獨立的爬蟲，沒有自己的請求，只是寫在 robots.txt 裡的「控制代號」。實際爬取仍由 Googlebot、Applebot 進行，代號只決定爬到的內容能不能拿去做 AI 用途。所以擋住 <code>Google-Extended</code> 不會影響 Google 搜尋的收錄與排名。'
        }
      },
      {
        id: 'ai-code',
        type: 'code',
        data: { language: 'text', filename: 'robots.txt', code: ROBOTS_AI }
      },
      {
        id: 'ai-tradeoff',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b>擋訓練、不擋搜尋</b>是目前常見的折衷：內容不進入模型訓練，但使用者在 ChatGPT、Perplexity 等 AI 搜尋問到相關問題時，網站仍有機會被引用並附上連結。',
            '<b>Google 的 AI 摘要（AI Overviews）屬於 Google 搜尋</b>，由 Googlebot 爬取，<code>Google-Extended</code> 管不到。想限制內容在搜尋結果中被引用的程度，Google 提供的是 <code>nosnippet</code>、<code>max-snippet</code> 這類 robots meta；為此擋掉 Googlebot，等於整個網站從 Google 搜尋消失。',
            '<b>robots.txt 仍然是君子協定</b>：主要業者表示會遵守，但不守規矩的爬蟲也不少。需要強制阻擋時，要靠 CDN 或防火牆的機器人管理功能，例如 Cloudflare 提供的 AI 爬蟲封鎖設定。'
          ]
        }
      },
      {
        id: 'ai-note',
        type: 'warning',
        data: {
          tone: 'note',
          title: 'AI 爬蟲的名單變化很快',
          message:
            '新的爬蟲與代號持續出現，既有爬蟲的用途也會調整，業界也在討論統一表達「AI 訓練偏好」的新信號。設定前請以各家官方文件的最新說明為準。至於最近常被提到的 <code>llms.txt</code>，目前仍是社群提案，主要搜尋引擎並未表示會以它決定收錄或排名。'
        }
      },
      {
        id: 'h-sitemap',
        type: 'header',
        data: { text: 'sitemap.xml：給搜尋引擎的網址清單', level: 2 }
      },
      {
        id: 'sitemap-1',
        type: 'paragraph',
        data: {
          text: 'robots.txt 說「哪裡不要去」，sitemap 則說「這些地方請來看看」。它是一份 XML 格式的網址清單，讓搜尋引擎不必完全依賴連結也能發現網站的頁面。對外部連結少的新網站、頁面很多的大網站、經常新增內容的網站特別有幫助；但它<b>不保證收錄</b>，只是提高被發現的機會，收不收錄仍由搜尋引擎依內容判斷。'
        }
      },
      {
        id: 'sitemap-code',
        type: 'code',
        data: { language: 'html', filename: 'sitemap.xml', code: SITEMAP_XML }
      },
      {
        id: 'sitemap-table',
        type: 'table',
        data: {
          withHeadings: true,
          content: [
            ['標籤', '是否必要', 'Google 的處理'],
            ['<code>&lt;loc&gt;</code>', '必要', '頁面的完整網址；必須是絕對網址，且與 sitemap 在同一個網站'],
            ['<code>&lt;lastmod&gt;</code>', '建議', '最後一次「有意義的修改」時間；Google 在它一直準確時才會參考'],
            ['<code>&lt;changefreq&gt;</code>', '可省略', 'Google 忽略'],
            ['<code>&lt;priority&gt;</code>', '可省略', 'Google 忽略']
          ]
        }
      },
      {
        id: 'sitemap-lastmod',
        type: 'paragraph',
        data: {
          text: '<b><code>lastmod</code> 要誠實。</b>格式可以只寫日期（<code>2026-12-04</code>），或帶時區的完整時間。只有內容真的更新時才改變它：修正錯字、更新頁尾的版權年份不算。常見的錯誤是把每次建置的時間都寫進去，所有頁面天天「更新」，Google 很快就會發現這個欄位不可信，乾脆不再參考。'
        }
      },
      {
        id: 'sitemap-rules',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b>只放標準網址</b>：回傳 200、可以收錄、canonical 指向自己的網址。轉址、404、設了 noindex、帶追蹤參數的網址都不該出現；sitemap 也是 canonical 的參考訊號之一，放錯網址等於送出矛盾的訊號。',
            '<b>規模限制</b>：單一 sitemap 最多 50,000 個網址、未壓縮 50 MB，超過時拆成多個檔案，再用 sitemap 索引檔統整。可以用 gzip 壓縮。',
            '<b>UTF-8 編碼並跳脫特殊字元</b>：網址中的 <code>&amp;</code> 要寫成 <code>&amp;amp;</code>，否則整份 XML 會解析失敗。',
            '<b>告訴搜尋引擎 sitemap 在哪</b>：在 robots.txt 寫上 <code>Sitemap:</code>（所有搜尋引擎都看得到），並在 Search Console 提交。Google 以前提供的「ping」網址通知方式已在 2023 年停用。',
            '<b>擴充格式</b>：圖片、影片、新聞與多語系 hreflang 都有對應的 sitemap 擴充標籤，有需要再查閱。'
          ]
        }
      },
      {
        id: 'sitemap-index-1',
        type: 'paragraph',
        data: {
          text: '網站很大時，sitemap 索引檔長這樣，一個索引檔同樣最多列 50,000 個 sitemap。依內容類型拆分（頁面、文章、商品）還有一個好處：在 Search Console 可以分別看到每一類網址的收錄比例。'
        }
      },
      {
        id: 'sitemap-index-code',
        type: 'code',
        data: { language: 'html', filename: 'sitemap-index.xml', code: SITEMAP_INDEX_XML }
      },
      {
        id: 'h-dynamic',
        type: 'header',
        data: { text: '在 Nuxt 動態產生 robots.txt 與 sitemap.xml', level: 2 }
      },
      {
        id: 'dynamic-1',
        type: 'paragraph',
        data: {
          text: '最簡單的做法是把寫好的 <code>robots.txt</code>、<code>sitemap.xml</code> 放進 <code>public/</code>。但這有兩個問題：robots.txt 的 <code>Sitemap</code> 必須是完整網址，網域寫死在檔案裡，換網域或在不同環境部署就會出錯；sitemap 更要在每次新增文章時手動更新，遲早會忘記。'
        }
      },
      {
        id: 'dynamic-2',
        type: 'paragraph',
        data: {
          text: '本站的做法是用 Nitro 的 <b>server route</b> 動態產生：在 <code>server/routes/</code> 建立 <code>robots.txt.ts</code>，檔名就是網址，請求 <code>/robots.txt</code> 時會執行這支程式。網域從環境變數 <code>NUXT_PUBLIC_SITE_URL</code> 讀取，與 canonical、分享卡片共用同一個設定：'
        }
      },
      {
        id: 'dynamic-base-code',
        type: 'code',
        data: { language: 'ts', filename: 'server/utils/siteBase.ts', code: SITE_BASE_TS }
      },
      {
        id: 'dynamic-robots-code',
        type: 'code',
        data: { language: 'ts', filename: 'server/routes/robots.txt.ts', code: NUXT_ROBOTS_TS }
      },
      {
        id: 'dynamic-3',
        type: 'paragraph',
        data: {
          text: 'sitemap 也一樣，直接讀取文章資料產生：固定頁面來自 <code>shared/site.ts</code> 的 <code>PAGES</code>，文章來自 <code>shared/posts/</code>，而且<b>只列出已發佈的文章</b>，草稿不會意外曝光。新增文章、把草稿改成發佈，sitemap 就自動更新，不必另外維護：'
        }
      },
      {
        id: 'dynamic-sitemap-code',
        type: 'code',
        data: { language: 'ts', filename: 'server/routes/sitemap.xml.ts', code: NUXT_SITEMAP_TS }
      },
      {
        id: 'dynamic-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b>設定正確的 Content-Type</b>：robots.txt 是 <code>text/plain</code>，sitemap 是 <code>application/xml</code>。',
            '<b>記得刪掉 <code>public/</code> 裡的同名檔案</b>：靜態檔案會比 server route 先被回應，兩者並存時，你寫的程式可能根本不會執行。',
            '<b>內容來自資料庫或 CMS 時要跳脫</b>：本站的網址都是英文 slug，不會出現特殊字元；資料來源不受控制時，<code>loc</code> 的內容要先做 XML 跳脫。',
            '<b>不想自己寫</b>：Nuxt 社群的 <code>@nuxtjs/sitemap</code> 與 <code>@nuxtjs/robots</code> 模組（Nuxt SEO 系列）可以自動從路由產生，也支援多語系與 sitemap 拆分，頁面多、結構複雜時更省事。'
          ]
        }
      },
      {
        id: 'h-gsc',
        type: 'header',
        data: { text: 'Google Search Console：驗證與提交', level: 2 }
      },
      {
        id: 'gsc-1',
        type: 'paragraph',
        data: {
          text: 'robots.txt 與 sitemap 是你單方面提供的資訊，<b>Google Search Console</b> 則是 Google 回報給你的資訊：哪些頁面收錄了、哪些沒有、為什麼沒有，使用者用什麼關鍵字找到你。它免費，網站一上線就該設定。第一步是證明你是網站的擁有者，Search Console 提供兩種「資源」類型：'
        }
      },
      {
        id: 'gsc-table',
        type: 'table',
        data: {
          withHeadings: true,
          content: [
            ['', '網域資源', '網址前置字元資源'],
            ['範例', '<code>example.com</code>', '<code>https://www.example.com/</code>'],
            ['涵蓋範圍', 'http 與 https、www 與所有子網域', '只有這個前置字元底下的網址'],
            ['驗證方式', '只能用 DNS 的 TXT 記錄', 'HTML 檔案、HTML 標記、Google Analytics、Google 代碼管理工具等'],
            ['適合', '大多數網站（建議）', '無法修改 DNS，或只想看某個子目錄']
          ]
        }
      },
      {
        id: 'gsc-2',
        type: 'paragraph',
        data: {
          text: '<b>建議使用網域資源</b>：一次涵蓋所有版本的網址，<a href="/articles/seo-canonical">上一篇</a>提到的 http / https、www / 非 www 各種變體的資料都會集中在一起。驗證步驟：'
        }
      },
      {
        id: 'gsc-steps',
        type: 'list',
        data: {
          style: 'ordered',
          items: [
            '在 Search Console 選擇「新增資源 → 網域」，輸入不含 <code>https://</code> 與 <code>www</code> 的網域，例如 <code>example.com</code>。',
            '複製畫面上以 <code>google-site-verification=</code> 開頭的 TXT 記錄。',
            '到管理 DNS 的地方新增一筆 TXT 記錄：網域註冊商的後台，或者如果網域的名稱伺服器指向 Vercel，就在 Vercel 的 Domains 設定裡新增。主機名稱通常填 <code>@</code>（代表根網域）。',
            '回到 Search Console 按「驗證」。DNS 設定生效可能需要一段時間，驗證失敗就稍後再試。'
          ]
        }
      },
      {
        id: 'gsc-prefix',
        type: 'paragraph',
        data: {
          text: '無法修改 DNS 時，改用網址前置字元資源，最簡單的是 HTML 標記驗證，把一行 meta 放進首頁的 <code>&lt;head&gt;</code>（Nuxt 可以寫在 <code>nuxt.config.ts</code> 的 <code>app.head.meta</code>）：'
        }
      },
      {
        id: 'gsc-meta-code',
        type: 'code',
        data: { language: 'html', filename: 'HTML', code: VERIFY_META_HTML }
      },
      {
        id: 'gsc-keep',
        type: 'warning',
        data: {
          tone: 'warning',
          title: '驗證用的記錄不要刪除',
          message:
            'Search Console 會定期重新檢查驗證狀態。驗證成功後把 TXT 記錄或 meta 標記刪掉，過一段時間就會失去權限。團隊其他成員需要查看時，到「設定 → 使用者和權限」新增，不必各自驗證。'
        }
      },
      {
        id: 'gsc-sitemap',
        type: 'paragraph',
        data: {
          text: '驗證完成後，到左側的「Sitemap」頁面，輸入 sitemap 的網址（例如 <code>sitemap.xml</code>）並提交。狀態顯示「成功」後，可以看到 Google 從中發現了多少個網址。之後不必每次新增文章都重新提交，Google 會定期重新讀取；robots.txt 裡的 <code>Sitemap:</code> 則讓其他搜尋引擎也找得到。'
        }
      },
      {
        id: 'h-inspect',
        type: 'header',
        data: { text: '網址審查與網頁索引報表', level: 2 }
      },
      {
        id: 'inspect-1',
        type: 'paragraph',
        data: {
          text: '<b>網址審查</b>（URL Inspection）是最常用的功能：在頁面最上方的搜尋框貼上任一網址，就能看到這個網址在 Google 的狀態：'
        }
      },
      {
        id: 'inspect-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b>是否已收錄</b>，以及最後一次爬取的時間、是否允許爬取與收錄。',
            '<b>使用者宣告的標準網址與 Google 選擇的標準網址</b>：兩者不同時，代表 canonical 的訊號不一致（上一篇提過）。',
            '<b>測試線上網址</b>：讓 Google 即時抓取目前的版本，可以查看轉譯後的 HTML 與畫面截圖。懷疑 Google 看不到 JavaScript 產生的內容時，這是最直接的檢查方法。',
            '<b>要求建立索引</b>：新文章發佈或重大修改後，可以請 Google 優先爬取。每天有使用次數限制，也不保證一定收錄，重複送出不會比較快。'
          ]
        }
      },
      {
        id: 'inspect-2',
        type: 'paragraph',
        data: {
          text: '<b>網頁索引報表</b>（Page indexing，舊名「涵蓋範圍」）則是全站的總覽：多少網址已收錄、多少未收錄，以及未收錄的原因。看到一長串「未建立索引」先別緊張，其中很多是正常的，例如轉址前的舊網址、canonical 指向別頁的重複網址。要關心的是<b>原本希望被收錄的頁面</b>落在哪個原因裡：'
        }
      },
      {
        id: 'inspect-table',
        type: 'table',
        data: {
          withHeadings: true,
          content: [
            ['原因（英文介面名稱）', '意思', '怎麼處理'],
            [
              'Crawled – currently not indexed',
              '爬過了，但 Google 決定暫不收錄',
              '常見於新網站或內容單薄的頁面；充實內容、增加站內連結，再觀察一段時間'
            ],
            [
              'Discovered – currently not indexed',
              '知道網址，但還沒爬',
              '新網站很常見；確認 sitemap 與站內連結，給它時間'
            ],
            ['Duplicate without user-selected canonical', '重複頁面，且沒有指定 canonical', '加上 canonical'],
            [
              'Duplicate, Google chose different canonical than user',
              'Google 沒採用你指定的 canonical',
              '檢查內容是否真的相同、站內連結與 sitemap 是否一致'
            ],
            ['Alternate page with proper canonical tag', '正確指向別頁的重複網址', '正常，不用處理'],
            ["Excluded by 'noindex' tag", '被 noindex 排除', '確認是不是刻意的'],
            ['Blocked by robots.txt', '被 robots.txt 擋住', '確認規則是否擋錯'],
            ['Not found (404)、Soft 404', '找不到，或疑似 soft 404', '確認站內有沒有連結指向它；soft 404 要修正狀態碼'],
            ['Page with redirect', '轉址網址', '正常，確認 sitemap 裡沒有放轉址網址']
          ]
        }
      },
      {
        id: 'inspect-zh',
        type: 'warning',
        data: {
          tone: 'note',
          title: '介面語言與資料延遲',
          message:
            '中文介面的原因名稱是翻譯過的，例如「已檢索 - 目前尚未建立索引」，用英文名稱搜尋官方說明通常比較準確。報表資料大約會延遲數天，修正問題後可以按「驗證修正結果」，請 Google 重新檢查這一批網址。'
        }
      },
      {
        id: 'inspect-3',
        type: 'paragraph',
        data: {
          text: '收錄沒問題之後，「成效」報表會列出網站在 Google 搜尋的點擊次數、曝光次數、點閱率與平均排名，以及使用者搜尋的關鍵字。曝光高、點閱率低的頁面，就是值得回頭調整標題與描述（<a href="/articles/seo-basics">第一篇</a>的內容）的對象。'
        }
      },
      {
        id: 'h-rss',
        type: 'header',
        data: { text: 'RSS、Bing Webmaster Tools 與 IndexNow', level: 2 }
      },
      {
        id: 'rss-1',
        type: 'paragraph',
        data: {
          text: '<b>RSS 不是排名因素</b>，它的主要對象是 Feedly、Inoreader 這類閱讀器與內容聚合平台：訂閱者不必回來查看，有新文章就會收到通知。本站用 <code>server/routes/rss.xml.ts</code> 產生文章的 RSS，並在 <code>&lt;head&gt;</code> 加上 <code>&lt;link rel="alternate" type="application/rss+xml"&gt;</code>，閱讀器輸入網站網址就能自動找到訂閱。'
        }
      },
      {
        id: 'rss-2',
        type: 'paragraph',
        data: {
          text: '不過 RSS 和 SEO 也有交集：Google 接受 <b>RSS 2.0 與 Atom 1.0 作為 sitemap 格式</b>。sitemap 列出全站網址、更新較慢；RSS 只列最新的幾篇，但更新即時。兩者都在 Search Console 提交，可以讓新文章更快被發現。'
        }
      },
      {
        id: 'bing-1',
        type: 'paragraph',
        data: {
          text: '<b>Bing Webmaster Tools</b> 是 Bing 版的 Search Console。Bing 在台灣的市占率不高，但 Yahoo 等服務的搜尋結果也來自 Bing 的索引，設定成本又很低：登入後可以選擇「從 Google Search Console 匯入」，一鍵帶入已驗證的網站與 sitemap。'
        }
      },
      {
        id: 'indexnow-1',
        type: 'paragraph',
        data: {
          text: '<b>IndexNow</b> 是 Microsoft Bing 與 Yandex 在 2021 年推出的協定：網站內容新增、更新或刪除時，主動通知搜尋引擎，而不是等爬蟲自己發現。通知任一個參與的搜尋引擎（Bing、Yandex、Naver、Seznam 等），就會分享給其他參與者。做法是在網站根目錄放一個金鑰檔案證明網站所有權，再把網址送出：'
        }
      },
      {
        id: 'indexnow-code',
        type: 'code',
        data: { language: 'bash', filename: 'Terminal', code: INDEXNOW_BASH }
      },
      {
        id: 'indexnow-note',
        type: 'warning',
        data: {
          tone: 'note',
          title: 'Google 沒有採用 IndexNow',
          message:
            'IndexNow 只影響參與的搜尋引擎，Google 不在其中，Google 這邊仍然靠 sitemap 與 Search Console。一次最多可以送出 10,000 個網址，只在內容真的變動時送出，不要定時把整站網址重送一遍。這組金鑰本來就要公開放在網站上，不是需要保密的密鑰。'
        }
      },
      {
        id: 'h-check',
        type: 'header',
        data: { text: '上線後檢查清單', level: 2 }
      },
      {
        id: 'check-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '開啟 <code>/robots.txt</code>，確認沒有誤擋整站（<code>Disallow: /</code>），並寫上完整網址的 <code>Sitemap:</code>。',
            '開啟 <code>/sitemap.xml</code>，確認是有效的 XML，只包含正式網域、回傳 200 的標準網址，<code>lastmod</code> 不是建置時間。',
            '想排除的頁面用 noindex，不要同時在 robots.txt 擋住。',
            '依需求決定 AI 爬蟲的設定，並定期對照各家官方文件。',
            '在 Search Console 建立網域資源並用 DNS 驗證，提交 sitemap（以及 RSS）。',
            '用網址審查檢查首頁與幾篇重點文章：是否已收錄、Google 選擇的標準網址是否正確。',
            '每隔一段時間查看網頁索引報表，留意希望被收錄的頁面是否出現在未收錄的原因中。'
          ]
        }
      },
      {
        id: 'next',
        type: 'paragraph',
        data: {
          text: '到這裡，搜尋引擎已經找得到網站、知道該收錄哪些網址，Search Console 也能讓你看到收錄的結果。下一步是讓 Google 更「理解」頁面內容：這一頁是文章還是個人簡介、作者是誰、何時發佈。下一篇<a href="/articles/seo-json-ld">結構化資料 JSON-LD</a>會介紹 schema.org 的常用類型、在 Nuxt 輸出的方法，以及複合式搜尋結果的現況。'
        }
      }
    ]
  }
}
