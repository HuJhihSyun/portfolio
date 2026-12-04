import type { Post } from './types'

/**
 * 前端 SEO 實戰系列（6/10）：頁面內容結構。
 * 讀者：會寫 HTML / CSS / Vue，但版面習慣用 div 組成、對「語意化」與 SEO 的關係一知半解的前端工程師。
 * 重點：語意化區塊元素、標題層級（一頁一個 h1 的爭議與實務）、圖片 alt、連結文字與內部連結、
 * 可爬取的連結（a href vs onclick）、無障礙與 SEO 的重疊、E-E-A-T 與內容品質。
 * 事實以 Google Search Central 的 SEO 入門指南、可爬取連結文件與「實用、可靠、以人為本的內容」文件為準：
 * 標題順序對 Google 搜尋沒有影響、E-E-A-T 本身不是排名因素、Google 不會把 CSS 背景圖當成圖片索引。
 */

export const SEM_DIV_SOUP = `<!-- 全部都是 div：畫面看起來一樣，但機器只看到一堆沒有意義的盒子 -->
<div class="header">
  <div class="logo">Syun Portfolio</div>
  <div class="menu">
    <div class="menu-item" onclick="location.href='/articles'">Articles</div>
  </div>
</div>
<div class="content">
  <div class="title">結構化資料 JSON-LD</div>
  <div class="text">前幾篇處理的 title、meta description…</div>
</div>
<div class="footer">© 2026 Jhih-Syun Hu</div>`

export const SEM_SEMANTIC = `<header>
  <a href="/" class="logo">Syun Portfolio</a>
  <nav aria-label="主選單">
    <ul>
      <li><a href="/articles">Articles</a></li>
      <li><a href="/resume">Resume</a></li>
    </ul>
  </nav>
</header>

<main>
  <article>
    <header>
      <nav aria-label="麵包屑">
        <a href="/articles">Articles</a> / <a href="/articles?category=frontend">Front-End</a>
      </nav>
      <h1>結構化資料 JSON-LD：讓搜尋引擎看懂你的頁面</h1>
      <p>發佈於 <time datetime="2026-12-04">2026.12.04</time>，作者 Jhih-Syun Hu</p>
    </header>

    <section aria-labelledby="h-what">
      <h2 id="h-what">結構化資料是什麼</h2>
      <p>…</p>
    </section>

    <aside>
      <h2>系列文章</h2>
      <ol>…</ol>
    </aside>
  </article>
</main>

<footer>
  <p>© 2026 Jhih-Syun Hu</p>
</footer>`

export const SEM_HEADINGS = `<h1>結構化資料 JSON-LD：讓搜尋引擎看懂你的頁面</h1>   <!-- 頁面主題，只有一個 -->
  <h2>三種格式：為什麼選 JSON-LD</h2>
  <h2>前端最常用的五種類型</h2>
    <h3>WebSite：網站名稱</h3>
    <h3>BlogPosting：文章頁</h3>
  <h2>在 Nuxt 輸出 JSON-LD</h2>
  <h2>驗證與監控工具</h2>`

export const SEM_SITE_H1 = `<template>
  <h1 class="a-title">
    <!-- 給搜尋引擎與螢幕閱讀器：完整的標題文字，伺服器端渲染時就在 HTML 裡 -->
    <span class="sr-only">{{ post.title }}</span>
    <!-- 給眼睛看：逐字解碼的動畫效果，對輔助科技隱藏，避免念出亂碼 -->
    <span aria-hidden="true" v-html="titleOut || '&nbsp;'"></span>
  </h1>
</template>`

export const SEM_ALT = `<!-- 內容圖片：描述圖片在這段內容裡想傳達的事 -->
<img
  src="/images/posts/gas-form/06-deploy-settings.webp"
  alt="新增部署作業視窗：執行身分選擇「我」，誰可以存取選擇「所有人」"
  width="755"
  height="591"
/>

<!-- 搭配圖說：figcaption 給所有人看，alt 給看不到圖的人 -->
<figure>
  <img src="/images/works/dashboard.webp" alt="以 D3.js 繪製的銷售儀表板，左側為月營收折線圖，右側為各區域佔比圓餅圖" width="1200" height="750" />
  <figcaption>電商後台儀表板（2025）</figcaption>
</figure>

<!-- 純裝飾：alt 留空（不是省略），螢幕閱讀器會略過 -->
<img src="/images/deco/noise.png" alt="" />

<!-- 不好的寫法 -->
<img src="/images/IMG_0231.jpg" />                          <!-- 沒有 alt -->
<img src="/images/hero.jpg" alt="圖片" />                     <!-- 沒有資訊 -->
<img src="/images/hero.jpg" alt="前端 工程師 作品集 Vue Nuxt 網頁設計 台北" />  <!-- 堆砌關鍵字 -->`

export const SEM_LINKS = `<!-- Google 可以爬取：有 href 的 <a> -->
<a href="/articles/seo-json-ld">結構化資料 JSON-LD</a>
<a href="/articles?page=2">下一頁</a>

<!-- Google 不保證能爬取 -->
<span onclick="location.href='/articles/seo-json-ld'">結構化資料 JSON-LD</span>
<a onclick="goTo('seo-json-ld')">結構化資料 JSON-LD</a>
<a href="javascript:goTo('seo-json-ld')">結構化資料 JSON-LD</a>
<a href="#" @click.prevent="router.push('/articles/seo-json-ld')">結構化資料 JSON-LD</a>`

export const SEM_VUE_LINKS = `<template>
  <!-- 正確：NuxtLink / RouterLink 會渲染成 <a href="/articles/seo-json-ld">，換頁仍然是 SPA 的速度 -->
  <NuxtLink :to="\`/articles/\${post.slug}\`" class="card">
    <h3>{{ post.title }}</h3>
    <p>{{ post.excerpt }}</p>
  </NuxtLink>

  <!-- 錯誤：整張卡片用 @click 換頁：使用者能點，但爬蟲找不到這個網址，也不能用鍵盤 Tab 到、不能按中鍵開新分頁 -->
  <div class="card" @click="navigateTo(\`/articles/\${post.slug}\`)">
    <h3>{{ post.title }}</h3>
  </div>

  <!-- 正確：不換頁的動作（開關選單、送出、播放）用 <button>，不要用 <a href="#"> -->
  <button type="button" :aria-expanded="isOpen" @click="isOpen = !isOpen">選單</button>
</template>`

export const SEM_SR_ONLY = `/* 視覺上隱藏、但保留給螢幕閱讀器與搜尋引擎的文字（Tailwind 的 sr-only 也是這個寫法） */
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border-width: 0;
}`

export const seoSemanticHtmlPost: Post = {
  id: 'post-0017',
  slug: 'seo-semantic-html',
  title: '頁面內容結構：語意化 HTML、標題、alt 與連結',
  excerpt:
    '搜尋引擎最終讀的還是 HTML。整理語意化標籤、標題層級與一頁一個 h1 的爭議、圖片 alt 的寫法、可被爬取的連結與連結文字，以及無障礙與 SEO 重疊之處，最後談 E-E-A-T 與內容品質。',
  category: 'frontend',
  tags: ['SEO', 'HTML', 'Accessibility', 'Vue'],
  author: { name: 'Jhih-Syun Hu' },
  publishedAt: '2026-12-04T10:00:00+08:00',
  status: 'draft',
  level: 2, // 初階：會寫 HTML 與 Vue 模板即可
  series: { key: 'seo', title: '前端 SEO 實戰', part: 6 },
  content: {
    time: 1796349600000,
    version: '2.30.0',
    blocks: [
      {
        id: 'intro-1',
        type: 'paragraph',
        data: {
          text: '前面幾篇處理的都是「頁面之外」的資訊：head 裡的標籤、分享卡片、canonical、robots.txt、sitemap 與結構化資料。這些設定做得再完整，搜尋引擎判斷一個頁面在講什麼、值不值得推薦，最主要的依據仍然是頁面本身的內容，也就是 HTML。'
        }
      },
      {
        id: 'intro-2',
        type: 'paragraph',
        data: {
          text: '現代前端開發很容易寫出「畫面完全正確、HTML 卻毫無結構」的頁面：整頁都是 <code>div</code>，標題用 <code>font-size</code> 放大，換頁用 <code>@click</code>，圖片沒有 <code>alt</code>。使用者看起來沒有差別，但搜尋引擎、螢幕閱讀器這些「不用眼睛看」的讀者，只能從一堆沒有意義的盒子裡猜內容。這一篇整理 HTML 層面最值得注意的幾件事，以及它們和無障礙之間的關係。'
        }
      },
      {
        id: 'h-landmarks',
        type: 'header',
        data: { text: '語意化區塊元素', level: 2 }
      },
      {
        id: 'landmarks-1',
        type: 'paragraph',
        data: { text: '先看一個常見的寫法，全部用 <code>div</code> 加上 class 名稱：' }
      },
      {
        id: 'landmarks-div',
        type: 'code',
        data: { language: 'html', filename: '沒有語意的版面', code: SEM_DIV_SOUP }
      },
      {
        id: 'landmarks-2',
        type: 'paragraph',
        data: {
          text: '<code>class="header"</code> 對人類來說很好懂，但 class 名稱只是給 CSS 用的字串，瀏覽器與搜尋引擎不會因此知道這是頁首。HTML5 提供了一組有明確意義的元素，換個標籤，結構就一目了然：'
        }
      },
      {
        id: 'landmarks-semantic',
        type: 'code',
        data: { language: 'html', filename: '語意化的版面', code: SEM_SEMANTIC }
      },
      {
        id: 'landmarks-table',
        type: 'table',
        data: {
          withHeadings: true,
          content: [
            ['元素', '意義', '使用提醒'],
            ['<code>&lt;header&gt;</code>', '頁首，或某個區塊的開頭', '可以出現多次：網站頁首、文章開頭各一個'],
            [
              '<code>&lt;nav&gt;</code>',
              '主要的導覽連結',
              '主選單、麵包屑、文章目錄；多個 nav 時用 <code>aria-label</code> 區分'
            ],
            [
              '<code>&lt;main&gt;</code>',
              '頁面的主要內容',
              '一頁只有一個（可見的）main，不包含重複出現的頁首、選單、頁尾'
            ],
            ['<code>&lt;article&gt;</code>', '可以獨立存在、單獨轉載也看得懂的內容', '文章、留言、商品卡片'],
            ['<code>&lt;section&gt;</code>', '有主題的段落', '通常會有自己的標題；只是為了排版包一層時用 div'],
            ['<code>&lt;aside&gt;</code>', '和主要內容相關、但不是主體的補充', '側欄、相關文章、系列導覽'],
            ['<code>&lt;footer&gt;</code>', '頁尾，或某個區塊的結尾', '版權、聯絡方式、文章的作者資訊']
          ]
        }
      },
      {
        id: 'landmarks-3',
        type: 'paragraph',
        data: {
          text: '要老實說的是：Google 並沒有說「用了 <code>&lt;article&gt;</code> 排名就會比較好」，把 <code>div</code> 全部換成語意化元素，也不會讓搜尋排名突然上升。語意化的價值在於<b>降低誤判</b>：搜尋引擎需要分辨頁面上哪些是主要內容、哪些是每頁都重複的選單與頁尾，清楚的結構讓這件事更容易；同樣的結構也會被瀏覽器的閱讀模式、螢幕閱讀器的「地標」導覽，以及各種擷取網頁內容的工具使用。'
        }
      },
      {
        id: 'landmarks-tip',
        type: 'warning',
        data: {
          tone: 'tip',
          title: '其他值得順手用對的元素',
          message:
            '<code>&lt;time datetime="2026-12-04"&gt;</code> 標示日期、<code>&lt;ul&gt;</code> / <code>&lt;ol&gt;</code> 標示清單、<code>&lt;table&gt;</code> 只用在表格資料、<code>&lt;blockquote&gt;</code> 標示引用、<code>&lt;figure&gt;</code> 與 <code>&lt;figcaption&gt;</code> 為圖片加上圖說。用對元素幾乎沒有額外成本，CSS 照樣可以把它們排成任何樣子。'
        }
      },
      {
        id: 'h-headings',
        type: 'header',
        data: { text: '標題層級與 h1 的爭議', level: 2 }
      },
      {
        id: 'headings-1',
        type: 'paragraph',
        data: {
          text: '<code>&lt;h1&gt;</code> 到 <code>&lt;h6&gt;</code> 是頁面的大綱。搜尋引擎用標題理解內容的段落與重點，螢幕閱讀器的使用者則常用「跳到下一個標題」快速瀏覽頁面，就像一般人掃視粗體大字一樣。一篇結構清楚的文章，光看標題就能知道在講什麼：'
        }
      },
      {
        id: 'headings-code',
        type: 'code',
        data: { language: 'html', filename: '標題大綱', code: SEM_HEADINGS }
      },
      {
        id: 'headings-2',
        type: 'paragraph',
        data: {
          text: '「一頁只能有一個 <code>&lt;h1&gt;</code>」大概是流傳最廣的 SEO 規則之一，但 Google 官方的說法其實寬鬆得多。Google 的 SEO 入門指南把「標題的順序與數量」列在<b>不需要特別在意的事</b>裡：標題依語意排列對螢幕閱讀器很好，但從 Google 搜尋的角度，順序不對也沒關係，也沒有理想的標題數量。Google 的人員也多次公開表示，一頁有多個 <code>&lt;h1&gt;</code> 不會造成問題。'
        }
      },
      {
        id: 'headings-3',
        type: 'paragraph',
        data: {
          text: '那為什麼實務上仍然建議一頁一個 <code>&lt;h1&gt;</code>？因為它是對<b>人</b>最清楚的結構：<code>&lt;h1&gt;</code> 代表這頁的主題，通常和 <code>&lt;title&gt;</code> 相近；底下用 <code>&lt;h2&gt;</code>、<code>&lt;h3&gt;</code> 依序分段，不跳級。螢幕閱讀器的使用者常以 <code>&lt;h1&gt;</code> 判斷「頁面主要內容從這裡開始」，多個 <code>&lt;h1&gt;</code> 反而要多花時間分辨哪個才是主題。這不是為了討好搜尋引擎，而是讓所有讀者都能順利瀏覽。'
        }
      },
      {
        id: 'headings-note',
        type: 'warning',
        data: {
          tone: 'note',
          title: '「每個 section 都從 h1 開始」的寫法已經不適用',
          message:
            'HTML5 早期的規格曾描述一套「大綱演算法」：在每個 <code>&lt;section&gt;</code> 裡都用 <code>&lt;h1&gt;</code>，瀏覽器會依巢狀層級自動推算實際層級。但瀏覽器與輔助科技從未實作，這段規格已在 2022 年從 HTML 標準移除。現在請依實際層級寫 <code>&lt;h2&gt;</code>、<code>&lt;h3&gt;</code>。'
        }
      },
      {
        id: 'headings-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b>不要用標題標籤做樣式</b>：想要大字就用 CSS，不要因為「h3 的大小剛好」就拿來包一段宣傳文字。反過來，視覺上像標題的文字，就應該用標題標籤，而不是加粗的 <code>div</code>。',
            '<b>Logo 不必是 h1</b>：早期常見把網站 Logo 包在 <code>&lt;h1&gt;</code> 裡，結果每一頁的 h1 都是網站名稱。頁面主題才是 h1，Logo 用連結回首頁即可。',
            '<b>標題要能單獨看懂</b>：「簡介」「其他」這類標題，對掃視與目錄都沒有幫助；「為什麼選 JSON-LD」就清楚得多。本站文章左側的目錄就是直接從二級標題產生的。'
          ]
        }
      },
      {
        id: 'headings-site',
        type: 'paragraph',
        data: {
          text: '有特效的標題也可以兼顧結構。本站文章頁的大標有「逐字解碼」的動畫，畫面上的文字在動畫過程中是亂碼，如果直接放進 <code>&lt;h1&gt;</code>，螢幕閱讀器可能念出一串亂碼。做法是把標題拆成兩層：完整文字放在視覺隱藏的 <code>sr-only</code> 裡，動畫用的那一層加上 <code>aria-hidden="true"</code>：'
        }
      },
      {
        id: 'headings-site-code',
        type: 'code',
        data: { language: 'vue', filename: 'app/pages/articles/[slug].vue（精簡）', code: SEM_SITE_H1 }
      },
      {
        id: 'headings-site-2',
        type: 'paragraph',
        data: {
          text: '這樣伺服器端輸出的 HTML 一開始就有完整的 <code>&lt;h1&gt;</code> 文字，搜尋引擎與螢幕閱讀器讀到的都是正確標題，動畫只影響視覺。<code>sr-only</code> 的寫法如下，不是 <code>display: none</code>，否則輔助科技也會略過：'
        }
      },
      {
        id: 'headings-sr-only',
        type: 'code',
        data: { language: 'css', filename: 'CSS', code: SEM_SR_ONLY }
      },
      {
        id: 'h-alt',
        type: 'header',
        data: { text: '圖片與 alt 文字', level: 2 }
      },
      {
        id: 'alt-1',
        type: 'paragraph',
        data: {
          text: '搜尋引擎能分析圖片內容，但仍然很依賴文字線索判斷「這張圖和頁面的關係」。Google 的文件提到，它會參考 <code>alt</code> 屬性、圖片檔名、圖說、頁面標題與圖片周圍的文字；這些也決定了圖片能不能在 Google 圖片搜尋中被找到。而對看不到圖片的使用者來說，<code>alt</code> 就是圖片本身。'
        }
      },
      {
        id: 'alt-code',
        type: 'code',
        data: { language: 'html', filename: 'HTML', code: SEM_ALT }
      },
      {
        id: 'alt-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b>描述圖片在這裡的用途，而不只是外觀</b>：同一張截圖，放在教學裡要說明「畫面上該注意什麼」，放在作品集裡則說明「這是什麼作品」。可以想像成「把這張圖念給電話另一頭的人聽」。',
            '<b>簡潔具體</b>：一兩句話即可，不需要「圖片：」「照片：」開頭，螢幕閱讀器本來就會告知這是圖片。',
            '<b>裝飾圖用 <code>alt=""</code></b>：背景紋理、分隔線圖示這類不帶資訊的圖片，<code>alt</code> 設為空字串，螢幕閱讀器會直接略過。完全省略 <code>alt</code> 則不同，部分螢幕閱讀器會改念出檔名。',
            '<b>不要堆砌關鍵字</b>：把一串關鍵字塞進 <code>alt</code> 對使用者沒有幫助，也違反 Google 的垃圾內容政策。',
            '<b>檔名也有意義</b>：<code>deploy-settings.webp</code> 比 <code>IMG_0231.jpg</code> 提供更多線索，順手取個描述性的檔名即可。'
          ]
        }
      },
      {
        id: 'alt-warning',
        type: 'warning',
        data: {
          tone: 'warning',
          title: '重要的圖片不要用 CSS 背景',
          message:
            'Google 會索引 <code>&lt;img&gt;</code>（包括 <code>&lt;picture&gt;</code> 裡的）的 <code>src</code>，但<b>不會把 CSS 的 <code>background-image</code> 當成圖片索引</b>。作品圖、商品圖這類內容圖片，請用 <code>&lt;img&gt;</code> 並加上 <code>alt</code>；只有純裝飾的圖才適合放在 CSS 背景。另外記得寫上 <code>width</code> 與 <code>height</code>，避免圖片載入時版面跳動，詳見<a href="/articles/seo-cls-inp">CLS 那一篇</a>。'
        }
      },
      {
        id: 'h-links',
        type: 'header',
        data: { text: '可以被爬取的連結', level: 2 }
      },
      {
        id: 'links-1',
        type: 'paragraph',
        data: {
          text: '爬蟲發現新頁面最主要的方式，就是沿著連結一路走下去。Google 的文件說得很明確：Google 只能可靠地爬取<b>帶有 <code>href</code> 屬性的 <code>&lt;a&gt;</code> 元素</b>。用其他方式做出來的「可以點的東西」，Google 可能會嘗試解析，但不保證：'
        }
      },
      {
        id: 'links-code',
        type: 'code',
        data: { language: 'html', filename: 'HTML', code: SEM_LINKS }
      },
      {
        id: 'links-2',
        type: 'paragraph',
        data: {
          text: '有 <code>href</code> 的 <code>&lt;a&gt;</code> 同時加上 <code>onclick</code> 沒有問題，爬蟲讀 <code>href</code>，瀏覽器執行 <code>onclick</code>；問題出在只有 <code>onclick</code>、或 <code>href</code> 不是真正網址的情況。在 Vue / Nuxt 裡，<code>NuxtLink</code> 與 <code>RouterLink</code> 都會渲染成真正的 <code>&lt;a href&gt;</code>，點擊時再攔截成客戶端換頁，兩邊都顧到了：'
        }
      },
      {
        id: 'links-vue',
        type: 'code',
        data: { language: 'vue', filename: 'Vue', code: SEM_VUE_LINKS }
      },
      {
        id: 'links-3',
        type: 'paragraph',
        data: {
          text: '換頁用 <code>&lt;a&gt;</code>、動作用 <code>&lt;button&gt;</code>，這條規則同時解決了 SEO 與無障礙的問題：<code>&lt;a href&gt;</code> 可以被爬取、可以用鍵盤 Tab 到、可以按中鍵或 Cmd＋點擊開新分頁、可以複製連結；<code>&lt;button&gt;</code> 可以用鍵盤的 Enter 與空白鍵觸發，螢幕閱讀器也會念出「按鈕」。用 <code>div</code> 加 <code>@click</code> 模仿，這些行為都要自己一一補回來。'
        }
      },
      {
        id: 'links-pagination',
        type: 'warning',
        data: {
          tone: 'tip',
          title: '「載入更多」與無限捲動',
          message:
            '列表頁如果只有「載入更多」按鈕或無限捲動，後面的內容沒有自己的網址，爬蟲也不會去按按鈕或捲動頁面。可以同時提供有獨立網址的分頁連結（例如 <code>/articles?page=2</code>），讓使用者用按鈕載入，爬蟲則沿著分頁連結找到所有文章；sitemap 也能補上這些網址（見<a href="/articles/seo-robots-sitemap">robots.txt 與 sitemap 那一篇</a>）。'
        }
      },
      {
        id: 'h-anchor',
        type: 'header',
        data: { text: '連結文字與內部連結', level: 2 }
      },
      {
        id: 'anchor-1',
        type: 'paragraph',
        data: {
          text: '連結文字（anchor text）告訴使用者與搜尋引擎「點了會到哪裡」，搜尋引擎也會用它理解目標頁面的主題。Google 的建議很實際：連結文字要具體描述目標內容、簡潔，並且和前後文相關；避免「點這裡」「閱讀更多」這種單獨看完全沒有資訊的文字。'
        }
      },
      {
        id: 'anchor-table',
        type: 'table',
        data: {
          withHeadings: true,
          content: [
            ['寫法', '說明'],
            [
              '想了解 canonical 的設定，請點這裡（連結文字：「這裡」）',
              '「這裡」沒有任何資訊；螢幕閱讀器列出所有連結時，會看到一排「這裡」'
            ],
            ['詳見網址與索引控制這一篇（連結文字：「網址與索引控制」）', '連結文字說明了目標內容，單獨看也懂'],
            ['連結文字：「前端 SEO canonical 網址 重複內容 教學」', '堆砌關鍵字，讀起來不自然，Google 也不建議'],
            ['卡片整張是連結，內含標題與摘要', '連結文字就是卡片裡的文字，標題本身要具體']
          ]
        }
      },
      {
        id: 'anchor-2',
        type: 'paragraph',
        data: {
          text: '圖片連結的連結文字則來自圖片的 <code>alt</code>：一個只有 icon 的連結，如果圖片沒有 <code>alt</code>，等於是一個沒有文字的連結。純 icon 的按鈕或連結（例如社群網站圖示），要用 <code>alt</code> 或 <code>aria-label</code> 補上可讀的名稱。'
        }
      },
      {
        id: 'anchor-3',
        type: 'paragraph',
        data: {
          text: '<b>內部連結</b>則是網站自己的頁面之間的連結。Google 的建議是：每一個重要的頁面，至少要有一個來自站內其他頁面的連結。只出現在 sitemap、站內沒有任何連結指向的「孤兒頁面」，搜尋引擎比較難判斷它的重要性。常見的內部連結來源有：'
        }
      },
      {
        id: 'anchor-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b>導覽與麵包屑</b>：讓每一頁都能往上回到分類與首頁。',
            '<b>內文中的連結</b>：提到相關概念時順手連到詳細說明的文章，這是最自然、對讀者最有幫助的內部連結，例如這個系列各篇之間的互相引用。',
            '<b>系列與相關文章</b>：本站文章頁的系列導覽與「上一篇 / 下一篇」，讓同系列的文章彼此相連。',
            '<b>列表頁與分頁</b>：分類頁、標籤頁、文章列表，確保每篇文章至少被一個列表連到。'
          ]
        }
      },
      {
        id: 'anchor-rel',
        type: 'warning',
        data: {
          tone: 'note',
          title: '外部連結的 rel 屬性',
          message:
            '連到其他網站、引用資料來源是好事，不需要全部加上 <code>nofollow</code>。Google 建議的用法是：付費或贊助的連結加 <code>rel="sponsored"</code>；使用者產生的內容（留言、論壇）裡的連結加 <code>rel="ugc"</code>；不信任、不想為其背書的連結加 <code>rel="nofollow"</code>。至於 <code>target="_blank"</code> 搭配的 <code>rel="noopener"</code> 是安全性設定，和 SEO 無關（現代瀏覽器已預設採用 noopener 的行為）。'
        }
      },
      {
        id: 'h-a11y',
        type: 'header',
        data: { text: '無障礙與 SEO 的重疊', level: 2 }
      },
      {
        id: 'a11y-1',
        type: 'paragraph',
        data: {
          text: '讀到這裡應該已經發現，這一篇提到的每一件事，幾乎都同時是無障礙（Accessibility）的要求。這並非巧合：搜尋引擎爬蟲和螢幕閱讀器的處境很像，都看不到畫面的排版與顏色，只能從 HTML 的結構與文字理解內容。把頁面做到螢幕閱讀器能順利使用，搜尋引擎通常也能讀懂。'
        }
      },
      {
        id: 'a11y-table',
        type: 'table',
        data: {
          withHeadings: true,
          content: [
            ['做法', '對無障礙', '對 SEO'],
            ['語意化區塊元素', '螢幕閱讀器可以用「地標」跳到主要內容或選單', '較容易分辨主要內容與重複的版面區塊'],
            ['標題層級清楚', '用標題快速瀏覽與跳轉', '理解段落主題與內容結構'],
            ['圖片 alt', '看不到圖片的人知道圖片內容', '理解圖片與頁面的關係、圖片搜尋'],
            ['具體的連結文字', '列出所有連結時仍然看得懂', '理解目標頁面的主題'],
            ['用 <code>&lt;a href&gt;</code> 換頁', '可用鍵盤操作、可開新分頁', '爬蟲能發現網址'],
            ['<code>&lt;html lang="zh-Hant"&gt;</code>', '螢幕閱讀器用正確的語言發音', '協助判斷頁面語言'],
            ['影片字幕、逐字稿', '聽不到的人也能理解內容', '影片內容變成可以被索引的文字']
          ]
        }
      },
      {
        id: 'a11y-2',
        type: 'paragraph',
        data: {
          text: '反過來也成立：不少以前流傳的「SEO 技巧」其實會傷害無障礙，例如在 <code>alt</code> 塞滿關鍵字、用一長串隱藏文字堆砌關鍵字。這些做法現在都屬於 Google 垃圾內容政策中的違規行為。判斷標準很簡單：<b>這段文字是為了幫助看不到畫面的使用者，還是為了給搜尋引擎多塞一點字？</b>前面 <code>sr-only</code> 的標題，內容和畫面上的標題完全相同，是為了讓動畫不影響閱讀，屬於正當用途；把畫面上沒有的關鍵字藏進 <code>sr-only</code>，就是隱藏文字的垃圾手法。'
        }
      },
      {
        id: 'a11y-tip',
        type: 'warning',
        data: {
          tone: 'tip',
          title: '用 Lighthouse 一起檢查',
          message:
            'Chrome DevTools 的 Lighthouse 有「無障礙」與「SEO」兩個類別，會檢查缺少 <code>alt</code> 的圖片、沒有文字的連結、標題順序、<code>lang</code> 屬性、連結是否可爬取等問題。分數不是目標，但它列出的項目很適合當作上線前的檢查清單。'
        }
      },
      {
        id: 'h-eeat',
        type: 'header',
        data: { text: '內容品質與 E-E-A-T', level: 2 }
      },
      {
        id: 'eeat-1',
        type: 'paragraph',
        data: {
          text: 'HTML 結構再好，也只是讓內容「被正確讀懂」；內容本身值不值得推薦，才是搜尋排名真正的核心。Google 的 SEO 入門指南直接寫道：製作讓人覺得有吸引力、有用的內容，對網站在搜尋結果中的表現，影響可能比其他所有建議都大。'
        }
      },
      {
        id: 'eeat-2',
        type: 'paragraph',
        data: {
          text: '談內容品質一定會遇到 <b>E-E-A-T</b>：經驗（Experience）、專業（Expertise）、權威（Authoritativeness）、可信度（Trustworthiness），其中可信度最重要。這個概念出自 Google 的《搜尋品質評分者指南》：Google 聘請評分人員依這份指南評估搜尋結果的品質，用來檢驗排名系統的表現。'
        }
      },
      {
        id: 'eeat-note',
        type: 'warning',
        data: {
          tone: 'note',
          title: 'E-E-A-T 不是一個排名因素',
          message:
            'Google 的 SEO 入門指南把「認為 E-E-A-T 是排名因素」列為不需要在意的誤解。評分人員的評分不會直接影響個別網頁的排名，網頁上也沒有一個叫 E-E-A-T 的分數。它描述的是 Google 希望排名系統能辨識出的內容特質，所以與其想辦法「做 E-E-A-T」，不如把它當成檢視內容的角度。'
        }
      },
      {
        id: 'eeat-3',
        type: 'paragraph',
        data: {
          text: 'Google 在「建立實用、可靠、以人為本的內容」文件裡，建議從「誰（Who）、如何（How）、為什麼（Why）」三個問題檢視自己的內容。放到技術部落格或作品集，可以具體化成這些做法：'
        }
      },
      {
        id: 'eeat-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b>誰寫的</b>：標示作者，並有一個能了解作者背景的頁面（個人介紹、履歷、作品集），<a href="/articles/seo-json-ld">結構化資料</a>的 <code>author.url</code> 可以指向它。',
            '<b>第一手經驗</b>：寫自己實際做過、踩過的坑，附上可以執行的程式碼、截圖與實測結果，而不是重新排列別人的文章。這正是 E-E-A-T 裡「經驗」想表達的。',
            '<b>正確且可查證</b>：註明適用的版本（Nuxt 4、Vue 3.5…），引用官方文件或規格並附上連結，內容過時就更新，並如實標示更新日期。',
            '<b>為讀者而寫</b>：讀者看完能解決問題、不必再去搜尋別的文章。為了湊字數而灌水、為了關鍵字而重複，對讀者與排名都沒有好處；Google 也明說沒有理想的字數。',
            '<b>善用但不濫用 AI</b>：Google 不反對用 AI 協助寫作，重點在內容是否對人有幫助；大量產生低品質頁面來操縱排名，則屬於「大規模濫用內容」的垃圾行為。'
          ]
        }
      },
      {
        id: 'h-check',
        type: 'header',
        data: { text: '檢查清單', level: 2 }
      },
      {
        id: 'check-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '頁面有 <code>&lt;header&gt;</code>、<code>&lt;nav&gt;</code>、<code>&lt;main&gt;</code>、<code>&lt;footer&gt;</code>，主要內容在 <code>&lt;main&gt;</code> 裡，文章用 <code>&lt;article&gt;</code>。',
            '一個代表頁面主題的 <code>&lt;h1&gt;</code>，底下依序使用 <code>&lt;h2&gt;</code>、<code>&lt;h3&gt;</code>，標題單獨看也懂。',
            '內容圖片用 <code>&lt;img&gt;</code> 並有描述用途的 <code>alt</code>；裝飾圖 <code>alt=""</code>；有 <code>width</code> / <code>height</code>。',
            '換頁一律是 <code>&lt;a href&gt;</code>（<code>NuxtLink</code>），動作用 <code>&lt;button&gt;</code>；沒有只靠 <code>@click</code> 的換頁。',
            '連結文字具體，沒有「點這裡」；icon 連結有可讀的名稱。',
            '每個重要頁面都有站內連結指向它。',
            '沒有為了搜尋引擎而藏起來的文字；<code>sr-only</code> 只用在無障礙用途。',
            '內容有作者、日期、版本與資料來源，過時了就更新。'
          ]
        }
      },
      {
        id: 'next',
        type: 'paragraph',
        data: {
          text: '這一篇的前提是「爬蟲讀得到這份 HTML」。但如果頁面是 Vue 在瀏覽器裡才渲染出來的，伺服器回傳的原始碼可能只有一個空的 <code>&lt;div id="app"&gt;</code>，上面講的結構全部要等 JavaScript 執行後才存在。下一篇<a href="/articles/seo-rendering">渲染方式與 JavaScript SEO</a>會說明 CSR、SSR、SSG 的差別、Googlebot 如何處理 JavaScript，以及 Nuxt 該怎麼設定。'
        }
      }
    ]
  }
}
