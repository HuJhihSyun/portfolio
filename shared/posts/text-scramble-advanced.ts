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
          if (!item.dud || Math.random() < 0.3) item.dud = randomChar()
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
const phrases = ['Hello, World!', 'Code·Motion·Design', 'Nice to meet you.']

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
  title: '解碼文字效果進階篇：抽出函式與逐句輪播、hover播放效果',
  excerpt:
    '延續基礎篇，把解碼動畫整理成可重複使用的函式，做出文句切換輪播、選單 hover 播放、捲動到該畫面才播放，並解決中文跳動與無障礙問題，最後附上 Vue 版本。',
  category: 'motion',
  tags: ['JavaScript', 'Vue 3', 'CodePen', 'Animation'],
  author: { name: 'Jhih-Syun Hu' },
  publishedAt: '2026-11-30T10:00:00+08:00',
  status: 'published',
  level: 3, // 中階
  series: { key: 'text-scramble', title: '解碼文字效果', part: 2 },
  content: {
    time: 1796005200000,
    version: '2.30.0',
    blocks: [
      {
        id: 'intro-1',
        type: 'paragraph',
        data: {
          text: '本篇接續<a href="/articles/text-scramble-basic">基礎篇</a>，會直接用到裡面的兩個觀念：<b>每個字一張時間表（start / end）</b>與<b>用 requestAnimationFrame 逐格更新</b>。並在其之上整理成可重複使用的函式。'
        }
      },
      {
        id: 'intro-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b>抽出共用函式</b>：把動畫整理成可以重複使用的函式',
            '<b>文句輪播</b>：從這句換到下句，透過輪播顯示每段文字',
            '<b>選單 hover 時重播</b>：滑鼠每次移到選單連結時都會播放解碼動畫',
            '<b>中文字元句子長度伸縮問題</b>：額外小補充解決中文在解碼動畫中跳動的問題',
            '<b>捲動到畫面時才播放</b>：只有當元素出現在畫面中時才播放解碼動畫',
            '<b>無障礙與減少動態效果</b>：考量到使用者的無障礙需求與偏好以減少動態效果。',
            '<b>加碼 Vue 版本改寫</b>：直接庫存 scramble 函式作為工具隨時取用。'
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
          text: '基礎篇的程式僅示範使用在一個標題上。但網站若需要此效果，應是每段落都有需要呈現的副標小標。故須將其改成 <code>scramble(元素, 新文字)</code>：傳入任何元素和想替換的文字，它便用解碼效果把文字進行更換。和基礎篇相比改了三處：'
        }
      },
      {
        id: 'reuse-list',
        type: 'list',
        data: {
          style: 'ordered',
          items: [
            '<b>可以從一段文字變成另一段</b>：每個字記下 <code>from</code>（舊文字）和 <code>to</code>（新文字），長度取兩者較長的；新文字比較短時，多出來的字會消失。',
            '<b>閃爍相較自然</b>：基礎篇中，原先預設每一格字元都切換符號，閃得相對快速；這次補充每個字記住當前符號（<code>dud</code>），並設定只有約 3 成的機率會換成新的。',
            '<b>播完會通知</b>：函式回傳個 Promise，搭配 <code>await</code> ，目的在於「等它播完再做下一件事」。'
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
        data: { text: '文句輪播：文句逐句替換', level: 2 }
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
          text: '選單或按鈕很適合在滑鼠移上去時重播一次。訣竅是「解碼成同一段文字」：from 與 to 文案相同，字就會亂碼後再變回來。原文要在綁定事件前先存起來，因為動畫進行中的 <code>textContent</code> 含有亂碼；而 <code>scrambleId</code> 存在各自的元素上，快速劃過多個項目時也不會互相干擾。'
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
        data: { text: '中文字元句子長度伸縮問題', level: 2 }
      },
      {
        id: 'cjk-1',
        type: 'paragraph',
        data: {
          text: '用中文嘗試後會發現：解碼時整行字會不斷伸縮。原因是，中文字比半形符號寬，字在中文與符號間來回時寬度就改變了，等寬字型也無法解決。'
        }
      },
      {
        id: 'cjk-2',
        type: 'paragraph',
        data: {
          text: '解法其實只是：<b>把亂碼符號換成全形符號</b>。全形符號和中文字一樣寬，切換之間寬度並不會改變。'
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
          caption: '可以比較看看當輸入中文，分別使用「符號（預設）」和「全形符號」時點擊解碼，觀察寬度是否晃動。'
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
          text: '頁面若有長度需要捲動時，每個區塊的標題如果一打開網頁就全部播完，讀者捲動下滑時就看不到特效了。可使用瀏覽器內建之 <code>IntersectionObserver</code>（交叉觀察器）可以知道元素什麼時候出現在畫面上，設定當該區段移入可視範圍後再播放。'
        }
      },
      {
        id: 'scroll-io-1',
        type: 'paragraph',
        data: {
          text: '<code>IntersectionObserver</code> 的用法可以拆成三步：<b>建立觀察器時給它一個回呼函式</b>、<b>告訴它要觀察哪些元素</b>，之後只要有元素進入或離開畫面，瀏覽器就會呼叫回呼函式。和自己監聽 <code>scroll</code> 事件、再計算位置相比，無須每次捲動時執行計算，由瀏覽器背景判斷效能較好。'
        }
      },
      {
        id: 'scroll-io-basic',
        type: 'code',
        data: {
          language: 'js',
          filename: 'IntersectionObserver 最基本的寫法',
          code: `// 1. 建立觀察器：元素進出畫面時，瀏覽器會呼叫這個函式
const observer = new IntersectionObserver(function (entries) {
  // entries：這次狀態有變化的元素（可能一次好幾個）
  entries.forEach(function (entry) {
    // 是哪個元素
    console.log(entry.target)
    // true＝進入畫面、false＝離開畫面
    console.log(entry.isIntersecting)
  })
}, { threshold: 0.6 }) // 2. 設定：元素露出 60% 才算進入

// 3. 指定要觀察的元素（可以觀察很多個）
observer.observe(document.querySelector('h2'))`
        }
      },
      {
        id: 'scroll-io-options',
        type: 'table',
        data: {
          withHeadings: true,
          content: [
            ['名稱', '說明'],
            ['<code>entry.target</code>', '狀態有變化的元素'],
            ['<code>entry.isIntersecting</code>', '是否在畫面中（依 threshold 判斷）'],
            ['<code>threshold</code>', '露出多少比例才算進入，0 為剛碰到邊緣、1 為完全露出'],
            ['<code>observe(元素)</code> / <code>unobserve(元素)</code>', '開始 / 停止觀察某個元素']
          ]
        }
      },
      {
        id: 'scroll-io-2',
        type: 'paragraph',
        data: {
          text: '有了這些基礎，套用到解碼效果上：在想要捲到才播放的元素加上 <code>data-scramble</code> 屬性作為標記，再讓觀察器一次觀察所有帶此標記的元素。'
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
        id: 'scroll-logic',
        type: 'paragraph',
        data: { text: '這段程式的執行順序如下：' }
      },
      {
        id: 'scroll-logic-list',
        type: 'list',
        data: {
          style: 'ordered',
          items: [
            '<b>頁面載入時先跑下半段</b>：找出所有 <code>[data-scramble]</code> 元素，將原文存進 <code>data-text</code>，交給觀察器。原文要先存起來，因為動畫播放中 <code>textContent</code> 會變成亂碼。',
            '<b>開始觀察後，瀏覽器會立刻呼叫一次回呼函式</b>，回報每個元素目前的狀態，所以已經在畫面上的元素也會播放；不在畫面上的元素 <code>isIntersecting</code> 為 <code>false</code>，會被 <code>if</code> 略過。',
            '<b>捲動時</b>，元素露出超過 60%（<code>threshold: 0.6</code>），回呼函式收到 <code>isIntersecting: true</code>，就呼叫 <code>scramble()</code> 播放。門檻不設 0 以避免元素才露出邊界、讀者還沒看到就播完。',
            '<b>播放後馬上 <code>unobserve</code></b>：停止觀察該元素，之後上下捲動都不重播，也避免非必要之回呼。'
          ]
        }
      },
      {
        id: 'scroll-tip',
        type: 'warning',
        data: {
          tone: 'tip',
          title: '想要每次捲到都重播？',
          message:
            '把 <code>observer.unobserve(entry.target)</code> 拿掉即可。元素每次重新進入畫面，<code>isIntersecting</code> 都會再變成 <code>true</code>。或是 <code>else</code> 裡離開畫面時把文字換回亂碼或清空，下次進場時的解碼效果更明顯。'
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
        id: 'a11y-note',
        type: 'warning',
        data: {
          tone: 'note',
          title: 'aria-label 與 aria-hidden 是什麼？',
          message:
            '兩者都是 <b>ARIA</b>（Accessible Rich Internet Applications）屬性，只影響輔助科技（例如螢幕閱讀器）如何理解元素，不會改變畫面上看到的樣子。<br>' +
            '<b><code>aria-label</code></b>：替元素指定給螢幕閱讀器念的名稱。元素有 <code>aria-label</code> 時閱讀器以它為準。常見用法是僅有圖示之按鈕，例如 <code>&lt;button aria-label="關閉"&gt;✕&lt;/button&gt;</code>。<br>' +
            '<b><code>aria-hidden="true"</code></b>：讓這個元素連同裡面的所有內容從無障礙中隱藏，螢幕閱讀器直接跳過，但畫面上依然看得到。適合純裝飾或內容會變動、沒有意義的部分，例如此效果的亂碼。<br>' +
            '兩者搭配起來就是：<code>&lt;h1&gt;</code> 用 <code>aria-label</code> 提供完整標題，裡面播動畫的 <code>&lt;span&gt;</code> 用 <code>aria-hidden</code> 藏起來，閱讀器永遠只念到正確的「Hello, World!」。'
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
          text: '如果專案使用 Vue，可以把同樣邏輯包成一個 composable，每個元件都能直接取用。本站的標題、Gallery 說明文字、Contact 的 Console 小字，用的都是這份：'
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
          text: '解碼文字效果的核心三件事：<b>為每個字排一張隨機時間表</b>、<b>逐個影格組出畫面</b>、<b>在適當的時機停止</b>。把它整理成函式之後，輪播、hover、捲動觸發都只是「何時呼叫 scramble()」的差別。'
        }
      },
      {
        id: 'summary-quote',
        type: 'quote',
        data: {
          text: '如何讓視覺更有科技感，試著用解碼載入網站',
          caption: '透過 text scramble / text decode 讓網頁效果更生動'
        }
      }
    ]
  }
}
