import type { Post } from './types'

/**
 * 自訂滑鼠游標系列（3/3）：進階篇。
 * 與螢幕更新率無關的插值、效能（含本站實際踩過的坑）、mix-blend-mode 反色、捲動進度環、常見陷阱與無障礙。
 * 程式碼用樣板字串撰寫；內容刻意不用 JS 的樣板字串（反引號），避免跳脫。
 */

// ── 範例一：反色游標（mix-blend-mode）＋與更新率無關的插值 ──
export const CURSOR_BLEND_HTML = `<div class="cursor"><div class="cursor-shape"></div></div>

<main class="stage">
  <h1 class="headline" data-cursor-grow>DIFFERENCE</h1>
  <p>移到大字和色塊上，顏色會反轉</p>
  <div class="blocks">
    <span data-cursor-grow></span>
    <span data-cursor-grow></span>
    <span data-cursor-grow></span>
  </div>
</main>`

export const CURSOR_BLEND_CSS = `body {
  margin: 0;
  background: #0b0b0b; /* 反色需要有底色可以「相減」 */
  color: #ffffff;
  font-family: system-ui, sans-serif;
}

.stage {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
}

.headline {
  margin: 0;
  font-size: 56px;
  letter-spacing: 0.04em;
}

.stage p {
  margin: 0;
  opacity: 0.6;
}

.blocks {
  display: flex;
  gap: 12px;
  margin-top: 12px;
}

.blocks span {
  width: 64px;
  height: 64px;
}

.blocks span:nth-child(1) {
  background: #ffffff;
}

.blocks span:nth-child(2) {
  background: #e24b4a;
}

.blocks span:nth-child(3) {
  background: #378add;
}

@media (hover: hover) and (pointer: fine) {
  body {
    cursor: none;
  }
}

.cursor {
  position: fixed;
  top: 0;
  left: 0;
  z-index: 9999;
  pointer-events: none;
  mix-blend-mode: difference; /* 和底下的畫面做「差值」混合 */
  opacity: 0;
  transition: opacity 0.3s;
}

body.cursor-visible .cursor {
  opacity: 1;
}

.cursor-shape {
  position: absolute;
  left: -20px;
  top: -20px;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: #ffffff;
  transition: transform 0.4s cubic-bezier(0.22, 1, 0.36, 1);
}

body.is-grow .cursor-shape {
  transform: scale(2.6);
}

@media (hover: none), (pointer: coarse) {
  .cursor {
    display: none;
  }
}`

export const CURSOR_BLEND_JS = `const cursor = document.querySelector('.cursor')

const mouse = { x: innerWidth / 2, y: innerHeight / 2 }
const pos = { x: mouse.x, y: mouse.y }
const EASE = 0.15 // 以 60fps 為基準的比例
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches

window.addEventListener('pointermove', function (e) {
  if (e.pointerType !== 'mouse') return
  mouse.x = e.clientX
  mouse.y = e.clientY
  document.body.classList.add('cursor-visible')
})

document.documentElement.addEventListener('pointerleave', function () {
  document.body.classList.remove('cursor-visible')
})

document.addEventListener('pointerover', function (e) {
  document.body.classList.toggle('is-grow', !!e.target.closest('[data-cursor-grow]'))
})

let last = performance.now()

function render(now) {
  const dt = Math.min(now - last, 100) // 分頁切回來時，避免一次跳太遠
  last = now

  // 依經過的時間換算這一格的比例：不論螢幕更新率，每秒追上的距離都一樣
  const t = reduceMotion ? 1 : 1 - Math.pow(1 - EASE, dt / (1000 / 60))

  pos.x += (mouse.x - pos.x) * t
  pos.y += (mouse.y - pos.y) * t
  cursor.style.transform = 'translate(' + pos.x + 'px, ' + pos.y + 'px)'

  requestAnimationFrame(render)
}

requestAnimationFrame(render)`

// ── 範例二：跟著捲動進度填滿的圓環 ──
export const CURSOR_PROGRESS_HTML = `<div class="cursor">
  <svg class="cursor-ring" viewBox="0 0 48 48">
    <circle class="ring-track" cx="24" cy="24" r="20" />
    <circle class="ring-bar" cx="24" cy="24" r="20" />
  </svg>
  <span class="cursor-percent">0%</span>
</div>

<main>
  <section><h2>01</h2><p>在成果區裡往下捲動</p></section>
  <section><h2>02</h2></section>
  <section><h2>03</h2></section>
  <section><h2>04</h2><p>到底了</p></section>
</main>`

export const CURSOR_PROGRESS_CSS = `body {
  margin: 0;
  background: #0b0b0b;
  color: #ffffff;
  font-family: system-ui, sans-serif;
}

section {
  height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

section h2 {
  margin: 0;
  font-size: 64px;
  opacity: 0.2;
}

section p {
  margin: 8px 0 0;
  opacity: 0.6;
}

@media (hover: hover) and (pointer: fine) {
  body {
    cursor: none;
  }
}

.cursor {
  position: fixed;
  top: 0;
  left: 0;
  z-index: 9999;
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.3s;
}

body.cursor-visible .cursor {
  opacity: 1;
}

.cursor-ring {
  position: absolute;
  left: -24px;
  top: -24px;
  width: 48px;
  height: 48px;
  transform: rotate(-90deg); /* 讓進度從 12 點鐘方向開始 */
}

.ring-track,
.ring-bar {
  fill: none;
  stroke-width: 2;
}

.ring-track {
  stroke: rgba(255, 255, 255, 0.2);
}

.ring-bar {
  stroke: #ffffff;
  stroke-linecap: round;
}

.cursor-percent {
  position: absolute;
  left: 0;
  top: 32px;
  transform: translateX(-50%);
  font-size: 10px;
  letter-spacing: 0.08em;
  font-variant-numeric: tabular-nums; /* 數字等寬，跳動時寬度不變 */
  opacity: 0.7;
}

@media (hover: none), (pointer: coarse) {
  .cursor {
    display: none;
  }
}`

export const CURSOR_PROGRESS_JS = `const cursor = document.querySelector('.cursor')
const bar = document.querySelector('.ring-bar')
const percent = document.querySelector('.cursor-percent')

const LENGTH = 2 * Math.PI * 20 // 圓周長（r = 20）
bar.style.strokeDasharray = LENGTH
bar.style.strokeDashoffset = LENGTH

const mouse = { x: innerWidth / 2, y: innerHeight / 2 }
const pos = { x: mouse.x, y: mouse.y }
const EASE = 0.15

let target = 0 // 實際的捲動進度（0～1）
let progress = 0 // 圓環目前顯示的進度（平滑後）
let lastPercent = -1

window.addEventListener('pointermove', function (e) {
  if (e.pointerType !== 'mouse') return
  mouse.x = e.clientX
  mouse.y = e.clientY
  document.body.classList.add('cursor-visible')
})

document.documentElement.addEventListener('pointerleave', function () {
  document.body.classList.remove('cursor-visible')
})

// 捲動時只記錄進度，畫面更新統一交給 render
function readProgress() {
  const max = document.documentElement.scrollHeight - innerHeight
  target = max > 0 ? scrollY / max : 0
}
window.addEventListener('scroll', readProgress, { passive: true })
readProgress()

let last = performance.now()

function render(now) {
  const dt = Math.min(now - last, 100)
  last = now
  const t = 1 - Math.pow(1 - EASE, dt / (1000 / 60))

  pos.x += (mouse.x - pos.x) * t
  pos.y += (mouse.y - pos.y) * t
  cursor.style.transform = 'translate(' + pos.x + 'px, ' + pos.y + 'px)'

  // 圓環：offset 從整圈長度減到 0，線條就從空的畫到滿
  progress += (target - progress) * t
  bar.style.strokeDashoffset = LENGTH * (1 - progress)

  // 數字有變才改文字，避免每一格都更新 DOM
  const value = Math.round(progress * 100)
  if (value !== lastPercent) {
    percent.textContent = value + '%'
    lastPercent = value
  }

  requestAnimationFrame(render)
}

requestAnimationFrame(render)`

export const customCursorAdvancedPost: Post = {
  id: 'post-0005',
  slug: 'custom-cursor-advanced',
  title: '自訂滑鼠游標進階篇：效能、反色效果、捲動進度環與常見陷阱',
  excerpt:
    '把自訂游標放上正式網站前要處理的事：不同螢幕更新率的手感、效能（含本站實際踩過的卡頓問題）、mix-blend-mode 反色、跟著捲動填滿的進度環，以及 iframe、元素消失等常見陷阱與無障礙。',
  category: 'motion',
  tags: ['JavaScript', 'CSS', 'SVG', 'Performance'],
  author: { name: 'Jhih-Syun Hu' },
  publishedAt: '2026-11-30T16:00:00+08:00',
  status: 'draft', // 暫不發佈：改回 'published' 後，列表、系列導覽與內文連結會自動出現
  level: 4, // 進階
  series: { key: 'custom-cursor', title: '自訂滑鼠游標', part: 3 },
  content: {
    time: 1796025600000,
    version: '2.30.0',
    blocks: [
      {
        id: 'intro-1',
        type: 'paragraph',
        data: {
          text: '前兩篇的游標在範例頁裡運作得很好，但放到真正的網站上，會遇到範例裡沒有的狀況：在高更新率螢幕上手感不同、頁面變得卡頓、滑進 iframe 後游標卡住、元素消失了狀態卻沒更新。這篇整理這些問題的原因與解法，中間穿插兩個常見的視覺效果：<b>反色游標</b>與<b>捲動進度環</b>。'
        }
      },
      {
        id: 'h-dt',
        type: 'header',
        data: { text: '與螢幕更新率無關的插值', level: 2 }
      },
      {
        id: 'dt-1',
        type: 'paragraph',
        data: {
          text: '基礎篇的外圈每一格移動「剩餘距離 × 0.15」。<code>requestAnimationFrame</code> 在 60Hz 螢幕上每秒呼叫 60 次，在 120Hz 的筆電或手機上則是 120 次，同樣的程式在高更新率螢幕上，外圈就追得快了一倍。要讓手感一致，比例必須依照「兩格之間經過了多少時間」來換算：'
        }
      },
      {
        id: 'dt-code',
        type: 'code',
        data: {
          language: 'js',
          filename: 'JS：依經過時間換算插值比例',
          code: `let last = performance.now()

function render(now) {
  const dt = Math.min(now - last, 100) // 兩格之間經過的毫秒數
  last = now

  const t = 1 - Math.pow(1 - EASE, dt / (1000 / 60))
  pos.x += (mouse.x - pos.x) * t
  pos.y += (mouse.y - pos.y) * t

  requestAnimationFrame(render)
}

requestAnimationFrame(render)`
        }
      },
      {
        id: 'dt-list',
        type: 'list',
        data: {
          style: 'ordered',
          items: [
            '<b><code>EASE</code> 的意義改成「以 60fps 為基準」</b>：每過 1/60 秒，追上剩餘距離的 15%，也就是剩下 85%。',
            '<b>經過 <code>dt</code> 毫秒時</b>，相當於經過了 <code>dt / 16.67</code> 個「60fps 的影格」，剩餘的比例就是 <code>0.85</code> 的這麼多次方；用 1 減掉它，就是這一格該追上的比例。60Hz 時算出來剛好是 0.15，120Hz 時每格約 0.078，但每秒追上的距離相同。',
            '<b><code>Math.min(..., 100)</code> 限制最大值</b>：切換分頁時 <code>requestAnimationFrame</code> 會暫停，切回來的第一格 <code>dt</code> 可能好幾秒，限制上限可以避免游標一次跳到底。',
            '<code>requestAnimationFrame</code> 呼叫函式時會傳入目前的時間戳記 <code>now</code>，所以第一次也要用 <code>requestAnimationFrame(render)</code> 啟動，而不是直接 <code>render()</code>（那樣 <code>now</code> 會是 <code>undefined</code>）。'
          ]
        }
      },
      {
        id: 'h-perf',
        type: 'header',
        data: { text: '效能：游標不該拖慢整個頁面', level: 2 }
      },
      {
        id: 'perf-1',
        type: 'paragraph',
        data: {
          text: '游標每秒更新幾十到上百次，而且整個網站的每一頁都有它，任何一點多餘的成本都會被放大。原則只有一句：<b>每一格只改 <code>transform</code> 與 <code>opacity</code>，不讀版面、不重繪大範圍</b>。常見的拖慢原因：'
        }
      },
      {
        id: 'perf-table',
        type: 'table',
        data: {
          withHeadings: true,
          content: [
            ['寫法', '問題', '改成'],
            [
              '在 <code>pointermove</code> 裡呼叫 <code>getBoundingClientRect()</code>',
              '強制瀏覽器立刻重新計算版面',
              '只在需要時（例如 hover 開始時）讀一次並快取'
            ],
            [
              '用 <code>left</code> / <code>top</code> 移動',
              '每次都觸發版面計算',
              '<code>transform: translate()</code>'
            ],
            ['每格都改文字（座標、百分比）', '文字改變會觸發重繪', '數值有變才更新，或限制每格最多一次'],
            [
              '在大範圍元素上用 <code>filter</code>、<code>backdrop-filter</code>、<code>box-shadow</code>',
              '每次移動都要重繪整個範圍',
              '只套用在小元素上'
            ]
          ]
        }
      },
      {
        id: 'perf-story',
        type: 'warning',
        data: {
          tone: 'warning',
          title: '本站實際踩過的坑：一個 filter 讓每一格慢了將近 3 倍',
          message:
            '本站的游標一開始用一個滿版的 <code>position: fixed; inset: 0</code> 容器裝住圓點、外圈與小字，並在容器上加了 <code>filter: drop-shadow()</code> 讓游標在亮色背景上也看得清楚。結果只要滑鼠一動，整個畫面都變得卡卡的。用 DevTools 的 Performance 面板錄下來，每一格要花 19～24ms（60fps 的預算是 16.7ms），沒有游標時只要約 8ms。<br><br>' +
            '原因是 <code>filter</code> 套在滿版容器上，瀏覽器每次都得把「整個視窗大小」的圖層重新計算陰影，即使實際有東西的只是中間一個小圓點。修正方式是把容器改成寬高 0 的定位點，<code>drop-shadow</code> 只套用在圓點與外圈這兩個小元素上，之後每一格回到約 8ms，和沒有游標時一樣。'
        }
      },
      {
        id: 'perf-2',
        type: 'paragraph',
        data: {
          text: '檢查的方法：打開 DevTools，在 Rendering 面板勾選 <b>Paint flashing</b>，移動滑鼠時被重繪的區域會閃綠色。如果整個畫面都在閃，就代表有大範圍重繪；正常情況應該只有游標附近的小範圍，甚至完全不閃。要看具體花了多少時間，就用 Performance 面板錄幾秒鐘的滑鼠移動，觀察每一格的長度。'
        }
      },
      {
        id: 'h-blend',
        type: 'header',
        data: { text: '反色游標：mix-blend-mode', level: 2 }
      },
      {
        id: 'blend-1',
        type: 'paragraph',
        data: {
          text: '常見的「游標經過文字時顏色反轉」效果，只需要一行 CSS：在游標元素加上 <code>mix-blend-mode: difference</code>。先看效果：'
        }
      },
      {
        id: 'blend-pen',
        type: 'codepen',
        data: {
          title: '反色游標：移到大字與色塊上',
          html: CURSOR_BLEND_HTML,
          css: CURSOR_BLEND_CSS,
          js: CURSOR_BLEND_JS,
          height: 340
        }
      },
      {
        id: 'blend-2',
        type: 'paragraph',
        data: {
          text: '<code>difference</code> 會把游標的顏色和底下的顏色<b>逐個色版相減後取絕對值</b>。游標是白色（RGB 255, 255, 255）：在黑底上 |255 − 11| ≈ 244，看起來是白的；在白字上 |255 − 255| = 0，變成黑的；在紅色（226, 75, 74）上則變成（29, 180, 181）的青綠色。所以白色游標經過任何顏色，都會顯示該顏色的「反色」。這個範例的 JS 也順便換成了前面提到的、與更新率無關的插值。'
        }
      },
      {
        id: 'blend-warning',
        type: 'warning',
        data: {
          tone: 'warning',
          title: '反色沒有作用？檢查有沒有被「隔離」',
          message:
            '<code>mix-blend-mode</code> 只會和<b>同一個堆疊環境（stacking context）</b>裡、畫在它下面的內容混合。如果游標的父元素設了 <code>transform</code>、<code>opacity</code> 小於 1、<code>filter</code> 或 <code>isolation: isolate</code>，就會形成一個獨立的群組，游標只能和這個群組裡的東西混合，看起來就像沒有效果。所以游標元素最好直接放在 <code>body</code> 底下。另外 <code>body</code> 要有背景色，否則底下是透明的，沒有顏色可以「相減」。'
        }
      },
      {
        id: 'h-progress',
        type: 'header',
        data: { text: '捲動進度環：SVG stroke-dashoffset', level: 2 }
      },
      {
        id: 'progress-1',
        type: 'paragraph',
        data: {
          text: '在需要捲動瀏覽的區塊（例如本站 Gallery 的首屏），可以把游標換成一個隨捲動進度填滿的圓環，提示使用者「還要再捲多少」。在成果區裡往下捲動看看：'
        }
      },
      {
        id: 'progress-pen',
        type: 'codepen',
        data: {
          title: '捲動進度環：在成果區裡往下捲動',
          html: CURSOR_PROGRESS_HTML,
          css: CURSOR_PROGRESS_CSS,
          js: CURSOR_PROGRESS_JS,
          height: 340
        }
      },
      {
        id: 'progress-2',
        type: 'paragraph',
        data: {
          text: '圓環是 SVG 的 <code>&lt;circle&gt;</code>，畫出「部分圓弧」靠的是兩個描邊屬性：'
        }
      },
      {
        id: 'progress-table',
        type: 'table',
        data: {
          withHeadings: true,
          content: [
            ['屬性', '作用', '這裡的設定'],
            [
              '<code>stroke-dasharray</code>',
              '把線條切成「實線段、空白段」交替的虛線',
              '設成整圈長度：一段實線剛好一整圈，後面接一樣長的空白'
            ],
            ['<code>stroke-dashoffset</code>', '虛線的起點往後推多少', '從整圈長度（全是空白）減到 0（全是實線）']
          ]
        }
      },
      {
        id: 'progress-3',
        type: 'paragraph',
        data: {
          text: '圓周長是 <code>2 × π × r</code>，半徑 20 時約 125.7。<code>dashoffset = 周長 × (1 − 進度)</code>：進度 0 時 offset 是整圈，看到的全是空白段；進度 1 時 offset 是 0，看到的全是實線。SVG 圓形的描邊預設從 3 點鐘方向開始，所以整個 <code>&lt;svg&gt;</code> 旋轉 −90 度，讓進度從 12 點鐘方向開始畫。'
        }
      },
      {
        id: 'progress-4',
        type: 'paragraph',
        data: {
          text: '程式結構和游標位置的寫法一致：<code>scroll</code> 事件只記錄實際進度 <code>target</code>，畫面更新統一在 <code>render</code> 裡做，並用同樣的插值讓圓環平滑地追上進度。下方的百分比只在數字改變時才更新文字，並加上 <code>font-variant-numeric: tabular-nums</code> 讓數字等寬，跳動時寬度不會變。'
        }
      },
      {
        id: 'h-pitfalls',
        type: 'header',
        data: { text: '常見陷阱', level: 2 }
      },
      {
        id: 'pitfall-iframe',
        type: 'paragraph',
        data: {
          text: '<b>1. 滑進 iframe 後游標卡在邊緣</b>：iframe 是另一份文件，滑鼠在裡面移動時，外層頁面完全收不到 <code>pointermove</code>，自訂游標就停在最後一個位置，iframe 裡又顯示原生游標，畫面上同時有兩個游標。本站文章的 CodePen 成果區就是 iframe，實作時遇到了這個問題。解法是偵測滑鼠進入 iframe 時先把自訂游標藏起來，外層再次收到 <code>pointermove</code>（代表已經離開 iframe）時才恢復：'
        }
      },
      {
        id: 'pitfall-iframe-code',
        type: 'code',
        data: {
          language: 'js',
          filename: 'JS：進入 iframe 時隱藏自訂游標',
          code: `let inFrame = false

// 從旁邊的元素離開、目的地是 iframe：快速移入時也偵測得到
document.addEventListener('pointerout', function (e) {
  if (e.relatedTarget && e.relatedTarget.tagName === 'IFRAME') {
    inFrame = true
    document.body.classList.remove('cursor-visible')
  }
})

window.addEventListener('pointermove', function (e) {
  if (inFrame && e.target.tagName !== 'IFRAME') inFrame = false
  // ……原本更新位置的程式
})`
        }
      },
      {
        id: 'pitfall-iframe-2',
        type: 'paragraph',
        data: {
          text: '如果游標有「定時重新檢查滑鼠底下元素」的機制（見下一點），在 iframe 裡時也要跳過，因為那時的座標停在 iframe 邊緣，用它判斷會把游標狀態改錯，本站一開始就是因此讓圓圈重新出現並卡住。'
        }
      },
      {
        id: 'pitfall-recheck',
        type: 'paragraph',
        data: {
          text: '<b>2. 滑鼠沒動，底下的元素卻變了</b>：<code>pointerover</code> 只在「滑鼠移進新元素」時觸發。如果滑鼠停在按鈕上，按鈕被點擊後消失（例如關閉對話框），或頁面在滑鼠不動時捲動、換頁，游標可能還停在 hover 狀態。可以在這些時機，用 <code>document.elementFromPoint()</code> 取得目前座標底下的元素，重新判斷一次狀態：'
        }
      },
      {
        id: 'pitfall-recheck-code',
        type: 'code',
        data: {
          language: 'js',
          filename: 'JS：依目前座標重新判斷狀態',
          code: `function recheck() {
  if (inFrame) return // 在 iframe 裡時座標不可靠
  const el = document.elementFromPoint(mouse.x, mouse.y)
  if (el) updateState(el) // 互動狀態篇的 updateState
}

window.addEventListener('scroll', recheck, { passive: true })
// 單頁應用換頁後、關閉對話框後，也可以呼叫一次 recheck()`
        }
      },
      {
        id: 'pitfall-transform',
        type: 'paragraph',
        data: {
          text: '<b>3. 游標位置整個偏掉</b>：<code>position: fixed</code> 原本是相對視窗定位，但只要祖先元素有 <code>transform</code>、<code>filter</code> 或 <code>perspective</code>，就會改成相對那個祖先定位。用框架開發時，游標元件常被放進有動畫的版面容器裡，位置就偏了。把游標元素放到 <code>body</code> 的最外層（Vue 可以用 <code>&lt;Teleport to="body"&gt;</code>、React 可以用 Portal）就能避開。'
        }
      },
      {
        id: 'h-a11y',
        type: 'header',
        data: { text: '無障礙與使用者偏好', level: 2 }
      },
      {
        id: 'a11y-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b>尊重「減少動態效果」</b>：使用者在系統開啟這個設定時，把插值比例設成 1（游標直接跟著滑鼠、不拖曳），並關掉波紋等裝飾動畫。範例一的 <code>reduceMotion</code> 就是這個用途。',
            '<b>保留鍵盤的焦點樣式</b>：用鍵盤操作的人不會看到滑鼠游標，他們靠 <code>:focus-visible</code> 的外框知道目前在哪個元素上。做了自訂游標後，不要順手把 <code>outline</code> 拿掉。',
            '<b>游標上的文字只能是輔助</b>：「Open」「Play」這類標籤只有滑鼠使用者看得到，按鈕本身仍要有清楚的文字或 <code>aria-label</code>。自訂游標元素本身則加上 <code>aria-hidden="true"</code>，避免螢幕閱讀器讀到它。',
            '<b>只在有滑鼠的裝置隱藏原生游標</b>：沿用基礎篇的 <code>(hover: hover) and (pointer: fine)</code> 判斷，觸控裝置完全不顯示自訂游標。'
          ]
        }
      },
      {
        id: 'h-summary',
        type: 'header',
        data: { text: '總結', level: 2 }
      },
      {
        id: 'summary-1',
        type: 'paragraph',
        data: {
          text: '三篇走下來，自訂游標的核心其實不多：<b>藏起原生游標、用 transform 跟隨座標、用插值做出延遲；位置與外觀分兩層，狀態交給 class 與 CSS</b>。真正花時間的是這篇提到的細節：效能、iframe、元素消失與無障礙。這些在範例頁裡看不出來，卻決定了游標放到正式網站上是加分還是扣分。'
        }
      },
      {
        id: 'summary-quote',
        type: 'quote',
        data: {
          text: '好的自訂游標，使用者不會特別注意到它，只會覺得這個網站「很順」。',
          caption: '寫在最後'
        }
      }
    ]
  }
}
