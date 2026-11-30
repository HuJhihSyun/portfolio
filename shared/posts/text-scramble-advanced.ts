import type { Post } from './types'

/**
 * 解碼文字效果系列（2/2）：進階篇。
 * 延續基礎篇：把動畫整理成可重複使用的 scramble(element, newText)，再做 hover 重播、文字輪播、中文、捲動觸發與無障礙；
 * 最後附上 Vue composable 版本（本站實際使用的 app/composables/useTextScramble.ts）。
 * 程式碼用樣板字串撰寫：內容裡的反引號與 ${ 需跳脫（\` 與 \${）。
 */

// 可重複使用的解碼函式（後面幾個範例共用）
const SCRAMBLE_JS = `const chars = '!#$%*+-=?@^_~[]{}/'
const DURATION = 20 // 數字越大，解碼越慢

function randomChar() {
  return chars[Math.floor(Math.random() * chars.length)]
}

// 把 element 的文字用解碼效果換成 newText，播完時會通知（Promise）
function scramble(element, newText) {
  return new Promise(function (resolve) {
    const oldText = element.textContent
    const length = Math.max(oldText.length, newText.length)

    const queue = []
    for (let i = 0; i < length; i++) {
      const start = Math.floor(Math.random() * DURATION)
      const end = start + Math.floor(Math.random() * DURATION)
      queue.push({ from: oldText[i] || '', to: newText[i] || '', start: start, end: end, dud: '' })
    }

    cancelAnimationFrame(element.scrambleId) // 這個元素如果還在播，先停掉
    let frame = 0

    function update() {
      let html = ''
      let done = 0

      for (const item of queue) {
        if (frame < item.start) {
          html += item.from // 還沒輪到：顯示舊的字
        } else if (frame < item.end) {
          // 只有約 3 成的機率換新符號，閃爍不會太快
          if (!item.dud || Math.random() < 0.28) item.dud = randomChar()
          html += '<span class="dud">' + item.dud + '</span>'
        } else {
          html += item.to // 時間到：顯示新的字
          done++
        }
      }

      element.innerHTML = html

      if (done === queue.length) {
        resolve() // 全部完成
        return
      }
      frame++
      element.scrambleId = requestAnimationFrame(update)
    }

    update()
  })
}`

const BASE_CSS = `body {
  margin: 0;
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #0b0b0b;
  color: #ffffff;
  font-family: monospace;
}

.dud {
  opacity: 0.4;
}`

// 範例一：文字輪播
const LOOP_HTML = `<h1 id="title" class="title">Loading...</h1>`
const LOOP_CSS = `${BASE_CSS}

.title {
  margin: 0;
  font-size: 40px;
}`
const LOOP_JS = `${SCRAMBLE_JS}

// ── 文字輪播 ──
const title = document.querySelector('#title')
const phrases = ['Hello, World!', 'Code · Motion · Design', 'Nice to meet you.']

// 等待幾毫秒
function wait(ms) {
  return new Promise(function (resolve) {
    setTimeout(resolve, ms)
  })
}

async function loop() {
  let i = 0
  while (true) {
    await scramble(title, phrases[i]) // 等解碼播完
    await wait(1500) // 停 1.5 秒讓人看清楚
    i = (i + 1) % phrases.length // 換下一句，最後一句之後回到第一句
  }
}

loop()`

// 範例二：選單 hover 重播
const MENU_HTML = `<nav class="menu">
  <a href="#" class="menu-link">Home</a>
  <a href="#" class="menu-link">Articles</a>
  <a href="#" class="menu-link">Gallery</a>
  <a href="#" class="menu-link">Contact</a>
</nav>`
const MENU_CSS = `${BASE_CSS}

.menu {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.menu-link {
  color: #ffffff;
  font-size: 32px;
  font-weight: bold;
  text-decoration: none;
  text-transform: uppercase;
}`
const MENU_JS = `${SCRAMBLE_JS}

// ── 滑鼠移入時重播 ──
const links = document.querySelectorAll('.menu-link')

links.forEach(function (link) {
  const text = link.textContent // 先記住原本的文字
  link.addEventListener('mouseenter', function () {
    scramble(link, text) // 解碼成同一段文字 = 重播一次
  })
})`

export const textScrambleAdvancedPost: Post = {
  id: 'post-0002',
  slug: 'text-scramble-advanced',
  title: '解碼文字效果進階篇：文字輪播、hover 重播與中文不跳動',
  excerpt:
    '延續基礎篇，把解碼動畫整理成可重複使用的函式，做出文字輪播、選單 hover 重播、捲動到畫面才播放，並解決中文跳動與無障礙問題，最後附上 Vue 版本。',
  category: 'motion',
  tags: ['JavaScript', 'Vue 3', 'CodePen', 'Animation'],
  author: { name: 'Jhih-Syun Hu' },
  publishedAt: '2026-11-30T10:00:00+08:00',
  status: 'published',
  level: 'intermediate',
  series: { key: 'text-scramble', title: '解碼文字效果', part: 2 },
  content: {
    time: 1796005200000,
    version: '2.30.0',
    blocks: [
      {
        id: 'intro-1',
        type: 'paragraph',
        data: {
          text: '這篇延續<a href="/articles/text-scramble-basic">基礎篇</a>，會直接用到裡面的兩個觀念：<b>每個字一張時間表（start / end）</b>與<b>用 requestAnimationFrame 逐格更新</b>。還沒看過的話建議先讀基礎篇。'
        }
      },
      {
        id: 'intro-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '把動畫整理成可以重複使用的函式',
            '文字輪播：一句換一句',
            '選單 hover 時重播',
            '中文不跳動',
            '捲動到畫面時才播放',
            '無障礙與「減少動態效果」',
            '加碼：Vue 版本'
          ]
        }
      },
      {
        id: 'h-reuse',
        type: 'header',
        data: { text: '把動畫整理成可重複使用的函式', level: 2 }
      },
      {
        id: 'reuse-1',
        type: 'paragraph',
        data: {
          text: '基礎篇的程式只能用在一個標題上。這次把它改成 <code>scramble(元素, 新文字)</code>：傳入任何元素和想變成的文字，它就會用解碼效果把文字換掉。和基礎篇相比改了三個地方：'
        }
      },
      {
        id: 'reuse-list',
        type: 'list',
        data: {
          style: 'ordered',
          items: [
            '<b>可以從一段文字變成另一段</b>：每個字記下 <code>from</code>（舊的字）和 <code>to</code>（新的字），長度取兩者較長的；新文字比較短時，多出來的字會消失。',
            '<b>閃爍比較自然</b>：基礎篇每一格都換符號，閃得很快；這次每個字記住目前的符號（<code>dud</code>），只有約 3 成的機率換新的。',
            '<b>播完會通知</b>：函式回傳一個 Promise，搭配 <code>await</code> 就能「等它播完再做下一件事」。'
          ]
        }
      },
      {
        id: 'reuse-code',
        type: 'code',
        data: { language: 'js', filename: 'JS 窗格：scramble 函式', code: SCRAMBLE_JS }
      },
      {
        id: 'reuse-tip',
        type: 'warning',
        data: {
          tone: 'tip',
          title: 'element.scrambleId 是什麼？',
          message:
            '同一個元素如果還在播又被呼叫，要先停掉舊的動畫。我們把動畫編號直接存在元素身上（<code>element.scrambleId</code>），每個元素各自記自己的，多個元素同時播也不會互相干擾。'
        }
      },
      {
        id: 'h-loop',
        type: 'header',
        data: { text: '文字輪播：一句換一句', level: 2 }
      },
      {
        id: 'loop-1',
        type: 'paragraph',
        data: {
          text: '因為 <code>scramble()</code> 回傳 Promise，用 <code>async / await</code> 就能直接寫出「播完 → 停 1.5 秒 → 換下一句」的循環，不必自己估算每段動畫要多久；<code>(i + 1) % phrases.length</code> 讓索引在最後一句之後回到第一句。'
        }
      },
      {
        id: 'loop-pen',
        type: 'codepen',
        data: { title: '文字輪播', html: LOOP_HTML, css: LOOP_CSS, js: LOOP_JS, height: 240 }
      },
      {
        id: 'h-hover',
        type: 'header',
        data: { text: '選單 hover 時重播', level: 2 }
      },
      {
        id: 'hover-1',
        type: 'paragraph',
        data: {
          text: '選單或按鈕很適合在滑鼠移上去時重播一次。訣竅是「解碼成同一段文字」：from 與 to 相同，字就會亂碼一下再變回來。原文要在綁定事件前先存起來，因為動畫進行中的 <code>textContent</code> 含有亂碼；而 <code>scrambleId</code> 存在各自的元素上，快速劃過多個項目時也不會互相干擾。'
        }
      },
      {
        id: 'hover-code',
        type: 'code',
        data: {
          language: 'js',
          filename: 'JS 窗格（接在 scramble 函式後面）',
          code: `const links = document.querySelectorAll('.menu-link')

links.forEach(function (link) {
  const text = link.textContent // 先記住原本的文字
  link.addEventListener('mouseenter', function () {
    scramble(link, text) // 解碼成同一段文字 = 重播一次
  })
})`
        }
      },
      {
        id: 'hover-pen',
        type: 'codepen',
        data: { title: '選單 hover 重播：把滑鼠移到選單上', html: MENU_HTML, css: MENU_CSS, js: MENU_JS, height: 300 }
      },
      {
        id: 'h-cjk',
        type: 'header',
        data: { text: '中文不跳動', level: 2 }
      },
      {
        id: 'cjk-1',
        type: 'paragraph',
        data: {
          text: '用中文試試看會發現：解碼時整行字會一直伸縮。原因是中文字比半形符號寬一倍，字從中文變成符號時寬度就變了，等寬字型也救不了。'
        }
      },
      {
        id: 'cjk-2',
        type: 'paragraph',
        data: {
          text: '解法很簡單：<b>把亂碼符號換成全形符號</b>。全形符號和中文字一樣寬，換來換去寬度都不變。'
        }
      },
      {
        id: 'cjk-code',
        type: 'code',
        data: {
          language: 'js',
          filename: '中文用的符號',
          code: `// 全形符號：和中文字一樣寬
const chars = '＃＄％＊＋－＝？＠＿～／'`
        }
      },
      {
        id: 'cjk-demo',
        type: 'demo',
        data: {
          component: 'text-scramble-playground',
          caption: '試試看：輸入中文，分別用「符號（預設）」和「全形符號」按解碼，比較寬度有沒有晃動。'
        }
      },
      {
        id: 'h-scroll',
        type: 'header',
        data: { text: '捲動到畫面時才播放', level: 2 }
      },
      {
        id: 'scroll-1',
        type: 'paragraph',
        data: {
          text: '長頁面裡的標題，如果一打開就全部播完，讀者捲下去時早就看不到了。用瀏覽器內建的 <code>IntersectionObserver</code>（交叉觀察器）可以知道元素什麼時候出現在畫面上，那時候再播放。'
        }
      },
      {
        id: 'scroll-html',
        type: 'code',
        data: {
          language: 'html',
          filename: 'HTML 窗格：想要捲到才播放的元素加上 data-scramble',
          code: `<h2 data-scramble>About me</h2>
<h2 data-scramble>My works</h2>`
        }
      },
      {
        id: 'scroll-code',
        type: 'code',
        data: {
          language: 'js',
          filename: 'JS 窗格（接在 scramble 函式後面）',
          code: `const observer = new IntersectionObserver(function (entries) {
  entries.forEach(function (entry) {
    if (entry.isIntersecting) {
      // 出現在畫面上了：播放，並且之後不再觀察（只播一次）
      scramble(entry.target, entry.target.dataset.text)
      observer.unobserve(entry.target)
    }
  })
}, { threshold: 0.6 }) // 元素出現 60% 時才算「看到了」

document.querySelectorAll('[data-scramble]').forEach(function (element) {
  element.dataset.text = element.textContent // 先記住原文
  observer.observe(element) // 開始觀察
})`
        }
      },
      {
        id: 'h-a11y',
        type: 'header',
        data: { text: '無障礙與「減少動態效果」', level: 2 }
      },
      {
        id: 'a11y-1',
        type: 'paragraph',
        data: {
          text: '有些人用螢幕閱讀器「聽」網頁，如果在動畫中途被讀到，聽到的會是一串亂碼。做法是：<b>外層用 aria-label 放完整文字，動畫的部分用 aria-hidden 藏起來</b>，螢幕閱讀器就只會讀到正確的文字。'
        }
      },
      {
        id: 'a11y-code',
        type: 'code',
        data: {
          language: 'html',
          filename: 'HTML 窗格',
          code: `<h1 aria-label="Hello, World!">
  <span id="title" aria-hidden="true">Hello, World!</span>
</h1>`
        }
      },
      {
        id: 'a11y-2',
        type: 'paragraph',
        data: {
          text: '另外，有些人會在系統設定裡開啟「減少動態效果」，因為晃動的畫面會讓他們頭暈。這時候直接顯示文字、不播動畫就好：'
        }
      },
      {
        id: 'a11y-motion',
        type: 'code',
        data: {
          language: 'js',
          filename: '加在 scramble 函式的最前面',
          code: `const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

function scramble(element, newText) {
  if (reduceMotion) {
    element.textContent = newText // 直接換字，不播動畫
    return Promise.resolve()
  }
  // ……原本的程式
}`
        }
      },
      {
        id: 'a11y-warning',
        type: 'warning',
        data: {
          tone: 'warning',
          title: '文字裡有 < 或 > 怎麼辦？',
          message:
            "我們用 <code>innerHTML</code> 放文字，如果文字本身有 <code>&lt;</code>、<code>&gt;</code>，瀏覽器會把它當成 HTML 標籤，畫面就壞了。尤其是使用者輸入的文字，請先把這些符號換掉，例如 <code>newText.replace(/&lt;/g, '＜').replace(/&gt;/g, '＞')</code>。"
        }
      },
      {
        id: 'h-vue',
        type: 'header',
        data: { text: '加碼：在 Vue 裡使用', level: 2 }
      },
      {
        id: 'vue-1',
        type: 'paragraph',
        data: {
          text: '如果你的專案用 Vue，可以把同樣的邏輯包成一個 composable，每個元件都能直接拿來用。本站的標題、Gallery 說明文字、Contact 的 Console 小字，用的都是這一份：'
        }
      },
      {
        id: 'vue-code',
        type: 'code',
        data: {
          language: 'ts',
          filename: 'composables/useTextScramble.ts',
          code: `interface ScrambleOptions {
  chars?: string    // 亂碼使用的符號
  duration?: number // 解碼長度（影格數），越大越慢
}

interface QueueItem {
  from: string
  to: string
  start: number
  end: number
  char: string
}

export function useTextScramble(options: ScrambleOptions = {}) {
  const chars = options.chars ?? '!<>-_\\\\/[]{}—=+*^?#________'
  const duration = options.duration ?? 40
  const output = ref('') // 綁定到 template 的字串

  let frame = 0
  let frameId = 0
  let queue: QueueItem[] = []
  let resolvePromise: (() => void) | null = null

  const randomChar = () => chars[Math.floor(Math.random() * chars.length)]

  function update() {
    let complete = 0
    let html = ''
    for (const item of queue) {
      if (frame >= item.end) {
        complete++
        html += item.to
      } else if (frame >= item.start) {
        if (!item.char || Math.random() < 0.28) item.char = randomChar()
        html += \`<span class="scramble-dud">\${item.char}</span>\`
      } else {
        html += item.from
      }
    }
    output.value = html

    if (complete === queue.length) {
      resolvePromise?.()
      resolvePromise = null
      return
    }
    frame++
    frameId = requestAnimationFrame(update)
  }

  function setText(newText: string) {
    const oldText = output.value.replace(/<[^>]*>/g, '')
    const length = Math.max(oldText.length, newText.length)
    queue = []
    for (let i = 0; i < length; i++) {
      const start = Math.floor(Math.random() * duration)
      const end = start + Math.floor(Math.random() * duration)
      queue.push({ from: oldText[i] ?? '', to: newText[i] ?? '', start, end, char: '' })
    }
    cancelAnimationFrame(frameId)
    frame = 0
    const promise = new Promise<void>((resolve) => (resolvePromise = resolve))
    update()
    return promise
  }

  onBeforeUnmount(() => cancelAnimationFrame(frameId)) // 元件卸載時停止動畫

  return { output, setText }
}`
        }
      },
      {
        id: 'vue-use',
        type: 'code',
        data: {
          language: 'vue',
          filename: 'components/HeroTitle.vue',
          code: `<script setup lang="ts">
const { output, setText } = useTextScramble({ duration: 30 })
onMounted(() => setText('Hello, Syun.'))
</script>

<template>
  <h1 aria-label="Hello, Syun.">
    <span aria-hidden="true" v-html="output"></span>
  </h1>
</template>`
        }
      },
      {
        id: 'vue-note',
        type: 'paragraph',
        data: {
          text: '和純 JavaScript 版的差別只有兩個：文字存在 Vue 的 <code>ref</code> 裡、用 <code>v-html</code> 顯示；元件卸載時（<code>onBeforeUnmount</code>）自動停止動畫，換頁後就不會在背景繼續跑。'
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
          text: '解碼文字效果的核心只有三件事：<b>為每個字排一張隨機時間表</b>、<b>一格一格組出畫面</b>、<b>在適當的時機停止</b>。把它整理成函式之後，輪播、hover、捲動觸發都只是「什麼時候呼叫 scramble()」的差別。試著把它用在你自己的作品集上吧！'
        }
      },
      {
        id: 'summary-quote',
        type: 'quote',
        data: { text: '好的動態效果，是讓眼睛知道下一步該看哪裡。', caption: '本站的動畫原則' }
      }
    ]
  }
}
