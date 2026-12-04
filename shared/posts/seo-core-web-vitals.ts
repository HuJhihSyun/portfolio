import type { Post } from './types'

/**
 * 前端 SEO 實戰系列（8/10）：網站體驗與 Core Web Vitals。
 * 讀者：會寫 HTML / CSS / JS / Vue 的前端工程師，聽過 Lighthouse 分數，但不清楚 Google 實際怎麼看「網站體驗」。
 * 重點：Google 的網頁體驗包含哪些面向、LCP / INP / CLS 的定義與門檻（INP 於 2024 年 3 月取代 FID）、
 * 輔助指標 FCP / TTFB、第 75 百分位、實驗室數據與實地數據（CrUX）的差別、各種量測工具的定位，
 * 以及 Core Web Vitals 對排名的實際影響（以 Google Search Central 的說法為準，不誇大）。
 * 本篇建立觀念與量測方式，實際優化分成下兩篇：LCP / FCP / TTFB（seo-lcp-fcp）、CLS / INP（seo-cls-inp）。
 */

export const VITALS_PLUGIN = `import { onCLS, onFCP, onINP, onLCP, onTTFB, type Metric } from 'web-vitals'

export default defineNuxtPlugin(() => {
  // 只在正式建置蒐集，本機開發的數據不準（未壓縮、有 HMR），也不該混進報表
  if (import.meta.dev) return

  const send = (metric: Metric) => {
    const body = JSON.stringify({
      name: metric.name, // 'LCP' | 'INP' | 'CLS' | 'FCP' | 'TTFB'
      value: metric.value, // 毫秒；CLS 沒有單位
      rating: metric.rating, // 'good' | 'needs-improvement' | 'poor'
      id: metric.id, // 同一次頁面載入的識別碼，同一指標可能回報多次，用來去重
      page: location.pathname,
      navigationType: metric.navigationType // navigate / reload / back-forward 等
    })
    // sendBeacon 在分頁關閉、切到背景時也送得出去；不支援或排入失敗時改用 fetch + keepalive
    if (!navigator.sendBeacon?.('/api/vitals', body)) {
      fetch('/api/vitals', { method: 'POST', body, keepalive: true })
    }
  }

  onLCP(send)
  onINP(send)
  onCLS(send)
  onFCP(send)
  onTTFB(send)
})`

export const VITALS_API = `// sendBeacon 送出的字串是 text/plain，所以讀原始內容再自己解析
export default defineEventHandler(async (event) => {
  const raw = await readRawBody(event)
  setResponseStatus(event, 204)
  if (!raw) return null

  try {
    const metric = JSON.parse(raw)
    // 實務上寫進資料庫或轉送到分析服務，這裡先印在伺服器紀錄
    console.info('[web-vitals]', metric.page, metric.name, metric.value, metric.rating)
  } catch {
    // 格式不對就忽略，這支 API 不需要回應錯誤給瀏覽器
  }
  return null
})`

export const SPEED_INSIGHTS_CONFIG = `export default defineNuxtConfig({
  // 本站的設定：安裝 @vercel/speed-insights 後加進 modules，
  // 再到 Vercel 專案後台啟用 Speed Insights，部署後就會開始蒐集真實訪客的數據
  modules: ['@vercel/analytics', '@vercel/speed-insights']
})`

export const seoCoreWebVitalsPost: Post = {
  id: 'post-0019',
  slug: 'seo-core-web-vitals',
  title: '網站體驗與 Core Web Vitals：LCP、INP、CLS 怎麼量、怎麼看',
  excerpt:
    'Lighthouse 跑出 98 分，Search Console 卻說網址「需要改善」？從 Google 的網頁體驗談起，說明 LCP、INP、CLS 的定義與門檻、第 75 百分位、實驗室與實地數據的差別，以及各種量測工具該怎麼搭配使用。',
  category: 'frontend',
  tags: ['SEO', 'Core Web Vitals', 'Performance', 'Lighthouse', 'Nuxt'],
  author: { name: 'Jhih-Syun Hu' },
  publishedAt: '2026-12-04T10:00:00+08:00',
  status: 'draft',
  level: 2, // 初階：知道怎麼打開 DevTools、跑過 Lighthouse 即可
  series: { key: 'seo', title: '前端 SEO 實戰', part: 8 },
  content: {
    time: 1796349600000,
    version: '2.30.0',
    blocks: [
      {
        id: 'intro-1',
        type: 'paragraph',
        data: {
          text: '前面幾篇處理的都是「讓搜尋引擎看懂頁面」：head 標籤、網址與索引、結構化資料、語意化 HTML，上一篇<a href="/articles/seo-rendering">渲染方式</a>則確保內容真的出現在 HTML 裡。這些做好之後，Google 還會在意另一件事：<b>使用者實際打開這個頁面時，體驗好不好</b>。圖片要等很久才出來、按鈕按下去半天沒反應、正要點連結時版面突然往下跳，這些都會讓人想按上一頁。'
        }
      },
      {
        id: 'intro-2',
        type: 'paragraph',
        data: {
          text: 'Google 用 <b>Core Web Vitals</b> 這組指標把「體驗」量化。許多前端工程師對它的印象停留在 Lighthouse 的分數，結果常發生「本機跑 98 分，Search Console 卻標示需要改善」的困惑。本篇先把觀念講清楚：Google 的網頁體驗包含哪些面向、三項指標各自量什麼、門檻怎麼判定、數據從哪裡來，以及它對排名的影響到底有多大。實際的優化手法留到下兩篇。'
        }
      },
      {
        id: 'h-page-experience',
        type: 'header',
        data: { text: 'Google 的「網頁體驗」包含什麼', level: 2 }
      },
      {
        id: 'pe-1',
        type: 'paragraph',
        data: {
          text: 'Google 在 Search Central 的說明中，把網頁體驗（page experience）描述為一組面向，而不是單一分數。官方的說法是：沒有單一的「網頁體驗訊號」，核心排名系統會參考多種訊號，傾向獎勵提供良好體驗的內容。官方列出的自我檢查問題大致如下：'
        }
      },
      {
        id: 'pe-table',
        type: 'table',
        data: {
          withHeadings: true,
          content: [
            ['面向', '要確認的事', '前端可以做什麼'],
            ['Core Web Vitals', '頁面的 LCP、INP、CLS 是否良好', '本篇與下兩篇的主題'],
            ['HTTPS', '頁面是否以安全連線提供', '全站 HTTPS，HTTP 以 301 轉到 HTTPS；Vercel、Netlify 等平台預設處理'],
            ['行動裝置', '內容在手機上是否正常顯示', '設定 viewport、RWD、字級與點擊範圍足夠，避免橫向捲動'],
            ['廣告', '廣告是否過度干擾或分散對主要內容的注意', '控制廣告數量與位置，預留廣告版位避免版面跳動'],
            ['干擾式插頁', '是否避免一進站就遮住內容的彈出視窗', '改用不遮住主要內容的橫幅，或等使用者有互動後再出現'],
            ['主要內容', '訪客能否輕易分辨主要內容與其他內容', '用語意化 HTML 與清楚的版面層級突顯主要內容']
          ]
        }
      },
      {
        id: 'pe-2',
        type: 'paragraph',
        data: {
          text: '其中只有 Core Web Vitals 被 Google 明確說是「排名系統會使用」的項目，其餘面向官方定位為讓網站更好用、和排名系統想獎勵的方向一致。HTTPS 早在 2014 年就被宣布為輕量的排名訊號，現在幾乎所有網站都已具備，很難再拉開差距。'
        }
      },
      {
        id: 'pe-interstitial',
        type: 'warning',
        data: {
          tone: 'note',
          title: '哪些彈出視窗算「干擾式插頁」？',
          message:
            '典型例子是從搜尋結果點進來，內容馬上被全螢幕的訂閱或下載 App 視窗蓋住，必須先關掉才能閱讀。依法律義務出現的對話框（Cookie 同意、年齡驗證）、付費內容的登入牆、只占合理畫面空間的橫幅，一般不在此列。行銷需求真的要彈窗時，可以改成捲動到文章後段、或停留一段時間才出現。'
        }
      },
      {
        id: 'pe-mobile',
        type: 'warning',
        data: {
          tone: 'tip',
          title: '行動裝置相容性測試已經停用',
          message:
            'Google 在 2023 年 12 月停用了「行動裝置相容性測試」工具與 Search Console 的「行動裝置可用性」報表。現在要檢查手機版，直接用 Chrome DevTools 的裝置模擬、Lighthouse，或真的拿手機打開最準。Google 早已全面採用行動版內容建立索引，手機版有缺漏的內容，等於搜尋引擎看不到。'
        }
      },
      {
        id: 'h-cwv',
        type: 'header',
        data: { text: 'Core Web Vitals 三項指標', level: 2 }
      },
      {
        id: 'cwv-1',
        type: 'paragraph',
        data: {
          text: 'Core Web Vitals 是 Google 從眾多效能指標中挑出的三項，分別對應使用者最有感的三件事：<b>內容多快出現</b>、<b>操作多快有反應</b>、<b>畫面穩不穩</b>。'
        }
      },
      {
        id: 'cwv-table',
        type: 'table',
        data: {
          withHeadings: true,
          content: [
            ['指標', '衡量什麼', '良好', '需要改善', '不佳'],
            [
              '<b>LCP</b>（Largest Contentful Paint）',
              '載入：視窗內最大的圖片或文字區塊繪製完成的時間',
              '≤ 2.5 秒',
              '2.5～4 秒',
              '&gt; 4 秒'
            ],
            [
              '<b>INP</b>（Interaction to Next Paint）',
              '互動：點擊、觸控、按鍵後到畫面更新的延遲',
              '≤ 200 毫秒',
              '200～500 毫秒',
              '&gt; 500 毫秒'
            ],
            [
              '<b>CLS</b>（Cumulative Layout Shift）',
              '視覺穩定：非預期的版面位移累積分數',
              '≤ 0.1',
              '0.1～0.25',
              '&gt; 0.25'
            ]
          ]
        }
      },
      {
        id: 'cwv-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b>LCP</b>：不是「整頁載完」，而是「使用者覺得主要內容出來了」的時間點。瀏覽器會在載入過程中持續找出視窗內面積最大的元素，通常是首屏的主視覺圖、文章標題或第一段文字。使用者一旦點擊、捲動或按鍵，瀏覽器就停止更新 LCP。',
            '<b>INP</b>：觀察使用者在整個造訪期間的所有點擊、觸控與按鍵，取延遲最長的那一次作為代表（互動非常多時會排除少數極端值）。只有滑鼠移過（hover）、捲動、縮放不算互動；如果使用者完全沒有互動，就沒有 INP。',
            '<b>CLS</b>：元素在畫面上「沒預期地」移動位置就算版面位移，分數由移動的面積與距離計算。使用者點擊後 500 毫秒內發生的位移視為預期中的變化，不列入計算；用 <code>transform</code> 做的動畫也不算。'
          ]
        }
      },
      {
        id: 'cwv-fid',
        type: 'warning',
        data: {
          tone: 'note',
          title: 'FID 已經被 INP 取代',
          message:
            '2024 年 3 月 12 日起，INP 正式取代 FID（First Input Delay）成為 Core Web Vitals。FID 只量「第一次互動」的「輸入延遲」，也就是事件處理函式開始執行前等了多久，不含處理本身與畫面更新的時間，大多數網站都能輕鬆過關，反映不出真實的卡頓。INP 改為觀察整個造訪期間的每次互動，並計算到下一個畫面繪製為止，標準嚴格得多。看到教學還在講 FID，代表內容已經過時了。'
        }
      },
      {
        id: 'h-supporting',
        type: 'header',
        data: { text: '輔助指標：FCP 與 TTFB', level: 2 }
      },
      {
        id: 'sup-1',
        type: 'paragraph',
        data: {
          text: '除了三項核心指標，還有兩個常一起出現的輔助指標。它們不直接列入 Core Web Vitals 的評估，但能幫忙找出 LCP 慢在哪裡，PageSpeed Insights 與 Search Console 以外的工具也都會顯示：'
        }
      },
      {
        id: 'sup-table',
        type: 'table',
        data: {
          withHeadings: true,
          content: [
            ['指標', '衡量什麼', '良好', '需要改善', '不佳'],
            [
              '<b>FCP</b>（First Contentful Paint）',
              '畫面上第一次出現任何內容（文字、圖片、非白色的 canvas 等）',
              '≤ 1.8 秒',
              '1.8～3 秒',
              '&gt; 3 秒'
            ],
            [
              '<b>TTFB</b>（Time to First Byte）',
              '從開始導覽到收到 HTML 第一個位元組（含轉址、DNS、連線、伺服器處理）',
              '≤ 0.8 秒',
              '0.8～1.8 秒',
              '&gt; 1.8 秒'
            ]
          ]
        }
      },
      {
        id: 'sup-2',
        type: 'paragraph',
        data: {
          text: '三者的關係可以這樣理解：<b>TTFB → FCP → LCP</b> 是一條時間軸。TTFB 是伺服器多快開始回應；FCP 是瀏覽器多快畫出第一個東西，讓使用者知道頁面有在動；LCP 是主要內容多快完整出現。TTFB 慢，後面兩個一定跟著慢；TTFB 很快但 LCP 很慢，問題就出在前端的資源載入與轉譯。下一篇會用 LCP 的子階段把這條時間軸拆開來看。'
        }
      },
      {
        id: 'sup-tbt',
        type: 'warning',
        data: {
          tone: 'tip',
          title: 'Lighthouse 裡的 TBT 是什麼？',
          message:
            'INP 必須有真人互動才量得到，Lighthouse 預設的載入測試沒有人去點，所以改用 <b>TBT（Total Blocking Time）</b>作為替代：統計載入期間每個長任務超過 50 毫秒的部分加總。TBT 高，代表主執行緒忙碌，使用者此時互動很可能卡住。它只是實驗室裡的參考，不能直接換算成 INP。'
        }
      },
      {
        id: 'h-p75',
        type: 'header',
        data: { text: '為什麼是「第 75 百分位」', level: 2 }
      },
      {
        id: 'p75-1',
        type: 'paragraph',
        data: {
          text: '同一個頁面，用 iPhone 在家裡的 Wi-Fi 打開，和用幾年前的中階 Android 手機在捷運上打開，LCP 可能差了好幾倍。所以 Core Web Vitals 的門檻不是看某一次的數字，而是把所有真實造訪的數值排序，取<b>第 75 百分位（P75）</b>：也就是 75% 的造訪都達到這個水準或更好。'
        }
      },
      {
        id: 'p75-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b>為什麼不用平均值</b>：平均值會被少數極慢或極快的造訪拉偏，也看不出「有一群人體驗很差」。',
            '<b>為什麼不用中位數</b>：P50 只照顧到一半的使用者；P75 要求大多數人都有好的體驗，又不至於被最差的網路環境綁架。',
            '<b>手機與桌機分開算</b>：Search Console 與 PageSpeed Insights 都分成行動裝置與電腦兩組，手機通常比較差，也是 Google 以行動版為主建立索引的那一組。',
            '<b>三項都要良好才算通過</b>：LCP、INP、CLS 的 P75 都落在「良好」，這個網址（或網址群組）才算通過 Core Web Vitals 評估；任何一項需要改善，整體就是需要改善。'
          ]
        }
      },
      {
        id: 'p75-example',
        type: 'paragraph',
        data: {
          text: '舉例來說，某頁的 LCP 中位數是 1.9 秒，看起來很好，但 P75 是 2.8 秒，就會被判定為「需要改善」。這通常代表有相當比例的使用者網路或裝置較慢，而頁面對他們不夠友善，例如首屏圖太大、或主要內容要等 JavaScript 執行完才出現。'
        }
      },
      {
        id: 'h-lab-field',
        type: 'header',
        data: { text: '實驗室數據 vs 實地數據', level: 2 }
      },
      {
        id: 'lf-1',
        type: 'paragraph',
        data: {
          text: '「Lighthouse 很高分，Search Console 卻說不及格」的原因，幾乎都是把兩種性質不同的數據混在一起看了：'
        }
      },
      {
        id: 'lf-table',
        type: 'table',
        data: {
          withHeadings: true,
          content: [
            ['', '實驗室數據（Lab data）', '實地數據（Field data）'],
            ['來源', '在固定環境模擬載入一次（Lighthouse）', '真實使用者的瀏覽器回報（CrUX、自己蒐集的 RUM）'],
            ['環境', '指定的裝置效能與網路速度，可重現', '各種裝置、網路、地區、快取狀態，每次不同'],
            ['INP', '量不到（沒有真人互動），以 TBT 替代', '量得到，是 INP 唯一可靠的來源'],
            ['時效', '改完立刻重跑就看得到', 'CrUX 為過去 28 天的滾動資料，修正後要等數週才反映'],
            ['用途', '開發時除錯、比較改版前後、找出具體問題', '判斷使用者實際體驗，Google 評估所用的就是這一種']
          ]
        }
      },
      {
        id: 'lf-2',
        type: 'paragraph',
        data: {
          text: '<b>CrUX（Chrome User Experience Report）</b>是 Google 從選擇分享使用統計資料的 Chrome 使用者身上蒐集的公開資料集，Search Console 的 Core Web Vitals 報表與 PageSpeed Insights 上半部的實地數據都來自這裡。它有幾個特性要知道：'
        }
      },
      {
        id: 'lf-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b>只有 Chrome</b>：Safari、Firefox 與 iOS 上的所有瀏覽器（包含 iOS 版 Chrome，底層是 WebKit）都不在 CrUX 裡。',
            '<b>要有足夠流量</b>：造訪量太少的網址不會有單頁數據，PageSpeed Insights 會改顯示整個來源（origin）的彙總；流量很小的新網站，可能連來源層級都沒有資料。',
            '<b>28 天滾動視窗</b>：今天修好的問題，要過幾週 P75 才會慢慢改善。Search Console 的「驗證修正」也是啟動一段約 28 天的觀察期。',
            '<b>Search Console 以網址群組呈現</b>：版型相似的頁面（例如所有文章頁）會被歸成一組，所以修一個共用元件，常常一次改善整組網址。'
          ]
        }
      },
      {
        id: 'lf-safari',
        type: 'warning',
        data: {
          tone: 'note',
          title: 'Safari 也能量 LCP 與 INP 了',
          message:
            'Safari 26.2（2025 年 12 月）加入了 Largest Contentful Paint 與 Event Timing API，LCP 與 INP 因此成為三大瀏覽器都支援的 Baseline 功能，自己蒐集的實地數據終於能涵蓋 iPhone 使用者。不過這不會改變 CrUX：Google 的評估資料仍然只來自 Chrome。各瀏覽器量測時間點的定義略有差異，跨瀏覽器比較數值時要保留一點誤差空間。'
        }
      },
      {
        id: 'h-tools',
        type: 'header',
        data: { text: '量測工具怎麼選', level: 2 }
      },
      {
        id: 'tools-1',
        type: 'paragraph',
        data: { text: '工具很多，但各自的定位很清楚，依照「要回答什麼問題」挑選即可：' }
      },
      {
        id: 'tools-table',
        type: 'table',
        data: {
          withHeadings: true,
          content: [
            ['工具', '數據類型', '適合回答的問題'],
            [
              'Search Console：Core Web Vitals 報表',
              '實地（CrUX）',
              '整個網站有哪些網址群組不及格？Google 實際看到的狀況如何？'
            ],
            [
              'PageSpeed Insights',
              '實地（CrUX）＋實驗室（Lighthouse）',
              '這個網址的真實 P75 是多少？實驗室裡有哪些具體建議？'
            ],
            ['Lighthouse（DevTools、CLI）', '實驗室', '改版前後差多少？有哪些可以立刻修的問題？'],
            [
              'Chrome DevTools：Performance 面板',
              '本機實測（可對照 CrUX）',
              'LCP 元素是哪一個？哪個長任務讓點擊卡住？哪個元素造成位移？'
            ],
            ['web-vitals 函式庫', '實地（自己蒐集）', '各頁面、各裝置、各瀏覽器的真實數據？哪個元素是問題來源？'],
            ['Vercel Speed Insights', '實地（平台蒐集）', '部署在 Vercel 的網站，各路由的真實數據與趨勢如何？']
          ]
        }
      },
      {
        id: 'h-tools-psi',
        type: 'header',
        data: { text: 'PageSpeed Insights：上下兩半要分開看', level: 3 }
      },
      {
        id: 'tools-psi',
        type: 'paragraph',
        data: {
          text: '輸入網址後，上半部「探索實際使用者的體驗」是 CrUX 的實地數據，會直接顯示是否通過 Core Web Vitals 評估；下半部「診斷效能問題」是當下用 Lighthouse 跑一次的實驗室結果，模擬中階手機與較慢的行動網路，所以分數通常比你在桌機 DevTools 跑出來的低。<b>Google 評估用的是上半部</b>，下半部的分數與建議是用來找問題的。'
        }
      },
      {
        id: 'h-tools-devtools',
        type: 'header',
        data: { text: 'Chrome DevTools Performance 面板：找出問題元素', level: 3 }
      },
      {
        id: 'tools-devtools',
        type: 'paragraph',
        data: {
          text: '新版 Chrome 打開 Performance 面板，不用錄製就會即時顯示本機的 LCP、CLS、INP（live metrics），還能對照這個網址在 CrUX 的實地數據；點擊數值可以直接定位到對應的元素。開始錄製並重新整理後，右側的 Insights 會把 LCP 拆成子階段、列出造成版面位移的元素與互動中的長任務。搭配上方的 CPU 與網路節流（例如 CPU 降速 4 倍），比較接近一般手機的情況。'
        }
      },
      {
        id: 'tools-lighthouse',
        type: 'warning',
        data: {
          tone: 'tip',
          title: '讓 Lighthouse 分數穩定一點',
          message:
            '在無痕視窗執行，避免擴充功能干擾；同一個網址連跑幾次看中位數，單次結果誤差可能不小；量正式環境或 <code>nuxt build</code> 後的預覽，而不是 <code>nuxt dev</code>，開發模式沒有壓縮與程式碼分割，數字沒有參考價值。Lighthouse 也提供「時間範圍（Timespan）」模式，可以在你實際操作頁面的期間量測 INP 等互動指標。'
        }
      },
      {
        id: 'h-rum',
        type: 'header',
        data: { text: '自己蒐集實地數據：web-vitals 與 Speed Insights', level: 2 }
      },
      {
        id: 'rum-1',
        type: 'paragraph',
        data: {
          text: 'CrUX 有流量門檻、只有 Chrome、又是 28 天彙總，想知道「昨天上線的改版有沒有效」或「哪一頁的 INP 最差」時就不夠用了。這時要自己做 <b>RUM（Real User Monitoring，真實使用者監測）</b>。Google 官方維護的 <code>web-vitals</code> 函式庫把各指標的計算細節（例如頁面切到背景、從 bfcache 還原時怎麼處理）都封裝好了，在 Nuxt 裡寫成一個只在用戶端執行的 plugin 即可：'
        }
      },
      {
        id: 'rum-plugin',
        type: 'code',
        data: { language: 'ts', filename: 'app/plugins/web-vitals.client.ts', code: VITALS_PLUGIN }
      },
      {
        id: 'rum-api',
        type: 'code',
        data: { language: 'ts', filename: 'server/api/vitals.post.ts', code: VITALS_API }
      },
      {
        id: 'rum-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b>檔名加 <code>.client</code></b>：這些指標只存在於瀏覽器，伺服器端渲染時不該執行。',
            '<b>每個 <code>on*</code> 函式不一定只回呼一次</b>：LCP 在使用者互動或頁面切到背景時才確定；CLS 與 INP 會在頁面隱藏時回報當下的值，之後若數值變差可能再回報一次。所以要帶上 <code>id</code>，彙整時同一個 <code>id</code> 取最後一筆。',
            '<b>用 <code>sendBeacon</code></b>：很多指標是在使用者離開頁面時才送出，一般的 <code>fetch</code> 可能被瀏覽器中斷，<code>sendBeacon</code> 會在背景確實送出。',
            '<b>需要找原因時改用 attribution 版本</b>：從 <code>web-vitals/attribution</code> 匯入，回報內容會多出 <code>attribution</code> 欄位，例如 LCP 的元素與四個子階段時間、INP 的互動目標與三段延遲。下兩篇會用到。'
          ]
        }
      },
      {
        id: 'rum-ga',
        type: 'warning',
        data: {
          tone: 'tip',
          title: '已經有 GA4 的話',
          message:
            '不想自己寫 API 與資料庫，可以把 <code>send</code> 改成送 GA4 自訂事件（例如事件名稱用指標名稱、<code>value</code> 放數值），再到 GA4 或 BigQuery 計算 P75。注意 CLS 是小數，部分工具只接受整數，常見做法是乘以 1000 再送出。'
        }
      },
      {
        id: 'rum-vercel',
        type: 'paragraph',
        data: {
          text: '部署在 Vercel 的話，更省事的選擇是 <b>Vercel Speed Insights</b>。本站就是這樣做的：安裝套件、加進 <code>modules</code>，再到專案後台啟用即可。它同樣以真實訪客的瀏覽器蒐集 LCP、INP、CLS、FCP、TTFB，可以依路由、裝置類型篩選，並切換 P75、P90 等百分位，觀察數據隨時間的趨勢。'
        }
      },
      {
        id: 'rum-vercel-code',
        type: 'code',
        data: { language: 'ts', filename: 'nuxt.config.ts', code: SPEED_INSIGHTS_CONFIG }
      },
      {
        id: 'h-ranking',
        type: 'header',
        data: { text: 'Core Web Vitals 對排名的影響有多大', level: 2 }
      },
      {
        id: 'rank-1',
        type: 'paragraph',
        data: {
          text: '這是最容易被誇大的部分。有些文章把 Core Web Vitals 講成「分數不夠就上不了第一頁」，也有人說「完全沒影響」。以 Google 官方文件的說法整理，比較持平的理解是：'
        }
      },
      {
        id: 'rank-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b>有影響，但不是主角</b>：Google 明確表示 Core Web Vitals 會被排名系統使用，但同時強調內容的相關性與品質仍然優先。一篇真正回答問題的文章，不會因為 LCP 3 秒就輸給內容空洞但 LCP 1 秒的頁面。',
            '<b>分數好不保證排名</b>：官方文件直接寫明，在 Core Web Vitals 報表或第三方工具拿到好成績，不保證頁面會排在搜尋結果前段。',
            '<b>不必追求滿分</b>：官方也提醒，只為了 SEO 而追求完美分數，可能不是最好的時間分配。從「不佳」改善到「良好」有意義；從良好的 2.2 秒壓到 1.5 秒，對排名的幫助很難期待。',
            '<b>主要以單頁評估</b>：核心排名系統一般以頁面為單位評估，但也有部分網站層級的評估。實務上，共用版型的問題會同時影響大量頁面，值得優先處理。'
          ]
        }
      },
      {
        id: 'rank-2',
        type: 'paragraph',
        data: {
          text: '換個角度看，Core Web Vitals 真正的價值不只在 SEO。載入慢、操作卡、版面亂跳，直接影響的是跳出率、閱讀完成率與轉換。把它當成使用者體驗的健康檢查，而不是搜尋排名的密技，投入的力氣比較不會白費。'
        }
      },
      {
        id: 'h-workflow',
        type: 'header',
        data: { text: '建議的檢查流程', level: 2 }
      },
      {
        id: 'flow-list',
        type: 'list',
        data: {
          style: 'ordered',
          items: [
            '<b>先看實地數據</b>：打開 Search Console 的 Core Web Vitals 報表，或用 PageSpeed Insights 查重要頁面的上半部，確認是否真的有問題、是哪一項指標、手機還是桌機。',
            '<b>找出代表性網址</b>：Search Console 會列出每個網址群組的範例網址，挑流量大的頁面優先。',
            '<b>在實驗室重現</b>：用 DevTools Performance 面板加上 CPU 與網路節流錄製，找出 LCP 元素、造成位移的元素、或卡住互動的長任務。',
            '<b>修正後用實驗室驗證</b>：同樣條件再錄一次、跑幾次 Lighthouse，確認數字確實改善。',
            '<b>上線後看實地數據</b>：用 web-vitals 或 Speed Insights 觀察幾天的 P75，再到 Search Console 按下「驗證修正」，等待 CrUX 反映。'
          ]
        }
      },
      {
        id: 'flow-warning',
        type: 'warning',
        data: {
          tone: 'warning',
          title: '不要只在自己的電腦上看',
          message:
            '前端工程師的電腦通常效能好、網路快、又有快取，是最不具代表性的環境。真正需要照顧的，是用中低階手機、在不穩定網路下打開網站的使用者。量測時開啟節流、清除快取，或乾脆拿一支舊手機實際操作，會看到完全不同的世界。'
        }
      },
      {
        id: 'next',
        type: 'paragraph',
        data: {
          text: '知道怎麼量、怎麼判讀之後，就可以開始動手優化。下一篇<a href="/articles/seo-lcp-fcp">優化 LCP、FCP 與 TTFB</a>會把 LCP 拆成四個子階段，逐一說明圖片、轉譯阻塞資源、網頁字型（包含中文字型的特殊狀況）與伺服器回應時間該怎麼處理，並以本站首頁的主視覺為例。'
        }
      }
    ]
  }
}
