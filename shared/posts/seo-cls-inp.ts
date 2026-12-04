import type { Post } from './types'

/**
 * 前端 SEO 實戰系列（10/10，完結篇）：優化 CLS 與 INP。
 * 讀者：讀過 seo-core-web-vitals、知道 CLS 與 INP 的門檻，網站有動畫或大量互動、想知道版面跳動與點擊卡頓怎麼修的前端工程師。
 * 重點：CLS 的計算方式（位移分數＝影響比例 × 距離比例、session window）、常見原因與保留空間（width / height、aspect-ratio）、
 * 網頁字型替換與 size-adjust、只用 transform / opacity 做動畫；INP 的三段延遲、長任務與 50 毫秒、
 * 用 scheduler.yield（Safari 尚未支援，附 setTimeout 退路）拆分任務、layout thrashing、debounce / throttle、content-visibility，
 * 以及 GSAP 的注意事項（本站 AppCursor 的 quickSetter / quickTo 與 rAF 節流為例）。最後總結整個系列。
 */

export const CLS_OBSERVER = `// 貼到 DevTools 主控台：列出每一次版面位移的分數與移動的元素
new PerformanceObserver((list) => {
  for (const entry of list.getEntries()) {
    if (entry.hadRecentInput) continue // 使用者操作後 500 毫秒內的位移不列入 CLS
    console.log(entry.value.toFixed(4), entry.sources.map((source) => source.node))
  }
}).observe({ type: 'layout-shift', buffered: true })`

export const MEDIA_HTML = `<!-- 寫上原始尺寸：瀏覽器會據此推算長寬比，圖片下載前就保留好空間 -->
<img src="/images/work.webp" width="1200" height="800" alt="作品截圖：品牌官網首頁" loading="lazy" />

<!-- 嵌入影片：外層用 aspect-ratio 保留空間 -->
<div class="embed">
  <iframe src="https://www.youtube.com/embed/影片ID" title="作品介紹影片" loading="lazy"></iframe>
</div>

<!-- 廣告或晚載入的區塊：預留最常見的高度 -->
<div class="ad-slot"></div>`

export const MEDIA_CSS = `/* 搭配 width / height 屬性：寬度隨版面縮放，高度依長寬比自動計算 */
img { max-width: 100%; height: auto; }

.embed { aspect-ratio: 16 / 9; }
.embed iframe { width: 100%; height: 100%; border: 0; }

.ad-slot { min-height: 250px; }`

export const VUE_SKELETON = `<script setup lang="ts">
  // lazy: true 不阻擋頁面渲染，資料在背景取得
  const { data: posts, status } = await useFetch('/api/posts/latest', { lazy: true })
</script>

<template>
  <!-- 載入中先放同樣高度的骨架（.item 設定固定高度），資料回來時不會把下方內容往下推 -->
  <ul v-if="status === 'pending'" aria-hidden="true">
    <li v-for="n in 3" :key="n" class="item skeleton"></li>
  </ul>
  <ul v-else>
    <li v-for="post in posts" :key="post.slug" class="item">{{ post.title }}</li>
  </ul>
</template>`

export const FONT_FALLBACK = `@font-face {
  font-family: 'Brand Sans';
  src: url('/fonts/brand-sans.woff2') format('woff2');
  font-display: swap;
}

/* 以使用者電腦上的 Arial 為基礎，調整到接近 Brand Sans 的字寬與行高（數值僅為示意） */
@font-face {
  font-family: 'Brand Sans Fallback';
  src: local('Arial');
  size-adjust: 105%;
  ascent-override: 92%;
  descent-override: 24%;
  line-gap-override: 0%;
}

body { font-family: 'Brand Sans', 'Brand Sans Fallback', sans-serif; }`

export const YIELD_JS = `// 讓出主執行緒：支援 scheduler.yield 就用它（接續的工作會優先排回來），否則退回 setTimeout
function yieldToMain() {
  if (globalThis.scheduler?.yield) return scheduler.yield()
  return new Promise((resolve) => setTimeout(resolve, 0))
}

// 例一：處理大量資料時，每隔約 50 毫秒讓出一次，使用者的點擊就有機會插隊
async function processAll(items) {
  let lastYield = performance.now()
  for (const item of items) {
    processItem(item)
    if (performance.now() - lastYield > 50) {
      await yieldToMain()
      lastYield = performance.now()
    }
  }
}

// 例二：點擊後先更新畫面，不急的工作放到讓出之後
button.addEventListener('click', async () => {
  panel.hidden = false // 使用者看得到的回饋
  button.setAttribute('aria-expanded', 'true')

  await yieldToMain() // 讓瀏覽器有機會先畫出下一個畫面

  sendAnalytics('open_panel') // 分析事件、寫入 localStorage 等可以晚一點
  savePreference()
})`

export const THRASHING_JS = `const cards = [...document.querySelectorAll('.card')]

// 不好：讀、寫交錯，每次讀 offsetHeight 都逼瀏覽器重新計算版面（強制同步版面計算）
cards.forEach((card) => {
  const height = card.offsetHeight // 讀
  card.style.height = height + 20 + 'px' // 寫：版面失效，下一圈的讀取又要重算
})

// 較好：先全部讀完，再全部寫入，版面只需要計算一次
const heights = cards.map((card) => card.offsetHeight)
cards.forEach((card, i) => {
  card.style.height = heights[i] + 20 + 'px'
})`

export const DEBOUNCE_JS = `// debounce：停止觸發一段時間後才執行一次
function debounce(fn, wait = 300) {
  let timer
  return (...args) => {
    clearTimeout(timer)
    timer = setTimeout(() => fn(...args), wait)
  }
}

// 輸入框的文字由瀏覽器即時顯示，只有昂貴的搜尋建議延後執行
const search = debounce((keyword) => renderSuggestions(keyword), 300)
input.addEventListener('input', (event) => search(event.target.value))`

export const CONTENT_VISIBILITY = `/* 畫面外的區塊先跳過版面與繪製計算，捲動接近時才轉譯 */
.long-list-section {
  content-visibility: auto;
  /* 尚未轉譯時的預估尺寸；加上 auto，轉譯過一次後會記住實際高度，避免捲軸長度跳動 */
  contain-intrinsic-size: auto 600px;
}`

export const GSAP_PROPS = `// 不好：top、width 會觸發版面計算，移動時也可能被算進 CLS
gsap.to('.card', { top: 100, width: 320 })

// 較好：x、y、scale、rotation 都會轉成 transform，搭配 opacity 不會觸發版面計算
gsap.to('.card', { y: 100, scale: 1.2 })

// autoAlpha 同時控制 opacity 與 visibility：透明時不會擋住點擊、也不會被螢幕閱讀器讀到
gsap.to('.modal', { autoAlpha: 1, duration: 0.3 })`

export const GSAP_VUE = `<script setup lang="ts">
  import gsap from 'gsap'
  // ScrollTrigger 要先註冊一次：gsap.registerPlugin(ScrollTrigger)，這裡省略

  const root = ref<HTMLElement | null>(null)
  let ctx: gsap.Context | undefined

  onMounted(() => {
    // context 收集範圍內建立的所有動畫與 ScrollTrigger，選擇器也只在 root 內查找
    ctx = gsap.context(() => {
      gsap.from('.feature', {
        y: 40,
        autoAlpha: 0,
        stagger: 0.1,
        scrollTrigger: { trigger: root.value, start: 'top 80%' }
      })
    }, root.value!)
  })

  // 換頁時一次清除：不清除的話，舊頁面的動畫與捲動監聽會繼續占用主執行緒
  onBeforeUnmount(() => ctx?.revert())
</script>`

export const seoClsInpPost: Post = {
  id: 'post-0021',
  slug: 'seo-cls-inp',
  title: '優化 CLS 與 INP：版面不亂跳、點了馬上有反應',
  excerpt:
    '正要點連結時版面突然跳動、按鈕按了半天沒反應，分別對應 CLS 與 INP。說明位移分數的計算、保留空間與字型 size-adjust，拆解 INP 的三段延遲與 scheduler.yield，並整理 GSAP 動畫的注意事項，最後總結整個系列。',
  category: 'frontend',
  tags: ['SEO', 'Core Web Vitals', 'CLS', 'INP', 'GSAP'],
  author: { name: 'Jhih-Syun Hu' },
  publishedAt: '2026-12-04T10:00:00+08:00',
  status: 'draft',
  level: 3, // 中階：要懂瀏覽器的轉譯流程（版面計算、繪製、合成）與事件迴圈
  series: { key: 'seo', title: '前端 SEO 實戰', part: 10 },
  content: {
    time: 1796349600000,
    version: '2.30.0',
    blocks: [
      {
        id: 'intro-1',
        type: 'paragraph',
        data: {
          text: '<a href="/articles/seo-lcp-fcp">上一篇</a>處理的是「內容多快出現」，本篇處理 Core Web Vitals 剩下的兩項：<b>CLS</b> 量的是畫面穩不穩，<b>INP</b> 量的是操作多快有反應。這兩項和 LCP 的性質很不一樣：LCP 主要發生在載入的前幾秒，CLS 與 INP 則涵蓋使用者停留的整段時間，捲到頁面下方才載入的廣告、停留五分鐘後才點的按鈕，都會被算進去。'
        }
      },
      {
        id: 'intro-2',
        type: 'paragraph',
        data: {
          text: '對寫動畫、做互動的前端工程師來說，這兩項也是最容易「自己製造問題」的指標：用 <code>top</code> 做的滑入動畫會造成位移，點擊後同步執行一大段程式會讓畫面卡住。本篇先拆解 CLS 的計算方式與常見原因，再說明 INP 的三段延遲與拆分長任務的方法，最後談使用 GSAP 時要注意的地方，並總結整個系列。'
        }
      },
      {
        id: 'h-cls-calc',
        type: 'header',
        data: { text: 'CLS 怎麼計算', level: 2 }
      },
      {
        id: 'calc-1',
        type: 'paragraph',
        data: {
          text: '當一個已經顯示在視窗內的元素，在兩個畫面之間改變了位置，就是一次<b>版面位移（layout shift）</b>。新元素插入本身不算位移，被它推動的既有元素才算。每次位移的分數這樣計算：'
        }
      },
      {
        id: 'calc-quote',
        type: 'quote',
        data: {
          text: '位移分數 ＝ 影響比例（impact fraction）× 距離比例（distance fraction）',
          caption: '定義見 web.dev 的 CLS 說明'
        }
      },
      {
        id: 'calc-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b>影響比例</b>：位移的元素在「移動前」與「移動後」兩個位置所涵蓋的範圍聯集，占視窗面積的比例。',
            '<b>距離比例</b>：元素移動的最大距離，除以視窗較長的那一邊。',
            '<b>例子</b>：一段占視窗一半高度的文字被往下推了 25% 的視窗高度，移動前後涵蓋的範圍是 75% 的視窗，距離比例是 0.25，這次位移的分數就是 0.75 × 0.25 ≈ 0.19，單次就超過了 0.1 的門檻。'
          ]
        }
      },
      {
        id: 'calc-2',
        type: 'paragraph',
        data: {
          text: '整個頁面的 CLS 並不是把所有位移無限累加。早期的版本確實如此，導致停留越久的頁面分數越差，對長時間停留的單頁應用程式很不公平。現在的計算方式是 <b>session window</b>：彼此間隔不到 1 秒的連續位移歸為同一組，每組最長 5 秒，<b>CLS 取分數最高的那一組</b>。也就是說，CLS 反映的是「最嚴重的一陣跳動」。'
        }
      },
      {
        id: 'calc-exclude',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b>使用者操作後 500 毫秒內的位移不算</b>：點擊「展開」後內容往下推，是使用者預期中的變化。注意捲動、拖曳不算這類操作。',
            '<b><code>transform</code> 造成的移動不算</b>：用 <code>transform</code> 做的動畫不改變元素在版面上的位置，不會產生位移紀錄。',
            '<b>從上一頁快取（bfcache）還原時重新計算</b>：按上一頁回到頁面，視為一次新的造訪，CLS 歸零。'
          ]
        }
      },
      {
        id: 'calc-3',
        type: 'paragraph',
        data: {
          text: '要找出是哪個元素在動，DevTools Performance 面板的即時指標可以直接點擊 CLS 定位元素，錄製後的 Layout shifts 軌道也會標出每一次位移。或用 <code>PerformanceObserver</code> 在主控台列出：'
        }
      },
      {
        id: 'calc-code',
        type: 'code',
        data: { language: 'js', filename: 'DevTools 主控台', code: CLS_OBSERVER }
      },
      {
        id: 'h-cls-space',
        type: 'header',
        data: { text: '常見原因：沒有先保留空間', level: 2 }
      },
      {
        id: 'space-1',
        type: 'paragraph',
        data: {
          text: '版面位移最常見的根本原因只有一個：<b>瀏覽器在排版時不知道某個東西最後會占多大</b>，等它載入後才把空間撐開，推動周圍的內容。'
        }
      },
      {
        id: 'space-table',
        type: 'table',
        data: {
          withHeadings: true,
          content: [
            ['原因', '對策'],
            [
              '圖片、影片沒有寫尺寸',
              '加上 <code>width</code>、<code>height</code> 屬性，或以 CSS <code>aspect-ratio</code> 保留比例'
            ],
            [
              '廣告、iframe 嵌入、第三方小工具',
              '外層預留最常見的尺寸（<code>min-height</code> 或 <code>aspect-ratio</code>）'
            ],
            [
              '動態插入的內容（通知列、Cookie 橫幅、推薦文章）',
              '預留位置；或改用 <code>position: fixed</code> 疊在內容上方，不推動版面'
            ],
            ['用戶端取得資料後才渲染的區塊', '先放相同尺寸的骨架（skeleton）'],
            [
              '網頁字型替換造成重新排版',
              '<code>size-adjust</code> 等屬性調整備用字型、<code>font-display: optional</code>'
            ],
            [
              '用 <code>top</code>、<code>left</code>、<code>width</code>、<code>height</code> 做動畫',
              '改用 <code>transform</code> 與 <code>opacity</code>'
            ]
          ]
        }
      },
      {
        id: 'space-2',
        type: 'paragraph',
        data: {
          text: '圖片寫上 <code>width</code> 與 <code>height</code> 屬性，現代瀏覽器會自動以兩者推算出長寬比，在圖片下載前就保留好正確的空間。搭配 CSS 的 <code>height: auto</code>，寬度仍然可以隨版面縮放，不會被固定成屬性寫的像素值。這兩個屬性寫的是圖片的原始尺寸（或任何相同比例的數值），而不是實際顯示的大小：'
        }
      },
      {
        id: 'space-html',
        type: 'code',
        data: { language: 'html', filename: 'HTML', code: MEDIA_HTML }
      },
      {
        id: 'space-css',
        type: 'code',
        data: { language: 'css', filename: 'CSS', code: MEDIA_CSS }
      },
      {
        id: 'space-3',
        type: 'paragraph',
        data: {
          text: '在 Vue / Nuxt 裡，最常見的位移來自「資料回來後才渲染」的區塊。使用 <code>useFetch</code> 時，預設會在伺服器端取得資料並渲染進 HTML，不會有這個問題；但設定 <code>lazy: true</code> 或 <code>server: false</code> 的區塊，就要記得在載入期間放上相同高度的骨架：'
        }
      },
      {
        id: 'space-vue',
        type: 'code',
        data: { language: 'vue', filename: 'app/components/LatestPosts.vue', code: VUE_SKELETON }
      },
      {
        id: 'h-cls-fonts',
        type: 'header',
        data: { text: '網頁字型與 size-adjust', level: 2 }
      },
      {
        id: 'fonts-1',
        type: 'paragraph',
        data: {
          text: '上一篇建議用 <code>font-display: swap</code> 讓文字先以備用字型顯示。代價是字型載入完成、替換的那一刻，如果兩種字型的字寬、行高不同，段落就會重新換行，下方的內容跟著上下移動，這就是 FOUT（Flash of Unstyled Text）造成的位移。'
        }
      },
      {
        id: 'fonts-2',
        type: 'paragraph',
        data: {
          text: '解法是讓備用字型「長得跟網頁字型一樣大」。<code>@font-face</code> 的 <code>size-adjust</code> 可以等比例縮放字符，<code>ascent-override</code>、<code>descent-override</code>、<code>line-gap-override</code> 則調整行高相關的度量。用它們另外宣告一個以本機字型為基礎的備用字型，替換前後的版面就幾乎不會改變：'
        }
      },
      {
        id: 'fonts-code',
        type: 'code',
        data: { language: 'css', filename: 'CSS', code: FONT_FALLBACK }
      },
      {
        id: 'fonts-3',
        type: 'paragraph',
        data: {
          text: '這些數值要依兩種字型的實際度量計算，手動調整很費工。Nuxt 官方的 <code>@nuxt/fonts</code> 模組會自動產生調整過的備用字型；其他專案可以參考 Fontaine、Capsize 等工具。另一個方向是 <code>font-display: optional</code>：字型沒有在極短時間內載入，本次造訪就不替換，自然不會位移，代價是第一次造訪可能看不到品牌字型。'
        }
      },
      {
        id: 'fonts-cjk',
        type: 'warning',
        data: {
          tone: 'note',
          title: '中文字型的狀況',
          message:
            '中文字大多是等寬的方塊字，不同中文字型之間的字寬差異比英文小，換行位置比較不容易改變；但字型的上下度量不同，行高仍可能變化。在 CSS 明確設定 <code>line-height</code>（例如 <code>1.7</code>），可以減少替換時的行高差異。中英混排的標題，英文部分的字寬差異仍然明顯，需要時再搭配上面的做法。'
        }
      },
      {
        id: 'h-cls-animation',
        type: 'header',
        data: { text: '動畫只用 transform 與 opacity', level: 2 }
      },
      {
        id: 'anim-1',
        type: 'paragraph',
        data: {
          text: '瀏覽器把畫面更新分成幾個步驟：計算樣式 → <b>版面計算（layout）</b>→ <b>繪製（paint）</b>→ <b>合成（composite）</b>。改變不同的 CSS 屬性，需要重跑的步驟不同，成本也不同：'
        }
      },
      {
        id: 'anim-table',
        type: 'table',
        data: {
          withHeadings: true,
          content: [
            ['改變的屬性', '需要重跑的步驟', '會不會產生版面位移'],
            [
              '<code>width</code>、<code>height</code>、<code>top</code>、<code>left</code>、<code>margin</code>、<code>font-size</code>',
              '版面計算 → 繪製 → 合成',
              '會：元素本身與被推動的元素都會位移'
            ],
            [
              '<code>color</code>、<code>background</code>、<code>box-shadow</code>',
              '繪製 → 合成',
              '不會，但繪製成本可能不低'
            ],
            ['<code>transform</code>、<code>opacity</code>', '通常只需要合成', '不會']
          ]
        }
      },
      {
        id: 'anim-2',
        type: 'paragraph',
        data: {
          text: '所以位移用 <code>translate</code> 取代 <code>top</code>、<code>left</code>，縮放用 <code>scale</code> 取代 <code>width</code>、<code>height</code>，淡入淡出用 <code>opacity</code>。這不只是 CLS 的問題：版面計算是在主執行緒上進行的，每一幀都觸發版面計算的動畫，會和使用者的互動搶資源，也會影響下面要談的 INP。另外別忘了尊重使用者的 <code>prefers-reduced-motion</code> 設定，GSAP 可以用 <code>gsap.matchMedia()</code> 依這個條件縮短或略過動畫。'
        }
      },
      {
        id: 'h-inp-parts',
        type: 'header',
        data: { text: 'INP 的三段延遲', level: 2 }
      },
      {
        id: 'inp-1',
        type: 'paragraph',
        data: {
          text: 'INP 觀察的是每一次點擊、觸控與按鍵，從使用者動作開始，到瀏覽器畫出下一個畫面為止的時間。這段時間可以拆成三段，每一段的成因不同：'
        }
      },
      {
        id: 'inp-table',
        type: 'table',
        data: {
          withHeadings: true,
          content: [
            ['階段', '從哪裡到哪裡', '常見原因', '對策'],
            [
              '<b>輸入延遲</b>',
              '使用者動作 → 事件處理函式開始執行',
              '主執行緒正忙：載入中的腳本、計時器、其他長任務',
              '拆分長任務、減少載入期間的 JavaScript'
            ],
            [
              '<b>處理時間</b>',
              '事件處理函式執行的時間',
              '處理函式做了太多事、框架大範圍重新渲染',
              '只做必要的事，其餘延後；縮小狀態更新的影響範圍'
            ],
            [
              '<b>呈現延遲</b>',
              '處理函式結束 → 下一個畫面繪製',
              'DOM 太大、樣式與版面計算太複雜、大量元素重新繪製',
              '減少 DOM 數量、content-visibility、避免版面重排'
            ]
          ]
        }
      },
      {
        id: 'inp-2',
        type: 'paragraph',
        data: {
          text: '理解 INP 的關鍵是<b>主執行緒一次只能做一件事</b>。JavaScript 的執行、樣式計算、版面計算、繪製，大多都排在同一條主執行緒上。超過 50 毫秒的工作稱為<b>長任務（long task）</b>：使用者若剛好在長任務執行時點擊，瀏覽器得等它跑完才能處理這次點擊。門檻訂在 50 毫秒，是為了讓瀏覽器在收到輸入後，還有餘裕在大約 100 毫秒內回應，讓使用者感覺「立即」。'
        }
      },
      {
        id: 'inp-3',
        type: 'paragraph',
        data: {
          text: '用 web-vitals 的 attribution 版本回報 INP，可以拿到互動的目標元素（<code>interactionTarget</code>）以及三段各自的時間（<code>inputDelay</code>、<code>processingDuration</code>、<code>presentationDelay</code>），還有互動期間的長動畫影格紀錄（Long Animation Frames），能看出是哪段腳本拖慢了畫面。在實驗室裡，則是在 Performance 面板開啟 CPU 降速後錄製，實際點擊看看，Interactions 軌道會標出每次互動與三段時間。'
        }
      },
      {
        id: 'inp-hover',
        type: 'warning',
        data: {
          tone: 'note',
          title: 'hover 與捲動不算互動，但不代表沒影響',
          message:
            '滑鼠移動、捲動本身不列入 INP。但如果 <code>mousemove</code> 或 <code>scroll</code> 的處理函式很重，主執行緒一直被占住，使用者這時點擊按鈕，那次點擊的輸入延遲就會變長。高頻事件的處理，下面會談到。'
        }
      },
      {
        id: 'h-long-tasks',
        type: 'header',
        data: { text: '拆分長任務：讓出主執行緒', level: 2 }
      },
      {
        id: 'long-1',
        type: 'paragraph',
        data: {
          text: '一段要跑 300 毫秒的程式，如果切成十幾段、每段之間把主執行緒「讓出來」，瀏覽器就能在段落之間處理使用者的點擊與繪製畫面。總工作量沒有變，但使用者不會感覺卡住。'
        }
      },
      {
        id: 'long-2',
        type: 'paragraph',
        data: {
          text: '傳統的讓出方法是 <code>setTimeout(fn, 0)</code>，把剩下的工作排到任務佇列的最後面。缺點是排在後面的其他任務（例如第三方腳本）可能先執行，自己的工作被延後太久。新的 <code>scheduler.yield()</code> 專門為此設計：讓出之後，接續的工作會被優先排回來。它目前 Chrome 與 Firefox 已支援，Safari 尚未支援，所以實務上要寫一個退回 <code>setTimeout</code> 的版本：'
        }
      },
      {
        id: 'long-code',
        type: 'code',
        data: { language: 'js', filename: 'JS', code: YIELD_JS }
      },
      {
        id: 'long-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b>例一：依時間讓出</b>：不是每處理一項就讓出一次（太頻繁反而增加額外開銷），而是累積執行超過約 50 毫秒才讓出。',
            '<b>例二：先回饋、後處理</b>：點擊後最重要的是讓使用者看到反應。把畫面更新放在前面、讓出主執行緒，瀏覽器就能先畫出下一個畫面，INP 只計算到這一刻；分析事件、儲存設定等使用者看不到的工作，放在之後執行。',
            '<b>其他選項</b>：與畫面無關的大量運算（例如解析大型 JSON、影像處理）可以整個搬到 Web Worker，完全不占用主執行緒。'
          ]
        }
      },
      {
        id: 'long-vue',
        type: 'warning',
        data: {
          tone: 'tip',
          title: '在 Vue 裡的對應做法',
          message:
            'Vue 的響應式更新本身是批次、非同步的，改了狀態不會立刻更新 DOM。處理時間過長通常是因為一次改動影響了太多元件，例如更新一個大陣列導致整個列表重新渲染。對策包括：大型資料改用 <code>shallowRef</code>、列表項目給穩定的 <code>key</code>、上千筆資料使用虛擬列表，以及把計算量大的 <code>computed</code> 拆小。站內換頁也是由點擊觸發的互動：點擊後緊接著執行的路由切換與新頁面渲染越重，瀏覽器就越晚畫出下一個畫面；先顯示轉場或載入狀態作為回饋，使用者會更快看到反應。'
        }
      },
      {
        id: 'h-main-thread',
        type: 'header',
        data: { text: '減輕主執行緒負擔', level: 2 }
      },
      {
        id: 'main-1',
        type: 'paragraph',
        data: {
          text: '除了拆分長任務，還有幾種常見的寫法會在不知不覺中讓主執行緒過勞，分別影響 INP 的處理時間與呈現延遲。'
        }
      },
      {
        id: 'h-thrashing',
        type: 'header',
        data: { text: '避免版面重排（layout thrashing）', level: 3 }
      },
      {
        id: 'thrash-1',
        type: 'paragraph',
        data: {
          text: '讀取 <code>offsetHeight</code>、<code>getBoundingClientRect()</code>、<code>scrollTop</code> 這類版面資訊時，瀏覽器必須給出正確的數值。如果在這之前剛改過樣式，瀏覽器只好立刻重新計算版面，稱為<b>強制同步版面計算</b>。在迴圈裡讀、寫交錯，每一圈都觸發一次，就是 layout thrashing：'
        }
      },
      {
        id: 'thrash-code',
        type: 'code',
        data: { language: 'js', filename: 'JS', code: THRASHING_JS }
      },
      {
        id: 'thrash-2',
        type: 'paragraph',
        data: {
          text: '原則是<b>先讀、後寫，批次處理</b>。需要在動畫中持續讀取位置時，把讀取集中在 <code>requestAnimationFrame</code> 的開頭，或在尺寸改變時（<code>ResizeObserver</code>）才重新量測並快取，不要在每次事件裡都讀一次。'
        }
      },
      {
        id: 'h-high-freq',
        type: 'header',
        data: { text: '高頻事件：debounce、throttle 與 rAF', level: 3 }
      },
      {
        id: 'freq-1',
        type: 'paragraph',
        data: {
          text: '<code>input</code>、<code>pointermove</code>、<code>scroll</code>、<code>resize</code> 這類事件觸發得非常頻繁，滑鼠移動一下、捲動一段，就可能連續觸發數十次。每次觸發都做昂貴的事，主執行緒就沒有空檔：'
        }
      },
      {
        id: 'freq-code',
        type: 'code',
        data: { language: 'js', filename: 'JS', code: DEBOUNCE_JS }
      },
      {
        id: 'freq-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b>debounce</b>：連續觸發時只在最後執行一次。適合搜尋建議、表單即時驗證這類「等使用者停下來再做」的工作。',
            '<b>throttle</b>：固定時間內最多執行一次。適合捲動時更新進度條等需要持續反應的情況。',
            '<b>rAF 節流</b>：與畫面更新同步，每個畫面最多執行一次，是更新視覺效果最自然的頻率。本站的自訂游標就是這樣處理座標文字：<code>pointermove</code> 只記錄位置，實際寫入 DOM 交給 <code>requestAnimationFrame</code>，每幀最多一次。Vue 專案也可以直接用 VueUse 的 <code>useDebounceFn</code>、<code>useThrottleFn</code>。'
          ]
        }
      },
      {
        id: 'h-render-cost',
        type: 'header',
        data: { text: '降低轉譯成本：DOM 數量與 content-visibility', level: 3 }
      },
      {
        id: 'render-1',
        type: 'paragraph',
        data: {
          text: '呈現延遲過長，往往是因為每次更新畫面時，瀏覽器要計算的元素太多。DOM 節點數量越多，樣式計算與版面計算的成本越高。很長的頁面可以用 <code>content-visibility: auto</code>，讓瀏覽器跳過畫面外區塊的版面與繪製計算，捲動接近時才轉譯。它在 2024 年已成為三大瀏覽器都支援的 Baseline 功能：'
        }
      },
      {
        id: 'render-code',
        type: 'code',
        data: { language: 'css', filename: 'CSS', code: CONTENT_VISIBILITY }
      },
      {
        id: 'render-warning',
        type: 'warning',
        data: {
          tone: 'warning',
          title: '一定要搭配 contain-intrinsic-size',
          message:
            '沒有設定 <code>contain-intrinsic-size</code> 的話，還沒轉譯的區塊高度會被當成 0，捲動時區塊一個個撐開，捲軸長度不斷改變，反而造成另一種跳動。另外，跳過轉譯的內容仍然存在於 DOM 中，頁內搜尋與螢幕閱讀器都讀得到，不影響 SEO 與無障礙。'
        }
      },
      {
        id: 'h-gsap',
        type: 'header',
        data: { text: 'GSAP 動畫的注意事項', level: 2 }
      },
      {
        id: 'gsap-1',
        type: 'paragraph',
        data: {
          text: '本站大量使用 GSAP 與 ScrollTrigger 製作捲動敘事的動畫。GSAP 本身的效能很好，但動畫函式庫只是工具，寫法不對一樣會傷害 CLS 與 INP。以下是實務上最常需要注意的幾點。'
        }
      },
      {
        id: 'gsap-2',
        type: 'paragraph',
        data: {
          text: '<b>一、動畫屬性選 transform 系列</b>。GSAP 的 <code>x</code>、<code>y</code>、<code>scale</code>、<code>rotation</code> 會轉成 <code>transform</code>，比動畫 <code>top</code>、<code>left</code>、<code>width</code> 便宜得多，也不會產生版面位移：'
        }
      },
      {
        id: 'gsap-props',
        type: 'code',
        data: { language: 'js', filename: 'JS', code: GSAP_PROPS }
      },
      {
        id: 'gsap-3',
        type: 'paragraph',
        data: {
          text: '<b>二、初始狀態不要靠 JavaScript 設定</b>。SSR 輸出的 HTML 一開始就看得到元素，如果等 <code>onMounted</code> 才用 <code>gsap.set</code> 或 <code>gsap.from</code> 把首屏元素藏起來再播進場動畫，使用者會先看到內容閃一下才消失；若進場時改變的是會影響版面的屬性，還會產生位移。首屏元素的初始狀態寫在 CSS 裡（例如 <code>visibility: hidden</code>），再用 <code>gsap.to</code> 搭配 <code>autoAlpha</code> 播放。上一篇也提到，首屏的 LCP 元素被隱藏期間不算 LCP，進場動畫越長，LCP 越晚。'
        }
      },
      {
        id: 'gsap-4',
        type: 'paragraph',
        data: {
          text: '<b>三、元件卸載時清除動畫</b>。在 Nuxt 這類單頁應用程式裡換頁，舊頁面的 tween 與 ScrollTrigger 如果沒有清除，捲動監聽與計算會繼續執行，越換頁越卡。<code>gsap.context()</code> 可以把一段範圍內建立的動畫全部收集起來，卸載時一次 <code>revert()</code>；需要依斷點切換動畫時，<code>gsap.matchMedia()</code> 也有同樣的清除機制：'
        }
      },
      {
        id: 'gsap-vue',
        type: 'code',
        data: { language: 'vue', filename: 'app/components/Features.vue', code: GSAP_VUE }
      },
      {
        id: 'gsap-5',
        type: 'paragraph',
        data: {
          text: '<b>四、跟隨指標的動畫用 quickTo / quickSetter</b>。每次 <code>pointermove</code> 都呼叫 <code>gsap.to()</code>，會不斷建立新的補間物件。<code>gsap.quickTo()</code> 重複使用同一個補間，只更新目標值；不需要緩動時，<code>gsap.quickSetter()</code> 直接寫入數值，開銷更低。本站的自訂游標就是用 <code>quickSetter</code> 控制中心點、<code>quickTo</code> 控制外圈的跟隨：初始化時各建立一次，<code>pointermove</code> 裡只把座標傳進去。'
        }
      },
      {
        id: 'gsap-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b>ScrollTrigger 的 pin</b>：釘選區塊時，ScrollTrigger 會在外層插入 pin-spacer 並補上對應的高度。這發生在用戶端初始化時，如果被推動的內容剛好在視窗內，就可能記為版面位移。釘選的區塊盡量讓 SSR 的版面就接近最終狀態，並在圖片等資源影響高度時呼叫 <code>ScrollTrigger.refresh()</code> 重新計算。',
            '<b>不要在 <code>onUpdate</code> 裡讀取版面</b>：<code>onUpdate</code> 每一幀都會執行，在裡面呼叫 <code>getBoundingClientRect()</code> 等於每幀強制版面計算，量測結果應事先快取。',
            '<b><code>will-change</code> 適量使用</b>：它會讓瀏覽器為元素建立獨立的合成圖層，少量用在確實會持續動畫的元素上有幫助；到處都加，反而增加記憶體與合成成本。'
          ]
        }
      },
      {
        id: 'h-summary',
        type: 'header',
        data: { text: '系列總結：前端工程師的 SEO 檢查清單', level: 2 }
      },
      {
        id: 'sum-1',
        type: 'paragraph',
        data: {
          text: '這是〈前端 SEO 實戰〉系列的最後一篇。回頭看這十篇，SEO 並不是一堆神祕的技巧，而是一條很清楚的路徑：<b>讓搜尋引擎爬得到、看得懂、願意收錄，再讓使用者用得舒服</b>。每一步都對應前端工程師日常就會碰到的工作：'
        }
      },
      {
        id: 'sum-table',
        type: 'table',
        data: {
          withHeadings: true,
          content: [
            ['篇章', '解決的問題', '前端要做的事'],
            [
              '<a href="/articles/seo-basics">1. 搜尋引擎如何運作與 head 基本標籤</a>',
              '搜尋引擎怎麼理解這一頁',
              'title、meta description、robots、viewport、lang'
            ],
            [
              '<a href="/articles/seo-open-graph">2. 社群分享卡片</a>',
              '分享到社群時好不好看',
              'Open Graph、X Card、og:image 的尺寸與絕對網址'
            ],
            [
              '<a href="/articles/seo-canonical">3. 網址與索引控制</a>',
              '哪個網址才是正本',
              'canonical、301 轉址、noindex、404 狀態碼'
            ],
            [
              '<a href="/articles/seo-robots-sitemap">4. robots.txt、sitemap 與 Search Console</a>',
              '爬蟲能去哪、該去哪',
              'robots.txt、sitemap.xml、提交與監控索引狀態'
            ],
            [
              '<a href="/articles/seo-json-ld">5. 結構化資料</a>',
              '讓搜尋引擎確定內容是什麼',
              'JSON-LD、schema.org 類型、驗證工具'
            ],
            [
              '<a href="/articles/seo-semantic-html">6. 語意化 HTML 與內容結構</a>',
              '頁面的結構與重點',
              '語意標籤、標題層級、alt、可爬取的連結'
            ],
            [
              '<a href="/articles/seo-rendering">7. 渲染方式與 JavaScript SEO</a>',
              '內容是否真的在 HTML 裡',
              'SSR / SSG、routeRules、避免只在用戶端設定 meta'
            ],
            [
              '<a href="/articles/seo-core-web-vitals">8. 網站體驗與 Core Web Vitals</a>',
              '體驗怎麼量化、怎麼量',
              'LCP / INP / CLS 的門檻、實地與實驗室數據'
            ],
            [
              '<a href="/articles/seo-lcp-fcp">9. 優化 LCP、FCP 與 TTFB</a>',
              '內容多快出現',
              '快取、fetchpriority、圖片格式、字型'
            ],
            ['10. 優化 CLS 與 INP（本篇）', '畫面穩不穩、反應快不快', '保留空間、transform 動畫、拆分長任務']
          ]
        }
      },
      {
        id: 'sum-2',
        type: 'paragraph',
        data: { text: '如果只能記住幾件事，以下是新專案上線前最值得逐一確認的清單：' }
      },
      {
        id: 'sum-list',
        type: 'list',
        data: {
          style: 'ordered',
          items: [
            '每一頁都有獨一無二的 <code>title</code> 與 meta description，<code>html</code> 標上正確的 <code>lang</code>。',
            '分享卡片的 <code>og:image</code> 使用絕對網址，並用各平台的除錯工具實際測過。',
            '每一頁都有指向自己正式網址的 canonical，舊網址以 301 轉址，不存在的頁面回傳真正的 404。',
            'robots.txt 沒有誤擋重要頁面，sitemap.xml 已提交到 Search Console。',
            '重要頁面的主要內容與 meta 標籤，在「檢視網頁原始碼」裡就看得到，而不是等 JavaScript 執行後才出現。',
            '標題層級、圖片 alt、連結文字都有意義，連結使用真正的 <code>&lt;a href&gt;</code>。',
            '結構化資料通過 Rich Results Test，且只標記頁面上看得到的內容。',
            '首屏圖片沒有 lazy-load、寫上尺寸，重要的那一張加上 <code>fetchpriority="high"</code>。',
            '動畫只用 <code>transform</code> 與 <code>opacity</code>，點擊後先更新畫面、再做其他事。',
            '上線後用 Search Console 與實地數據持續觀察，而不是只看一次 Lighthouse 分數。'
          ]
        }
      },
      {
        id: 'sum-3',
        type: 'paragraph',
        data: {
          text: '最後想強調的是：這些技術細節的目的，都是讓<b>好的內容</b>被找到、被順利閱讀。搜尋引擎的演算法會一直改變，今天的建議幾年後也可能過時，但「內容對讀者有用、頁面結構清楚、載入快又好操作」這個方向不會變。把 SEO 當成網站品質的一部分，而不是上線前才補的作業，它自然會成為前端工作裡的日常習慣。'
        }
      },
      {
        id: 'end',
        type: 'paragraph',
        data: {
          text: '〈前端 SEO 實戰〉系列到這裡告一段落，謝謝你一路讀到最後。如果是從中間開始讀的，可以回到<a href="/articles/seo-basics">第一篇：搜尋引擎如何運作</a>從頭複習；文中提到的做法，大多也實際用在本站上。'
        }
      }
    ]
  }
}
